<?php

namespace App\Http\Requests\Admin;

use App\Content\Rules;
use App\Content\Schema;
use App\Models\PortfolioItem;
use Illuminate\Foundation\Http\FormRequest;

/**
 * @phpstan-import-type SectionDef from Schema
 */
class ContentRequest extends FormRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return Rules::for($this->section());
    }

    /**
     * @return array<string, mixed>
     */
    public function messages(): array
    {
        return Rules::messages();
    }

    /**
     * @return SectionDef
     */
    private function section(): array
    {
        $key = (string) $this->route('key');
        $slug = Schema::projectSlug($key);
        abort_if($slug !== null && PortfolioItem::where('slug', $slug)->doesntExist(), 404);

        return Schema::find($key) ?? abort(404);
    }
}
