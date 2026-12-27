import { Form, Head, Link } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Images, Plus } from 'lucide-react';
import ContentController from '@/actions/App/Http/Controllers/Admin/ContentController';
import PortfolioController from '@/actions/App/Http/Controllers/Admin/PortfolioController';
import { ConfirmDeleteDialog } from '@/components/admin/data';
import { FormField } from '@/components/admin/form';
import { AdminPage, EmptyState, PageHeader } from '@/components/admin/layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import type { AdminPortfolioItem } from '@/types';

export default function PortfolioIndex({
    items,
}: {
    items: AdminPortfolioItem[];
}) {
    return (
        <>
            <Head title="Portofolio" />

            <AdminPage>
                <PageHeader
                    title="Portofolio"
                    description="Urutan di sini sama dengan urutan di beranda."
                    actions={<AddDialog />}
                />

                {items.length === 0 ? (
                    <EmptyState
                        icon={Images}
                        title="Belum ada project"
                        description="Bagian portofolio tidak tampil di beranda sampai ada project yang ditampilkan."
                    />
                ) : (
                    <ol className="bg-card divide-y overflow-hidden rounded-xl border">
                        {items.map((item, index) => (
                            <li
                                key={item.slug}
                                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                            >
                                <Link
                                    href={ContentController.edit(item.key)}
                                    className="group focus-visible:ring-ring/50 flex min-w-0 flex-1 items-center gap-4 rounded outline-none focus-visible:ring-[3px]"
                                >
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt=""
                                            loading="lazy"
                                            className="bg-muted aspect-[4/3] w-20 shrink-0 rounded object-cover"
                                        />
                                    ) : (
                                        <span className="bg-muted aspect-[4/3] w-20 shrink-0 rounded" />
                                    )}
                                    <span className="grid min-w-0 gap-0.5 text-sm">
                                        <span className="font-medium break-words group-hover:underline">
                                            {item.title ?? item.slug}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {item.category ??
                                                'Belum diisi. Buka untuk melengkapi.'}
                                        </span>
                                        <span className="flex flex-wrap gap-2 pt-1">
                                            {!item.published && (
                                                <Badge variant="outline">
                                                    Disembunyikan
                                                </Badge>
                                            )}
                                            {item.has_page && (
                                                <Badge variant="secondary">
                                                    Ada studi kasus
                                                </Badge>
                                            )}
                                        </span>
                                    </span>
                                </Link>
                                <Controls
                                    item={item}
                                    isFirst={index === 0}
                                    isLast={index === items.length - 1}
                                />
                            </li>
                        ))}
                    </ol>
                )}
            </AdminPage>
        </>
    );
}

function Controls({
    item,
    isFirst,
    isLast,
}: {
    item: AdminPortfolioItem;
    isFirst: boolean;
    isLast: boolean;
}) {
    const name = item.title ?? item.slug;

    return (
        <div className="flex shrink-0 items-center gap-1">
            <Form
                {...PortfolioController.move.form(item.slug)}
                options={{ preserveScroll: true }}
                className="flex"
            >
                {({ processing }) => (
                    <>
                        <Button
                            type="submit"
                            name="direction"
                            value="up"
                            variant="ghost"
                            size="icon"
                            aria-label={`Naikkan ${name}`}
                            disabled={isFirst || processing}
                        >
                            <ArrowUp />
                        </Button>
                        <Button
                            type="submit"
                            name="direction"
                            value="down"
                            variant="ghost"
                            size="icon"
                            aria-label={`Turunkan ${name}`}
                            disabled={isLast || processing}
                        >
                            <ArrowDown />
                        </Button>
                    </>
                )}
            </Form>
            <Form
                {...PortfolioController.update.form(item.slug)}
                options={{ preserveScroll: true }}
            >
                {({ processing }) => (
                    <>
                        <input
                            type="hidden"
                            name="published"
                            value={item.published ? '0' : '1'}
                        />
                        <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={processing}
                        >
                            {item.published ? <EyeOff /> : <Eye />}
                            {item.published ? 'Sembunyikan' : 'Tampilkan'}
                            <span className="sr-only">: {name}</span>
                        </Button>
                    </>
                )}
            </Form>
            <ConfirmDeleteDialog
                form={PortfolioController.destroy.form(item.slug)}
                title={`Hapus ${name}?`}
                description={`Project, studi kasus, dan riwayatnya dihapus permanen. Halaman /portofolio/${item.slug} tidak bisa dibuka lagi. Untuk menyembunyikan sementara, pakai Sembunyikan.`}
                triggerLabel={`Hapus ${name}`}
                iconOnly
            />
        </div>
    );
}

function AddDialog() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button>
                    <Plus />
                    Tambah project
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Tambah project</DialogTitle>
                <DialogDescription>
                    Alamat ini tidak bisa diganti setelah dibuat, supaya link
                    dan hasil Google tidak putus. Project baru tersembunyi
                    sampai Anda menampilkannya.
                </DialogDescription>
                <Form {...PortfolioController.store.form()}>
                    {({ processing, errors }) => (
                        <div className="grid gap-5">
                            <FormField
                                label="Alamat"
                                htmlFor="slug"
                                error={errors.slug}
                                hint="Menjadi miravatech.dev/portofolio/alamat. Pakai huruf kecil dan tanda hubung."
                            >
                                <Input
                                    id="slug"
                                    name="slug"
                                    required
                                    maxLength={60}
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    placeholder="toko-kue"
                                    aria-invalid={
                                        errors.slug ? true : undefined
                                    }
                                />
                            </FormField>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">
                                        Batal
                                    </Button>
                                </DialogClose>
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    Lanjut isi
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

PortfolioIndex.layout = {
    breadcrumbs: [
        { title: 'Konten', href: ContentController.index() },
        { title: 'Portofolio', href: PortfolioController.index() },
    ],
};
