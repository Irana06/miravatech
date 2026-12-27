<?php

namespace Tests\Feature;

use App\Content\SiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CaseStudyTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_case_study_opens_in_both_languages_and_is_in_the_sitemap()
    {
        $sitemap = (string) $this->get('/sitemap.xml')->getContent();

        foreach (app(SiteContent::class)->caseStudies() as $slug) {
            foreach (['case-study', 'en.case-study'] as $route) {
                $this->get(route($route, $slug))->assertInertia(fn (Assert $page) => $page
                    ->component('public/case-study')
                    ->where('project.slug', $slug)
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
}
