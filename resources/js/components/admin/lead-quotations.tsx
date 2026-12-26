import { Form, Link } from '@inertiajs/react';
import { Download, Pencil, Plus, Send } from 'lucide-react';
import { useState } from 'react';
import QuotationController from '@/actions/App/Http/Controllers/Admin/QuotationController';
import QuotationSendController from '@/actions/App/Http/Controllers/Admin/QuotationSendController';
import { ConfirmDeleteDialog } from '@/components/admin/data';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { formatRupiah } from '@/lib/format';
import type { AdminLeadQuotation } from '@/types';

type Props = {
    leadId: string;
    email: string | null;
    quotations: AdminLeadQuotation[];
};

export function LeadQuotations({ leadId, email, quotations }: Props) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div className="space-y-1.5">
                    <CardTitle>Penawaran</CardTitle>
                    <CardDescription>
                        {email
                            ? 'Unduh sebagai PDF atau kirim ke email klien.'
                            : 'Isi email prospek ini agar penawaran bisa dikirim dari sini.'}
                    </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                    <Link href={QuotationController.create(leadId)}>
                        <Plus />
                        Buat penawaran
                    </Link>
                </Button>
            </CardHeader>
            {quotations.length > 0 && (
                <CardContent>
                    <ul className="divide-y">
                        {quotations.map((quotation) => (
                            <li
                                key={quotation.id}
                                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0 flex-1 text-sm">
                                    <p className="font-medium tabular-nums">
                                        {formatRupiah(quotation.total)}
                                    </p>
                                    <p className="text-muted-foreground text-xs">
                                        {quotation.number}, berlaku sampai{' '}
                                        {quotation.valid_until}
                                    </p>
                                    <p className="text-muted-foreground text-xs">
                                        {quotation.sent_at
                                            ? `Dikirim ${quotation.sent_at}`
                                            : 'Belum dikirim lewat email'}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <a
                                            href={QuotationController.download.url(
                                                quotation.id,
                                            )}
                                        >
                                            <Download />
                                            PDF
                                        </a>
                                    </Button>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link
                                            href={QuotationController.edit(
                                                quotation.id,
                                            )}
                                        >
                                            <Pencil />
                                            Edit
                                        </Link>
                                    </Button>
                                    {email && (
                                        <SendDialog
                                            quotation={quotation}
                                            email={email}
                                        />
                                    )}
                                    {!quotation.sent_at && (
                                        <ConfirmDeleteDialog
                                            form={QuotationController.destroy.form(
                                                quotation.id,
                                            )}
                                            title={`Hapus penawaran ${quotation.number}?`}
                                            description="Penawaran ini akan dihapus permanen."
                                            triggerLabel={`Hapus ${quotation.number}`}
                                            iconOnly
                                        />
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            )}
        </Card>
    );
}

function SendDialog({
    quotation,
    email,
}: {
    quotation: AdminLeadQuotation;
    email: string;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Send />
                    {quotation.sent_at ? 'Kirim ulang' : 'Kirim email'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>Kirim {quotation.number}?</DialogTitle>
                <DialogDescription>
                    PDF senilai {formatRupiah(quotation.total)} akan dikirim ke{' '}
                    {email}. Email yang sudah terkirim tidak bisa ditarik.
                </DialogDescription>
                <Form
                    {...QuotationSendController.form(quotation.id)}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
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
                                Kirim ke klien
                            </Button>
                        </DialogFooter>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
