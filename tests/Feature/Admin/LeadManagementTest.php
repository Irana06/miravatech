<?php

namespace Tests\Feature\Admin;

use App\Enums\LeadStageEnum;
use App\Enums\LostReasonEnum;
use App\Enums\ServiceEnum;
use App\Mail\LeadReminder;
use App\Models\Lead;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LeadManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
        config(['miravatech.email' => 'services@miravatech.dev']);
    }

    public function test_only_admins_can_use_the_leads()
    {
        $lead = Lead::factory()->create();

        $this->get(route('admin.leads.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create());
        $this->get(route('admin.leads.index'))->assertForbidden();
        $this->get(route('admin.leads.show', $lead))->assertForbidden();
        $this->post(route('admin.leads.activity', $lead), ['stage' => 'won'])->assertForbidden();
        $this->post(route('admin.leads.project', $lead))->assertForbidden();
        $this->delete(route('admin.leads.destroy', $lead))->assertForbidden();
        $this->assertModelExists($lead);
    }

    public function test_an_admin_adds_and_edits_a_whatsapp_lead()
    {
        $this->actingAs($this->admin);
        $payload = [
            'name' => 'Budi',
            'phone' => '0812-3456-7890',
            'service' => ServiceEnum::Mobile->value,
            'source' => 'whatsapp',
            'locale' => 'id',
            'value' => '7.500.000',
            'follow_up_on' => '2026-12-30',
            'owner_id' => $this->admin->id,
        ];

        $this->post(route('admin.leads.store'), $payload)->assertSessionHasNoErrors();

        $lead = Lead::sole();
        $this->assertSame('081234567890', $lead->phone);
        $this->assertSame('7500000.00', $lead->value);
        $this->assertSame(LeadStageEnum::New, $lead->stage);

        $this->put(route('admin.leads.update', $lead), [...$payload, 'name' => 'Budi Santoso'])->assertSessionHasNoErrors();
        $this->assertSame('Budi Santoso', $lead->fresh()?->name);

        $this->get(route('admin.leads.edit', $lead))->assertInertia(fn (Assert $page) => $page
            ->component('admin/leads/edit')
            ->where('lead.follow_up_on', '2026-12-30'));
    }

    public function test_a_lead_needs_a_contact_and_an_admin_as_owner()
    {
        $this->actingAs($this->admin)->post(route('admin.leads.store'), [
            'name' => 'Budi',
            'service' => 'website',
            'source' => 'whatsapp',
            'locale' => 'id',
            'owner_id' => User::factory()->create()->id,
        ])->assertSessionHasErrors(['email', 'owner_id']);
    }

    public function test_activity_moves_the_stage_and_keeps_a_history()
    {
        $lead = Lead::factory()->create(['follow_up_on' => '2026-12-01']);
        $this->actingAs($this->admin);

        $this->post(route('admin.leads.activity', $lead), [
            'stage' => 'contacted',
            'note' => 'Minta contoh katalog.',
            'follow_up_on' => '2027-01-05',
        ])->assertSessionHasNoErrors();

        $lead->refresh();
        $this->assertSame(LeadStageEnum::Contacted, $lead->stage);
        $this->assertSame('2027-01-05', $lead->follow_up_on?->toDateString());

        $activity = $lead->activities()->sole();
        $this->assertSame('Minta contoh katalog.', $activity->note);
        $this->assertSame($this->admin->id, $activity->user_id);

        $this->get(route('admin.leads.show', $lead))->assertInertia(fn (Assert $page) => $page
            ->component('admin/leads/show')
            ->where('lead.activities.0.stage', 'contacted'));
    }

    public function test_losing_a_lead_needs_a_reason_and_clears_the_follow_up()
    {
        $lead = Lead::factory()->create(['follow_up_on' => '2026-12-01']);
        $this->actingAs($this->admin);

        $this->post(route('admin.leads.activity', $lead), ['stage' => 'lost'])->assertSessionHasErrors('lost_reason');

        $this->post(route('admin.leads.activity', $lead), [
            'stage' => 'lost',
            'lost_reason' => 'price',
            'follow_up_on' => '2027-01-05',
        ])->assertSessionHasNoErrors();

        $lead->refresh();
        $this->assertSame(LostReasonEnum::Price, $lead->lost_reason);
        $this->assertNull($lead->follow_up_on);

        // Reopening forgets why it was lost.
        $this->post(route('admin.leads.activity', $lead), ['stage' => 'contacted', 'lost_reason' => 'price']);
        $this->assertNull($lead->fresh()?->lost_reason);
    }

    public function test_a_lead_becomes_a_project_only_once()
    {
        $lead = Lead::factory()->create(['name' => 'Budi', 'service' => ServiceEnum::Website, 'value' => 3_500_000]);
        $this->actingAs($this->admin);

        $this->post(route('admin.leads.project', $lead));
        $this->post(route('admin.leads.project', $lead));

        $project = Project::sole();
        $this->assertSame('Pembuatan Website Budi', $project->title);
        $this->assertSame($lead->phone, $project->guest_phone);
        $this->assertSame('3500000.00', $project->budget);

        $lead->refresh();
        $this->assertSame($project->id, $lead->project_id);
        $this->assertSame(LeadStageEnum::Won, $lead->stage);
        $this->assertNotNull($lead->won_at);
    }

    public function test_the_list_filters_and_totals_by_stage()
    {
        $due = Lead::factory()->create(['follow_up_on' => Lead::today(), 'value' => 1_000_000, 'owner_id' => $this->admin->id]);
        Lead::factory()->create(['value' => 2_000_000]);

        $this->actingAs($this->admin)->get(route('admin.leads.index'))->assertInertia(fn (Assert $page) => $page
            ->has('leads.data', 2)
            ->where('leads.data.0.id', $due->id)
            ->where('stages.0.count', 2)
            ->where('stages.0.total', 3_000_000));

        foreach ([['due' => 1], ['owner' => $this->admin->id], ['search' => $due->name]] as $filter) {
            $this->get(route('admin.leads.index', $filter))->assertInertia(fn (Assert $page) => $page
                ->has('leads.data', 1)
                ->where('leads.data.0.id', $due->id));
        }

        $this->get(route('admin.leads.index', ['stage' => 'won']))->assertInertia(fn (Assert $page) => $page->has('leads.data', 0));
    }

    public function test_due_follows_the_calendar_day_in_indonesia()
    {
        // 18:00 UTC on the 26th is already the 27th in Jakarta.
        $this->travelTo('2026-12-26 18:00:00');
        Lead::factory()->create(['follow_up_on' => '2026-12-27']);
        Lead::factory()->create(['follow_up_on' => '2026-12-28']);

        $this->assertSame(1, Lead::query()->due()->count());
    }

    public function test_each_owner_is_reminded_of_their_own_due_leads()
    {
        Mail::fake();
        $mine = Lead::factory()->create(['follow_up_on' => Lead::today(), 'owner_id' => $this->admin->id]);
        $unassigned = Lead::factory()->create(['follow_up_on' => Lead::today()]);
        Lead::factory()->create(['follow_up_on' => now()->addWeek()]);
        Lead::factory()->create(['follow_up_on' => Lead::today()])->forceFill(['stage' => LeadStageEnum::Lost])->save();

        $this->artisan('leads:remind')->assertSuccessful();

        Mail::assertSentCount(2);
        Mail::assertSent(LeadReminder::class, fn (LeadReminder $mail) => $mail->hasTo($this->admin->email)
            && $mail->leads->modelKeys() === [$mine->id]
            && str_contains($mail->render(), route('admin.leads.show', $mine)));
        Mail::assertSent(LeadReminder::class, fn (LeadReminder $mail) => $mail->hasTo('services@miravatech.dev')
            && $mail->leads->modelKeys() === [$unassigned->id]);
    }

    public function test_no_reminder_is_sent_when_nothing_is_due()
    {
        Mail::fake();

        $this->artisan('leads:remind')->assertSuccessful();

        Mail::assertNothingSent();
    }

    public function test_quiet_leads_are_deleted_after_a_year_but_projects_and_active_leads_stay()
    {
        $this->travel(-13)->months();
        $quiet = Lead::factory()->create();
        $active = Lead::factory()->create();
        $client = Lead::factory()->create();
        $client->convertToProject();

        $this->travelBack();
        $active->log($active->stage, 'Masih menunggu kabar.');

        $this->artisan('model:prune', ['--model' => [Lead::class]])->assertSuccessful();

        $this->assertModelMissing($quiet);
        $this->assertModelExists($active);
        $this->assertModelExists($client);
    }

    public function test_the_dashboard_sums_open_and_won_leads()
    {
        Lead::factory()->create(['value' => 1_000_000, 'follow_up_on' => Lead::today()]);
        Lead::factory()->create(['value' => 5_000_000])->convertToProject();

        $this->actingAs($this->admin)->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->where('leads.due_count', 1)
            ->where('leads.open_value', 1_000_000)
            ->where('leads.won_value', 5_000_000)
            ->where('leads.sources.0', ['label' => 'WhatsApp', 'total' => 2, 'won' => 1]));
    }

    public function test_the_migration_keeps_existing_contact_messages()
    {
        $migration = require database_path('migrations/2026_12_27_000000_create_leads_tables.php');
        $migration->down();
        $id = (string) Str::uuid();
        DB::table('contact_messages')->insert([
            'id' => $id,
            'name' => 'Siti',
            'email' => 'siti@example.com',
            'service' => 'website',
            'message' => 'Butuh website toko kue.',
            'created_at' => '2026-12-26 03:00:00',
            'updated_at' => '2026-12-26 03:05:00',
        ]);

        $migration->up();

        $lead = Lead::findOrFail($id);
        $this->assertSame('Butuh website toko kue.', $lead->need);
        $this->assertSame('2026-12-26 03:00:00', $lead->created_at?->toDateTimeString());

        $migration->down();
        $this->assertSame('Butuh website toko kue.', DB::table('contact_messages')->value('message'));
        $migration->up();
    }
}
