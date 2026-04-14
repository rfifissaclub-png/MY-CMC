<?php

namespace App\Http\Requests\Learning;

use Illuminate\Foundation\Http\FormRequest;

class ProgressUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'module_id' => ['nullable', 'integer', 'exists:course_modules,id'],
            'progress_percent' => ['required', 'numeric', 'min:0', 'max:100'],
            'status' => ['required', 'in:not_started,in_progress,completed'],
        ];
    }
}
