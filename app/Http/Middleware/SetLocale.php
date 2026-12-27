<?php

namespace App\Http\Middleware;

use App\Content\SiteContent;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Public pages choose their language by URL: /en is English, the rest Indonesian.
     */
    public function handle(Request $request, Closure $next, string $locale): Response
    {
        app()->setLocale($locale);
        $request->attributes->set('public_page', true);

        $response = $next($request);

        if (app(SiteContent::class)->isPreview()) {
            $response->headers->set('X-Robots-Tag', 'noindex');
            $response->headers->set('Cache-Control', 'no-store, private');
        }

        return $response;
    }
}
