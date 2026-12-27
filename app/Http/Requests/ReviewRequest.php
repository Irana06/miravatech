<?php

namespace App\Http\Requests;

use App\Content\SiteContent;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ReviewRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'kode' => ['required', 'string', 'max:20'],
            'quote' => ['required', 'string', 'min:20', 'max:600'],
            'name' => ['required', 'string', 'max:100'],
            'role' => ['nullable', 'string', 'max:100'],
            'consent' => ['accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $errors = app(SiteContent::class)->get('statusPage')['errors'];

        return [
            'quote.*' => $errors['quote'],
            'name.*' => $errors['name'],
            'role.*' => $errors['role'],
            'consent.*' => $errors['consent'],
        ];
    }
}
