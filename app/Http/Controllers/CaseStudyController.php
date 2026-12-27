<?php

namespace App\Http\Controllers;

use App\Content\SiteContent;
use Inertia\Inertia;
use Inertia\Response;

class CaseStudyController extends Controller
{
    /**
     * The story behind a published portfolio project.
     */
    public function __invoke(string $slug, SiteContent $content): Response
    {
        $projects = array_values(array_filter($content->projects(), fn (array $project) => $project['hasPage']));
        $index = array_search($slug, array_column($projects, 'slug'), true);

        abort_if($index === false, 404);

        $next = $projects[($index + 1) % count($projects)];

        return Inertia::render('public/case-study', [
            'content' => ['casePage' => $content->get('casePage')],
            'project' => $projects[$index],
            // The only case study has nothing to continue to.
            'next' => $next['slug'] === $slug ? null : ['slug' => $next['slug'], 'title' => $next['title']],
        ]);
    }
}
