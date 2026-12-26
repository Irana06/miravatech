<?php

namespace App\Models;

use App\Enums\LeadStageEnum;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property string $id
 * @property string $lead_id
 * @property string|null $user_id
 * @property LeadStageEnum|null $stage
 * @property string|null $note
 * @property CarbonImmutable|null $created_at
 */
#[Fillable(['user_id', 'stage', 'note'])]
class LeadActivity extends Model
{
    use HasUuids;

    /**
     * Keeps the lead's updated_at as its last activity, which decides when it is deleted.
     *
     * @var list<string>
     */
    protected $touches = ['lead'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['stage' => LeadStageEnum::class];
    }

    /**
     * @return BelongsTo<Lead, $this>
     */
    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
