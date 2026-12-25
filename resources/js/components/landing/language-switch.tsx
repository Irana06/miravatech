import { usePage } from '@inertiajs/react';
import { useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';

const names = { id: 'Bahasa Indonesia', en: 'English' };

/**
 * Links to this page in the other language. Plain links, because the page
 * language on <html> only changes with a full load.
 */
export function LanguageSwitch({ className }: { className?: string }) {
    const { languages } = usePage().props;
    const locale = useLocale();

    if (!languages) {
        return null;
    }

    return (
        <ul className={cn('flex font-mono text-[12px]', className)}>
            {(['id', 'en'] as const).map((language) => (
                <li key={language}>
                    <a
                        href={languages[language]}
                        hrefLang={language}
                        lang={language}
                        aria-label={names[language]}
                        aria-current={locale === language ? 'true' : undefined}
                        className="text-ink-subtle hover:text-ink aria-[current]:text-ink flex min-h-11 items-center px-2 uppercase transition-colors aria-[current]:underline aria-[current]:underline-offset-4"
                    >
                        {language}
                    </a>
                </li>
            ))}
        </ul>
    );
}
