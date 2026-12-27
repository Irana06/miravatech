import { Head, Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import ContentController from '@/actions/App/Http/Controllers/Admin/ContentController';
import PortfolioController from '@/actions/App/Http/Controllers/Admin/PortfolioController';
import { AdminPage, PageHeader } from '@/components/admin/layout';
import { Badge } from '@/components/ui/badge';
import type { ContentListItem } from '@/types';

type Props = { groups: Record<string, ContentListItem[]> };

export default function ContentIndex({ groups }: Props) {
    return (
        <>
            <Head title="Konten" />

            <AdminPage>
                <PageHeader
                    title="Konten"
                    description="Teks dan gambar di situs publik, dalam bahasa Indonesia dan Inggris. Perubahan langsung tampil setelah disimpan."
                />

                <Group title="Portofolio">
                    <Row
                        href={PortfolioController.index()}
                        title="Daftar project"
                        description="Tambah, urutkan, dan ubah project beserta studi kasusnya."
                    />
                </Group>

                {Object.entries(groups).map(([title, sections]) => (
                    <Group key={title} title={title}>
                        {sections.map((section) => (
                            <Row
                                key={section.key}
                                href={ContentController.edit(section.key)}
                                title={section.title}
                                description={section.description}
                                hidden={section.hidden}
                                note={
                                    section.changed &&
                                    `Diubah ${section.changed.at}${section.changed.by ? ` oleh ${section.changed.by}` : ''}`
                                }
                            />
                        ))}
                    </Group>
                ))}
            </AdminPage>
        </>
    );
}

function Group({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="grid gap-3">
            <h2 className="text-sm font-medium">{title}</h2>
            <ul className="bg-card divide-y overflow-hidden rounded-xl border">
                {children}
            </ul>
        </section>
    );
}

function Row({
    href,
    title,
    description,
    hidden = false,
    note,
}: {
    href: ReturnType<typeof ContentController.index>;
    title: string;
    description: string;
    hidden?: boolean;
    note?: string | null;
}) {
    return (
        <li>
            <Link
                href={href}
                className="hover:bg-muted/50 focus-visible:bg-muted flex items-center gap-4 px-4 py-3.5 text-sm transition-colors outline-none"
            >
                <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="flex flex-wrap items-center gap-2 font-medium">
                        {title}
                        {hidden && (
                            <Badge variant="outline">Disembunyikan</Badge>
                        )}
                    </span>
                    <span className="text-muted-foreground">{description}</span>
                    {note && (
                        <span className="text-muted-foreground text-xs">
                            {note}
                        </span>
                    )}
                </span>
                <ChevronRight
                    aria-hidden="true"
                    className="text-muted-foreground size-4 shrink-0"
                />
            </Link>
        </li>
    );
}

ContentIndex.layout = {
    breadcrumbs: [{ title: 'Konten', href: ContentController.index() }],
};
