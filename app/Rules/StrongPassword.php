<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class StrongPassword implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $errors = [];

        if (strlen($value) < 10) {
            $errors[] = 'must be at least 10 characters long';
        }

        if (!preg_match('/[a-z]/', $value)) {
            $errors[] = 'must contain at least one lowercase letter';
        }

        if (!preg_match('/[A-Z]/', $value)) {
            $errors[] = 'must contain at least one uppercase letter';
        }

        if (!preg_match('/[0-9]/', $value)) {
            $errors[] = 'must contain at least one number';
        }

        if (!preg_match('/[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]/', $value)) {
            $errors[] = 'must contain at least one special character';
        }

        // Check for common weak passwords
        $weakPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123',
            'password123', 'admin', 'letmein', 'welcome', 'monkey',
            '1234567890', 'iloveyou', 'princess', 'rockyou', '1234567',
            '12345678', 'password1', '123123', 'football', 'baseball'
        ];

        if (in_array(strtolower($value), $weakPasswords)) {
            $errors[] = 'is too common and easily guessable';
        }

        // Check for sequential characters
        if (preg_match('/(.)\1{2,}/', $value)) {
            $errors[] = 'cannot contain repeated characters';
        }

        // Check for sequential numbers/letters
        if (preg_match('/123|234|345|456|567|678|789|abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz/i', $value)) {
            $errors[] = 'cannot contain sequential characters';
        }

        if (!empty($errors)) {
            $fail('Password ' . implode(', ', $errors) . '.');
        }
    }
}