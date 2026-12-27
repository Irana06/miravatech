<?php

namespace App\Http\Controllers;

use App\Content\SiteContent;
use App\Enums\LeadSourceEnum;
use App\Http\Requests\ContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Models\Lead;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Throwable;

use function Illuminate\Support\defer;

class ContactMessageController extends Controller
{
    /**
     * Save a message from the contact form as a new lead, then email it to the team.
     */
    public function __invoke(ContactMessageRequest $request, SiteContent $content): RedirectResponse
    {
        // Bots get the same answer as people, so they learn nothing.
        if ($request->isSpam()) {
            return back();
        }

        if (! RateLimiter::attempt("contact:{$request->ip()}", 5, fn () => true, 600)) {
            throw ValidationException::withMessages([
                'form' => (string) $content->text('contact', 'errors.throttled'),
            ]);
        }

        $lead = Lead::create([
            ...$request->safe()->only(['name', 'email', 'service']),
            'need' => $request->validated('message'),
            'source' => LeadSourceEnum::Form,
            'locale' => app()->getLocale() === 'en' ? 'en' : 'id',
            // Due at once, so an unanswered message shows up in the next reminder.
            'follow_up_on' => Lead::today(),
        ]);

        // Runs after the response, so a slow mail server never holds up the visitor.
        defer(fn () => $this->notifyTeam($lead, (string) $content->text('company', 'email')));

        return back();
    }

    /**
     * The lead is already saved, so a mail failure is logged and shown in
     * the admin list instead of reaching the visitor.
     */
    private function notifyTeam(Lead $lead, string $email): void
    {
        try {
            Mail::to($email)->send(new ContactMessageReceived($lead));

            $lead->update(['emailed_at' => now()]);
        } catch (Throwable $exception) {
            report($exception);
        }
    }
}
