<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class SecurityMonitor
{
    public function logSuspiciousActivity(string $type, array $data, ?Request $request = null): void
    {
        $context = [
            'type' => $type,
            'data' => $data,
            'ip' => $request?->ip(),
            'user_agent' => $request?->userAgent(),
            'timestamp' => now(),
        ];

        Log::warning('Suspicious activity detected', $context);

        // Store in cache for rate limiting analysis
        $this->trackActivity($type, $request?->ip() ?: 'unknown', $data);
    }

    public function isBruteForceAttempt(string $ip, string $type = 'login'): bool
    {
        $key = "security:brute_force:{$type}:{$ip}";
        $attempts = Cache::get($key, 0);

        return $attempts >= 5; // Threshold for brute force detection
    }

    public function recordFailedAttempt(string $ip, string $type = 'login'): void
    {
        $key = "security:brute_force:{$type}:{$ip}";
        $attempts = Cache::increment($key);

        // Expire after 1 hour
        Cache::put($key, $attempts, 3600);

        if ($attempts >= 3) {
            $this->logSuspiciousActivity('brute_force_attempt', [
                'ip' => $ip,
                'type' => $type,
                'attempts' => $attempts,
            ]);
        }
    }

    public function detectAnomalousLogin(User $user, Request $request): void
    {
        $userAgent = $request->userAgent();
        $ip = $request->ip();

        // Check for unusual login patterns
        $lastLogin = Cache::get("user:last_login:{$user->id}");

        if ($lastLogin) {
            $timeDiff = now()->diffInHours($lastLogin['timestamp']);

            // Login from different country/IP rapidly
            if ($timeDiff < 1 && $lastLogin['ip'] !== $ip) {
                $this->logSuspiciousActivity('rapid_location_change', [
                    'user_id' => $user->id,
                    'previous_ip' => $lastLogin['ip'],
                    'current_ip' => $ip,
                    'time_diff_hours' => $timeDiff,
                ], $request);
            }
        }

        // Store current login info
        Cache::put("user:last_login:{$user->id}", [
            'ip' => $ip,
            'user_agent' => $userAgent,
            'timestamp' => now(),
        ], 86400); // Keep for 24 hours
    }

    public function checkForInjection(string $input): bool
    {
        $patterns = [
            '/(\b(union|select|insert|update|delete|drop|create|alter)\b.*\b(select|from|where|into)\b)/i',
            '/(<script|javascript:|vbscript:|onload=|onerror=)/i',
            '/(\.\.|\/etc\/|\/var\/|\/usr\/|\/home\/)/',
            '/(\bexec\b|\bsystem\b|\beval\b|\bpreg_replace\b.*\/e)/i',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $input)) {
                return true;
            }
        }

        return false;
    }

    public function validateFileUpload(string $filename, string $mimeType): bool
    {
        // Check file extension
        $dangerousExtensions = ['php', 'exe', 'bat', 'cmd', 'com', 'scr', 'pif', 'jar', 'js', 'vbs', 'wsf'];
        $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));

        if (in_array($extension, $dangerousExtensions)) {
            return false;
        }

        // Check MIME type
        $dangerousMimeTypes = [
            'application/x-php',
            'application/x-executable',
            'application/x-msdownload',
            'application/javascript',
            'application/x-vbscript',
        ];

        if (in_array($mimeType, $dangerousMimeTypes)) {
            return false;
        }

        return true;
    }

    private function trackActivity(string $type, string $identifier, array $data): void
    {
        $key = "security:activity:{$type}:{$identifier}";
        $activities = Cache::get($key, []);

        $activities[] = [
            'timestamp' => now(),
            'data' => $data,
        ];

        // Keep only last 10 activities
        if (count($activities) > 10) {
            $activities = array_slice($activities, -10);
        }

        Cache::put($key, $activities, 3600); // Expire after 1 hour
    }

    public function getSecurityReport(): array
    {
        $report = [
            'brute_force_attempts' => $this->getBruteForceStats(),
            'suspicious_activities' => $this->getSuspiciousActivities(),
            'recent_logins' => $this->getRecentLoginStats(),
        ];

        return $report;
    }

    private function getBruteForceStats(): array
    {
        $keys = Cache::store('redis')->keys('security:brute_force:*');
        $stats = [];

        foreach ($keys as $key) {
            $parts = explode(':', $key);
            if (count($parts) >= 4) {
                $type = $parts[2];
                $ip = $parts[3];
                $attempts = Cache::get($key, 0);

                if (!isset($stats[$type])) {
                    $stats[$type] = [];
                }

                $stats[$type][$ip] = $attempts;
            }
        }

        return $stats;
    }

    private function getSuspiciousActivities(): array
    {
        // This would typically query a dedicated security log table
        // For now, return recent audit logs that might indicate suspicious activity
        return AuditLog::where('created_at', '>=', now()->subHours(24))
            ->whereIn('action', ['user.login_failed', 'user.password_reset_forced'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->toArray();
    }

    private function getRecentLoginStats(): array
    {
        $keys = Cache::store('redis')->keys('user:last_login:*');
        $stats = [];

        foreach ($keys as $key) {
            $userId = str_replace('user:last_login:', '', $key);
            $data = Cache::get($key);

            if ($data) {
                $stats[] = [
                    'user_id' => $userId,
                    'last_login' => $data,
                ];
            }
        }

        return array_slice($stats, 0, 20); // Limit to 20 most recent
    }
}