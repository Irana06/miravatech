<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProjectStatusRequest;
use App\Mail\ProjectUpdated;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Throwable;

class ProjectStatusUpdateController extends Controller
{
    /**
     * Move a project to a status (or add a note) and log it for the client.
     */
    public function __invoke(ProjectStatusRequest $request, Project $project): RedirectResponse
    {
        $project->updateStatus($request->status(), $request->comment());

        $emailed = $request->shouldNotify() ? $this->emailClient($project, $request->comment()) : null;

        Inertia::flash('toast', [
            'type' => $emailed === false ? 'error' : 'success',
            'message' => "Status diperbarui: {$project->status->label()}.".match ($emailed) {
                true => ' Email terkirim ke klien.',
                false => ' Email ke klien gagal terkirim.',
                null => '',
            },
        ]);

        return to_route('admin.projects.show', $project);
    }

    /**
     * The status is already saved, so a mail failure is only reported. Null when the client has no email.
     */
    private function emailClient(Project $project, ?string $comment): ?bool
    {
        $email = $project->clientEmail();

        if ($email === null) {
            return null;
        }

        try {
            Mail::to($email)->send(new ProjectUpdated($project, $comment));

            return true;
        } catch (Throwable $exception) {
            report($exception);

            return false;
        }
    }
}
