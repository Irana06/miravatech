<?php

namespace Database\Factories;

use App\Enums\LeadSourceEnum;
use App\Enums\ServiceEnum;
use App\Models\Lead;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Lead>
 */
class LeadFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'phone' => fake()->numerify('08##########'),
            'service' => fake()->randomElement(ServiceEnum::cases()),
            'need' => fake()->paragraph(),
            'source' => LeadSourceEnum::WhatsApp,
        ];
    }
}
