<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Throwable;

use function Illuminate\Support\defer;

class ContactMessageController extends Controller
{
    /**
     * Save a message from the contact form, then email it to the team.
     */
    public function __invoke(ContactMessageRequest $request): RedirectResponse
    {
        // Bots get the same answer as people, so they learn nothing.
        if ($request->isSpam()) {
            return back();
        }

        if (! RateLimiter::attempt("contact:{$request->ip()}", 5, fn () => true, 600)) {
            throw ValidationException::withMessages([
                'form' => app()->getLocale() === 'en'
                    ? 'Too many messages in a short time. Try again in 10 minutes, or reach us on WhatsApp.'
                    : 'Terlalu banyak pesan dalam waktu singkat. Coba lagi dalam 10 menit, atau hubungi kami lewat WhatsApp.',
            ]);
        }

        $message = ContactMessage::create($request->validated());

        // Runs after the response, so a slow mail server never holds up the visitor.
        defer(fn () => $this->notifyTeam($message));

        return back();
    }

    /**
     * The message is already saved, so a mail failure is logged and shown in
     * the admin list instead of reaching the visitor.
     */
    private function notifyTeam(ContactMessage $message): void
    {
        try {
            Mail::to(config('miravatech.email'))->send(new ContactMessageReceived($message));

            $message->update(['emailed_at' => now()]);
        } catch (Throwable $exception) {
            report($exception);
        }
    }
}
