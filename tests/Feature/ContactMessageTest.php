<?php

namespace Tests\Feature;

use App\Enums\ServiceEnum;
use App\Http\Requests\ContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

class ContactMessageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutDefer();
        config(['miravatech.email' => 'services@miravatech.dev']);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'name' => "Siti O'Neil",
            'email' => 'siti@example.com',
            'service' => ServiceEnum::Website->value,
            'message' => 'Saya butuh website untuk toko kue <kecil> & katering.',
            ...$overrides,
        ];
    }

    public function test_a_message_is_saved_and_emailed_with_the_visitor_as_reply_to()
    {
        Mail::fake();

        $this->post(route('contact.store'), $this->payload())->assertSessionHasNoErrors()->assertRedirect();

        $message = ContactMessage::sole();
        $this->assertSame(ServiceEnum::Website, $message->service);
        $this->assertNotNull($message->emailed_at);

        Mail::assertSent(ContactMessageReceived::class, function (ContactMessageReceived $mail) {
            $mail->assertTo('services@miravatech.dev');
            $mail->assertHasReplyTo('siti@example.com');
            $mail->assertHasSubject("Pesan baru dari Siti O'Neil: Pembuatan Website");
            $mail->assertSeeInText('toko kue <kecil> & katering', false);

            return true;
        });
    }

    public function test_the_message_is_kept_when_the_mail_server_is_down()
    {
        Mail::shouldReceive('to')->once()->andThrow(new RuntimeException('Lark is down'));

        $this->post(route('contact.store'), $this->payload())->assertSessionHasNoErrors()->assertRedirect();

        $this->assertNull(ContactMessage::sole()->emailed_at);
    }

    public function test_invalid_input_is_rejected_field_by_field()
    {
        Mail::fake();

        $this->post(route('contact.store'), [
            'name' => "Siti\r\nBcc: victim@example.com",
            'email' => 'bukan-email',
            'service' => 'hacking',
            'message' => 'Hai',
        ])->assertSessionHasErrors(['name', 'email', 'service', 'message']);

        $this->assertDatabaseEmpty(ContactMessage::class);
        Mail::assertNothingSent();
    }

    public function test_a_bot_that_fills_the_trap_is_ignored_without_noticing()
    {
        Mail::fake();

        $this->post(route('contact.store'), $this->payload([ContactMessageRequest::TRAP => 'x']))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseEmpty(ContactMessage::class);
        Mail::assertNothingSent();
    }

    public function test_the_sixth_message_in_ten_minutes_is_refused()
    {
        Mail::fake();

        for ($i = 0; $i < 5; $i++) {
            $this->post(route('contact.store'), $this->payload())->assertSessionHasNoErrors();
        }

        $this->post(route('contact.store'), $this->payload())->assertSessionHasErrors('form');
        $this->assertDatabaseCount(ContactMessage::class, 5);

        $this->travel(11)->minutes();
        $this->post(route('contact.store'), $this->payload())->assertSessionHasNoErrors();
    }

    public function test_messages_older_than_a_year_are_deleted()
    {
        $old = ContactMessage::factory()->create(['created_at' => now()->subMonths(12)->subDay()]);
        $recent = ContactMessage::factory()->create(['created_at' => now()->subMonths(11)]);

        $this->artisan('model:prune', ['--model' => [ContactMessage::class]])->assertSuccessful();

        $this->assertModelMissing($old);
        $this->assertModelExists($recent);
    }

    public function test_only_admins_can_read_and_delete_messages()
    {
        $message = ContactMessage::factory()->create(['emailed_at' => null]);

        $this->get(route('admin.messages.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create());
        $this->get(route('admin.messages.index'))->assertForbidden();
        $this->delete(route('admin.messages.destroy', $message))->assertForbidden();

        $this->actingAs(User::factory()->admin()->create());
        $this->get(route('admin.messages.index'))->assertInertia(fn (Assert $page) => $page
            ->component('admin/messages/index')
            ->where('messages.data.0.name', $message->name)
            ->where('messages.data.0.emailed', false));
        $this->delete(route('admin.messages.destroy', $message))->assertRedirect();
        $this->assertModelMissing($message);
    }

    public function test_privacy_page_is_public_and_in_the_sitemap()
    {
        $this->get(route('privacy'))->assertInertia(fn (Assert $page) => $page->component('public/privacy'));
        $this->get('/sitemap.xml')->assertSee('<loc>'.route('privacy').'</loc>', false);
    }

    public function test_home_page_describes_the_company_to_search_engines()
    {
        $html = $this->get(route('home'))->assertOk()->getContent();

        preg_match('#<script type="application/ld\+json">(.*?)</script>#s', (string) $html, $match);
        $schema = json_decode($match[1], true, flags: JSON_THROW_ON_ERROR);

        $this->assertSame('Miravatech', $schema['name']);
        $this->assertSame('services@miravatech.dev', $schema['email']);
        $this->assertCount(5, $schema['makesOffer']);
    }
}
