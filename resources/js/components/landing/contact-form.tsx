import { Form, router } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { buttonBase } from '@/components/landing/primitives';
import { Spinner } from '@/components/ui/spinner';
import { localRoutes, useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';
import type { Option } from '@/types';

const control =
    'border-night-muted text-night-text placeholder:text-night-muted focus-visible:border-white focus-visible:outline-ai-light aria-invalid:border-red-400 w-full rounded-none border-b bg-transparent py-3 text-base focus-visible:outline-2 focus-visible:outline-offset-4';

const copy = {
    id: {
        sent: 'Pesan Anda sudah kami terima.',
        reply: 'Kami membalas ke alamat email yang Anda isi.',
        another: 'Kirim pesan lain',
        name: 'Nama',
        service: 'Layanan yang dibutuhkan',
        choose: 'Pilih layanan',
        message: 'Pesan',
        hint: 'Ceritakan kebutuhan, target waktu, atau contoh yang Anda suka…',
        failed: 'Pesan belum terkirim. Tulisan Anda masih ada di sini: coba lagi, atau hubungi kami lewat WhatsApp.',
        submit: 'Kirim pesan',
        use: 'Data Anda hanya dipakai untuk menjawab pesan ini.',
        privacy: 'Kebijakan privasi',
    },
    en: {
        sent: 'We have received your message.',
        reply: 'We will reply to the email address you entered.',
        another: 'Send another message',
        name: 'Name',
        service: 'Service you need',
        choose: 'Choose a service',
        message: 'Message',
        hint: 'Tell us what you need, your timing, or examples you like…',
        failed: 'Your message was not sent. Your text is still here: try again, or reach us on WhatsApp.',
        submit: 'Send message',
        use: 'We only use your details to answer this message.',
        privacy: 'Privacy policy',
    },
};

/** In the order they appear, so focus goes to the first mistake. */
const fields = ['name', 'email', 'service', 'message'];

export function ContactForm({ services }: { services: Option[] }) {
    const locale = useLocale();
    const t = copy[locale];
    const ref = useRef<HTMLDivElement>(null);
    const [sent, setSent] = useState(false);
    const [failed, setFailed] = useState(false);
    const sending = useRef(false);

    // The form is replaced on success, so focus has to move with it.
    useEffect(() => {
        if (sent) {
            ref.current?.focus();
        }
    }, [sent]);

    // A server error or lost connection keeps the typed text on screen instead
    // of opening an error page. <Form> has no callback that can do this.
    useEffect(() => {
        const keepText = (event: Event) => {
            if (sending.current) {
                event.preventDefault();
                setFailed(true);
            }
        };
        const stop = [
            router.on('httpException', keepText),
            router.on('networkError', keepText),
        ];

        return () => stop.forEach((off) => off());
    }, []);

    if (sent) {
        return (
            <div
                ref={ref}
                tabIndex={-1}
                role="status"
                className="border-night-line flex flex-col items-start gap-4 border-t pt-8 outline-none"
            >
                <Check
                    aria-hidden="true"
                    className="text-ai-light size-7"
                    strokeWidth={1.5}
                />
                <p className="text-[24px] leading-[1.25] font-light tracking-[-0.02em]">
                    {t.sent}
                </p>
                <p className="text-night-muted text-[15px] leading-[1.75]">
                    {t.reply}
                </p>
                <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="link-sweep py-1 text-[14px]"
                >
                    {t.another}
                </button>
            </div>
        );
    }

    return (
        <div ref={ref}>
            <Form
                {...localRoutes[locale].sendMessage.form()}
                options={{ preserveScroll: true }}
                onStart={() => {
                    sending.current = true;
                    setFailed(false);
                }}
                onFinish={() => {
                    sending.current = false;
                }}
                onSuccess={() => setSent(true)}
                onError={(errors) => {
                    const first = fields.find((name) => errors[name]);

                    document.getElementById(`kontak-${first}`)?.focus();
                }}
                noValidate
                className="flex flex-col gap-7"
            >
                {({ errors, processing }) => (
                    <>
                        <div className="grid gap-7 sm:grid-cols-2 sm:gap-8">
                            <Field
                                label={t.name}
                                name="name"
                                error={errors.name}
                            >
                                {(field) => (
                                    <input
                                        {...field}
                                        autoComplete="name"
                                        maxLength={100}
                                        className={control}
                                    />
                                )}
                            </Field>
                            <Field
                                label="Email"
                                name="email"
                                error={errors.email}
                            >
                                {(field) => (
                                    <input
                                        {...field}
                                        type="email"
                                        autoComplete="email"
                                        spellCheck={false}
                                        className={control}
                                    />
                                )}
                            </Field>
                        </div>
                        <Field
                            label={t.service}
                            name="service"
                            error={errors.service}
                        >
                            {(field) => (
                                <select
                                    {...field}
                                    defaultValue=""
                                    className={cn(
                                        control,
                                        '[&>option]:text-ink',
                                    )}
                                >
                                    <option value="" disabled>
                                        {t.choose}
                                    </option>
                                    {services.map((service) => (
                                        <option
                                            key={service.value}
                                            value={service.value}
                                        >
                                            {service.label}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </Field>
                        <Field
                            label={t.message}
                            name="message"
                            error={errors.message}
                        >
                            {(field) => (
                                <textarea
                                    {...field}
                                    rows={5}
                                    maxLength={5000}
                                    placeholder={t.hint}
                                    className={cn(control, 'resize-y')}
                                />
                            )}
                        </Field>

                        {/* Trap for bots: people never see or reach it. */}
                        <div aria-hidden="true" className="hidden">
                            <input
                                name="ref_kode"
                                tabIndex={-1}
                                autoComplete="off"
                            />
                        </div>

                        <p
                            role="alert"
                            className="text-[14px] leading-[1.6] text-red-300 empty:hidden"
                        >
                            {errors.form ?? (failed && t.failed)}
                        </p>

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
                            <button
                                type="submit"
                                disabled={processing}
                                className={cn(
                                    buttonBase,
                                    'bg-paper text-ink hover:bg-ai focus-visible:outline-paper h-14 px-8 text-[15px] hover:text-white',
                                )}
                            >
                                {processing && <Spinner />}
                                {t.submit}
                            </button>
                            <p className="text-night-muted text-[13px] leading-[1.6]">
                                {t.use}{' '}
                                <a
                                    href={localRoutes[locale].privacy.url()}
                                    className="text-night-text underline underline-offset-4"
                                >
                                    {t.privacy}
                                </a>
                            </p>
                        </div>
                    </>
                )}
            </Form>
        </div>
    );
}

type FieldProps = Pick<
    ComponentProps<'input'>,
    'id' | 'name' | 'required' | 'aria-invalid' | 'aria-describedby'
>;

function Field({
    label,
    name,
    error,
    children,
}: {
    label: string;
    name: string;
    error?: string;
    children: (field: FieldProps) => ReactNode;
}) {
    const id = `kontak-${name}`;

    return (
        <div className="flex flex-col gap-1">
            <label htmlFor={id} className="text-night-muted text-[14px]">
                {label}
            </label>
            {children({
                id,
                name,
                required: true,
                'aria-invalid': error ? true : undefined,
                'aria-describedby': error ? `${id}-error` : undefined,
            })}
            {error && (
                <p id={`${id}-error`} className="pt-1 text-[14px] text-red-300">
                    {error}
                </p>
            )}
        </div>
    );
}
