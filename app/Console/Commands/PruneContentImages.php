<?php

namespace App\Console\Commands;

use App\Content\Rules;
use App\Models\Content;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class PruneContentImages extends Command
{
    /**
     * @var string
     */
    protected $signature = 'content:prune-images';

    /**
     * @var string
     */
    protected $description = 'Delete uploaded images that no saved version of the content uses';

    public function handle(): int
    {
        $disk = Storage::disk('public');
        // Slashes are escaped in JSON, so the file names are compared.
        $used = Content::query()->toBase()->pluck('data')->implode("\n");

        foreach ($disk->files(Rules::UPLOADS) as $path) {
            // A recent upload may belong to a form that is still open.
            if ($disk->lastModified($path) < now()->subDay()->getTimestamp() && ! str_contains($used, basename($path))) {
                $disk->delete($path);
            }
        }

        return self::SUCCESS;
    }
}
