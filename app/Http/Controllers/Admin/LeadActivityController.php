<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LeadStageEnum;
use App\Enums\LostReasonEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\LeadActivityRequest;
use App\Models\Lead;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class LeadActivityController extends Controller
{
    /**
     * Save what happened with a lead: its stage, a note and the next follow-up.
     */
    public function __invoke(LeadActivityRequest $request, Lead $lead): RedirectResponse
    {
        $lead->fill(['follow_up_on' => $request->validated('follow_up_on')]);
        $lead->log(
            $request->enum('stage', LeadStageEnum::class) ?? $lead->stage,
            $request->validated('note'),
            $request->enum('lost_reason', LostReasonEnum::class),
            $request->user(),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Perkembangan disimpan.']);

        return to_route('admin.leads.show', $lead);
    }
}
