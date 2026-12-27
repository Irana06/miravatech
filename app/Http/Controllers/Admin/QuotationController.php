<?php

namespace App\Http\Controllers\Admin;

use App\Content\SiteContent;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\QuotationRequest;
use App\Models\Lead;
use App\Models\Quotation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class QuotationController extends Controller
{
    public function __construct(private SiteContent $content) {}

    public function create(Lead $lead): Response
    {
        return Inertia::render('admin/quotations/create', [
            'lead' => ['id' => $lead->id, 'name' => $lead->name],
            'quotation' => [
                'locale' => $lead->locale,
                'items' => [[
                    'description' => $lead->service->label($lead->locale),
                    'quantity' => 1,
                    'price' => (int) $lead->value,
                ]],
                'discount' => 0,
                'tax_rate' => '0',
                'terms' => $this->content->text('company', 'terms', $lead->locale),
                'valid_until' => now('Asia/Jakarta')->addDays(Quotation::VALID_DAYS)->toDateString(),
            ],
            'defaultTerms' => $this->content->raw('company')['terms'],
        ]);
    }

    public function store(QuotationRequest $request, Lead $lead): RedirectResponse
    {
        $quotation = $lead->quotations()->create($request->quotation());
        $lead->log($lead->stage, "Penawaran {$quotation->number} dibuat.", $lead->lost_reason, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Penawaran {$quotation->number} dibuat."]);

        return to_route('admin.leads.show', $lead);
    }

    public function edit(Quotation $quotation): Response
    {
        return Inertia::render('admin/quotations/edit', [
            'lead' => ['id' => $quotation->lead->id, 'name' => $quotation->lead->name],
            'quotation' => [
                'id' => $quotation->id,
                'number' => $quotation->number,
                'sent' => $quotation->sent_at !== null,
                'locale' => $quotation->locale,
                'items' => $quotation->items,
                'discount' => $quotation->discount,
                'tax_rate' => (string) (float) $quotation->tax_rate,
                'terms' => $quotation->terms,
                'valid_until' => $quotation->valid_until->toDateString(),
            ],
            'defaultTerms' => $this->content->raw('company')['terms'],
        ]);
    }

    public function update(QuotationRequest $request, Quotation $quotation): RedirectResponse
    {
        $quotation->update($request->quotation());
        $lead = $quotation->lead;
        $lead->log($lead->stage, "Penawaran {$quotation->number} diubah.", $lead->lost_reason, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Penawaran {$quotation->number} disimpan."]);

        return to_route('admin.leads.show', $lead);
    }

    public function destroy(Quotation $quotation): RedirectResponse
    {
        // The client already has this number, so it must stay on record.
        abort_if($quotation->sent_at !== null, 409, 'Penawaran yang sudah dikirim tidak bisa dihapus.');

        $quotation->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Penawaran {$quotation->number} dihapus."]);

        return to_route('admin.leads.show', $quotation->lead_id);
    }

    public function download(Quotation $quotation): HttpResponse
    {
        return response($quotation->pdf(), headers: [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "attachment; filename=\"{$quotation->filename()}\"",
        ]);
    }
}
