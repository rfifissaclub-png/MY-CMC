<?php

namespace App\Http\Requests;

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
            'title' => 'required|string|max:255',
            'type' => 'required|in:test,exam,practical',
            'coefficient' => 'required|numeric|min:0',
            'max_score' => 'required|numeric|min:0',
            'scheduled_at' => 'nullable|date',
        ];
    }
}
