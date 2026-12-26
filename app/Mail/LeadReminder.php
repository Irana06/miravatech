<?php

namespace App\Mail;

use App\Models\Lead;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Collection;

class LeadReminder extends Mailable
{
    /**
     * @param  Collection<int, Lead>  $leads
     */
    public function __construct(public Collection $leads) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "{$this->leads->count()} prospek perlu di-follow up hari ini");
    }

    public function content(): Content
    {
        return new Content(text: 'mail.lead-reminder');
    }
}
