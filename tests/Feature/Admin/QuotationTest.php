<?php

namespace Tests\Feature\Admin;

use App\Content\SiteContent;
use App\Enums\LeadStageEnum;
use App\Mail\QuotationSent;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

class QuotationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['miravatech.email' => 'services@miravatech.dev']);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'locale' => 'id',
            'items' => [
                ['description' => 'Website toko', 'quantity' => 1, 'price' => '3.500.000'],
                ['description' => 'Halaman tambahan', 'quantity' => 2, 'price' => 250000],
            ],
            'discount' => '500.000',
            'tax_rate' => '11',
            'terms' => 'DP 50%',
            'valid_until' => '2027-01-10',
            ...$overrides,
        ];
    }

    public function test_only_admins_can_use_quotations()
    {
        $quotation = Quotation::factory()->create();
        $this->get(route('admin.quotations.download', $quotation))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create());
        $this->get(route('admin.quotations.download', $quotation))->assertForbidden();
        $this->post(route('admin.quotations.send', $quotation))->assertForbidden();
        $this->post(route('admin.leads.quotations.store', $quotation->lead), $this->payload())->assertForbidden();
    }

    public function test_a_quotation_is_numbered_and_totalled()
    {
        $this->travelTo('2026-12-27 03:00:00');
        $lead = Lead::factory()->create();
        $this->actingAs(User::factory()->admin()->create());

        $this->post(route('admin.leads.quotations.store', $lead), $this->payload())->assertSessionHasNoErrors();
        $this->post(route('admin.leads.quotations.store', $lead), $this->payload(['discount' => '', 'tax_rate' => '']))->assertSessionHasNoErrors();

        [$first, $second] = Quotation::orderBy('number')->get()->all();
        $this->assertSame('MRV-Q-2026-001', $first->number);
        $this->assertSame('MRV-Q-2026-002', $second->number);
        $this->assertSame(4_000_000, $first->subtotal());
        $this->assertSame(385_000, $first->tax());
        $this->assertSame(3_885_000, $first->total());
        $this->assertSame(4_000_000, $second->total());

        $this->get(route('admin.leads.show', $lead))->assertInertia(fn (Assert $page) => $page->has('lead.quotations', 2));

        $this->travelTo('2027-01-01 03:00:00');
        $this->assertSame('MRV-Q-2027-001', Quotation::nextNumber());
    }

    public function test_numbers_keep_counting_past_999()
    {
        $year = now('Asia/Jakarta')->year;
        foreach (['999', '1000'] as $number) {
            Quotation::factory()->create()->forceFill(['number' => "MRV-Q-{$year}-{$number}"])->save();
        }

        $this->assertSame("MRV-Q-{$year}-1001", Quotation::nextNumber());
    }

    public function test_a_discount_above_the_subtotal_and_an_empty_list_are_rejected()
    {
        $lead = Lead::factory()->create();
        $this->actingAs(User::factory()->admin()->create());

        $this->post(route('admin.leads.quotations.store', $lead), $this->payload(['discount' => 4_000_001]))->assertSessionHasErrors('discount');
        $this->post(route('admin.leads.quotations.store', $lead), $this->payload(['items' => []]))->assertSessionHasErrors('items');
        $this->post(route('admin.leads.quotations.store', $lead), $this->payload(['items' => 'x']))->assertSessionHasErrors('items');
        $this->assertDatabaseEmpty(Quotation::class);
    }

    public function test_the_form_starts_from_the_lead()
    {
        $lead = Lead::factory()->create(['locale' => 'en', 'service' => 'website', 'value' => 2_000_000]);

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('admin.leads.quotations.create', $lead))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/quotations/create')
                ->where('quotation.items.0', ['description' => 'Website Development', 'quantity' => 1, 'price' => 2_000_000])
                ->where('quotation.terms', app(SiteContent::class)->text('company', 'terms', 'en')));
    }

    public function test_the_first_payment_terms_match_the_faq()
    {
        $content = app(SiteContent::class);

        foreach (['id', 'en'] as $locale) {
            $this->assertStringContainsString((string) $content->text('company', 'terms', $locale), json_encode($content->get('faq', $locale), JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
        }
    }

    public function test_the_pdf_downloads_and_escapes_client_text()
    {
        $quotation = Quotation::factory()->create([
            'locale' => 'en',
            'items' => [['description' => '<b>Shop</b>', 'quantity' => 1, 'price' => 1_500_000]],
        ]);

        $response = $this->actingAs(User::factory()->admin()->create())
            ->get(route('admin.quotations.download', $quotation))
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf')
            ->assertDownload("{$quotation->number}.pdf");
        $this->assertStringStartsWith('%PDF', (string) $response->getContent());

        $html = view('pdf.quotation', ['quotation' => $quotation])->render();
        $this->assertStringContainsString('&lt;b&gt;Shop', $html);
        $this->assertStringContainsString('IDR 1,500,000', $html);
    }

    public function test_sending_emails_the_pdf_and_moves_an_early_lead()
    {
        Mail::fake();
        $quotation = Quotation::factory()->create();
        $this->actingAs(User::factory()->admin()->create());

        $this->post(route('admin.quotations.send', $quotation))->assertRedirect();

        Mail::assertSent(QuotationSent::class, function (QuotationSent $mail) use ($quotation) {
            $mail->assertTo((string) $quotation->lead->email);
            $mail->assertHasReplyTo('services@miravatech.dev');
            $mail->assertSeeInText('Rp 3.500.000');
            $this->assertCount(1, $mail->attachments());

            return true;
        });
        $this->assertNotNull($quotation->fresh()?->sent_at);
        $this->assertSame(LeadStageEnum::Quoted, $quotation->lead->fresh()?->stage);

        // The client has it now, so it can no longer be deleted.
        $this->delete(route('admin.quotations.destroy', $quotation))->assertConflict();
        $this->assertModelExists($quotation);
    }

    public function test_sending_never_moves_a_lead_backwards()
    {
        Mail::fake();
        $quotation = Quotation::factory()->create();
        $quotation->lead->log(LeadStageEnum::Negotiation);

        $this->actingAs(User::factory()->admin()->create())->post(route('admin.quotations.send', $quotation));

        $this->assertSame(LeadStageEnum::Negotiation, $quotation->lead->fresh()?->stage);
    }

    public function test_a_failed_email_is_not_marked_as_sent()
    {
        Mail::shouldReceive('to')->once()->andThrow(new RuntimeException('Lark is down'));
        $quotation = Quotation::factory()->create();

        $this->actingAs(User::factory()->admin()->create())->post(route('admin.quotations.send', $quotation))->assertRedirect();

        $this->assertNull($quotation->fresh()?->sent_at);
        $this->assertSame(LeadStageEnum::New, $quotation->lead->fresh()?->stage);
    }
}
