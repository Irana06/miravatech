<?php

namespace App\Http\Requests;

use App\Enums\ServiceEnum;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContactMessageRequest extends FormRequest
{
    /** Hidden from people. The odd name keeps browsers from autofilling it. */
    public const TRAP = 'ref_kode';

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // The name ends up in the subject line, so it stays on one line.
            'name' => ['required', 'string', 'max:100', 'not_regex:/[\r\n]/'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'service' => ['required', Rule::enum(ServiceEnum::class)],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        if (app()->getLocale() === 'en') {
            return [
                'name.*' => 'Enter your name, up to 100 characters.',
                'email.*' => 'Enter a valid email address, for example name@example.com.',
                'service.*' => 'Choose the service you need.',
                'message.max' => 'Your message is too long. The limit is 5,000 characters.',
                'message.*' => 'Tell us what you need, in at least 10 characters.',
            ];
        }

        return [
            'name.*' => 'Isi nama Anda, maksimal 100 karakter.',
            'email.*' => 'Isi alamat email yang benar, misalnya nama@contoh.com.',
            'service.*' => 'Pilih layanan yang Anda butuhkan.',
            'message.max' => 'Pesan terlalu panjang. Maksimal 5.000 karakter.',
            'message.*' => 'Ceritakan kebutuhan Anda, minimal 10 karakter.',
        ];
    }

    public function isSpam(): bool
    {
        return $this->filled(self::TRAP);
    }
}
