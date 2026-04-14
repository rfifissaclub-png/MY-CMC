<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use App\Rules\StrongPassword;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:32', 'unique:users,phone'],
            'password' => ['required', 'string', 'confirmed', new StrongPassword()],
            'accept_terms' => ['required', 'accepted'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $phone = $this->input('phone');
        if ($phone === '' || $phone === null) {
            $this->merge(['phone' => null]);
        }
    }
}
