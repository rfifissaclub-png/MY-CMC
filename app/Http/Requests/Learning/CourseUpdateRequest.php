<?php

namespace App\Http\Requests\Learning;

use Illuminate\Foundation\Http\FormRequest;

class CourseUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type' => ['sometimes', 'string', 'max:50'],
            'level' => ['sometimes', 'string', 'max:50'],
            'duration_minutes' => ['nullable', 'integer', 'min:0'],
            'language' => ['nullable', 'string', 'max:10'],
            'rating_avg' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'rating_count' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
            'is_published' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'cover_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:50'],
            'modules' => ['nullable', 'array'],
            'modules.*.id' => ['nullable', 'integer', 'exists:course_modules,id'],
            'modules.*.title' => ['required', 'string', 'max:255'],
            'modules.*.content_type' => ['nullable', 'string', 'max:50'],
            'modules.*.content_url' => ['nullable', 'string'],
            'modules.*.duration_minutes' => ['nullable', 'integer', 'min:0'],
            'modules.*.position' => ['nullable', 'integer', 'min:1'],
            'modules.*.is_required' => ['nullable', 'boolean'],
            'modules.*.metadata' => ['nullable', 'array'],
        ];
    }
}
