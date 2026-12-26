import { Head } from '@inertiajs/react';
import LeadController from '@/actions/App/Http/Controllers/Admin/LeadController';
import { AdminPage, PageHeader } from '@/components/admin/layout';
import { LeadForm } from '@/components/admin/lead-form';
import type { LeadFormOptions } from '@/components/admin/lead-form';

type Props = LeadFormOptions & { today: string };

export default function CreateLead(props: Props) {
    return (
        <>
            <Head title="Tambah prospek" />

            <AdminPage>
                <PageHeader
                    title="Tambah prospek"
                    description="Untuk calon klien dari WhatsApp, Instagram, atau rekomendasi. Pesan dari formulir website masuk otomatis."
                />
                <LeadForm {...props} />
            </AdminPage>
        </>
    );
}

CreateLead.layout = {
    breadcrumbs: [
        { title: 'Prospek', href: LeadController.index() },
        { title: 'Tambah', href: LeadController.create() },
    ],
};
