<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    public function test_sitemap_lists_the_public_pages()
    {
        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml')
            ->assertSee('<loc>'.route('home').'</loc>', false)
            ->assertSee('<loc>'.route('project-status').'</loc>', false);
    }

    public function test_robots_points_to_the_sitemap_and_keeps_admin_out()
    {
        $this->get('/robots.txt')
            ->assertOk()
            ->assertSee('Sitemap: '.route('sitemap'), false)
            ->assertSee('Disallow: /admin', false);
    }

    public function test_links_use_https_when_the_tunnel_forwards_an_https_request()
    {
        $this->withHeaders(['X-Forwarded-Proto' => 'https'])
            ->get('/sitemap.xml')
            ->assertSee('<loc>https://', false)
            ->assertDontSee('<loc>http://', false);
    }

    public function test_forwarded_headers_from_other_hosts_are_ignored()
    {
        $this->withServerVariables(['REMOTE_ADDR' => '192.168.1.50'])
            ->withHeaders(['X-Forwarded-Proto' => 'https'])
            ->get('/sitemap.xml')
            ->assertDontSee('<loc>https://', false);
    }
}
