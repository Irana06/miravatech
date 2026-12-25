import { Check } from 'lucide-react';
import { useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';
import type { ProjectStatus } from '@/types';

const copy = {
    id: {
        cancelled:
            'Project ini dibatalkan. Hubungi kami lewat WhatsApp jika ada pertanyaan.',
        current: 'Sedang dikerjakan',
        note: 'Catatan terbaru',
    },
    en: {
        cancelled:
            'This project was cancelled. Contact us on WhatsApp if you have questions.',
        current: 'In progress',
        note: 'Latest note',
    },
};

type StepState = 'done' | 'current' | 'upcoming';

function stepStates(project: ProjectStatus): StepState[] {
    const { timeline, status } = project;

    if (status === 'completed') {
        return timeline.map(() => 'done');
    }

    if (status === 'cancelled') {
        return timeline.map((step) => (step.reached_at ? 'done' : 'upcoming'));
    }

    const currentIndex = timeline.findIndex((step) => step.status === status);

    return timeline.map((_, index) => {
        if (index < currentIndex) {
            return 'done';
        }

        return index === currentIndex ? 'current' : 'upcoming';
    });
}

type Props = {
    project: ProjectStatus;
    /** Small label shown above the code, e.g. "Contoh tampilan". */
    badge?: string;
    className?: string;
};

export function ProjectStatusCard({ project, badge, className }: Props) {
    const t = copy[useLocale()];
    const states = stepStates(project);
    const isOpen =
        project.status !== 'completed' && project.status !== 'cancelled';

    return (
        <article
            className={cn(
                'bg-paper text-ink flex flex-col gap-5 p-5 sm:gap-6 sm:p-8',
                className,
            )}
        >
            <header className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1 sm:gap-1.5">
                    {badge && (
                        <p className="text-ink-subtle text-[11px] font-medium tracking-[0.08em] uppercase">
                            {badge}
                        </p>
                    )}
                    <p className="text-ai font-mono text-xs tracking-[0.06em] sm:text-[13px]">
                        {project.code}
                    </p>
                    <h3 className="text-[19px] font-normal tracking-[-0.01em] sm:text-[22px]">
                        {project.title}
                    </h3>
                    {project.package && (
                        <p className="text-ink-subtle text-sm">
                            {project.package}
                        </p>
                    )}
                </div>
                <span
                    className={cn(
                        'flex h-7 shrink-0 items-center gap-1.5 px-2.5 text-xs font-medium sm:h-[30px] sm:gap-2 sm:px-3 sm:text-[13px]',
                        project.status === 'completed' && 'bg-ink text-paper',
                        project.status === 'cancelled' &&
                            'bg-paper-deep text-ink-muted',
                        isOpen && 'bg-ai-soft text-ai-deep',
                    )}
                >
                    {isOpen && <span className="bg-ai size-2 rounded-full" />}
                    {project.status_label}
                </span>
            </header>

            {project.status === 'cancelled' && (
                <p className="bg-paper-deep text-ink-muted px-4 py-3 text-sm leading-[1.6]">
                    {t.cancelled}
                </p>
            )}

            <ol className="border-line flex flex-col gap-4 border-t pt-5 text-sm sm:gap-[18px] sm:pt-6 sm:text-[15px]">
                {project.timeline.map((step, index) => {
                    const state = states[index];

                    return (
                        <li
                            key={step.status}
                            className={cn(
                                'flex gap-3 sm:gap-4',
                                state === 'upcoming' && 'text-ink-subtle',
                            )}
                            aria-current={
                                state === 'current' ? 'step' : undefined
                            }
                        >
                            <StepMarker state={state} />
                            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                                <div className="flex justify-between gap-3">
                                    <span
                                        className={cn(
                                            state === 'done' && 'font-medium',
                                            state === 'current' &&
                                                'text-ai font-medium',
                                        )}
                                    >
                                        {step.label}
                                    </span>
                                    <span className="text-ink-subtle shrink-0">
                                        {state === 'current'
                                            ? t.current
                                            : step.reached_at}
                                    </span>
                                </div>
                                {state === 'current' && project.latest_note && (
                                    <Note note={project.latest_note} />
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>

            {!isOpen && project.latest_note && (
                <Note note={project.latest_note} />
            )}
        </article>
    );
}

function StepMarker({ state }: { state: StepState }) {
    if (state === 'done') {
        return (
            <span className="bg-ink text-paper mt-px flex size-[22px] shrink-0 items-center justify-center rounded-full sm:size-6">
                <Check className="size-3 sm:size-3.5" strokeWidth={3} />
            </span>
        );
    }

    if (state === 'current') {
        return (
            <span className="border-ai mt-px flex size-[22px] shrink-0 items-center justify-center rounded-full border-2 sm:size-6">
                <span className="bg-ai size-2.5 rounded-full" />
            </span>
        );
    }

    return (
        <span className="border-line-strong mt-px size-[22px] shrink-0 rounded-full border-2 sm:size-6" />
    );
}

function Note({ note }: { note: NonNullable<ProjectStatus['latest_note']> }) {
    return (
        <p className="bg-paper-deep text-ink-muted px-3.5 py-3 text-[13px] leading-[1.6] sm:text-sm">
            <span className="text-ink-soft font-medium">
                {copy[useLocale()].note}
            </span>
            {note.date && <span> · {note.date}</span>}
            <br />
            {note.comment}
        </p>
    );
}
