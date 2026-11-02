import fs from 'fs';
import translate from 'google-translate-api-x';

async function batchTranslate(items, targetLang, chunkSize = 25) {
  const result = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    const combined = chunk.join('\n@@@\n');
    let translatedChunk = [];
    try {
      const res = await translate(combined, { to: targetLang });
      translatedChunk = res.text.split(/\s*@@@\s*/).map(s => s.trim());
      if (translatedChunk.length !== chunk.length) {
        console.warn(`[${targetLang}] Length mismatch in chunk ${i}: expected ${chunk.length}, got ${translatedChunk.length}. Falling back individually.`);
        translatedChunk = [];
        for (const item of chunk) {
          try {
            const indRes = await translate(item, { to: targetLang });
            translatedChunk.push(indRes.text.trim());
          } catch {
            translatedChunk.push(item);
          }
          await new Promise(r => setTimeout(r, 100));
        }
      }
    } catch (e) {
      console.warn(`[${targetLang}] Error translating chunk ${i}:`, e.message);
      for (const item of chunk) {
        try {
          const indRes = await translate(item, { to: targetLang });
          translatedChunk.push(indRes.text.trim());
        } catch {
          translatedChunk.push(item);
        }
        await new Promise(r => setTimeout(r, 100));
      }
    }
    result.push(...translatedChunk);
    console.log(`[${targetLang}] Translated ${result.length}/${items.length} items`);
    await new Promise(r => setTimeout(r, 200));
  }
  return result;
}

async function run() {
  console.log("=== 1. EXTRACTING STRINGS FROM TENURE DATA ===");
  const tenureContent = fs.readFileSync('./services/tenureData.ts', 'utf8');

  // Extract UK Monarchs, UK PMs, US Presidents
  const ukMonarchsMatch = tenureContent.match(/export const UK_MONARCHS:.*?=\s*(\[[\s\S]*?\n\];)/);
  const ukPmsMatch = tenureContent.match(/export const UK_PRIME_MINISTERS:.*?=\s*(\[[\s\S]*?\n\];)/);
  const usPresidentsMatch = tenureContent.match(/export const US_PRESIDENTS:.*?=\s*(\[[\s\S]*?\n\];)/);

  const ukMonarchs = eval('(' + ukMonarchsMatch[1].slice(0, -1) + ')');
  const ukPms = eval('(' + ukPmsMatch[1].slice(0, -1) + ')');
  const usPresidents = eval('(' + usPresidentsMatch[1].slice(0, -1) + ')');

  const allWorldLeaders = [...ukMonarchs, ...ukPms, ...usPresidents];
  const uniqueLeaderNames = [...new Set(allWorldLeaders.map(l => l.name))];
  const leaderFrMap = {};
  allWorldLeaders.forEach(l => {
    if (l.nameFr) leaderFrMap[l.name] = l.nameFr;
  });

  console.log(`Found ${uniqueLeaderNames.length} unique world leader names.`);

  // Extract Monarch Highlights
  // Match entries in MONARCH_TENURE_HIGHLIGHTS
  const highlightsRegex = /(\d+):\s*\{[\s\S]*?highlights:\s*(\[[\s\S]*?\])(?:,\s*highlightsFr:\s*(\[[\s\S]*?\]))?[\s\S]*?\}/g;
  const monarchHighlights = {};
  const allHighlightSentences = [];
  const sentenceIndexMap = []; // { monarchId, index }

  let match;
  while ((match = highlightsRegex.exec(tenureContent)) !== null) {
    const id = Number(match[1]);
    try {
      const enList = eval('(' + match[2] + ')');
      const frList = match[3] ? eval('(' + match[3] + ')') : undefined;
      monarchHighlights[id] = { en: enList, fr: frList };
      enList.forEach((s, idx) => {
        allHighlightSentences.push(s);
        sentenceIndexMap.push({ id, idx });
      });
    } catch (e) {
      console.warn(`Could not parse highlights for monarch ${id}:`, e.message);
    }
  }

  console.log(`Parsed highlights for ${Object.keys(monarchHighlights).length} monarchs (${allHighlightSentences.length} sentences).`);

  console.log("=== 2. EXTRACTING STRINGS FROM GENEALOGY DATA ===");
  const genealogyContent = fs.readFileSync('./services/genealogyData.ts', 'utf8');

  // Extract all text fields: title, origin, notes, spouse names, child names, parent names, marriageYear, bioSummary
  const extractRegexes = [
    /title:\s*'([^']+)'/g,
    /origin:\s*'([^']+)'/g,
    /notes:\s*'([^']+)'/g,
    /bioSummary:\s*'([^']+)'/g,
    /marriageYear:\s*'([^']+)'/g,
    /name:\s*'([^']+)'/g
  ];

  const genealogyStringsSet = new Set();
  for (const reg of extractRegexes) {
    for (const m of genealogyContent.matchAll(reg)) {
      const val = m[1].trim();
      if (val && !val.match(/^\d{4}$/)) { // skip plain 4-digit years
        genealogyStringsSet.add(val);
      }
    }
  }

  // Also include French names from genealogyData if any
  const frGenealogyMap = {};
  for (const m of genealogyContent.matchAll(/name:\s*'([^']+)'[\s\S]*?nameFr:\s*'([^']+)'/g)) {
    frGenealogyMap[m[1]] = m[2];
  }

  const uniqueGenealogyStrings = [...genealogyStringsSet];
  console.log(`Found ${uniqueGenealogyStrings.length} unique genealogy phrases.`);

  // Supported languages to generate:
  // Note: French already has partial data, but we can fill all missing items
  const targetLanguages = [
    { code: 'fr', google: 'fr' },
    { code: 'ja', google: 'ja' },
    { code: 'zh', google: 'zh-CN' },
    { code: 'es', google: 'es' },
    { code: 'hi', google: 'hi' },
    { code: 'ar', google: 'ar' }
  ];

  // 3. TRANSLATE WORLD LEADERS
  const worldLeadersTranslations = {};
  uniqueLeaderNames.forEach(name => {
    worldLeadersTranslations[name] = { en: name };
    if (leaderFrMap[name]) worldLeadersTranslations[name].fr = leaderFrMap[name];
  });

  for (const lang of targetLanguages) {
    console.log(`\n--- Translating World Leaders to ${lang.code} ---`);
    const namesToTranslate = uniqueLeaderNames.filter(name => !worldLeadersTranslations[name][lang.code]);
    if (namesToTranslate.length > 0) {
      const translated = await batchTranslate(namesToTranslate, lang.google, 30);
      namesToTranslate.forEach((name, i) => {
        worldLeadersTranslations[name][lang.code] = translated[i] || name;
      });
    }
  }

  // 4. TRANSLATE TENURE HIGHLIGHTS
  const highlightsTranslations = {}; // monarchId -> { lang: string[] }
  Object.keys(monarchHighlights).forEach(id => {
    highlightsTranslations[id] = {
      en: monarchHighlights[id].en
    };
    if (monarchHighlights[id].fr) {
      highlightsTranslations[id].fr = monarchHighlights[id].fr;
    }
  });

  for (const lang of targetLanguages) {
    console.log(`\n--- Translating Highlights to ${lang.code} ---`);
    // Determine sentences that need translation for this language
    const indicesToTranslate = [];
    const sentencesToTranslate = [];

    sentenceIndexMap.forEach((entry, globalIdx) => {
      const existing = highlightsTranslations[entry.id][lang.code];
      if (!existing || !existing[entry.idx]) {
        indicesToTranslate.push({ ...entry, globalIdx });
        sentencesToTranslate.push(allHighlightSentences[globalIdx]);
      }
    });

    if (sentencesToTranslate.length > 0) {
      console.log(`Translating ${sentencesToTranslate.length} highlight sentences to ${lang.code}...`);
      const translated = await batchTranslate(sentencesToTranslate, lang.google, 20);
      indicesToTranslate.forEach((entry, i) => {
        if (!highlightsTranslations[entry.id][lang.code]) {
          highlightsTranslations[entry.id][lang.code] = [];
        }
        highlightsTranslations[entry.id][lang.code][entry.idx] = translated[i] || sentencesToTranslate[i];
      });
    }
  }

  // 5. TRANSLATE GENEALOGY STRINGS
  const genealogyTranslations = {}; // string -> { lang: translated }
  uniqueGenealogyStrings.forEach(s => {
    genealogyTranslations[s] = { en: s };
    if (frGenealogyMap[s]) genealogyTranslations[s].fr = frGenealogyMap[s];
  });

  for (const lang of targetLanguages) {
    console.log(`\n--- Translating Genealogy Strings to ${lang.code} ---`);
    const stringsToTranslate = uniqueGenealogyStrings.filter(s => !genealogyTranslations[s][lang.code]);
    if (stringsToTranslate.length > 0) {
      console.log(`Translating ${stringsToTranslate.length} genealogy strings to ${lang.code}...`);
      const translated = await batchTranslate(stringsToTranslate, lang.google, 30);
      stringsToTranslate.forEach((s, i) => {
        genealogyTranslations[s][lang.code] = translated[i] || s;
      });
    }
  }

  console.log("\n=== 6. WRITING TRANSLATION DATA FILES ===");

  // Write tenureTranslationsData.ts
  const tenureOut = `// Auto-generated translations for Tenure Highlights & Contemporary World Leaders
export const WORLD_LEADERS_TRANSLATIONS: Record<string, Record<string, string>> = ${JSON.stringify(worldLeadersTranslations, null, 2)};

export const MONARCH_HIGHLIGHTS_TRANSLATIONS: Record<number, Record<string, string[]>> = ${JSON.stringify(highlightsTranslations, null, 2)};
`;
  fs.writeFileSync('./services/tenureTranslationsData.ts', tenureOut, 'utf8');
  console.log('Wrote ./services/tenureTranslationsData.ts');

  // Write genealogyTranslationsData.ts
  const genealogyOut = `// Auto-generated translations for Genealogy Data (Spouses, Parents, Children, Titles, Origins, Notes)
export const GENEALOGY_TEXT_TRANSLATIONS: Record<string, Record<string, string>> = ${JSON.stringify(genealogyTranslations, null, 2)};
`;
  fs.writeFileSync('./services/genealogyTranslationsData.ts', genealogyOut, 'utf8');
  console.log('Wrote ./services/genealogyTranslationsData.ts');

  console.log("Translation build completed successfully!");
}

run().catch(console.error);
