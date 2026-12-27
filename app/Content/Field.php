<?php

namespace App\Content;

/**
 * Builders for the field definitions in Schema. A definition is a plain array,
 * so the editor in the admin can render it without a second description.
 *
 * @phpstan-type FieldDef array<string, mixed>
 */
class Field
{
    /**
     * One line of text in both languages.
     *
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function text(string $label, int $max = 160, array $extra = []): array
    {
        return self::make('text', $label, ['localized' => true, 'max' => $max, ...$extra]);
    }

    /**
     * Longer text in both languages. A blank line starts a new paragraph.
     *
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function area(string $label, int $max = 1000, array $extra = []): array
    {
        return self::make('area', $label, ['localized' => true, 'max' => $max, ...$extra]);
    }

    /**
     * One line that is the same in both languages, such as a name.
     *
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function plain(string $label, int $max = 100, array $extra = []): array
    {
        return self::make('text', $label, ['max' => $max, ...$extra]);
    }

    /**
     * Short texts, one per line.
     *
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function lines(string $label, int $items, array $extra = []): array
    {
        return self::make('lines', $label, ['localized' => true, 'items' => $items, 'max' => 160, ...$extra]);
    }

    /**
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function url(string $label, array $extra = []): array
    {
        return self::make('url', $label, ['max' => 300, ...$extra]);
    }

    /**
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function image(string $label, array $extra = []): array
    {
        return self::make('image', $label, $extra);
    }

    /**
     * @param  array<string, mixed>  $fields
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function group(string $label, array $fields, array $extra = []): array
    {
        return self::make('group', $label, ['fields' => $fields, ...$extra]);
    }

    /**
     * Rows that can be added, removed and reordered.
     *
     * @param  array<string, mixed>  $fields
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    public static function rows(string $label, string $item, int $min, int $max, array $fields, array $extra = []): array
    {
        return self::make('rows', $label, ['item' => $item, 'min' => $min, 'max' => $max, 'fields' => $fields, ...$extra]);
    }

    /**
     * @param  array<string, mixed>  $extra
     * @return FieldDef
     */
    private static function make(string $type, string $label, array $extra): array
    {
        return ['type' => $type, 'label' => $label, ...$extra];
    }
}
