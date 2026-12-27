import { Container, SectionHeading } from '@/components/landing/primitives';
import { ProjectStatusCard } from '@/components/landing/project-status-card';
import { StatusCheckForm } from '@/components/landing/status-check-form';
import { useContent, useSections } from '@/lib/content';

const exampleSteps = [
    'pending',
    'design',
    'development',
    'review',
    'completed',
] as const;

export function StatusCheck() {
    const t = useContent('status');
    const { numberOf } = useSections();
    const { statuses } = useContent('statusPage');
    const reached = [t.exampleBrief, t.exampleDesign];

    return (
        <section
            id="status"
            className="bg-paper-deep scroll-mt-16 py-20 sm:scroll-mt-20 sm:py-28 lg:py-40"
        >
            <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
                <div className="flex flex-col gap-10 lg:col-span-6">
                    <SectionHeading
                        index={numberOf('status')}
                        label={t.label}
                        ja="進捗"
                        title={t.title}
                        description={t.intro}
                    />
                    <StatusCheckForm tone="light" />
                </div>

                <ProjectStatusCard
                    project={{
                        code: 'MRV-XXXX-XXXX',
                        title: t.exampleTitle,
                        package: t.examplePackage,
                        status: 'development',
                        status_label: statuses.development,
                        timeline: exampleSteps.map((status, index) => ({
                            status,
                            label: statuses[status],
                            reached_at: reached[index] ?? null,
                        })),
                        latest_note: { comment: t.exampleNote, date: null },
                    }}
                    badge={t.badge}
                    className="border-line bg-surface border lg:col-span-5 lg:col-start-8"
                />
            </Container>
        </section>
    );
}
