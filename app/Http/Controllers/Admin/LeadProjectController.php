<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeadProjectController extends Controller
{
    /**
     * Turn a won lead into a project, then open it to complete the details.
     */
    public function __invoke(Request $request, Lead $lead): RedirectResponse
    {
        $project = $lead->convertToProject($request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Project {$project->project_code} dibuat. Lengkapi judul dan paketnya.",
        ]);

        return to_route('admin.projects.edit', $project);
    }
}
