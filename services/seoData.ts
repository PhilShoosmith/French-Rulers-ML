export const SUPPORTED_SEO_LANGS = ['en', 'fr', 'es', 'ja', 'zh', 'hi', 'ar'] as const;
export type SeoLang = (typeof SUPPORTED_SEO_LANGS)[number];

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoLocaleData {
  code: SeoLang;
  htmlLang: string;
  hreflang: string;
  dir: 'ltr' | 'rtl';
  ogLocale: string;
  nativeLabel: string;
  siteName: string;
  title: string;
  description: string;
  keywords: string;
  imageAlt: string;
  featureList: string[];
  teaches: string;
  learningResourceType: string;
  faqs: SeoFaqItem[];
  noscriptHeading: string;
  noscriptIntro: string;
  noscriptModesTitle: string;
  noscriptModes: string[];
  noscriptErasTitle: string;
  noscriptEras: string[];
  noscriptLanguagesTitle: string;
  noscriptCta: string;
}

export const OG_IMAGE_PATH = '/images/og-rulers-of-france.jpg';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_TYPE = 'image/jpeg';

export const SEO_LOCALES: Record<SeoLang, SeoLocaleData> = {
  en: {
    code: 'en',
    htmlLang: 'en',
    hreflang: 'en',
    dir: 'ltr',
    ogLocale: 'en_US',
    nativeLabel: 'English',
    siteName: 'Rulers of France Timeline',
    title: 'Rulers of France Timeline – French History Quiz Game',
    description:
      'Test your knowledge of 101 French rulers from Clovis I (420) to today. Play 3 history quiz modes, explore royal family trees, and learn live.',
    keywords:
      'rulers of France, French history quiz, kings of France timeline, presidents of France game, French monarchs, Capetian, Valois, Bourbon, Napoleon, European history education',
    imageAlt:
      'Gilded timeline of French history featuring a medieval crown, laurel wreath, Napoleonic eagle medallion, and tricolor ribbon',
    featureList: [
      '101 French monarchs, emperors, and presidents from 420 to the present',
      '3 interactive quiz modes: Guess the Year, Guess the Successor, and Guess the Ruler',
      'Interactive royal family trees and presidential careers with contemporary world leaders',
      'Filter by 7 historical eras: Merovingian, Carolingian, Capetian, Valois, Bourbon, Empires & Restoration, and Republics',
      'Live multilingual biographies with cited web sources and daily historical facts',
      'Global Hall of Fame leaderboard and local progress tracking across 7 languages',
    ],
    teaches: 'French history, European dynasties, royal succession, and presidential chronology (420–present)',
    learningResourceType: 'Interactive timeline quiz game',
    faqs: [
      {
        question: 'How many French rulers are included in Rulers of France Timeline?',
        answer:
          'The app covers 101 French leaders spanning from 420 to the present day across 7 eras: Merovingian, Carolingian, Capetian, Valois, Bourbon, Empires & Restoration, and Republics.',
      },
      {
        question: 'What game modes can I play?',
        answer:
          'You can play three quiz modes: Guess the Year on an interactive timeline, Guess the Successor in order of rule, and Guess the Ruler from historical clues. You can also browse Rulers Review, royal family trees, and live biographies.',
      },
      {
        question: 'Is the game free and available in multiple languages?',
        answer:
          'Yes. Rulers of France Timeline is completely free to play in 7 languages: English, French, Spanish, Japanese, Chinese, Hindi, and Arabic (with full right-to-left support).',
      },
    ],
    noscriptHeading: 'Rulers of France Timeline',
    noscriptIntro:
      'Test your knowledge of 101 French monarchs, emperors, and presidents spanning 420 to the present day. Explore interactive timelines, royal family trees, contemporary world leaders, and cited biographies.',
    noscriptModesTitle: 'Quiz Modes',
    noscriptModes: [
      'Guess the Year — Place each French leader accurately on the historical timeline.',
      'Guess the Successor — Identify who ruled France immediately after each leader.',
      'Guess the Ruler — Read a historical fact and choose the right monarch or president.',
    ],
    noscriptErasTitle: 'Historical Eras (420 – Present)',
    noscriptEras: [
      'Merovingian',
      'Carolingian',
      'Capetian',
      'Valois',
      'Bourbon',
      'Empires & Restoration',
      'Republics',
    ],
    noscriptLanguagesTitle: 'Available Languages',
    noscriptCta: 'Enable JavaScript in your browser to play the interactive French history quiz.',
  },
  fr: {
    code: 'fr',
    htmlLang: 'fr',
    hreflang: 'fr',
    dir: 'ltr',
    ogLocale: 'fr_FR',
    nativeLabel: 'Français',
    siteName: 'Chronologie des Dirigeants de France',
    title: "Dirigeants de France – Quiz d'Histoire & Chronologie",
    description:
      "Testez vos connaissances sur 101 dirigeants français, de Clovis Ier (420) à aujourd'hui. 3 modes de jeu, arbres généalogiques et biographies sourcées.",
    keywords:
      'dirigeants de France, quiz histoire de France, rois de France chronologie, présidents de France jeu, Capétiens, Valois, Bourbons, Napoléon, généalogie royale, histoire de France',
    imageAlt:
      "Chronologie dorée de l'histoire de France ornée d'une couronne médiévale, d'une couronne de laurier, d'un aigle impérial et d'un ruban tricolore",
    featureList: [
      "101 monarques, empereurs et présidents de France de 420 à aujourd'hui",
      '3 modes de quiz interactifs : Devinez l’année, Devinez le successeur et Devinez le dirigeant',
      'Arbres généalogiques royaux et parcours présidentiels avec dirigeants contemporains',
      'Filtre sur 7 périodes historiques : Mérovingiens, Carolingiens, Capétiens, Valois, Bourbons, Empires et Restauration, Républiques',
      'Biographies multilingues en direct avec sources vérifiées et anecdote historique du jour',
      'Classement mondial Hall of Fame et suivi local de progression en 7 langues',
    ],
    teaches: 'Histoire de France, dynasties royales, successions monarchiques et chronologie présidentielle (420–présent)',
    learningResourceType: 'Jeu-quiz chronologique interactif',
    faqs: [
      {
        question: 'Combien de dirigeants français sont inclus dans le jeu ?',
        answer:
          "L'application regroupe 101 dirigeants français de 420 à aujourd'hui, répartis en 7 grandes époques : Mérovingiens, Carolingiens, Capétiens, Valois, Bourbons, Empires et Restauration, et Républiques.",
      },
      {
        question: 'Quels modes de jeu sont disponibles ?',
        answer:
          'Trois modes sont proposés : Devinez l’année sur la frise chronologique, Devinez le successeur et Devinez le dirigeant à partir d’indices historiques. Vous pouvez aussi consulter les fiches, les arbres généalogiques et les biographies.',
      },
      {
        question: 'Le jeu est-il gratuit et multilingue ?',
        answer:
          'Oui, il est entièrement gratuit et disponible en 7 langues : français, anglais, espagnol, japonais, chinois, hindi et arabe.',
      },
    ],
    noscriptHeading: 'Chronologie des Dirigeants de France',
    noscriptIntro:
      "Testez vos connaissances sur 101 rois, empereurs et présidents de France de 420 à nos jours. Explorez les arbres généalogiques royaux, les dirigeants contemporains et des biographies détaillées.",
    noscriptModesTitle: 'Modes de jeu',
    noscriptModes: [
      'Devinez l’année — Placez chaque dirigeant français sur la frise chronologique.',
      'Devinez le successeur — Identifiez qui a régné ou gouverné immédiatement après.',
      'Devinez le dirigeant — Trouvez le bon souverain ou président à partir d’un fait historique.',
    ],
    noscriptErasTitle: 'Époques historiques (420 – Présent)',
    noscriptEras: [
      'Mérovingiens',
      'Carolingiens',
      'Capétiens',
      'Valois',
      'Bourbons',
      'Empires & Restauration',
      'Républiques',
    ],
    noscriptLanguagesTitle: 'Langues disponibles',
    noscriptCta: "Activez JavaScript dans votre navigateur pour jouer au quiz interactif d'histoire de France.",
  },
  es: {
    code: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    dir: 'ltr',
    ogLocale: 'es_ES',
    nativeLabel: 'Español',
    siteName: 'Línea Temporal de Gobernantes de Francia',
    title: 'Gobernantes de Francia – Quiz de Historia y Línea Temporal',
    description:
      'Pon a prueba tus conocimientos sobre 101 gobernantes franceses, de Clodoveo I (420) a hoy. 3 modos de juego, árboles genealógicos y biografías.',
    keywords:
      'gobernantes de Francia, quiz historia de Francia, reyes de Francia cronología, presidentes de Francia juego, Capetos, Valois, Borbones, Napoleón, historia europea',
    imageAlt:
      'Línea temporal dorada de la historia de Francia con una corona medieval, corona de laurel, águila napoleónica y cinta tricolor',
    featureList: [
      '101 monarcas, emperadores y presidentes franceses desde el año 420 hasta la actualidad',
      '3 modos de juego: Adivina el año, Adivina el sucesor y Adivina el gobernante',
      'Árboles genealógicos reales y trayectorias presidenciales con líderes mundiales contemporáneos',
      'Filtro por 7 épocas: Merovingios, Carolingios, Capetos, Valois, Borbones, Imperios y Restauración, y Repúblicas',
      'Biografías multilingües con fuentes citadas y dato histórico diario',
      'Salón de la Fama global y seguimiento local del progreso en 7 idiomas',
    ],
    teaches: 'Historia de Francia, dinastías reales, sucesión monárquica y cronología presidencial (420–presente)',
    learningResourceType: 'Juego de preguntas y línea temporal interactiva',
    faqs: [
      {
        question: '¿Cuántos gobernantes franceses incluye la aplicación?',
        answer:
          'Incluye 101 líderes franceses desde el año 420 hasta la actualidad, divididos en 7 períodos: Merovingios, Carolingios, Capetos, Valois, Borbones, Imperios y Restauración, y Repúblicas.',
      },
      {
        question: '¿Qué modos de juego ofrece?',
        answer:
          'Puedes jugar a Adivina el año en la línea temporal, Adivina el sucesor y Adivina el gobernante mediante pistas históricas, además de explorar árboles genealógicos y biografías.',
      },
      {
        question: '¿Es gratis y está en varios idiomas?',
        answer:
          'Sí, es totalmente gratis y está disponible en 7 idiomas: español, inglés, francés, japonés, chino, hindi y árabe.',
      },
    ],
    noscriptHeading: 'Línea Temporal de Gobernantes de Francia',
    noscriptIntro:
      'Pon a prueba tus conocimientos sobre 101 reyes, emperadores y presidentes de Francia desde el año 420 hasta hoy. Descubre árboles genealógicos reales, líderes contemporáneos y biografías detalladas.',
    noscriptModesTitle: 'Modos de juego',
    noscriptModes: [
      'Adivina el año — Sitúa a cada líder francés en la línea temporal histórica.',
      'Adivina el sucesor — Identifica quién gobernó Francia inmediatamente después.',
      'Adivina el gobernante — Lee un hecho histórico y elige al monarca o presidente correcto.',
    ],
    noscriptErasTitle: 'Épocas históricas (420 – Presente)',
    noscriptEras: [
      'Merovingios',
      'Carolingios',
      'Capetos',
      'Valois',
      'Borbones',
      'Imperios y Restauración',
      'Repúblicas',
    ],
    noscriptLanguagesTitle: 'Idiomas disponibles',
    noscriptCta: 'Activa JavaScript en tu navegador para jugar al quiz interactivo de historia de Francia.',
  },
  ja: {
    code: 'ja',
    htmlLang: 'ja',
    hreflang: 'ja',
    dir: 'ltr',
    ogLocale: 'ja_JP',
    nativeLabel: '日本語',
    siteName: 'フランス歴代統治者タイムライン',
    title: 'フランス歴代統治者タイムライン – 歴史クイズ＆年表ゲーム',
    description:
      '420年のクローヴィス1世から現代まで、101人のフランス国王・皇帝・大統領を学べる歴史クイズゲーム。3つのゲームモード、王室家系図、出典付きの解説を収録。',
    keywords:
      'フランス 歴史 クイズ, フランス国王 一覧 年表, フランス大統領 歴代, カペー朝, ヴァロワ朝, ブルボン朝, ナポレオン, 世界史 学習ゲーム, ヨーロッパ史',
    imageAlt:
      '中世の王冠、月桂冠、ナポレオンの鷲のメダリオン、トリコロールリボンが描かれたフランス史の金色の年表バナー',
    featureList: [
      '420年から現代までの101人のフランス国王・皇帝・大統領を収録',
      '3つのクイズモード：年号当て、後継者当て、統治者当て',
      '王室家系図や大統領の経歴、同時代の世界の指導者一覧を閲覧可能',
      '7つの時代別フィルター：メロヴィング朝、カロリング朝、カペー朝、ヴァロワ朝、ブルボン朝、帝政・王政復古、共和政',
      '出典付きの詳細な多言語伝記と今日の歴史豆知識',
      'グローバル殿堂ランキングと7言語でのローカル学習記録',
    ],
    teaches: 'フランス史、ヨーロッパ王朝、王位継承、大統領の年表（420年〜現在）',
    learningResourceType: 'インタラクティブ歴史年表クイズゲーム',
    faqs: [
      {
        question: '何人のフランス統治者が収録されていますか？',
        answer:
          '420年から現代まで、メロヴィング朝、カロリング朝、カペー朝、ヴァロワ朝、ブルボン朝、帝政・王政復古、共和政の7時代にわたる101人の指導者を収録しています。',
      },
      {
        question: 'どのようなゲームモードがありますか？',
        answer:
          '年表上で即位・就任年を当てる「年号当て」、次の統治者を当てる「後継者当て」、歴史的事実から人物を当てる「統治者当て」の3モードに加え、家系図や伝記も楽しめます。',
      },
      {
        question: '無料で何言語に対応していますか？',
        answer:
          '完全無料で、日本語・英語・フランス語・スペイン語・中国語・ヒンディー語・アラビア語の7言語に対応しています。',
      },
    ],
    noscriptHeading: 'フランス歴代統治者タイムライン',
    noscriptIntro:
      '420年から現代まで101人のフランス国王・皇帝・大統領で歴史の知識を試せるインタラクティブ年表クイズゲーム。王室家系図、同時代の世界指導者、出典付きの伝記も収録しています。',
    noscriptModesTitle: 'ゲームモード',
    noscriptModes: [
      '年号当て — 統治者を歴史年表の正しい位置に配置します。',
      '後継者当て — 各指導者の直後にフランスを治めた人物を当てます。',
      '統治者当て — 歴史的事実のヒントから正しい国王・大統領を選びます。',
    ],
    noscriptErasTitle: '時代区分（420年〜現在）',
    noscriptEras: [
      'メロヴィング朝',
      'カロリング朝',
      'カペー朝',
      'ヴァロワ朝',
      'ブルボン朝',
      '帝政・王政復古',
      '共和政',
    ],
    noscriptLanguagesTitle: '対応言語',
    noscriptCta: 'インタラクティブなフランス歴史クイズをプレイするには、ブラウザでJavaScriptを有効にしてください。',
  },
  zh: {
    code: 'zh',
    htmlLang: 'zh-Hans',
    hreflang: 'zh',
    dir: 'ltr',
    ogLocale: 'zh_CN',
    nativeLabel: '中文',
    siteName: '法国历代统治者时间线',
    title: '法国历代统治者时间线 – 历史测验与年表互动游戏',
    description:
      '从420年克洛维一世至今，全面探索101位法国国王、皇帝与总统的历史年表。体验三大互动测验模式、查看王室家谱与同期世界领袖，并阅读附有来源的历史人物传记。',
    keywords:
      '法国历史测验, 法国国王年表, 法国总统列表, 卡佩王朝, 瓦卢瓦王朝, 波旁王朝, 拿破仑, 欧洲历史学习, 历史时间线游戏',
    imageAlt: '融合中世纪王冠、月桂花环、拿破仑帝国之鹰徽章与三色丝带的法国历史金色时间线横幅',
    featureList: [
      '收录公元420年至今共101位法国君主、皇帝与总统',
      '三大互动测验模式：猜年份、猜继任者、猜统治者',
      '互动王室家谱、总统履历及同期世界主要国家领导人对照',
      '支持按7大历史时期筛选：墨洛温、加洛林、卡佩、瓦卢瓦、波旁、帝国与复辟、共和国',
      '实时生成附有网络来源的多语言人物传记与每日历史趣闻',
      '全球名人堂排行榜与支持7种语言的本地进度追踪',
    ],
    teaches: '法国历史、欧洲王室世系、王位继承与总统年表（420年至今）',
    learningResourceType: '互动历史时间线测验游戏',
    faqs: [
      {
        question: '这款应用收录了多少位法国统治者？',
        answer:
          '应用涵盖从420年至今的101位法国领导人，跨越墨洛温、加洛林、卡佩、瓦卢瓦、波旁、帝国与复辟、共和国共7个历史时期。',
      },
      {
        question: '有哪些游戏模式可以体验？',
        answer:
          '提供三种模式：在时间线上猜测即位/任期开始的“猜年份”、判断下一任领袖的“猜继任者”，以及根据历史线索作答的“猜统治者”。同时支持查阅王室家谱与人物传记。',
      },
      {
        question: '游戏免费吗？支持哪些语言？',
        answer: '完全免费，并支持中文、英语、法语、西班牙语、日语、印地语和阿拉伯语共7种语言。',
      },
    ],
    noscriptHeading: '法国历代统治者时间线',
    noscriptIntro:
      '测试你对公元420年至今101位法国国王、皇帝和总统的了解。探索互动时间线、王室家谱、同期世界领袖以及附有参考来源的人物传记。',
    noscriptModesTitle: '游戏模式',
    noscriptModes: [
      '猜年份 — 将每位法国统治者准确放到历史时间线上。',
      '猜继任者 — 找出紧随其后统治法国的下一位领袖。',
      '猜统治者 — 根据历史事实线索选出正确的君主或总统。',
    ],
    noscriptErasTitle: '历史时期（420年至今）',
    noscriptEras: ['墨洛温王朝', '加洛林王朝', '卡佩王朝', '瓦卢瓦王朝', '波旁王朝', '帝国与复辟', '共和国'],
    noscriptLanguagesTitle: '支持语言',
    noscriptCta: '请在浏览器中启用 JavaScript 以游玩互动法国历史测验。',
  },
  hi: {
    code: 'hi',
    htmlLang: 'hi',
    hreflang: 'hi',
    dir: 'ltr',
    ogLocale: 'hi_IN',
    nativeLabel: 'हिन्दी',
    siteName: 'फ्रांस के शासक टाइमलाइन',
    title: 'फ्रांस के शासक टाइमलाइन – इतिहास क्विज़ और समयरेखा गेम',
    description:
      'क्लॉविस प्रथम (420) से आज तक फ्रांस के 101 शासकों का ज्ञान परखें। 3 क्विज़ मोड खेलें, शाही वंशावली देखें और हर शासक की स्रोतों सहित जीवनी पढ़ें।',
    keywords:
      'फ्रांस के शासक, फ्रांसीसी इतिहास क्विज़, फ्रांस के राजा समयरेखा, फ्रांस के राष्ट्रपति गेम, नेपोलियन, बोर्बोन राजवंश, यूरोपीय इतिहास शिक्षा',
    imageAlt:
      'मध्ययुगीन मुकुट, लॉरेल माला, नेपोलियन ईगल पदक और तिरंगे रिबन के साथ फ्रांसीसी इतिहास की सुनहरी समयरेखा',
    featureList: [
      '420 से वर्तमान तक फ्रांस के 101 राजा, सम्राट और राष्ट्रपति',
      '3 इंटरैक्टिव क्विज़ मोड: वर्ष पहचानें, उत्तराधिकारी पहचानें और शासक पहचानें',
      'शाही वंशावली वृक्ष, राष्ट्रपति करियर और समकालीन विश्व नेताओं की तुलना',
      '7 ऐतिहासिक युगों के अनुसार फ़िल्टर: मेरोविंगियन, कैरोलिंगियन, कैपेशियन, वालोइस, बोर्बोन, साम्राज्य एवं पुनर्स्थापना, गणराज्य',
      'वेब स्रोतों के साथ लाइव बहुभाषी जीवनियाँ और दैनिक ऐतिहासिक तथ्य',
      'वैश्विक हॉल ऑफ फ़ेम लीडरबोर्ड और 7 भाषाओं में स्थानीय प्रगति ट्रैकिंग',
    ],
    teaches: 'फ्रांसीसी इतिहास, यूरोपीय राजवंश, शाही उत्तराधिकार और राष्ट्रपति कालक्रम (420–वर्तमान)',
    learningResourceType: 'इंटरैक्टिव इतिहास समयरेखा क्विज़ गेम',
    faqs: [
      {
        question: 'इस ऐप में फ्रांस के कितने शासक शामिल हैं?',
        answer:
          'इसमें 420 से वर्तमान तक 7 ऐतिहासिक युगों (मेरोविंगियन, कैरोलिंगियन, कैपेशियन, वालोइस, बोर्बोन, साम्राज्य एवं पुनर्स्थापना, और गणराज्य) के 101 फ्रांसीसी शासक शामिल हैं।',
      },
      {
        question: 'इसमें कौन-से गेम मोड उपलब्ध हैं?',
        answer:
          'तीन क्विज़ मोड उपलब्ध हैं: समयरेखा पर वर्ष पहचानें, अगला उत्तराधिकारी पहचानें और ऐतिहासिक तथ्यों से शासक पहचानें। इसके अलावा शाही वंशावली और जीवनियाँ भी पढ़ सकते हैं।',
      },
      {
        question: 'क्या यह गेम मुफ़्त है और किन भाषाओं में उपलब्ध है?',
        answer:
          'हाँ, यह पूरी तरह मुफ़्त है और 7 भाषाओं में उपलब्ध है: हिन्दी, अंग्रेज़ी, फ़्रेंच, स्पेनिश, जापानी, चीनी और अरबी।',
      },
    ],
    noscriptHeading: 'फ्रांस के शासक टाइमलाइन',
    noscriptIntro:
      '420 से आज तक फ्रांस के 101 सम्राटों, राजाओं और राष्ट्रपतियों के बारे में अपना इतिहास ज्ञान परखें। शाही वंशावली, समकालीन विश्व नेताओं और स्रोतों सहित विस्तृत जीवनियों को जानें।',
    noscriptModesTitle: 'क्विज़ मोड',
    noscriptModes: [
      'वर्ष पहचानें — प्रत्येक फ्रांसीसी शासक को सही समयरेखा पर रखें।',
      'उत्तराधिकारी पहचानें — बताएं कि किस शासक ने ठीक उसके बाद शासन किया।',
      'शासक पहचानें — ऐतिहासिक तथ्य पढ़कर सही राजा या राष्ट्रपति चुनें।',
    ],
    noscriptErasTitle: 'ऐतिहासिक युग (420 – वर्तमान)',
    noscriptEras: [
      'मेरोविंगियन',
      'कैरोलिंगियन',
      'कैपेशियन',
      'वालोइस',
      'बोर्बोन',
      'साम्राज्य और पुनर्स्थापना',
      'गणराज्य',
    ],
    noscriptLanguagesTitle: 'उपलब्ध भाषाएँ',
    noscriptCta: 'इंटरैक्टिव फ्रांसीसी इतिहास क्विज़ खेलने के लिए कृपया अपने ब्राउज़र में JavaScript चालू करें।',
  },
  ar: {
    code: 'ar',
    htmlLang: 'ar',
    hreflang: 'ar',
    dir: 'rtl',
    ogLocale: 'ar_AR',
    nativeLabel: 'العربية',
    siteName: 'الخط الزمني لحكام فرنسا',
    title: 'حكام فرنسا – لعبة اختبار التاريخ والخط الزمني',
    description:
      'اختبر معرفتك بـ 101 من حكام فرنسا من كلوفيس الأول (420) حتى اليوم. العب 3 أوضاع تاريخية، واستكشف شجرة العائلة الملكية والسير الذاتية الموثقة.',
    keywords:
      'حكام فرنسا, اختبار تاريخ فرنسا, ملوك فرنسا الخط الزمني, رؤساء فرنسا لعبة, نابليون, أسرة بوربون, تاريخ أوروبا التعليمي, لعبة تاريخية',
    imageAlt:
      'شريط ذهبي للخط الزمني لتاريخ فرنسا يضم تاجًا من العصور الوسطى وإكليل غار وشعار النسر النابليوني وشريطًا ثلاثي الألوان',
    featureList: [
      '101 ملك وإمبراطور ورئيس فرنسي من عام 420 حتى الوقت الحاضر',
      '3 أوضاع لعب تفاعلية: خمّن السنة، خمّن الخليفة، وخمّن الحاكم',
      'شجرة عائلة ملكية تفاعلية ومسارات رئاسية مع قادة العالم المعاصرين',
      'تصفية حسب 7 حقب تاريخية: الميروفنجية، الكارولنجية، الكابيتية، فالوا، بوربون، الإمبراطوريات والاستعادة، والجمهوريات',
      'سير ذاتية متعددة اللغات مع مصادر موثقة وحقيقة تاريخية يومية',
      'لوحة شرف عالمية وتتبع محلي للتقدم عبر 7 لغات',
    ],
    teaches: 'تاريخ فرنسا، السلالات الملكية الأوروبية، تسلسل الحكم والتسلسل الزمني للرؤساء (420–الحاضر)',
    learningResourceType: 'لعبة اختبار تفاعلية على الخط الزمني',
    faqs: [
      {
        question: 'كم عدد حكام فرنسا الذين يغطيهم التطبيق؟',
        answer:
          'يغطي التطبيق 101 قائد فرنسي من عام 420 حتى اليوم عبر 7 حقب تاريخية: الميروفنجية، الكارولنجية، الكابيتية، فالوا، بوربون، الإمبراطوريات والاستعادة، والجمهوريات.',
      },
      {
        question: 'ما أوضاع اللعب المتاحة؟',
        answer:
          'يضم التطبيق 3 أوضاع: خمّن السنة على الخط الزمني، خمّن الخليفة التالي في الحكم، وخمّن الحاكم من خلال الحقائق التاريخية، بالإضافة إلى شجرة العائلة الملكية والسير الذاتية.',
      },
      {
        question: 'هل اللعبة مجانية وما اللغات المدعومة؟',
        answer:
          'نعم، اللعبة مجانية بالكامل ومتوفرة بـ 7 لغات: العربية (مع دعم كامل من اليمين إلى اليسار)، الإنجليزية، الفرنسية، الإسبانية، اليابانية، الصينية، والهندية.',
      },
    ],
    noscriptHeading: 'الخط الزمني لحكام فرنسا',
    noscriptIntro:
      'اختبر معلوماتك التاريخية حول 101 من ملوك وأباطرة ورؤساء فرنسا من عام 420 حتى يومنا هذا. استكشف شجرة العائلة الملكية وقادة العالم المعاصرين والسير الذاتية الموثقة.',
    noscriptModesTitle: 'أوضاع اللعب',
    noscriptModes: [
      'خمّن السنة — ضع كل حاكم فرنسي في موضعه الصحيح على الخط الزمني.',
      'خمّن الخليفة — حدد من تولى حكم فرنسا مباشرة بعد كل قائد.',
      'خمّن الحاكم — اقرأ الحقيقة التاريخية واختر الملك أو الرئيس الصحيح.',
    ],
    noscriptErasTitle: 'الحقب التاريخية (420 – الحاضر)',
    noscriptEras: [
      'الميروفنجيون',
      'الكارولنجيون',
      'الكابيتيون',
      'آل فالوا',
      'آل بوربون',
      'الإمبراطوريات والاستعادة',
      'الجمهوريات',
    ],
    noscriptLanguagesTitle: 'اللغات المتاحة',
    noscriptCta: 'يرجى تفعيل JavaScript في المتصفح لتشغيل لعبة اختبار تاريخ فرنسا التفاعلية.',
  },
};

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const normalizeSeoLang = (value?: string | null): SeoLang => {
  if (!value) return 'en';
  const base = value.toLowerCase().trim().split('-')[0].split('_')[0];
  return (SUPPORTED_SEO_LANGS as readonly string[]).includes(base) ? (base as SeoLang) : 'en';
};

export const getLangPath = (lang: SeoLang): string => (lang === 'en' ? '/' : `/${lang}/`);

export const extractLangFromPath = (pathname: string): SeoLang | null => {
  const match = pathname.match(/^\/(en|fr|es|ja|zh|hi|ar)(?:\/|$)/i);
  if (!match) return null;
  return normalizeSeoLang(match[1]);
};

export const normalizeBaseUrl = (baseUrl?: string | null): string => {
  if (!baseUrl) return '';
  return baseUrl.trim().replace(/\/+$/, '');
};

export const buildAbsoluteUrl = (baseUrl: string, targetPath: string): string => {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  return cleanBase ? `${cleanBase}${cleanPath}` : cleanPath;
};

export const buildJsonLd = (lang: SeoLang, baseUrl: string): Record<string, unknown> => {
  const data = SEO_LOCALES[lang];
  const canonicalUrl = buildAbsoluteUrl(baseUrl, getLangPath(lang));
  const homeUrl = buildAbsoluteUrl(baseUrl, '/');
  const imageUrl = buildAbsoluteUrl(baseUrl, OG_IMAGE_PATH);

  const webAppNode: Record<string, unknown> = {
    '@type': ['WebApplication', 'Game'],
    '@id': `${canonicalUrl}#webapp`,
    name: data.siteName,
    alternateName: SUPPORTED_SEO_LANGS.filter((code) => code !== lang).map((code) => SEO_LOCALES[code].siteName),
    url: canonicalUrl,
    image: imageUrl,
    description: data.description,
    inLanguage: data.htmlLang,
    availableLanguage: SUPPORTED_SEO_LANGS.map((code) => ({
      '@type': 'Language',
      name: SEO_LOCALES[code].nativeLabel,
      alternateName: SEO_LOCALES[code].htmlLang,
    })),
    applicationCategory: 'EducationalApplication',
    genre: ['History', 'Trivia', 'Educational'],
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    featureList: data.featureList,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const quizNode: Record<string, unknown> = {
    '@type': 'Quiz',
    '@id': `${canonicalUrl}#quiz`,
    name: data.title,
    about: {
      '@type': 'Thing',
      name: 'Rulers of France (420–present)',
    },
    inLanguage: data.htmlLang,
    educationalUse: ['Self Assessment', 'Practice', 'Revision'],
    learningResourceType: data.learningResourceType,
    teaches: data.teaches,
    isAccessibleForFree: true,
    hasPart: data.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const websiteNode: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': `${homeUrl}#website`,
    name: SEO_LOCALES.en.siteName,
    url: homeUrl,
    inLanguage: SUPPORTED_SEO_LANGS.map((code) => SEO_LOCALES[code].htmlLang),
  };

  const faqNode: Record<string, unknown> = {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    inLanguage: data.htmlLang,
    mainEntity: data.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [websiteNode, webAppNode, quizNode, faqNode],
  };
};

export const serializeJsonLd = (lang: SeoLang, baseUrl: string): string =>
  JSON.stringify(buildJsonLd(lang, baseUrl)).replace(/</g, '\\u003c');

export const buildHeadTagsHtml = (lang: SeoLang, baseUrl: string): string => {
  const data = SEO_LOCALES[lang];
  const canonicalUrl = buildAbsoluteUrl(baseUrl, getLangPath(lang));
  const imageUrl = buildAbsoluteUrl(baseUrl, OG_IMAGE_PATH);

  const hreflangLinks = SUPPORTED_SEO_LANGS.map((code) => {
    const loc = SEO_LOCALES[code];
    const href = buildAbsoluteUrl(baseUrl, getLangPath(code));
    return `    <link rel="alternate" hreflang="${loc.hreflang}" href="${escapeHtml(href)}" />`;
  });
  hreflangLinks.push(
    `    <link rel="alternate" hreflang="x-default" href="${escapeHtml(buildAbsoluteUrl(baseUrl, '/'))}" />`
  );

  const altLocales = SUPPORTED_SEO_LANGS.filter((code) => code !== lang).map(
    (code) => `    <meta property="og:locale:alternate" content="${SEO_LOCALES[code].ogLocale}" />`
  );

  return [
    `    <title>${escapeHtml(data.title)}</title>`,
    `    <meta name="description" content="${escapeHtml(data.description)}" />`,
    `    <meta name="keywords" content="${escapeHtml(data.keywords)}" />`,
    `    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `    <meta name="theme-color" content="#0f172a" />`,
    `    <meta name="application-name" content="${escapeHtml(data.siteName)}" />`,
    `    <meta name="apple-mobile-web-app-title" content="${escapeHtml(data.siteName)}" />`,
    `    <meta name="apple-mobile-web-app-capable" content="yes" />`,
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    ...hreflangLinks,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${escapeHtml(data.siteName)}" />`,
    `    <meta property="og:title" content="${escapeHtml(data.title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(data.description)}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:locale" content="${data.ogLocale}" />`,
    ...altLocales,
    `    <meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `    <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />`,
    `    <meta property="og:image:type" content="${OG_IMAGE_TYPE}" />`,
    `    <meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `    <meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `    <meta property="og:image:alt" content="${escapeHtml(data.imageAlt)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeHtml(data.title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(data.description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    `    <meta name="twitter:image:alt" content="${escapeHtml(data.imageAlt)}" />`,
    `    <script id="seo-jsonld" type="application/ld+json">${serializeJsonLd(lang, baseUrl)}</script>`,
  ].join('\n');
};

export const buildNoscriptHtml = (lang: SeoLang, baseUrl: string): string => {
  const data = SEO_LOCALES[lang];
  const langLinks = SUPPORTED_SEO_LANGS.map((code) => {
    const loc = SEO_LOCALES[code];
    const href = buildAbsoluteUrl(baseUrl, getLangPath(code));
    return `<li><a href="${escapeHtml(href)}" hreflang="${loc.hreflang}">${escapeHtml(loc.nativeLabel)} – ${escapeHtml(loc.siteName)}</a></li>`;
  }).join('\n          ');

  const modes = data.noscriptModes.map((m) => `<li>${escapeHtml(m)}</li>`).join('\n          ');
  const eras = data.noscriptEras.map((e) => `<li>${escapeHtml(e)}</li>`).join('\n          ');

  return [
    `<noscript>`,
    `      <main lang="${data.htmlLang}" dir="${data.dir}" style="max-width:720px;margin:2rem auto;padding:1.5rem;font-family:system-ui,sans-serif;color:#f8fafc;background:#0f172a;line-height:1.6;">`,
    `        <h1>${escapeHtml(data.noscriptHeading)}</h1>`,
    `        <p>${escapeHtml(data.noscriptIntro)}</p>`,
    `        <h2>${escapeHtml(data.noscriptModesTitle)}</h2>`,
    `        <ul>\n          ${modes}\n        </ul>`,
    `        <h2>${escapeHtml(data.noscriptErasTitle)}</h2>`,
    `        <ul>\n          ${eras}\n        </ul>`,
    `        <p><strong>${escapeHtml(data.noscriptCta)}</strong></p>`,
    `        <nav aria-label="${escapeHtml(data.noscriptLanguagesTitle)}">`,
    `          <h2>${escapeHtml(data.noscriptLanguagesTitle)}</h2>`,
    `          <ul>\n          ${langLinks}\n          </ul>`,
    `        </nav>`,
    `      </main>`,
    `    </noscript>`,
  ].join('\n');
};

const SEO_HEAD_START = '<!-- SEO_HEAD_START -->';
const SEO_HEAD_END = '<!-- SEO_HEAD_END -->';
const SEO_NOSCRIPT_START = '<!-- SEO_NOSCRIPT_START -->';
const SEO_NOSCRIPT_END = '<!-- SEO_NOSCRIPT_END -->';

export const injectSeoIntoHtml = (template: string, lang: SeoLang, baseUrl: string): string => {
  const data = SEO_LOCALES[lang];
  let html = template.replace(
    /<html\b[^>]*>/i,
    `<html lang="${data.htmlLang}" dir="${data.dir}">`
  );

  const headBlock = `${SEO_HEAD_START}\n${buildHeadTagsHtml(lang, baseUrl)}\n    ${SEO_HEAD_END}`;
  const headRegex = new RegExp(`${SEO_HEAD_START}[\\s\\S]*?${SEO_HEAD_END}`);
  if (headRegex.test(html)) {
    html = html.replace(headRegex, headBlock);
  } else {
    html = html.replace(/<\/head>/i, `  ${headBlock}\n  </head>`);
  }

  const noscriptBlock = `${SEO_NOSCRIPT_START}\n    ${buildNoscriptHtml(lang, baseUrl)}\n    ${SEO_NOSCRIPT_END}`;
  const noscriptRegex = new RegExp(`${SEO_NOSCRIPT_START}[\\s\\S]*?${SEO_NOSCRIPT_END}`);
  if (noscriptRegex.test(html)) {
    html = html.replace(noscriptRegex, noscriptBlock);
  } else {
    html = html.replace(/<body\b[^>]*>/i, (match) => `${match}\n    ${noscriptBlock}`);
  }

  return html;
};

export const buildSitemapXml = (baseUrl: string): string => {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const lastMod = new Date().toISOString().split('T')[0];
  const imageUrl = buildAbsoluteUrl(cleanBase, OG_IMAGE_PATH);

  const urlEntries = SUPPORTED_SEO_LANGS.map((code) => {
    const loc = SEO_LOCALES[code];
    const pageUrl = buildAbsoluteUrl(cleanBase, getLangPath(code));
    const alternates = SUPPORTED_SEO_LANGS.map((altCode) => {
      const alt = SEO_LOCALES[altCode];
      const altHref = buildAbsoluteUrl(cleanBase, getLangPath(altCode));
      return `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeHtml(altHref)}" />`;
    });
    alternates.push(
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(buildAbsoluteUrl(cleanBase, '/'))}" />`
    );

    return [
      `  <url>`,
      `    <loc>${escapeHtml(pageUrl)}</loc>`,
      `    <lastmod>${lastMod}</lastmod>`,
      `    <changefreq>weekly</changefreq>`,
      `    <priority>${code === 'en' ? '1.0' : '0.9'}</priority>`,
      ...alternates,
      `    <image:image>`,
      `      <image:loc>${escapeHtml(imageUrl)}</image:loc>`,
      `      <image:title>${escapeHtml(loc.siteName)}</image:title>`,
      `      <image:caption>${escapeHtml(loc.imageAlt)}</image:caption>`,
      `    </image:image>`,
      `  </url>`,
    ].join('\n');
  });

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"`,
    `        xmlns:xhtml="http://www.w3.org/1999/xhtml"`,
    `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`,
    ...urlEntries,
    `</urlset>`,
    ``,
  ].join('\n');
};

export const buildRobotsTxt = (baseUrl: string): string => {
  const sitemapUrl = buildAbsoluteUrl(baseUrl, '/sitemap.xml');
  return [
    `User-agent: *`,
    `Allow: /`,
    `Disallow: /api/`,
    ``,
    `Sitemap: ${sitemapUrl}`,
    ``,
  ].join('\n');
};
