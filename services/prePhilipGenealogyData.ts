import { MonarchGenealogy } from '../types';

export const prePhilipGenealogyList: MonarchGenealogy[] = [
  // 301. Pharamond (420–428)
  {
    monarchId: 301,
    monarchName: 'Pharamond',
    house: 'Merovingian',
    parents: {
      father: { name: 'Marcomir (legendary Frankish duke)', title: 'Duke of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Argotta (legendary)',
          nameFr: 'Argotte (légendaire)',
          origin: 'Traditional medieval chronicles'
        },
        children: [
          { name: 'Clodio the Long-Haired', nameFr: 'Clodion le Chevelu', birthDeath: 'c. 395–448', title: 'King of the Salian Franks', becameMonarch: true, monarchId: 302 }
        ]
      }
    ],
    bioSummary: 'First named in the 8th-century Liber Historiae Francorum as the semi-legendary ancestor of the Merovingian kings.'
  },
  // 302. Clodio (428–448)
  {
    monarchId: 302,
    monarchName: 'Clodio',
    house: 'Merovingian',
    parents: {
      father: { name: 'Pharamond (traditionally)', monarchId: 301, title: 'Early Frankish Leader' }
    },
    unions: [
      {
        spouse: {
          name: 'Basina of Thuringia (attributed)',
          nameFr: 'Basine (attribuée)',
          origin: 'Early Frankish nobility'
        },
        children: [
          { name: 'Merovech', nameFr: 'Mérovée', birthDeath: 'c. 415–457', title: 'King of the Salian Franks', becameMonarch: true, monarchId: 303 }
        ]
      }
    ],
    bioSummary: 'Earliest historically attested King of the Salian Franks; Gregory of Tours records that Merovech was of his lineage.'
  },
  // 303. Merovech (448–457)
  {
    monarchId: 303,
    monarchName: 'Merovech',
    house: 'Merovingian',
    parents: {
      father: { name: 'Clodio', monarchId: 302, title: 'King of the Salian Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Unknown Frankish Queen',
          nameFr: 'Reine franque inconnue',
          origin: 'Salian Frankish nobility'
        },
        children: [
          { name: 'Childeric I', nameFr: 'Childéric Ier', birthDeath: 'c. 437–481', title: 'King of the Salian Franks', becameMonarch: true, monarchId: 304 }
        ]
      }
    ],
    bioSummary: 'Gave his name to the entire Merovingian dynasty; chroniclers linked his lineage with the Roman defense against Attila the Hun in 451.'
  },
  // 304. Childeric I (457–481)
  {
    monarchId: 304,
    monarchName: 'Childeric I',
    house: 'Merovingian',
    parents: {
      father: { name: 'Merovech', monarchId: 303, title: 'King of the Salian Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Basina of Thuringia',
          nameFr: 'Basine de Thuringe',
          marriageYear: 'c. 465',
          origin: 'Former Queen of Thuringia'
        },
        children: [
          { name: 'Clovis I', nameFr: 'Clovis Ier', birthDeath: 'c. 466–511', title: 'King of the Franks', becameMonarch: true, monarchId: 305 },
          { name: 'Audofleda', nameFr: 'Audofledis', birthDeath: 'c. 470–526', title: 'Queen of the Ostrogoths (married Theodoric the Great)' },
          { name: 'Lantechild', nameFr: 'Lantilde', birthDeath: 'c. 468–?', notes: 'Baptized alongside Clovis I at Reims' },
          { name: 'Albofledis', nameFr: 'Alboflède', birthDeath: 'c. 470–c. 496', notes: 'Died shortly after her baptism at Reims' }
        ]
      }
    ],
    bioSummary: 'Buried in Tournai with his signet ring, ceremonial weapons, and 300 golden cicadas/bees.'
  },
  // 305. Clovis I (481–511)
  {
    monarchId: 305,
    monarchName: 'Clovis I',
    house: 'Merovingian',
    parents: {
      father: { name: 'Childeric I', monarchId: 304, title: 'King of the Salian Franks' },
      mother: { name: 'Basina of Thuringia', title: 'Queen of the Salian Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Clotilde of Burgundy (Saint Clotilde)',
          nameFr: 'Clotilde de Bourgogne (Sainte Clotilde)',
          marriageYear: 'c. 493',
          origin: 'Burgundian princess, daughter of King Chilperic II of Burgundy',
          notes: 'Guided Clovis to convert to Nicene Christianity; canonized as a saint'
        },
        children: [
          { name: 'Ingomer', nameFr: 'Ingomer', birthDeath: '494', notes: 'Died in infancy' },
          { name: 'Chlodomer', nameFr: 'Clodomir', birthDeath: 'c. 495–524', title: 'King of Orléans' },
          { name: 'Childebert I', nameFr: 'Childebert Ier', birthDeath: 'c. 496–558', title: 'King of Paris', becameMonarch: true, monarchId: 306 },
          { name: 'Chlothar I', nameFr: 'Clotaire Ier', birthDeath: 'c. 497–561', title: 'King of Soissons, later King of all the Franks', becameMonarch: true, monarchId: 307 },
          { name: 'Clotilde', nameFr: 'Clotilde', birthDeath: 'c. 500–531', title: 'Queen of the Visigoths' }
        ]
      }
    ],
    otherChildren: [
      { name: 'Theuderic I', nameFr: 'Thierry Ier', birthDeath: 'c. 485–534', title: 'King of Metz (Austrasia)', notes: 'Eldest son by an earlier union' }
    ],
    bioSummary: 'Founder of the Kingdom of the Franks; his four surviving sons divided the realm according to Frankish inheritance custom.'
  },
  // 306. Childebert I (511–558)
  {
    monarchId: 306,
    monarchName: 'Childebert I',
    house: 'Merovingian',
    parents: {
      father: { name: 'Clovis I', monarchId: 305, title: 'King of the Franks' },
      mother: { name: 'Clotilde of Burgundy', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Ultragotha',
          nameFr: 'Ultrogothe',
          origin: 'Queen of Paris',
          notes: 'Known for her charity and founding a hospice in Lyon with Childebert'
        },
        children: [
          { name: 'Chrodoberga', nameFr: 'Chrodoberge', title: 'Frankish princess' },
          { name: 'Chrodesinda', nameFr: 'Chrodesinde', title: 'Frankish princess' }
        ]
      }
    ],
    bioSummary: 'Died without male heirs in 558, allowing his brother Chlothar I to inherit Paris and reunite the entire Frankish realm.'
  },
  // 307. Chlothar I (558–561)
  {
    monarchId: 307,
    monarchName: 'Chlothar I',
    house: 'Merovingian',
    parents: {
      father: { name: 'Clovis I', monarchId: 305, title: 'King of the Franks' },
      mother: { name: 'Clotilde of Burgundy', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Ingund',
          nameFr: 'Ingonde',
          marriageYear: 'c. 532',
          origin: 'Thuringian noblewoman'
        },
        children: [
          { name: 'Charibert I', nameFr: 'Caribert Ier', birthDeath: 'c. 517–567', title: 'King of Paris', becameMonarch: true, monarchId: 308 },
          { name: 'Guntram', nameFr: 'Gontran', birthDeath: 'c. 532–592', title: 'King of Burgundy (canonized saint)' },
          { name: 'Sigebert I', nameFr: 'Sigebert Ier', birthDeath: 'c. 535–575', title: 'King of Austrasia (husband of Brunhilda)' },
          { name: 'Chlothsind', nameFr: 'Clodoswinthe', title: 'Queen of the Lombards' }
        ]
      },
      {
        spouse: {
          name: 'Aregund',
          nameFr: 'Arégonde',
          origin: 'Sister of Ingund; her lavish tomb was discovered at Saint-Denis in 1959'
        },
        children: [
          { name: 'Chilperic I', nameFr: 'Chilpéric Ier', birthDeath: 'c. 539–584', title: 'King of Neustria', becameMonarch: true, monarchId: 309 }
        ]
      }
    ],
    bioSummary: 'Ruled Soissons from 511 and briefly reunited the entire Frankish Kingdom from 558 to 561.'
  },
  // 308. Charibert I (561–567)
  {
    monarchId: 308,
    monarchName: 'Charibert I',
    house: 'Merovingian',
    parents: {
      father: { name: 'Chlothar I', monarchId: 307, title: 'King of the Franks' },
      mother: { name: 'Ingund', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Ingoberga',
          nameFr: 'Ingoberge',
          origin: 'Frankish noblewoman'
        },
        children: [
          { name: 'Bertha of Kent (Saint Bertha)', nameFr: 'Berthe de Kent', birthDeath: 'c. 565–c. 612', title: 'Queen of Kent; brought Christianity to Anglo-Saxon England' }
        ]
      }
    ],
    bioSummary: 'Died without surviving sons in 567; his brothers divided his Parisian kingdom among themselves.'
  },
  // 309. Chilperic I (567–584)
  {
    monarchId: 309,
    monarchName: 'Chilperic I',
    house: 'Merovingian',
    parents: {
      father: { name: 'Chlothar I', monarchId: 307, title: 'King of the Franks' },
      mother: { name: 'Aregund', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Audovera',
          nameFr: 'Audovère',
          origin: 'Frankish noblewoman',
          notes: 'Repudiated through the intrigue of Fredegund'
        },
        children: [
          { name: 'Merovech', nameFr: 'Mérovée', birthDeath: 'c. 556–577', notes: 'Married his aunt Brunhilda and rebelled against Chilperic' },
          { name: 'Basina', nameFr: 'Basine', title: 'Abbess at Poitiers' }
        ]
      },
      {
        spouse: {
          name: 'Galswintha',
          nameFr: 'Galswinthe',
          marriageYear: '567',
          origin: 'Visigothic princess, sister of Queen Brunhilda',
          notes: 'Murdered shortly after marriage, sparking a 40-year royal blood feud'
        },
        children: []
      },
      {
        spouse: {
          name: 'Fredegund',
          nameFr: 'Frédégonde',
          marriageYear: 'c. 568',
          origin: 'Former servant who rose to become Queen and Regent of Neustria'
        },
        children: [
          { name: 'Rigunth', nameFr: 'Rigonthe', birthDeath: 'c. 569–after 589', notes: 'Betrothed to the Visigothic prince Reccared' },
          { name: 'Chlothar II', nameFr: 'Clotaire II', birthDeath: '584–629', title: 'King of the Franks', becameMonarch: true, monarchId: 310 }
        ]
      }
    ]
  },
  // 310. Chlothar II (584–629)
  {
    monarchId: 310,
    monarchName: 'Chlothar II',
    house: 'Merovingian',
    parents: {
      father: { name: 'Chilperic I', monarchId: 309, title: 'King of Neustria' },
      mother: { name: 'Fredegund', title: 'Queen & Regent of Neustria' }
    },
    unions: [
      {
        spouse: {
          name: 'Haldetrude',
          nameFr: 'Haldetrude',
          origin: 'Frankish noblewoman'
        },
        children: [
          { name: 'Dagobert I', nameFr: 'Dagobert Ier', birthDeath: 'c. 603–639', title: 'King of the Franks', becameMonarch: true, monarchId: 311 }
        ]
      },
      {
        spouse: {
          name: 'Bertrude',
          nameFr: 'Bertrude',
          marriageYear: 'c. 613',
          origin: 'Burgundian-Frankish noblewoman'
        },
        children: [
          { name: 'Bertha', nameFr: 'Berthe', title: 'Frankish princess' }
        ]
      },
      {
        spouse: {
          name: 'Sichilde',
          nameFr: 'Sichilde',
          marriageYear: 'c. 618',
          origin: 'Frankish noblewoman'
        },
        children: [
          { name: 'Charibert II', nameFr: 'Caribert II', birthDeath: 'c. 607–632', title: 'King of Aquitaine' }
        ]
      }
    ],
    bioSummary: 'Reunited the entire Frankish Kingdom in 613 and issued the Edict of Paris (614), strengthening noble and ecclesiastical rights.'
  },
  // 311. Dagobert I (629–639)
  {
    monarchId: 311,
    monarchName: 'Dagobert I',
    house: 'Merovingian',
    parents: {
      father: { name: 'Chlothar II', monarchId: 310, title: 'King of the Franks' },
      mother: { name: 'Haldetrude', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Nanthild',
          nameFr: 'Nanthilde',
          marriageYear: 'c. 629',
          origin: 'Saxon noblewoman',
          notes: 'Served as capable Regent of Neustria and Burgundy for her young son Clovis II'
        },
        children: [
          { name: 'Clovis II', nameFr: 'Clovis II', birthDeath: '634–657', title: 'King of Neustria & Burgundy', becameMonarch: true, monarchId: 312 }
        ]
      },
      {
        spouse: {
          name: 'Ragnetrude',
          nameFr: 'Ragnetrude',
          origin: 'Austrasian noblewoman'
        },
        children: [
          { name: 'Sigebert III', nameFr: 'Sigebert III', birthDeath: '630–656', title: 'King of Austrasia (canonized saint)' }
        ]
      }
    ],
    bioSummary: 'First French king buried in the Basilica of Saint-Denis, beginning a twelve-century royal tradition.'
  },
  // 312. Clovis II (639–657)
  {
    monarchId: 312,
    monarchName: 'Clovis II',
    house: 'Merovingian',
    parents: {
      father: { name: 'Dagobert I', monarchId: 311, title: 'King of the Franks' },
      mother: { name: 'Nanthild', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Balthild (Saint Balthild)',
          nameFr: 'Bathilde (Sainte Bathilde)',
          marriageYear: 'c. 649',
          origin: 'Anglo-Saxon noblewoman sold into slavery who rose to become Queen and Regent',
          notes: 'Abolished the trade in Christian slaves and founded Chelles and Corbie abbeys'
        },
        children: [
          { name: 'Chlothar III', nameFr: 'Clotaire III', birthDeath: '652–673', title: 'King of Neustria & Burgundy', becameMonarch: true, monarchId: 313 },
          { name: 'Childeric II', nameFr: 'Childéric II', birthDeath: 'c. 653–675', title: 'King of the Franks', becameMonarch: true, monarchId: 314 },
          { name: 'Theuderic III', nameFr: 'Thierry III', birthDeath: '654–691', title: 'King of the Franks', becameMonarch: true, monarchId: 315 }
        ]
      }
    ]
  },
  // 313. Chlothar III (657–673)
  {
    monarchId: 313,
    monarchName: 'Chlothar III',
    house: 'Merovingian',
    parents: {
      father: { name: 'Clovis II', monarchId: 312, title: 'King of Neustria & Burgundy' },
      mother: { name: 'Balthild', title: 'Queen & Regent of Neustria' }
    },
    unions: [],
    bioSummary: 'Died young around age twenty without surviving legitimate children; succeeded by his brother Childeric II.'
  },
  // 314. Childeric II (673–675)
  {
    monarchId: 314,
    monarchName: 'Childeric II',
    house: 'Merovingian',
    parents: {
      father: { name: 'Clovis II', monarchId: 312, title: 'King of Neustria & Burgundy' },
      mother: { name: 'Balthild', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Bilichild',
          nameFr: 'Bilichilde',
          marriageYear: 'c. 668',
          origin: 'Daughter of King Sigebert III of Austrasia',
          notes: 'Assassinated alongside her husband in 675'
        },
        children: [
          { name: 'Dagobert', nameFr: 'Dagobert', birthDeath: 'c. 670–675', notes: 'Killed with his parents in 675' },
          { name: 'Chilperic II (Daniel)', nameFr: 'Chilpéric II (Daniel)', birthDeath: 'c. 672–721', title: 'King of the Franks', becameMonarch: true, monarchId: 319 }
        ]
      }
    ]
  },
  // 315. Theuderic III (675–691)
  {
    monarchId: 315,
    monarchName: 'Theuderic III',
    house: 'Merovingian',
    parents: {
      father: { name: 'Clovis II', monarchId: 312, title: 'King of Neustria & Burgundy' },
      mother: { name: 'Balthild', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Clotilda of Herstal (Doda)',
          nameFr: 'Clotilde de Herstal (Doda)',
          marriageYear: 'c. 675',
          origin: 'Daughter of Ansegisel and Saint Begga (Pippinid family)'
        },
        children: [
          { name: 'Clovis IV', nameFr: 'Clovis IV', birthDeath: 'c. 677–695', title: 'King of the Franks', becameMonarch: true, monarchId: 316 },
          { name: 'Childebert III', nameFr: 'Childebert III', birthDeath: 'c. 678–711', title: 'King of the Franks', becameMonarch: true, monarchId: 317 }
        ]
      }
    ]
  },
  // 316. Clovis IV (691–695)
  {
    monarchId: 316,
    monarchName: 'Clovis IV',
    house: 'Merovingian',
    parents: {
      father: { name: 'Theuderic III', monarchId: 315, title: 'King of the Franks' },
      mother: { name: 'Clotilda of Herstal', title: 'Queen of the Franks' }
    },
    unions: [],
    bioSummary: 'Ascended the throne at age nine and died unmarried at thirteen; succeeded by his brother Childebert III.'
  },
  // 317. Childebert III (695–711)
  {
    monarchId: 317,
    monarchName: 'Childebert III',
    house: 'Merovingian',
    parents: {
      father: { name: 'Theuderic III', monarchId: 315, title: 'King of the Franks' },
      mother: { name: 'Clotilda of Herstal', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Edonne (Ermenchild)',
          nameFr: 'Edonne',
          origin: 'Frankish noblewoman'
        },
        children: [
          { name: 'Dagobert III', nameFr: 'Dagobert III', birthDeath: 'c. 699–715', title: 'King of the Franks', becameMonarch: true, monarchId: 318 }
        ]
      }
    ]
  },
  // 318. Dagobert III (711–715)
  {
    monarchId: 318,
    monarchName: 'Dagobert III',
    house: 'Merovingian',
    parents: {
      father: { name: 'Childebert III', monarchId: 317, title: 'King of the Franks' },
      mother: { name: 'Edonne', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Unknown Frankish Queen',
          nameFr: 'Reine franque inconnue',
          origin: 'Frankish nobility'
        },
        children: [
          { name: 'Theuderic IV', nameFr: 'Thierry IV', birthDeath: 'c. 712–737', title: 'King of the Franks', becameMonarch: true, monarchId: 320 }
        ]
      }
    ]
  },
  // 319. Chilperic II (715–721)
  {
    monarchId: 319,
    monarchName: 'Chilperic II',
    house: 'Merovingian',
    parents: {
      father: { name: 'Childeric II', monarchId: 314, title: 'King of the Franks' },
      mother: { name: 'Bilichild', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Unknown Frankish Queen',
          nameFr: 'Reine franque inconnue',
          origin: 'Frankish nobility'
        },
        children: [
          { name: 'Childeric III (probable son)', nameFr: 'Childéric III (fils probable)', birthDeath: 'c. 717–c. 754', title: 'Last Merovingian King of the Franks', becameMonarch: true, monarchId: 322 }
        ]
      }
    ]
  },
  // 320. Theuderic IV (721–737)
  {
    monarchId: 320,
    monarchName: 'Theuderic IV',
    house: 'Merovingian',
    parents: {
      father: { name: 'Dagobert III', monarchId: 318, title: 'King of the Franks' }
    },
    unions: [],
    bioSummary: 'After his death in 737, Mayor of the Palace Charles Martel left the Merovingian throne vacant for six years.'
  },
  // 321. Charles Martel (737–741)
  {
    monarchId: 321,
    monarchName: 'Charles Martel',
    house: 'Carolingian',
    parents: {
      father: { name: 'Pepin of Herstal', title: 'Mayor of the Palace of the Franks' },
      mother: { name: 'Alpaida', title: 'Frankish noblewoman' }
    },
    unions: [
      {
        spouse: {
          name: 'Rotrude of Trier',
          nameFr: 'Rotrude de Trèves',
          marriageYear: 'c. 705',
          origin: 'Austrasian noblewoman'
        },
        children: [
          { name: 'Carloman', nameFr: 'Carloman', birthDeath: 'c. 710–754', title: 'Mayor of the Palace of Austrasia (later monk at Monte Cassino)' },
          { name: 'Pepin the Short', nameFr: 'Pépin le Bref', birthDeath: '714–768', title: 'First Carolingian King of the Franks', becameMonarch: true, monarchId: 323 },
          { name: 'Hiltrude', nameFr: 'Hiltrude', birthDeath: 'c. 715–754', title: 'Duchess of Bavaria' }
        ]
      },
      {
        spouse: {
          name: 'Swanachild of Bavaria',
          nameFr: 'Swanachilde de Bavière',
          marriageYear: '725',
          origin: 'Bavarian Agilolfing princess'
        },
        children: [
          { name: 'Grifo', nameFr: 'Griffon', birthDeath: '726–753', title: 'Duke of Maine' }
        ]
      }
    ],
    bioSummary: 'Ancestor of the Carolingian dynasty (named after him and Charlemagne); governed the Frankish realm directly during the 737–741 interregnum.'
  },
  // 322. Childeric III (743–751)
  {
    monarchId: 322,
    monarchName: 'Childeric III',
    house: 'Merovingian',
    parents: {
      father: { name: 'Chilperic II (probable)', monarchId: 319, title: 'King of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Gisela',
          nameFr: 'Gisèle',
          origin: 'Frankish noblewoman'
        },
        children: [
          { name: 'Theuderic', nameFr: 'Thierry', notes: 'Sent to the Abbey of Saint-Wandrille alongside his deposed father in 751' }
        ]
      }
    ],
    bioSummary: 'Deposed in November 751 by Pepin the Short with the sanction of Pope Zachary, bringing the 300-year Merovingian dynasty to an end.'
  },
  // 323. Pepin the Short (751–768)
  {
    monarchId: 323,
    monarchName: 'Pepin the Short',
    house: 'Carolingian',
    parents: {
      father: { name: 'Charles Martel', monarchId: 321, title: 'Duke & Prince of the Franks' },
      mother: { name: 'Rotrude of Trier', title: 'Frankish noblewoman' }
    },
    unions: [
      {
        spouse: {
          name: 'Bertrada of Laon',
          nameFr: 'Bertrade de Laon (Berthe au Grand Pied)',
          marriageYear: 'c. 744',
          origin: 'Daughter of Count Charibert of Laon',
          notes: 'Influential queen mother who brokered royal alliances across Europe'
        },
        children: [
          { name: 'Charlemagne', nameFr: 'Charlemagne', birthDeath: '748–814', title: 'Emperor & King of the Franks', becameMonarch: true, monarchId: 325 },
          { name: 'Carloman I', nameFr: 'Carloman Ier', birthDeath: '751–771', title: 'Co-King of the Franks', becameMonarch: true, monarchId: 324 },
          { name: 'Gisela', nameFr: 'Gisèle', birthDeath: '757–810', title: 'Abbess of Chelles' }
        ]
      }
    ]
  },
  // 324. Carloman I (768–771)
  {
    monarchId: 324,
    monarchName: 'Carloman I',
    house: 'Carolingian',
    parents: {
      father: { name: 'Pepin the Short', monarchId: 323, title: 'King of the Franks' },
      mother: { name: 'Bertrada of Laon', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Gerberga',
          nameFr: 'Gerberge',
          origin: 'Frankish noblewoman',
          notes: 'Fled to King Desiderius of the Lombards with her sons after Carloman died in 771'
        },
        children: [
          { name: 'Pepin', nameFr: 'Pépin', birthDeath: 'c. 770–?', notes: 'Disinherited when Charlemagne unified the Frankish realm in 771' }
        ]
      }
    ]
  },
  // 325. Charlemagne (768–814)
  {
    monarchId: 325,
    monarchName: 'Charlemagne',
    house: 'Carolingian',
    parents: {
      father: { name: 'Pepin the Short', monarchId: 323, title: 'King of the Franks' },
      mother: { name: 'Bertrada of Laon', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Hildegard of the Vinzgau',
          nameFr: 'Hildegarde de Vintzgau',
          marriageYear: '771',
          origin: 'Swabian noblewoman',
          notes: 'Mother of Charlemagne’s legitimate royal heirs'
        },
        children: [
          { name: 'Charles the Younger', nameFr: 'Charles le Jeune', birthDeath: '772–811', title: 'King of the Franks (predeceased Charlemagne)' },
          { name: 'Pepin of Italy', nameFr: 'Pépin d\'Italie', birthDeath: '777–810', title: 'King of Italy' },
          { name: 'Louis the Pious', nameFr: 'Louis le Pieux', birthDeath: '778–840', title: 'Emperor & King of the Franks', becameMonarch: true, monarchId: 326 },
          { name: 'Bertha', nameFr: 'Berthe', birthDeath: 'c. 779–826', notes: 'Mother of the historian Nithard' }
        ]
      },
      {
        spouse: {
          name: 'Fastrada',
          nameFr: 'Fastrade',
          marriageYear: '783',
          origin: 'Daughter of East Frankish Count Rudolf'
        },
        children: [
          { name: 'Theodrada', nameFr: 'Théodrade', birthDeath: 'c. 784–844', title: 'Abbess of Argenteuil' },
          { name: 'Hiltrude', nameFr: 'Hiltrude', birthDeath: 'c. 787–?' }
        ]
      }
    ],
    otherChildren: [
      { name: 'Pepin the Hunchback', nameFr: 'Pépin le Bossu', birthDeath: 'c. 769–811', notes: 'Eldest son by Himiltrude; rebelled in 792 and became a monk' }
    ],
    bioSummary: 'Revered as the Father of Europe (Pater Europae); his only surviving legitimate son Louis the Pious inherited his vast empire.'
  },
  // 326. Louis the Pious (814–840)
  {
    monarchId: 326,
    monarchName: 'Louis the Pious',
    house: 'Carolingian',
    parents: {
      father: { name: 'Charlemagne', monarchId: 325, title: 'Emperor & King of the Franks' },
      mother: { name: 'Hildegard of the Vinzgau', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Ermengarde of Hesbaye',
          nameFr: 'Ermengarde de Hesbaye',
          marriageYear: 'c. 794',
          origin: 'Daughter of Ingerman, Count of Hesbaye'
        },
        children: [
          { name: 'Lothair I', nameFr: 'Lothaire Ier', birthDeath: '795–855', title: 'Emperor & King of Middle Francia' },
          { name: 'Pepin I of Aquitaine', nameFr: 'Pépin Ier d\'Aquitaine', birthDeath: '797–838', title: 'King of Aquitaine' },
          { name: 'Louis the German', nameFr: 'Louis le Germanique', birthDeath: 'c. 806–876', title: 'First King of East Francia (Germany)' }
        ]
      },
      {
        spouse: {
          name: 'Judith of Bavaria',
          nameFr: 'Judith de Bavière',
          marriageYear: '819',
          origin: 'Daughter of Count Welf of Bavaria',
          notes: 'Secured a kingdom for her son Charles, triggering the Carolingian Civil War'
        },
        children: [
          { name: 'Gisela', nameFr: 'Gisèle', birthDeath: '821–874', title: 'Margravine of Friuli' },
          { name: 'Charles II the Bald', nameFr: 'Charles II le Chauve', birthDeath: '823–877', title: 'First King of West Francia & Emperor', becameMonarch: true, monarchId: 327 }
        ]
      }
    ]
  },
  // 327. Charles II the Bald (843–877)
  {
    monarchId: 327,
    monarchName: 'Charles II the Bald',
    house: 'Carolingian',
    parents: {
      father: { name: 'Louis the Pious', monarchId: 326, title: 'Emperor & King of the Franks' },
      mother: { name: 'Judith of Bavaria', title: 'Empress of the Romans' }
    },
    unions: [
      {
        spouse: {
          name: 'Ermentrude of Orléans',
          nameFr: 'Ermentrude d\'Orléans',
          marriageYear: '842',
          origin: 'Daughter of Odo I, Count of Orléans'
        },
        children: [
          { name: 'Judith of Flanders', nameFr: 'Judith de France', birthDeath: 'c. 843–c. 870', title: 'Queen of Wessex, later Countess of Flanders' },
          { name: 'Louis II the Stammerer', nameFr: 'Louis II le Bègue', birthDeath: '846–879', title: 'King of West Francia', becameMonarch: true, monarchId: 328 },
          { name: 'Charles the Child', nameFr: 'Charles l\'Enfant', birthDeath: 'c. 847–866', title: 'King of Aquitaine' },
          { name: 'Carloman', nameFr: 'Carloman', birthDeath: '849–c. 877', title: 'Abbot of Saint-Médard' }
        ]
      },
      {
        spouse: {
          name: 'Richilde of Provence',
          nameFr: 'Richilde d\'Ardennes',
          marriageYear: '870',
          origin: 'Sister of King Boso of Provence (Bosonid family)'
        },
        children: [
          { name: 'Rothilde', nameFr: 'Rothilde', birthDeath: '871–929', title: 'Countess of Maine' }
        ]
      }
    ]
  },
  // 328. Louis II the Stammerer (877–879)
  {
    monarchId: 328,
    monarchName: 'Louis II the Stammerer',
    house: 'Carolingian',
    parents: {
      father: { name: 'Charles II the Bald', monarchId: 327, title: 'King of West Francia & Emperor' },
      mother: { name: 'Ermentrude of Orléans', title: 'Queen of West Francia' }
    },
    unions: [
      {
        spouse: {
          name: 'Ansgarde of Burgundy',
          nameFr: 'Ansgarde de Bourgogne',
          marriageYear: '862 (repudiated c. 875)',
          origin: 'Burgundian noblewoman'
        },
        children: [
          { name: 'Louis III', nameFr: 'Louis III', birthDeath: 'c. 864–882', title: 'King of West Francia', becameMonarch: true, monarchId: 329 },
          { name: 'Carloman II', nameFr: 'Carloman II', birthDeath: 'c. 866–884', title: 'King of West Francia', becameMonarch: true, monarchId: 330 }
        ]
      },
      {
        spouse: {
          name: 'Adelaide of Paris',
          nameFr: 'Adélaïde de Frioul',
          marriageYear: '875',
          origin: 'Daughter of Adalard of Paris'
        },
        children: [
          { name: 'Ermentrude', nameFr: 'Ermentrude', birthDeath: 'c. 875–?' },
          { name: 'Charles III the Simple', nameFr: 'Charles III le Simple', birthDeath: '879–929', title: 'King of West Francia (born posthumously)', becameMonarch: true, monarchId: 333 }
        ]
      }
    ]
  },
  // 329. Louis III (879–882)
  {
    monarchId: 329,
    monarchName: 'Louis III',
    house: 'Carolingian',
    parents: {
      father: { name: 'Louis II the Stammerer', monarchId: 328, title: 'King of West Francia' },
      mother: { name: 'Ansgarde of Burgundy', title: 'Queen of West Francia' }
    },
    unions: [],
    bioSummary: 'Died unmarried around age eighteen in a riding accident at Saint-Denis; his brother Carloman II became sole king.'
  },
  // 330. Carloman II (882–884)
  {
    monarchId: 330,
    monarchName: 'Carloman II',
    house: 'Carolingian',
    parents: {
      father: { name: 'Louis II the Stammerer', monarchId: 328, title: 'King of West Francia' },
      mother: { name: 'Ansgarde of Burgundy', title: 'Queen of West Francia' }
    },
    unions: [],
    bioSummary: 'Died childless at age eighteen after a hunting accident; West Frankish nobles invited his cousin Emperor Charles the Fat to rule.'
  },
  // 331. Charles the Fat (884–888)
  {
    monarchId: 331,
    monarchName: 'Charles the Fat',
    house: 'Carolingian',
    parents: {
      father: { name: 'Louis the German', title: 'King of East Francia (son of Louis the Pious)' },
      mother: { name: 'Hemma of Altdorf', title: 'Queen of East Francia' }
    },
    unions: [
      {
        spouse: {
          name: 'Richardis of Swabia (Saint Richardis)',
          nameFr: 'Richarde de Souabe',
          marriageYear: '862',
          origin: 'Daughter of Count Erchanger of Nordgau',
          notes: 'Founded Andlau Abbey; marriage remained childless'
        },
        children: []
      }
    ],
    otherChildren: [
      { name: 'Bernard', nameFr: 'Bernard', birthDeath: 'c. 876–891', notes: 'Illegitimate son whom Charles failed to have legitimized as imperial heir' }
    ],
    bioSummary: 'Last ruler to briefly unite the entire Carolingian Empire; deposed in November 887, leading to the permanent split of France and Germany.'
  },
  // 332. Odo (888–898)
  {
    monarchId: 332,
    monarchName: 'Odo',
    house: 'Robertian',
    parents: {
      father: { name: 'Robert the Strong', title: 'Margrave of Neustria (founder of the Robertian house)' },
      mother: { name: 'Adelaide of Tours', title: 'Countess of Tours' }
    },
    unions: [
      {
        spouse: {
          name: 'Théodrate of Troyes',
          nameFr: 'Théodrade de Troyes',
          marriageYear: 'c. 881',
          origin: 'Frankish noblewoman'
        },
        children: [
          { name: 'Raoul', nameFr: 'Raoul', notes: 'Died young' },
          { name: 'Arnulf', nameFr: 'Arnoul', notes: 'Died young' }
        ]
      }
    ],
    bioSummary: 'Hero of the Siege of Paris (885–886); died without surviving heirs and urged nobles to recognize the Carolingian Charles III the Simple, while his brother Robert I carried forward the Robertian/Capetian line.'
  },
  // 333. Charles III the Simple (898–922)
  {
    monarchId: 333,
    monarchName: 'Charles III the Simple',
    house: 'Carolingian',
    parents: {
      father: { name: 'Louis II the Stammerer', monarchId: 328, title: 'King of West Francia' },
      mother: { name: 'Adelaide of Paris', title: 'Queen of West Francia' }
    },
    unions: [
      {
        spouse: {
          name: 'Frederuna',
          nameFr: 'Frédérune',
          marriageYear: '907',
          origin: 'Lotharingian noblewoman'
        },
        children: [
          { name: 'Ermentrude', nameFr: 'Ermentrude', birthDeath: 'c. 908–?' },
          { name: 'Gisela', nameFr: 'Gisèle', notes: 'Traditionally linked with the Treaty of Saint-Clair-sur-Epte with Rollo of Normandy' }
        ]
      },
      {
        spouse: {
          name: 'Eadgifu of Wessex',
          nameFr: 'Edwige de Wessex',
          marriageYear: '919',
          origin: 'Daughter of King Edward the Elder of England & granddaughter of Alfred the Great',
          notes: 'Fled to England with young Louis IV after Charles was imprisoned in 923'
        },
        children: [
          { name: 'Louis IV d\'Outremer', nameFr: 'Louis IV d\'Outremer', birthDeath: '920–954', title: 'King of West Francia', becameMonarch: true, monarchId: 336 }
        ]
      }
    ]
  },
  // 334. Robert I (922–923)
  {
    monarchId: 334,
    monarchName: 'Robert I',
    house: 'Robertian',
    parents: {
      father: { name: 'Robert the Strong', title: 'Margrave of Neustria' },
      mother: { name: 'Adelaide of Tours', title: 'Countess of Tours' }
    },
    unions: [
      {
        spouse: {
          name: 'Aelis',
          nameFr: 'Aélis',
          origin: 'Frankish noblewoman'
        },
        children: [
          { name: 'Adela', nameFr: 'Adèle', birthDeath: 'c. 895–931', title: 'Countess of Vermandois' }
        ]
      },
      {
        spouse: {
          name: 'Beatrice of Vermandois',
          nameFr: 'Béatrice de Vermandois',
          marriageYear: 'c. 895',
          origin: 'Daughter of Herbert I, Count of Vermandois (Carolingian descent)'
        },
        children: [
          { name: 'Emma of France', nameFr: 'Emma de France', birthDeath: 'c. 894–934', title: 'Queen of West Francia (wife of King Rudolph)' },
          { name: 'Hugh the Great', nameFr: 'Hugues le Grand', birthDeath: '898–956', title: 'Duke of the Franks (father of Hugh Capet)' }
        ]
      }
    ],
    bioSummary: 'Younger brother of King Odo and direct paternal grandfather of Hugh Capet.'
  },
  // 335. Rudolph (923–936)
  {
    monarchId: 335,
    monarchName: 'Rudolph',
    house: 'Bosonid',
    parents: {
      father: { name: 'Richard the Justiciar', title: 'Duke of Burgundy' },
      mother: { name: 'Adelaide of Auxerre', title: 'Duchess of Burgundy' }
    },
    unions: [
      {
        spouse: {
          name: 'Emma of France',
          nameFr: 'Emma de France',
          marriageYear: '921',
          origin: 'Daughter of King Robert I of France',
          notes: 'Active warrior queen who personally commanded forces defending Laon'
        },
        children: [
          { name: 'Louis', nameFr: 'Louis', birthDeath: '934', notes: 'Died in infancy' }
        ]
      }
    ],
    bioSummary: 'Died without surviving heirs in 936; Duke Hugh the Great recalled the Carolingian heir Louis IV from England.'
  },
  // 336. Louis IV (936–954)
  {
    monarchId: 336,
    monarchName: 'Louis IV',
    house: 'Carolingian',
    parents: {
      father: { name: 'Charles III the Simple', monarchId: 333, title: 'King of West Francia' },
      mother: { name: 'Eadgifu of Wessex', title: 'Queen of West Francia' }
    },
    unions: [
      {
        spouse: {
          name: 'Gerberga of Saxony',
          nameFr: 'Gerberge de Saxe',
          marriageYear: '939',
          origin: 'Daughter of King Henry the Fowler & sister of Emperor Otto the Great',
          notes: 'Capable regent who preserved the Carolingian throne for her young son Lothair'
        },
        children: [
          { name: 'Lothair', nameFr: 'Lothaire', birthDeath: '941–986', title: 'King of West Francia', becameMonarch: true, monarchId: 337 },
          { name: 'Matilda of France', nameFr: 'Mathilde de France', birthDeath: '943–992', title: 'Queen of Burgundy' },
          { name: 'Charles of Lower Lorraine', nameFr: 'Charles de Basse-Lotharingie', birthDeath: '953–993', title: 'Duke of Lower Lorraine (Carolingian claimant in 987)' }
        ]
      }
    ]
  },
  // 337. Lothair (954–986)
  {
    monarchId: 337,
    monarchName: 'Lothair',
    house: 'Carolingian',
    parents: {
      father: { name: 'Louis IV', monarchId: 336, title: 'King of West Francia' },
      mother: { name: 'Gerberga of Saxony', title: 'Queen of West Francia' }
    },
    unions: [
      {
        spouse: {
          name: 'Emma of Italy',
          nameFr: 'Emma d\'Italie',
          marriageYear: '965',
          origin: 'Daughter of King Lothair II of Italy and Saint Adelaide of Italy'
        },
        children: [
          { name: 'Louis V', nameFr: 'Louis V le Fainéant', birthDeath: 'c. 967–987', title: 'Last Carolingian King of West Francia', becameMonarch: true, monarchId: 338 },
          { name: 'Odo', nameFr: 'Eudes', birthDeath: 'c. 970–c. 986', title: 'Canon of Reims' }
        ]
      }
    ]
  },
  // 338. Louis V (986–987)
  {
    monarchId: 338,
    monarchName: 'Louis V',
    house: 'Carolingian',
    parents: {
      father: { name: 'Lothair', monarchId: 337, title: 'King of West Francia' },
      mother: { name: 'Emma of Italy', title: 'Queen of West Francia' }
    },
    unions: [
      {
        spouse: {
          name: 'Adelaide-Blanche of Anjou',
          nameFr: 'Adélaïde d\'Anjou',
          marriageYear: '982 (annulled 984)',
          origin: 'Daughter of Fulk II, Count of Anjou',
          notes: 'Much older than Louis; left him after two turbulent years in Aquitaine'
        },
        children: []
      }
    ],
    bioSummary: 'Died childless in a hunting accident near Senlis in May 987; French nobles bypassed his uncle Charles of Lorraine to elect Hugh Capet.'
  },
  // 339. Hugh Capet (987–996)
  {
    monarchId: 339,
    monarchName: 'Hugh Capet',
    house: 'Capet',
    parents: {
      father: { name: 'Hugh the Great', title: 'Duke of the Franks (son of King Robert I)' },
      mother: { name: 'Hedwig of Saxony', title: 'Duchess of the Franks (sister of Emperor Otto the Great)' }
    },
    unions: [
      {
        spouse: {
          name: 'Adelaide of Aquitaine',
          nameFr: 'Adélaïde d\'Aquitaine',
          marriageYear: '969',
          origin: 'Daughter of William III, Duke of Aquitaine',
          notes: 'Trusted political advisor and first Capetian Queen of the Franks'
        },
        children: [
          { name: 'Gisela', nameFr: 'Gisèle', birthDeath: 'c. 970–c. 1002', title: 'Countess of Ponthieu' },
          { name: 'Hedwig', nameFr: 'Edwige', birthDeath: 'c. 970–after 1013', title: 'Countess of Mons' },
          { name: 'Robert II the Pious', nameFr: 'Robert II le Pieux', birthDeath: '972–1031', title: 'King of the Franks', becameMonarch: true, monarchId: 340 }
        ]
      }
    ],
    bioSummary: 'Founder of the Capetian Dynasty, whose male-line descendants ruled France continuously until 1848 (including Valois, Bourbon, and Orléans).'
  },
  // 340. Robert II (996–1031)
  {
    monarchId: 340,
    monarchName: 'Robert II',
    house: 'Capet',
    parents: {
      father: { name: 'Hugh Capet', monarchId: 339, title: 'King of the Franks' },
      mother: { name: 'Adelaide of Aquitaine', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Rozala of Italy (Susanna)',
          nameFr: 'Rozala d\'Italie',
          marriageYear: '988 (repudiated c. 992)',
          origin: 'Daughter of King Berengar II of Italy, Dowager Countess of Flanders'
        },
        children: []
      },
      {
        spouse: {
          name: 'Bertha of Burgundy',
          nameFr: 'Berthe de Bourgogne',
          marriageYear: '996 (annulled 1001)',
          origin: 'Daughter of King Conrad I of Burgundy',
          notes: 'Marriage caused Robert II’s excommunication by Pope Gregory V due to consanguinity'
        },
        children: []
      },
      {
        spouse: {
          name: 'Constance of Arles',
          nameFr: 'Constance d\'Arles',
          marriageYear: 'c. 1003',
          origin: 'Daughter of William I, Count of Provence'
        },
        children: [
          { name: 'Hedwig (Avis)', nameFr: 'Adélaïde (Hedwige)', birthDeath: 'c. 1003–after 1063', title: 'Countess of Auxerre' },
          { name: 'Hugh Magnus', nameFr: 'Hugues de France', birthDeath: '1007–1025', title: 'Co-King of France (died young before his father)' },
          { name: 'Henry I', nameFr: 'Henri Ier', birthDeath: '1008–1060', title: 'King of the Franks', becameMonarch: true, monarchId: 341 },
          { name: 'Adela of France', nameFr: 'Adèle de France', birthDeath: '1009–1079', title: 'Countess of Flanders (mother of Matilda, Queen of England)' },
          { name: 'Robert I of Burgundy', nameFr: 'Robert Ier de Bourgogne', birthDeath: '1011–1076', title: 'Duke of Burgundy (founder of the Capetian House of Burgundy)' }
        ]
      }
    ]
  },
  // 341. Henry I (1031–1060)
  {
    monarchId: 341,
    monarchName: 'Henry I',
    house: 'Capet',
    parents: {
      father: { name: 'Robert II', monarchId: 340, title: 'King of the Franks' },
      mother: { name: 'Constance of Arles', title: 'Queen of the Franks' }
    },
    unions: [
      {
        spouse: {
          name: 'Matilda of Frisia',
          nameFr: 'Mathilde de Frise',
          marriageYear: '1034 (died 1044)',
          origin: 'Niece of Holy Roman Emperor Henry III'
        },
        children: []
      },
      {
        spouse: {
          name: 'Anne of Kiev',
          nameFr: 'Anne de Kiev',
          marriageYear: '1051',
          origin: 'Daughter of Yaroslav the Wise, Grand Prince of Kiev',
          notes: 'Highly educated queen who signed royal charters in Cyrillic and served as regent for Philip I'
        },
        children: [
          { name: 'Philip I', nameFr: 'Philippe Ier', birthDeath: '1052–1108', title: 'King of the Franks', becameMonarch: true, monarchId: 201 },
          { name: 'Emma', nameFr: 'Emma', birthDeath: '1054–c. 1109' },
          { name: 'Robert', nameFr: 'Robert', birthDeath: '1055–1060', notes: 'Died in childhood' },
          { name: 'Hugh of Vermandois', nameFr: 'Hugues de Vermandois', birthDeath: '1057–1101', title: 'Count of Vermandois & leader in the First Crusade' }
        ]
      }
    ]
  }
];
