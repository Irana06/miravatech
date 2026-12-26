<?php

namespace Tests\Feature;

use App\Enums\StatusEnum;
use App\Models\Project;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, mixed>
     */
    private function payload(Project $project): array
    {
        return [
            'kode' => $project->project_code,
            'quote' => 'Pengerjaannya rapi dan komunikasinya jelas.',
            'name' => 'Siti',
            'role' => 'Pemilik toko kue',
            'consent' => '1',
        ];
    }

    public function test_a_client_reviews_a_finished_project_once()
    {
        $project = Project::factory()->guest()->create(['status' => StatusEnum::Completed]);
        $url = route('project-status', ['kode' => $project->project_code]);

        $this->get($url)->assertInertia(fn (Assert $page) => $page->where('project.review', 'open'));
        $this->post(route('review.store'), $this->payload($project))->assertSessionHasNoErrors()->assertRedirect($url);
        $this->post(route('review.store'), [...$this->payload($project), 'name' => 'Orang lain']);

        $this->assertSame('Siti', Review::sole()->name);
        $this->get($url)->assertInertia(fn (Assert $page) => $page->where('project.review', 'sent'));
    }

    public function test_an_unfinished_or_unknown_project_cannot_be_reviewed()
    {
        $project = Project::factory()->guest()->create();

        $this->get(route('project-status', ['kode' => $project->project_code]))
            ->assertInertia(fn (Assert $page) => $page->where('project.review', null));
        $this->post(route('review.store'), $this->payload($project))->assertNotFound();
        $this->post(route('review.store'), [...$this->payload($project), 'kode' => 'MRV-AAAA-AAAA'])->assertNotFound();
        $this->assertDatabaseEmpty(Review::class);
    }

    public function test_a_review_needs_consent_and_answers_in_english()
    {
        $project = Project::factory()->guest()->create(['status' => StatusEnum::Completed]);

        $this->post(route('en.review.store'), ['kode' => $project->project_code, 'quote' => 'Good', 'name' => ''])
            ->assertSessionHasErrors(['name', 'consent', 'quote' => 'Write between 20 and 600 characters.']);
    }

    public function test_only_approved_reviews_reach_the_home_page()
    {
        $review = Review::factory()->create();
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('reviews', 0));

        $this->put(route('admin.reviews.update', $review), ['approved' => 1])->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->put(route('admin.reviews.update', $review), ['approved' => 1])->assertForbidden();

        $this->actingAs(User::factory()->admin()->create());
        $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page->where('pendingReviews', 1));
        $this->put(route('admin.reviews.update', $review), ['approved' => 1])->assertRedirect();

        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
            ->has('reviews', 1)
            ->where('reviews.0.name', $review->name)
            ->missing('reviews.0.project_id'));
        $this->get(route('admin.reviews.index'))->assertInertia(fn (Assert $page) => $page
            ->component('admin/reviews/index')
            ->where('reviews.data.0.approved', true));

        $this->put(route('admin.reviews.update', $review), ['approved' => 0]);
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('reviews', 0));

        $this->delete(route('admin.reviews.destroy', $review));
        $this->assertModelMissing($review);
    }
}
