<?php

namespace Database\Factories;

use App\Models\Lead;
use App\Models\Quotation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Quotation>
 */
class QuotationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'lead_id' => Lead::factory(),
            'locale' => 'id',
            'items' => [['description' => 'Pembuatan Website', 'quantity' => 1, 'price' => 3_500_000]],
            'valid_until' => now()->addDays(14),
        ];
    }
}
