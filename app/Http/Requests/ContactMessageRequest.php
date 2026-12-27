<?php

namespace App\Http\Requests;

use App\Content\SiteContent;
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
        $errors = app(SiteContent::class)->get('contact')['errors'];

        return [
            'name.*' => $errors['name'],
            'email.*' => $errors['email'],
            'service.*' => $errors['service'],
            'message.max' => $errors['messageLong'],
            'message.*' => $errors['message'],
        ];
    }

    public function isSpam(): bool
    {
        return $this->filled(self::TRAP);
    }
}
