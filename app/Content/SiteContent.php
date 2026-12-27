<?php

namespace App\Content;

use App\Models\Content;
use App\Models\PortfolioItem;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

/**
 * The texts and images of the public site. A section that was never saved in
 * the admin comes from database/data/content.
 *
 * @phpstan-import-type FieldDef from Field
 */
class SiteContent
{
    public const KEEP_VERSIONS = 10;

    public const PREVIEW_PARAMETER = 'pratinjau';

    private const CACHE = 'site-content';

    /** @var array{contents: array<string, array<string, mixed>>, projects: list<array{slug: string, published: bool}>}|null */
    private ?array $stored = null;

    /** @var array{key: string, data: array<string, mixed>}|null */
    private ?array $preview = null;

    private ?string $previewFor = null;

    /**
     * A section in both languages, as the editor needs it.
     *
     * @return array<string, mixed>
     */
    public function raw(string $key): array
    {
        $preview = $this->preview();
        $saved = $preview !== null && $preview['key'] === $key
            ? $preview['data']
            : ($this->stored()['contents'][$key] ?? []);

        // A field added in a later release falls back to its first text.
        return $saved + $this->defaults($key);
    }

    /**
     * A section in one language.
     *
     * @return array<string, mixed>
     */
    public function get(string $key, ?string $locale = null): array
    {
        $section = Schema::find($key);

        return $section === null ? [] : $this->resolve($section['fields'], $this->raw($key), $locale ?? $this->locale());
    }

    /** One text, for code that needs no more than that. Nested fields use dots. */
    public function text(string $key, string $field, ?string $locale = null): ?string
    {
        $value = data_get($this->get($key, $locale), $field);

        return is_string($value) ? $value : null;
    }

    /** Whether a home page section is switched on and has something to show. */
    public function visible(string $key): bool
    {
        return ($this->raw($key)['visible'] ?? true)
            && ($key !== 'portfolio' || $this->projects() !== []);
    }

    /**
     * @return list<string>
     */
    public function visibleSections(): array
    {
        return array_values(array_filter([...Schema::NUMBERED, 'aftercare'], $this->visible(...)));
    }

    /**
     * The published projects in order, plus the one being previewed.
     *
     * @return list<array<string, mixed>>
     */
    public function projects(): array
    {
        $previewed = Schema::projectSlug($this->preview()['key'] ?? '');

        $shown = array_filter($this->stored()['projects'], fn (array $item) => $item['published'] || $item['slug'] === $previewed);

        return array_map(fn (array $item) => $this->project($item['slug']), array_values($shown));
    }

    /**
     * The slugs of published projects that have a case study page.
     *
     * @return list<string>
     */
    public function caseStudies(): array
    {
        return array_column(array_filter($this->projects(), fn (array $project) => $project['hasPage']), 'slug');
    }

    /**
     * @return array<string, mixed>
     */
    private function project(string $slug): array
    {
        $project = $this->get(Schema::projectKey($slug));

        return [
            ...$project,
            'slug' => $slug,
            'image' => $this->locale() === 'en' ? ($project['imageEn'] ?? $project['image']) : $project['image'],
            'hasPage' => $project['sections'] !== [],
        ];
    }

    /**
     * Make new content live and keep the version before it.
     *
     * @param  array<string, mixed>  $data
     */
    public function save(string $key, array $data, ?User $user): void
    {
        DB::transaction(function () use ($key, $data, $user) {
            Content::create(['key' => $key, 'data' => $data, 'user_id' => $user?->id]);

            $kept = Content::where('key', $key)->latest('id')->limit(self::KEEP_VERSIONS)->pluck('id');
            Content::where('key', $key)->whereNotIn('id', $kept)->delete();
        });

        $this->forget();
    }

    /** Read everything again after a change. */
    public function forget(): void
    {
        Cache::forget(self::CACHE);
        $this->stored = null;
    }

    /**
     * Keep unsaved content for half an hour, readable only by the admin who made it.
     *
     * @param  array<string, mixed>  $data
     */
    public function storePreview(string $key, array $data, User $user): string
    {
        $token = Str::random(40);
        Cache::put("content-preview:{$token}", ['user' => $user->id, 'key' => $key, 'data' => $data], now()->addMinutes(30));

        return $token;
    }

    public function isPreview(): bool
    {
        return $this->preview() !== null;
    }

    /**
     * @return array{key: string, data: array<string, mixed>}|null
     */
    private function preview(): ?array
    {
        $token = request()->query(self::PREVIEW_PARAMETER);
        $user = is_string($token) ? request()->user() : null;

        if (! is_string($token) || ! $user?->is_admin) {
            return null;
        }

        if ($this->previewFor !== "{$user->id}:{$token}") {
            $stored = Cache::get("content-preview:{$token}");

            $this->previewFor = "{$user->id}:{$token}";
            $this->preview = is_array($stored) && $stored['user'] === $user->id
                ? ['key' => $stored['key'], 'data' => $stored['data']]
                : null;
        }

        return $this->preview;
    }

    /**
     * @return array{contents: array<string, array<string, mixed>>, projects: list<array{slug: string, published: bool}>}
     */
    private function stored(): array
    {
        return $this->stored ??= Cache::rememberForever(self::CACHE, fn () => [
            'contents' => Content::query()
                ->whereIn('id', Content::query()->selectRaw('max(id)')->groupBy('key'))
                ->get()
                ->mapWithKeys(fn (Content $content) => [$content->key => $content->data])
                ->all(),
            'projects' => array_values(PortfolioItem::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (PortfolioItem $item) => ['slug' => $item->slug, 'published' => $item->published])
                ->all()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function defaults(string $key): array
    {
        // Project keys come from slugs, which only hold letters, digits and hyphens.
        $path = database_path('data/content/'.str_replace(':', '-', $key).'.json');
        $data = Schema::find($key) !== null && File::exists($path) ? File::json($path) : [];

        return $key === 'company' ? $data + $this->companyFromConfig() : $data;
    }

    /**
     * Until the company details are saved in the admin, the ones in .env stay in use.
     *
     * @return array<string, mixed>
     */
    private function companyFromConfig(): array
    {
        $hours = config('miravatech.business_hours');

        return [
            'whatsapp' => config('miravatech.whatsapp'),
            'email' => config('miravatech.email'),
            'instagram' => config('miravatech.instagram'),
            'hours' => ['id' => $hours, 'en' => $hours === null ? null : strtr($hours, [
                'Senin' => 'Monday',
                'Selasa' => 'Tuesday',
                'Rabu' => 'Wednesday',
                'Kamis' => 'Thursday',
                'Jumat' => 'Friday',
                'Sabtu' => 'Saturday',
                'Minggu' => 'Sunday',
                'WIB' => 'WIB (UTC+7)',
            ])],
        ];
    }

    /**
     * @param  array<string, FieldDef>  $fields
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function resolve(array $fields, array $data, string $locale): array
    {
        return collect($fields)->map(function (array $field, string $name) use ($data, $locale) {
            $value = $data[$name] ?? null;

            return match (true) {
                $field['type'] === 'group' => $this->resolve($field['fields'] ?? [], $value ?? [], $locale),
                $field['type'] === 'rows' => array_map(fn (array $row) => $this->resolve($field['fields'] ?? [], $row, $locale), $value ?? []),
                default => (($field['localized'] ?? false) ? ($value[$locale] ?? null) : $value) ?? ($field['type'] === 'lines' ? [] : null),
            };
        })->all();
    }

    private function locale(): string
    {
        return app()->getLocale() === 'en' ? 'en' : 'id';
    }
}
