import { useHttp } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ImageUp, Plus, Trash2 } from 'lucide-react';
import { createContext, use, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import ContentImageController from '@/actions/App/Http/Controllers/Admin/ContentImageController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { errorAt, newRow, rowKey } from '@/lib/content-form';
import type { Value, Values } from '@/lib/content-form';
import type { ContentField } from '@/types';

const Errors = createContext<Record<string, string>>({});

const languages = [
    { code: 'id', name: 'Indonesia' },
    { code: 'en', name: 'Inggris' },
] as const;

type FieldsProps = {
    fields: Record<string, ContentField>;
    values: Values;
    /** Where these fields are in the content, for matching server errors. */
    path?: string;
    onChange: (name: string, value: Value) => void;
};

/**
 * The editor of every section under Konten. It follows the field definitions
 * the server sends, so a new field in App\Content\Schema shows up by itself.
 */
export function ContentForm({
    errors,
    ...props
}: FieldsProps & { errors: Record<string, string> }) {
    return (
        <Errors value={errors}>
            <ContentFields {...props} />
        </Errors>
    );
}

function ContentFields({ fields, values, path = '', onChange }: FieldsProps) {
    return Object.entries(fields).map(([name, field]) => (
        <ContentInput
            key={name}
            field={field}
            value={values[name] ?? ''}
            path={`${path}${name}`}
            onChange={(value) => onChange(name, value)}
        />
    ));
}

type InputProps = {
    field: ContentField;
    value: Value;
    path: string;
    onChange: (value: Value) => void;
};

function ContentInput({ field, value, path, onChange }: InputProps) {
    if (field.type === 'rows') {
        return (
            <Rows
                field={field}
                rows={value as Values[]}
                path={path}
                onChange={onChange}
            />
        );
    }

    if (field.type === 'group') {
        return (
            <Fieldset label={field.label} hint={field.hint}>
                <div className="grid gap-5 border-l pl-4">
                    <ContentFields
                        fields={field.fields ?? {}}
                        values={value as Values}
                        path={`${path}.`}
                        onChange={(name, next) =>
                            onChange({ ...(value as Values), [name]: next })
                        }
                    />
                </div>
            </Fieldset>
        );
    }

    if (!field.localized) {
        return (
            <SingleInput
                field={field}
                label={field.label}
                hint={field.hint}
                value={value}
                path={path}
                onChange={onChange}
            />
        );
    }

    return (
        <Fieldset
            label={field.label}
            hint={field.hint}
            optional={field.optional}
        >
            <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
                {languages.map(({ code, name }) => (
                    <SingleInput
                        key={code}
                        field={field}
                        label={name}
                        language={code}
                        value={(value as Values)[code] ?? ''}
                        path={`${path}.${code}`}
                        onChange={(next) =>
                            onChange({ ...(value as Values), [code]: next })
                        }
                    />
                ))}
            </div>
        </Fieldset>
    );
}

function Fieldset({
    label,
    hint,
    optional = false,
    children,
}: {
    label: string;
    hint?: string;
    optional?: boolean;
    children: ReactNode;
}) {
    return (
        <fieldset className="grid min-w-0 gap-3">
            <legend className="mb-2 text-sm font-medium">
                {label}
                {optional && <Optional />}
            </legend>
            {hint && <Hint>{hint}</Hint>}
            {children}
        </fieldset>
    );
}

function Optional() {
    return (
        <span className="text-muted-foreground font-normal"> (opsional)</span>
    );
}

function Hint({ id, children }: { id?: string; children: ReactNode }) {
    return (
        <p
            id={id}
            className="text-muted-foreground max-w-[70ch] text-xs leading-relaxed"
        >
            {children}
        </p>
    );
}

/** One control. `language` is set when it belongs to a pair. */
function SingleInput({
    field,
    label,
    hint,
    language,
    value,
    path,
    onChange,
}: InputProps & { label: string; hint?: string; language?: 'id' | 'en' }) {
    const id = useId();
    const error = errorAt(use(Errors), path);
    const described = [hint && `${id}-hint`, error && `${id}-error`]
        .filter(Boolean)
        .join(' ');
    const shared = {
        id,
        lang: language,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': described || undefined,
    };
    const text = asText(value);

    return (
        <div className="grid min-w-0 content-start gap-2">
            <Label
                htmlFor={id}
                className={
                    language && 'text-muted-foreground text-xs font-normal'
                }
            >
                {label}
                {!language && field.optional && <Optional />}
            </Label>
            {field.type === 'image' ? (
                <ImageInput
                    {...shared}
                    label={label}
                    path={text}
                    optional={field.optional}
                    onChange={onChange}
                />
            ) : field.type === 'area' || field.type === 'lines' ? (
                <Textarea
                    {...shared}
                    rows={field.type === 'lines' ? 3 : 4}
                    // A list has a limit per line, which the server checks.
                    maxLength={field.type === 'area' ? field.max : undefined}
                    value={text}
                    onChange={({ target }) =>
                        onChange(
                            field.type === 'lines'
                                ? target.value.split('\n')
                                : target.value,
                        )
                    }
                />
            ) : (
                <Input
                    {...shared}
                    type={field.email ? 'email' : 'text'}
                    autoComplete="off"
                    inputMode={field.type === 'url' ? 'url' : undefined}
                    placeholder={field.type === 'url' ? 'https://' : undefined}
                    maxLength={field.max}
                    value={text}
                    onChange={({ target }) => onChange(target.value)}
                />
            )}
            {field.type === 'lines' && language !== 'en' && (
                <Hint>Satu per baris.</Hint>
            )}
            {hint && <Hint id={`${id}-hint`}>{hint}</Hint>}
            <InputError id={`${id}-error`} message={error} />
        </div>
    );
}

function ImageInput({
    label,
    path,
    optional,
    onChange,
    id,
    ...state
}: {
    id: string;
    lang?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
    label: string;
    path: string;
    optional?: boolean;
    onChange: (value: string) => void;
}) {
    const input = useRef<HTMLInputElement>(null);
    const upload = useHttp<{ image: File | null }, { path: string }>({
        image: null,
    });

    const send = (image: File | undefined) => {
        if (!image) {
            return;
        }

        upload.transform(() => ({ image }));
        void upload
            .post(ContentImageController.url(), {
                onSuccess: ({ path: stored }) => onChange(stored),
            })
            .catch(() => {
                // Refused images show below; anything else is a lost connection or server error.
                if (!upload.errors.image) {
                    upload.setError(
                        'image',
                        'Gambar belum terunggah. Periksa koneksi, lalu coba lagi.',
                    );
                }
            });
    };

    return (
        <div className="grid justify-items-start gap-3">
            {path && (
                <img
                    src={path}
                    alt=""
                    className="bg-muted aspect-[4/3] w-48 rounded-md border object-contain"
                />
            )}
            <input
                id={id}
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                onChange={({ target }) => {
                    send(target.files?.[0]);
                    target.value = '';
                }}
            />
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    {...state}
                    disabled={upload.processing}
                    onClick={() => input.current?.click()}
                >
                    {upload.processing ? <Spinner /> : <ImageUp />}
                    {path ? 'Ganti gambar' : 'Pilih gambar'}
                    <span className="sr-only">: {label}</span>
                </Button>
                {optional && path && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onChange('')}
                    >
                        Hapus gambar
                        <span className="sr-only">: {label}</span>
                    </Button>
                )}
            </div>
            <Hint>JPG, PNG, atau WebP, maksimal 5 MB.</Hint>
            <div aria-live="polite">
                <InputError message={upload.errors.image} />
            </div>
        </div>
    );
}

function Rows({
    field,
    rows,
    path,
    onChange,
}: {
    field: ContentField;
    rows: Values[];
    path: string;
    onChange: (rows: Values[]) => void;
}) {
    const errors = use(Errors);
    const fields = field.fields ?? {};
    const item = field.item ?? 'Baris';

    const move = (from: number, to: number) => {
        const next = [...rows];
        [next[from], next[to]] = [next[to], next[from]];
        onChange(next);
    };

    return (
        <Fieldset label={field.label} hint={field.hint}>
            {rows.length > 0 && (
                <ol className="grid gap-3">
                    {rows.map((row, index) => {
                        const rowPath = `${path}.${index}`;
                        const failed = errorAt(errors, rowPath) !== undefined;
                        const name = rowTitle(fields, row);

                        return (
                            <li
                                key={rowKey(row)}
                                className="relative rounded-lg border"
                            >
                                <RowDetails startOpen={!name} failed={failed}>
                                    <summary className="hover:bg-muted/50 focus-visible:ring-ring/50 cursor-pointer rounded-lg py-3 pr-32 pl-4 text-sm outline-none focus-visible:ring-[3px]">
                                        <span className="text-muted-foreground">
                                            {item} {index + 1}
                                        </span>{' '}
                                        <span className="font-medium break-words">
                                            {name}
                                        </span>
                                    </summary>
                                    <div className="grid gap-5 border-t p-4">
                                        <ContentFields
                                            fields={fields}
                                            values={row}
                                            path={`${rowPath}.`}
                                            onChange={(key, value) =>
                                                onChange(
                                                    rows.map((entry, i) =>
                                                        i === index
                                                            ? {
                                                                  ...entry,
                                                                  [key]: value,
                                                              }
                                                            : entry,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                </RowDetails>
                                <div className="absolute top-1 right-1 flex">
                                    <RowButton
                                        label={`Naikkan ${item} ${index + 1}`}
                                        disabled={index === 0}
                                        onClick={() => move(index, index - 1)}
                                    >
                                        <ArrowUp />
                                    </RowButton>
                                    <RowButton
                                        label={`Turunkan ${item} ${index + 1}`}
                                        disabled={index === rows.length - 1}
                                        onClick={() => move(index, index + 1)}
                                    >
                                        <ArrowDown />
                                    </RowButton>
                                    <RowButton
                                        label={`Hapus ${item} ${index + 1}`}
                                        disabled={
                                            rows.length <= (field.min ?? 0)
                                        }
                                        onClick={() =>
                                            onChange(
                                                rows.filter(
                                                    (_, i) => i !== index,
                                                ),
                                            )
                                        }
                                    >
                                        <Trash2 />
                                    </RowButton>
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
            <Button
                type="button"
                variant="outline"
                size="sm"
                className="justify-self-start"
                disabled={rows.length >= (field.max ?? 50)}
                onClick={() => onChange([...rows, newRow(fields)])}
            >
                <Plus />
                Tambah {item.toLowerCase()}
            </Button>
            <InputError message={errors[path]} />
        </Fieldset>
    );
}

/**
 * A new row starts open and stays open while it is filled in. A row with a
 * mistake opens, so the message can be seen.
 */
function RowDetails({
    startOpen,
    failed,
    children,
}: {
    startOpen: boolean;
    failed: boolean;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(startOpen);

    return (
        <details
            open={open || failed}
            onToggle={({ currentTarget }) => setOpen(currentTarget.open)}
        >
            {children}
        </details>
    );
}

function RowButton({
    label,
    disabled,
    onClick,
    children,
}: {
    label: string;
    disabled: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            disabled={disabled}
            className="text-muted-foreground"
            onClick={onClick}
        >
            {children}
        </Button>
    );
}

function asText(value: Value): string {
    if (Array.isArray(value)) {
        return value.map(asText).join('\n');
    }

    return typeof value === 'string' ? value : '';
}

/** The first text of a row in Indonesian, to recognise it while it is closed. */
function rowTitle(fields: Record<string, ContentField>, row: Values): string {
    const [name, field] =
        Object.entries(fields).find(([, { type }]) => type === 'text') ?? [];

    if (!name || !field) {
        return '';
    }

    const value = field.localized ? (row[name] as Values).id : row[name];

    return asText(value);
}
