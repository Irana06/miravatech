<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/reviews/index', [
            'reviews' => Review::query()
                ->with('project')
                // Reviews waiting for a decision come first.
                ->orderByRaw('approved_at is not null')
                ->latest()
                ->paginate(20)
                ->through(fn (Review $review) => [
                    'id' => $review->id,
                    'name' => $review->name,
                    'role' => $review->role,
                    'quote' => $review->quote,
                    'locale' => $review->locale,
                    'approved' => $review->approved_at !== null,
                    'project' => ['id' => $review->project_id, 'title' => $review->project->title],
                ]),
        ]);
    }

    /**
     * Show the review on the home page, or hide it again.
     */
    public function update(Request $request, Review $review): RedirectResponse
    {
        $approved = $request->boolean('approved');
        $review->update(['approved_at' => $approved ? now() : null]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $approved ? 'Ulasan tampil di beranda.' : 'Ulasan disembunyikan.',
        ]);

        return back();
    }

    public function destroy(Review $review): RedirectResponse
    {
        $review->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Ulasan dihapus.']);

        return to_route('admin.reviews.index');
    }
}
