<?php

namespace App\Http\Requests\Media;

use Illuminate\Foundation\Http\FormRequest;

class MediaStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'file' => ['required', 'file', 'max:8192', 'mimes:jpg,jpeg,png,webp'],
            'is_public' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'tags' => ['array'],
            'tags.*' => ['string', 'max:64'],
            'albums' => ['array'],
            'albums.*' => ['string', 'max:64'],
            'source' => ['nullable', 'string', 'max:255'],
            'author' => ['nullable', 'string', 'max:255'],
            'license' => ['nullable', 'string', 'max:255'],
            'attribution' => ['nullable', 'string', 'max:255'],
        ];
    }
}
