import { Form } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { buttonPrimary } from '@/components/landing/primitives';
import { Spinner } from '@/components/ui/spinner';
import { localRoutes, useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';

const control =
    'border-line-strong placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-ai aria-invalid:border-red-700 w-full rounded-none border-b bg-transparent py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-4';

const copy = {
    id: {
        title: 'Bagaimana pengalaman Anda?',
        intro: 'Project Anda sudah selesai. Ulasan Anda membantu calon klien lain mengenal cara kerja kami.',
        quote: 'Ulasan',
        name: 'Nama yang ditampilkan',
        role: 'Peran atau nama usaha (opsional)',
        consent:
            'Miravatech boleh menampilkan ulasan, nama, dan peran ini di website.',
        submit: 'Kirim ulasan',
        thanks: 'Terima kasih, ulasan Anda sudah kami terima. Ulasan akan tampil di website setelah kami periksa.',
    },
    en: {
        title: 'How was it?',
        intro: 'Your project is finished. Your review helps other clients get to know how we work.',
        quote: 'Review',
        name: 'Name to show',
        role: 'Role or business name (optional)',
        consent:
            'Miravatech may show this review, name and role on the website.',
        submit: 'Send review',
        thanks: 'Thank you, we have received your review. It will appear on the website after we check it.',
    },
};

const fields = ['quote', 'name', 'role', 'consent'];

export function ReviewForm({
    code,
    state,
}: {
    code: string;
    state: 'open' | 'sent';
}) {
    const locale = useLocale();
    const t = copy[locale];

    if (state === 'sent') {
        return (
            <p
                role="status"
                className="border-line text-ink-muted border-t pt-8 text-[15px] leading-[1.7]"
            >
                {t.thanks}
            </p>
        );
    }

    return (
        <section className="border-line flex flex-col gap-8 border-t pt-10">
            <div className="flex flex-col gap-3">
                <h2 className="text-[26px] leading-[1.2] font-light tracking-[-0.02em]">
                    {t.title}
                </h2>
                <p className="text-ink-muted text-[15px] leading-[1.7]">
                    {t.intro}
                </p>
            </div>
            <Form
                {...localRoutes[locale].sendReview.form()}
                options={{ preserveScroll: true }}
                onError={(errors) => {
                    const first = fields.find((name) => errors[name]);

                    document.getElementById(`ulasan-${first}`)?.focus();
                }}
                noValidate
                className="flex flex-col gap-7"
            >
                {({ errors, processing }) => (
                    <>
                        <input type="hidden" name="kode" value={code} />
                        <Field
                            label={t.quote}
                            name="quote"
                            error={errors.quote}
                        >
                            <textarea
                                {...fieldProps('quote', errors.quote)}
                                rows={4}
                                maxLength={600}
                                className={cn(control, 'resize-y')}
                            />
                        </Field>
                        <div className="grid gap-7 sm:grid-cols-2 sm:gap-8">
                            <Field
                                label={t.name}
                                name="name"
                                error={errors.name}
                            >
                                <input
                                    {...fieldProps('name', errors.name)}
                                    autoComplete="name"
                                    maxLength={100}
                                    className={control}
                                />
                            </Field>
                            <Field
                                label={t.role}
                                name="role"
                                error={errors.role}
                            >
                                <input
                                    {...fieldProps('role', errors.role)}
                                    autoComplete="organization-title"
                                    maxLength={100}
                                    className={control}
                                />
                            </Field>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="ulasan-consent"
                                className="flex min-h-11 items-start gap-3 text-[14px] leading-[1.6]"
                            >
                                <input
                                    {...fieldProps('consent', errors.consent)}
                                    type="checkbox"
                                    value="1"
                                    className="accent-ink focus-visible:outline-ai mt-0.5 size-5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
                                />
                                {t.consent}
                            </label>
                            <ErrorText name="consent" error={errors.consent} />
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className={cn(buttonPrimary, 'self-start')}
                        >
                            {processing && <Spinner />}
                            {t.submit}
                        </button>
                    </>
                )}
            </Form>
        </section>
    );
}

function fieldProps(
    name: string,
    error?: string,
): Pick<
    ComponentProps<'input'>,
    'id' | 'name' | 'aria-invalid' | 'aria-describedby'
> {
    return {
        id: `ulasan-${name}`,
        name,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `ulasan-${name}-error` : undefined,
    };
}

function Field({
    label,
    name,
    error,
    children,
}: ComponentProps<'div'> & { label: string; name: string; error?: string }) {
    return (
        <div className="flex flex-col gap-1">
            <label
                htmlFor={`ulasan-${name}`}
                className="text-ink-muted text-[14px]"
            >
                {label}
            </label>
            {children}
            <ErrorText name={name} error={error} />
        </div>
    );
}

function ErrorText({ name, error }: { name: string; error?: string }) {
    if (!error) {
        return null;
    }

    return (
        <p
            id={`ulasan-${name}-error`}
            className="pt-1 text-[14px] leading-[1.6] text-red-700"
        >
            {error}
        </p>
    );
}
