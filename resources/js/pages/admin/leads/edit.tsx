import { Head } from '@inertiajs/react';
import LeadController from '@/actions/App/Http/Controllers/Admin/LeadController';
import { AdminPage, PageHeader } from '@/components/admin/layout';
import { LeadForm } from '@/components/admin/lead-form';
import type { LeadFormOptions } from '@/components/admin/lead-form';
import type { AdminLead } from '@/types';

type Props = LeadFormOptions & { lead: AdminLead };

export default function EditLead(props: Props) {
    return (
        <>
            <Head title={`Edit ${props.lead.name}`} />

            <AdminPage>
                <PageHeader title={`Edit ${props.lead.name}`} />
                <LeadForm {...props} />
            </AdminPage>
        </>
    );
}

EditLead.layout = {
    breadcrumbs: [
        { title: 'Prospek', href: LeadController.index() },
        { title: 'Edit', href: LeadController.index() },
    ],
};
