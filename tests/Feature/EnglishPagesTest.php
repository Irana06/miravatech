<?php

namespace Tests\Feature;

use App\Enums\StatusEnum;
use App\Models\ContactMessage;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EnglishPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_each_public_page_declares_its_language_and_its_translation()
    {
        foreach (['home', 'project-status', 'privacy'] as $name) {
            $this->get(route($name))
                ->assertOk()
                ->assertSee('<html lang="id"', false)
                ->assertSee('hreflang="en" href="'.route("en.{$name}").'"', false)
                ->assertInertia(fn (Assert $page) => $page->where('locale', 'id'));

            $this->get(route("en.{$name}"))
                ->assertOk()
                ->assertSee('<html lang="en"', false)
                ->assertSee('hreflang="id" href="'.route($name).'"', false)
                ->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));
        }
    }

    public function test_packages_are_translated_and_fall_back_to_indonesian()
    {
        $this->seed(ProductSeeder::class);
        Product::where('slug', 'website-take')->update(['tagline_en' => null, 'features_en' => null]);

        $this->get(route('en.home'))->assertInertia(fn (Assert $page) => $page
            ->where('categories.1.name', 'Mobile App')
            ->where('categories.0.products.0.tagline', 'Small business & personal')
            ->where('categories.0.products.0.wa_template', null)
            ->where('categories.0.products.1.tagline', 'Bisnis yang sedang tumbuh')
            ->where('categories.0.products.1.features.0', 'Website multi-halaman + panel admin')
            ->where('categories.3.products.0.name', 'Website Recovery')
            ->where('services.0.label', 'Website Development'));

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
            ->where('categories.0.products.0.tagline', 'UMKM & personal')
            ->where('categories.3.products.0.name', 'Pemulihan Website'));
    }

    public function test_every_seeded_package_has_a_matching_number_of_english_features()
    {
        $this->seed(ProductSeeder::class);

        foreach (Product::all() as $product) {
            $this->assertCount(count($product->features ?? []), $product->features_en ?? [], $product->slug);
        }
    }

    public function test_project_status_is_translated_and_the_switch_keeps_the_code()
    {
        $project = Project::factory()->guest()->create();
        $project->updateStatus(StatusEnum::Design);

        $this->get(route('en.project-status', ['kode' => $project->project_code]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('project.status_label', 'Design')
                ->where('project.timeline.0.label', 'Brief received')
                ->where('languages.id', route('project-status', ['kode' => $project->project_code])));
    }

    public function test_the_contact_form_answers_in_english()
    {
        Mail::fake();

        $this->post(route('en.contact.store'), ['name' => ''])
            ->assertSessionHasErrors(['name' => 'Enter your name, up to 100 characters.']);

        $this->post(route('en.contact.store'), [
            'name' => 'Jane',
            'email' => 'jane@example.com',
            'service' => 'website',
            'message' => 'I need a website for my shop.',
        ])->assertSessionHasNoErrors();

        $this->assertSame('Jane', ContactMessage::sole()->name);
    }

    public function test_admins_can_edit_the_english_text()
    {
        $this->actingAs(User::factory()->admin()->create());
        $category = ProductCategory::factory()->create();

        $this->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => 'Paket Kilat',
            'name_en' => 'Express',
            'tagline_en' => 'Ready in a week',
            'features' => "Satu\nDua",
            'features_en' => "One\n\n Two ",
        ])->assertSessionHasNoErrors();

        $product = Product::firstWhere('name', 'Paket Kilat');
        $this->assertSame('Express', $product->name_en);
        $this->assertSame('Ready in a week', $product->tagline_en);
        $this->assertSame(['One', 'Two'], $product->features_en);

        $this->put(route('admin.categories.update', $category), ['name' => 'Desain', 'name_en' => 'Design'])
            ->assertSessionHasNoErrors();
        $this->assertSame('Design', $category->refresh()->name_en);
    }
}
