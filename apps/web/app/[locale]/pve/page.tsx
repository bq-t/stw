import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/site';
import { RotationTimer } from '@/components/missions/RotationTimer';
import { TrackerView } from '@/components/missions/TrackerView';

export async function generateMetadata({ params }: PageProps<'/[locale]/pve'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Tracker' });
  return pageMetadata('/pve', locale as Locale, {
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function TrackerPage({ params }: PageProps<'/[locale]/pve'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Tracker');

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-extrabold text-white uppercase">
            {t('title')}
          </h1>
          {/* The missions load in the browser: this line is what the static HTML says about the page. */}
          <p className="text-sm text-muted-foreground">{t('intro')}</p>
        </div>
        <RotationTimer />
      </div>
      <TrackerView />
    </section>
  );
}
