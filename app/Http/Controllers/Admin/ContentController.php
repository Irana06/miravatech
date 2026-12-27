<?php

namespace App\Http\Controllers\Admin;

use App\Content\Schema;
use App\Content\SiteContent;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ContentRequest;
use App\Models\Content;
use App\Models\PortfolioItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * @phpstan-import-type SectionDef from Schema
 */
class ContentController extends Controller
{
    public function __construct(private SiteContent $content) {}

    public function index(): Response
    {
        $changes = Content::query()
            ->with('user')
            ->whereIn('id', Content::query()->selectRaw('max(id)')->groupBy('key'))
            ->get()
            ->keyBy('key');

        $groups = [];

        foreach (Schema::sections() as $key => $section) {
            $groups[$section['group']][] = [
                'key' => $key,
                'title' => $section['title'],
                'description' => $section['description'],
                'hidden' => ($section['toggle'] ?? false) && ! ($this->content->raw($key)['visible'] ?? true),
                'changed' => $this->presentChange($changes->get($key)),
            ];
        }

        return Inertia::render('admin/content/index', ['groups' => $groups]);
    }

    public function edit(string $key): Response
    {
        $section = $this->section($key);
        $slug = Schema::projectSlug($key);
        $data = $this->content->raw($key);

        return Inertia::render('admin/content/edit', [
            'section' => [
                'key' => $key,
                'title' => $slug === null ? $section['title'] : ($data['title'] ?? $slug),
                'description' => $section['description'],
                'notice' => $section['notice'] ?? null,
                'fields' => $section['fields'],
                'project' => $slug,
            ],
            'data' => [
                ...(($section['toggle'] ?? false) ? ['visible' => $data['visible'] ?? true] : []),
                ...array_intersect_key($data, $section['fields']),
            ],
            'versions' => Content::query()
                ->with('user')
                ->where('key', $key)
                ->latest('id')
                ->get()
                ->map(fn (Content $version) => ['id' => $version->id, ...$this->presentChange($version) ?? []]),
        ]);
    }

    public function update(ContentRequest $request, string $key): RedirectResponse
    {
        $this->content->save($key, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Disimpan dan sudah tampil di situs.']);

        return to_route('admin.content.edit', $key);
    }

    /**
     * Put an older version back. It is saved as a new version, so this can be undone too.
     */
    public function restore(Request $request, string $key, int $version): RedirectResponse
    {
        $this->section($key);
        $content = Content::where('key', $key)->findOrFail($version);

        $this->content->save($key, $content->data, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Versi lama dipulihkan dan sudah tampil di situs.']);

        return to_route('admin.content.edit', $key);
    }

    /**
     * Check the unsaved content like a save would, then return the pages that show it.
     */
    public function preview(ContentRequest $request, string $key): JsonResponse
    {
        $data = $request->validated();
        $query = [SiteContent::PREVIEW_PARAMETER => $this->content->storePreview($key, $data, $request->user())];
        $slug = Schema::projectSlug($key);

        [$route, $parameters, $anchor] = match (true) {
            $slug !== null && $data['sections'] !== [] => ['case-study', ['slug' => $slug], ''],
            $slug !== null => ['home', [], '#portofolio'],
            $key === 'casePage' => ['case-study', ['slug' => $this->content->caseStudies()[0] ?? 'contoh'], ''],
            $key === 'privacy' => ['privacy', [], ''],
            $key === 'statusPage' => ['project-status', [], ''],
            default => ['home', [], match ($key) {
                'services' => '#layanan',
                'process' => '#proses',
                'pricing', 'aftercare' => '#paket',
                'status' => '#status',
                'portfolio' => '#portofolio',
                'about' => '#tentang',
                'faq' => '#faq',
                'contact', 'company', 'whatsapp' => '#kontak',
                default => '',
            }],
        };

        return response()->json([
            'id' => route($route, [...$parameters, ...$query]).$anchor,
            'en' => route("en.{$route}", [...$parameters, ...$query]).$anchor,
        ]);
    }

    /**
     * @return SectionDef
     */
    private function section(string $key): array
    {
        $slug = Schema::projectSlug($key);
        abort_if($slug !== null && PortfolioItem::where('slug', $slug)->doesntExist(), 404);

        return Schema::find($key) ?? abort(404);
    }

    /**
     * @return array{by: string|null, at: string|null}|null
     */
    private function presentChange(?Content $content): ?array
    {
        return $content === null ? null : [
            'by' => $content->user?->name,
            'at' => $content->created_at?->timezone('Asia/Jakarta')->settings(['locale' => 'id'])->translatedFormat('j M Y, H.i'),
        ];
    }
}
