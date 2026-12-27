import { Head } from '@inertiajs/react';
import { MessageCircle, SearchX } from 'lucide-react';
import {
    buttonOutline,
    Container,
    SectionHeading,
    WhatsappLink,
} from '@/components/landing/primitives';
import { ProjectStatusCard } from '@/components/landing/project-status-card';
import { ReviewForm } from '@/components/landing/review-form';
import { StatusCheckForm } from '@/components/landing/status-check-form';
import { useContent } from '@/lib/content';
import { cn } from '@/lib/utils';
import type { ProjectStatus } from '@/types';

type Props = {
    code: string | null;
    project: ProjectStatus | null;
};

export default function ProjectStatusPage({ code, project }: Props) {
    const t = useContent('statusPage');
    const [beforeCode, afterCode] = t.notFound.split('{kode}');

    return (
        <>
            <Head title={project ? `Status ${project.code}` : t.pageTitle}>
                <meta head-key="robots" name="robots" content="noindex" />
            </Head>

            <section className="py-12 sm:py-20">
                <Container className="flex max-w-[760px] flex-col gap-8 sm:gap-10">
                    <SectionHeading
                        index={1}
                        label={t.label}
                        ja="進捗"
                        title={t.title}
                        description={
                            <>
                                {t.intro}{' '}
                                <span className="font-mono whitespace-nowrap">
                                    MRV-XXXX-XXXX
                                </span>
                                .
                            </>
                        }
                    />

                    <StatusCheckForm defaultCode={code} tone="light" />

                    {project && (
                        <ProjectStatusCard
                            project={project}
                            className="border-line bg-surface border"
                        />
                    )}

                    {project?.review && (
                        <ReviewForm
                            code={project.code}
                            state={project.review}
                        />
                    )}

                    {code && !project && (
                        <div className="border-line bg-surface flex flex-col items-start gap-4 border p-6 sm:p-8">
                            <SearchX
                                className="text-ai size-8"
                                strokeWidth={1.6}
                            />
                            <div className="flex flex-col gap-2">
                                <h2 className="text-lg font-medium sm:text-xl">
                                    {beforeCode}
                                    <span className="font-mono tracking-[0.04em]">
                                        {code}
                                    </span>
                                    {afterCode}
                                </h2>
                                <p className="text-ink-muted text-[15px] leading-[1.7]">
                                    {t.help}
                                </p>
                            </div>
                            <WhatsappLink
                                message={`${t.message} ${code}.`}
                                className={cn(buttonOutline, 'h-11 text-sm')}
                            >
                                <MessageCircle className="size-[18px]" />
                                {t.ask}
                            </WhatsappLink>
                        </div>
                    )}
                </Container>
            </section>
        </>
    );
}
