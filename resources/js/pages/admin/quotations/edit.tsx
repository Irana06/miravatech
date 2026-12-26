import { Head } from '@inertiajs/react';
import LeadController from '@/actions/App/Http/Controllers/Admin/LeadController';
import { AdminPage, PageHeader } from '@/components/admin/layout';
import { QuotationForm } from '@/components/admin/quotation-form';
import type { Locale } from '@/lib/locale';
import type { AdminQuotation, SelectItem } from '@/types';

type Props = {
    lead: SelectItem;
    quotation: AdminQuotation;
    defaultTerms: Record<Locale, string>;
};

export default function EditQuotation({
    lead,
    quotation,
    defaultTerms,
}: Props) {
    return (
        <>
            <Head title={`Edit ${quotation.number}`} />

            <AdminPage>
                <PageHeader
                    title={`Edit ${quotation.number}`}
                    description={
                        quotation.sent
                            ? `Sudah dikirim ke ${lead.name}. Kirim ulang setelah mengubahnya.`
                            : `Untuk ${lead.name}.`
                    }
                />
                <QuotationForm
                    leadId={lead.id}
                    quotation={quotation}
                    defaultTerms={defaultTerms}
                />
            </AdminPage>
        </>
    );
}

EditQuotation.layout = {
    breadcrumbs: [
        { title: 'Prospek', href: LeadController.index() },
        { title: 'Edit penawaran', href: LeadController.index() },
    ],
};
