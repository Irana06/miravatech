<?php

namespace App\Http\Middleware;

use App\Content\SiteContent;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            // Closures, because the route sets its language after this middleware runs.
            'site' => fn () => $request->attributes->get('public_page') ? $this->site() : null,
            'locale' => fn () => app()->getLocale(),
            'languages' => fn () => $this->languages($request),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * What the header, footer and WhatsApp buttons on every public page need.
     *
     * @return array<string, mixed>
     */
    private function site(): array
    {
        $content = app(SiteContent::class);

        return [
            'company' => Arr::except($content->get('company'), 'terms'),
            'navigation' => $content->get('navigation'),
            'whatsapp' => $content->get('whatsapp'),
            'sections' => $content->visibleSections(),
            'services' => array_column($content->get('services')['services'], 'title'),
        ];
    }

    /**
     * The URL of this page in each language, or null when it has only one.
     *
     * @return array{id: string, en: string}|null
     */
    private function languages(Request $request): ?array
    {
        $name = Str::after((string) $request->route()?->getName(), 'en.');

        if (! in_array($name, ['home', 'project-status', 'privacy', 'case-study'], true)) {
            return null;
        }

        $query = array_filter([...$request->only('kode', SiteContent::PREVIEW_PARAMETER), 'slug' => $request->route('slug')]);

        return ['id' => route($name, $query), 'en' => route("en.{$name}", $query)];
    }
}
