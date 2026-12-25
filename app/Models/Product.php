<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string $category_id
 * @property string $name
 * @property string $slug
 * @property string|null $name_en
 * @property string|null $tagline
 * @property string|null $tagline_en
 * @property string|null $description
 * @property string|null $price
 * @property list<string>|null $features
 * @property list<string>|null $features_en
 * @property string|null $wa_template
 * @property bool $is_featured
 * @property int $sort_order
 * @property bool $published
 * @property-read int|null $projects_count
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['category_id', 'name', 'name_en', 'slug', 'tagline', 'tagline_en', 'description', 'price', 'features', 'features_en', 'wa_template', 'is_featured', 'sort_order', 'published'])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory, HasUuids;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'features' => 'array',
            'features_en' => 'array',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
            'published' => 'boolean',
        ];
    }

    /** The name in the given language. Falls back to Indonesian while there is no translation. */
    public function nameFor(string $locale): string
    {
        return ($locale === 'en' ? $this->name_en : null) ?? $this->name;
    }

    /**
     * @return BelongsTo<ProductCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id');
    }

    /**
     * @return HasMany<Project, $this>
     */
    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }
}
