<?php

use App\Http\Controllers\ContactMessageController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProjectStatusController;
use App\Http\Controllers\ReviewController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('locale:id')->group(function () {
    Route::get('/', HomeController::class)->name('home');

    // Throttled so project codes cannot be guessed by brute force.
    Route::get('cek-status', ProjectStatusController::class)
        ->middleware('throttle:30,1')
        ->name('project-status');

    Route::post('cek-status/ulasan', ReviewController::class)
        ->middleware('throttle:10,1')
        ->name('review.store');

    Route::post('kontak', ContactMessageController::class)->name('contact.store');

    Route::inertia('privasi', 'public/privacy')->name('privacy');

    Route::get('portofolio/{slug}', fn (string $slug) => Inertia::render('public/case-study', ['slug' => $slug]))
        ->whereIn('slug', config('miravatech.case_studies'))
        ->name('case-study');
});

Route::middleware('locale:en')->prefix('en')->name('en.')->group(function () {
    Route::get('/', HomeController::class)->name('home');

    Route::get('status', ProjectStatusController::class)
        ->middleware('throttle:30,1')
        ->name('project-status');

    Route::post('status/review', ReviewController::class)
        ->middleware('throttle:10,1')
        ->name('review.store');

    Route::post('contact', ContactMessageController::class)->name('contact.store');

    Route::inertia('privacy', 'public/privacy')->name('privacy');

    Route::get('portfolio/{slug}', fn (string $slug) => Inertia::render('public/case-study', ['slug' => $slug]))
        ->whereIn('slug', config('miravatech.case_studies'))
        ->name('case-study');
});

// Built per request so the URLs follow APP_URL on whichever domain the site runs.
Route::get('sitemap.xml', function () {
    $urls = array_map(
        fn (string $name) => route($name),
        ['home', 'project-status', 'privacy', 'en.home', 'en.project-status', 'en.privacy'],
    );

    foreach (config('miravatech.case_studies') as $slug) {
        array_push($urls, route('case-study', $slug), route('en.case-study', $slug));
    }

    return response()
        ->view('sitemap', ['urls' => $urls])
        ->header('Content-Type', 'application/xml');
})->name('sitemap');

Route::get('robots.txt', fn () => response("User-agent: *\nDisallow: /admin\nDisallow: /settings\n\nSitemap: ".route('sitemap')."\n")
    ->header('Content-Type', 'text/plain'))->name('robots');

require __DIR__.'/admin.php';
require __DIR__.'/settings.php';
