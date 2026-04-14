<?php

namespace App\Http\Requests\Campus;

use Illuminate\Foundation\Http\FormRequest;

class CampusReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'resource_id' => 'required|exists:campus_resources,id',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after:starts_at',
            'purpose' => 'nullable|string|max:255',
        ];
    }
}
