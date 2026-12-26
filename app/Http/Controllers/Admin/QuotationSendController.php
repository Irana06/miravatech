<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LeadStageEnum;
use App\Http\Controllers\Controller;
use App\Mail\QuotationSent;
use App\Models\Quotation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Throwable;

class QuotationSendController extends Controller
{
    /**
     * Email the quotation to the client, then move an early lead to the quoted stage.
     */
    public function __invoke(Request $request, Quotation $quotation): RedirectResponse
    {
        $lead = $quotation->lead;
        abort_if($lead->email === null, 409, 'Prospek ini belum punya alamat email.');

        try {
            Mail::to($lead->email)->send(new QuotationSent($quotation));
        } catch (Throwable $exception) {
            report($exception);
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Email gagal terkirim. Coba lagi, atau unduh PDF dan kirim sendiri.',
            ]);

            return to_route('admin.leads.show', $lead);
        }

        $quotation->update(['sent_at' => now()]);

        $isEarly = in_array($lead->stage, [LeadStageEnum::New, LeadStageEnum::Contacted, LeadStageEnum::Discovery], true);
        $lead->log(
            $isEarly ? LeadStageEnum::Quoted : $lead->stage,
            "Penawaran {$quotation->number} dikirim ke {$lead->email}.",
            $lead->lost_reason,
            $request->user(),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => "Penawaran dikirim ke {$lead->email}."]);

        return to_route('admin.leads.show', $lead);
    }
}
