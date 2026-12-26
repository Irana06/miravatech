import { Form, Head, Link } from '@inertiajs/react';
import { FolderKanban, Mail, MessageCircle, Pencil } from 'lucide-react';
import { useState } from 'react';
import LeadActivityController from '@/actions/App/Http/Controllers/Admin/LeadActivityController';
import LeadController from '@/actions/App/Http/Controllers/Admin/LeadController';
import LeadProjectController from '@/actions/App/Http/Controllers/Admin/LeadProjectController';
import ProjectController from '@/actions/App/Http/Controllers/Admin/ProjectController';
import {
    ConfirmDeleteDialog,
    DetailRow,
    LeadStageBadge,
} from '@/components/admin/data';
import { FormField, NativeSelect } from '@/components/admin/form';
import { AdminPage, PageHeader } from '@/components/admin/layout';
import { LeadQuotations } from '@/components/admin/lead-quotations';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { LEAD_TEMPLATES } from '@/data/lead-templates';
import { formatRupiah } from '@/lib/format';
import { fillTemplate, whatsappLink } from '@/lib/whatsapp';
import type { AdminLeadDetail, Option } from '@/types';

type Props = {
    lead: AdminLeadDetail;
    stageOptions: Option[];
    lostReasonOptions: Option[];
};

export default function ShowLead({
    lead,
    stageOptions,
    lostReasonOptions,
}: Props) {
    return (
        <>
            <Head title={lead.name} />

            <AdminPage>
                <PageHeader
                    title={lead.name}
                    description={
                        <div className="flex flex-wrap items-center gap-2">
                            <LeadStageBadge
                                status={lead.stage}
                                label={lead.stage_label}
                            />
                            {lead.lost_reason && (
                                <span>{lead.lost_reason}</span>
                            )}
                            {lead.is_due && (
                                <span className="text-destructive font-medium">
                                    Perlu dihubungi sejak {lead.follow_up}
                                </span>
                            )}
                        </div>
                    }
                    actions={
                        <>
                            <Button variant="outline" asChild>
                                <Link href={LeadController.edit(lead.id)}>
                                    <Pencil />
                                    Edit
                                </Link>
                            </Button>
                            <ConfirmDeleteDialog
                                form={LeadController.destroy.form(lead.id)}
                                title={`Hapus prospek ${lead.name}?`}
                                description="Kontak, catatan, dan penawarannya akan dihapus permanen. Project yang sudah dibuat tidak ikut terhapus."
                            />
                            {lead.project ? (
                                <Button asChild>
                                    <Link
                                        href={ProjectController.show(
                                            lead.project.id,
                                        )}
                                    >
                                        <FolderKanban />
                                        Buka {lead.project.code}
                                    </Link>
                                </Button>
                            ) : (
                                <Form {...LeadProjectController.form(lead.id)}>
                                    {({ processing }) => (
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing ? (
                                                <Spinner />
                                            ) : (
                                                <FolderKanban />
                                            )}
                                            Jadikan project
                                        </Button>
                                    )}
                                </Form>
                            )}
                        </>
                    }
                />

                {lead.email_failed && (
                    <p
                        role="status"
                        className="border-destructive/40 text-destructive rounded-lg border px-4 py-3 text-sm"
                    >
                        Email pemberitahuan untuk pesan ini gagal terkirim.
                        Pesannya tetap tersimpan di sini. Periksa pengaturan
                        email server.
                    </p>
                )}

                <div className="grid items-start gap-6 lg:grid-cols-3">
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Catat perkembangan</CardTitle>
                                <CardDescription>
                                    Hanya terlihat di admin.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {/* A saved change remounts the form with the new values. */}
                                <ActivityForm
                                    key={`${lead.stage}-${lead.follow_up_on}-${lead.activities.length}`}
                                    lead={lead}
                                    stageOptions={stageOptions}
                                    lostReasonOptions={lostReasonOptions}
                                />
                            </CardContent>
                        </Card>

                        <LeadQuotations
                            leadId={lead.id}
                            email={lead.email}
                            quotations={lead.quotations}
                        />

                        <Card>
                            <CardHeader>
                                <CardTitle>Kebutuhan</CardTitle>
                                <CardDescription>
                                    {lead.service}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm leading-relaxed break-words whitespace-pre-line">
                                    {lead.need ?? 'Belum diisi.'}
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Riwayat</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ol className="divide-y">
                                    {lead.activities.map((activity) => (
                                        <li
                                            key={activity.id}
                                            className="grid gap-2 py-4 first:pt-0"
                                        >
                                            <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                                                {activity.stage &&
                                                    activity.stage_label && (
                                                        <LeadStageBadge
                                                            status={
                                                                activity.stage
                                                            }
                                                            label={
                                                                activity.stage_label
                                                            }
                                                        />
                                                    )}
                                                <span>
                                                    {activity.created_at}
                                                    {activity.user &&
                                                        `, ${activity.user}`}
                                                </span>
                                            </div>
                                            {activity.note && (
                                                <p className="text-sm leading-relaxed break-words whitespace-pre-line">
                                                    {activity.note}
                                                </p>
                                            )}
                                        </li>
                                    ))}
                                    <li className="text-muted-foreground pt-4 text-xs first:pt-0">
                                        {lead.created_at}, masuk lewat{' '}
                                        {lead.source}
                                    </li>
                                </ol>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex flex-col gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Hubungi</CardTitle>
                                <CardDescription>
                                    {lead.phone
                                        ? 'Membuka WhatsApp dengan pesan siap kirim. Anda tetap yang menekan kirim.'
                                        : 'Nomor WhatsApp belum diisi.'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-2">
                                {lead.phone &&
                                    LEAD_TEMPLATES.map(({ label, text }) => (
                                        <Button
                                            key={label}
                                            variant="outline"
                                            asChild
                                        >
                                            <a
                                                href={whatsappLink(
                                                    lead.phone,
                                                    fillTemplate(
                                                        text[lead.locale],
                                                        {
                                                            nama: lead.name,
                                                            layanan:
                                                                lead.service,
                                                        },
                                                    ),
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <MessageCircle />
                                                {label}
                                            </a>
                                        </Button>
                                    ))}
                                {lead.email && (
                                    <Button variant="outline" asChild>
                                        <a href={`mailto:${lead.email}`}>
                                            <Mail />
                                            Tulis email
                                        </a>
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Detail</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <dl className="grid gap-3 text-sm">
                                    <DetailRow
                                        label="WhatsApp"
                                        value={lead.phone}
                                    />
                                    <DetailRow
                                        label="Email"
                                        value={lead.email}
                                    />
                                    <DetailRow
                                        label="Perkiraan nilai"
                                        value={
                                            lead.value === null
                                                ? null
                                                : formatRupiah(lead.value)
                                        }
                                    />
                                    <DetailRow
                                        label="Follow-up"
                                        value={lead.follow_up}
                                    />
                                    <DetailRow
                                        label="Penanggung jawab"
                                        value={lead.owner}
                                    />
                                    <DetailRow
                                        label="Sumber"
                                        value={lead.source}
                                    />
                                    <DetailRow
                                        label="Bahasa"
                                        value={
                                            lead.locale === 'en'
                                                ? 'Inggris'
                                                : 'Indonesia'
                                        }
                                    />
                                </dl>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </AdminPage>
        </>
    );
}

function ActivityForm({ lead, stageOptions, lostReasonOptions }: Props) {
    const [stage, setStage] = useState(lead.stage);
    const closed = stage === 'won' || stage === 'lost';

    return (
        <Form
            {...LeadActivityController.form(lead.id)}
            options={{ preserveScroll: true }}
            className="grid gap-5"
        >
            {({ processing, errors }) => (
                <>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            label="Tahap"
                            htmlFor="stage"
                            error={errors.stage}
                        >
                            <NativeSelect
                                id="stage"
                                name="stage"
                                value={stage}
                                onChange={(event) =>
                                    setStage(event.target.value)
                                }
                            >
                                {stageOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </NativeSelect>
                        </FormField>
                        {stage === 'lost' && (
                            <FormField
                                label="Alasan kalah"
                                htmlFor="lost_reason"
                                error={errors.lost_reason}
                            >
                                <NativeSelect
                                    id="lost_reason"
                                    name="lost_reason"
                                    required
                                    defaultValue={
                                        lostReasonOptions.find(
                                            ({ label }) =>
                                                label === lead.lost_reason,
                                        )?.value ?? ''
                                    }
                                >
                                    <option value="" disabled>
                                        Pilih alasan
                                    </option>
                                    {lostReasonOptions.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </NativeSelect>
                            </FormField>
                        )}
                        {!closed && (
                            <FormField
                                label="Follow-up berikutnya"
                                htmlFor="follow_up_on"
                                optional
                                error={errors.follow_up_on}
                            >
                                <Input
                                    id="follow_up_on"
                                    name="follow_up_on"
                                    type="date"
                                    defaultValue={lead.follow_up_on ?? ''}
                                />
                            </FormField>
                        )}
                    </div>
                    <FormField
                        label="Catatan"
                        htmlFor="note"
                        optional
                        error={errors.note}
                    >
                        <Textarea
                            id="note"
                            name="note"
                            rows={3}
                            maxLength={2000}
                        />
                    </FormField>
                    <div className="flex justify-end">
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Simpan perkembangan
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}

ShowLead.layout = {
    breadcrumbs: [
        { title: 'Prospek', href: LeadController.index() },
        { title: 'Detail', href: LeadController.index() },
    ],
};
