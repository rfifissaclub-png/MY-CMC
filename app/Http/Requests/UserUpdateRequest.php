<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class UserUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('user')->id;
        return [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $id,
            'phone' => 'nullable|string|max:30|unique:users,phone,' . $id,
            'password' => ['nullable', 'string', Password::min(10)->mixedCase()->numbers()->symbols()],
            'status' => 'required|in:active,inactive',
            'roles' => 'array',
            'group_id' => 'nullable|integer|exists:groups,id',
            'student' => 'nullable|array',
            'student.matricule' => 'nullable|string|max:50|required_with:group_id',
            'student.birthdate' => 'nullable|date',
            'student.gender' => 'nullable|string|max:20',
            'student.address' => 'nullable|string|max:255',
            'student.guardian_name' => 'nullable|string|max:255',
            'student.guardian_phone' => 'nullable|string|max:30',
            'trainer' => 'nullable|array',
            'trainer.employee_code' => 'nullable|string|max:50',
            'trainer.hire_date' => 'nullable|date',
            'trainer.bio' => 'nullable|string|max:2000',
            'trainer.specialty' => 'nullable|string|max:255',
        ];
    }
}
