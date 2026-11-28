import type { Metadata } from 'next';
import { ZONES } from '@stw/shared';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { jsonLd, pageMetadata } from '@/lib/site';
import { questVbucks as questlineVbucks } from '@/data/questline';
import { QUESTS } from '@/data/questline-quests';
import { CHALLENGES, SIDE_QUESTS, questVbucks, seriesVbucks } from '@/data/side-quests';
import { VbucksIcon } from '@/components/missions/VbucksIcon';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/pve/faq'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Faq' });
  return pageMetadata('/pve/faq', locale as Locale, {
    title: t('title'),
    description: t('metaDescription'),
  });
}

// One-time sources, counted from the same data as their pages.
const QUESTLINE = ZONES.flatMap((z) => QUESTS[z]).reduce((s, q) => s + questlineVbucks(q), 0);
const SSD = ZONES.flatMap((z) => SIDE_QUESTS[z]).reduce((s, q) => s + questVbucks(q), 0);
const CHALLENGE = CHALLENGES.reduce((s, c) => s + seriesVbucks(c), 0);
const LOK_QUEST = SIDE_QUESTS.lok.find((q) => questVbucks(q) > 0);
const LOK = LOK_QUEST ? questVbucks(LOK_QUEST) : 0;

// Power level of each zone's missions: the tier ladder in packages/shared/src/parse.ts, checked
// on the live missions (2026-11-28).
const ZONE_PL = { stonewood: '1–19', plankerton: '19–46', canny: '46–70', twine: '76–160' };

type Row = { key: string; href: string; amount: string };

const ROWS: Row[] = [
  { key: 'daily', href: '/pve/daily-quests', amount: '100+' },
  { key: 'alerts', href: '/pve?alert=vbucks', amount: '50+' },
  { key: 'questline', href: '/pve/questline', amount: String(QUESTLINE) },
  { key: 'ssd', href: '/pve/side-quests#group-stonewood', amount: String(SSD) },
  { key: 'challenges', href: '/pve/side-quests#challenges', amount: String(CHALLENGE) },
  { key: 'lok', href: `/pve/side-quests#${LOK_QUEST?.id ?? 'group-lok'}`, amount: String(LOK) },
  { key: 'events', href: '', amount: '0' },
];

export default async function FaqPage({ params }: PageProps<'/[locale]/pve/faq'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Faq');
  const nf = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US');

  // Plain questions and answers, also given to search engines as FAQPage structured data.
  const once = t('once', { amount: nf.format(QUESTLINE + SSD + CHALLENGE + LOK) });
  const faq = [
    {
      id: 'how-many',
      q: t('qHowMuch'),
      a: `${t('aHowMuch')}
${once}`,
    },
    { id: 'founders', q: t('qWho'), a: t('aWho') },
    { id: 'rotation', q: t('qRotation'), a: t('aRotation') },
    { id: 'zones', q: t('qZones'), a: t('aZones', ZONE_PL) },
    { id: 'x-ray', q: t('qXray'), a: t('aXray') },
  ];
  const basics = faq.slice(2);

  return (
    <section className="flex max-w-4xl flex-col gap-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />
      <h1 className="font-display text-2xl font-extrabold text-white uppercase">{t('title')}</h1>

      <section id="vbucks" aria-labelledby="vbucks-title" className="flex flex-col gap-10">
        <h2 id="vbucks-title" className="-mb-6 font-display text-lg font-extrabold uppercase">
          {t('vbucks')}
        </h2>
        <article id="how-many" className="flex flex-col gap-2">
          <h3 className="text-base font-semibold">{t('qHowMuch')}</h3>
          {/* One sentence per line: the answers have 
 between sentences. */}
          <p className="text-sm whitespace-pre-line text-white/80">{t('aHowMuch')}</p>
          <div className="fn-table overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-semibold">{t('source')}</th>
                  <th className="px-4 py-2 text-right font-semibold">{t('amount')}</th>
                  <th className="hidden px-4 py-2 font-semibold sm:table-cell">{t('how')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {ROWS.map((r) => (
                  <tr key={r.key}>
                    <td className="px-4 py-2 align-top">
                      {r.href ? (
                        <Link
                          href={r.href}
                          className="font-medium text-accent-ui underline-offset-2 hover:underline"
                        >
                          {t(r.key)}
                        </Link>
                      ) : (
                        <span className="font-medium">{t(r.key)}</span>
                      )}
                      <p className="mt-0.5 text-xs text-muted-foreground sm:hidden">
                        {t(`${r.key}How`)}
                      </p>
                    </td>
                    <td className="px-4 py-2 text-right align-top whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-display font-extrabold tabular-nums">
                        <VbucksIcon className="size-3.5" />
                        {/^\d+$/.test(r.amount) ? nf.format(+r.amount) : r.amount}
                      </span>
                    </td>
                    <td className="hidden px-4 py-2 align-top text-xs text-muted-foreground sm:table-cell">
                      {t(`${r.key}How`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm font-semibold">{once}</p>
        </article>

        <article id="founders" className="flex flex-col gap-2">
          <h3 className="text-base font-semibold">{t('qWho')}</h3>
          <p className="text-sm whitespace-pre-line text-white/80">{t('aWho')}</p>
        </article>
      </section>

      <section id="basics" aria-labelledby="basics-title" className="mt-4 flex flex-col gap-10">
        <h2 id="basics-title" className="-mb-6 font-display text-lg font-extrabold uppercase">
          {t('basics')}
        </h2>
        {basics.map((f) => (
          <article key={f.id} id={f.id} className="flex flex-col gap-2">
            <h3 className="text-base font-semibold">{f.q}</h3>
            <p className="text-sm whitespace-pre-line text-white/80">{f.a}</p>
          </article>
        ))}
      </section>
    </section>
  );
}
