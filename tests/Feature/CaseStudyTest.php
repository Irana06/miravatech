<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CaseStudyTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_case_study_opens_in_both_languages_and_is_in_the_sitemap()
    {
        $sitemap = (string) $this->get('/sitemap.xml')->getContent();

        foreach (config('miravatech.case_studies') as $slug) {
            foreach (['case-study', 'en.case-study'] as $route) {
                $this->get(route($route, $slug))->assertInertia(fn (Assert $page) => $page
                    ->component('public/case-study')
                    ->where('slug', $slug)
                    ->where('languages.en', route('en.case-study', $slug)));
                $this->assertStringContainsString('<loc>'.route($route, $slug).'</loc>', $sitemap);
            }
        }
    }

    public function test_an_unknown_case_study_is_not_found()
    {
        $this->get('/portofolio/tidak-ada')->assertNotFound();
        $this->get('/en/portfolio/finsight')->assertNotFound();
    }

    public function test_the_routes_and_the_texts_list_the_same_projects()
    {
        $studies = (string) file_get_contents(resource_path('js/data/case-studies.ts'));
        $portfolio = (string) file_get_contents(resource_path('js/data/portfolio.ts'));

        preg_match_all("/^    '?([a-z-]+)'?: \{\$/m", $studies, $written);
        preg_match_all("/slug: '([a-z-]+)'/", $portfolio, $linked);

        $this->assertSame(config('miravatech.case_studies'), $written[1]);
        $this->assertSame(config('miravatech.case_studies'), $linked[1]);
    }
}
