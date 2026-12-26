<?php

namespace App\Http\Requests\Admin;

use App\Models\Quotation;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class QuotationRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'locale' => ['required', Rule::in(['id', 'en'])],
            'items' => ['required', 'array', 'list', 'max:50'],
            'items.*.description' => ['required', 'string', 'max:500'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:9999'],
            'items.*.price' => ['required', 'integer', 'min:0', 'max:9999999999999'],
            'discount' => ['required', 'integer', 'min:0'],
            'tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'terms' => ['nullable', 'string', 'max:2000'],
            'valid_until' => ['required', 'date_format:Y-m-d'],
        ];
    }

    /**
     * @return list<callable>
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $quotation = new Quotation($this->quotation());

                if ($quotation->discount > $quotation->subtotal()) {
                    $validator->errors()->add('discount', 'Diskon tidak boleh lebih besar dari subtotal.');
                }
            },
        ];
    }

    /**
     * The validated data with numbers stored as numbers.
     *
     * @return array<string, mixed>
     */
    public function quotation(): array
    {
        return [
            ...$this->validated(),
            'items' => array_map(fn (array $item) => [
                'description' => $item['description'],
                'quantity' => (int) $item['quantity'],
                'price' => (int) $item['price'],
            ], $this->validated('items')),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'locale' => 'bahasa',
            'items' => 'rincian',
            'items.*.description' => 'uraian',
            'items.*.quantity' => 'jumlah',
            'items.*.price' => 'harga',
            'discount' => 'diskon',
            'tax_rate' => 'PPN',
            'terms' => 'syarat pembayaran',
            'valid_until' => 'berlaku sampai',
        ];
    }

    protected function prepareForValidation(): void
    {
        $digits = fn (mixed $value) => preg_replace('/\D/', '', is_scalar($value) ? (string) $value : '');
        $items = $this->input('items');

        $this->merge([
            'items' => is_array($items)
                ? array_map(fn (mixed $item) => is_array($item) ? [...$item, 'price' => $digits($item['price'] ?? null)] : $item, $items)
                : $items,
            'discount' => $digits($this->input('discount')) ?: 0,
            'tax_rate' => $this->input('tax_rate') ?: 0,
        ]);
    }
}
