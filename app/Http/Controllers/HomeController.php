<?php

namespace App\Http\Controllers;

use App\Content\SiteContent;
use App\Enums\ServiceEnum;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Review;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Show the public landing page with the published packages.
     */
    public function __invoke(SiteContent $content): Response
    {
        $sections = ['hero', ...$content->visibleSections(), 'contact', 'seo'];

        $categories = ProductCategory::query()
            ->whereHas('products', fn ($query) => $query->where('published', true))
            ->with(['products' => fn ($query) => $query->where('published', true)->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('public/home', [
            'categories' => $categories->map(fn (ProductCategory $category) => $this->presentCategory($category)),
            'showPrices' => config('miravatech.show_prices'),
            'projects' => $content->visible('portfolio') ? array_map($this->presentProject(...), $content->projects()) : [],
            'reviews' => Review::query()
                ->whereNotNull('approved_at')
                ->latest('approved_at')
                ->limit(6)
                ->get(['id', 'name', 'role', 'quote', 'locale']),
            // Hidden sections are left out of the page entirely, not just visually.
            'content' => [
                ...collect($sections)->mapWithKeys(fn (string $key) => [$key => $content->get($key)]),
                'statusPage' => Arr::only($content->get('statusPage'), ['statuses', 'codeLabel', 'check', 'current', 'note', 'cancelled']),
            ],
            'services' => array_map(fn (ServiceEnum $service) => [
                'value' => $service->value,
                'label' => $content->text('contact', "serviceNames.{$service->value}"),
            ], ServiceEnum::cases()),
        ]);
    }

    /**
     * Only what the card shows: the case study itself has its own page.
     *
     * @param  array<string, mixed>  $project
     * @return array<string, mixed>
     */
    private function presentProject(array $project): array
    {
        return Arr::only($project, ['slug', 'hasPage', 'title', 'category', 'summary', 'highlights', 'image', 'alt', 'url', 'comingSoon']);
    }

    /**
     * @return array<string, mixed>
     */
    private function presentCategory(ProductCategory $category): array
    {
        return [
            'id' => $category->id,
            'name' => $category->nameFor(app()->getLocale()),
            'slug' => $category->slug,
            'products' => $category->products->map(fn (Product $product) => $this->presentProduct($product)),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function presentProduct(Product $product): array
    {
        $locale = app()->getLocale();

        return [
            'id' => $product->id,
            'name' => $product->nameFor($locale),
            'slug' => $product->slug,
            'tagline' => ($locale === 'en' ? $product->tagline_en : null) ?? $product->tagline,
            // Hidden prices are left out of the page entirely, not just visually.
            'price' => config('miravatech.show_prices') ? $product->price : null,
            'features' => ($locale === 'en' ? $product->features_en : null) ?: ($product->features ?? []),
            // Templates are written in Indonesian; the English page has its own default.
            'wa_template' => $locale === 'en' ? null : $product->wa_template,
            'is_featured' => $product->is_featured,
        ];
    }
}
