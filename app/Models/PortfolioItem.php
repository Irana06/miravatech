<?php

namespace App\Models;

use App\Content\Schema;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * The place of a project in the portfolio. Its texts and images are content,
 * stored under the key of its slug.
 *
 * @property int $id
 * @property string $slug
 * @property int $sort_order
 * @property bool $published
 */
#[Fillable(['slug', 'sort_order', 'published'])]
class PortfolioItem extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['published' => 'boolean'];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function contentKey(): string
    {
        return Schema::projectKey($this->slug);
    }
}
