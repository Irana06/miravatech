import { ArrowUpRight } from 'lucide-react';
import { Reveal, Rule } from '@/components/landing/motion';
import { Container, SectionHeading } from '@/components/landing/primitives';
import { useLocale } from '@/lib/locale';

const copy = {
    id: {
        label: 'Tentang',
        title: 'Kami tim di balik Miravatech.',
        who: 'Tim developer profesional yang membangun website dengan Laravel dan React, aplikasi mobile dengan Flutter, dan mengurus server sampai semuanya benar-benar online.',
        name: 'Nama Miravatech artinya kurang lebih teknologi yang menciptakan inovasi untuk masa depan.',
        infrastructure: 'Infrastruktur',
        meanings: [
            'dari mirai, masa depan',
            'dari innovate, inovasi',
            'teknologi',
        ],
    },
    en: {
        label: 'About',
        title: 'We are the team behind Miravatech.',
        who: 'A professional developer team. We build websites with Laravel and React, mobile apps with Flutter, and run the servers until everything is really online.',
        name: 'The name Miravatech means, roughly, technology that creates innovation for the future.',
        infrastructure: 'Infrastructure',
        meanings: ['from mirai, the future', 'from innovate', 'technology'],
    },
};

const roots = [
    { root: 'Mira', ja: '未来' },
    { root: 'Vate', ja: '革新' },
    { root: 'Tech', ja: '技術' },
];

const team = [
    {
        name: 'Yushika',
        role: 'Founder',
        url: 'https://founder.miravatech.dev',
    },
    {
        name: 'Lumiva',
        role: 'Cofounder',
        url: 'https://cofounder.miravatech.dev',
    },
];

const expertise = (infrastructure: string) => [
    { area: 'Web', tools: 'Laravel · React' },
    { area: 'Mobile', tools: 'Flutter' },
    { area: infrastructure, tools: 'Server · CI/CD' },
];

export function About() {
    const t = copy[useLocale()];

    return (
        <section
            id="tentang"
            className="scroll-mt-16 py-20 sm:scroll-mt-20 sm:py-28 lg:py-40"
        >
            <Container className="grid gap-14 lg:grid-cols-12 lg:gap-10">
                <div className="flex flex-col gap-8 lg:col-span-6">
                    <SectionHeading
                        index={6}
                        label={t.label}
                        ja="紹介"
                        title={t.title}
                    />
                    <Reveal
                        delay={100}
                        className="text-ink-soft flex max-w-[560px] flex-col gap-5 text-[16px] leading-[1.8] sm:pl-[calc(1.5rem+2rem)] sm:text-[17px] lg:pl-[calc(1.5rem+3rem)]"
                    >
                        <p>{t.who}</p>
                        <p>{t.name}</p>
                        <ul className="border-line mt-3 grid gap-x-10 gap-y-5 border-t pt-6 sm:grid-cols-2">
                            {team.map((person) => (
                                <li
                                    key={person.name}
                                    className="flex flex-col gap-1"
                                >
                                    <span className="text-ink-subtle font-mono text-[11px] tracking-[0.1em] uppercase">
                                        {person.role}
                                    </span>
                                    <a
                                        href={person.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link-sweep text-ink inline-flex items-center gap-1.5 self-start text-[22px] leading-[1.3] font-light tracking-[-0.02em]"
                                    >
                                        {person.name}
                                        <ArrowUpRight
                                            aria-hidden="true"
                                            className="size-4"
                                            strokeWidth={1.5}
                                        />
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <dl className="border-line flex flex-wrap gap-x-10 gap-y-4 border-t pt-6">
                            {expertise(t.infrastructure).map((item) => (
                                <div
                                    key={item.area}
                                    className="flex flex-col gap-1"
                                >
                                    <dt className="text-ink-subtle font-mono text-[11px] tracking-[0.1em] uppercase">
                                        {item.area}
                                    </dt>
                                    <dd className="text-[15px]">
                                        {item.tools}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </Reveal>
                </div>

                {/* The name, root by root. */}
                <ul className="border-ink flex flex-col self-end border-t lg:col-span-5 lg:col-start-8">
                    {roots.map((item, index) => (
                        <li key={item.root}>
                            <Reveal
                                delay={index * 120}
                                className="flex items-end justify-between gap-6 py-7 sm:py-9"
                            >
                                <div className="flex flex-col gap-2">
                                    <p className="text-[44px] leading-none font-light tracking-[-0.04em] sm:text-[60px]">
                                        {item.root}
                                    </p>
                                    <p className="text-ink-subtle text-[14px]">
                                        {t.meanings[index]}
                                    </p>
                                </div>
                                <p
                                    lang="ja"
                                    className="font-mincho text-ink-soft text-[28px] leading-none tracking-[0.15em] sm:text-[36px]"
                                >
                                    {item.ja}
                                </p>
                            </Reveal>
                            <Rule delay={index * 120} />
                        </li>
                    ))}
                </ul>
            </Container>
        </section>
    );
}
