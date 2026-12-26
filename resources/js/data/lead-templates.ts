import type { Locale } from '@/lib/locale';

/** WhatsApp messages for leads, in the lead's language. {nama} and {layanan} are filled in. */
export const LEAD_TEMPLATES: { label: string; text: Record<Locale, string> }[] =
    [
        {
            label: 'Balasan pertama',
            text: {
                id: 'Halo {nama}, terima kasih sudah menghubungi Miravatech tentang {layanan}. Boleh ceritakan sedikit kebutuhan dan target waktunya?',
                en: 'Hello {nama}, thank you for contacting Miravatech. Could you tell us a little more about what you need and when you need it?',
            },
        },
        {
            label: 'Follow-up',
            text: {
                id: 'Halo {nama}, kami ingin menindaklanjuti obrolan kita tentang {layanan}. Apakah ada pertanyaan yang bisa kami bantu jawab?',
                en: 'Hello {nama}, we are following up on our conversation. Do you have any questions we can answer?',
            },
        },
        {
            label: 'Penawaran dikirim',
            text: {
                id: 'Halo {nama}, penawaran untuk {layanan} sudah kami kirim. Kabari kami kalau ada yang ingin disesuaikan.',
                en: 'Hello {nama}, we have sent you our quotation. Let us know if you would like anything changed.',
            },
        },
    ];
