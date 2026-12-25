<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ContactMessageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/messages/index', [
            'messages' => ContactMessage::query()
                ->latest()
                ->paginate(20)
                ->through(fn (ContactMessage $message) => [
                    'id' => $message->id,
                    'name' => $message->name,
                    'email' => $message->email,
                    'service' => $message->service->label(),
                    'message' => $message->message,
                    'emailed' => $message->emailed_at !== null,
                    'created_at' => $message->created_at
                        ?->timezone('Asia/Jakarta')
                        ->settings(['locale' => 'id'])
                        ->translatedFormat('j M Y, H.i'),
                ]),
        ]);
    }

    public function destroy(ContactMessage $message): RedirectResponse
    {
        $message->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pesan dihapus.']);

        return to_route('admin.messages.index');
    }
}
