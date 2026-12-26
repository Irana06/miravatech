<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\ReviewFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A client's own words about a finished project. Public only once approved.
 *
 * @property string $id
 * @property string $project_id
 * @property string $name
 * @property string|null $role
 * @property string $quote
 * @property string $locale
 * @property CarbonImmutable|null $approved_at
 * @property CarbonImmutable|null $created_at
 * @property Project $project
 */
#[Fillable(['name', 'role', 'quote', 'locale', 'approved_at'])]
class Review extends Model
{
    /** @use HasFactory<ReviewFactory> */
    use HasFactory, HasUuids;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['approved_at' => 'immutable_datetime'];
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
