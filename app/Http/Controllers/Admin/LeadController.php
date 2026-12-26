<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LeadSourceEnum;
use App\Enums\LeadStageEnum;
use App\Enums\LostReasonEnum;
use App\Enums\ServiceEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\LeadRequest;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\Quotation;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LeadController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $stage = LeadStageEnum::tryFrom($request->string('stage')->toString());
        $owner = $request->string('owner')->toString();
        $due = $request->boolean('due');

        $leads = Lead::query()
            ->with('owner')
            ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
            ))
            ->when($stage, fn ($query) => $query->where('stage', $stage))
            ->when($owner === 'none', fn ($query) => $query->whereNull('owner_id'))
            ->when($owner !== '' && $owner !== 'none', fn ($query) => $query->where('owner_id', $owner))
            ->when($due, fn ($query) => $query->due())
            // The most overdue lead comes first; closed leads have no date and go last.
            ->orderByRaw('follow_up_on is null')
            ->orderBy('follow_up_on')
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Lead $lead) => [
                'id' => $lead->id,
                'name' => $lead->name,
                'contact' => $lead->phone ?? $lead->email,
                'service' => $lead->service->label(),
                'source' => $lead->source->label(),
                'stage' => $lead->stage->value,
                'stage_label' => $lead->stage->label(),
                'value' => $lead->value,
                'owner' => $lead->owner?->name,
                'follow_up' => $this->formatDate($lead->follow_up_on),
                'is_due' => $this->isDue($lead),
                'email_failed' => $lead->source === LeadSourceEnum::Form && $lead->emailed_at === null,
            ]);

        $totals = Lead::query()
            ->toBase()
            ->selectRaw('stage, count(*) as total, sum(value) as value')
            ->groupBy('stage')
            ->get()
            ->keyBy('stage');

        return Inertia::render('admin/leads/index', [
            'leads' => $leads,
            'filters' => [
                'search' => $search,
                'stage' => $stage?->value,
                'owner' => $owner,
                'due' => $due,
            ],
            'stages' => array_map(fn (array $option) => [
                ...$option,
                'count' => (int) ($totals[$option['value']]->total ?? 0),
                'total' => (float) ($totals[$option['value']]->value ?? 0),
            ], LeadStageEnum::options()),
            'owners' => $this->owners(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/leads/create', [
            ...$this->formOptions(),
            'today' => Lead::today(),
        ]);
    }

    public function store(LeadRequest $request): RedirectResponse
    {
        $lead = Lead::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Prospek ditambahkan.']);

        return to_route('admin.leads.show', $lead);
    }

    public function show(Lead $lead): Response
    {
        $lead->load(['owner', 'project']);

        return Inertia::render('admin/leads/show', [
            'lead' => [
                'id' => $lead->id,
                'name' => $lead->name,
                'email' => $lead->email,
                'phone' => $lead->phone,
                'service' => $lead->service->label(),
                'need' => $lead->need,
                'source' => $lead->source->label(),
                'locale' => $lead->locale,
                'stage' => $lead->stage->value,
                'stage_label' => $lead->stage->label(),
                'lost_reason' => $lead->lost_reason?->label(),
                'value' => $lead->value,
                'owner' => $lead->owner?->name,
                'follow_up_on' => $lead->follow_up_on?->toDateString(),
                'follow_up' => $this->formatDate($lead->follow_up_on),
                'is_due' => $this->isDue($lead),
                'email_failed' => $lead->source === LeadSourceEnum::Form && $lead->emailed_at === null,
                'created_at' => $this->formatDateTime($lead->created_at),
                'project' => $lead->project !== null
                    ? ['id' => $lead->project->id, 'code' => $lead->project->project_code]
                    : null,
                'quotations' => $lead->quotations()
                    ->latest()
                    ->get()
                    ->map(fn (Quotation $quotation) => [
                        'id' => $quotation->id,
                        'number' => $quotation->number,
                        'total' => $quotation->total(),
                        'valid_until' => $this->formatDate($quotation->valid_until),
                        'sent_at' => $this->formatDateTime($quotation->sent_at),
                    ]),
                'activities' => $lead->activities()
                    ->with('user')
                    ->latest()
                    ->get()
                    ->map(fn (LeadActivity $activity) => [
                        'id' => $activity->id,
                        'stage' => $activity->stage?->value,
                        'stage_label' => $activity->stage?->label(),
                        'note' => $activity->note,
                        'user' => $activity->user?->name,
                        'created_at' => $this->formatDateTime($activity->created_at),
                    ]),
            ],
            'stageOptions' => LeadStageEnum::options(),
            'lostReasonOptions' => LostReasonEnum::options(),
        ]);
    }

    public function edit(Lead $lead): Response
    {
        return Inertia::render('admin/leads/edit', [
            'lead' => [
                'id' => $lead->id,
                'name' => $lead->name,
                'email' => $lead->email,
                'phone' => $lead->phone,
                'service' => $lead->service->value,
                'need' => $lead->need,
                'source' => $lead->source->value,
                'locale' => $lead->locale,
                'value' => $lead->value,
                'follow_up_on' => $lead->follow_up_on?->toDateString(),
                'owner_id' => $lead->owner_id,
            ],
            ...$this->formOptions(),
        ]);
    }

    public function update(LeadRequest $request, Lead $lead): RedirectResponse
    {
        $lead->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Prospek disimpan.']);

        return to_route('admin.leads.show', $lead);
    }

    public function destroy(Lead $lead): RedirectResponse
    {
        $lead->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Prospek dihapus.']);

        return to_route('admin.leads.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'serviceOptions' => ServiceEnum::options(),
            'sourceOptions' => LeadSourceEnum::options(),
            'owners' => $this->owners(),
        ];
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function owners(): array
    {
        return array_values(User::query()
            ->where('is_admin', true)
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => ['value' => $user->id, 'label' => $user->name])
            ->all());
    }

    private function isDue(Lead $lead): bool
    {
        return ! $lead->stage->isClosed()
            && $lead->follow_up_on !== null
            && $lead->follow_up_on->toDateString() <= Lead::today();
    }

    private function formatDate(?CarbonImmutable $date): ?string
    {
        return $date?->settings(['locale' => 'id'])->translatedFormat('j M Y');
    }

    private function formatDateTime(?CarbonImmutable $date): ?string
    {
        return $date?->timezone('Asia/Jakarta')->settings(['locale' => 'id'])->translatedFormat('j M Y, H.i');
    }
}
