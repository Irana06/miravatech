<?php

namespace App\Http\Controllers;

use App\Enums\StatusEnum;
use App\Http\Requests\ReviewRequest;
use App\Models\Project;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class ReviewController extends Controller
{
    /**
     * Let a client with a finished project leave one review. It stays hidden until approved.
     */
    public function __invoke(ReviewRequest $request): RedirectResponse
    {
        $locale = app()->getLocale() === 'en' ? 'en' : 'id';
        $project = Project::query()
            ->where('project_code', Str::upper(trim($request->validated('kode'))))
            ->where('status', StatusEnum::Completed)
            ->firstOrFail();

        // A second submit keeps the first review instead of failing on the unique project.
        $project->review()->createOrFirst([], [
            ...$request->safe()->only(['name', 'role', 'quote']),
            'locale' => $locale,
        ]);

        return to_route($locale === 'en' ? 'en.project-status' : 'project-status', ['kode' => $project->project_code]);
    }
}
