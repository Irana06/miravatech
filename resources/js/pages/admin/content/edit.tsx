import { Form, Head, router, useForm, useHttp } from '@inertiajs/react';
import { Eye, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SyntheticEvent } from 'react';
import ContentController from '@/actions/App/Http/Controllers/Admin/ContentController';
import PortfolioController from '@/actions/App/Http/Controllers/Admin/PortfolioController';
import { ContentForm } from '@/components/admin/content-form';
import { AdminPage, PageHeader } from '@/components/admin/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { errorAt, toForm, toPayload } from '@/lib/content-form';
import type { Values } from '@/lib/content-form';
import { cn } from '@/lib/utils';
import type { ContentSection, ContentVersion } from '@/types';

/** Content nests too deep for Inertia's form types, so the hooks see it flat. */
type Flat = Record<string, string>;

type Props = {
    section: ContentSection;
    data: Values;
    versions: ContentVersion[];
};

export default function EditContent(props: Props) {
    // A save or restore starts the form again from what is live now.
    return (
        <Editor
            key={`${props.section.key}-${props.versions[0]?.id}`}
            {...props}
        />
    );
}

function Editor({ section, data, versions }: Props) {
    const hasSwitch = 'visible' in data;
    const [initial] = useState<Values>(() => ({
        ...(hasSwitch ? { visible: data.visible } : {}),
        ...toForm(section.fields, data),
    }));
    const form = useForm(initial as Flat);
    const values = form.data as Values;
    const preview = useHttp<Flat, { id: string; en: string }>({});
    const errors: Flat = { ...preview.errors, ...form.errors };
    const fields = Object.entries(section.fields);
    const small = Object.fromEntries(fields.filter(([, f]) => f.small));
    const main = Object.fromEntries(fields.filter(([, f]) => !f.small));
    const smallFailed = Object.keys(small).some((name) =>
        errorAt(errors, name),
    );

    const failed = Object.keys(errors).length > 0;

    useUnsavedWarning(form.isDirty && !form.processing);

    const change = (name: string, value: Values[string]) =>
        form.setData((now) => ({ ...now, [name]: value }) as Flat);

    const showErrors = () => {
        // After the marked fields are on screen, and their rows are open.
        window.setTimeout(
            () =>
                document
                    .querySelector<HTMLElement>('[aria-invalid="true"]')
                    ?.focus(),
            50,
        );
    };

    const save = (event: SyntheticEvent) => {
        event.preventDefault();
        preview.clearErrors();
        form.transform((now) => toPayload(now) as Flat);
        form.submit(ContentController.update(section.key), {
            preserveScroll: true,
            onError: showErrors,
        });
    };

    const openPreview = () => {
        // Opened now, because browsers block a tab that opens after waiting.
        const tab = window.open('', '_blank');
        form.clearErrors();
        preview.transform(() => toPayload(values) as Flat);
        void preview
            .post(ContentController.preview.url(section.key), {
                onSuccess: ({ id }) => {
                    if (tab) {
                        tab.location.href = id;
                    }
                },
                onError: () => {
                    tab?.close();
                    showErrors();
                },
            })
            .catch(() => tab?.close());
    };

    return (
        <>
            <Head title={section.title} />

            <AdminPage>
                <PageHeader
                    title={section.title}
                    description={
                        section.project ? (
                            <span className="font-mono text-xs">
                                /portofolio/{section.project}
                            </span>
                        ) : (
                            section.description
                        )
                    }
                />

                <div className="bg-background/95 sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-3 border-y px-4 py-3 md:-mx-6 md:px-6">
                    <p
                        role="status"
                        className={cn(
                            'mr-auto text-sm',
                            failed
                                ? 'text-destructive'
                                : 'text-muted-foreground',
                        )}
                    >
                        {failed
                            ? 'Belum tersimpan. Periksa isian yang ditandai.'
                            : form.isDirty &&
                              'Ada perubahan yang belum disimpan'}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={preview.processing}
                        onClick={openPreview}
                    >
                        {preview.processing ? <Spinner /> : <Eye />}
                        Pratinjau
                    </Button>
                    <Button
                        type="submit"
                        form="content"
                        disabled={form.processing}
                    >
                        {form.processing && <Spinner />}
                        Simpan
                    </Button>
                </div>

                {section.notice && (
                    <p className="bg-secondary max-w-[80ch] rounded-lg px-4 py-3 text-sm leading-relaxed">
                        {section.notice}
                    </p>
                )}

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
                    {/* Restoring has its own form, so it must stay outside this one. */}
                    <form
                        id="content"
                        onSubmit={save}
                        noValidate
                        // Keeps a focused field clear of the save bar.
                        className="min-w-0 [&_:is(input,textarea,button)]:scroll-my-24"
                    >
                        <Card>
                            <CardContent className="grid gap-8">
                                {hasSwitch && (
                                    <div className="flex items-center gap-3 border-b pb-6">
                                        <Checkbox
                                            id="visible"
                                            checked={values.visible === true}
                                            onCheckedChange={(checked) =>
                                                change(
                                                    'visible',
                                                    checked === true,
                                                )
                                            }
                                        />
                                        <Label htmlFor="visible">
                                            Tampilkan bagian ini di beranda
                                        </Label>
                                    </div>
                                )}
                                <ContentForm
                                    fields={main}
                                    values={values}
                                    errors={errors}
                                    onChange={change}
                                />
                                {Object.keys(small).length > 0 && (
                                    <details
                                        key={String(smallFailed)}
                                        open={smallFailed}
                                        className="border-t pt-6"
                                    >
                                        <summary className="focus-visible:ring-ring/50 cursor-pointer rounded text-sm font-medium outline-none focus-visible:ring-[3px]">
                                            Tombol & teks kecil
                                        </summary>
                                        <div className="grid gap-8 pt-6">
                                            <ContentForm
                                                fields={small}
                                                values={values}
                                                errors={errors}
                                                onChange={change}
                                            />
                                        </div>
                                    </details>
                                )}
                            </CardContent>
                        </Card>
                    </form>

                    <History section={section.key} versions={versions} />
                </div>
            </AdminPage>
        </>
    );
}

function History({
    section,
    versions,
}: {
    section: string;
    versions: ContentVersion[];
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Riwayat</CardTitle>
            </CardHeader>
            <CardContent>
                {versions.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                        Belum ada versi tersimpan.
                    </p>
                ) : (
                    <ol className="divide-y text-sm">
                        {versions.map((version, index) => (
                            <li
                                key={version.id}
                                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                            >
                                <div className="min-w-0">
                                    <p>{version.at}</p>
                                    <p className="text-muted-foreground truncate text-xs">
                                        {version.by ?? 'Akun sudah dihapus'}
                                    </p>
                                </div>
                                {index === 0 ? (
                                    <span className="text-muted-foreground text-xs">
                                        Sedang tampil
                                    </span>
                                ) : (
                                    <RestoreDialog
                                        section={section}
                                        version={version}
                                    />
                                )}
                            </li>
                        ))}
                    </ol>
                )}
            </CardContent>
        </Card>
    );
}

function RestoreDialog({
    section,
    version,
}: {
    section: string;
    version: ContentVersion;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Pulihkan versi ${version.at}`}
                >
                    <RotateCcw />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Pulihkan versi {version.at}?</DialogTitle>
                <DialogDescription>
                    Versi ini langsung tampil di situs. Isi yang sekarang tetap
                    ada di riwayat. Perubahan yang belum disimpan akan hilang.
                </DialogDescription>
                <Form
                    {...ContentController.restore.form({
                        key: section,
                        version: version.id,
                    })}
                >
                    {({ processing }) => (
                        <DialogFooter className="gap-2">
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Pulihkan
                            </Button>
                        </DialogFooter>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

/** Ask before leaving the page while the form has unsaved changes. */
function useUnsavedWarning(active: boolean) {
    useEffect(() => {
        if (!active) {
            return;
        }

        const beforeUnload = (event: BeforeUnloadEvent) =>
            event.preventDefault();
        const stop = router.on('before', (event) => {
            // Saving and restoring are not leaving.
            if (
                event.detail.visit.method === 'get' &&
                !event.detail.visit.prefetch &&
                !window.confirm(
                    'Perubahan belum disimpan. Tinggalkan halaman ini?',
                )
            ) {
                event.preventDefault();
            }
        });

        window.addEventListener('beforeunload', beforeUnload);

        return () => {
            stop();
            window.removeEventListener('beforeunload', beforeUnload);
        };
    }, [active]);
}

EditContent.layout = (props: Props) => ({
    breadcrumbs: [
        { title: 'Konten', href: ContentController.index() },
        ...(props.section.project
            ? [{ title: 'Portofolio', href: PortfolioController.index() }]
            : []),
        {
            title: props.section.title,
            href: ContentController.edit(props.section.key),
        },
    ],
});
