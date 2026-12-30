import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_TYPE,
  OG_IMAGE_WIDTH,
  SEO_LOCALES,
  SUPPORTED_SEO_LANGS,
  SeoLang,
  buildAbsoluteUrl,
  getLangPath,
  normalizeSeoLang,
  serializeJsonLd,
} from './seoData';

const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertLink = (rel: string, href: string, hreflang?: string) => {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

export const applyClientSeo = (rawLang: string, options?: { syncUrl?: boolean }) => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const lang: SeoLang = normalizeSeoLang(rawLang);
  const data = SEO_LOCALES[lang];
  const baseUrl = window.location.origin;
  const canonicalUrl = buildAbsoluteUrl(baseUrl, getLangPath(lang));
  const imageUrl = buildAbsoluteUrl(baseUrl, OG_IMAGE_PATH);

  // Sync HTML language & text direction
  document.documentElement.lang = data.htmlLang;
  document.documentElement.dir = data.dir;

  // Title & core meta
  document.title = data.title;
  upsertMeta('name', 'description', data.description);
  upsertMeta('name', 'keywords', data.keywords);
  upsertMeta('name', 'application-name', data.siteName);
  upsertMeta('name', 'apple-mobile-web-app-title', data.siteName);

  // Canonical & bidirectional hreflang alternates
  upsertLink('canonical', canonicalUrl);
  SUPPORTED_SEO_LANGS.forEach((code) => {
    const loc = SEO_LOCALES[code];
    upsertLink('alternate', buildAbsoluteUrl(baseUrl, getLangPath(code)), loc.hreflang);
  });
  upsertLink('alternate', buildAbsoluteUrl(baseUrl, '/'), 'x-default');

  // OpenGraph
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', data.siteName);
  upsertMeta('property', 'og:title', data.title);
  upsertMeta('property', 'og:description', data.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:locale', data.ogLocale);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('property', 'og:image:secure_url', imageUrl);
  upsertMeta('property', 'og:image:type', OG_IMAGE_TYPE);
  upsertMeta('property', 'og:image:width', String(OG_IMAGE_WIDTH));
  upsertMeta('property', 'og:image:height', String(OG_IMAGE_HEIGHT));
  upsertMeta('property', 'og:image:alt', data.imageAlt);

  // Replace og:locale:alternate tags cleanly
  document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach((node) => node.remove());
  SUPPORTED_SEO_LANGS.filter((code) => code !== lang).forEach((code) => {
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:locale:alternate');
    meta.setAttribute('content', SEO_LOCALES[code].ogLocale);
    document.head.appendChild(meta);
  });

  // Twitter / X Card
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', data.title);
  upsertMeta('name', 'twitter:description', data.description);
  upsertMeta('name', 'twitter:image', imageUrl);
  upsertMeta('name', 'twitter:image:alt', data.imageAlt);

  // Schema.org JSON-LD
  let jsonLdScript = document.getElementById('seo-jsonld') as HTMLScriptElement | null;
  if (!jsonLdScript) {
    jsonLdScript = document.createElement('script');
    jsonLdScript.id = 'seo-jsonld';
    jsonLdScript.type = 'application/ld+json';
    document.head.appendChild(jsonLdScript);
  }
  jsonLdScript.textContent = serializeJsonLd(lang, baseUrl).replace(/\\u003c/g, '<');

  // Optionally synchronize the URL path (/ for English, /fr/, /es/, /ja/, /zh/, /hi/, /ar/)
  if (options?.syncUrl) {
    try {
      const targetPath = getLangPath(lang);
      const currentPath = window.location.pathname;
      const isRootOrLangPath =
        currentPath === '/' || /^\/(en|fr|es|ja|zh|hi|ar)\/?$/i.test(currentPath);

      if (isRootOrLangPath) {
        const params = new URLSearchParams(window.location.search);
        params.delete('lang');
        const nextSearch = params.toString();
        const nextUrl = `${targetPath}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
        const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        if (nextUrl !== currentUrl) {
          window.history.replaceState({}, '', nextUrl);
        }
      }
    } catch {
      // Ignore history API restrictions
    }
  }
};
