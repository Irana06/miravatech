<?php

namespace App\Mail;

use App\Content\SiteContent;
use App\Models\Project;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class ProjectUpdated extends Mailable
{
    public function __construct(public Project $project, public ?string $comment) {}

    public function envelope(): Envelope
    {
        // A title pasted with a line break must not break the subject line.
        $title = str($this->project->title)->squish();
        $status = app(SiteContent::class)->text('statusPage', "statuses.{$this->project->status->value}", $this->project->locale);

        return new Envelope(
            replyTo: [new Address((string) app(SiteContent::class)->text('company', 'email'), 'Miravatech')],
            subject: "{$title}: {$status}",
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.project-updated');
    }
}
