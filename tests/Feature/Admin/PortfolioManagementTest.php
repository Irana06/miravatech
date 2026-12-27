<?php

namespace Tests\Feature\Admin;

use App\Content\SiteContent;
use App\Models\Content;
use App\Models\PortfolioItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->actingAs(User::factory()->admin()->create());
    }

    private function upload(?UploadedFile $file = null): string
    {
        return (string) $this->postJson(route('admin.content.images'), ['image' => $file ?? UploadedFile::fake()->image('sampul.png', 1200, 900)])
            ->assertOk()
            ->json('path');
    }

    /**
     * @param  array<string, mixed>  $changes
     * @return array<string, mixed>
     */
    private function project(array $changes = []): array
    {
        return [
            'title' => 'Toko Kue',
            'category' => ['id' => 'Website', 'en' => 'Website'],
            'summary' => ['id' => 'Website toko kue.', 'en' => 'A bakery website.'],
            'highlights' => ['id' => [], 'en' => []],
            'image' => '/images/portfolio/monshika.webp',
            'alt' => ['id' => 'Beranda', 'en' => 'Home page'],
            'sections' => [['heading' => ['id' => 'Katalog', 'en' => 'Catalog'], 'text' => ['id' => 'Isi', 'en' => 'Text']]],
            'results' => [],
            'gallery' => [],
            ...$changes,
        ];
    }

    public function test_a_new_project_stays_hidden_until_it_is_filled_in_and_published()
    {
        $this->post(route('admin.portfolio.store'), ['slug' => 'Toko Kue'])->assertSessionHasErrors('slug');
        $this->post(route('admin.portfolio.store'), ['slug' => 'monshika'])->assertSessionHasErrors('slug');
        $this->post(route('admin.portfolio.store'), ['slug' => 'toko-kue'])->assertRedirect(route('admin.content.edit', 'project:toko-kue'));

        // Nothing to show yet, so it cannot be published.
        $this->put(route('admin.portfolio.update', 'toko-kue'), ['published' => 1]);
        $this->assertFalse(PortfolioItem::where('slug', 'toko-kue')->sole()->published);

        $this->put(route('admin.content.update', 'project:toko-kue'), $this->project())->assertSessionHasNoErrors();
        $this->get(route('case-study', 'toko-kue'))->assertNotFound();

        $preview = $this->postJson(route('admin.content.preview', 'project:toko-kue'), $this->project(['title' => 'Coba']))->json('id');
        $this->get($preview)->assertInertia(fn (Assert $page) => $page->component('public/case-study')->where('project.title', 'Coba'));

        $this->put(route('admin.portfolio.update', 'toko-kue'), ['published' => 1]);
        $this->get(route('en.case-study', 'toko-kue'))->assertInertia(fn (Assert $page) => $page
            ->where('project.summary', 'A bakery website.')
            ->where('project.sections.0.heading', 'Catalog'));
        $this->assertStringContainsString(route('case-study', 'toko-kue'), (string) $this->get('/sitemap.xml')->getContent());
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('projects', 6)->where('projects.5.title', 'Toko Kue'));
    }

    public function test_hiding_or_deleting_a_project_removes_its_page()
    {
        $this->put(route('admin.portfolio.update', 'monshika'), ['published' => 0]);
        $this->get(route('case-study', 'monshika'))->assertNotFound();
        $this->assertStringNotContainsString('monshika', (string) $this->get('/sitemap.xml')->getContent());

        $this->put(route('admin.content.update', 'project:otosora'), $this->project());
        $this->delete(route('admin.portfolio.destroy', 'otosora'))->assertRedirect();
        $this->get(route('case-study', 'otosora'))->assertNotFound();
        $this->assertDatabaseEmpty(Content::class);

        foreach (PortfolioItem::pluck('slug') as $slug) {
            $this->put(route('admin.portfolio.update', $slug), ['published' => 0]);
        }
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
            ->has('projects', 0)
            ->where('site.sections', fn ($sections) => ! collect($sections)->contains('portfolio')));
    }

    public function test_projects_can_be_reordered()
    {
        $this->post(route('admin.portfolio.move', 'otosora'), ['direction' => 'up']);
        $this->assertSame(['otosora', 'monshika'], array_column(array_slice(app(SiteContent::class)->projects(), 0, 2), 'slug'));

        // The first one has nowhere to go.
        $this->post(route('admin.portfolio.move', 'otosora'), ['direction' => 'up'])->assertRedirect();
        $this->assertSame('otosora', app(SiteContent::class)->projects()[0]['slug']);
        $this->post(route('admin.portfolio.move', 'otosora'), ['direction' => 'sideways'])->assertSessionHasErrors('direction');
    }

    public function test_an_uploaded_image_is_rewritten_as_webp_and_can_be_used()
    {
        $path = $this->upload(UploadedFile::fake()->image('besar.jpg', 2400, 1800));

        $this->assertMatchesRegularExpression('#^/storage/konten/[a-f0-9-]{36}\.webp$#', $path);
        $stored = (string) Storage::disk('public')->get(substr($path, 9));
        [$width, , $type] = getimagesizefromstring($stored);
        $this->assertSame([2000, IMAGETYPE_WEBP], [$width, $type]);

        $this->put(route('admin.content.update', 'project:monshika'), $this->project([
            'image' => $path,
            'imageEn' => $this->upload(),
            'gallery' => [['image' => $path, 'alt' => ['id' => 'Layar', 'en' => 'Screen'], 'caption' => ['id' => null, 'en' => null]]],
            'results' => [['value' => ['id' => '2 detik', 'en' => '2 seconds'], 'label' => ['id' => 'waktu buka', 'en' => 'load time']]],
        ]))->assertSessionHasNoErrors();

        $this->get(route('case-study', 'monshika'))->assertInertia(fn (Assert $page) => $page
            ->where('project.image', $path)
            ->where('project.gallery.0.caption', null)
            ->where('project.results.0.value', '2 detik'));
        $this->get(route('en.case-study', 'monshika'))->assertInertia(fn (Assert $page) => $page->where('project.image', fn (string $image) => $image !== $path));
    }

    public function test_files_that_are_not_safe_images_are_refused()
    {
        $svg = UploadedFile::fake()->createWithContent('gambar.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
        $fake = UploadedFile::fake()->createWithContent('gambar.png', '<?php echo 1;');
        // Starts like a PNG, but holds no image.
        $broken = UploadedFile::fake()->createWithContent('rusak.png', substr((string) UploadedFile::fake()->image('a.png', 600, 600)->get(), 0, 60));

        foreach ([$svg, $fake, $broken, UploadedFile::fake()->image('kecil.png', 100, 100), UploadedFile::fake()->image('besar.jpg', 600, 600)->size(5200)] as $file) {
            $this->postJson(route('admin.content.images'), ['image' => $file])->assertJsonValidationErrors('image');
        }

        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_a_sideways_phone_photo_is_turned_and_a_huge_image_is_refused()
    {
        // A JPEG with only an EXIF note that says: turn a quarter to the right.
        $jpeg = (string) UploadedFile::fake()->image('foto.jpg', 1200, 800)->get();
        $exif = "\xFF\xE1\x00\x22Exif\x00\x00MM\x00\x2A\x00\x00\x00\x08\x00\x01\x01\x12\x00\x03\x00\x00\x00\x01\x00\x06\x00\x00\x00\x00\x00\x00";
        $path = $this->upload(UploadedFile::fake()->createWithContent('foto.jpg', substr($jpeg, 0, 2).$exif.substr($jpeg, 2)));
        [$width, $height] = getimagesizefromstring((string) Storage::disk('public')->get(substr($path, 9)));
        $this->assertSame([800, 1200], [$width, $height]);

        // Only the header claims the size, so nothing this large is ever unpacked.
        $png = (string) UploadedFile::fake()->image('a.png', 600, 600)->get();
        $huge = substr($png, 0, 16).pack('NN', 9000, 9000).substr($png, 24);
        $this->postJson(route('admin.content.images'), ['image' => UploadedFile::fake()->createWithContent('besar.png', $huge)])
            ->assertJsonValidationErrors(['image' => 'Maksimal 24 megapiksel']);
    }

    public function test_only_images_of_the_site_can_be_used()
    {
        foreach (['https://example.com/a.webp', '/storage/konten/../../.env', '/images/portfolio/../og.jpg', '/storage/konten/3f0c2f4e-0000-4000-8000-000000000000.webp'] as $image) {
            $this->put(route('admin.content.update', 'project:monshika'), $this->project(['image' => $image]))->assertSessionHasErrors('image');
        }
    }

    public function test_unused_uploads_are_deleted_but_older_versions_keep_theirs()
    {
        $old = $this->upload();
        $unused = $this->upload();
        $this->put(route('admin.content.update', 'project:monshika'), $this->project(['image' => $old]));
        $this->put(route('admin.content.update', 'project:monshika'), $this->project());

        $this->artisan('content:prune-images')->assertSuccessful();
        Storage::disk('public')->assertExists(substr($unused, 9)); // still fresh: a form may be open

        $this->travel(2)->days();
        $this->artisan('content:prune-images')->assertSuccessful();
        Storage::disk('public')->assertExists(substr($old, 9));
        Storage::disk('public')->assertMissing(substr($unused, 9));
    }
}
