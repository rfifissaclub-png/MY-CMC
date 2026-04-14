<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DocumentStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'module_id' => 'nullable|exists:modules,id',
            'group_id' => 'nullable|exists:groups,id',
            'visibility' => 'required|in:all,pole,filiere,group,role',
            'file' => 'required|file|max:10240|mimes:pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,jpg,jpeg,png',
            'targets' => 'array',
            'targets.*.type' => 'required_with:targets|in:role,pole,filiere,group',
            'targets.*.id' => 'required_with:targets|integer|min:1',
        ];
    }
}
