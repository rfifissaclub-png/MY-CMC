<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AttestationGenerateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'template_code' => 'nullable|string|max:100',
            'purpose' => 'nullable|string|max:255',
            'academic_year' => 'nullable|string|max:50',
        ];
    }
}

