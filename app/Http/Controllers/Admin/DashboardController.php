<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LeadSourceEnum;
use App\Enums\LeadStageEnum;
use App\Enums\PaymentStatusEnum;
use App\Enums\StatusEnum;
use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\Project;
use App\Models\ProjectStatusLog;
use App\Models\Review;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Overview of the leads to answer, the running projects and the latest progress updates.
     */
    public function __invoke(): Response
    {
        $closed = [StatusEnum::Completed, StatusEnum::Cancelled];

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'active' => Project::whereNotIn('status', $closed)->count(),
                'pending' => Project::where('status', StatusEnum::Pending)->count(),
                'completed' => Project::where('status', StatusEnum::Completed)->count(),
                'awaiting_payment' => Project::where('status', '!=', StatusEnum::Cancelled)
                    ->where('payment_status', '!=', PaymentStatusEnum::Paid)
                    ->count(),
            ],
            'pendingReviews' => Review::whereNull('approved_at')->count(),
            'leads' => $this->leadSummary(),
            'recentUpdates' => ProjectStatusLog::query()
                ->with('project')
                ->latest()
                ->limit(8)
                ->get()
                ->map(fn (ProjectStatusLog $log) => $this->presentUpdate($log)),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function leadSummary(): array
    {
        $sources = Lead::query()
            ->toBase()
            ->selectRaw("source, count(*) as total, sum(case when stage = 'won' then 1 else 0 end) as won")
            ->groupBy('source')
            ->orderByDesc('total')
            ->get();

        return [
            'due_count' => Lead::query()->due()->count(),
            'open_value' => (float) Lead::whereNotIn('stage', [LeadStageEnum::Won, LeadStageEnum::Lost])->sum('value'),
            'won_value' => (float) Lead::where('won_at', '>=', now('Asia/Jakarta')->startOfMonth()->utc())->sum('value'),
            'due' => Lead::query()
                ->due()
                ->orderBy('follow_up_on')
                ->limit(5)
                ->get()
                ->map(fn (Lead $lead) => [
                    'id' => $lead->id,
                    'name' => $lead->name,
                    'service' => $lead->service->label(),
                    'stage' => $lead->stage->value,
                    'stage_label' => $lead->stage->label(),
                    'follow_up' => $lead->follow_up_on?->settings(['locale' => 'id'])->translatedFormat('j M Y'),
                ]),
            'sources' => $sources->map(fn (object $row) => [
                'label' => LeadSourceEnum::from($row->source)->label(),
                'total' => (int) $row->total,
                'won' => (int) $row->won,
            ]),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function presentUpdate(ProjectStatusLog $log): array
    {
        return [
            'id' => $log->id,
            'project_id' => $log->project_id,
            'project_code' => $log->project->project_code,
            'project_title' => $log->project->title,
            'status' => $log->status->value,
            'status_label' => $log->status->label(),
            'comment' => $log->comment,
            'created_at' => $log->created_at?->settings(['locale' => 'id'])->diffForHumans(),
        ];
    }
}
