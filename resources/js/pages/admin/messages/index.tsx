import { Head } from '@inertiajs/react';
import { Inbox } from 'lucide-react';
import ContactMessageController from '@/actions/App/Http/Controllers/Admin/ContactMessageController';
import { ConfirmDeleteDialog, Pagination } from '@/components/admin/data';
import { AdminPage, EmptyState, PageHeader } from '@/components/admin/layout';
import { Badge } from '@/components/ui/badge';
import type { AdminContactMessage, Paginated } from '@/types';

export default function MessagesIndex({
    messages,
}: {
    messages: Paginated<AdminContactMessage>;
}) {
    return (
        <>
            <Head title="Pesan" />

            <AdminPage>
                <PageHeader
                    title="Pesan"
                    description="Pesan dari formulir kontak. Terhapus otomatis setelah 12 bulan."
                />

                {messages.data.length === 0 ? (
                    <EmptyState
                        icon={Inbox}
                        title="Belum ada pesan"
                        description="Pesan dari formulir kontak di halaman depan muncul di sini dan dikirim ke email."
                    />
                ) : (
                    <>
                        <ul className="bg-card divide-y rounded-xl border">
                            {messages.data.map((message) => (
                                <li
                                    key={message.id}
                                    className="flex items-start justify-between gap-4 p-4 sm:p-5"
                                >
                                    <article className="flex min-w-0 flex-col gap-2">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                            <h2 className="font-medium">
                                                {message.name}
                                            </h2>
                                            <a
                                                href={`mailto:${message.email}`}
                                                className="text-muted-foreground text-sm break-all underline-offset-4 hover:underline"
                                            >
                                                {message.email}
                                            </a>
                                            {!message.emailed && (
                                                <Badge variant="destructive">
                                                    Email gagal terkirim
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-muted-foreground text-xs">
                                            {message.service},{' '}
                                            {message.created_at} WIB
                                        </p>
                                        <p className="text-sm leading-relaxed break-words whitespace-pre-line">
                                            {message.message}
                                        </p>
                                    </article>
                                    <ConfirmDeleteDialog
                                        iconOnly
                                        form={ContactMessageController.destroy.form(
                                            message.id,
                                        )}
                                        title={`Hapus pesan dari ${message.name}?`}
                                        description="Pesan terhapus permanen dari website. Salinan di email tidak ikut terhapus."
                                    />
                                </li>
                            ))}
                        </ul>
                        <Pagination page={messages} />
                    </>
                )}
            </AdminPage>
        </>
    );
}

MessagesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Pesan',
            href: ContactMessageController.index(),
        },
    ],
};
