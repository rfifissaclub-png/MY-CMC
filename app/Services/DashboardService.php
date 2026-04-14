<?php

namespace App\Services;

use App\Models\User;
use App\Models\Ticket;
use App\Models\AttendanceRecord;
use App\Models\Grade;
use Illuminate\Support\Facades\Cache;

class DashboardService
{
    public function admin(): array
    {
        return Cache::tags(['dashboard', 'admin'])->remember('dashboard:admin', 300, function () { // 5 minutes
            return [
                'users' => User::count(),
                'tickets_open' => Ticket::where('status', 'open')->count(),
            ];
        });
    }

    public function direction(): array
    {
        return Cache::tags(['dashboard', 'direction'])->remember('dashboard:direction', 300, function () { // 5 minutes
            return [
                'tickets_open' => Ticket::where('status', 'open')->count(),
                'attendance_absent' => AttendanceRecord::where('attendance_status', 'absent')->count(),
            ];
        });
    }

    public function chefPole(): array
    {
        return Cache::tags(['dashboard', 'chef_pole'])->remember('dashboard:chef_pole', 300, function () { // 5 minutes
            return [
                'grades_pending' => Grade::where('status', 'draft')->count(),
            ];
        });
    }

    public function formateur($user): array
    {
        return Cache::tags(['dashboard', 'formateur'])->remember("dashboard:formateur:{$user->id}", 600, function () use ($user) { // 10 minutes
            return [
                'tickets' => Ticket::where('created_by', $user->id)->count(),
            ];
        });
    }

    public function stagiaire($user): array
    {
        return Cache::tags(['dashboard', 'stagiaire'])->remember("dashboard:stagiaire:{$user->id}", 600, function () use ($user) { // 10 minutes
            return [
                'tickets' => Ticket::where('created_by', $user->id)->count(),
            ];
        });
    }
}
