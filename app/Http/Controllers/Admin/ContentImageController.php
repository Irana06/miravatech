<?php

namespace App\Http\Controllers\Admin;

use App\Content\Rules;
use App\Http\Controllers\Controller;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;
use Illuminate\Validation\ValidationException;

class ContentImageController extends Controller
{
    private const MAX_WIDTH = 2000;

    /** GD needs 4 bytes per pixel, so this fits in PHP's usual 128 MB of memory. */
    private const MAX_PIXELS = 24_000_000;

    /**
     * Store an image for use in the content. Only the pixels are kept: the file
     * is written again as WebP, so hidden data and disguised files do not survive.
     */
    public function __invoke(Request $request): JsonResponse
    {
        $request->validate([
            'image' => [
                'required',
                File::types(['jpg', 'jpeg', 'png', 'webp'])->max('5mb'),
                Rule::dimensions()->minWidth(400),
                // A small file can hold a huge image, so the pixels are counted before it is opened.
                function (string $attribute, mixed $value, Closure $fail) {
                    [$width, $height] = @getimagesize($value->getPathname()) ?: [0, 0];

                    if ($width * $height > self::MAX_PIXELS) {
                        $fail('Resolusi gambar terlalu besar. Maksimal 24 megapiksel.');
                    }
                },
            ],
        ], [
            'image.required' => 'Pilih gambar dulu.',
            'image.uploaded' => 'Gambar gagal diunggah. Ukurannya mungkin lebih dari 5 MB.',
            'image.mimes' => 'Pakai gambar JPG, PNG, atau WebP.',
            'image.max' => 'Ukuran gambar maksimal 5 MB.',
            'image.dimensions' => 'Lebar gambar minimal 400 piksel.',
        ]);

        $path = Rules::UPLOADS.'/'.Str::uuid().'.webp';
        Storage::disk('public')->put($path, $this->toWebp($request->file('image')));

        return response()->json(['path' => "/storage/{$path}"]);
    }

    private function toWebp(UploadedFile $file): string
    {
        $image = @imagecreatefromstring((string) $file->get());

        if ($image === false) {
            throw ValidationException::withMessages(['image' => 'Gambar ini rusak atau tidak bisa dibaca.']);
        }

        // Phones store photos sideways with a note on how to turn them. That note is lost in WebP.
        $exif = function_exists('exif_read_data') && $file->getMimeType() === 'image/jpeg'
            ? @exif_read_data($file->getPathname())
            : false;
        $turn = [3 => 180, 6 => -90, 8 => 90][$exif['Orientation'] ?? 1] ?? 0;
        $image = imagerotate($image, $turn, 0) ?: $image;

        imagepalettetotruecolor($image);
        imagesavealpha($image, true);

        if (imagesx($image) > self::MAX_WIDTH) {
            $image = imagescale($image, self::MAX_WIDTH) ?: $image;
        }

        ob_start();
        imagewebp($image, null, 85);

        return (string) ob_get_clean();
    }
}
