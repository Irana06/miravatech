<?php

namespace App\Mail;

use App\Content\SiteContent;
use App\Models\Quotation;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class QuotationSent extends Mailable
{
    public function __construct(public Quotation $quotation) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address((string) app(SiteContent::class)->text('company', 'email'), 'Miravatech')],
            subject: $this->quotation->locale === 'en'
                ? "Quotation {$this->quotation->number} from Miravatech"
                : "Penawaran {$this->quotation->number} dari Miravatech",
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.quotation');
    }

    /**
     * @return list<Attachment>
     */
    public function attachments(): array
    {
        return [
            Attachment::fromData(fn () => $this->quotation->pdf(), $this->quotation->filename())
                ->withMime('application/pdf'),
        ];
    }
}
