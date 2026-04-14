<?php

namespace App\Http\Requests\Learning;

use Illuminate\Foundation\Http\FormRequest;

class AssessmentUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'level' => ['sometimes', 'string', 'max:50'],
            'is_active' => ['boolean'],
            'questions' => ['nullable', 'array'],
            'questions.*.id' => ['nullable', 'integer', 'exists:skill_questions,id'],
            'questions.*.domain' => ['nullable', 'string', 'max:100'],
            'questions.*.type' => ['nullable', 'string', 'max:50'],
            'questions.*.question' => ['required', 'string'],
            'questions.*.options' => ['nullable', 'array'],
            'questions.*.correct_answer' => ['nullable'],
            'questions.*.weight' => ['nullable', 'integer', 'min:1'],
            'questions.*.position' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
