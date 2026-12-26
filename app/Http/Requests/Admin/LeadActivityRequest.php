<?php

namespace App\Http\Requests\Admin;

use App\Enums\LeadStageEnum;
use App\Enums\LostReasonEnum;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LeadActivityRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'stage' => ['required', Rule::enum(LeadStageEnum::class)],
            'lost_reason' => ['nullable', 'required_if:stage,lost', Rule::enum(LostReasonEnum::class)],
            'note' => ['nullable', 'string', 'max:2000'],
            'follow_up_on' => ['nullable', 'date_format:Y-m-d'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['lost_reason.required_if' => 'Pilih alasan kenapa prospek ini kalah.'];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'stage' => 'tahap',
            'lost_reason' => 'alasan kalah',
            'note' => 'catatan',
            'follow_up_on' => 'tanggal follow-up',
        ];
    }
}
