import type { ContentField } from '@/types';

export type Value =
    | string
    | number
    | boolean
    | null
    | Value[]
    | { [key: string]: Value };
export type Values = { [key: string]: Value };
type Fields = Record<string, ContentField>;

const LANGUAGES = ['id', 'en'] as const;

/** Lets React follow a row while it moves. Removed again before saving. */
const ROW_KEY = '_row';
let lastRow = 0;

const isValues = (value: Value | undefined): value is Values =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** Fill the gaps in saved content, so every field on screen has a value. */
export function toForm(fields: Fields, data: Values): Values {
    return Object.fromEntries(
        Object.entries(fields).map(([name, field]) => {
            const value = data[name] ?? null;

            if (field.type === 'group') {
                return [
                    name,
                    toForm(field.fields ?? {}, isValues(value) ? value : {}),
                ];
            }

            if (field.type === 'rows') {
                const rows = Array.isArray(value) ? value.filter(isValues) : [];

                return [
                    name,
                    rows.map((row) => newRow(field.fields ?? {}, row)),
                ];
            }

            if (!field.localized) {
                return [name, value ?? emptyValue(field)];
            }

            const texts = isValues(value) ? value : {};

            return [
                name,
                Object.fromEntries(
                    LANGUAGES.map((language) => [
                        language,
                        texts[language] ?? emptyValue(field),
                    ]),
                ),
            ];
        }),
    );
}

export function newRow(fields: Fields, data: Values = {}): Values {
    return { ...toForm(fields, data), [ROW_KEY]: ++lastRow };
}

export function rowKey(row: Values): number {
    return Number(row[ROW_KEY]);
}

function emptyValue(field: ContentField): Value {
    return field.type === 'lines' ? [] : '';
}

/** What is sent to the server: without row keys and empty lines. */
export function toPayload(value: Value): Value {
    if (Array.isArray(value)) {
        return value
            .filter((entry) => typeof entry !== 'string' || entry.trim() !== '')
            .map(toPayload);
    }

    if (isValues(value)) {
        return Object.fromEntries(
            Object.entries(value)
                .filter(([key]) => key !== ROW_KEY)
                .map(([key, entry]) => [key, toPayload(entry)]),
        );
    }

    return value;
}

/** The first error at a path or below it, such as "services.0.title.id". */
export function errorAt(
    errors: Record<string, string>,
    path: string,
): string | undefined {
    return (
        errors[path] ??
        Object.entries(errors).find(([key]) => key.startsWith(`${path}.`))?.[1]
    );
}
