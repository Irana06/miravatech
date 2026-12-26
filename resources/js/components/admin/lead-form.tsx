import { Form } from '@inertiajs/react';
import LeadController from '@/actions/App/Http/Controllers/Admin/LeadController';
import {
    formatMoneyInput,
    FormActions,
    FormField,
    MoneyInput,
    NativeSelect,
} from '@/components/admin/form';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { AdminLead, Option } from '@/types';

export type LeadFormOptions = {
    serviceOptions: Option[];
    sourceOptions: Option[];
    owners: Option[];
};

type Props = LeadFormOptions & {
    lead?: AdminLead;
    today?: string;
};

export function LeadForm({
    lead,
    today,
    serviceOptions,
    sourceOptions,
    owners,
}: Props) {
    const form = lead
        ? LeadController.update.form(lead.id)
        : LeadController.store.form();

    return (
        <Form
            {...form}
            options={{ preserveScroll: true }}
            className="grid items-start gap-6 lg:grid-cols-3"
        >
            {({ processing, errors }) => (
                <>
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Kontak dan kebutuhan</CardTitle>
                            <CardDescription>
                                Isi email atau nomor WhatsApp, minimal salah
                                satu.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            <FormField
                                label="Nama"
                                htmlFor="name"
                                error={errors.name}
                            >
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    maxLength={100}
                                    autoFocus={!lead}
                                    defaultValue={lead?.name}
                                />
                            </FormField>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <FormField
                                    label="Nomor WhatsApp"
                                    htmlFor="phone"
                                    error={errors.phone}
                                >
                                    <Input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        inputMode="tel"
                                        defaultValue={lead?.phone ?? ''}
                                        placeholder="081234567890"
                                    />
                                </FormField>
                                <FormField
                                    label="Email"
                                    htmlFor="email"
                                    error={errors.email}
                                >
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        defaultValue={lead?.email ?? ''}
                                    />
                                </FormField>
                                <FormField
                                    label="Layanan"
                                    htmlFor="service"
                                    error={errors.service}
                                >
                                    <OptionSelect
                                        id="service"
                                        options={serviceOptions}
                                        defaultValue={lead?.service}
                                    />
                                </FormField>
                                <FormField
                                    label="Bahasa"
                                    htmlFor="locale"
                                    error={errors.locale}
                                    hint="Dipakai untuk pesan WhatsApp siap kirim."
                                >
                                    <OptionSelect
                                        id="locale"
                                        options={[
                                            { value: 'id', label: 'Indonesia' },
                                            { value: 'en', label: 'Inggris' },
                                        ]}
                                        defaultValue={lead?.locale}
                                    />
                                </FormField>
                            </div>
                            <FormField
                                label="Kebutuhan"
                                htmlFor="need"
                                optional
                                error={errors.need}
                            >
                                <Textarea
                                    id="need"
                                    name="need"
                                    rows={6}
                                    maxLength={5000}
                                    defaultValue={lead?.need ?? ''}
                                />
                            </FormField>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Penanganan</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-5">
                            <FormField
                                label="Sumber"
                                htmlFor="source"
                                error={errors.source}
                            >
                                <OptionSelect
                                    id="source"
                                    options={sourceOptions}
                                    defaultValue={lead?.source ?? 'whatsapp'}
                                />
                            </FormField>
                            <FormField
                                label="Penanggung jawab"
                                htmlFor="owner_id"
                                error={errors.owner_id}
                                hint="Pengingat follow-up dikirim ke email orang ini."
                            >
                                <OptionSelect
                                    id="owner_id"
                                    options={[
                                        { value: '', label: 'Belum ada' },
                                        ...owners,
                                    ]}
                                    defaultValue={lead?.owner_id ?? ''}
                                />
                            </FormField>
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
                                    defaultValue={
                                        lead ? (lead.follow_up_on ?? '') : today
                                    }
                                />
                            </FormField>
                            <FormField
                                label="Perkiraan nilai"
                                htmlFor="value"
                                optional
                                error={errors.value}
                            >
                                <MoneyInput
                                    id="value"
                                    name="value"
                                    defaultValue={formatMoneyInput(lead?.value)}
                                    placeholder="3.500.000"
                                />
                            </FormField>
                        </CardContent>
                    </Card>

                    <div className="lg:col-span-3">
                        <FormActions
                            processing={processing}
                            submitLabel={
                                lead ? 'Simpan perubahan' : 'Tambah prospek'
                            }
                            cancelHref={
                                lead
                                    ? LeadController.show(lead.id)
                                    : LeadController.index()
                            }
                        />
                    </div>
                </>
            )}
        </Form>
    );
}

function OptionSelect({
    id,
    options,
    defaultValue,
}: {
    id: string;
    options: Option[];
    defaultValue?: string;
}) {
    return (
        <NativeSelect id={id} name={id} defaultValue={defaultValue}>
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </NativeSelect>
    );
}
