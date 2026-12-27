<?php

namespace App\Http\Controllers\Admin;

use App\Content\SiteContent;
use App\Http\Controllers\Controller;
use App\Models\Content;
use App\Models\PortfolioItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PortfolioController extends Controller
{
    public function __construct(private SiteContent $content) {}

    public function index(): Response
    {
        return Inertia::render('admin/portfolio/index', [
            'items' => PortfolioItem::query()->orderBy('sort_order')->orderBy('id')->get()->map(function (PortfolioItem $item) {
                $data = $this->content->raw($item->contentKey());

                return [
                    'slug' => $item->slug,
                    'key' => $item->contentKey(),
                    'published' => $item->published,
                    'title' => $data['title'] ?? null,
                    'category' => $data['category']['id'] ?? null,
                    'image' => $data['image'] ?? null,
                    'has_page' => ($data['sections'] ?? []) !== [],
                ];
            }),
        ]);
    }

    /**
     * Reserve the address of a new project. It starts hidden and cannot change its address later.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'slug' => ['required', 'string', 'max:60', 'regex:/^[a-z0-9]+(-[a-z0-9]+)*$/', Rule::unique(PortfolioItem::class, 'slug')],
        ], [
            'slug.required' => 'Isi alamat project.',
            'slug.regex' => 'Pakai huruf kecil, angka, dan tanda hubung, misalnya toko-kue.',
            'slug.unique' => 'Alamat ini sudah dipakai project lain.',
            'slug.max' => 'Maksimal 60 karakter.',
        ]);

        $item = PortfolioItem::create([...$data, 'sort_order' => (int) PortfolioItem::max('sort_order') + 1]);
        $this->content->forget();

        return to_route('admin.content.edit', $item->contentKey());
    }

    public function update(Request $request, PortfolioItem $portfolio): RedirectResponse
    {
        $published = $request->boolean('published');

        if ($published && ($this->content->raw($portfolio->contentKey())['title'] ?? null) === null) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Isi dan simpan project ini dulu sebelum ditampilkan.']);

            return back();
        }

        $portfolio->update(['published' => $published]);
        $this->content->forget();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $published ? 'Project tampil di situs.' : 'Project disembunyikan dari situs.',
        ]);

        return back();
    }

    /**
     * Swap a project with its neighbour.
     */
    public function move(Request $request, PortfolioItem $portfolio): RedirectResponse
    {
        $step = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]])['direction'] === 'up' ? -1 : 1;

        DB::transaction(function () use ($portfolio, $step) {
            $items = PortfolioItem::query()->orderBy('sort_order')->orderBy('id')->lockForUpdate()->get()->all();
            $from = array_search($portfolio->id, array_column($items, 'id'), true);
            $to = $from + $step;

            if (isset($items[$to])) {
                [$items[$from], $items[$to]] = [$items[$to], $items[$from]];
            }

            foreach ($items as $order => $item) {
                $item->update(['sort_order' => $order]);
            }
        });
        $this->content->forget();

        return back();
    }

    public function destroy(PortfolioItem $portfolio): RedirectResponse
    {
        DB::transaction(function () use ($portfolio) {
            Content::where('key', $portfolio->contentKey())->delete();
            $portfolio->delete();
        });
        $this->content->forget();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Project dihapus.']);

        return to_route('admin.portfolio.index');
    }
}
