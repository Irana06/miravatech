import { useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import type { SyntheticEvent } from 'react';
import LeadController from '@/actions/App/Http/Controllers/Admin/LeadController';
import QuotationController from '@/actions/App/Http/Controllers/Admin/QuotationController';
import { DetailRow } from '@/components/admin/data';
import {
    formatMoneyInput,
    FormActions,
    FormField,
    MoneyInput,
    NativeSelect,
} from '@/components/admin/form';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatRupiah } from '@/lib/format';
import type { Locale } from '@/lib/locale';
import type { AdminQuotation } from '@/types';

type Props = {
    leadId: string;
    quotation: AdminQuotation;
    defaultTerms: Record<Locale, string>;
};

const digits = (value: string) => Number(value.replace(/\D/g, ''));

/** Zero shows as empty: typing in front of a visible 0 would multiply the amount by ten. */
const moneyValue = (amount: number) =>
    amount === 0 ? '' : formatMoneyInput(String(amount));

export function QuotationForm({ leadId, quotation, defaultTerms }: Props) {
    const nextKey = useRef(quotation.items.length);
    const form = useForm({
        locale: quotation.locale,
        items: quotation.items.map((item, key) => ({ ...item, key })),
        discount: quotation.discount,
        tax_rate: quotation.tax_rate,
        terms: quotation.terms ?? '',
        valid_until: quotation.valid_until,
    });
    const { data, setData, processing } = form;
    const errors: Record<string, string | undefined> = form.errors;

    // A preview only: the server works out the totals that are printed.
    const subtotal = data.items.reduce(
        (sum, item) => sum + item.quantity * item.price,
        0,
    );
    const tax = Math.round(
        ((subtotal - data.discount) * Number(data.tax_rate)) / 100,
    );

    const setItem = (
        index: number,
        change: Partial<(typeof data.items)[number]>,
    ) =>
        setData(
            'items',
            data.items.map((item, i) =>
                i === index ? { ...item, ...change } : item,
            ),
        );

    const changeLocale = (locale: Locale) =>
        setData({
            ...data,
            locale,
            // Terms the user has edited stay as they are.
            terms:
                data.terms === defaultTerms[data.locale]
                    ? defaultTerms[locale]
                    : data.terms,
        });

    const submit = (event: SyntheticEvent) => {
        event.preventDefault();
        form.submit(
            quotation.id
                ? QuotationController.update(quotation.id)
                : QuotationController.store(leadId),
            { preserveScroll: true },
        );
    };

    return (
        <form
            onSubmit={submit}
            className="grid items-start gap-6 lg:grid-cols-3"
        >
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Rincian</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6">
                    {data.items.map((item, index) => (
                        <fieldset
                            key={item.key}
                            className="grid gap-4 border-b pb-6 sm:grid-cols-[1fr_5rem_11rem_auto]"
                        >
                            <legend className="sr-only">
                                Baris {index + 1}
                            </legend>
                            <FormField
                                label="Uraian"
                                htmlFor={`description-${item.key}`}
                                error={errors[`items.${index}.description`]}
                            >
                                <Textarea
                                    id={`description-${item.key}`}
                                    required
                                    rows={2}
                                    maxLength={500}
                                    value={item.description}
                                    onChange={(event) =>
                                        setItem(index, {
                                            description: event.target.value,
                                        })
                                    }
                                />
                            </FormField>
                            <FormField
                                label="Jumlah"
                                htmlFor={`quantity-${item.key}`}
                                error={errors[`items.${index}.quantity`]}
                            >
                                <Input
                                    id={`quantity-${item.key}`}
                                    type="number"
                                    min={1}
                                    max={9999}
                                    required
                                    value={item.quantity || ''}
                                    onChange={(event) =>
                                        setItem(index, {
                                            quantity: Number(
                                                event.target.value,
                                            ),
                                        })
                                    }
                                />
                            </FormField>
                            <FormField
                                label="Harga satuan"
                                htmlFor={`price-${item.key}`}
                                error={errors[`items.${index}.price`]}
                            >
                                <MoneyInput
                                    id={`price-${item.key}`}
                                    value={moneyValue(item.price)}
                                    placeholder="0"
                                    onChange={(event) =>
                                        setItem(index, {
                                            price: digits(event.target.value),
                                        })
                                    }
                                />
                            </FormField>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Hapus baris ${index + 1}`}
                                disabled={data.items.length === 1}
                                className="text-muted-foreground hover:text-destructive sm:mt-[22px]"
                                onClick={() =>
                                    setData(
                                        'items',
                                        data.items.filter(
                                            (_, i) => i !== index,
                                        ),
                                    )
                                }
                            >
                                <Trash2 />
                            </Button>
                        </fieldset>
                    ))}
                    <InputError message={errors.items} />
                    <Button
                        type="button"
                        variant="outline"
                        className="justify-self-start"
                        disabled={data.items.length >= 50}
                        onClick={() =>
                            setData('items', [
                                ...data.items,
                                {
                                    key: nextKey.current++,
                                    description: '',
                                    quantity: 1,
                                    price: 0,
                                },
                            ])
                        }
                    >
                        <Plus />
                        Tambah baris
                    </Button>
                    <FormField
                        label="Syarat pembayaran"
                        htmlFor="terms"
                        optional
                        error={errors.terms}
                    >
                        <Textarea
                            id="terms"
                            rows={4}
                            maxLength={2000}
                            value={data.terms}
                            onChange={(event) =>
                                setData('terms', event.target.value)
                            }
                        />
                    </FormField>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Ringkasan</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-5">
                    <FormField
                        label="Bahasa"
                        htmlFor="locale"
                        error={errors.locale}
                    >
                        <NativeSelect
                            id="locale"
                            value={data.locale}
                            onChange={(event) =>
                                changeLocale(
                                    event.target.value === 'en' ? 'en' : 'id',
                                )
                            }
                        >
                            <option value="id">Indonesia</option>
                            <option value="en">Inggris</option>
                        </NativeSelect>
                    </FormField>
                    <FormField
                        label="Berlaku sampai"
                        htmlFor="valid_until"
                        error={errors.valid_until}
                    >
                        <Input
                            id="valid_until"
                            type="date"
                            required
                            value={data.valid_until}
                            onChange={(event) =>
                                setData('valid_until', event.target.value)
                            }
                        />
                    </FormField>
                    <FormField
                        label="Diskon"
                        htmlFor="discount"
                        optional
                        error={errors.discount}
                    >
                        <MoneyInput
                            id="discount"
                            value={moneyValue(data.discount)}
                            onChange={(event) =>
                                setData('discount', digits(event.target.value))
                            }
                        />
                    </FormField>
                    <FormField
                        label="PPN (%)"
                        htmlFor="tax_rate"
                        optional
                        error={errors.tax_rate}
                        hint="Isi 0 jika tidak memungut PPN."
                    >
                        <Input
                            id="tax_rate"
                            type="number"
                            min={0}
                            max={100}
                            step="0.01"
                            value={data.tax_rate}
                            onChange={(event) =>
                                setData('tax_rate', event.target.value)
                            }
                        />
                    </FormField>
                    <dl className="grid gap-3 border-t pt-5 text-sm tabular-nums">
                        <DetailRow
                            label="Subtotal"
                            value={formatRupiah(subtotal)}
                        />
                        {data.discount > 0 && (
                            <DetailRow
                                label="Diskon"
                                value={`-${formatRupiah(data.discount)}`}
                            />
                        )}
                        {tax > 0 && (
                            <DetailRow label="PPN" value={formatRupiah(tax)} />
                        )}
                        <DetailRow
                            label="Total"
                            value={formatRupiah(subtotal - data.discount + tax)}
                        />
                    </dl>
                </CardContent>
            </Card>

            <div className="lg:col-span-3">
                <FormActions
                    processing={processing}
                    submitLabel={
                        quotation.id ? 'Simpan perubahan' : 'Buat penawaran'
                    }
                    cancelHref={LeadController.show(leadId)}
                />
            </div>
        </form>
    );
}
