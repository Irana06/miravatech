<?php

namespace Tests\Feature\Admin;

use App\Content\Schema;
use App\Content\SiteContent;
use App\Mail\ContactMessageReceived;
use App\Models\Content;
use App\Models\PortfolioItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ContentManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create(['name' => 'Yushika']);
    }

    /**
     * What the editor would send for a section that has not been touched.
     *
     * @param  array<string, mixed>  $changes
     * @return array<string, mixed>
     */
    private function payload(string $key, array $changes = []): array
    {
        $data = app(SiteContent::class)->raw($key);

        return [...(isset(Schema::find($key)['toggle']) ? ['visible' => true] : []), ...$data, ...$changes];
    }

    public function test_only_admins_reach_the_content_routes()
    {
        $requests = [
            ['get', route('admin.content.index')],
            ['get', route('admin.content.edit', 'hero')],
            ['put', route('admin.content.update', 'hero')],
            ['post', route('admin.content.preview', 'hero')],
            ['post', route('admin.content.restore', ['hero', 1])],
            ['post', route('admin.content.images')],
            ['get', route('admin.portfolio.index')],
            ['post', route('admin.portfolio.store')],
            ['put', route('admin.portfolio.update', 'monshika')],
            ['post', route('admin.portfolio.move', 'monshika')],
            ['delete', route('admin.portfolio.destroy', 'monshika')],
        ];

        foreach ($requests as [$method, $url]) {
            $this->{$method}($url)->assertRedirect(route('login'));
        }

        $this->actingAs(User::factory()->create());

        foreach ($requests as [$method, $url]) {
            $this->{$method}($url)->assertForbidden();
        }

        $this->assertDatabaseEmpty(Content::class);
        $this->assertDatabaseCount(PortfolioItem::class, 5);
    }

    public function test_every_section_opens_and_its_first_text_can_be_saved_unchanged()
    {
        $this->actingAs($this->admin);
        $keys = [...array_keys(Schema::sections()), ...PortfolioItem::all()->map->contentKey()];

        foreach ($keys as $key) {
            $before = app(SiteContent::class)->get($key, 'id');

            $this->get(route('admin.content.edit', $key))->assertInertia(fn (Assert $page) => $page
                ->component('admin/content/edit')
                ->where('section.key', $key));
            $this->put(route('admin.content.update', $key), $this->payload($key))
                ->assertSessionHasNoErrors()
                ->assertRedirect(route('admin.content.edit', $key));

            $this->assertEquals($before, app(SiteContent::class)->get($key, 'id'), $key);
        }

        $this->get(route('admin.content.edit', 'tidak-ada'))->assertNotFound();
        $this->put(route('admin.content.update', 'project:tidak-ada'), [])->assertNotFound();
    }

    public function test_a_saved_text_is_live_in_both_languages()
    {
        $this->actingAs($this->admin)->put(route('admin.content.update', 'hero'), $this->payload('hero', [
            'intro' => ['id' => 'Pengantar baru <script>alert(1)</script>', 'en' => 'A new intro'],
        ]))->assertSessionHasNoErrors();

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
            ->where('content.hero.intro', 'Pengantar baru <script>alert(1)</script>'));
        // The page itself never holds the tag, only its escaped form.
        $this->assertStringNotContainsString('<script>alert(1)', (string) $this->get(route('home'))->getContent());
        $this->get(route('en.home'))->assertInertia(fn (Assert $page) => $page->where('content.hero.intro', 'A new intro'));
    }

    public function test_both_languages_are_required()
    {
        $this->actingAs($this->admin);

        $this->put(route('admin.content.update', 'hero'), $this->payload('hero', ['intro' => ['id' => 'Hanya Indonesia', 'en' => '']]))
            ->assertSessionHasErrors(['intro.en' => 'Wajib diisi.']);

        // An optional text may be empty, but not in one language only.
        $options = $this->payload('aftercare')['options'];
        $options[1]['badge'] = ['id' => 'Baru', 'en' => null];
        $this->put(route('admin.content.update', 'aftercare'), $this->payload('aftercare', ['options' => $options]))
            ->assertSessionHasErrors(['options.1.badge.en' => 'Isi juga bahasa yang ini.']);

        $this->assertDatabaseEmpty(Content::class);
    }

    public function test_limits_links_and_placeholders_are_checked()
    {
        $this->actingAs($this->admin);
        $long = ['id' => str_repeat('a', 501), 'en' => 'ok'];
        $this->put(route('admin.content.update', 'hero'), $this->payload('hero', ['intro' => $long, 'lines' => ['id' => ['satu', 'dua'], 'en' => ['a', 'b', 'c']]]))
            ->assertSessionHasErrors(['intro.id' => 'Maksimal 500 karakter.', 'lines.id' => 'Minimal 3 baris.']);

        $team = [['name' => 'A', 'role' => ['id' => 'x', 'en' => 'x'], 'url' => 'javascript:alert(1)']];
        $this->put(route('admin.content.update', 'about'), $this->payload('about', ['team' => $team]))->assertSessionHasErrors('team.0.url');
        $this->put(route('admin.content.update', 'about'), $this->payload('about', ['team' => []]))->assertSessionHasErrors('team');

        $this->put(route('admin.content.update', 'whatsapp'), $this->payload('whatsapp', ['package' => ['id' => 'Paket {paket}', 'en' => '{paket} {kategori}']]))
            ->assertSessionHasErrors(['package.id' => 'Teks ini harus memuat {kategori}.']);

        $this->put(route('admin.content.update', 'company'), $this->payload('company', ['email' => 'bukan-email', 'whatsapp' => '0812 abc']))
            ->assertSessionHasErrors(['email', 'whatsapp']);
    }

    public function test_unknown_fields_are_dropped()
    {
        $this->actingAs($this->admin);
        $steps = $this->payload('process')['steps'];
        $steps[0]['rahasia'] = 'x';

        $this->put(route('admin.content.update', 'process'), $this->payload('process', ['steps' => $steps, 'is_admin' => true]))->assertSessionHasNoErrors();

        $data = Content::sole()->data;
        $this->assertArrayNotHasKey('is_admin', $data);
        $this->assertArrayNotHasKey('rahasia', $data['steps'][0]);
    }

    public function test_the_last_ten_versions_are_kept_with_their_author_and_can_be_restored()
    {
        $this->actingAs($this->admin);

        foreach (range(1, 12) as $number) {
            $this->put(route('admin.content.update', 'hero'), $this->payload('hero', ['consult' => ['id' => "Versi {$number}", 'en' => "Version {$number}"]]));
        }

        $this->assertDatabaseCount(Content::class, 10);
        $oldest = Content::oldest('id')->firstOrFail();
        $this->assertSame('Versi 3', $oldest->data['consult']['id']);

        $this->get(route('admin.content.edit', 'hero'))->assertInertia(fn (Assert $page) => $page
            ->has('versions', 10)
            ->where('versions.0.by', 'Yushika'));

        $this->post(route('admin.content.restore', ['hero', $oldest->id]))->assertRedirect();
        $this->assertSame('Versi 3', app(SiteContent::class)->text('hero', 'consult', 'id'));

        // A version belongs to its own section.
        $this->post(route('admin.content.restore', ['faq', Content::latest('id')->value('id')]))->assertNotFound();
    }

    public function test_a_preview_is_only_visible_to_the_admin_who_made_it()
    {
        $this->actingAs($this->admin);
        $url = $this->post(route('admin.content.preview', 'hero'), $this->payload('hero', ['consult' => ['id' => 'Coba dulu', 'en' => 'Try first']]))
            ->assertOk()
            ->json('id');

        $this->get($url)
            ->assertHeader('X-Robots-Tag', 'noindex')
            ->assertInertia(fn (Assert $page) => $page
                ->where('content.hero.consult', 'Coba dulu')
                ->where('languages.en', fn (string $en) => str_contains($en, 'pratinjau=')));
        $this->get(route('home'))->assertHeaderMissing('X-Robots-Tag')
            ->assertInertia(fn (Assert $page) => $page->where('content.hero.consult', 'Konsultasi gratis'));

        $other = User::factory()->admin()->create();
        $this->actingAs($other)->get($url)->assertInertia(fn (Assert $page) => $page->where('content.hero.consult', 'Konsultasi gratis'));

        auth()->logout();
        $this->get($url)->assertInertia(fn (Assert $page) => $page->where('content.hero.consult', 'Konsultasi gratis'));
        $this->assertDatabaseEmpty(Content::class);
    }

    public function test_an_invalid_preview_is_refused_like_a_save()
    {
        $this->actingAs($this->admin)
            ->postJson(route('admin.content.preview', 'hero'), $this->payload('hero', ['consult' => ['id' => '', 'en' => '']]))
            ->assertJsonValidationErrors(['consult.id', 'consult.en']);
    }

    public function test_a_hidden_section_leaves_the_page()
    {
        $this->actingAs($this->admin)->put(route('admin.content.update', 'process'), $this->payload('process', ['visible' => false]));

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
            ->missing('content.process')
            ->where('site.sections', ['services', 'pricing', 'status', 'portfolio', 'about', 'faq', 'aftercare']));
        $this->get(route('admin.content.index'))->assertInertia(fn (Assert $page) => $page
            ->where('groups.Halaman depan.2.key', 'process')
            ->where('groups.Halaman depan.2.hidden', true));
    }

    public function test_company_details_come_from_env_until_saved_and_then_reach_every_place()
    {
        config(['miravatech.whatsapp' => '081111111111', 'miravatech.business_hours' => 'Senin-Jumat 09.00-17.00 WIB']);
        $this->get(route('en.home'))->assertInertia(fn (Assert $page) => $page
            ->where('site.company.whatsapp', '081111111111')
            ->where('site.company.hours', 'Monday-Friday 09.00-17.00 WIB (UTC+7)')
            ->missing('site.company.terms'));

        $this->actingAs($this->admin)->put(route('admin.content.update', 'company'), $this->payload('company', [
            'whatsapp' => '6282222222222',
            'email' => 'halo@miravatech.dev',
            'instagram' => null,
        ]))->assertSessionHasNoErrors();

        $home = $this->get(route('home'));
        $home->assertInertia(fn (Assert $page) => $page->where('site.company.instagram', null));
        $this->assertStringContainsString('"telephone":"+6282222222222"', (string) $home->getContent());

        Mail::fake();
        $this->withoutDefer();
        $this->post(route('contact.store'), ['name' => 'Siti', 'email' => 'siti@example.com', 'service' => 'website', 'message' => 'Butuh website toko kue.']);
        Mail::assertSent(ContactMessageReceived::class, fn (ContactMessageReceived $mail) => $mail->hasTo('halo@miravatech.dev'));
    }

    public function test_the_team_and_service_names_reach_google()
    {
        $this->actingAs($this->admin);
        $this->put(route('admin.content.update', 'about'), $this->payload('about', ['team' => [['name' => 'Rani </script>', 'role' => ['id' => 'Desainer', 'en' => 'Designer'], 'url' => null]]]))->assertSessionHasNoErrors();

        preg_match('#<script type="application/ld\+json">(.*?)</script>#s', (string) $this->get(route('home'))->getContent(), $match);
        $schema = json_decode($match[1], true, flags: JSON_THROW_ON_ERROR);

        $this->assertSame([['@type' => 'Person', 'name' => 'Rani </script>']], $schema['founder']);
    }
}
