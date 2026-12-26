import { Form, Head, Link } from '@inertiajs/react';
import { Plus, Search, UserRoundSearch } from 'lucide-react';
import LeadController from '@/actions/App/Http/Controllers/Admin/LeadController';
import {
    DataTable,
    LeadStageBadge,
    Pagination,
    Td,
    Th,
} from '@/components/admin/data';
import { NativeSelect } from '@/components/admin/form';
import { AdminPage, EmptyState, PageHeader } from '@/components/admin/layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    AdminLeadListItem,
    LeadStageTotal,
    Option,
    Paginated,
} from '@/types';

type Filters = {
    search: string;
    stage: string | null;
    owner: string;
    due: boolean;
};

type Props = {
    leads: Paginated<AdminLeadListItem>;
    filters: Filters;
    stages: LeadStageTotal[];
    owners: Option[];
};

export default function LeadsIndex({ leads, filters, stages, owners }: Props) {
    const isFiltered =
        filters.search !== '' ||
        filters.stage !== null ||
        filters.owner !== '' ||
        filters.due;

    const stageLink = (stage: string | null) =>
        LeadController.index({
            query: {
                search: filters.search || undefined,
                owner: filters.owner || undefined,
                due: filters.due ? 1 : undefined,
                stage: stage ?? undefined,
            },
        });

    return (
        <>
            <Head title="Prospek" />

            <AdminPage>
                <PageHeader
                    title="Prospek"
                    description="Calon klien dari formulir website, WhatsApp, dan lainnya. Terhapus otomatis 12 bulan setelah aktivitas terakhir, kecuali sudah jadi project."
                    actions={
                        <Button asChild>
                            <Link href={LeadController.create()}>
                                <Plus />
                                Tambah prospek
                            </Link>
                        </Button>
                    }
                />

                <nav aria-label="Tahap prospek">
                    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
                        {stages.map((stage) => {
                            const active = filters.stage === stage.value;

                            return (
                                <li key={stage.value}>
                                    <Link
                                        href={stageLink(
                                            active ? null : stage.value,
                                        )}
                                        preserveScroll
                                        aria-current={
                                            active ? 'true' : undefined
                                        }
                                        className={cn(
                                            'hover:bg-muted/60 focus-visible:ring-ring/50 block h-full rounded-lg border px-3 py-2.5 transition-colors outline-none focus-visible:ring-[3px]',
                                            active &&
                                                'border-primary bg-secondary',
                                        )}
                                    >
                                        <span className="flex justify-between gap-2 text-sm font-medium">
                                            {stage.label}
                                            <span className="tabular-nums">
                                                {stage.count}
                                            </span>
                                        </span>
                                        <span className="text-muted-foreground text-xs tabular-nums">
                                            {formatRupiah(stage.total)}
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <Form
                    {...LeadController.index.form()}
                    options={{ preserveState: true }}
                    className="flex flex-col gap-3 sm:flex-row"
                >
                    {filters.stage && (
                        <input
                            type="hidden"
                            name="stage"
                            value={filters.stage}
                        />
                    )}
                    <label htmlFor="search" className="sr-only">
                        Cari prospek
                    </label>
                    <div className="relative flex-1">
                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        <Input
                            id="search"
                            name="search"
                            type="search"
                            defaultValue={filters.search}
                            placeholder="Cari nama, email, atau nomor"
                            className="pl-9"
                        />
                    </div>
                    <label htmlFor="owner" className="sr-only">
                        Penanggung jawab
                    </label>
                    <NativeSelect
                        id="owner"
                        name="owner"
                        defaultValue={filters.owner}
                        className="sm:w-48"
                    >
                        <option value="">Semua orang</option>
                        <option value="none">Belum ada penanggung jawab</option>
                        {owners.map((owner) => (
                            <option key={owner.value} value={owner.value}>
                                {owner.label}
                            </option>
                        ))}
                    </NativeSelect>
                    <label htmlFor="due" className="sr-only">
                        Jadwal
                    </label>
                    <NativeSelect
                        id="due"
                        name="due"
                        defaultValue={filters.due ? '1' : ''}
                        className="sm:w-44"
                    >
                        <option value="">Semua jadwal</option>
                        <option value="1">Perlu dihubungi</option>
                    </NativeSelect>
                    <div className="flex gap-2">
                        <Button
                            type="submit"
                            variant="secondary"
                            className="flex-1 sm:flex-none"
                        >
                            Terapkan
                        </Button>
                        {isFiltered && (
                            <Button variant="ghost" asChild>
                                <Link href={LeadController.index()}>Reset</Link>
                            </Button>
                        )}
                    </div>
                </Form>

                {leads.data.length === 0 ? (
                    <EmptyState
                        icon={UserRoundSearch}
                        title={
                            isFiltered
                                ? 'Tidak ada prospek yang cocok'
                                : 'Belum ada prospek'
                        }
                        description={
                            isFiltered
                                ? 'Coba tahap, orang, atau kata kunci lain.'
                                : 'Pesan dari formulir website akan muncul di sini. Prospek dari WhatsApp bisa ditambahkan sendiri.'
                        }
                    />
                ) : (
                    <>
                        <DataTable>
                            <thead>
                                <tr>
                                    <Th>Prospek</Th>
                                    <Th>Follow-up</Th>
                                    <Th>Tahap</Th>
                                    <Th>Layanan</Th>
                                    <Th className="text-right">Nilai</Th>
                                    <Th>Penanggung jawab</Th>
                                    <Th>Sumber</Th>
                                </tr>
                            </thead>
                            <tbody>
                                {leads.data.map((lead) => (
                                    <tr
                                        key={lead.id}
                                        className="hover:bg-muted/40 transition-colors"
                                    >
                                        <Td>
                                            <Link
                                                href={LeadController.show(
                                                    lead.id,
                                                )}
                                                className="group block"
                                            >
                                                <span className="font-medium group-hover:underline">
                                                    {lead.name}
                                                </span>
                                                <span className="text-muted-foreground block text-xs">
                                                    {lead.contact}
                                                </span>
                                                {lead.email_failed && (
                                                    <span className="text-destructive block text-xs">
                                                        Email ke tim gagal
                                                        terkirim
                                                    </span>
                                                )}
                                            </Link>
                                        </Td>
                                        <Td className="whitespace-nowrap">
                                            <span
                                                className={cn(
                                                    lead.is_due &&
                                                        'text-destructive font-medium',
                                                )}
                                            >
                                                {lead.follow_up ?? '—'}
                                            </span>
                                            {lead.is_due && (
                                                <span className="text-destructive block text-xs">
                                                    Perlu dihubungi
                                                </span>
                                            )}
                                        </Td>
                                        <Td>
                                            <LeadStageBadge
                                                status={lead.stage}
                                                label={lead.stage_label}
                                            />
                                        </Td>
                                        <Td className="text-muted-foreground">
                                            {lead.service}
                                        </Td>
                                        <Td className="text-right whitespace-nowrap tabular-nums">
                                            {lead.value === null
                                                ? '—'
                                                : formatRupiah(lead.value)}
                                        </Td>
                                        <Td className="text-muted-foreground">
                                            {lead.owner ?? '—'}
                                        </Td>
                                        <Td className="text-muted-foreground whitespace-nowrap">
                                            {lead.source}
                                        </Td>
                                    </tr>
                                ))}
                            </tbody>
                        </DataTable>
                        <Pagination page={leads} />
                    </>
                )}
            </AdminPage>
        </>
    );
}

LeadsIndex.layout = {
    breadcrumbs: [{ title: 'Prospek', href: LeadController.index() }],
};
