<?php

namespace App\Http\Requests\Admin;

use App\Enums\LeadSourceEnum;
use App\Enums\ServiceEnum;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LeadRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // The name ends up in email subjects, so it stays on one line.
            'name' => ['required', 'string', 'max:100', 'not_regex:/[\r\n]/'],
            'email' => ['nullable', 'required_without:phone', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^\+?[0-9]{9,15}$/'],
            'service' => ['required', Rule::enum(ServiceEnum::class)],
            'need' => ['nullable', 'string', 'max:5000'],
            'source' => ['required', Rule::enum(LeadSourceEnum::class)],
            'locale' => ['required', Rule::in(['id', 'en'])],
            'value' => ['nullable', 'numeric', 'min:0', 'max:9999999999999'],
            'follow_up_on' => ['nullable', 'date_format:Y-m-d'],
            'owner_id' => ['nullable', 'uuid', Rule::exists(User::class, 'id')->where('is_admin', true)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['email.required_without' => 'Isi email atau nomor WhatsApp.'];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'nama',
            'phone' => 'nomor WhatsApp',
            'service' => 'layanan',
            'need' => 'kebutuhan',
            'source' => 'sumber',
            'locale' => 'bahasa',
            'value' => 'perkiraan nilai',
            'follow_up_on' => 'tanggal follow-up',
            'owner_id' => 'penanggung jawab',
        ];
    }

    protected function prepareForValidation(): void
    {
        $value = preg_replace('/\D/', '', $this->string('value')->toString());
        $phone = preg_replace('/[\s\-()]/', '', $this->string('phone')->toString());

        $this->merge([
            'value' => $value === '' ? null : $value,
            'phone' => $phone === '' ? null : $phone,
        ]);
    }
}
