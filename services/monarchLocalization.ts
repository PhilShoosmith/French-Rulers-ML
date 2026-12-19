import { Monarch } from '../types';

/**
 * Normalizes language codes (e.g. zh-CN -> zh, fr-FR -> fr)
 */
export const normalizeLang = (lang?: string): string => {
  if (!lang) return 'en';
  const lower = lang.toLowerCase();
  if (lower.startsWith('zh')) return 'zh';
  return lower.split('-')[0];
};

/**
 * Returns localized monarch name directly from Monarch fields without pulling heavy datasets.
 */
export const getMonarchName = (m: Monarch | undefined | null, lang?: string): string => {
  if (!m) return '';
  const currentLang = normalizeLang(lang);
  if (currentLang === 'fr' && m.nameFr) return m.nameFr;
  if (currentLang === 'ja' && m.nameJa) return m.nameJa;
  if (currentLang === 'zh' && m.nameZh) return m.nameZh;
  if (currentLang === 'es' && m.nameEs) return m.nameEs;
  if (currentLang === 'hi' && m.nameHi) return m.nameHi;
  if (currentLang === 'ar' && m.nameAr) return m.nameAr;
  return m.name;
};

/**
 * Returns localized monarch title directly from Monarch fields without pulling heavy datasets.
 */
export const getMonarchTitle = (m: Monarch | undefined | null, lang?: string): string => {
  if (!m) return '';
  const currentLang = normalizeLang(lang);
  if (currentLang === 'fr' && m.titleFr) return m.titleFr;
  if (currentLang === 'ja' && m.titleJa) return m.titleJa;
  if (currentLang === 'zh' && m.titleZh) return m.titleZh;
  if (currentLang === 'es' && m.titleEs) return m.titleEs;
  if (currentLang === 'hi' && m.titleHi) return m.titleHi;
  if (currentLang === 'ar' && m.titleAr) return m.titleAr;
  return m.title;
};

/**
 * Returns localized monarch context/summary directly from Monarch fields without pulling heavy datasets.
 */
export const getMonarchContext = (m: Monarch | undefined | null, lang?: string): string => {
  if (!m) return '';
  const currentLang = normalizeLang(lang);
  if (currentLang === 'fr' && m.contextFr) return m.contextFr;
  if (currentLang === 'ja' && m.contextJa) return m.contextJa;
  if (currentLang === 'zh' && m.contextZh) return m.contextZh;
  if (currentLang === 'es' && m.contextEs) return m.contextEs;
  if (currentLang === 'hi' && m.contextHi) return m.contextHi;
  if (currentLang === 'ar' && m.contextAr) return m.contextAr;
  return m.context;
};
