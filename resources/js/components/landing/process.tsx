import { Reveal, Rule } from '@/components/landing/motion';
import { Container, SectionHeading } from '@/components/landing/primitives';
import { useLocale } from '@/lib/locale';

const steps = [
    { kanji: '聞く', romaji: 'KIKU' },
    { kanji: '設計', romaji: 'SEKKEI' },
    { kanji: '作る', romaji: 'TSUKURU' },
    { kanji: '届ける', romaji: 'TODOKERU' },
];

const copy = {
    id: {
        label: 'Proses kerja',
        title: 'Empat langkah, tanpa kejutan di tengah jalan.',
        steps: [
            {
                title: 'Dengar Kebutuhan',
                description:
                    'Ngobrol soal tujuan, target pengguna, fitur, dan budget. Belum yakin butuh apa? Justru di sini kita cari tahu bersama.',
            },
            {
                title: 'Rancang',
                description:
                    'Alur, desain tampilan, estimasi waktu, dan penawaran harga yang jelas sebelum pengerjaan dimulai.',
            },
            {
                title: 'Bangun',
                description:
                    'Pengerjaan bertahap. Progres bisa Anda pantau kapan saja lewat kode project di halaman Cek Status.',
            },
            {
                title: 'Serahkan',
                description:
                    'Deploy ke server, serah terima akses, dan pendampingan agar Anda nyaman memakainya sendiri.',
            },
        ],
    },
    en: {
        label: 'How we work',
        title: 'Four steps, no surprises along the way.',
        steps: [
            {
                title: 'Listen',
                description:
                    'We talk about your goals, users, features and budget. Not sure what you need yet? This is where we work it out together.',
            },
            {
                title: 'Design',
                description:
                    'User flow, visual design, a time estimate and a clear quote before any work starts.',
            },
            {
                title: 'Build',
                description:
                    'We build in stages. Follow the progress at any time with your project code on the Project Status page.',
            },
            {
                title: 'Deliver',
                description:
                    'Deployment, handover of all access, and guidance until you are comfortable using it yourself.',
            },
        ],
    },
};

export function Process() {
    const t = copy[useLocale()];

    return (
        <section
            id="proses"
            className="night-band text-night-text scroll-mt-16 py-20 sm:scroll-mt-20 sm:py-28 lg:py-40"
        >
            <Container className="flex flex-col gap-14 sm:gap-20">
                <SectionHeading
                    index={2}
                    label={t.label}
                    ja="工程"
                    title={t.title}
                    tone="dark"
                />

                <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step, index) => (
                        <li key={step.romaji} className="flex flex-col gap-7">
                            <div className="relative">
                                <Rule
                                    delay={index * 120}
                                    className="bg-night-line"
                                />
                                {/* Without scroll motion only the first step is lit. */}
                                <span
                                    data-progress=""
                                    aria-hidden="true"
                                    className="bg-ai-light absolute inset-0 origin-left"
                                    style={{
                                        transform: `scaleX(${index === 0 ? 1 : 0})`,
                                    }}
                                />
                            </div>
                            <Reveal
                                delay={index * 120}
                                className="flex gap-6 sm:gap-7"
                            >
                                <span
                                    lang="ja"
                                    className="tategaki text-[30px] leading-none tracking-[0.2em] text-white sm:text-[36px]"
                                >
                                    {step.kanji}
                                </span>
                                <div className="flex flex-col gap-3">
                                    <p className="text-night-muted font-mono text-[11px] tracking-[0.14em]">
                                        {String(index + 1).padStart(2, '0')} ·{' '}
                                        {step.romaji}
                                    </p>
                                    <h3 className="text-[20px] font-normal tracking-[-0.01em] sm:text-[22px]">
                                        {t.steps[index].title}
                                    </h3>
                                    <p className="text-night-muted text-[14px] leading-[1.75] sm:text-[15px]">
                                        {t.steps[index].description}
                                    </p>
                                </div>
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </Container>
        </section>
    );
}
