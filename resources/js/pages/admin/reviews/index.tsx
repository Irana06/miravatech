import { Form, Head, Link } from '@inertiajs/react';
import { Eye, EyeOff, MessageSquareQuote } from 'lucide-react';
import ProjectController from '@/actions/App/Http/Controllers/Admin/ProjectController';
import ReviewController from '@/actions/App/Http/Controllers/Admin/ReviewController';
import { ConfirmDeleteDialog, Pagination } from '@/components/admin/data';
import { AdminPage, EmptyState, PageHeader } from '@/components/admin/layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AdminReview, Paginated } from '@/types';

export default function ReviewsIndex({
    reviews,
}: {
    reviews: Paginated<AdminReview>;
}) {
    return (
        <>
            <Head title="Ulasan" />

            <AdminPage>
                <PageHeader
                    title="Ulasan"
                    description="Ditulis klien di halaman Cek Status setelah project selesai. Hanya yang Anda setujui yang tampil di beranda."
                />

                {reviews.data.length === 0 ? (
                    <EmptyState
                        icon={MessageSquareQuote}
                        title="Belum ada ulasan"
                        description="Saat status project menjadi Online & serah terima, klien bisa menulis ulasan di halaman Cek Status."
                    />
                ) : (
                    <>
                        <ul className="bg-card divide-y rounded-xl border">
                            {reviews.data.map((review) => (
                                <li
                                    key={review.id}
                                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
                                >
                                    <div className="grid max-w-[70ch] gap-2 text-sm">
                                        <Badge
                                            variant={
                                                review.approved
                                                    ? 'secondary'
                                                    : 'outline'
                                            }
                                        >
                                            {review.approved
                                                ? 'Tampil di beranda'
                                                : 'Menunggu persetujuan'}
                                        </Badge>
                                        <blockquote
                                            lang={review.locale}
                                            className="leading-relaxed break-words whitespace-pre-line"
                                        >
                                            {review.quote}
                                        </blockquote>
                                        <p className="text-muted-foreground">
                                            {review.name}
                                            {review.role && `, ${review.role}`}
                                            {'. Project: '}
                                            <Link
                                                href={ProjectController.show(
                                                    review.project.id,
                                                )}
                                                className="underline underline-offset-4"
                                            >
                                                {review.project.title}
                                            </Link>
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <Form
                                            {...ReviewController.update.form(
                                                review.id,
                                            )}
                                            options={{ preserveScroll: true }}
                                        >
                                            {({ processing }) => (
                                                <>
                                                    <input
                                                        type="hidden"
                                                        name="approved"
                                                        value={
                                                            review.approved
                                                                ? '0'
                                                                : '1'
                                                        }
                                                    />
                                                    <Button
                                                        type="submit"
                                                        size="sm"
                                                        variant={
                                                            review.approved
                                                                ? 'outline'
                                                                : 'default'
                                                        }
                                                        disabled={processing}
                                                    >
                                                        {review.approved ? (
                                                            <EyeOff />
                                                        ) : (
                                                            <Eye />
                                                        )}
                                                        {review.approved
                                                            ? 'Sembunyikan'
                                                            : 'Tampilkan'}
                                                    </Button>
                                                </>
                                            )}
                                        </Form>
                                        <ConfirmDeleteDialog
                                            form={ReviewController.destroy.form(
                                                review.id,
                                            )}
                                            title={`Hapus ulasan ${review.name}?`}
                                            description="Ulasan akan dihapus permanen. Klien bisa menulis ulasan baru."
                                            triggerLabel={`Hapus ulasan ${review.name}`}
                                            iconOnly
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <Pagination page={reviews} />
                    </>
                )}
            </AdminPage>
        </>
    );
}

ReviewsIndex.layout = {
    breadcrumbs: [{ title: 'Ulasan', href: ReviewController.index() }],
};
