<?php

namespace App\Content;

use Closure;
use Illuminate\Support\Facades\Storage;

/**
 * Validation rules, made from a section's field definitions.
 *
 * @phpstan-import-type FieldDef from Field
 * @phpstan-import-type SectionDef from Schema
 */
class Rules
{
    public const UPLOADS = 'konten';

    /** Covers that ship with the site, and files made by ContentImageController. */
    private const IMAGE = '#^/(images/portfolio/[a-z0-9-]+\.webp|storage/'.self::UPLOADS.'/[a-f0-9-]{36}\.webp)$#';

    /**
     * @param  SectionDef  $section
     * @return array<string, list<mixed>>
     */
    public static function for(array $section): array
    {
        return [
            ...(($section['toggle'] ?? false) ? ['visible' => ['required', 'boolean']] : []),
            ...self::fields($section['fields']),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function messages(): array
    {
        return [
            'required' => 'Wajib diisi.',
            'required_with' => 'Isi juga bahasa yang ini.',
            'present' => 'Wajib diisi.',
            'not_regex' => 'Tulis dalam satu baris.',
            'regex' => 'Formatnya belum benar.',
            'email' => 'Isi alamat email yang benar.',
            'url' => 'Isi link lengkap yang diawali https://.',
            'max' => ['string' => 'Maksimal :max karakter.', 'array' => 'Maksimal :max baris.'],
            'min' => ['string' => 'Minimal :min karakter.', 'array' => 'Minimal :min baris.'],
        ];
    }

    /**
     * @param  array<string, FieldDef>  $fields
     * @return array<string, list<mixed>>
     */
    private static function fields(array $fields, string $prefix = ''): array
    {
        $rules = [];

        foreach ($fields as $name => $field) {
            $path = $prefix.$name;

            if ($field['type'] === 'group') {
                $rules = [...$rules, $path => ['required', 'array'], ...self::fields($field['fields'] ?? [], "{$path}.")];
            } elseif ($field['type'] === 'rows') {
                $rules = [
                    ...$rules,
                    // "required" would refuse an empty list, which some lists allow.
                    $path => ['present', 'array', 'list', 'min:'.($field['min'] ?? 0), 'max:'.($field['max'] ?? 50)],
                    ...self::fields($field['fields'] ?? [], "{$path}.*."),
                ];
            } elseif ($field['localized'] ?? false) {
                $rules[$path] = [($field['optional'] ?? false) ? 'nullable' : 'required', 'array:id,en'];

                foreach (['id' => 'en', 'en' => 'id'] as $locale => $other) {
                    $rules = [...$rules, ...self::value("{$path}.{$locale}", $field, "{$path}.{$other}")];
                }
            } else {
                $rules = [...$rules, ...self::value($path, $field)];
            }
        }

        return $rules;
    }

    /**
     * @param  FieldDef  $field
     * @param  string|null  $other  the same field in the other language: an optional text is filled in both or in neither
     * @return array<string, list<mixed>>
     */
    private static function value(string $path, array $field, ?string $other = null): array
    {
        $presence = match (true) {
            ! ($field['optional'] ?? false) => ['required'],
            $other !== null => ['nullable', "required_with:{$other}"],
            default => ['nullable'],
        };
        $max = 'max:'.($field['max'] ?? 255);

        return match ($field['type']) {
            'area' => [$path => [...$presence, 'string', $max, ...self::needs($field)]],
            'url' => [$path => [...$presence, 'string', $max, 'url:https']],
            'image' => [$path => [...$presence, 'string', self::image()]],
            'lines' => [
                $path => [...$presence, 'array', 'list', 'min:'.($field['min'] ?? 0), 'max:'.($field['items'] ?? 20)],
                "{$path}.*" => ['required', 'string', $max, 'not_regex:/[\r\n]/'],
            ],
            default => [$path => [
                ...$presence,
                'string',
                $max,
                'not_regex:/[\r\n]/',
                ...(isset($field['pattern']) ? ["regex:{$field['pattern']}"] : []),
                ...(($field['email'] ?? false) ? ['email'] : []),
                ...self::needs($field),
            ]],
        };
    }

    /**
     * Placeholders such as {paket} are filled in on the site, so a text that loses one is refused.
     *
     * @param  FieldDef  $field
     * @return list<Closure>
     */
    private static function needs(array $field): array
    {
        return array_values(array_map(fn (string $placeholder) => function (string $attribute, mixed $value, Closure $fail) use ($placeholder) {
            if (! str_contains((string) $value, $placeholder)) {
                $fail("Teks ini harus memuat {$placeholder}.");
            }
        }, $field['needs'] ?? []));
    }

    private static function image(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) {
            $exists = is_string($value)
                && preg_match(self::IMAGE, $value) === 1
                && (str_starts_with($value, '/storage/')
                    ? Storage::disk('public')->exists(substr($value, strlen('/storage/')))
                    : file_exists(public_path($value)));

            if (! $exists) {
                $fail('Unggah gambarnya lagi.');
            }
        };
    }
}
