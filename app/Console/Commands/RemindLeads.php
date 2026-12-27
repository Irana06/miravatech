<?php

namespace App\Console\Commands;

use App\Content\SiteContent;
use App\Mail\LeadReminder;
use App\Models\Lead;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

class RemindLeads extends Command
{
    /**
     * @var string
     */
    protected $signature = 'leads:remind';

    /**
     * @var string
     */
    protected $description = 'Email each owner the leads that are due for follow-up';

    public function handle(SiteContent $content): int
    {
        $team = (string) $content->text('company', 'email');
        $failed = false;

        Lead::query()
            ->with('owner')
            ->due()
            ->orderBy('follow_up_on')
            ->get()
            // Leads without an owner, or whose owner left the team, go to the shared mailbox.
            ->groupBy(fn (Lead $lead) => $lead->owner?->is_admin ? $lead->owner->email : $team)
            ->each(function ($leads, string $email) use (&$failed) {
                try {
                    Mail::to($email)->send(new LeadReminder($leads));
                } catch (Throwable $exception) {
                    // One bad mailbox must not stop the others.
                    report($exception);
                    $failed = true;
                }
            });

        return $failed ? self::FAILURE : self::SUCCESS;
    }
}
