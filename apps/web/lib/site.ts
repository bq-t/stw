import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';

/** Public site URL without a trailing slash. Override with NEXT_PUBLIC_SITE_URL (e.g. for a preview deploy). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://fishstick.bq-t.pro').replace(
  /\/$/,
  '',
);

export const PAGES = [
  '/pve',
  '/pve/daily-quests',
  '/pve/questline',
  '/pve/side-quests',
  '/pve/shop',
  '/pve/events',
  '/pve/faq',
  '/battle-royale/shop',
  '/battle-royale/tournaments',
  '/battle-royale/events',
  '/privacy',
] as const;

/** Absolute URL of a page in a locale: EN without a prefix, RU under /ru. */
export function pageUrl(path: string, locale: Locale): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`;
  const tail = path === '/' ? '' : path;
  return `${SITE_URL}${prefix}${tail}` || SITE_URL;
}

/** Metadata alternates (canonical + hreflang) for a page. */
export function alternatesFor(path: string, locale: Locale) {
  return {
    canonical: pageUrl(path, locale),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, pageUrl(path, l)])),
      'x-default': pageUrl(path, routing.defaultLocale),
    },
  };
}

export const SITE_NAME = 'Fishstick';

/** Link preview picture (1200×630), made by scripts/og-image.mjs (JPEG: a palette PNG bands the gradient). */
export const OG_IMAGE = { url: '/images/og.jpg', width: 1200, height: 630, alt: SITE_NAME };

const OG_LOCALE: Record<Locale, string> = { en: 'en_US', ru: 'ru_RU' };

/**
 * Metadata of a page: title, description, canonical + hreflang, Open Graph and Twitter card.
 * Next merges metadata shallowly, so `openGraph` from the layout would be replaced by any page
 * that sets its own: every page builds the whole set here instead.
 */
export function pageMetadata(
  path: string,
  locale: Locale,
  { title, description, index = true }: { title?: string; description: string; index?: boolean },
): Metadata {
  const url = pageUrl(path, locale);
  const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: alternatesFor(path, locale),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url,
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [OG_IMAGE.url] },
    ...(index ? {} : { robots: { index: false } }),
  };
}

/** A JSON-LD object as the contents of a <script type="application/ld+json">. */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
