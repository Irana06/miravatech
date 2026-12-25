<?php

namespace Database\Factories;

use App\Enums\ServiceEnum;
use App\Models\ContactMessage;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ContactMessage>
 */
class ContactMessageFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'service' => fake()->randomElement(ServiceEnum::cases()),
            'message' => fake()->paragraph(),
            'emailed_at' => now(),
        ];
    }
}
