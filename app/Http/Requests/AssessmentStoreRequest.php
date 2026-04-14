<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AssessmentStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'module_id' => 'required|exists:modules,id',
            'group_id' => 'required|exists:groups,id',
            'semester_id' => 'required|exists:semesters,id',
            'title' => 'required|string|max:255',
            'type' => 'required|in:test,exam,practical',
            'coefficient' => 'required|numeric|min:0',
            'max_score' => 'required|numeric|min:0',
            'scheduled_at' => 'nullable|date',
        ];
    }
}
