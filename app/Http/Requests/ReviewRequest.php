<?php

namespace App\Http\Requests;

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
        return app()->getLocale() === 'en'
            ? [
                'quote.*' => 'Write between 20 and 600 characters.',
                'name.*' => 'Enter the name to show, up to 100 characters.',
                'role.*' => 'Use up to 100 characters.',
                'consent.*' => 'Tick this box so we may publish your review.',
            ]
            : [
                'quote.*' => 'Tulis antara 20 dan 600 karakter.',
                'name.*' => 'Isi nama yang ditampilkan, maksimal 100 karakter.',
                'role.*' => 'Maksimal 100 karakter.',
                'consent.*' => 'Centang kotak ini agar ulasan Anda boleh kami tampilkan.',
            ];
    }
}
