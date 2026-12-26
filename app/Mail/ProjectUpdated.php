<?php

namespace App\Mail;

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
        $status = $this->project->status->label($this->project->locale);

        return new Envelope(
            replyTo: [new Address((string) config('miravatech.email'), 'Miravatech')],
            subject: "{$title}: {$status}",
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.project-updated');
    }
}
