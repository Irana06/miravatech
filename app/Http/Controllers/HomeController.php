<?php

namespace App\Http\Controllers;

use App\Enums\ServiceEnum;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Review;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Show the public landing page with the published packages.
     */
    public function __invoke(): Response
    {
        $categories = ProductCategory::query()
            ->whereHas('products', fn ($query) => $query->where('published', true))
            ->with(['products' => fn ($query) => $query->where('published', true)->orderBy('sort_order')])
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('public/home', [
            'categories' => $categories->map(fn (ProductCategory $category) => $this->presentCategory($category)),
            'showPrices' => config('miravatech.show_prices'),
            'reviews' => Review::query()
                ->whereNotNull('approved_at')
                ->latest('approved_at')
                ->limit(6)
                ->get(['id', 'name', 'role', 'quote', 'locale']),
            'services' => ServiceEnum::options(app()->getLocale()),
        ]);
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
