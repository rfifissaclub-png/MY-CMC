<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PVGenerateRequest extends FormRequest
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
        ];
    }
}
