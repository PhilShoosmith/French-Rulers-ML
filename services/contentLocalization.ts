import { Monarch, PresidentCareer, MonarchGenealogy, TenureHighlightsData, CareerStage, SpouseUnion, ChildData, TenureLeader } from '../types';
import { getPresidentCareer } from './careerData';
import { getMonarchGenealogy } from './genealogyData';
import { getTenureData } from './tenureData';
import { MONARCH_HIGHLIGHTS_TRANSLATIONS } from './tenureTranslationsData';
import translationsData from './translations.json';

const translations: Record<string, Record<string, string>> = translationsData as any;

/**
 * Normalizes language codes (e.g. zh-CN -> zh)
 */
export const normalizeLang = (lang?: string): string => {
  if (!lang) return 'en';
  if (lang.startsWith('zh')) return 'zh';
  return lang.toLowerCase();
};

/**
 * Localizes any text string using the translation database
 */
export const localizeText = (text: string | undefined | null, lang?: string): string => {
  if (!text) return '';
  const currentLang = normalizeLang(lang);
  if (currentLang === 'en') return text;

  const trimmed = text.trim();
  const directMatch = translations[trimmed]?.[currentLang];
  if (directMatch) return directMatch;

  // Try substring or case match if needed
  return text;
};

/**
 * Returns localized career data for a president
 */
export const getLocalizedPresidentCareer = (presidentId: number, lang?: string): PresidentCareer => {
  const baseCareer = getPresidentCareer(presidentId);
  const currentLang = normalizeLang(lang);

  if (currentLang === 'en') return baseCareer;

  // For French, if specific French fields are present, prefer them as fallbacks
  const localizedEducation = currentLang === 'fr' && baseCareer.educationSummaryFr
    ? baseCareer.educationSummaryFr
    : (localizeText(baseCareer.educationSummary, currentLang) || baseCareer.educationSummary);

  const localizedStages: CareerStage[] = baseCareer.stages.map(stage => {
    let role = stage.role;
    let organization = stage.organization;
    let description = stage.description;

    if (currentLang === 'fr') {
      role = stage.roleFr || localizeText(stage.role, 'fr') || stage.role;
      organization = stage.organizationFr || localizeText(stage.organization, 'fr') || stage.organization;
      description = stage.descriptionFr || localizeText(stage.description, 'fr') || stage.description;
    } else {
      role = localizeText(stage.role, currentLang) || stage.role;
      if (stage.organization) {
        organization = localizeText(stage.organization, currentLang) || stage.organization;
      }
      if (stage.description) {
        description = localizeText(stage.description, currentLang) || stage.description;
      }
    }

    return {
      ...stage,
      role,
      organization,
      description
    };
  });

  return {
    ...baseCareer,
    educationSummary: localizedEducation,
    stages: localizedStages
  };
};

/**
 * Returns localized tenure highlights data for a ruler
 */
export const getLocalizedTenureData = (monarch: Monarch, lang?: string): TenureHighlightsData => {
  const baseTenure = getTenureData(monarch);
  const currentLang = normalizeLang(lang);

  if (currentLang === 'en') return baseTenure;

  // Localize highlights
  let localizedHighlights: string[] = [];
  const transHighlights = MONARCH_HIGHLIGHTS_TRANSLATIONS[monarch.id]?.[currentLang];
  if (transHighlights && transHighlights.length > 0) {
    localizedHighlights = transHighlights;
  } else if (currentLang === 'fr' && baseTenure.highlightsFr?.length) {
    localizedHighlights = baseTenure.highlightsFr;
  } else {
    localizedHighlights = baseTenure.highlights.map(h => localizeText(h, currentLang) || h);
  }

  // Localize leader entries
  const localizeLeaders = (leaders: TenureLeader[]): TenureLeader[] => {
    return leaders.map(ldr => {
      let localizedName = ldr.name;
      if (currentLang === 'fr' && ldr.nameFr) {
        localizedName = ldr.nameFr;
      } else {
        localizedName = localizeText(ldr.name, currentLang) || (ldr.nameFr && currentLang === 'fr' ? ldr.nameFr : ldr.name);
      }

      return {
        ...ldr,
        name: localizedName,
        years: ldr.years
      };
    });
  };

  return {
    ...baseTenure,
    highlights: localizedHighlights,
    ukMonarchs: localizeLeaders(baseTenure.ukMonarchs),
    ukPrimeMinisters: localizeLeaders(baseTenure.ukPrimeMinisters),
    usPresidents: localizeLeaders(baseTenure.usPresidents)
  };
};

/**
 * Returns localized genealogy data for a monarch
 */
export const getLocalizedGenealogy = (monarchId: number, lang?: string): MonarchGenealogy | undefined => {
  const baseGenealogy = getMonarchGenealogy(monarchId);
  if (!baseGenealogy) return undefined;

  const currentLang = normalizeLang(lang);
  if (currentLang === 'en') return baseGenealogy;

  // Localize parents
  let localizedParents = baseGenealogy.parents;
  if (baseGenealogy.parents) {
    localizedParents = {
      father: baseGenealogy.parents.father ? {
        ...baseGenealogy.parents.father,
        name: localizeText(baseGenealogy.parents.father.name, currentLang) || baseGenealogy.parents.father.name,
        title: localizeText(baseGenealogy.parents.father.title, currentLang) || baseGenealogy.parents.father.title
      } : undefined,
      mother: baseGenealogy.parents.mother ? {
        ...baseGenealogy.parents.mother,
        name: localizeText(baseGenealogy.parents.mother.name, currentLang) || baseGenealogy.parents.mother.name,
        title: localizeText(baseGenealogy.parents.mother.title, currentLang) || baseGenealogy.parents.mother.title
      } : undefined
    };
  }

  // Localize unions (spouses & children)
  const localizedUnions: SpouseUnion[] = (baseGenealogy.unions || []).map(union => {
    const spouse = union.spouse;
    let spouseName = spouse.name;
    if (currentLang === 'fr' && spouse.nameFr) {
      spouseName = spouse.nameFr;
    } else {
      spouseName = localizeText(spouse.name, currentLang) || (currentLang === 'fr' && spouse.nameFr ? spouse.nameFr : spouse.name);
    }

    const localizedSpouse = {
      ...spouse,
      name: spouseName,
      origin: localizeText(spouse.origin, currentLang) || spouse.origin,
      notes: localizeText(spouse.notes, currentLang) || spouse.notes
    };

    const localizedChildren: ChildData[] = (union.children || []).map(child => {
      let childName = child.name;
      if (currentLang === 'fr' && child.nameFr) {
        childName = child.nameFr;
      } else {
        childName = localizeText(child.name, currentLang) || (currentLang === 'fr' && child.nameFr ? child.nameFr : child.name);
      }

      return {
        ...child,
        name: childName,
        title: localizeText(child.title, currentLang) || child.title,
        notes: localizeText(child.notes, currentLang) || child.notes
      };
    });

    return {
      spouse: localizedSpouse,
      children: localizedChildren
    };
  });

  // Localize otherChildren
  const localizedOtherChildren: ChildData[] = (baseGenealogy.otherChildren || []).map(child => {
    let childName = child.name;
    if (currentLang === 'fr' && child.nameFr) {
      childName = child.nameFr;
    } else {
      childName = localizeText(child.name, currentLang) || (currentLang === 'fr' && child.nameFr ? child.nameFr : child.name);
    }

    return {
      ...child,
      name: childName,
      title: localizeText(child.title, currentLang) || child.title,
      notes: localizeText(child.notes, currentLang) || child.notes
    };
  });

  // Localize bioSummary
  const localizedBioSummary = localizeText(baseGenealogy.bioSummary, currentLang) || baseGenealogy.bioSummary;

  return {
    ...baseGenealogy,
    parents: localizedParents,
    unions: localizedUnions,
    otherChildren: localizedOtherChildren,
    bioSummary: localizedBioSummary
  };
};

/**
 * Returns localized monarch name with fallbacks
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
  return localizeText(m.name, currentLang) || m.name;
};

/**
 * Returns localized monarch title with fallbacks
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
  return localizeText(m.title, currentLang) || m.title;
};

/**
 * Returns localized monarch context/biography summary with fallbacks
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
  return localizeText(m.context, currentLang) || m.context;
};

