<?php

namespace App\Models;

use App\Enums\LeadSourceEnum;
use App\Enums\LeadStageEnum;
use App\Enums\LostReasonEnum;
use App\Enums\ServiceEnum;
use Carbon\CarbonImmutable;
use Database\Factories\LeadFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

/**
 * @property string $id
 * @property string $name
 * @property string|null $email
 * @property string|null $phone
 * @property ServiceEnum $service
 * @property string|null $need
 * @property LeadSourceEnum $source
 * @property string $locale
 * @property LeadStageEnum $stage
 * @property LostReasonEnum|null $lost_reason
 * @property string|null $value
 * @property CarbonImmutable|null $follow_up_on
 * @property CarbonImmutable|null $won_at
 * @property CarbonImmutable|null $emailed_at
 * @property string|null $owner_id
 * @property string|null $project_id
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['name', 'email', 'phone', 'service', 'need', 'source', 'locale', 'value', 'follow_up_on', 'emailed_at', 'owner_id'])]
class Lead extends Model
{
    /** @use HasFactory<LeadFactory> */
    use HasFactory, HasUuids, MassPrunable;

    /** The privacy page promises this limit: change both together. */
    public const KEEP_MONTHS = 12;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'stage' => 'new',
        'locale' => 'id',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'service' => ServiceEnum::class,
            'source' => LeadSourceEnum::class,
            'stage' => LeadStageEnum::class,
            'lost_reason' => LostReasonEnum::class,
            'value' => 'decimal:2',
            'follow_up_on' => 'immutable_date',
            'won_at' => 'immutable_datetime',
            'emailed_at' => 'immutable_datetime',
        ];
    }

    /** Follow-up dates are calendar days in Indonesia, while the app runs in UTC. */
    public static function today(): string
    {
        return now('Asia/Jakarta')->toDateString();
    }

    /**
     * Leads that never became a project, counted from the last activity:
     * every note and stage change touches updated_at.
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()
            ->whereNull('project_id')
            ->where('updated_at', '<', now()->subMonths(self::KEEP_MONTHS));
    }

    /**
     * Open leads whose follow-up date is today or has passed.
     *
     * @param  Builder<static>  $query
     */
    public function scopeDue(Builder $query): void
    {
        $query->whereNotIn('stage', [LeadStageEnum::Won, LeadStageEnum::Lost])
            ->whereDate('follow_up_on', '<=', self::today());
    }

    /**
     * Record a note, a stage change, or both.
     */
    public function log(LeadStageEnum $stage, ?string $note = null, ?LostReasonEnum $lostReason = null, ?User $user = null): void
    {
        DB::transaction(function () use ($stage, $note, $lostReason, $user) {
            $changed = $stage !== $this->stage;

            $this->forceFill([
                'stage' => $stage,
                'lost_reason' => $stage === LeadStageEnum::Lost ? $lostReason : null,
                'won_at' => $stage === LeadStageEnum::Won ? ($this->won_at ?? now()) : null,
                'follow_up_on' => $stage->isClosed() ? null : $this->follow_up_on,
            ])->save();

            if ($changed || $note !== null) {
                $this->activities()->create([
                    'user_id' => $user?->id,
                    'stage' => $changed ? $stage : null,
                    'note' => $note,
                ]);
            }
        });
    }

    /**
     * Turn the lead into a project once; later calls return the same project.
     */
    public function convertToProject(?User $user = null): Project
    {
        return DB::transaction(function () use ($user) {
            $lead = static::query()->lockForUpdate()->findOrFail($this->id);

            if ($lead->project !== null) {
                return $lead->project;
            }

            $project = Project::create([
                'title' => "{$lead->service->label()} {$lead->name}",
                'brief' => $lead->need,
                'budget' => $lead->value,
                'guest_name' => $lead->name,
                'guest_email' => $lead->email,
                'guest_phone' => $lead->phone,
                'locale' => $lead->locale,
            ]);

            $lead->project()->associate($project);
            $lead->log(LeadStageEnum::Won, "Menjadi project {$project->project_code}.", user: $user);

            return $project;
        });
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * @return HasMany<LeadActivity, $this>
     */
    public function activities(): HasMany
    {
        return $this->hasMany(LeadActivity::class);
    }

    /**
     * @return HasMany<Quotation, $this>
     */
    public function quotations(): HasMany
    {
        return $this->hasMany(Quotation::class);
    }
}
