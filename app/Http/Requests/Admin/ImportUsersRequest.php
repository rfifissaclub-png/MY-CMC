<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class ImportUsersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => 'required|file|mimes:csv,txt|max:5120',
            'type' => 'required|in:student,trainer',
            'mode' => 'nullable|in:dry-run,confirm',
            'default_password' => ['nullable', 'string', Password::min(10)->mixedCase()->numbers()->symbols()],
        ];
    }
}
