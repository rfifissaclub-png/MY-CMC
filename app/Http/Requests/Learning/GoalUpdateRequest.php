<?php

namespace App\Http\Requests\Learning;

use Illuminate\Foundation\Http\FormRequest;

class GoalUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'weekly_minutes' => ['required', 'integer', 'min:30', 'max:6000'],
            'weekly_courses' => ['required', 'integer', 'min:1', 'max:20'],
        ];
    }
}
