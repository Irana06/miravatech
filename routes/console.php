<?php

use App\Models\Lead;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Deletes leads that went quiet past the limit the privacy page promises.
Schedule::command('model:prune', ['--model' => [Lead::class]])->daily();

Schedule::command('leads:remind')->dailyAt('08:00')->timezone('Asia/Jakarta');

Schedule::command('content:prune-images')->daily();
