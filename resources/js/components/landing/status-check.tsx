import { Container, SectionHeading } from '@/components/landing/primitives';
import { ProjectStatusCard } from '@/components/landing/project-status-card';
import { StatusCheckForm } from '@/components/landing/status-check-form';
import { useLocale } from '@/lib/locale';
import type { Locale } from '@/lib/locale';
import type { ProjectStatus } from '@/types';

type Copy = {
    label: string;
    title: string;
    intro: string;
    badge: string;
    example: ProjectStatus;
};

const copy: Record<Locale, Copy> = {
    id: {
        label: 'Cek status project',
        title: 'Pantau progres project Anda, kapan saja.',
        intro: 'Setiap order mendapat kode project. Masukkan kodenya untuk melihat tahap pengerjaan terbaru beserta catatan dari developer, tanpa perlu menunggu balasan chat.',
        badge: 'Contoh tampilan',
        example: {
            code: 'MRV-XXXX-XXXX',
            title: 'Website Company Profile',
            package: 'Paket Take · Website',
            status: 'development',
            status_label: 'Development',
            timeline: [
                {
                    status: 'pending',
                    label: 'Brief diterima',
                    reached_at: '2 Sep',
                },
                {
                    status: 'design',
                    label: 'Desain',
                    reached_at: '9 Sep',
                },
                {
                    status: 'development',
                    label: 'Development',
                    reached_at: null,
                },
                {
                    status: 'review',
                    label: 'Review & revisi',
                    reached_at: null,
                },
                {
                    status: 'completed',
                    label: 'Online & serah terima',
                    reached_at: null,
                },
            ],
            latest_note: {
                comment: 'Halaman beranda dan katalog sudah bisa dicoba.',
                date: null,
            },
        },
    },
    en: {
        label: 'Project status',
        title: 'Follow your project at any time.',
        intro: 'Every order gets a project code. Enter it to see the current stage and the latest note from the developers, without waiting for a chat reply.',
        badge: 'Example',
        example: {
            code: 'MRV-XXXX-XXXX',
            title: 'Company Profile Website',
            package: 'Take package · Website',
            status: 'development',
            status_label: 'Development',
            timeline: [
                {
                    status: 'pending',
                    label: 'Brief received',
                    reached_at: '2 Sep',
                },
                {
                    status: 'design',
                    label: 'Design',
                    reached_at: '9 Sep',
                },
                {
                    status: 'development',
                    label: 'Development',
                    reached_at: null,
                },
                {
                    status: 'review',
                    label: 'Review & revisions',
                    reached_at: null,
                },
                {
                    status: 'completed',
                    label: 'Online & handover',
                    reached_at: null,
                },
            ],
            latest_note: {
                comment: 'The home page and catalog are ready to try.',
                date: null,
            },
        },
    },
};

export function StatusCheck() {
    const t = copy[useLocale()];

    return (
        <section
            id="status"
            className="bg-paper-deep scroll-mt-16 py-20 sm:scroll-mt-20 sm:py-28 lg:py-40"
        >
            <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
                <div className="flex flex-col gap-10 lg:col-span-6">
                    <SectionHeading
                        index={4}
                        label={t.label}
                        ja="進捗"
                        title={t.title}
                        description={t.intro}
                    />
                    <StatusCheckForm tone="light" />
                </div>

                <ProjectStatusCard
                    project={t.example}
                    badge={t.badge}
                    className="border-line bg-surface border lg:col-span-5 lg:col-start-8"
                />
            </Container>
        </section>
    );
}
