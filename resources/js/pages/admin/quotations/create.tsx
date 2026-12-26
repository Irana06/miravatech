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

export default function CreateQuotation({
    lead,
    quotation,
    defaultTerms,
}: Props) {
    return (
        <>
            <Head title="Buat penawaran" />

            <AdminPage>
                <PageHeader
                    title="Buat penawaran"
                    description={`Untuk ${lead.name}. Nomornya dibuat otomatis setelah disimpan.`}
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

CreateQuotation.layout = {
    breadcrumbs: [
        { title: 'Prospek', href: LeadController.index() },
        { title: 'Buat penawaran', href: LeadController.index() },
    ],
};
