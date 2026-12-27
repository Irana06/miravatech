<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One saved version of a section. App\Content\SiteContent reads and writes these.
 *
 * @property int $id
 * @property string $key
 * @property array<string, mixed> $data
 * @property string|null $user_id
 * @property CarbonImmutable|null $created_at
 */
#[Fillable(['key', 'data', 'user_id'])]
class Content extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['data' => 'array'];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
