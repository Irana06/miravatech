<?php

namespace App\Mail;

use App\Models\Lead;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class ContactMessageReceived extends Mailable
{
    public function __construct(public Lead $lead) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address((string) $this->lead->email, $this->lead->name)],
            subject: "Pesan baru dari {$this->lead->name}: {$this->lead->service->label()}",
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.contact-message');
    }
}
