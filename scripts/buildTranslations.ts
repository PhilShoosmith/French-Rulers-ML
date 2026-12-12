import fs from 'fs';
import path from 'path';
import translate from 'google-translate-api-x';
import { presidentCareers } from '../services/careerData';
import { MONARCH_TENURE_HIGHLIGHTS, UK_MONARCHS, UK_PRIME_MINISTERS, US_PRESIDENTS } from '../services/tenureData';
import { monarchGenealogyList } from '../services/genealogyData';

const LANG_MAP = [
  { code: 'fr', target: 'fr' },
  { code: 'es', target: 'es' },
  { code: 'zh', target: 'zh-CN' },
  { code: 'ja', target: 'ja' },
  { code: 'hi', target: 'hi' },
  { code: 'ar', target: 'ar' }
];

async function main() {
  const allTextsSet = new Set<string>();

  // 1. Collect career strings
  for (const career of Object.values(presidentCareers)) {
    if (career.educationSummary?.trim()) allTextsSet.add(career.educationSummary.trim());
    for (const stage of career.stages || []) {
      if (stage.role?.trim()) allTextsSet.add(stage.role.trim());
      if (stage.organization?.trim()) allTextsSet.add(stage.organization.trim());
      if (stage.description?.trim()) allTextsSet.add(stage.description.trim());
    }
  }

  // 2. Collect tenure strings
  for (const h of Object.values(MONARCH_TENURE_HIGHLIGHTS)) {
    for (const item of h.highlights || []) {
      if (item?.trim()) allTextsSet.add(item.trim());
    }
  }
  for (const m of UK_MONARCHS) {
    if (m.name?.trim()) allTextsSet.add(m.name.trim());
  }
  for (const p of UK_PRIME_MINISTERS) {
    if (p.name?.trim()) allTextsSet.add(p.name.trim());
  }
  for (const u of US_PRESIDENTS) {
    if (u.name?.trim()) allTextsSet.add(u.name.trim());
  }

  // 3. Collect genealogy strings
  for (const g of monarchGenealogyList) {
    if (g.parents?.father?.name?.trim()) allTextsSet.add(g.parents.father.name.trim());
    if (g.parents?.father?.title?.trim()) allTextsSet.add(g.parents.father.title.trim());
    if (g.parents?.mother?.name?.trim()) allTextsSet.add(g.parents.mother.name.trim());
    if (g.parents?.mother?.title?.trim()) allTextsSet.add(g.parents.mother.title.trim());
    if (g.bioSummary?.trim()) allTextsSet.add(g.bioSummary.trim());

    for (const u of g.unions || []) {
      if (u.spouse.name?.trim()) allTextsSet.add(u.spouse.name.trim());
      if (u.spouse.origin?.trim()) allTextsSet.add(u.spouse.origin.trim());
      if (u.spouse.notes?.trim()) allTextsSet.add(u.spouse.notes.trim());
      for (const c of u.children || []) {
        if (c.name?.trim()) allTextsSet.add(c.name.trim());
        if (c.title?.trim()) allTextsSet.add(c.title.trim());
        if (c.notes?.trim()) allTextsSet.add(c.notes.trim());
      }
    }

    for (const c of g.otherChildren || []) {
      if (c.name?.trim()) allTextsSet.add(c.name.trim());
      if (c.title?.trim()) allTextsSet.add(c.title.trim());
      if (c.notes?.trim()) allTextsSet.add(c.notes.trim());
    }
  }

  const allTexts = Array.from(allTextsSet).filter(Boolean);
  console.log(`Collected ${allTexts.length} unique strings to translate.`);

  // Load existing translations if file exists
  const outPath = path.resolve(process.cwd(), 'services/translations.json');
  let translations: Record<string, Record<string, string>> = {};
  if (fs.existsSync(outPath)) {
    try {
      translations = JSON.parse(fs.readFileSync(outPath, 'utf-8'));
      console.log(`Loaded existing translations with ${Object.keys(translations).length} entries.`);
    } catch (e) {
      translations = {};
    }
  }

  // Also pre-seed French translations if present in sources
  for (const career of Object.values(presidentCareers)) {
    if (career.educationSummary && career.educationSummaryFr) {
      translations[career.educationSummary.trim()] = translations[career.educationSummary.trim()] || {};
      translations[career.educationSummary.trim()]['fr'] = career.educationSummaryFr.trim();
    }
    for (const stage of career.stages || []) {
      if (stage.role && stage.roleFr) {
        translations[stage.role.trim()] = translations[stage.role.trim()] || {};
        translations[stage.role.trim()]['fr'] = stage.roleFr.trim();
      }
      if (stage.organization && stage.organizationFr) {
        translations[stage.organization.trim()] = translations[stage.organization.trim()] || {};
        translations[stage.organization.trim()]['fr'] = stage.organizationFr.trim();
      }
      if (stage.description && stage.descriptionFr) {
        translations[stage.description.trim()] = translations[stage.description.trim()] || {};
        translations[stage.description.trim()]['fr'] = stage.descriptionFr.trim();
      }
    }
  }
  for (const h of Object.values(MONARCH_TENURE_HIGHLIGHTS)) {
    if (h.highlights && h.highlightsFr) {
      for (let i = 0; i < h.highlights.length; i++) {
        const en = h.highlights[i]?.trim();
        const fr = h.highlightsFr[i]?.trim();
        if (en && fr) {
          translations[en] = translations[en] || {};
          translations[en]['fr'] = fr;
        }
      }
    }
  }
  for (const m of UK_MONARCHS) {
    if (m.name && m.nameFr) {
      translations[m.name.trim()] = translations[m.name.trim()] || {};
      translations[m.name.trim()]['fr'] = m.nameFr.trim();
    }
  }
  for (const p of UK_PRIME_MINISTERS) {
    if (p.name && p.nameFr) {
      translations[p.name.trim()] = translations[p.name.trim()] || {};
      translations[p.name.trim()]['fr'] = p.nameFr.trim();
    }
  }
  for (const u of US_PRESIDENTS) {
    if (u.name && u.nameFr) {
      translations[u.name.trim()] = translations[u.name.trim()] || {};
      translations[u.name.trim()]['fr'] = u.nameFr.trim();
    }
  }
  for (const g of monarchGenealogyList) {
    for (const u of g.unions || []) {
      if (u.spouse.name && u.spouse.nameFr) {
        translations[u.spouse.name.trim()] = translations[u.spouse.name.trim()] || {};
        translations[u.spouse.name.trim()]['fr'] = u.spouse.nameFr.trim();
      }
      for (const c of u.children || []) {
        if (c.name && c.nameFr) {
          translations[c.name.trim()] = translations[c.name.trim()] || {};
          translations[c.name.trim()]['fr'] = c.nameFr.trim();
        }
      }
    }
    for (const c of g.otherChildren || []) {
      if (c.name && c.nameFr) {
        translations[c.name.trim()] = translations[c.name.trim()] || {};
        translations[c.name.trim()]['fr'] = c.nameFr.trim();
      }
    }
  }

  // Batch translate
  const CHUNK_SIZE = 40;
  for (let i = 0; i < allTexts.length; i += CHUNK_SIZE) {
    const chunk = allTexts.slice(i, i + CHUNK_SIZE);
    console.log(`Processing chunk ${Math.floor(i / CHUNK_SIZE) + 1}/${Math.ceil(allTexts.length / CHUNK_SIZE)} (items ${i + 1}-${i + chunk.length})...`);

    for (const lang of LANG_MAP) {
      // Find items that need translation for this language
      const neededItems = chunk.filter(t => !translations[t]?.[lang.code]);
      if (neededItems.length === 0) continue;

      try {
        const res = await translate(neededItems, { to: lang.target as any, rejectOnPartialFail: false });
        const results = Array.isArray(res) ? res : [res];
        for (let j = 0; j < neededItems.length; j++) {
          const original = neededItems[j];
          const translated = results[j]?.text || original;
          translations[original] = translations[original] || {};
          translations[original][lang.code] = translated;
        }
      } catch (err: any) {
        console.warn(`Translation error for ${lang.code}:`, err?.message || err);
      }
      // Small pause between language requests
      await new Promise(r => setTimeout(r, 200));
    }

    // Periodically save progress
    fs.writeFileSync(outPath, JSON.stringify(translations, null, 2));
  }

  console.log(`Done! Saved all translations to ${outPath}`);
}

main().catch(console.error);
