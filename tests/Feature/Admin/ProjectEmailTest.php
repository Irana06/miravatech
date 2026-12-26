<?php

namespace Tests\Feature\Admin;

use App\Enums\StatusEnum;
use App\Mail\ProjectUpdated;
use App\Models\Lead;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Tests\TestCase;

class ProjectEmailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->admin()->create());
    }

    public function test_the_client_is_emailed_in_their_language_when_the_box_is_ticked()
    {
        Mail::fake();
        $project = Project::factory()->guest()->create(['locale' => 'en', 'guest_email' => 'jane@example.com']);

        $this->post(route('admin.projects.status', $project), ['status' => 'completed', 'comment' => 'It is <live>.', 'notify' => 'on'])->assertRedirect();

        Mail::assertSent(ProjectUpdated::class, function (ProjectUpdated $mail) use ($project) {
            $mail->assertTo('jane@example.com');
            $mail->assertSeeInText('Status: Online & handover', false);
            $mail->assertSeeInText('It is <live>.', false);
            $mail->assertSeeInText('leave a review: '.route('en.project-status', ['kode' => $project->project_code]), false);

            return true;
        });
    }

    public function test_no_email_without_the_box_or_without_an_address()
    {
        Mail::fake();
        $project = Project::factory()->guest()->create();
        $this->post(route('admin.projects.status', $project), ['status' => 'design']);

        $project->update(['guest_email' => null]);
        $this->post(route('admin.projects.status', $project), ['status' => 'development', 'notify' => 'on'])->assertRedirect();

        Mail::assertNothingSent();
        $this->assertSame(StatusEnum::Development, $project->fresh()?->status);
    }

    public function test_the_status_is_kept_when_the_email_fails()
    {
        Mail::shouldReceive('to')->once()->andThrow(new RuntimeException('Lark is down'));
        $project = Project::factory()->guest()->create();

        $this->post(route('admin.projects.status', $project), ['status' => 'review', 'notify' => 'on'])->assertRedirect();

        $this->assertSame(StatusEnum::Review, $project->fresh()?->status);
    }

    public function test_a_project_keeps_the_language_of_its_lead()
    {
        $this->assertSame('en', Lead::factory()->create(['locale' => 'en'])->convertToProject()->locale);
    }
}
