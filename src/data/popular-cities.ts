import { Lang, StopCategory } from "@/types/trip";

export interface PopularSpotSeed {
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  category: StopCategory;
  neighborhood: Record<Lang, string>;
  description: Record<Lang, string>;
  photoTip: Record<Lang, string>;
  durationMinutes: number;
  cost: number;
  lat: number;
  lng: number;
  landmarkQuery: string;
  isNightHighlight?: boolean;
}

export interface PopularCitySeed {
  aliases: string[];
  name: Record<Lang, string>;
  editionLabel: Record<Lang, string>;
  country: Record<Lang, string>;
  lat: number;
  lng: number;
  coverLandmarkQuery: string;
  season: Record<Lang, string>;
  defaultBudget: number;
  spots: PopularSpotSeed[];
}

type CompactSpot = [
  zhTitle: string,
  enTitle: string,
  deTitle: string,
  category: StopCategory,
  lat: number,
  lng: number,
  durationMin: number,
  cost: number,
  landmarkQuery: string,
  zhDesc: string,
  enDesc: string,
  deDesc: string,
  isNight?: boolean
];

function expandSpots(city: Record<Lang, string>, list: CompactSpot[]): PopularSpotSeed[] {
  return list.map(
    ([
      zhTitle,
      enTitle,
      deTitle,
      category,
      lat,
      lng,
      durationMinutes,
      cost,
      landmarkQuery,
      zhDesc,
      enDesc,
      deDesc,
      isNight,
    ]) => ({
      title: { zh: zhTitle, en: enTitle, de: deTitle },
      subtitle: {
        zh: `${city.zh}必去热门地标`,
        en: `${city.en} Must-See Highlight`,
        de: `${city.de} Top-Sehenswürdigkeit`,
      },
      category,
      neighborhood: city,
      description: { zh: zhDesc, en: enDesc, de: deDesc },
      photoTip: {
        zh: isNight
          ? "强烈建议傍晚蓝调时刻或入夜亮灯后打卡，灯海与城市天际线氛围拉满。"
          : category === "museum"
          ? "馆藏极其丰富建议提前官网实名预约，先拍宏伟建筑外观与挑高中庭。"
          : "上午顺光或日落前 1 小时最出片，建议错峰前往收获绝佳全景机位。",
        en: isNight
          ? "Best experienced at sunset or blue hour when the skyline and neon illuminations glow."
          : category === "museum"
          ? "Pre-book timed tickets online and photograph the grand architectural facade and atrium."
          : "Visit early morning or golden hour for clean lighting and iconic panoramic framing.",
        de: isNight
          ? "Am schönsten zum Sonnenuntergang oder zur blauen Stunde im leuchtenden Abendlicht."
          : category === "museum"
          ? "Online-Zeitfenster vorab buchen – Fassade und lichtdurchflutetes Atrium lohnen sich besonders."
          : "Frühmorgens oder in der goldenen Stunde gelingen die klarsten Aufnahmen ohne Gedränge.",
      },
      durationMinutes,
      cost,
      lat,
      lng,
      landmarkQuery,
      isNightHighlight: Boolean(isNight),
    })
  );
}

export const POPULAR_CITIES: PopularCitySeed[] = [
  // ==================== 1. NEW YORK ====================
  {
    aliases: ["纽约", "new york", "nyc", "manhattan"],
    name: { zh: "纽约", en: "New York", de: "New York" },
    editionLabel: { zh: "纽约热门地标全览", en: "NEW YORK ICONIC CLASSICS", de: "NEW YORK KLASSIKER" },
    country: { zh: "美国", en: "United States", de: "USA" },
    lat: 40.758,
    lng: -73.9855,
    coverLandmarkQuery: "Empire State Building",
    season: { zh: "4月-6月 / 9月-11月（气候最舒适）", en: "Apr–Jun / Sep–Nov", de: "Apr–Jun / Sep–Nov" },
    defaultBudget: 15000,
    spots: expandSpots({ zh: "纽约", en: "New York", de: "New York" }, [
      ["自由女神像 & 自由岛渡轮", "Statue of Liberty & Ferry", "Freiheitsstatue & Fähre", "sight", 40.6892, -74.0445, 135, 190, "Statue of Liberty", "美国最具代表性的自由象征！建议乘早班官方渡轮登岛近距离仰望女神像，回程甲板还可拍曼哈顿下城天际线。", "America's iconic symbol of freedom—catch the early ferry to Liberty Island with dramatic Lower Manhattan skyline views on the return.", "Das weltberühmte Symbol der Freiheit – mit der Morgenfähre zur Liberty Island samt Blick auf die Skyline von Manhattan."],
      ["华尔街 & 华尔街铜牛", "Wall Street & Charging Bull", "Wall Street & Charging Bull", "walk", 40.7056, -74.0134, 60, 0, "Charging Bull", "打卡世界金融中心纽交所门头、三一教堂与全网必摸的华尔街铜牛雕塑。", "Walk the heart of global finance past the New York Stock Exchange, Trinity Church, and the iconic Charging Bull.", "Spaziere durch das weltweite Finanzzentrum vorbei an der Börse, Trinity Church und dem berühmten Charging Bull."],
      ["9·11 国家纪念博物馆 & 世贸中心", "9/11 Memorial & One World Trade Center", "9/11 Memorial & One World Trade Center", "museum", 40.7115, -74.0134, 90, 220, "National September 11 Memorial & Museum", "在双子塔原址方形瀑布纪念池前静默缅怀，并打卡旁边极具未来感的白色飞鸟车站 Oculus。", "Reflect beside the twin cascading memorial pools and step inside Calatrava's soaring white Oculus transit hall.", "Gedenkstätte an den Zwillingswasserfällen direkt neben dem futuristischen weißen Oculus-Bauwerk."],
      ["DUMBO 网红机位 & 布鲁克林大桥", "DUMBO & Brooklyn Bridge Walk", "DUMBO & Brooklyn Bridge", "sight", 40.7033, -73.9895, 90, 0, "Brooklyn Bridge", "全网刷屏的 Water St & Washington St 曼哈顿大桥桥洞机位，随后步行走过百年布鲁克林大桥返回曼哈顿看落日。", "Capture the iconic Washington Street bridge-framing view in DUMBO, then stroll across historic Brooklyn Bridge toward Manhattan.", "Der berühmte Fotospot an der Washington Street in DUMBO, gefolgt vom Spaziergang über die Brooklyn Bridge.", true],
      ["帝国大厦 86 层观景台", "Empire State Building Observatory", "Empire State Building", "sight", 40.7484, -73.9857, 90, 320, "Empire State Building", "《西雅图不眠夜》经典取景地！强烈建议日落前 1 小时登顶 86 层露天观景台，一次收割夕阳与百万夜景。", "New York's timeless Art Deco skyscraper—ascend the 86th-floor open deck an hour before sunset for golden hour into city lights.", "New Yorks berühmtestes Art-Déco-Wahrzeichen – ideal eine Stunde vor Sonnenuntergang für Abendrot und Lichtermeer.", true],
      ["时代广场", "Times Square", "Times Square", "sight", 40.758, -73.9855, 75, 0, "Times Square", "「世界十字路口」！坐上标志性红色大台阶俯瞰巨型霓虹广告屏与百老汇车水马龙，夜晚氛围最为震撼。", "The Crossroads of the World—sit atop the red TKTS steps surrounded by towering neon billboards and Broadway energy at night.", "Die leuchtende Kreuzung der Welt: Von den roten Stufen erlebst du abends das volle Broadway- und Neon-Spektakel.", true],
      ["洛克菲勒中心 & 巨石之巅观景台", "Rockefeller Center & Top of the Rock", "Rockefeller Center & Top of the Rock", "sight", 40.7587, -73.9787, 90, 290, "Rockefeller Center", "拍摄帝国大厦与中央公园同框的最佳高空机位，也是经典第五大道地标广场。", "The single best observation deck in Manhattan for photographing the Empire State Building and Central Park together.", "Die beste Aussichtsplattform Manhattans, um Empire State Building und Central Park gleichzeitig zu fotografieren."],
      ["第五大道 & 纽约公共图书馆", "Fifth Avenue & New York Public Library", "Fifth Avenue & Public Library", "walk", 40.7532, -73.9822, 75, 0, "New York Public Library Main Branch", "打卡《后天》取景地纽约公共图书馆玫瑰阅览室与圣帕特里克大教堂，漫步全球最著名商业大道。", "Visit the grand Rose Main Reading Room inside the New York Public Library and St. Patrick's Cathedral along Fifth Avenue.", "Besuche den prachtvollen Lesesaal der Public Library und die St. Patrick's Cathedral entlang der Fifth Avenue."],
      ["中央车站", "Grand Central Terminal", "Grand Central Terminal", "sight", 40.7527, -73.9772, 60, 0, "Grand Central Terminal", "《绯闻女孩》开场经典地标，仰望绿松石色星座穹顶、四面黄铜大钟与神奇的回音壁走廊。", "Marvel at the turquoise celestial ceiling, iconic four-faced brass clock, and Whispering Gallery inside this Beaux-Arts landmark.", "Bestaune die türkisfarbene Sternenhimmel-Decke, die berühmte Messinguhr und die Flüstergalerie."],
      ["现代艺术博物馆 MoMA", "Museum of Modern Art (MoMA)", "Museum of Modern Art (MoMA)", "museum", 40.7614, -73.9776, 120, 200, "Museum of Modern Art", "全球现代艺术天花板！直面梵高《星月夜》、莫奈《睡莲》、毕加索《亚维农的少女》与沃霍尔真迹。", "Stand face-to-face with Van Gogh's Starry Night, Monet's Water Lilies, Picasso, and Warhol in the world's premier modern art museum.", "Weltberühmte Moderne Kunst: Van Goghs ‚Sternennacht‘, Monet, Picasso und Andy Warhol unter einem Dach."],
      ["大都会艺术博物馆", "The Metropolitan Museum of Art", "Metropolitan Museum of Art", "museum", 40.7794, -73.9632, 150, 210, "Metropolitan Museum of Art", "世界四大博物馆之一，横跨五千年人类文明——必看埃及丹铎神庙、欧洲名画厅与苏州庭院明轩。", "One of the world's greatest encyclopedic museums, featuring the ancient Egyptian Temple of Dendur, European masters, and classical galleries.", "Eines der größten Museen der Welt mit dem antiken ägyptischen Dendur-Tempel und europäischen Meisterwerken."],
      ["中央公园", "Central Park", "Central Park", "nature", 40.7711, -73.9742, 105, 0, "Central Park", "曼哈顿核心的巨型绿色心脏，打卡贝塞斯达喷泉、弓桥、草莓园与摩天楼环抱的大草坪。", "Stroll Manhattan's beloved green oasis past Bethesda Fountain, Bow Bridge, Sheep Meadow, and skyline-framed lakes.", "Manhattans grüne Lunge mit Bethesda Fountain, Bow Bridge und weiten Wiesen vor der Wolkenkratzer-Kulisse."],
      ["高线公园 & 小岛公园", "The High Line & Little Island", "High Line & Little Island", "walk", 40.748, -74.0048, 90, 0, "High Line", "废弃高架铁路改造的空中花园步道，一路逛到切尔西市场美食厅与哈德逊河上郁金香造型的悬浮小岛公园。", "Walk the elevated railway garden above Chelsea to Chelsea Market and the futuristic floating tulip-shaped park at Little Island.", "Der begrünte Hochbahn-Park über Chelsea bis zum Chelsea Market und dem schwebenden Park Little Island."],
    ]),
  },

  // ==================== 2. LONDON ====================
  {
    aliases: ["伦敦", "london"],
    name: { zh: "伦敦", en: "London", de: "London" },
    editionLabel: { zh: "伦敦必去经典全览", en: "LONDON ROYAL CLASSICS", de: "LONDON KLASSIKER" },
    country: { zh: "英国", en: "United Kingdom", de: "Großbritannien" },
    lat: 51.5072,
    lng: -0.1276,
    coverLandmarkQuery: "Big Ben",
    season: { zh: "5月-9月", en: "May–Sep", de: "Mai–Sep" },
    defaultBudget: 15000,
    spots: expandSpots({ zh: "伦敦", en: "London", de: "London" }, [
      ["大本钟 & 威斯敏斯特宫", "Big Ben & Houses of Parliament", "Big Ben & Parlament", "sight", 51.5007, -0.1246, 75, 0, "Big Ben", "伦敦头号明信片！在威斯敏斯特桥与泰晤士河畔拍摄大本钟、哥特议会大厦与红色双层巴士经典同框。", "London's defining Gothic Revival skyline—walk Westminster Bridge to frame Big Ben alongside red double-decker buses.", "Londons ikonische Skyline an der Themse – perfekt von der Westminster Bridge mit roten Doppeldeckerbussen."],
      ["威斯敏斯特大教堂", "Westminster Abbey", "Westminster Abbey", "sight", 51.4993, -0.1273, 90, 260, "Westminster Abbey", "千年英国王室加冕与国葬圣地，牛顿、达尔文、狄更斯长眠于此，哥特穹顶雕刻无与伦比。", "Britain's royal coronation church for 1,000 years, final resting place of Newton, Darwin, and monarchs.", "Seit 1.000 Jahren Krönungskirche der britischen Monarchen und Ruhestätte von Newton und Darwin."],
      ["伦敦眼", "London Eye", "London Eye", "sight", 51.5033, -0.1195, 75, 290, "London Eye", "泰晤士河南岸标志性巨型摩天轮，傍晚登舱 30 分钟缓缓俯瞰大本钟、圣保罗大教堂与全城落日。", "Ride the Thames-side giant observation wheel at golden hour for sweeping 360° views over Parliament and London.", "Genieße aus 135 Metern Höhe den 360°-Panoramablick über Themse, Parlament und die Skyline von London.", true],
      ["白金汉宫 & 圣詹姆斯公园", "Buckingham Palace & St. James's Park", "Buckingham Palace & St. James's Park", "sight", 51.5014, -0.1419, 90, 0, "Buckingham Palace", "观看经典的皇家熊皮帽禁卫军换岗仪式，穿过天鹅游弋的圣詹姆斯公园感受英伦皇家气派。", "Watch the iconic Changing of the Guard outside the British monarch's official residence and stroll leafy St. James's Park.", "Erlebe die berühmte Wachablösung am Palast und spaziere durch den königlichen St. James's Park."],
      ["大英博物馆", "British Museum", "British Museum", "museum", 51.5194, -0.127, 150, 0, "British Museum", "免费参观世界四大博物馆之首！必看罗塞塔石碑、帕特农神庙雕塑、埃及木乃伊馆与绝美玻璃网格中庭。", "Free access to humanity's greatest treasures: Rosetta Stone, Parthenon Sculptures, Egyptian galleries, and the Great Court.", "Kostenloser Eintritt zu Weltkulturschätzen wie dem Stein von Rosette und dem glasüberdachten Great Court."],
      ["国家美术馆 & 特拉法加广场", "National Gallery & Trafalgar Square", "National Gallery & Trafalgar Square", "museum", 51.5089, -0.1283, 105, 0, "National Gallery", "免费欣赏梵高《向日葵》、达·芬奇、莫奈与透纳传世名画，门外即是狮子铜像守卫的特拉法加广场。", "Free admission to Van Gogh's Sunflowers, Da Vinci, Monet, and Turner overlooking grand Trafalgar Square.", "Kostenlos zu Van Goghs ‚Sonnenblumen‘, Da Vinci und Monet direkt am berühmten Trafalgar Square."],
      ["伦敦塔", "Tower of London", "Tower of London", "sight", 51.5081, -0.0759, 120, 310, "Tower of London", "近千年历史的泰晤士河畔王室城堡，亲眼观赏绝世无双的英国皇冠珠宝与守塔乌鸦。", "Explore the 1,000-year-old royal fortress housing the dazzling British Crown Jewels and Yeoman Warders.", "Die tausendjährige königliche Festung mit den berühmten britischen Kronjuwelen."],
      ["伦敦塔桥", "Tower Bridge", "Tower Bridge", "sight", 51.5055, -0.0754, 60, 0, "Tower Bridge", "维多利亚时代双塔蓝色悬索桥，走上桥面吹泰晤士河风或在南岸草坪拍绝美全景。", "Cross London's iconic Victorian bascule bridge and capture panoramic shots from the South Bank promenade.", "Überquere Londons berühmteste viktorianische Klappbrücke mit Panoramablick vom Südufer.", true],
      ["博罗市场", "Borough Market", "Borough Market", "food", 51.5055, -0.091, 75, 160, "Borough Market", "伦敦最火百年美食市集！现做海鲜烩饭、网红草莓巧克力、手工油封鸭卷与生蚝一站式满足。", "London's celebrated historic food market—feast on paella, duck confit wraps, artisan cheeses, and fresh pastries.", "Londons berühmtester Gourmet-Markt mit Paella, frischen Spezialitäten und historischem Flair."],
      ["圣保罗大教堂 & 千禧桥", "St Paul's Cathedral & Millennium Bridge", "St Paul's Cathedral & Millennium Bridge", "sight", 51.5138, -0.0984, 90, 210, "St Paul's Cathedral", "漫步千禧桥正对宏伟巴洛克圆顶拍照，进教堂体验神奇耳语廊并登顶俯瞰泰晤士河。", "Walk Millennium Bridge straight toward Wren's grand baroque dome and climb to the Golden Gallery.", "Spaziere über die Millennium Bridge direkt auf die mächtige Kuppel der St Paul's Cathedral zu."],
      ["自然历史博物馆", "Natural History Museum", "Natural History Museum", "museum", 51.4967, -0.1764, 105, 0, "Natural History Museum, London", "「自然大教堂」般震撼的维多利亚建筑！中庭悬吊巨型蓝鲸骨架，恐龙展厅老少皆宜且免费开放。", "Marvel at the cathedral-like terracotta Hintze Hall with its suspended blue whale skeleton and dinosaur galleries.", "Beeindruckende Architektur mit dem riesigen Blauwal-Skelett in der Haupthalle – Eintritt frei."],
      ["诺丁山 & 摄政街夜景", "Notting Hill & Regent Street", "Notting Hill & Regent Street", "walk", 51.5152, -0.2054, 90, 0, "Portobello Road", "打卡彩色童话排屋与波托贝洛复古市集，傍晚前往弯曲优雅的摄政街欣赏复古英伦街灯。", "Wander pastel-colored houses along Portobello Road before strolling the sweeping curved facades of Regent Street at dusk.", "Bunte Häuserzeilen an der Portobello Road und anschließend Abendstimmung auf der eleganten Regent Street.", true],
    ]),
  },

  // ==================== 3. ROME ====================
  {
    aliases: ["罗马", "rome", "rom"],
    name: { zh: "罗马", en: "Rome", de: "Rom" },
    editionLabel: { zh: "罗马永恒经典全览", en: "ROME ETERNAL CLASSICS", de: "ROM EWIGE KLASSIKER" },
    country: { zh: "意大利", en: "Italy", de: "Italien" },
    lat: 41.8967,
    lng: 12.4822,
    coverLandmarkQuery: "Colosseum",
    season: { zh: "4月-6月 / 9月-10月", en: "Apr–Jun / Sep–Oct", de: "Apr–Jun / Sep–Okt" },
    defaultBudget: 13500,
    spots: expandSpots({ zh: "罗马", en: "Rome", de: "Rom" }, [
      ["罗马斗兽场", "Colosseum", "Kolosseum", "sight", 41.8902, 12.4922, 120, 165, "Colosseum", "世界新七大奇迹！走进两千年古罗马角斗场遗址感受帝国雄浑气魄（务必提前官网抢票）。", "Step inside Rome's iconic 2,000-year-old amphitheater—one of the New Seven Wonders of the World.", "Das 2.000 Jahre alte Amphitheater zählt zu den Neuen Sieben Weltwundern – unbedingt vorab buchen."],
      ["古罗马广场 & 帕拉蒂尼山", "Roman Forum & Palatine Hill", "Forum Romanum & Palatin", "sight", 41.8925, 12.4853, 105, 0, "Roman Forum", "紧邻斗兽场的古罗马政治商业心脏，登上帕拉蒂尼山俯瞰宏伟废墟与凯旋门全景。", "Explore the ruins of ancient Rome's civic heart and climb Palatine Hill for sweeping views over the Forum.", "Spaziere durch die antiken Ruinen des politischen Zentrums Roms bis hinauf auf den Palatin."],
      ["威尼斯广场 & 祖国祭坛", "Piazza Venezia & Altare della Patria", "Piazza Venezia & Monumento", "sight", 41.8947, 12.4831, 60, 0, "Victor Emmanuel II Monument", "纯白大理石「结婚蛋糕」巨型纪念碑，可乘全景电梯登顶俯瞰整个罗马古迹天际线。", "Admire the gleaming white marble Vittoriano monument and ride the glass lift for 360° views of ancient Rome.", "Das monumentale weiße Marmordenkmal mit Panoramalift über die Dächer und Ruinen Roms."],
      ["特雷维喷泉（许愿池）", "Trevi Fountain", "Trevi-Brunnen", "sight", 41.9009, 12.4833, 60, 0, "Trevi Fountain", "罗马最浪漫的巴洛克雕塑喷泉！背对许愿池右手过左肩抛硬币许下重返罗马的心愿。", "Toss a coin over your left shoulder into Rome's dazzling Baroque fountain to ensure your return to the Eternal City.", "Wirf eine Münze über die linke Schulter in Roms berühmtesten Barockbrunnen.", true],
      ["万神殿", "Pantheon", "Pantheon", "sight", 41.8986, 12.4769, 60, 40, "Pantheon, Rome", "两千年不倒的古罗马建筑奇迹，正午阳光穿过 9 米露天穹顶圆孔洒下神圣光柱。", "Gaze up at the world's largest unreinforced concrete dome and its open sky oculus illuminated by midday sunlight.", "Die gewaltige 2.000 Jahre alte Kuppel mit ihrem offenen Lichtauge (Oculus)."],
      ["纳沃纳广场 & 四河喷泉", "Piazza Navona", "Piazza Navona", "walk", 41.8992, 12.4731, 75, 0, "Piazza Navona", "古罗马竞技场遗址改建的椭圆形巴洛克广场，欣赏贝尼尼杰作四河喷泉并享用意式晚餐与手工冰淇淋。", "Stroll Rome's grandest baroque piazza anchored by Bernini's Fountain of the Four Rivers, lively cafes, and gelato.", "Roms schönster Barockplatz mit Berninis Vierströmebrunnen, Straßenkünstlern und Trattorien.", true],
      ["西班牙广场 & 破船喷泉", "Spanish Steps & Piazza di Spagna", "Spanische Treppe", "walk", 41.9057, 12.4823, 60, 0, "Spanish Steps", "《罗马假日》赫本同款取景地！登上 135 级优雅台阶俯瞰奢华时尚老街。", "Visit the famous 135 travertine steps from Roman Holiday rising above Bernini's Barcaccia Fountain.", "Die legendäre Freitreppe aus ‚Ein Herz und eine Krone‘ über dem Barcaccia-Brunnen."],
      ["梵蒂冈博物馆 & 西斯廷教堂", "Vatican Museums & Sistine Chapel", "Vatikanische Museen & Sixtinische Kapelle", "museum", 41.9065, 12.4536, 150, 220, "Vatican Museums", "直面米开朗基罗旷世壁画《创世纪》《最后的审判》、拉斐尔画室与绝美双螺旋楼梯。", "Experience Michelangelo's Sistine Chapel ceiling, the Raphael Rooms, Gallery of Maps, and the iconic spiral staircase.", "Bestaune Michelangelos Deckenfresko in der Sixtinischen Kapelle, die Stanzen des Raffael und die berühmte Wendeltreppe."],
      ["圣彼得大教堂 & 圣彼得广场", "St. Peter's Basilica & Square", "Petersdom & Petersplatz", "sight", 41.9022, 12.4539, 105, 80, "St. Peter's Basilica", "世界最大教堂，瞻仰米开朗基罗《圣殇》雕塑并强烈推荐登顶穹顶俯瞰钥匙形广场。", "Enter Christendom's grandest basilica to see Michelangelo's Pietà and climb the dome over Bernini's keyhole square.", "Die größte Kirche der Welt mit Michelangelos Pietà und dem weltberühmten Blick von der Kuppel."],
      ["圣天使堡 & 圣天使桥日落", "Castel Sant'Angelo & Bridge", "Engelsburg & Engelsbrücke", "sight", 41.9031, 12.4663, 75, 120, "Castel Sant'Angelo", "十二尊天使雕像护送的台伯河古桥，登古堡天台看梵蒂冈圆顶绝美金色晚霞。", "Cross angel-lined Ponte Sant'Angelo to Hadrian's cylindrical fortress for glowing sunset views toward St. Peter's.", "Über die berühmte Engelsbrücke zur Engelsburg mit traumhaftem Abendblick auf den Petersdom.", true],
    ]),
  },

  // ==================== 4. BARCELONA ====================
  {
    aliases: ["巴塞罗那", "barcelona"],
    name: { zh: "巴塞罗那", en: "Barcelona", de: "Barcelona" },
    editionLabel: { zh: "巴塞罗那高迪经典全览", en: "BARCELONA GAUDÍ & MEDITERRANEAN", de: "BARCELONA GAUDÍ-KLASSIKER" },
    country: { zh: "西班牙", en: "Spain", de: "Spanien" },
    lat: 41.3874,
    lng: 2.1686,
    coverLandmarkQuery: "Sagrada Família",
    season: { zh: "4月-6月 / 9月-10月", en: "Apr–Jun / Sep–Oct", de: "Apr–Jun / Sep–Okt" },
    defaultBudget: 13000,
    spots: expandSpots({ zh: "巴塞罗那", en: "Barcelona", de: "Barcelona" }, [
      ["圣家族大教堂", "Sagrada Família", "Sagrada Família", "sight", 41.4036, 2.1744, 120, 260, "Sagrada Família", "高迪未完成的旷世神作！下午阳光穿过绚丽彩绘玻璃折射出彩虹森林立柱，震撼到失语（务必提前预约）。", "Gaudí's breathtaking unfinished basilica—afternoon sun pours through stained glass painting the forest-like stone columns in rainbow light.", "Gaudís weltberühmtes Meisterwerk: Am Nachmittag tauchen die Buntglasfenster die Steinsäulen in magisches Licht."],
      ["古埃尔公园", "Park Güell", "Park Güell", "nature", 41.4145, 2.1527, 105, 85, "Park Güell", "童话般的彩色马赛克蜥蜴喷泉、姜饼屋与波浪长椅，俯瞰巴塞罗那全城与蔚蓝地中海。", "Wander Gaudí's whimsical mosaic salamander, gingerbread pavilions, and serpentine terrace overlooking the Mediterranean.", "Farbenfrohe Mosaik-Architektur, Märchenhäuser und Panoramablick über Barcelona bis zum Mittelmeer."],
      ["巴特罗之家", "Casa Batlló", "Casa Batlló", "sight", 41.3917, 2.1649, 90, 270, "Casa Batlló", "梦幻海洋与巨龙主题的高迪公寓，波浪陶瓷外墙、龙脊屋顶与沉浸式光影体验极度出片。", "Step inside Gaudí's undulating marine-inspired townhouse crowned by an iridescent dragon-scale roof.", "Gaudís fantasievolles Meeres- und Drachenhaus mit schillernder Keramikfassade am Passeig de Gràcia."],
      ["米拉之家", "Casa Milà (La Pedrera)", "Casa Milà (La Pedrera)", "sight", 41.3954, 2.1619, 90, 220, "Casa Milà", "没有一条直线的奇幻波浪石屋，登上屋顶与外星人武士般的雕塑烟囱群打卡。", "Gaudí's sculptural wave-stone apartment building famed for its surreal rooftop warrior chimneys.", "Ein Bauwerk ohne gerade Linien mit dem legendären Skulpturen-Dach und Blick über die Stadt."],
      ["哥特区 & 巴塞罗那大教堂", "Gothic Quarter & Barcelona Cathedral", "Gotisches Viertel & Kathedrale", "walk", 41.384, 2.1762, 90, 0, "Gothic Quarter, Barcelona", "穿梭两千年罗马城墙与中世纪狭窄石巷，打卡叹息桥、国王广场与宏伟哥特大教堂。", "Lose yourself in atmospheric medieval lanes, Roman walls, Pont del Bisbe, and the towering Gothic Cathedral.", "Mittelalterliche Gassen, römische Stadtmauern, die Seufzerbrücke und die imposante Kathedrale."],
      ["波盖利亚市场 & 兰布拉大道", "La Boqueria Market & La Rambla", "Mercat de la Boqueria & La Rambla", "food", 41.3817, 2.1715, 75, 160, "La Boqueria", "全欧最热闹色彩缤纷的美食市场！伊比利亚现切火腿、海鲜拼盘、鲜榨果汁与西班牙海鲜饭一次吃爽。", "Barcelona's vibrant culinary market along La Rambla packed with Ibérico ham, fresh seafood tapas, and fruit juices.", "Spaniens farbenfrohster Gourmet-Markt mit Jamón Ibérico, frischen Tapas und Obstsäften."],
      ["加泰罗尼亚音乐宫", "Palau de la Música Catalana", "Palau de la Música Catalana", "sight", 41.3876, 2.1753, 75, 140, "Palau de la Música Catalana", "世界文化遗产现代主义音乐殿堂，倒垂太阳彩绘玻璃穹顶美轮美奂，出片率 100%。", "A UNESCO Modernista jewel famous for its dazzling inverted sun stained-glass skylight.", "UNESCO-Welterbe des Modernisme mit einer atemberaubenden gläsernen Sonnenkuppel."],
      ["毕加索博物馆", "Picasso Museum", "Picasso-Museum", "museum", 41.3852, 2.1809, 90, 110, "Museu Picasso", "藏于五座中世纪石砌宫殿中的毕加索青葱岁月真迹殿堂，完整展示大师成名轨迹。", "Housed across five linked medieval stone palaces showcasing over 4,000 formative works by Pablo Picasso.", "In fünf mittelalterlichen Stadtpalästen ruhen über 4.000 Werke aus Picassos frühen Schaffensjahren."],
      ["巴塞罗那海滩日落", "Barceloneta Beach", "Strand Barceloneta", "nature", 41.3784, 2.1925, 75, 0, "Barceloneta Beach", "伴着地中海海风与棕榈树影看金色日落，海边享用一顿正宗西班牙海鲜饭与桑格利亚果酒。", "Unwind along Barcelona's golden Mediterranean beachfront before a sunset paella and sangria dinner.", "Mittelmeer-Flair, Palmen und goldener Sonnenuntergang mit Paella direkt am Meer.", true],
      ["蒙锥克山 & 加泰罗尼亚国家艺术博物馆", "Montjuïc & MNAC Sunset Vista", "Montjuïc & MNAC Panorama", "sight", 41.3687, 2.1536, 90, 95, "Museu Nacional d'Art de Catalunya", "登上蒙锥克山国家宫台阶，将西班牙广场、威尼斯双塔与全城金色夜景尽收眼底。", "Stand on the grand palace terrace of MNAC looking straight down over Plaça d'Espanya at twilight.", "Von den Stufen des Nationalpalasts genießt du den schönsten Abendblick über die Plaça d'Espanya.", true],
    ]),
  },

  // ==================== 5. SINGAPORE ====================
  {
    aliases: ["新加坡", "singapore", "singapur"],
    name: { zh: "新加坡", en: "Singapore", de: "Singapur" },
    editionLabel: { zh: "新加坡花园城市全览", en: "SINGAPORE ICONIC HIGHLIGHTS", de: "SINGAPUR KLASSIKER" },
    country: { zh: "新加坡", en: "Singapore", de: "Singapur" },
    lat: 1.2834,
    lng: 103.8607,
    coverLandmarkQuery: "Gardens by the Bay",
    season: { zh: "全年热带微风（2-4月雨水最少）", en: "Year-round (Driest Feb–Apr)", de: "Ganzjährig (Am trockensten Feb–Apr)" },
    defaultBudget: 9500,
    spots: expandSpots({ zh: "新加坡", en: "Singapore", de: "Singapur" }, [
      ["鱼尾狮公园", "Merlion Park", "Merlion Park", "sight", 1.2868, 103.8545, 60, 0, "Merlion Park", "新加坡最具仪式感的经典地标，错位「接水」打卡并对望滨海湾金沙全景。", "Singapore's quintessential waterfront emblem facing the dramatic Marina Bay Sands skyline.", "Singapurs berühmtestes Wahrzeichen direkt gegenüber der spektakulären Skyline von Marina Bay Sands."],
      ["滨海湾花园（云雾林 · 花穹 · 超级树）", "Gardens by the Bay (Cloud Forest & Supertrees)", "Gardens by the Bay & Supertrees", "nature", 1.2816, 103.8636, 150, 260, "Gardens by the Bay", "小红书刷屏级未来奇观！白天打卡室内 35 米云雾瀑布与空中步道，晚上 19:45 必看免费超级树梦幻灯光秀。", "Explore the misty indoor waterfall inside Cloud Forest and stay for the free 19:45 Supertree Grove light show.", "Futuristische Gewächshäuser mit 35m-Wasserfall und die magische Supertree-Lichtshow am Abend.", true],
      ["滨海湾金沙空中花园", "Marina Bay Sands SkyPark", "Marina Bay Sands SkyPark", "sight", 1.2834, 103.8607, 75, 180, "Marina Bay Sands", "登上 56 层巨船观景台 360° 俯瞰滨海湾花园超级树、新加坡海峡与金融城灯火。", "Ascend the iconic ship-shaped 56th-floor SkyPark for sweeping views over Gardens by the Bay and Marina Bay.", "Von der schiffsförmigen Aussichtsplattform im 56. Stock liegt dir ganz Singapur zu Füßen.", true],
      ["星耀樟宜 · 雨漩涡瀑布", "Jewel Changi Airport Rain Vortex", "Jewel Changi Rain Vortex", "sight", 1.3602, 103.9897, 75, 0, "星耀樟宜", "落地或返程必打卡的全球最美机场森林！40 米室内雨漩涡瀑布与小火车穿行瞬间极度震撼。", "The world's tallest indoor waterfall (40m) framed by a lush terraced rainforest—an unforgettable arrival or departure stop.", "Der weltweit höchste Indoor-Wasserfall (40 m) inmitten eines tropischen Regenwalds direkt am Flughafen."],
      ["圣淘沙岛 & 新加坡环球影城", "Sentosa Island & Universal Studios", "Insel Sentosa & Universal Studios", "sight", 1.254, 103.8238, 180, 460, "Sentosa", "打卡经典旋转地球标志、变形金刚 4D 与天际线斜坡滑车，傍晚逛巴拉望海滩亚洲大陆最南端吊桥。", "Experience thrilling rides at Universal Studios, Skyline Luge, and Palawan Beach's suspension bridge.", "Freizeitinsel mit Universal Studios, tropischen Stränden und Hängebrücke am Palawan Beach."],
      ["福康宁公园 · 网红螺旋树洞", "Fort Canning Park Tree Tunnel", "Fort Canning Park", "nature", 1.2951, 103.8467, 60, 0, "Fort Canning Hill", "小红书新加坡打卡率第一机位！在郁郁葱葱的热带古树下仰拍标志性螺旋石阶「天空之眼」树洞。", "Singapore's #1 viral Instagram spot—photograph the lush greenery framing the iconic spiral staircase tree tunnel.", "Singapurs berühmtester Fotospot: die moosbewachsene Wendeltreppe unter einem grünen Blätterdach."],
      ["旧禧街警察局（彩虹大楼）", "Old Hill Street Police Station", "Old Hill Street Police Station", "sight", 1.2907, 103.848, 45, 0, "Old Hill Street Police Station", "拥有 927 扇彩虹色百叶窗的新古典主义建筑奇观，紧邻克拉码头与福康宁公园，随手拍都是明信片。", "A dazzling Neo-Classical landmark famous for its 927 vibrant rainbow-painted louvered windows.", "Farbenfrohes Wahrzeichen mit 927 regenbogenbunten Fensterläden direkt neben Clarke Quay."],
      ["哈芝巷 & 苏丹回教堂", "Haji Lane & Sultan Mosque", "Haji Lane & Sultan-Moschee", "walk", 1.3008, 103.8591, 75, 0, "Sultan Mosque, Singapore", "甘榜格南核心区！逛彩色涂鸦墙与设计师买手小巷，抬头便是金光闪闪的金色洋葱顶苏丹回教堂。", "Stroll colorful street-art alleys and independent boutiques beside the gleaming golden domes of Sultan Mosque.", "Bunte Street-Art-Gassen im Kampong Glam direkt neben den goldenen Kuppeln der Sultan-Moschee."],
      ["赞美广场 & 新加坡国家美术馆", "CHIJMES & National Gallery Singapore", "CHIJMES & National Gallery", "museum", 1.2952, 103.852, 105, 105, "National Gallery Singapore", "纯白哥特修女院赞美广场（《摘金奇缘》取景地）与东南亚顶级艺术殿堂国家美术馆无缝步行串联。", "Pair the gleaming white Gothic courtyards of CHIJMES with Southeast Asia's premier art museum next door.", "Verbinde den strahlend weißen Klosterkomplex CHIJMES mit Südostasiens größtem Kunstmuseum."],
      ["牛车水 & 佛牙寺龙华院", "Chinatown & Buddha Tooth Relic Temple", "Chinatown & Buddha-Zahn-Tempel", "walk", 1.2815, 103.8443, 90, 100, "Buddha Tooth Relic Temple and Museum", "打卡南洋骑楼老街、朱红唐风佛牙寺与米其林必比登云集的麦士威熟食中心天天海南鸡饭。", "Explore colorful shophouses, the ornate Tang-style temple, and legendary Hainanese chicken rice at Maxwell Food Centre.", "Historische Shophouses, prächtiger Tempel und legendäres Chicken Rice im Maxwell Food Centre."],
      ["新加坡植物园（国家胡姬花园）", "Singapore Botanic Gardens", "Botanischer Garten Singapur", "nature", 1.3138, 103.8159, 90, 75, "Singapore Botanic Gardens", "新加坡首个世界文化遗产！漫步百年热带雨林与全球最大的国家胡姬（兰花）花园，满目苍翠。", "Singapore's UNESCO-listed tropical garden sanctuary home to the dazzling National Orchid Garden.", "Singapurs UNESCO-Weltkulturerbe mit tropischem Regenwald und dem weltberühmten Orchideengarten."],
      ["克拉码头 & 夜间游船", "Clarke Quay Riverside", "Clarke Quay", "food", 1.2906, 103.8465, 90, 220, "Clarke Quay", "彩色南洋老仓库改造的河畔夜生活区，必尝招牌辣椒螃蟹配黄金馒头，顺路乘新加坡河夜游船。", "Dine on iconic Singapore chili crab beside colorful riverside warehouses and cruise the illuminated Singapore River.", "Bunte historische Lagerhäuser am Fluss – ideal für berühmte Chili Crab und eine abendliche Bootsfahrt.", true],
    ]),
  },

  // ==================== 6. BANGKOK ====================
  {
    aliases: ["曼谷", "bangkok"],
    name: { zh: "曼谷", en: "Bangkok", de: "Bangkok" },
    editionLabel: { zh: "曼谷金殿与夜市全览", en: "BANGKOK TEMPLES & NIGHT MARKETS", de: "BANGKOK TEMPEL & MÄRKTE" },
    country: { zh: "泰国", en: "Thailand", de: "Thailand" },
    lat: 13.7563,
    lng: 100.5018,
    coverLandmarkQuery: "Wat Arun",
    season: { zh: "11月-2月（凉季最舒适）", en: "Nov–Feb (Cool Dry Season)", de: "Nov–Feb (Kühle Trockenzeit)" },
    defaultBudget: 5200,
    spots: expandSpots({ zh: "曼谷", en: "Bangkok", de: "Bangkok" }, [
      ["大皇宫 & 玉佛寺", "Grand Palace & Wat Phra Kaew", "Großer Palast & Wat Phra Kaeo", "sight", 13.75, 100.4913, 120, 105, "Grand Palace", "泰国王室建筑美学巅峰！金碧辉煌的尖顶佛塔与翡翠玉佛震撼无比（注意着装需过膝盖与遮肩）。", "Thailand's dazzling gilded royal palace complex and sacred Emerald Buddha (shoulders and knees must be covered).", "Thailands prachtvollster Königspalast mit dem heiligen Smaragd-Buddha (Schultern und Knie bedecken)."],
      ["卧佛寺", "Wat Pho (Reclining Buddha)", "Wat Pho (Liegender Buddha)", "sight", 13.7465, 100.4933, 75, 65, "Wat Pho", "步行 5 分钟即达！瞻仰 46 米镀金巨型卧佛与彩色佛塔林，也是传统泰式按摩发源地。", "Just 5 minutes away—marvel at the 46-meter gold-plated Reclining Buddha and tiled stupa courtyards.", "Nur 5 Gehminuten weiter liegt der 46 Meter lange vergoldete Buddha inmitten bunter Chedi-Türme."],
      ["郑王庙（黎明寺）", "Wat Arun (Temple of Dawn)", "Wat Arun (Tempel der Morgenröte)", "sight", 13.7437, 100.4889, 90, 42, "Wat Arun", "小红书最爆火泰服出片圣地！乘 5 分钟渡轮过湄南河，洁白高塔镶嵌万千彩色瓷片美如梦境。", "Cross the Chao Phraya River by 5-minute ferry to Bangkok's iconic porcelain-mosaic riverside spire.", "Setze per Fähre über den Fluss zu Bangkoks berühmtem weiß-buntem Porzellanturm am Ufer."],
      ["暹罗天地 ICONSIAM", "ICONSIAM & Indoor Floating Market", "ICONSIAM Einkaufs- & Flusswelt", "food", 13.7267, 100.5101, 105, 160, "Iconsiam", "顶奢地标商场里的空调版水上市场！一站吃遍全泰地道小吃、芒果糯米饭与免费湄南河夜景露台。", "Air-conditioned indoor floating market on the ground floor paired with sweeping Chao Phraya riverfront views.", "Klimatisierter schwimmender Markt im Erdgeschoss kombiniert mit einer spektakulären Flussterrasse."],
      ["四面佛 & 暹罗商圈", "Erawan Shrine & Siam Square", "Erawan-Schrein & Siam", "sight", 13.7442, 100.5404, 75, 0, "Erawan Shrine", "全东南亚人气最旺的香火圣地四面佛，步行连逛 CentralWorld 与 Siam Paragon 潮流核心。", "Bangkok's most revered downtown shrine surrounded by traditional dancers and vibrant Siam shopping boulevards.", "Bangkoks bekanntester Schrein mitten im modernen Einkaufsherzen rund um den Siam Square."],
      ["王权云顶玻璃天空步道", "King Power Mahanakhon SkyWalk", "Mahanakhon SkyWalk", "sight", 13.7234, 100.5284, 90, 210, "King Power Mahanakhon", "登上 314 米像素大楼全透明悬空玻璃栈道看曼谷魔幻日落与璀璨霓虹天际线。", "Step onto the thrilling 314-meter transparent glass skywalk above Bangkok's glowing pixel skyscraper at sunset.", "Spaziere in 314 Metern Höhe über den gläsernen SkyWalk zum Sonnenuntergang über Bangkok.", true],
      ["唐人街耀华力路美食街", "Yaowarat Chinatown Night Food", "Yaowarat Chinatown", "food", 13.7408, 100.5085, 90, 120, "Yaowarat Road", "霓虹招牌林立的百年唐人街，必尝米其林碳烤面包、燕窝、胡椒猪杂汤与冬阴功海鲜。", "Dive into neon-lit Yaowarat Road for Michelin-listed street food, grilled seafood, and crispy buns.", "Neonreklamen und legendäres Streetfood entlang der historischen Yaowarat Road bei Nacht.", true],
      ["乍都乍周末市场 / 乔德夜市", "Chatuchak Market / Jodd Fairs Night Market", "Chatuchak-Markt & Nachtmarkt", "food", 13.7999, 100.5504, 105, 140, "Chatuchak Weekend Market", "白天淘遍亚洲最大市集手工艺品，晚上冲网红夜市大啖招牌火山排骨与鲜切热带水果。", "Browse thousands of stalls at Asia's largest market or feast on volcanic pork ribs and tropical shakes at night.", "Stöbere über Asiens größten Markt oder genieße abends thailändische Nachtmarkt-Spezialitäten.", true],
    ]),
  },

  // ==================== 7. OSAKA ====================
  {
    aliases: ["大阪", "osaka"],
    name: { zh: "大阪", en: "Osaka", de: "Osaka" },
    editionLabel: { zh: "大阪美食与地标全览", en: "OSAKA CLASSICS & STREET FOOD", de: "OSAKA KLASSIKER & KÜCHE" },
    country: { zh: "日本", en: "Japan", de: "Japan" },
    lat: 34.6937,
    lng: 135.5023,
    coverLandmarkQuery: "Osaka Castle",
    season: { zh: "3月-5月 / 10月-11月", en: "Mar–May / Oct–Nov", de: "März–Mai / Okt–Nov" },
    defaultBudget: 7200,
    spots: expandSpots({ zh: "大阪", en: "Osaka", de: "Osaka" }, [
      ["大阪城公园 & 天守阁", "Osaka Castle & Park", "Burg Osaka & Park", "sight", 34.6873, 135.5262, 105, 30, "Osaka Castle", "大阪头号历史名片！绿瓦白墙配镀金虎饰天守阁巍然耸立护城河中央，春樱秋枫绝美。", "Osaka's crowning historic landmark rising above stone moats and sprawling cherry/plum parkland.", "Osakas berühmtestes Wahrzeichen mit weiß-goldener Fassade inmitten weitläufiger Wassergräben."],
      ["道顿堀 & 格力高奔跑人", "Dotonbori & Glico Running Man", "Dotonbori & Glico-Reklame", "food", 34.6687, 135.5013, 90, 160, "Dotonbori", "大阪「天下厨房」心脏！打卡运河巨型格力高奔跑人霓虹牌，吃遍现烤章鱼烧、大阪烧与蟹道乐。", "Osaka's electric neon canal—snap the iconic Glico sign and feast on takoyaki, okonomiyaki, and ramen.", "Osakas pulsierendes Neon-Herz am Kanal mit der berühmten Glico-Reklame, Takoyaki und Ramen.", true],
      ["心斋桥筋商店街", "Shinsaibashi-suji Shopping Arcade", "Shinsaibashi-Einkaufsstraße", "walk", 34.6725, 135.5014, 75, 0, "Shinsaibashi", "与道顿堀无缝相连的 600 米全天候有顶商业长廊，药妆潮牌与百年甜品店一站逛齐。", "Connected directly to Dotonbori—a lively 600-meter covered arcade packed with fashion, treats, and local energy.", "Die 600 Meter lange überdachte Einkaufspassage direkt im Anschluss an Dotonbori."],
      ["黑门市场", "Kuromon Ichiba Market", "Kuromon-Markt", "food", 34.6654, 135.5065, 75, 180, "Kuromon Ichiba Market", "拥有近两百年历史的大阪海鲜早市，现开海胆、炭烤帝王蟹腿、和牛串与草莓大福超满足。", "Osaka's historic seafood market serving fresh sea urchin, grilled wagyu skewers, king crab, and sweet strawberries.", "Traditionsreicher Fisch- und Delikatessenmarkt mit gegrilltem Wagyu, Seeigel und frischem Sushi."],
      ["通天阁 & 新世界复古街区", "Tsutenkaku Tower & Shinsekai", "Tsutenkaku-Turm & Shinsekai", "sight", 34.6525, 135.5063, 90, 50, "Tsūtenkaku", "充满昭和怀旧电影感的大阪老城，打卡彩色河豚灯笼街与通天阁展望台，必吃正宗炸串。", "Step into nostalgic retro Osaka beneath glowing pufferfish lanterns, Tsutenkaku Tower, and crispy kushikatsu.", "Retro-Flair der Showa-Zeit rund um den Tsutenkaku-Turm mit knusprigen Kushikatsu-Spießen."],
      ["日本环球影城 USJ", "Universal Studios Japan", "Universal Studios Japan", "sight", 34.6654, 135.4323, 240, 480, "Universal Studios Japan", "小红书全年霸榜！必冲超级任天堂世界马里奥园区、哈利波特魔法世界与小黄人乐园。", "World-famous theme park starring Super Nintendo World, The Wizarding World of Harry Potter, and thrilling rides.", "Weltberühmter Freizeitpark mit Super Nintendo World und der Zauberwelt von Harry Potter."],
      ["梅田蓝天大厦 · 空中庭园展望台", "Umeda Sky Building Observatory", "Umeda Sky Building", "sight", 34.7053, 135.4897, 90, 95, "Umeda Sky Building", "乘悬空透明扶梯直登 173 米全露天环形屋顶，360° 俯瞰淀川日落与大阪百万夜景。", "Ride the glass sky escalators to the open-air 173m ring deck for Osaka's finest sunset and twilight vista.", "Fahre über freischwebende Rolltreppen zur offenen 173m-Aussichtsplattform zum Sonnenuntergang.", true],
      ["阿倍野 HARUKAS 300 展望台", "Abeno Harukas 300 Observatory", "Abeno Harukas 300", "sight", 34.6463, 135.5133, 75, 95, "Abeno Harukas", "300 米高空全落地玻璃环廊，天气晴朗时可远眺神户港与关西明石海峡大桥。", "Soar 300 meters up Japan's grand skyscraper observatory with floor-to-ceiling panoramic views across Kansai.", "300 Meter hohe Panoramaplattform mit raumhohen Glasfenstern über die gesamte Kansai-Region.", true],
      ["四天王寺", "Shitenno-ji Temple", "Shitenno-ji Tempel", "sight", 34.6539, 135.5164, 60, 20, "Shitennō-ji", "建于公元 593 年的日本最古老官立寺院，朱红五重塔与金堂对称古朴，清净庄严。", "Japan's oldest officially administered Buddhist temple (593 AD), featuring a striking five-story vermilion pagoda.", "Japans ältester staatlicher Tempel aus dem Jahr 593 mit leuchtend roter fünfstöckiger Pagode."],
    ]),
  },

  // ==================== 8. HONG KONG ====================
  {
    aliases: ["香港", "hong kong", "hongkong"],
    name: { zh: "香港", en: "Hong Kong", de: "Hongkong" },
    editionLabel: { zh: "香港维港与港风全览", en: "HONG KONG SKYLINE & HERITAGE", de: "HONGKONG SKYLINE & KULTUR" },
    country: { zh: "中国香港", en: "Hong Kong", de: "Hongkong" },
    lat: 22.2855,
    lng: 114.1577,
    coverLandmarkQuery: "Victoria Harbour",
    season: { zh: "10月-次年3月（凉爽晴朗）", en: "Oct–Mar (Crisp & Sunny)", de: "Okt–März (Angenehm & Sonnig)" },
    defaultBudget: 6500,
    spots: expandSpots({ zh: "香港", en: "Hong Kong", de: "Hongkong" }, [
      ["维多利亚港 & 星光大道", "Victoria Harbour & Avenue of Stars", "Victoria Harbour & Avenue of Stars", "sight", 22.293, 114.1742, 90, 0, "Victoria Harbour", "世界三大夜景之首！傍晚在尖沙咀海滨漫步打卡港星手印，20:00 欣赏幻彩咏香江摩天楼灯光秀。", "One of the world's greatest skylines—stroll Tsim Sha Tsui promenade for sunset and the 20:00 light symphony.", "Eine der spektakulärsten Skylines der Welt mit abendlicher Lichtshow um 20:00 Uhr.", true],
      ["太平山顶缆车 & 凌霄阁", "Victoria Peak Tram & Sky Terrace", "Victoria Peak & Peak Tram", "sight", 22.271, 114.1499, 105, 135, "Victoria Peak", "乘坐百年复古红色山顶缆车攀升至港岛制高点，俯瞰整座维多利亚港与密布摩天楼海。", "Ride the historic crimson Peak Tram to Hong Kong Island's summit for sweeping panoramas over Victoria Harbour.", "Mit der historischen roten Standseilbahn hinauf zum berühmtesten Panoramablick über Hongkong.", true],
      ["天星小轮（尖沙咀—中环）", "Star Ferry Crossing", "Star Ferry Überfahrt", "walk", 22.2938, 114.1688, 45, 5, "Star Ferry", "《国家地理》人生必游体验！仅需几港元乘百年木质渡轮横渡维港，吹海风拍港岛摩天楼群。", "A National Geographic must-do—cross Victoria Harbour aboard historic green-and-white wooden ferries.", "Legendäre günstige Hafenüberfahrt auf den historischen grün-weißen Holz-Fähren."],
      ["中环半山扶梯 & 大馆", "Central-Mid-Levels Escalator & Tai Kwun", "Mid-Levels Rolltreppe & Tai Kwun", "walk", 22.2815, 114.1541, 90, 0, "Tai Kwun", "打卡《重庆森林》同款世界最长户外扶梯，走进百年警署监狱改造的复古红砖艺术地标大馆。", "Ride the world's longest outdoor escalator from Chungking Express and explore Tai Kwun's restored colonial heritage.", "Fahre auf der längsten Außenrolltreppe der Welt bis zum restaurierten Kulturquartier Tai Kwun."],
      ["坚尼地城海滨 & 叮叮车", "Kennedy Town Waterfront & Tram", "Kennedy Town & Straßenbahn", "walk", 22.2819, 114.1277, 75, 0, "Kennedy Town", "小红书爆火「港版小镰仓」！坐双层复古叮叮车直达海滨篮球场机位，拍街道尽头大海与落日。", "Ride an iconic double-decker tram to breezy Kennedy Town for seaside sunset frames down classic Hong Kong streets.", "Mit der nostalgischen Doppeldecker-Tram nach Kennedy Town für traumhafte Sonnenuntergänge am Wasser."],
      ["西九文化区 · M+ 视觉艺术馆 & 香港故宫", "West Kowloon M+ & HK Palace Museum", "M+ Museum & Palace Museum", "museum", 22.301, 114.159, 135, 140, "M+ (museum)", "亚洲顶流当代视觉艺术馆 M+ 与金碧典雅的香港故宫，门前大草坪直面维港日落无敌海景。", "Explore Asia's flagship contemporary museum M+ and the Hong Kong Palace Museum beside sunset waterfront lawns.", "Asiens führendes Museum für Gegenwartskunst M+ direkt an der Uferpromenade von West Kowloon."],
      ["怪兽大厦（益昌大厦）", "Monster Building (Yick Cheong)", "Monster Building (Yick Cheong)", "sight", 22.2845, 114.2121, 45, 0, "Monster Building", "《变形金刚4》取景地！高密度回字形老屋建筑群视觉冲击力拉满（请保持安静文明拍照）。", "An awe-inspiring high-density architectural courtyard famous from Transformers 4—shoot respectfully and quietly.", "Spektakuläre hochverdichtete Wohnarchitektur aus den 1960ern – ein einzigartiges Fotomotiv."],
      ["旺角 & 庙街夜市", "Mong Kok & Temple Street Night Market", "Mong Kok & Temple Street Nachtmarkt", "food", 22.3069, 114.1701, 90, 120, "Temple Street, Hong Kong", "打卡油麻地复古警署、霓虹闪烁的旺角街市与百年庙街夜市，大啖煲仔饭、鱼蛋与丝袜奶茶。", "Wander neon-drenched Mong Kok and Temple Street Night Market for claypot rice, dim sum, and Hong Kong milk tea.", "Bunte Nachtmärkte, Neonlichter und authentische kantonesische Spezialitäten im Herzen Kowloons.", true],
    ]),
  },

  // ==================== 9. MUNICH ====================
  {
    aliases: ["慕尼黑", "munich", "münchen", "muenchen"],
    name: { zh: "慕尼黑", en: "Munich", de: "München" },
    editionLabel: { zh: "慕尼黑巴伐利亚全览", en: "MUNICH BAVARIAN CLASSICS", de: "MÜNCHEN KLASSIKER" },
    country: { zh: "德国", en: "Germany", de: "Deutschland" },
    lat: 48.1351,
    lng: 11.582,
    coverLandmarkQuery: "Marienplatz",
    season: { zh: "5月-10月（啤酒节为9月下旬）", en: "May–Oct (Oktoberfest late Sep)", de: "Mai–Okt (Oktoberfest Ende Sep)" },
    defaultBudget: 11500,
    spots: expandSpots({ zh: "慕尼黑", en: "Munich", de: "München" }, [
      ["玛丽恩广场 & 新市政厅木偶钟", "Marienplatz & New Town Hall Glockenspiel", "Marienplatz & Neues Rathaus", "sight", 48.1374, 11.5755, 75, 0, "Marienplatz", "慕尼黑城市心脏！11:00 或 12:00 准点观看新哥特式市政厅钟楼著名的木偶旋转报时表演。", "Munich's central square—catch the charming 11:00 or 12:00 Glockenspiel chimes at the Neo-Gothic New Town Hall.", "Das Herz Münchens: Pünktlich um 11 oder 12 Uhr erklingt das berühmte Glockenspiel am Neuen Rathaus."],
      ["圣母教堂 & 老彼得塔全景", "Frauenkirche & St. Peter's Spire", "Frauenkirche & Alter Peter", "sight", 48.1386, 11.5736, 75, 35, "Frauenkirche, Munich", "打卡标志性绿色双洋葱顶圣母教堂，随后登上老彼得教堂塔顶俯瞰市政厅与阿尔卑斯雪山远景。", "Visit Munich's twin-domed cathedral and climb Alter Peter tower for the quintessential rooftop vista.", "Die berühmten Zwiebeltürme der Frauenkirche und der beste Panoramablick vom Turm des Alten Peter."],
      ["谷物市场 & 皇家啤酒屋", "Viktualienmarkt & Hofbräuhaus", "Viktualienmarkt & Hofbräuhaus", "food", 48.1353, 11.5764, 90, 210, "Hofbräuhaus am Platzl", "逛百年露天美食市集谷物市场，再步入建于 1589 年的传奇皇家啤酒屋听民乐、啃脆皮猪肘配大杯鲜酿啤酒。", "Browse Munich's historic gourmet market before celebrating over roast pork knuckle and steins at 1589 Hofbräuhaus.", "Schlendere über den Viktualienmarkt und genieße bayerische Klassiker im weltberühmten Hofbräuhaus von 1589.", true],
      ["慕尼黑王宫", "Munich Residenz Palace", "Münchner Residenz", "museum", 48.1411, 11.578, 120, 110, "Munich Residenz", "德国最大城市王宫！步入文艺复兴拱顶壁画长廊「古物厅」与珍宝馆，震撼华丽程度堪比凡尔赛。", "Germany's largest city palace—step inside the breathtaking vaulted Renaissance Antiquarium and Royal Treasury.", "Deutschlands größtes Innenstadtschloss mit dem prachtvollen Renaissance-Antiquarium und der Schatzkammer."],
      ["英国花园 & 艾斯巴赫河冲浪", "English Garden & Eisbach River Surfers", "Englischer Garten & Eisbachwelle", "nature", 48.1436, 11.5877, 90, 0, "Englischer Garten", "比纽约中央公园更大的城市绿洲！必看入口处世界独一份的城市激流河道冲浪奇观与中国塔啤酒花园。", "Larger than Central Park—watch fearless river surfers ride the standing Eisbach wave and relax by the Chinese Tower.", "Größer als der Central Park – mit den weltberühmten Eisbach-Surfern und dem Biergarten am Chinesischen Turm."],
      ["宁芬堡宫 & 皇家园林", "Nymphenburg Palace & Park", "Schloss Nymphenburg & Park", "sight", 48.1583, 11.5033, 120, 115, "Nymphenburg Palace", "巴伐利亚国王的宏伟巴洛克夏宫，欣赏石厅壁画、路德维希一世美人画廊与天鹅悠游的大运河园林。", "Tour the grand baroque summer palace of Bavarian kings, featuring the Gallery of Beauties and swan-filled canals.", "Das prachtvolle barocke Sommerschloss mit Schönheitengalerie und weitläufigem Schlosspark."],
      ["宝马世界 & 宝马博物馆", "BMW Welt & BMW Museum", "BMW Welt & BMW Museum", "museum", 48.1769, 11.5567, 105, 85, "BMW Museum", "车迷与建筑控必去！流线银色未来建筑群展示百年老爷车、概念车与发动机艺术，紧邻奥林匹克公园。", "Futuristic architectural complex showcasing a century of classic cars, motorcycles, and visionary concepts beside Olympic Park.", "Futuristische Architektur, hundert Jahre Automobilgeschichte und direkte Nachbarschaft zum Olympiapark."],
      ["老绘画陈列馆", "Alte Pinakothek", "Alte Pinakothek", "museum", 48.1483, 11.57, 90, 75, "Alte Pinakothek", "欧洲最著名古典油画馆之一，珍藏达·芬奇、拉斐尔、鲁本斯与丢勒自画像等无价真迹。", "One of the world's oldest art galleries housing masterpieces by Da Vinci, Raphael, Dürer, and Rubens.", "Eine der bedeutendsten Gemäldegalerien der Welt mit Meisterwerken von Dürer, Rubens und Da Vinci."],
    ]),
  },

  // ==================== 10. VIENNA ====================
  {
    aliases: ["维也纳", "vienna", "wien"],
    name: { zh: "维也纳", en: "Vienna", de: "Wien" },
    editionLabel: { zh: "维也纳皇宫与音乐全览", en: "VIENNA IMPERIAL & MUSIC", de: "WIEN KAISERSTADT & MUSIK" },
    country: { zh: "奥地利", en: "Austria", de: "Österreich" },
    lat: 48.2082,
    lng: 16.3738,
    coverLandmarkQuery: "Schönbrunn Palace",
    season: { zh: "4月-6月 / 9月-10月 / 12月圣诞市集", en: "Apr–Jun / Sep–Oct / Dec Markets", de: "Apr–Jun / Sep–Okt / Dez Christkindlmarkt" },
    defaultBudget: 12000,
    spots: expandSpots({ zh: "维也纳", en: "Vienna", de: "Wien" }, [
      ["美泉宫 & 凯旋门观景台", "Schönbrunn Palace & Gloriette", "Schloss Schönbrunn & Gloriette", "sight", 48.1845, 16.3122, 150, 210, "Schönbrunn Palace", "茜茜公主居住的世界遗产夏宫！游览 40 间金碧辉煌的哈布斯堡皇室厅堂，并登上后山凯旋门俯瞰全城。", "Empress Sisi's UNESCO baroque summer palace—tour imperial staterooms and climb to the Gloriette viewpoint.", "Kaiserin Sisis UNESCO-Sommerschloss mit prachtvollen Prunkräumen und Panoramablick von der Gloriette."],
      ["圣斯蒂芬大教堂", "St. Stephen's Cathedral (Stephansdom)", "Stephansdom", "sight", 48.2085, 16.3731, 75, 50, "St. Stephen's Cathedral, Vienna", "维也纳心脏地标！彩色马赛克屋顶与 136 米高哥特尖塔气势恢宏，登南塔可俯瞰老城红屋顶。", "Vienna's Gothic heart topped by patterned mosaic roof tiles—climb the South Tower for sweeping historic views.", "Wiens gotisches Wahrzeichen mit buntem Ziegeldach und herrlichem Blick vom Südturm."],
      ["霍夫堡皇宫 & 茜茜公主博物馆", "Hofburg Palace & Sisi Museum", "Hofburg & Sisi Museum", "museum", 48.2065, 16.3652, 120, 150, "Hofburg", "哈布斯堡王朝六百年冬宫，参观皇家银器阁、茜茜公主博物馆与世界最美巴洛克奥地利国家图书馆。", "Six centuries of Habsburg power—visit the Sisi Museum, Imperial Apartments, and ornate Austrian National Library.", "Sechs Jahrhunderte Habsburger-Geschichte mit Sisi Museum, Kaiserappartements und Prunksaal."],
      ["美景宫（克里姆特《吻》）", "Belvedere Palace (Klimt's The Kiss)", "Schloss Belvedere (Klimts Kuss)", "museum", 48.1915, 16.3809, 105, 145, "Belvedere, Vienna", "直面奥地利国宝级名画古斯塔夫·克里姆特《吻》，宫殿前镜面喷泉水池倒影出片率封神。", "Stand before Gustav Klimt's luminous golden painting The Kiss and photograph the baroque palace mirrored in its pond.", "Das berühmte goldene Meisterwerk ‚Der Kuss‘ von Gustav Klimt in einem der schönsten Barockschlösser Europas."],
      ["维也纳艺术史博物馆", "Kunsthistorisches Museum", "Kunsthistorisches Museum", "museum", 48.2038, 16.3618, 120, 165, "Kunsthistorisches Museum", "仅大理石壁画主楼梯大厅就足以令人震撼！收藏老勃鲁盖尔、拉斐尔、维米尔与哈布斯堡皇室奇珍。", "One of Europe's grandest art temples—famed for its opulent marble atrium, Bruegel, Vermeer, and Raphael.", "Weltklasse-Gemäldegalerie mit Bruegel, Vermeer, Raffael und einem der prachtvollsten Treppenhäuser der Welt."],
      ["维也纳国家歌剧院 & 金色大厅", "Vienna State Opera & Musikverein", "Wiener Staatsoper & Musikverein", "sight", 48.2032, 16.3691, 105, 220, "Vienna State Opera", "音乐之都灵魂所在！参观华丽的国家歌剧院，傍晚去金色大厅聆听一场莫扎特与施特劳斯古典音乐会。", "Experience the soul of the City of Music with a tour of the State Opera and an evening concert at Musikverein.", "Das musikalische Herz Wiens: Führung durch die Staatsoper und ein klassisches Konzert im Musikverein.", true],
      ["百水公寓", "Hundertwasserhaus", "Hundertwasserhaus", "sight", 48.2073, 16.3941, 45, 0, "Hundertwasserhaus", "鬼才设计师打造的彩色波浪童话公寓，阳台上长满绿树、墙面拼贴绚丽瓷砖，极具视觉辨识度。", "Friedensreich Hundertwasser's whimsical mosaic-tiled apartment block bursting with undulating colors and rooftop trees.", "Das weltberühmte farbenfrohe, begrünte Wohnhaus ohne gerade Linien von Friedensreich Hundertwasser."],
      ["纳许市场 & 普拉特百年摩天轮", "Naschmarkt & Prater Giant Ferris Wheel", "Naschmarkt & Wiener Riesenrad", "food", 48.2166, 16.3959, 90, 180, "Wiener Riesenrad", "白天逛维也纳最大露天美食市场并尝正宗维也纳炸牛排，傍晚乘 1897 年红色木厢百年摩天轮看夜景。", "Sample Viennese schnitzel near lively Naschmarkt before riding the iconic 1897 Giant Ferris Wheel at twilight.", "Wiener Schnitzel rund um den Naschmarkt und abends eine Fahrt mit dem historischen Riesenrad von 1897.", true],
    ]),
  },

  // ==================== 11. PRAGUE ====================
  {
    aliases: ["布拉格", "prague", "prag", "praha"],
    name: { zh: "布拉格", en: "Prague", de: "Prag" },
    editionLabel: { zh: "布拉格童话百塔全览", en: "PRAGUE FAIRYTALE CLASSICS", de: "PRAG MÄRCHENKLASSIKER" },
    country: { zh: "捷克", en: "Czech Republic", de: "Tschechien" },
    lat: 50.0875,
    lng: 14.4213,
    coverLandmarkQuery: "Charles Bridge",
    season: { zh: "4月-6月 / 9月-10月", en: "Apr–Jun / Sep–Oct", de: "Apr–Jun / Sep–Okt" },
    defaultBudget: 9500,
    spots: expandSpots({ zh: "布拉格", en: "Prague", de: "Prag" }, [
      ["查理大桥", "Charles Bridge", "Karlsbrücke", "sight", 50.0865, 14.4114, 75, 0, "Charles Bridge", "14 世纪石拱桥与 30 座巴洛克圣人雕像跨越伏尔塔瓦河，清晨晨雾或日落金光美如油画。", "Prague's 14th-century stone bridge lined with 30 Baroque statues—magical in early morning mist or golden sunset.", "Die berühmte Steinbrücke aus dem 14. Jahrhundert mit 30 Barockstatuen über der Moldau."],
      ["布拉格城堡 & 圣维特大教堂", "Prague Castle & St. Vitus Cathedral", "Prager Burg & Veitsdom", "sight", 50.0909, 14.4005, 150, 140, "Prague Castle", "世界最大古城堡群！仰望高耸入云的圣维特哥特教堂与穆夏彩绘玻璃，打卡童话彩色小屋黄金巷。", "The world's largest ancient castle complex featuring towering St. Vitus Cathedral, Mucha stained glass, and Golden Lane.", "Die größte geschlossene Burganlage der Welt mit dem Veitsdom, Mucha-Glasfenstern und dem Goldenen Gässchen."],
      ["老城广场 & 布拉格天文钟", "Old Town Square & Astronomical Clock", "Altstädter Ring & Astronomische Uhr", "sight", 50.087, 14.4207, 90, 80, "Prague astronomical clock", "童话红屋顶与提恩教堂尖塔环抱的中世纪广场，整点观看 600 年历史天文钟十二门徒报时并登市政厅塔俯瞰全景。", "Watch the 600-year-old Astronomical Clock chime on the hour and climb Old Town Hall Tower for red-roof panoramas.", "Erlebe den Stundenschlag der 600 Jahre alten Astronomischen Uhr und den Panoramablick vom Rathausturm."],
      ["老城桥塔日落", "Old Town Bridge Tower", "Altstädter Brückenturm", "sight", 50.0861, 14.4136, 60, 55, "Old Town Bridge Tower", "全布拉格公认第一明信片机位！登上哥特桥塔俯瞰查理大桥笔直通向布拉格城堡的金色晚霞。", "Climb the Gothic tower at the bridge's eastern end for Prague's single most celebrated postcard view over Charles Bridge.", "Der schönste Postkartenblick Prags direkt über die Karlsbrücke hinauf zur beleuchteten Prager Burg.", true],
      ["列侬墙 & 小城区", "Lennon Wall & Malá Strana", "Lennon-Mauer & Kleinseite", "walk", 50.0863, 14.4068, 60, 0, "Lennon Wall", "色彩绚丽的和平涂鸦墙与巴洛克小城区鹅卵石巷弄，随手转角皆是中欧电影画面。", "Discover the ever-evolving peace mural wall and atmospheric Baroque cobblestone lanes of Malá Strana.", "Die farbenfrohe Friedensmauer inmitten der barocken Gassen der Prager Kleinseite."],
      ["跳舞的房子", "Dancing House", "Tanzendes Haus", "sight", 50.0754, 14.4141, 45, 0, "Dancing House", "建筑大师弗兰克·盖里设计的扭曲解构主义地标，宛如伏尔塔瓦河畔翩翩起舞的现代情侣。", "Frank Gehry's sinuous deconstructivist riverside landmark contrasting playfully with Prague's historic facades.", "Frank Gehrys geschwungener moderner Bau direkt am Moldauufer."],
      ["火药塔 & 市民会馆", "Powder Tower & Municipal House", "Pulverturm & Gemeindehaus", "sight", 50.0873, 14.4278, 60, 50, "Powder Tower, Prague", "中世纪黑金哥特城门火药塔紧邻华丽新艺术风格市民会馆，开启皇家加冕大道起点。", "Prague's dramatic dark Gothic city gate paired right beside the opulent Art Nouveau Municipal House.", "Das gotische Stadttor direkt neben dem prachtvollen Jugendstil-Gemeindehaus."],
      ["伏尔塔瓦河夜景游船 & 捷克烤猪肘晚餐", "Vltava River Cruise & Czech Dinner", "Moldau-Bootsfahrt & Böhmische Küche", "food", 50.0919, 14.4184, 105, 190, "Vltava", "傍晚泛舟伏尔塔瓦河欣赏两岸灯光城堡与查理大桥，上岸品尝地道捷克烤猪肘、烟囱卷与皮尔森鲜啤。", "Cruise beneath illuminated bridges on the Vltava before enjoying roast pork knuckle, trdelník, and fresh Czech Pilsner.", "Abendfahrt unter der beleuchteten Karlsbrücke mit anschließender böhmischer Traditionsküche.", true],
    ]),
  },

  // ==================== 12. BEIJING ====================
  {
    aliases: ["北京", "beijing", "peking"],
    name: { zh: "北京", en: "Beijing", de: "Peking" },
    editionLabel: { zh: "北京皇家古都全览", en: "BEIJING IMPERIAL HERITAGE", de: "PEKING KAISERSTADT" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 39.9163,
    lng: 116.3972,
    coverLandmarkQuery: "Forbidden City",
    season: { zh: "4月-5月 / 9月-11月（金秋银杏红墙）", en: "Apr–May / Sep–Nov (Golden Autumn)", de: "Apr–Mai / Sep–Nov (Goldener Herbst)" },
    defaultBudget: 5000,
    spots: expandSpots({ zh: "北京", en: "Beijing", de: "Peking" }, [
      ["故宫博物院", "Forbidden City (Palace Museum)", "Verbotene Stadt (Palastmuseum)", "museum", 39.9163, 116.3972, 180, 60, "Forbidden City", "明清两代皇家紫禁城！沿中轴线依次穿过午门、太和殿、乾清宫与御花园，红墙黄瓦气势恢宏（提前7天抢票）。", "China's monumental 600-year-old imperial palace of vermilion walls and golden roofs (book 7 days ahead).", "Die monumentale Kaiserstadt aus dem 15. Jahrhundert mit roten Mauern und goldenen Dächern (7 Tage vorbuchen)."],
      ["景山公园 · 万春亭俯瞰故宫全景", "Jingshan Park Panorama", "Jingshan-Park Panorama", "nature", 39.9242, 116.397, 60, 2, "Jingshan Park", "出故宫神武门过马路即达！10 分钟登顶万春亭，360° 俯瞰整座紫禁城金色屋顶海与北京中轴线日落。", "Directly across from the Forbidden City's North Gate—a 10-minute climb reveals the ultimate panoramic view over the golden palace roofs.", "Direkt gegenüber dem Nordtor der Verbotenen Stadt: 10 Minuten Aufstieg für den berühmtesten Blick über die goldenen Dächer."],
      ["天安门广场 & 中国国家博物馆", "Tiananmen Square & National Museum", "Tiananmen-Platz & Nationalmuseum", "museum", 39.9055, 116.4015, 135, 0, "National Museum of China", "打卡天安门城楼与广场，走进全球藏品最丰富的国家博物馆瞻仰后母戊鼎、四羊方尊与孝端皇后凤冠。", "Visit iconic Tiananmen Square and China's flagship National Museum showcasing 5,000 years of national treasures.", "Der weltberühmte Platz direkt neben dem Chinesischen Nationalmuseum mit 5.000 Jahren Geschichte."],
      ["天坛公园（祈年殿）", "Temple of Heaven", "Himmelstempel", "sight", 39.8822, 116.4066, 105, 34, "Temple of Heaven", "世界文化遗产！纯木结构蓝瓦三檐祈年殿庄严优雅，别忘了体验神奇的回音壁与圜丘坛。", "UNESCO architectural masterpiece crowned by the triple-gabled blue-tiled Hall of Prayer for Good Harvests.", "UNESCO-Welterbe mit der ikonischen blauen Halle des Erntegebets inmitten alter Zypressen."],
      ["八达岭 / 慕田峪长城", "Great Wall of China (Mutianyu / Badaling)", "Chinesische Mauer", "sight", 40.4319, 116.5604, 210, 140, "Great Wall of China", "「不到长城非好汉」！乘缆车登雄伟长城烽火台，连绵山峦与巍峨城垛震撼人心。", "Ride the cable car onto the iconic stone ramparts and watchtowers snaking across dramatic mountain ridges.", "Das weltberühmte Weltwunder: Mit der Seilbahn hinauf auf die steinernen Wehrtürme über den Bergkämmen."],
      ["颐和园", "Summer Palace", "Sommerpalast Peking", "nature", 39.9999, 116.2755, 150, 30, "Summer Palace", "中国现存规模最大皇家园林！漫步昆明湖长廊、十七孔桥与万寿山佛香阁，一步一景如入画卷。", "China's grandest imperial garden framing Kunming Lake, the painted Long Corridor, Seventeen-Arch Bridge, and Longevity Hill.", "Chinas prächtigster kaiserlicher Garten am Kunming-See mit dem Langen Wandelgang und dem Weihrauchturm."],
      ["什刹海 & 恭王府 & 南锣鼓巷", "Shichahai, Prince Gong's Mansion & Hutongs", "Shichahai, Prinz-Gong-Palast & Hutongs", "walk", 39.9375, 116.3863, 120, 40, "Prince Gong Mansion", "「一座恭王府，半部清代史」！逛完清代第一王府顺路漫步后海银锭桥与老北京胡同品尝铜锅涮肉或烤鸭。", "Explore opulent Prince Gong's Mansion, then wander historic lakeside Shichahai hutongs for Peking duck.", "Besuche den prachtvollen Prinz-Gong-Palast und schlendere abends durch die historischen Hutongs am See.", true],
      ["雍和宫", "Lama Temple (Yonghe Temple)", "Lama-Tempel", "sight", 39.9473, 116.4173, 75, 25, "Yonghe Temple", "北京香火最旺的皇家藏传佛教寺院，瞻仰整根白檀木雕成的 26 米巨型弥勒佛，红墙金瓦出片极佳。", "Beijing's most vibrant Tibetan Buddhist imperial monastery housing a towering 26m single-sandalwood Buddha.", "Pekings bedeutendster tibetisch-buddhistischer Tempel mit einer 26 Meter hohen Sandelholz-Buddha-Statue."],
      ["奥林匹克公园 · 鸟巢与水立方夜景", "Bird's Nest & Water Cube Night View", "Vogelnest & Wasserwürfel", "sight", 39.9929, 116.3965, 75, 0, "Beijing National Stadium", "现代建筑奇迹！入夜亮灯后红色钢结构鸟巢与蓝色气泡水立方交相辉映，大气震撼。", "Admire the illuminated latticework of the National Stadium (Bird's Nest) and glowing blue Water Cube at night.", "Moderne Architektur-Ikonen: Das beleuchtete Olympiastadion ‚Vogelnest‘ und der blaue ‚Wasserwürfel‘ bei Nacht.", true],
    ]),
  },

  // ==================== 13. SHANGHAI ====================
  {
    aliases: ["上海", "shanghai"],
    name: { zh: "上海", en: "Shanghai", de: "Shanghai" },
    editionLabel: { zh: "上海外滩与摩登全览", en: "SHANGHAI SKYLINE & WUTONG", de: "SHANGHAI SKYLINE & ALTSTADT" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 31.2304,
    lng: 121.4737,
    coverLandmarkQuery: "The Bund",
    season: { zh: "4月-5月 / 10月-11月（秋日梧桐绝美）", en: "Apr–May / Oct–Nov", de: "Apr–Mai / Okt–Nov" },
    defaultBudget: 4500,
    spots: expandSpots({ zh: "上海", en: "Shanghai", de: "Shanghai" }, [
      ["外滩万国建筑博览群", "The Bund Waterfront", "The Bund Uferpromenade", "sight", 31.24, 121.4903, 90, 0, "The Bund", "上海头号必去地标！左侧是百年新古典欧式大楼，隔黄浦江正对璀璨陆家嘴天际线，19:00 亮灯仪式感拉满。", "Shanghai's iconic riverside promenade pairing 1920s Art Deco heritage on one side with Pudong's futuristic skyline across the river.", "Die weltberühmte Promenade zwischen historischer Kolonialarchitektur und der futuristischen Skyline von Pudong.", true],
      ["陆家嘴三件套 & 东方明珠", "Lujiazui Skyline & Oriental Pearl Tower", "Lujiazui & Oriental Pearl Tower", "sight", 31.2397, 121.4998, 105, 180, "Oriental Pearl Tower", "打卡东方明珠与 632 米中国第一高楼上海中心大厦 118 层「上海之巅」，地面仰拍经典「厨房三件套」。", "Ascend 632m Shanghai Tower or the Oriental Pearl Tower for dizzying views across the Huangpu River.", "Erlebe den Oriental Pearl Tower und den 632 Meter hohen Shanghai Tower im futuristischen Finanzviertel."],
      ["豫园 & 城隍庙老街", "Yu Garden & Old City Bazaar", "Yu-Garten & Altstadt", "sight", 31.2272, 121.4921, 105, 40, "Yu Garden", "始建于明代的江南古典名园，九曲桥荷花池倒映飞檐斗拱，顺路尝一口南翔现蒸小笼包。", "Explore Ming-dynasty pavilions and dragon walls inside Yu Garden, then cross Zigzag Bridge for soup dumplings.", "Klassischer Ming-Garten mit Zickzack-Brücke, Drachenmauern und berühmten Xiaolongbao-Teigtaschen."],
      ["武康路 & 武康大楼 & 安福路", "Wukang Road, Wukang Mansion & Anfu Road", "Wukang Mansion & Französische Konzession", "walk", 31.2063, 121.4368, 105, 0, "Wukang Mansion", "小红书上海最火 Citywalk 路线！打卡邬达克设计的船形红砖武康大楼，沿梧桐浓荫逛遍百年洋房与安福路潮流买手店。", "Shanghai's most photogenic tree-lined walk from iconic flatiron Wukang Mansion through historic villas to trendy Anfu Road.", "Spaziere durch die platanengesäumte ehemalige Französische Konzession vom berühmten Wukang Mansion zur Anfu Road."],
      ["静安寺", "Jing'an Temple", "Jing'an-Tempel", "sight", 31.2233, 121.4455, 60, 50, "Jing'an Temple", "繁华摩天大楼群中金光闪耀的千年古刹，传统飞檐与现代玻璃幕墙的极致魔都碰撞。", "A gleaming golden Buddhist temple rising dramatically amid Nanjing West Road's luxury skyscrapers.", "Ein prachtvoller goldener Tempel mitten zwischen den modernen Wolkenkratzern der Innenstadt."],
      ["南京路步行街 & 人民广场", "Nanjing Road Pedestrian Street", "Nanjing Road", "walk", 31.2354, 121.4762, 75, 0, "Nanjing Road", "「中华商业第一街」！从人民广场一路逛至外滩，打卡百年永安百货与经典老字号糕点。", "Walk China's premier historic shopping boulevard stretching straight from People's Square down to The Bund.", "Spaziere über Chinas berühmteste Einkaufsstraße direkt bis hinunter zum Bund."],
      ["上海博物馆", "Shanghai Museum", "Shanghai-Museum", "museum", 31.2286, 121.4754, 120, 0, "Shanghai Museum", "「天圆地方」铜鼎造型建筑，免费欣赏全国顶级的青铜器、陶瓷、书画与玉器国宝馆藏。", "Free admission to China's premier collection of ancient bronzes, celadon porcelain, calligraphy, and jade.", "Kostenloser Zugang zu weltberühmten Sammlungen antiker Bronzen, Porzellan und Kalligrafie."],
      ["新天地 & 石库门老弄堂", "Xintiandi Shikumen Quarter", "Xintiandi Viertel", "food", 31.2194, 121.4748, 90, 180, "Xintiandi", "青砖红瓦老上海石库门建筑活化典范，时尚餐厅与历史弄堂交织，夜景氛围极佳。", "Restored 19th-century Shikumen stone-gate alleyways transformed into Shanghai's chicest dining and strolling quarter.", "Restaurierte historische Shikumen-Gassen voller Atmosphäre, Restaurants und Boutiquen.", true],
      ["上海迪士尼度假区", "Shanghai Disneyland", "Shanghai Disneyland", "sight", 31.144, 121.657, 240, 475, "Shanghai Disneyland", "拥有全球最大奇幻童话城堡与独家「疯狂动物城」园区，晚间烟花光影秀浪漫封神。", "Home to the world's largest Disney castle, the exclusive Zootopia land, and dazzling nighttime fireworks.", "Heimat des größten Disney-Schlosses der Welt samt exklusivem Zootopia-Themenbereich."],
    ]),
  },

  // ==================== 14. CHENGDU ====================
  {
    aliases: ["成都", "chengdu"],
    name: { zh: "成都", en: "Chengdu", de: "Chengdu" },
    editionLabel: { zh: "成都熊猫与巴适全览", en: "CHENGDU PANDAS & HERITAGE", de: "CHENGDU PANDAS & KULTUR" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 30.657,
    lng: 104.066,
    coverLandmarkQuery: "Chengdu Research Base of Giant Panda Breeding",
    season: { zh: "3月-6月 / 9月-11月", en: "Mar–Jun / Sep–Nov", de: "März–Jun / Sep–Nov" },
    defaultBudget: 3800,
    spots: expandSpots({ zh: "成都", en: "Chengdu", de: "Chengdu" }, [
      ["成都大熊猫繁育研究基地", "Giant Panda Breeding Research Base", "Große Panda-Forschungsstation", "nature", 30.7327, 104.1446, 150, 55, "Chengdu Research Base of Giant Panda Breeding", "顶流大熊猫「花花」的老家！务必早上 7:30–8:30 开园第一波冲进去，看滚滚们干饭打滚最活跃。", "Arrive at opening to watch adorable giant pandas munching bamboo and playing—home to celebrity panda Hua Hua.", "Komm direkt zur Öffnung, um die Großen Pandas aktiv beim Bambusfressen und Spielen zu erleben."],
      ["春熙路 & 远洋太古里 & IFS 爬墙熊猫", "Chunxi Road, Taikoo Li & IFS Panda", "Chunxi Road & Taikoo Li", "walk", 30.6545, 104.0816, 90, 0, "Taikoo Li Chengdu", "小红书成都头号潮流打卡地！拍 IFS 楼顶爬墙大熊猫正反面、裸眼 3D 巨屏，以及古寺大慈寺与摩登川西院落太古里。", "Snap the giant climbing panda sculpture on IFS, 3D billboards, and Taikoo Li's sleek courtyard lanes around ancient Daci Temple.", "Das trendige Zentrum Chengdus mit der riesigen kletternden Panda-Skulptur und modernen Hofgassen."],
      ["人民公园 · 鹤鸣茶社", "People's Park & Heming Teahouse", "Volkspark & Heming-Teehaus", "walk", 30.6578, 104.0572, 90, 45, "People's Park (Chengdu)", "体验最地道的老成都慢生活！在百年竹椅鹤鸣茶社泡一碗盖碗茶、晒太阳、采耳听摆龙门阵。", "Embrace authentic Chengdu slow living sipping jasmine gaiwan tea in bamboo chairs at century-old Heming Teahouse.", "Erlebe echte Chengdu-Gelassenheit bei Jasmin-Tee in Bambusstühlen im 100 Jahre alten Teehaus."],
      ["武侯祠", "Wuhou Shrine", "Wuhou-Schrein", "sight", 30.6468, 104.0484, 90, 50, "Wuhou Shrine", "全国唯一君臣合祀的三国圣地！必打卡红墙夹道翠竹光影机位，汉服与国风拍照天花板。", "China's celebrated Three Kingdoms shrine honoring Zhuge Liang and Liu Bei—famous for its photogenic crimson bamboo-lined walls.", "Berühmter Tempel der Drei Reiche mit wunderschönen roten Bambus-Alleen."],
      ["锦里古街", "Jinli Ancient Street", "Historische Straße Jinli", "food", 30.6456, 104.0496, 90, 120, "Jinli, Chengdu", "紧邻武侯祠！飞檐红灯笼点亮时氛围宛如盛世三国，边逛边尝三大炮、糖油果子与地道川味小吃。", "Right next to Wuhou Shrine—red lanterns glow over historic wooden lanes serving Sichuan snacks and tea operas.", "Direkt neben dem Wuhou-Schrein leuchten abends hunderte rote Laternen über traditionellen Gassen.", true],
      ["宽窄巷子", "Kuanzhai Alleys (Wide & Narrow)", "Kuanzhai-Gassen", "walk", 30.6637, 104.0534, 90, 80, "宽窄巷子", "清代古兵营遗留的青砖灰瓦川西院落群，由宽巷子、窄巷子和井巷子组成，浓缩老成都烟火。", "Three parallel Qing-dynasty courtyard alleys preserving traditional Sichuan grey-brick architecture and local snacks.", "Drei historische Qing-Gassen voller traditioneller Sichuan-Architektur und lebendiger Straßenküche."],
      ["杜甫草堂", "Du Fu Thatched Cottage", "Strohhütte von Du Fu", "sight", 30.6602, 104.0286, 90, 50, "Du Fu Thatched Cottage", "诗圣杜甫流寓成都写下 240 余首千古名篇的清幽竹林园林，红墙楠木与小桥流水意境极美。", "Tranquil bamboo-shaded park and museum honoring Tang poet Du Fu where he penned over 240 classic poems.", "Friedlicher Bambuspark zu Ehren des großen Tang-Dichters Du Fu mit historischen Pavillons."],
      ["文殊院 & 幸福红墙", "Wenshu Monastery", "Wenshu-Kloster", "sight", 30.6754, 104.0725, 75, 0, "文殊院 (成都市)", "小红书必拍「幸福」朱红大字红墙！千年川西禅院免费开放，顺路必买门口排队王宫廷糕点铺桃酥与张老二凉粉。", "Historic Tang-era Buddhist monastery famous for its photogenic red calligraphy wall, serene tea garden, and classic local pastries.", "Historisches Kloster mit berühmter roter Fotomauer, ruhigem Teegarten und traditionellem Gebäck."],
      ["金沙遗址博物馆", "Jinsha Site Museum", "Jinsha-Archäologiemuseum", "museum", 30.6815, 104.0124, 105, 70, "Jinsha", "古蜀文明太阳神鸟金箔真迹出土原址！与中国文化遗产标志零距离相遇，场馆现代震撼。", "Stand before the 3,000-year-old Golden Sun Bird foil excavated right on site—the iconic symbol of Chinese cultural heritage.", "Entdecke das 3.000 Jahre alte Goldene Sonnenvogel-Artefakt direkt an der historischen Ausgrabungsstätte."],
      ["九眼桥夜景 & 成都火锅", "Anshun Bridge Night View & Sichuan Hotpot", "Anshun-Brücke & Sichuan-Hotpot", "food", 30.6428, 104.0884, 105, 160, "Anshun Bridge", "入夜欣赏金碧辉煌的安顺廊桥倒映锦江，随后大快朵颐正宗牛油麻辣九宫格火锅与冰粉。", "Admire illuminated Anshun Covered Bridge reflected in the Jin River followed by bubbling authentic Sichuan hotpot.", "Bewundere die golden beleuchtete Anshun-Brücke bei Nacht und genieße echten Sichuan-Hotpot.", true],
      ["都江堰水利工程", "Dujiangyan Irrigation System", "Dujiangyan-Bewässerungssystem", "sight", 31.001, 103.6104, 150, 80, "Dujiangyan", "两千两百年至今仍在运行的世界文化遗产水利奇迹，打卡鱼嘴分水堤、安澜索桥与南桥蓝眼泪夜景。", "A 2,200-year-old UNESCO engineering marvel still irrigating Sichuan today—walk Anlan Suspension Bridge and South Bridge.", "Ein über 2.200 Jahre altes UNESCO-Meisterwerk der Wasserbaukunst vor grüner Bergkulisse."],
    ]),
  },

  // ==================== 15. CHONGQING ====================
  {
    aliases: ["重庆", "chongqing"],
    name: { zh: "重庆", en: "Chongqing", de: "Chongqing" },
    editionLabel: { zh: "重庆8D魔幻山城全览", en: "CHONGQING CYBERPUNK CITY", de: "CHONGQING BERGMETROPOLE" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 29.558,
    lng: 106.577,
    coverLandmarkQuery: "Hongya Cave",
    season: { zh: "3月-5月 / 10月-12月", en: "Mar–May / Oct–Dec", de: "März–Mai / Okt–Dez" },
    defaultBudget: 3400,
    spots: expandSpots({ zh: "重庆", en: "Chongqing", de: "Chongqing" }, [
      ["洪崖洞民俗风貌区 & 千厮门大桥", "Hongyadong & Qiansimen Bridge", "Hongyadong & Qiansimen-Brücke", "sight", 29.5624, 106.579, 90, 0, "Hongya Cave", "现实版《千与千寻》！傍晚 19:30–20:00 亮灯后 11 层吊脚楼金碧辉煌，最佳全景机位在千厮门大桥与江北嘴大剧院江滩。", "Real-life Spirited Away—11-story glowing stilt houses clinging to a cliffside, best photographed from Qiansimen Bridge at night.", "Elf Stockwerke beleuchteter Stelzenhäuser wie aus ‚Chihiros Reise ins Zauberland‘ – am besten abends von der Brücke.", true],
      ["解放碑 & 八一好吃街", "Jiefangbei & Bayi Food Street", "Jiefangbei & Streetfood-Meile", "food", 29.5572, 106.5771, 75, 90, "People's Liberation Monument", "重庆市中心地标碑，紧邻八一好吃街一站尝遍酸辣粉、烤脑花、冰汤圆与鬼包子。", "Chongqing's vibrant downtown landmark square next to Bayi Food Street for spicy noodles and local street snacks.", "Das lebendige Zentrum Chongqings direkt neben der berühmten Bayi-Streetfood-Meile."],
      ["李子坝轻轨穿楼", "Liziba Monorail Through Building", "Liziba-Einschienenbahn im Haus", "sight", 29.5517, 106.5372, 60, 0, "Liziba station", "全网最魔幻 8D 山城奇观！在观景平台看 2 号线轻轨呼啸穿过 19 层居民楼，体验魔性错位打卡。", "Chongqing's viral 8D urban marvel—watch Line 2 monorail trains glide directly through a 19-story residential building.", "Spektakuläre 8D-Architektur: Die Einschienenbahn fährt mitten durch ein 19-stöckiges Wohnhaus."],
      ["长江索道", "Yangtze River Cableway", "Jangtse-Seilbahn", "sight", 29.5553, 106.5876, 60, 30, "Yangtze River Cableway", "飞越长江的「山城空中公交车」，4 分钟俯瞰滚滚江水、跨江大桥与层叠摩天楼。", "Soar across the mighty Yangtze River in Chongqing's iconic aerial cable car overlooking bridges and skyscrapers.", "Schwebe in der historischen Stadtseilbahn hoch über dem Jangtse und den Hochhäusern."],
      ["朝天门来福士广场", "Raffles City Chongqing & Chaotianmen", "Raffles City & Chaotianmen", "sight", 29.5666, 106.5877, 75, 0, "Raffles City Chongqing", "长江与嘉陵江两江交汇处！横跨四座摩天楼的「空中水晶连廊」极具赛博未来感。", "Futuristic horizontal skyscraper skybridge soaring above the dramatic confluence of the Yangtze and Jialing Rivers.", "Futuristische Skybridge hoch über dem Zusammenfluss von Jangtse und Jialing."],
      ["山城步道 & 十八梯传统风貌区", "Shancheng Alley & Shibati Old Steps", "Altstadt-Treppen Shancheng & Shibati", "walk", 29.5515, 106.5718, 90, 0, "Yuzhong District", "贴着悬崖修建的江景石梯步道与青砖吊脚楼，既能俯瞰长江又能感受最纯正的老山城烟火。", "Cliffside pedestrian walkways and stepped historic quarters showcasing authentic Old Chongqing life and river views.", "Historische Treppengassen am Hang mit authentischem Altstadt-Flair und Flussblick."],
      ["磁器口古镇", "Ciqikou Ancient Town", "Altstadt Ciqikou", "walk", 29.5784, 106.4508, 105, 60, "Ciqikou, Chongqing", "「一条石板路，千年磁器口」，沿嘉陵江古镇老街尝现炸陈麻花、鸡杂与毛血旺。", "A 1,000-year-old porcelain port town along the Jialing River brimming with tea houses and crispy mahua twists.", "Über 1.000 Jahre alte Altstadt am Jialing-Fluss mit Teehäusern und lokalen Spezialitäten."],
      ["鹅岭二厂文创园", "Eling Park & TESTBED 2", "Eling-Park & Kulturfabrik", "walk", 29.5516, 106.5356, 75, 0, "Eling Park", "《从你的全世界路过》天台取景地！老印钞厂改造的先锋文艺街区，紧邻俯瞰两江全景的鹅岭公园。", "Creative arts hub in a vintage hillside print factory beside Eling Park's sweeping two-river panorama.", "Kreativquartier in einer alten Druckerei direkt neben dem Panoramablick des Eling-Parks."],
      ["人民大礼堂 & 重庆中国三峡博物馆", "Great Hall of the People & Three Gorges Museum", "Volkshalle & Drei-Schluchten-Museum", "museum", 29.5618, 106.5517, 105, 0, "Great Hall of the People (Chongqing)", "翠绿琉璃穹顶与朱红廊柱宛如天坛再现，对面免费参观三峡博物馆了解巴渝三千年历史。", "Pair the grand emerald-domed Great Hall with the free Three Gorges Museum directly across the plaza.", "Prachtvolle grüne Kuppelhalle gegenüber dem kostenlosen Drei-Schluchten-Museum."],
      ["南山一棵树夜景 & 防空洞老火锅", "Nanshan One Tree Overlook & Hotpot", "Nanshan-Aussichtspunkt & Hotpot", "food", 29.5435, 106.6054, 105, 160, "Chongqing", "登上南山观景台俯瞰整座渝中半岛灯火璀璨的赛博朋克立体夜景，再吃一顿热辣滚烫的重庆九宫格老火锅。", "Take in Chongqing's breathtaking cyberpunk peninsula skyline from Nanshan before feasting on fiery Chongqing hotpot.", "Spektakulärer Nachtblick über die leuchtende Halbinsel, gefolgt von feurigem Chongqing-Hotpot.", true],
    ]),
  },

  // ==================== 16. XI'AN ====================
  {
    aliases: ["西安", "xian", "xi'an"],
    name: { zh: "西安", en: "Xi'an", de: "Xi'an" },
    editionLabel: { zh: "西安十三朝古都全览", en: "XI'AN IMPERIAL CLASSICS", de: "XI'AN KAISERSTADT" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 34.2658,
    lng: 108.9541,
    coverLandmarkQuery: "Giant Wild Goose Pagoda",
    season: { zh: "3月-5月 / 9月-11月", en: "Mar–May / Sep–Nov", de: "März–Mai / Sep–Nov" },
    defaultBudget: 4200,
    spots: expandSpots({ zh: "西安", en: "Xi'an", de: "Xi'an" }, [
      ["秦始皇兵马俑博物馆", "Terracotta Army Museum", "Terrakotta-Armee", "museum", 34.3841, 109.2785, 180, 120, "Terracotta Army", "世界第八大奇迹！亲眼目睹两千两百年前气吞山河的地下大秦军团一号、二号、三号坑与铜车马。", "The Eighth Wonder of the World—witness thousands of life-sized 2,200-year-old Qin Dynasty clay warriors.", "Das achte Weltwunder: tausende lebensgroße 2.200 Jahre alte Tonkrieger des Ersten Kaisers."],
      ["华清宫（华清池）", "Huaqing Palace", "Huaqing-Palast", "sight", 34.3618, 109.213, 120, 120, "Huaqing Pool", "紧邻兵马俑！盛唐皇家温泉行宫遗址，漫步海棠汤与莲花汤，晚上可顺路观看震撼实景演出《长恨歌》。", "Imperial Tang-dynasty hot-spring palace at the foot of Mount Li, right on the route back from the Terracotta Army.", "Kaiserlicher Tang-Thermalpalast am Fuß des Li-Berges direkt auf dem Rückweg von der Terrakotta-Armee."],
      ["陕西历史博物馆", "Shaanxi History Museum", "Geschichtsmuseum Shaanxi", "museum", 34.2236, 108.9554, 135, 0, "Shaanxi History Museum", "「古都明珠，华夏宝库」！必看镶金兽首玛瑙杯、舞马衔杯纹银壶与唐代壁画珍品（务必提前官网实名抢票）。", "China's premier Tang and Han dynasty treasure house (pre-book free timed entry days in advance).", "Eines der bedeutendsten Museen Chinas voller Schätze der Han- und Tang-Dynastie."],
      ["大雁塔 & 大慈恩寺", "Giant Wild Goose Pagoda", "Große Wildganspagode", "sight", 34.2196, 108.9642, 90, 40, "Giant Wild Goose Pagoda", "玄奘法师主持修建的千年砖塔，登塔远眺长安城中轴，北广场还可欣赏亚洲大型音乐喷泉。", "Built in 652 AD for monk Xuanzang's Buddhist scriptures—climb the seven-story Tang pagoda overlooking the square.", "Die 652 n. Chr. errichtete siebengeschossige Tang-Pagode samt Musikbrunnen auf dem Nordplatz."],
      ["大唐不夜城夜景", "Grand Tang Ever-Bright City", "Tang-Nachtmeile Datang", "walk", 34.2132, 108.9643, 105, 0, "Giant Wild Goose Pagoda", "小红书全网爆火！入夜盛唐宫殿霓虹灯海全面点亮，免费偶遇「盛唐密盒」「诗仙李白」沉浸式互动演出。", "Xi'an's dazzling illuminated Tang-dynasty pedestrian boulevard alive with lantern parades and live performances.", "Prachtvolle beleuchtete Tang-Prachtstraße mit kostenlosen Abendshows und tausenden Laternen.", true],
      ["大唐芙蓉园", "Tang Paradise", "Tang-Paradies-Park", "sight", 34.2122, 108.9744, 105, 120, "Tang Paradise", "仿盛唐皇家御苑兴建的宏伟园林，紫云楼倒映曲江池，夜晚亭台水影华美绝伦。", "Grand imperial Tang-style lakeside gardens crowned by illuminated Ziyun Pavilion reflected in the water.", "Großzügiger kaiserlicher Garten im Tang-Stil mit abendlicher Beleuchtung am See.", true],
      ["西安城墙（永宁门日落骑行）", "Xi'an Ancient City Wall Cycling", "Stadtmauer von Xi'an", "sight", 34.2534, 108.9423, 105, 54, "Fortifications of Xi'an", "中国现存规模最大、保存最完整的明代古城墙！租辆单车傍晚从永宁门骑行吹风看落日，体验感封神。", "Cycle along China's best-preserved 14km Ming-dynasty ramparts from South Gate (Yongningmen) at golden hour.", "Radle zum Sonnenuntergang über Chinas besterhaltene 14 km lange Ming-Stadtmauer ab dem Südtor."],
      ["西安钟楼 & 鼓楼", "Bell Tower & Drum Tower", "Glocken- & Trommelturm", "sight", 34.2594, 108.947, 75, 50, "Bell Tower of Xi'an", "矗立西安绝对中心的明代双地标！傍晚亮灯后金碧辉煌，站在开元商城五楼观景台可拍绝美钟楼全景。", "Twin Ming-dynasty landmarks anchoring central Xi'an—glowing gold against the night sky at dusk.", "Die beiden prächtigen Ming-Wahrzeichen im Herzen Xi'ans – abends golden beleuchtet.", true],
      ["回民街 & 洒金桥地道美食", "Muslim Quarter & Sajinqiao Food Walk", "Muslimisches Viertel & Streetfood", "food", 34.263, 108.9428, 90, 95, "Muslim Quarter, Xi'an", "碳水之都的天堂！穿过钟鼓楼逛百年化觉巷清真大寺，去本地人私藏的洒金桥大啖肉夹馍、羊肉泡馍、凉皮与甑糕。", "Feast your way through historic Muslim Quarter and local-favorite Sajinqiao on roujiamo, biangbiang noodles, and yangrou paomo.", "Ein Paradies für Feinschmecker mit berühmten Biangbiang-Nudeln, Roujiamo und historischer Moschee."],
      ["西安碑林博物馆", "Beilin Stele Forest Museum", "Stelenwald-Museum Beilin", "museum", 34.2546, 108.9508, 90, 65, "Stele Forest", "中国书法艺术圣殿！荟萃颜真卿、柳公权、欧阳询等历代名家原刻石碑两千余方。", "China's supreme sanctuary of stone calligraphy featuring over 2,000 imperial steles from Han to Qing dynasties.", "Chinas bedeutendste Sammlung historischer Steinstelen und klassischer Kalligrafie."],
    ]),
  },

  // ==================== 17. HANGZHOU ====================
  {
    aliases: ["杭州", "hangzhou"],
    name: { zh: "杭州", en: "Hangzhou", de: "Hangzhou" },
    editionLabel: { zh: "杭州西湖诗画全览", en: "HANGZHOU WEST LAKE CLASSICS", de: "HANGZHOU WESTSEE-KLASSIKER" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 30.259,
    lng: 120.1486,
    coverLandmarkQuery: "West Lake",
    season: { zh: "3月-5月（桃柳春光）/ 9月-11月（满城桂香）", en: "Mar–May / Sep–Nov", de: "März–Mai / Sep–Nov" },
    defaultBudget: 3600,
    spots: expandSpots({ zh: "杭州", en: "Hangzhou", de: "Hangzhou" }, [
      ["西湖风景区（断桥残雪 · 白堤 · 三潭印月）", "West Lake, Broken Bridge & Three Pools", "Westsee & Gebrochene Brücke", "nature", 30.2586, 120.1514, 150, 55, "West Lake", "世界文化遗产！沿断桥、白堤与孤山漫步，再乘手划摇橹船登三潭印月小岛打卡 1 元人民币同款实景。", "UNESCO poetic lake—walk Broken Bridge and Bai Causeway, then boat out to Three Pools Mirroring the Moon (on China's 1-yuan note).", "UNESCO-Welterbe: Spaziere über die Gebrochene Brücke und fahre per Boot zu den berühmten Drei Pagoden im See."],
      ["雷峰塔日落", "Leifeng Pagoda Sunset", "Leifeng-Pagode zum Sonnenuntergang", "sight", 30.2314, 120.1489, 75, 40, "Leifeng Pagoda", "白蛇传传奇古塔！傍晚登塔俯瞰整片西湖金色夕阳与保俶塔南北遥望，诗意满分。", "Climb the legendary pagoda at sunset for sweeping golden panoramas across the entire West Lake.", "Erklimme die legendäre Pagode zum Sonnenuntergang für den besten Blick über den gesamten Westsee.", true],
      ["灵隐寺 & 飞来峰", "Lingyin Temple & Feilai Feng Grottoes", "Lingyin-Tempel & Felsskulpturen", "sight", 30.2409, 120.1014, 120, 75, "Lingyin Temple", "1700 年江南古刹，古木参天禅意深远，先赏飞来峰宋元石刻大肚弥勒佛再入灵隐大雄宝殿祈福。", "One of China's grandest 1,700-year-old forest monasteries paired with ancient carved cliff Buddhas at Feilai Feng.", "Einer der ältesten und bedeutendsten Waldtempel Chinas mit jahrhundertealten Fels-Buddhas."],
      ["法喜寺（上天竺）", "Faxi Temple", "Faxi-Tempel", "sight", 30.2282, 120.0956, 75, 10, "Faxi Temple", "小红书最火祈福打卡名刹！黄墙黛瓦层层依山而建，顺手请一串火遍全网的网红御守手串。", "Hangzhou's photogenic hillside saffron-walled temple nestled in misty tea valleys above Lingyin.", "Malerischer gelbwandiger Bergtempel inmitten nebliger Teetäler oberhalb des Lingyin-Tempels."],
      ["龙井村 & 九溪十八涧", "Longjing Tea Village & Nine Creeks", "Longjing-Teedorf & Neun Bäche", "nature", 30.2194, 120.1145, 105, 0, "Longjing, Hangzhou", "漫步漫山翠绿的西湖龙井核心茶田与溪水潺潺的九溪烟树，在茶农院里品一杯明前头采龙井。", "Hike misty stream-crossed Nine Creeks up into terraced emerald Longjing green-tea hillsides.", "Wandere durch schattige Bachläufe hinauf in die smaragdgrünen Terrassen des berühmten Longjing-Tees."],
      ["西溪国家湿地公园", "Xixi National Wetland Park", "Xixi-Nationalfeuchtgebiet", "nature", 30.271, 120.0622, 120, 80, "Xixi National Wetland Park", "「一曲溪流一曲烟」，乘江南摇橹船穿梭芦苇荡与柿子树水巷，体验世外桃源般的城市绿肺。", "Glide by wooden rowing boat through tranquil reed marshes, arched stone bridges, and water-village lanes.", "Gleite im traditionellen Holzboot durch stille Schilfkanäle und grüne Wasserlandschaften."],
      ["小河直街 & 京杭大运河拱宸桥", "Xiaohe Historic Street & Grand Canal", "Historisches Viertel & Kaiserkanal", "walk", 30.3106, 120.138, 90, 0, "Gongchen Bridge", "白墙黛瓦临水而居的老杭州烟火街区，走过 400 年拱宸桥，傍晚坐 3 元水上巴士游世界遗产大运河。", "Stroll canal-side whitewashed heritage lanes, cross 400-year-old Gongchen Bridge, and ride the water bus.", "Weiße Altstadthäuser am UNESCO-Kaiserkanal und Spaziergang über die 400 Jahre alte Gongchen-Brücke."],
      ["河坊街 & 南宋御街 & 杭帮菜晚餐", "Hefang Street & Southern Song Imperial Street", "Hefang-Straße & Abendessen", "food", 30.2405, 120.1684, 90, 150, "Hefang Street", "游走百年胡庆余堂中药老铺与南宋古街，品尝正宗西湖醋鱼、龙井虾仁、东坡肉与片儿川。", "Explore historic apothecaries and imperial lanes before dining on Dongpo pork and Longjing shrimp.", "Historische Apotheken, traditionelle Gassen und klassische Hangzhou-Küche am Abend.", true],
    ]),
  },

  // ==================== 18. NANJING ====================
  {
    aliases: ["南京", "nanjing", "nanking"],
    name: { zh: "南京", en: "Nanjing", de: "Nanjing" },
    editionLabel: { zh: "南京六朝古都全览", en: "NANJING HISTORIC CAPITALS", de: "NANJING ALTE KAISERSTADT" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 32.0603,
    lng: 118.7969,
    coverLandmarkQuery: "Sun Yat-sen Mausoleum",
    season: { zh: "3月-5月（樱花春色）/ 10月-11月（金色梧桐）", en: "Mar–May / Oct–Nov (Golden Sycamores)", de: "März–Mai / Okt–Nov (Goldene Platanen)" },
    defaultBudget: 3500,
    spots: expandSpots({ zh: "南京", en: "Nanjing", de: "Nanjing" }, [
      ["中山陵 & 音乐台", "Sun Yat-sen Mausoleum & Music Stage", "Sun-Yat-sen-Mausoleum", "sight", 32.0647, 118.8482, 120, 10, "Sun Yat-sen Mausoleum", "蓝瓦白墙的民国第一建筑典范，登 392 级花岗岩台阶俯瞰紫金山林海，再去音乐台看白鸽群飞。", "Ascend 392 granite steps up Purple Mountain to China's grand blue-tiled mausoleum, plus flock-filled Music Stage.", "Steige 392 Granitstufen am Purpurberg hinauf zum prachtvollen Mausoleum samt Tauben-Musikbühne."],
      ["明孝陵 & 石象路梧桐大道", "Ming Xiaoling Mausoleum & Sacred Way", "Ming-Xiaoling-Mausoleum", "sight", 32.058, 118.839, 105, 70, "Ming Xiaoling Mausoleum", "世界文化遗产明太祖皇陵！深秋金黄银杏与红枫落满 600 年石兽神道，被称为「南京最美 600 米」。", "UNESCO Ming imperial tomb lined by 600-year-old stone guardians beneath glowing golden autumn foliage.", "UNESCO-Kaisergrab mit 600 Jahre alten Steintieren entlang der berühmtesten Allee Nanjings."],
      ["南京博物院", "Nanjing Museum", "Nanjing-Museum", "museum", 32.0405, 118.8253, 135, 0, "Nanjing Museum", "中国三大博物馆之一！免费观赏镇院国宝金缕玉衣、广陵王玺，地下一层的沉浸式民国风情街超级出片。", "One of China's top three museums featuring jade burial suits and an atmospheric recreated 1930s Republic street.", "Eines der drei größten Museen Chinas mit antiken Jadegewändern und einer begehbaren historischen Straße."],
      ["鸡鸣寺 & 玄武湖公园", "Jiming Temple & Xuanwu Lake", "Jiming-Tempel & Xuanwu-See", "sight", 32.0615, 118.7955, 90, 10, "Jiming Temple", "「南朝四百八十寺」之首！鹅黄药师佛塔与明城墙同框，出寺即达碧波荡漾的皇家园林玄武湖。", "Yellow-walled ancient hilltop monastery beside Ming city walls opening right onto scenic Xuanwu Lake.", "Historischer gelber Hügeltempel direkt an der Ming-Stadtmauer und dem malerischen Xuanwu-See."],
      ["南京总统府", "Nanjing Presidential Palace", "Präsidentenpalast Nanjing", "museum", 32.0445, 118.7978, 90, 35, "Presidential Palace (Nanjing)", "一座府邸浓缩六百年明清两江总督、太平天国与民国风云史，中西合璧煦园极为雅致。", "Six centuries of Chinese modern history preserved in linked Ming gardens and stately Republic halls.", "Sechs Jahrhunderte chinesischer Geschichte in verbundenen Gärten und historischen Hallen."],
      ["夫子庙 & 秦淮河画舫夜游", "Confucius Temple & Qinhuai River Cruise", "Konfuziustempel & Qinhuai-Fluss", "food", 32.0211, 118.7889, 105, 130, "Confucius Temple, Nanjing", "「夜泊秦淮近酒家」！入夜乘复古画舫欣赏十里秦淮灯影照壁，品尝地道盐水鸭与鸭血粉丝汤。", "Glide by lantern-lit painted boat along the historic Qinhuai River and savor Nanjing salted duck.", "Romantische abendliche Bootsfahrt auf dem beleuchteten Qinhuai-Fluss mit Nanjinger Spezialitäten.", true],
      ["老门东历史街区 & 中华门明城墙", "Laomendong Old Quarter & Zhonghua Gate", "Altstadt Laomendong & Zhonghua-Tor", "walk", 32.0124, 118.7852, 90, 50, "Gate of China, Nanjing", "比夫子庙更具烟火气的青砖马头墙老街，汇聚德云社、先锋书店与糖芋苗小吃，顺路登世界最大瓮城中华门。", "Atmospheric Ming-Qing courtyard lanes filled with local snacks right beside the monumental Zhonghua Gate fortress.", "Stimmungsvolle Altstadtgassen mit traditionellen Snacks direkt neben dem gewaltigen Zhonghua-Festungstor."],
      ["牛首山佛顶宫", "Niushoushan Usnisa Palace", "Niushoushan-Palast", "sight", 31.9195, 118.738, 120, 145, "Niushoushan", "小红书全网刷屏的建筑奇迹！巨大金色莲花穹顶与地宫千佛殿华丽到震撼人心，出片率封神。", "A jaw-dropping modern architectural wonder topped by a giant golden dome and breathtaking subterranean Thousand-Buddha hall.", "Atemberaubende moderne Tempelarchitektur mit goldener Kuppel und prachtvoller unterirdischer Halle."],
    ]),
  },

  // ==================== 19. XIAMEN ====================
  {
    aliases: ["厦门", "xiamen", "amoy"],
    name: { zh: "厦门", en: "Xiamen", de: "Xiamen" },
    editionLabel: { zh: "厦门琴岛看海全览", en: "XIAMEN ISLAND & COAST", de: "XIAMEN INSEL & KÜSTE" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 24.4798,
    lng: 118.0894,
    coverLandmarkQuery: "Gulangyu",
    season: { zh: "10月-次年5月（温暖海风）", en: "Oct–May (Mild Sea Breeze)", de: "Okt–Mai (Milde Meeresbrise)" },
    defaultBudget: 3800,
    spots: expandSpots({ zh: "厦门", en: "Xiamen", de: "Xiamen" }, [
      ["鼓浪屿（最美转角 · 菽庄花园）", "Gulangyu Island & Shuzhuang Garden", "Insel Gulangyu & Shuzhuang-Garten", "sight", 24.4465, 118.0666, 150, 90, "Gulangyu", "世界文化遗产海上花园！乘轮渡登无车小岛，打卡红砖洋楼「最美转角」、藏海于园的菽庄花园与钢琴博物馆。", "UNESCO car-free island famed for red-brick colonial villas, Shuzhuang cliffside garden, and its piano museum.", "UNESCO-autofreie Insel mit historischen Villen, dem Meer-Garten Shuzhuang und dem Klaviermuseum."],
      ["日光岩全景", "Sunlight Rock (Riguangyan)", "Sonnenlichtfelsen Riguangyan", "sight", 24.4447, 118.065, 75, 50, "Gulangyu", "「不登日光岩，不算到厦门」！登顶鼓浪屿最高点 360° 俯瞰红瓦绿树、蔚蓝海峡与对岸双子塔天际线。", "Climb Gulangyu's highest granite peak for iconic 360° panoramas over terracotta rooftops and the strait.", "Erklimme den höchsten Felsen der Insel für den ikonischen Rundumblick über rote Dächer und das Meer."],
      ["南普陀寺", "Nanputuo Temple", "Nanputuo-Tempel", "sight", 24.4408, 118.0972, 90, 0, "Nanputuo Temple", "背靠五老峰的千年闽南古刹！免费预约入寺祈福，品尝口碑极佳的南普陀素饼与素斋。", "Thousand-year-old coastal Buddhist monastery nestled beneath Five Old Men Peaks, famed for vegetarian pastries.", "Jahrtausendealter Küstentempel am Fuß der Fünf-Alten-Gipfel, bekannt für feines Tempelgebäck."],
      ["厦门大学 & 芙蓉隧道", "Xiamen University & Furong Tunnel", "Universität Xiamen", "walk", 24.4384, 118.0974, 90, 0, "Xiamen University", "中国最美海滨大学！打卡芙蓉湖畔嘉庚风格红顶洋楼、上弦场与充满创意涂鸦的芙蓉隧道（需提前预约）。", "China's most scenic coastal campus featuring Nanyang-style red-roofed pavilions and mural-lined Furong Tunnel.", "Chinas schönster Küsten-Campus mit historischen Gebäuden am See und bemaltem Tunnel."],
      ["沙坡尾艺术西区 & 演武大桥观景台", "Shapowei Art Zone & Yanwu Bridge", "Kreativviertel Shapowei", "walk", 24.437, 118.0867, 90, 0, "Shapowei", "小红书最火复古避风坞！老渔船与世茂双子塔同框，沿网红美食小店逛到海上演武大桥吹海风看日落。", "Historic fishing harbor framed by twin skyscrapers—lined with indie boutiques leading onto the seafront bridge deck.", "Historischer Fischerhafen vor modernen Zwillingstürmen mit kleinen Läden und Meerpromenade.", true],
      ["钟鼓索道（高空看海缆车）", "Zhonggu Cableway", "Zhonggu-Seilbahn", "sight", 24.4496, 118.0992, 75, 80, "Xiamen", "全网刷屏的 40 分钟全开放式高空缆车！飞越万石植物园热带雨林，一举将鼓浪屿与大海收进镜头。", "Scenic 40-minute aerial cableway gliding over lush botanical forests with sweeping views to Gulangyu Island.", "40-minütige Panorama-Seilbahn über tropische Gärten bis hinüber zur Insel Gulangyu."],
      ["环岛路骑行 & 黄厝海滩日落", "Huandao Coastal Road & Huangcuo Beach", "Küstenstraße Huandao & Strand", "nature", 24.4328, 118.1512, 105, 0, "Huandao Road", "中国最美海滨骑行道！租辆单车沿椰风寨骑到黄厝海滩，静候橘子海晚霞与「一国两制」隔海眺望。", "Cycle Xiamen's palm-lined coastal boulevard to Huangcuo Beach for glowing orange-sea sunset views.", "Radle entlang der palmengesäumten Küstenstraße bis zum Huangcuo-Strand zum Sonnenuntergang.", true],
      ["八市海鲜市场 & 中山路骑楼", "Eighth Market & Zhongshan Road", "Fischmarkt & Zhongshan-Straße", "food", 24.4557, 118.0757, 90, 120, "Zhongshan Road, Xiamen", "厦门最有烟火气的老街！钻进八市现吃沙茶面、五香条、土笋冻与现捞海鲜，漫步南洋风情中山路骑楼。", "Dive into Xiamen's bustling Eighth Seafood Market for satay noodles and fresh catch beside historic arcade streets.", "Lebendiger Fischmarkt für lokale Satay-Nudeln und Meeresfrüchte direkt neben historischen Kolonnaden.", true],
    ]),
  },

  // ==================== 20. GUANGZHOU ====================
  {
    aliases: ["广州", "guangzhou", "canton"],
    name: { zh: "广州", en: "Guangzhou", de: "Guangzhou" },
    editionLabel: { zh: "广州岭南与花城全览", en: "GUANGZHOU LINGNAN & SKYLINE", de: "GUANGZHOU KLASSIKER" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 23.1291,
    lng: 113.2644,
    coverLandmarkQuery: "Canton Tower",
    season: { zh: "10月-次年3月（秋凉花开）", en: "Oct–Mar (Cool & Blooming)", de: "Okt–März (Mild & Blühend)" },
    defaultBudget: 3900,
    spots: expandSpots({ zh: "广州", en: "Guangzhou", de: "Guangzhou" }, [
      ["广州塔（小蛮腰）& 海心沙", "Canton Tower & Haixinsha", "Canton Tower & Perlfluss", "sight", 23.1065, 113.3245, 105, 150, "Canton Tower", "600 米羊城第一地标！可登 450 米观景台或坐摩天轮，傍晚在海心桥与花城广场拍小蛮腰绚丽夜景。", "Guangzhou's iconic 600m twisted skyline tower—ride the bubble tram or photograph it glowing from Haixin Bridge at dusk.", "Das 600 m hohe Wahrzeichen Guangzhous – abends spektakulär beleuchtet an der Perlfluss-Promenade.", true],
      ["陈家祠（广东民间工艺博物馆）", "Chen Clan Ancestral Hall", "Ahnenhalle der Familie Chen", "museum", 23.1257, 113.2454, 90, 10, "Chen Clan Ancestral Hall", "「岭南建筑艺术明珠」！屋脊满布叹为观止的陶塑、木雕、砖雕与彩绘，每一处细节都是国宝级工艺。", "The crown jewel of Lingnan architecture—covered in exquisite ceramic roof ridges, woodcarvings, and folk art.", "Meisterwerk der Lingnan-Architektur voller detailreicher Keramik-, Holz- und Steinschnitzereien."],
      ["沙面岛欧陆风情建筑群", "Shamian Island", "Insel Shamian", "walk", 23.1086, 113.2422, 90, 0, "Shamian Island", "百年古榕树掩映下的 150 余座复古欧式洋楼！静谧松弛、移步换景，是全网口碑最高的广州胶片出片圣地。", "Leafy riverside island lined with 150 restored 19th-century European-style mansions beneath giant banyan trees.", "Ruhige Flussinsel mit über 150 historischen europäischen Villen unter mächtigen Banyanbäumen."],
      ["永庆坊 & 粤剧艺术博物馆", "Yongqing Fang & Cantonese Opera Museum", "Altstadt Yongqing Fang & Opernmuseum", "walk", 23.1162, 113.237, 105, 0, "Cantonese Opera Art Museum", "老西关骑楼与潮玩文创完美融合！打卡李小龙祖居、免费岭南园林粤剧博物馆与网红月亮桥夜景。", "Revitalized Xiguan heritage lanes featuring Bruce Lee's ancestral home, Cantonese Opera gardens, and Moon Bridge.", "Historisches Xiguan-Viertel mit Bruce Lees Stammhaus, Lingnan-Gärten und der berühmten Mondbrücke.", true],
      ["石室圣心大教堂", "Sacred Heart Cathedral", "Herz-Jesu-Kathedrale", "sight", 23.1157, 113.2588, 60, 0, "Sacred Heart Cathedral (Guangzhou)", "全球四座全石结构哥特式教堂之一！双尖塔高耸云霄，步入堂内赏华美彩色玫瑰花窗。", "One of the world's few all-granite Gothic cathedrals, famed for soaring twin spires and stained-glass rose windows.", "Eine der seltenen vollständig aus Granit erbauten gotischen Kathedralen mit farbenprächtigen Glasfenstern."],
      ["广东省博物馆", "Guangdong Museum", "Provinzmuseum Guangdong", "museum", 23.1154, 113.3264, 120, 0, "Guangdong Museum", "「月光宝盒」先锋建筑！珍藏端砚、潮州金漆木雕、南海Ⅰ号沉船文物与震撼鲸鱼骨骼标本（需提前免费预约）。", "Striking lacquer-box architecture showcasing Lingnan woodcarvings, maritime Silk Road wrecks, and natural history.", "Beeindruckende moderne Architektur voller Schätze der maritimen Seidenstraße und regionaler Handwerkskunst."],
      ["广州早茶老字号 & 北京路千年古道", "Cantonese Dim Sum & Beijing Road", "Dim Sum & Historische Beijing Road", "food", 23.1243, 113.2689, 105, 130, "Beijing Road, Guangzhou", "「食在广州」灵魂体验！一盅两件叹虾饺、红米肠、叉烧包与艇仔粥，再逛玻璃罩下宋元千年古道与大佛古寺。", "Savor authentic morning dim sum (har gow, siu mai, red rice rolls) before exploring Beijing Road's excavated ancient layers.", "Genieße authentisches Dim Sum und entdecke anschließend die jahrtausendealte Ausgrabungsstraße der Beijing Road."],
      ["珠江夜游（天字码头画舫）", "Pearl River Night Cruise", "Perlfluss-Nachtfahrt", "sight", 23.1151, 113.2699, 75, 98, "Pearl River", "乘游船穿行猎德大桥与广州塔璀璨灯火之间，吹着晚风一次看完花城两岸绝美天际线。", "Sail beneath illuminated bridges and past glittering Canton Tower for Guangzhou's quintessential evening experience.", "Abendliche Bootsfahrt vorbei an beleuchteten Brücken und der funkelnden Skyline rund um den Canton Tower.", true],
    ]),
  },

  // ==================== 21. FLORENCE ====================
  {
    aliases: ["佛罗伦萨", "florence", "firenze", "florenz"],
    name: { zh: "佛罗伦萨", en: "Florence", de: "Florenz" },
    editionLabel: { zh: "佛罗伦萨文艺复兴全览", en: "FLORENCE RENAISSANCE CLASSICS", de: "FLORENZ RENAISSANCE" },
    country: { zh: "意大利", en: "Italy", de: "Italien" },
    lat: 43.7696,
    lng: 11.2558,
    coverLandmarkQuery: "Florence Cathedral",
    season: { zh: "4月-6月 / 9月-10月", en: "Apr–Jun / Sep–Oct", de: "Apr–Jun / Sep–Okt" },
    defaultBudget: 11500,
    spots: expandSpots({ zh: "佛罗伦萨", en: "Florence", de: "Florenz" }, [
      ["圣母百花大教堂（穹顶登顶 & 乔托钟楼）", "Florence Cathedral (Duomo & Dome)", "Kathedrale von Florenz (Duomo)", "sight", 43.7731, 11.256, 135, 220, "Florence Cathedral", "文艺复兴建筑巅峰！白绿粉三色大理石外墙惊艳全城，登顶布鲁内莱斯基红砖大穹顶俯瞰托斯卡纳红瓦屋顶。", "The crowning jewel of the Renaissance—climb Brunelleschi's soaring terracotta dome above marble-clad Santa Maria del Fiore.", "Das Wahrzeichen der Renaissance: Steige auf Brunelleschis gewaltige Kuppel über den roten Dächern der Toskana."],
      ["乌菲兹美术馆", "Uffizi Gallery", "Uffizien", "museum", 43.7678, 11.2553, 150, 210, "Uffizi", "世界最顶级文艺复兴艺术殿堂！亲眼观赏波提切利《维纳斯的诞生》《春》、达·芬奇与拉斐尔真迹。", "One of the world's supreme art museums, home to Botticelli's Birth of Venus, Primavera, and Leonardo da Vinci masterpieces.", "Eines der bedeutendsten Kunstmuseen der Welt mit Botticellis ‚Geburt der Venus‘ und Meisterwerken der Renaissance."],
      ["领主广场 & 韦奇奥宫（旧宫）", "Piazza della Signoria & Palazzo Vecchio", "Piazza della Signoria & Palazzo Vecchio", "sight", 43.7696, 11.2561, 75, 110, "Piazza della Signoria", "佛罗伦萨露天雕塑博物馆！在佣兵凉廊与旧宫城堡前欣赏《帕尔修斯》与大卫像复刻，感受美第奇家族辉煌。", "Florence's grand open-air sculpture plaza framed by fortress-like Palazzo Vecchio and Loggia dei Lanzi.", "Florenz' prachtvoller Skulpturenplatz vor dem festungsartigen Palazzo Vecchio und der Loggia dei Lanzi."],
      ["老桥（维琪奥桥）", "Ponte Vecchio", "Ponte Vecchio", "sight", 43.768, 11.2531, 60, 0, "Ponte Vecchio", "跨越阿诺河的中世纪传奇廊桥！桥上林立百年金银珠宝作坊，站在相邻圣三一桥拍老桥全景与日落倒影最绝。", "Florence's iconic medieval stone bridge lined with overhanging goldsmith shops spanning the Arno River.", "Die weltberühmte mittelalterliche Brücke mit ihren traditionsreichen Goldschmiedeläden über dem Arno."],
      ["学院美术馆（米开朗基罗《大卫》真迹）", "Accademia Gallery (Michelangelo's David)", "Galleria dell'Accademia (David)", "museum", 43.7768, 11.2588, 90, 145, "Galleria dell'Accademia", "专程瞻仰 5.17 米高的米开朗基罗大理石雕塑巅峰之作《大卫》真迹，现场震撼感远超任何照片。", "Stand face-to-face with Michelangelo's breathtaking 5-meter marble masterpiece, David.", "Erlebe Michelangelos weltberühmte über fünf Meter hohe Marmorstatue ‚David‘ im Original."],
      ["米开朗基罗广场日落", "Piazzale Michelangelo Sunset", "Piazzale Michelangelo", "sight", 43.7629, 11.2651, 90, 0, "Piazzale Michelangelo", "全网公认欧洲最浪漫日落观景台！俯瞰圣母百花大教堂穹顶、老桥与阿诺河在金色余晖中闪耀。", "Europe's most romantic sunset terrace overlooking the Duomo dome, Ponte Vecchio, and Tuscan hills glowing gold.", "Europas romantischste Aussichtsterrasse mit unvergesslichem Sonnenuntergang über Dom und Arno.", true],
      ["皮蒂宫 & 波波里花园", "Pitti Palace & Boboli Gardens", "Palazzo Pitti & Boboli-Garten", "sight", 43.7652, 11.25, 120, 160, "Palazzo Pitti", "美第奇家族最后一座宏伟王宫与意大利古典园林典范，登高回望百花大教堂别有一番意境。", "The Medici's vast Renaissance palace opening onto grand terraced Boboli Gardens studded with classical statues.", "Prachtvoller Medici-Palast mit weitläufigem Renaissance-Garten voller Skulpturen und Zypressen."],
      ["佛罗伦萨中央市场 & T骨牛排晚餐", "Mercato Centrale & Florentine Steak", "Mercato Centrale & Bistecca", "food", 43.7764, 11.2539, 90, 260, "Mercato Centrale (Florence)", "品尝全网爆火的百年牛肚包、托斯卡纳手工意面，晚上必吃炭火炙烤厚切佛罗伦萨 T 骨牛排配基安蒂红酒。", "Sample legendary lampredotto sandwiches at the historic iron-and-glass market before dining on classic Bistecca alla Fiorentina.", "Probiere toskanische Spezialitäten in der historischen Markthalle und abends ein klassisches Bistecca alla Fiorentina.", true],
    ]),
  },

  // ==================== 22. SYDNEY ====================
  {
    aliases: ["悉尼", "sydney"],
    name: { zh: "悉尼", en: "Sydney", de: "Sydney" },
    editionLabel: { zh: "悉尼海港与海岸全览", en: "SYDNEY HARBOUR CLASSICS", de: "SYDNEY HARBOUR KLASSIKER" },
    country: { zh: "澳大利亚", en: "Australia", de: "Australien" },
    lat: -33.8688,
    lng: 151.2093,
    coverLandmarkQuery: "Sydney Opera House",
    season: { zh: "9月-11月（蓝花楹季）/ 3月-5月", en: "Sep–Nov / Mar–May", de: "Sep–Nov / März–Mai" },
    defaultBudget: 13500,
    spots: expandSpots({ zh: "悉尼", en: "Sydney", de: "Sydney" }, [
      ["悉尼歌剧院", "Sydney Opera House", "Sydney Opera House", "sight", -33.8568, 151.2153, 105, 220, "Sydney Opera House", "20 世纪最伟大的世界遗产建筑！近距离欣赏白色贝壳瓷砖屋顶，参加入内导览或在海畔台阶吹风打卡。", "Australia's world-famous UNESCO sail-roofed masterpiece perched right over sparkling Sydney Harbour.", "Das weltberühmte UNESCO-Wahrzeichen Australiens mit seinen ikonischen weißen Segeldächern direkt am Hafen."],
      ["悉尼海港大桥 & 岩石区老街", "Sydney Harbour Bridge & The Rocks", "Harbour Bridge & The Rocks", "walk", -33.8523, 151.2108, 105, 0, "Sydney Harbour Bridge", "漫步殖民时期砂岩历史街区「岩石区」，随后步行登上悉尼海港大桥人行道俯瞰歌剧院绝美全景。", "Wander sandstone heritage lanes in The Rocks before walking across Sydney Harbour Bridge overlooking the Opera House.", "Spaziere durch das historische Viertel The Rocks und über die Harbour Bridge mit Blick auf das Opernhaus."],
      ["皇家植物园 & 麦考利夫人座椅", "Royal Botanic Garden & Mrs Macquarie's Chair", "Botanischer Garten & Mrs Macquarie's Chair", "nature", -33.8597, 151.2225, 90, 0, "Royal Botanic Garden, Sydney", "小红书封神的悉尼明信片机位！穿行临海绿地来到麦考利夫人座椅，将歌剧院与海港大桥一次完美同框。", "Stroll lush harbourfront lawns to Mrs Macquarie's Chair—the classic postcard viewpoint framing Opera House and Bridge together.", "Der berühmteste Postkartenblick Sydneys: Opernhaus und Harbour Bridge harmonisch in einem Panorama vereint.", true],
      ["邦迪海滩 & 邦迪至库吉海岸悬崖步道", "Bondi Beach & Coogee Coastal Walk", "Bondi Beach & Küstenwanderweg", "nature", -33.8915, 151.2767, 135, 0, "Bondi Beach", "澳洲最具活力的冲浪金沙滩！打卡悬崖无边泳池 Bondi Icebergs，徒步绝美蔚蓝海岸线步道。", "Australia's iconic golden surf beach—photograph the famous Bondi Icebergs ocean pool and hike the dramatic clifftop trail.", "Australiens berühmtester Surfstrand samt legendärem Felsenpool Bondi Icebergs und spektakulärem Küstenweg."],
      ["达令港（情人港）夜景", "Darling Harbour Waterfront", "Darling Harbour", "walk", -33.8737, 151.1989, 90, 0, "Darling Harbour", "悉尼最浪漫海滨餐饮娱乐区！夜幕下水岸霓虹闪烁，周六晚上还可免费欣赏港湾烟花表演。", "Sydney's lively waterfront promenade buzzing with harbor restaurants, illuminated piers, and weekend fireworks.", "Lebendige Hafenpromenade mit Restaurants, beleuchteten Piers und regelmäßigen Abendfeuerwerken.", true],
      ["维多利亚女王大厦（QVB）", "Queen Victoria Building (QVB)", "Queen Victoria Building", "sight", -33.8718, 151.2067, 75, 0, "Queen Victoria Building", "「全世界最美购物中心」！百年罗马复兴式宏伟穹顶、彩色玻璃与复古皇家悬钟精致如宫殿。", "A grand 19th-century Romanesque Revival landmark crowned with stained-glass domes and ornate hanging clocks.", "Prachtvolles historisches Einkaufspalais mit Glaskuppeln, Mosaikböden und kunstvollen Hängeuhren."],
      ["新南威尔士美术馆 & 圣玛丽大教堂", "Art Gallery of NSW & St Mary's Cathedral", "Art Gallery & St Mary's Cathedral", "museum", -33.8688, 151.2174, 105, 0, "St Mary's Cathedral, Sydney", "免费参观澳洲顶尖艺术馆及新建现代玻璃展馆，顺路打卡海德公园旁宏伟砂岩双塔圣玛丽大教堂。", "Explore world-class Australian & contemporary art for free beside soaring Gothic Revival St Mary's Cathedral.", "Kostenloser Besuch der führenden Kunstgalerie direkt neben der beeindruckenden neugotischen Kathedrale."],
      ["悉尼鱼市场海鲜大餐", "Sydney Fish Market", "Sydney Fish Market", "food", -33.8731, 151.1927, 90, 220, "Sydney Fish Market", "南半球最大海鲜市场！迎着海风现吃新鲜生蚝、澳洲龙虾、三文鱼刺身与芝士焗扇贝。", "The Southern Hemisphere's largest fish market—feast dockside on freshly shucked oysters, lobster, and sashimi.", "Größter Fischmarkt der Südhalbkugel – fangfrische Austern, Hummer und Sashimi direkt am Wasser."],
    ]),
  },

  // ==================== 23. DALI ====================
  {
    aliases: ["大理", "dali"],
    name: { zh: "大理", en: "Dali", de: "Dali" },
    editionLabel: { zh: "大理苍山洱海全览", en: "DALI ERHAI & OLD TOWN", de: "DALI ERHAI-SEE & ALTSTADT" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 25.6948,
    lng: 100.1636,
    coverLandmarkQuery: "洱海",
    season: { zh: "3月-5月 / 9月-11月（四季如春）", en: "Mar–May / Sep–Nov", de: "März–Mai / Sep–Nov" },
    defaultBudget: 3600,
    spots: expandSpots({ zh: "大理", en: "Dali", de: "Dali" }, [
      ["洱海生态廊道 · 龙龛码头日出与 S 弯骑行", "Erhai Lake Greenway & Longkan Pier", "Erhai-See & Uferradweg", "nature", 25.7124, 100.1945, 135, 30, "洱海", "小红书封神的海西骑行路线！从龙龛码头红杉林沿水岸骑行至磻溪网红 S 弯，苍山雪顶与波光洱海一路相伴。", "Cycle the traffic-free western shore of Erhai Lake past redwoods and iconic lakeside curves beneath Cangshan Mountain.", "Radle am malerischen Westufer des Erhai-Sees entlang mit freiem Blick auf das Cangshan-Gebirge."],
      ["大理古城（五华楼 · 人民路 · 洋人街）", "Dali Ancient City", "Altstadt von Dali", "walk", 25.6948, 100.1636, 105, 0, "大理古城", "背靠苍山、面向洱海的千年南诏古城！逛青石板街、五华楼与人民路夜市，尝现烤乳扇与大理酸辣鱼。", "Centuries-old walled Bai town framed by Cangshan peaks—stroll stone lanes and sample grilled rushan milk fans.", "Historische ummauerte Altstadt der Bai-Kultur mit gepflasterten Gassen und lokalen Spezialitäten.", true],
      ["崇圣寺三塔", "Three Pagodas of Chongsheng Temple", "Drei Pagoden von Dali", "sight", 25.7086, 100.1476, 90, 75, "崇圣寺三塔", "大理第一文化地标！千年唐宋三座洁白古塔倒映聚影池，背靠连绵苍山气势巍峨。", "Dali's timeless Tang-dynasty emblem—three slender white pagodas mirrored in ponds against towering peaks.", "Dalis berühmtestes Wahrzeichen: drei jahrtausendealte weiße Pagoden vor imposanter Bergkulisse."],
      ["喜洲古镇（转角楼 · 麦田稻浪）", "Xizhou Ancient Town & Rice Fields", "Altstadt Xizhou & Reisfelder", "walk", 25.853, 100.1355, 105, 40, "喜洲镇", "打卡网红圆弧「转角楼」、风吹麦浪/稻田与严家大院白族民居，必吃刚出炉的甜咸双拼喜洲破酥粑粑。", "Charming Bai heritage village famed for its yellow corner house, golden fields, and freshly baked crispy baba pastries.", "Malerisches Bai-Dorf inmitten weiter Felder, bekannt für traditionelle Architektur und frisches Gebäck."],
      ["双廊古镇 & 太阳宫艺术空间", "Shuanglang Town & Sun Palace", "Shuanglang am Erhai-See", "sight", 25.9102, 100.193, 105, 60, "双廊镇", "「苍洱风光第一镇」！漫步临水亲海巷弄打卡杨丽萍太阳宫，傍晚静赏绝美海东日落。", "Picturesque waterfront village on Erhai's eastern shore renowned for serene sunset views across the lake.", "Idyllisches Uferdorf am Ostufer mit traumhaften Sonnenuntergängen über dem Erhai-See.", true],
      ["理想邦（圣托里尼）& 文笔村彩虹公路", "Ideal Land & Wenbi Village", "Aussichtspunkt Haidong", "sight", 25.6435, 100.2442, 90, 0, "洱海", "纯白蓝顶悬崖建筑与直通洱海的彩虹下坡路，小红书爆火的海东全景旅拍机位。", "Mediterranean-inspired cliffside terraces overlooking the entire turquoise expanse of Erhai Lake.", "Weiße Terrassen hoch über dem Ostufer mit weitem Panoramablick über den gesamten See.", true],
      ["苍山洗马潭大索道", "Cangshan Mountain Cableway", "Cangshan-Gebirge Seilbahn", "nature", 25.689, 100.131, 150, 260, "点苍山", "乘高空索道直上 3900 米高山云海，俯瞰整片洱海全景与千年大理坝子。", "Ride the scenic cable car up Cangshan's dramatic ridges for sweeping clouds and bird's-eye views of Erhai.", "Mit der Seilbahn hinauf in die beeindruckende Bergwelt des Cangshan mit Blick über den See."],
      ["沙溪古镇 / 大理白族野生菌火锅", "Yunnan Wild Mushroom Hotpot Feast", "Yunnan-Pilz-Hotpot", "food", 25.6912, 100.1665, 90, 145, "沙溪古镇", "来云南必吃的鲜掉眉毛野生菌土鸡火锅与铜瓢牛肉，配一杯风花雪月精酿圆满收官。", "Savor Yunnan's signature fragrant wild mushroom chicken hotpot—a quintessential Dali culinary finale.", "Authentischer Yunnan-Wildpilz-Hotpot – das kulinarische Highlight jeder Dali-Reise.", true],
    ]),
  },

  // ==================== 24. LIJIANG ====================
  {
    aliases: ["丽江", "lijiang"],
    name: { zh: "丽江", en: "Lijiang", de: "Lijiang" },
    editionLabel: { zh: "丽江雪山与古城全览", en: "LIJIANG SNOW MOUNTAIN & OLD TOWN", de: "LIJIANG SCHNEEBERG & ALTSTADT" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 26.8721,
    lng: 100.2299,
    coverLandmarkQuery: "Jade Dragon Snow Mountain",
    season: { zh: "10月-次年5月（日照金山概率最高）", en: "Oct–May (Clear Snow Peaks)", de: "Okt–Mai (Klare Bergsicht)" },
    defaultBudget: 3900,
    spots: expandSpots({ zh: "丽江", en: "Lijiang", de: "Lijiang" }, [
      ["玉龙雪山冰川公园大索道", "Jade Dragon Snow Mountain Glacier Park", "Jadedrachen-Schneeberg", "nature", 27.118, 100.193, 180, 240, "Jade Dragon Snow Mountain", "纳西族神山！乘大索道直抵 4506 米冰川观景台并挑战 4680 米石碑，近距离震撼仰望终年积雪（提前抢票）。", "Ascend by cable car to 4,506m Glacier Park atop sacred snow-capped peaks (book cableway tickets ahead).", "Mit der Seilbahn hinauf auf 4.506 m zum Gletscherpark des majestätischen Jadedrachen-Schneebergs."],
      ["蓝月谷（白水河）", "Blue Moon Valley", "Blaues-Mond-Tal", "nature", 27.136, 100.244, 105, 50, "Jade Dragon Snow Mountain", "玉龙雪山脚下宛如蒂芙尼蓝宝石的冰川融水阶梯湖泊，随手一拍就是九寨沟级仙境大片。", "Terraced turquoise glacial lakes sparkling beneath snow-covered peaks—one of Yunnan's most surreal sights.", "Türkisfarbene Gletscherseen am Fuß der schneebedeckten Gipfel – ein unvergessliches Naturwunder."],
      ["丽江古城（大水车 · 四方街 · 大研花巷）", "Old Town of Lijiang", "Altstadt von Lijiang", "walk", 26.8721, 100.2341, 120, 0, "Old Town of Lijiang", "世界文化遗产高原姑苏！小桥流水穿城而过，打卡标志大水车、油纸伞街与灯火璀璨的夜景。", "UNESCO cobbled canals, wooden bridges, and lantern-lit Naxi courtyards crowned by iconic twin waterwheels.", "UNESCO-Altstadt mit klaren Kanälen, Holzbrücken und stimmungsvoll beleuchteten Gassen am Abend.", true],
      ["木府 & 狮子山万古楼全景", "Mu's Residence & Lion Hill Panorama", "Mu-Palast & Löwenhügel", "sight", 26.8685, 100.2335, 105, 75, "Mufu (Lijiang)", "「北有故宫，南有木府」！参观气势恢宏的纳西土司王宫，再登狮子山俯瞰万顷青瓦古城与远方雪山。", "Explore the grand Naxi chieftain palace before climbing Lion Hill for sweeping views over tiled roofs to the snow peaks.", "Prachtvoller Palast der Naxi-Herrscher mit anschließendem Panoramablick über die gesamte Altstadt."],
      ["黑龙潭公园（日照金山倒影）", "Black Dragon Pool", "Teich des Schwarzen Drachen", "nature", 26.8856, 100.2345, 75, 0, "Black Dragon Pool", "丽江明信片经典机位！清晨在此将五孔桥、得月楼与玉龙雪山日照金山同框倒映碧潭。", "Lijiang's iconic postcard view aligning five-arch bridges and pavilions with Jade Dragon Snow Mountain reflected in clear water.", "Der berühmteste Postkartenblick Lijiangs: Brücke, Pavillon und Schneeberg spiegeln sich perfekt im klaren Wasser."],
      ["束河古镇", "Shuhe Ancient Town", "Altstadt Shuhe", "walk", 26.9212, 100.205, 90, 0, "Shuhe", "比大研古城更清幽古朴的茶马古道重镇，漫步青龙石桥与九鼎龙潭，感受慢节奏柔软时光。", "A quieter, cobblestoned Tea Horse Road heritage village with ancient stone bridges and clear mountain springs.", "Ruhigeres historisches Dorf an der alten Tee-Pferde-Straße mit Steinbrücken und klaren Quellen."],
      ["白沙古镇（雪山正对咖啡屋顶）", "Baisha Ancient Town", "Altstadt Baisha", "walk", 26.9585, 100.214, 90, 0, "Baisha, Lijiang", "小红书丽江顶流！离玉龙雪山最近的原生态古镇，在老街抬头便是扑面而来的巍峨雪山与明代白沙壁画。", "The closest historic Naxi village to Jade Dragon Snow Mountain, famed for unobstructed snow-peak street views.", "Das ursprünglichste Naxi-Dorf mit direktem, freiem Blick auf die nahen Schneegipfel."],
      ["丽江腊排骨火锅 & 纳西地道菜", "Lijiang Cured Pork Rib Hotpot", "Traditionelle Naxi-Küche", "food", 26.871, 100.236, 90, 120, "Lijiang", "品尝丽江招牌烟熏腊排骨火锅、鸡豆凉粉与纳西烤肉，在微醺民谣声中感受古城夜色。", "Warm up with savory Lijiang cured pork rib hotpot and local chickpea jelly after a day in the mountains.", "Genieße den berühmten Lijiang-Rippchen-Hotpot und authentische Naxi-Spezialitäten am Abend.", true],
    ]),
  },

  // ==================== 25. SANYA ====================
  {
    aliases: ["三亚", "sanya"],
    name: { zh: "三亚", en: "Sanya", de: "Sanya" },
    editionLabel: { zh: "三亚椰风看海全览", en: "SANYA TROPICAL COAST", de: "SANYA TROPENKÜSTE" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 18.2528,
    lng: 109.5119,
    coverLandmarkQuery: "Wuzhizhou Island",
    season: { zh: "11月-次年4月（避寒暖冬首选）", en: "Nov–Apr (Warm Tropical Escape)", de: "Nov–Apr (Sonniger Winter)" },
    defaultBudget: 5200,
    spots: expandSpots({ zh: "三亚", en: "Sanya", de: "Sanya" }, [
      ["蜈支洲岛（果冻海潜水）", "Wuzhizhou Island", "Insel Wuzhizhou", "nature", 18.3128, 109.7634, 210, 144, "Wuzhizhou Island", "三亚水质最通透的「玻璃果冻海」！打卡情人桥、观日岩与私人订制泳池，体验浮潜与拖伞。", "Sanya's clearest turquoise coral island—ideal for snorkeling, Lover's Bridge photos, and white-sand relaxation.", "Sanyas kristallklarste Koralleninsel mit weißen Stränden, Schnorchelrevieren und türkisfarbenem Wasser."],
      ["椰梦长廊日落", "Coconut Dream Corridor Sunset", "Palmenpromenade Sanya Bay", "nature", 18.2735, 109.452, 90, 0, "Sanya Bay", "20 公里绵延椰林海岸线！17:30 守候海平面满天橘子海晚霞，随手拍出电影感剪影。", "A 20km palm-fringed beachfront famed for fiery golden-orange sunsets over Sanya Bay.", "20 Kilometer lange Palmenpromenade – der schönste Platz für leuchtende Sonnenuntergänge am Meer.", true],
      ["南山文化旅游区（108米海上观音）", "Nanshan 108m Guanyin Statue", "Nanshan-Tempel & Guanyin-Statue", "sight", 18.2923, 109.2088, 150, 129, "Guanyin of Nanshan", "震撼人心的 108 米世界最高海上三面观音像矗立碧海之上，抱佛脚祈福仪式感拉满。", "Marvel at the monumental 108-meter white Guanyin statue rising majestically directly from the South China Sea.", "Bewundere die gewaltige 108 Meter hohe weiße Guanyin-Statue mitten im Südchinesischen Meer."],
      ["亚龙湾热带天堂森林公园（过江龙索桥）", "Yalong Bay Tropical Paradise Forest Park", "Yalong Bay Tropenpark", "nature", 18.2412, 109.6442, 135, 158, "Yalong Bay", "《非诚勿扰2》取景地！走过悬空过江龙索桥与全海景玻璃栈道，俯瞰「天下第一湾」月牙白沙滩。", "Walk suspension bridges and glass skywalks high above emerald rainforest overlooking crescent-shaped Yalong Bay.", "Hängebrücken und gläserne Aussichtsplattformen hoch über dem Regenwald und der traumhaften Yalong Bay."],
      ["天涯小镇（蓝白海边小巷）", "Tianya Seaside Town", "Küstenort Tianya", "walk", 18.3016, 109.3492, 90, 0, "Tianya Haijiao", "小红书超火蓝白渔村！五条通往蔚蓝大海的宝藏海景街巷，吹海风喝清补凉极度治愈。", "Photogenic blue-and-white coastal village whose narrow alleys open straight onto turquoise waves.", "Malerisches blau-weißes Küstendorf, dessen Gassen direkt auf das türkisfarbene Meer führen."],
      ["西岛（牛王岭 & 海上书屋）", "West Island (Xidao)", "Westinsel Xidao", "nature", 18.2398, 109.3663, 150, 98, "Sanya", "一半原生态渔村一半珊瑚海！租小电驴环岛逛百年珊瑚老屋、海上书房与牛王岭木栈道。", "Laid-back coral fishing island featuring a floating sea-boat library and scenic coastal cliff trails.", "Entspannte Koralleninsel mit schwimmender Bibliothek und ursprünglichem Fischerdorf-Charme."],
      ["亚特兰蒂斯失落的空间水族馆 & 后海村", "Atlantis Lost Chambers Aquarium & Houhai", "Atlantis Aquarium & Houhai", "sight", 18.352, 109.742, 120, 228, "Haitang Bay", "打卡 16.5 米巨型大使环礁湖透明海底幕墙，傍晚去冲浪圣地后海村听海逛夜市。", "Stand before the towering 16.5m lagoon viewing wall at Atlantis, then unwind at surfer-vibe Houhai Village.", "Riesiges Meeresaquarium in Haitang Bay kombiniert mit dem entspannten Surfer-Flair von Houhai."],
      ["第一市场海鲜加工 & 椰子鸡火锅", "First Market Seafood & Coconut Chicken", "Meeresfrüchtemarkt & Kokosnuss-Hotpot", "food", 18.246, 109.5055, 90, 180, "Sanya", "现挑波士顿龙虾、皮皮虾与芒果螺现场加工，再配一锅清甜椰汁文昌鸡与鲜榨芒果冰。", "Feast on freshly picked local seafood and Hainan's signature sweet coconut-water Wenchang chicken hotpot.", "Fangfrische Meeresfrüchte und Hainans berühmter Kokoswasser-Hähnchen-Hotpot am Abend.", true],
    ]),
  },

  // ==================== 26. SUZHOU ====================
  {
    aliases: ["苏州", "suzhou"],
    name: { zh: "苏州", en: "Suzhou", de: "Suzhou" },
    editionLabel: { zh: "苏州园林与水乡全览", en: "SUZHOU CLASSICAL GARDENS", de: "SUZHOU GÄRTEN & KANÄLE" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 31.2989,
    lng: 120.5853,
    coverLandmarkQuery: "Humble Administrator's Garden",
    season: { zh: "3月-5月 / 9月-11月", en: "Mar–May / Sep–Nov", de: "März–Mai / Sep–Nov" },
    defaultBudget: 3200,
    spots: expandSpots({ zh: "苏州", en: "Suzhou", de: "Suzhou" }, [
      ["拙政园", "Humble Administrator's Garden", "Garten des bescheidenen Beamten", "sight", 31.3243, 120.6292, 120, 80, "Humble Administrator's Garden", "中国四大名园之首、世界文化遗产！亭台楼阁映荷池，一步一景尽显江南造园艺术巅峰。", "China's finest UNESCO classical garden—linked lotus ponds, zigzag bridges, and poetic Ming pavilions.", "Chinas berühmtester UNESCO-Garten voller Lotusteiche, Holzpavillons und klassischer Gartenkunst."],
      ["苏州博物馆（贝聿铭封山之作）", "Suzhou Museum (I.M. Pei)", "Suzhou-Museum (I.M. Pei)", "museum", 31.3237, 120.6275, 105, 0, "Suzhou Museum", "紧邻拙政园！建筑大师贝聿铭以粉墙黛瓦几何线条演绎现代江南水墨画，中庭片石假山惊艳绝伦（提前免费预约）。", "Architectural masterwork by I.M. Pei blending whitewashed geometric walls with classical rock-and-water courtyards.", "Architektur-Meisterwerk von I.M. Pei, das moderne Geometrie und traditionelle Gartenkunst vereint."],
      ["平江路历史街区 & 手摇船听评弹", "Pingjiang Road Historic Canal Street", "Historische Kanalstraße Pingjiang", "walk", 31.3178, 120.6317, 105, 60, "Pingjiang Road", "「一条平江路，半座姑苏城」！乘江南手摇船听船娘吴侬软语小调，沿青石水巷品尝苏式绿豆汤与生煎。", "Stroll centuries-old canal-side flagstone lanes, glide by wooden boat, and listen to Suzhou pingtan ballads.", "Jahrhundertealte Kanalgassen mit traditionellen Holzbooten und klassischer Suzhou-Musik."],
      ["狮子林", "Lion Grove Garden", "Löwenwald-Garten", "sight", 31.3212, 120.6285, 75, 40, "Lion Grove Garden", "以「假山王国」闻名的世界遗产元代名园，乾隆皇帝六下江南必游的奇峰太湖石迷宫。", "UNESCO Yuan-dynasty garden famed for its labyrinth of sculpted Taihu limestone rockeries.", "UNESCO-Garten aus der Yuan-Dynastie, berühmt für sein kunstvolles Felsenlabyrinth."],
      ["虎丘山风景名胜区（云岩寺塔）", "Tiger Hill & Leaning Pagoda", "Tigerhügel & Schiefe Pagode", "sight", 31.3358, 120.5762, 105, 70, "Tiger Hill, Suzhou", "「到苏州不游虎丘乃憾事也」！打卡千年中国第一斜塔云岩寺塔与剑池崖刻。", "Home to China's 1,000-year-old Leaning Pagoda and legendary Sword Pond amidst lush hillside gardens.", "Heimat der über 1.000 Jahre alten Schiefen Pagode von Suzhou inmitten grüner Parkanlagen."],
      ["寒山寺", "Hanshan Temple", "Hanshan-Tempel", "sight", 31.3106, 120.568, 75, 20, "Hanshan Temple", "「姑苏城外寒山寺，夜半钟声到客船」！黄墙枫桥意境悠远，可亲手敲钟祈福。", "Immortalized in Tang poetry—yellow temple walls beside Maple Bridge along the ancient Grand Canal.", "Weltberühmt durch klassische Tang-Gedichte – gelbe Tempelmauern direkt am historischen Kaiserkanal."],
      ["七里山塘街夜景", "Shantang Street Night View", "Shantang-Kanalstraße bei Nacht", "food", 31.3198, 120.6012, 105, 130, "Shantang Street", "曹雪芹笔下「红尘中一二等富贵风流之地」！入夜红灯笼倒映运河，打卡百年老字号松鼠桂鱼与蟹黄面。", "Lantern-lit 1,200-year-old canal street glowing at night—dine on iconic squirrel-shaped mandarin fish and crab noodles.", "Abends im Licht hunderter roter Laternen am Kanal – perfekt für berühmte Suzhou-Küche.", true],
      ["金鸡湖 & 东方之门日落夜景", "Jinji Lake & Gate of the Orient", "Jinji-See & Moderne Skyline", "sight", 31.3168, 120.6788, 90, 0, "Gate of the Orient", "打卡「大秋裤」东方之门与苏州现代摩登湖畔日落，感受古今双面绣的绝妙反差。", "Watch modern Suzhou's glittering skyline and iconic Gate of the Orient light up across breezy Jinji Lake.", "Moderner Kontrast zum historischen Suzhou: leuchtende Skyline und Sonnenuntergang am Jinji-See.", true],
    ]),
  },

  // ==================== 27. QINGDAO ====================
  {
    aliases: ["青岛", "qingdao", "tsingtao"],
    name: { zh: "青岛", en: "Qingdao", de: "Qingdao" },
    editionLabel: { zh: "青岛红瓦碧海全览", en: "QINGDAO COAST & HERITAGE", de: "QINGDAO KÜSTE & ARCHITEKTUR" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 36.0671,
    lng: 120.3826,
    coverLandmarkQuery: "Zhanqiao Pier",
    season: { zh: "5月-10月（避暑海滨与啤酒节）", en: "May–Oct (Summer Sea Breeze)", de: "Mai–Okt (Sommer & Meer)" },
    defaultBudget: 3400,
    spots: expandSpots({ zh: "青岛", en: "Qingdao", de: "Qingdao" }, [
      ["栈桥 & 回澜阁", "Zhanqiao Pier", "Zhanqiao-Seebrücke", "sight", 36.0605, 120.3189, 75, 0, "Zhanqiao Pier", "青岛百年第一地标！440 米长堤伸入蔚蓝大海直达八角回澜阁，冬春更可邂逅万千盘旋海鸥。", "Qingdao's century-old 440m pier stretching into the Yellow Sea to iconic Huilan Pavilion.", "Qingdaos Wahrzeichen von 1892 – die 440 m lange Seebrücke führt direkt zum achteckigen Pavillon."],
      ["圣弥厄尔天主教堂 & 大学路网红红墙", "St. Michael's Cathedral & Daxue Road", "St.-Michaels-Kathedrale", "sight", 36.0679, 120.3198, 90, 10, "St. Michael's Cathedral, Qingdao", "双尖塔哥特罗马复兴教堂绝美出片，顺路步行打卡红瓦黄墙「大学路」转角与老舍故居。", "Twin-spired 1934 German-era cathedral paired with Qingdao's photogenic red-walled Daxue Road arts quarter.", "Historische Doppelturm-Kathedrale kombiniert mit dem beliebten Künstlerviertel der Daxue Road."],
      ["信号山公园（360° 俯瞰红瓦绿树碧海蓝天）", "Signal Hill Park Panorama", "Signalberg Panorama", "nature", 36.0645, 120.3282, 75, 15, "Signal Hill Park", "康有为赞誉「红瓦绿树，碧海蓝天」的最佳观景点！登上红色蘑菇楼俯瞰整片德式老城与大海。", "Climb to the red domed pavilion for Qingdao's quintessential panorama of terracotta roofs meeting blue sea.", "Der beste Panoramablick über die roten Dächer der historischen Altstadt und das blaue Meer."],
      ["八大关风景区 & 第二海水浴场", "Badaguan Historic Villas & Beach", "Villenviertel Badaguan", "walk", 36.0512, 120.3515, 105, 20, "Badaguan", "「万国建筑博览馆」！林荫大道藏着花石楼、公主楼等 200 余座欧式洋楼，步行直通温柔沙滩与网红海边石洞。", "Leafy seaside lanes lined with 200 European-style villas including Castle-like Huashi Villa beside sandy bays.", "Grüne Alleen mit über 200 historischen europäischen Villen direkt an malerischen Badebuchten."],
      ["青岛啤酒博物馆", "Tsingtao Beer Museum", "Tsingtao-Biermuseum", "museum", 36.0796, 120.3435, 90, 60, "Tsingtao Brewery", "1903 年百年老酒厂原址！品尝出厂不到一小时的冰爽原浆啤酒配特色啤酒豆，微醺快乐值拉满。", "Housed inside the historic 1903 brewery—tour copper brewhouses and taste ultra-fresh unfiltered raw draft beer.", "Im historischen Brauereigebäude von 1903 – inklusive Verkostung von frischem, ungefiltertem Bier."],
      ["琴屿路 & 小青岛日落", "Qinyu Road & Little Qingdao Sunset", "Küstenpromenade Qinyu Road", "walk", 36.0532, 120.3248, 90, 0, "Little Qingdao Island", "小红书青岛最浪漫沿海 S 弯漫步道！白色灯塔、听海礁石与金色晚霞氛围感封神。", "Qingdao's most romantic curving seafront promenade facing Little Qingdao's white lighthouse at golden hour.", "Malerische Küstenpromenade mit weißem Leuchtturm – besonders romantisch zum Sonnenuntergang.", true],
      ["五四广场 & 奥帆中心灯光秀", "May Fourth Square & Olympic Sailing Center", "Platz des 4. Mai & Skyline", "sight", 36.0639, 120.3822, 90, 0, "May Fourth Square", "打卡红色火炬雕塑「五月的风」，入夜欣赏浮山湾绵延数公里的巨幕城市灯光秀。", "Admire the iconic crimson May Wind sculpture and dazzling Fushan Bay skyscraper light shows after dark.", "Das rote Wahrzeichen ‚Wind des Mai‘ und die spektakuläre abendliche Skyline-Lichtshow an der Bucht.", true],
      ["台东夜市 & 啤酒屋海鲜大餐", "Taidong Night Market & Beer House Seafood", "Taidong-Nachtmarkt & Meeresfrüchte", "food", 36.0824, 120.3578, 90, 140, "Qingdao", "塑料袋打鲜啤、辣炒蛤蜊、海肠捞饭与鲅鱼水饺，沉浸体验最接地气的青岛烟火气。", "Live like a local with bagged draft Tsingtao beer, spicy clams, and fresh sea-intestine rice at lively beer houses.", "Authentisches Qingdao-Erlebnis mit frischem Fassbier, würzigen Muscheln und lokalen Meeresfrüchten.", true],
    ]),
  },

  // ==================== 28. CHANGSHA ====================
  {
    aliases: ["长沙", "changsha"],
    name: { zh: "长沙", en: "Changsha", de: "Changsha" },
    editionLabel: { zh: "长沙星城与烟火全览", en: "CHANGSHA HERITAGE & NIGHTLIFE", de: "CHANGSHA KULTUR & NACHTLEBEN" },
    country: { zh: "中国", en: "China", de: "China" },
    lat: 28.2282,
    lng: 112.9388,
    coverLandmarkQuery: "Orange Isle",
    season: { zh: "3月-5月 / 9月-11月（秋季岳麓红枫）", en: "Mar–May / Sep–Nov", de: "März–Mai / Sep–Nov" },
    defaultBudget: 3000,
    spots: expandSpots({ zh: "长沙", en: "Changsha", de: "Changsha" }, [
      ["橘子洲头", "Orange Isle (Juzizhou)", "Orangeninsel Juzizhou", "sight", 28.1725, 112.9616, 120, 40, "Orange Isle", "湘江江心世界最大内陆洲！乘观光小火车直抵青年毛泽东巨型雕塑广场，感受「独立寒秋，湘江北去」。", "Scenic island dividing the Xiang River, crowned by the monumental young Mao Zedong sculpture at its southern tip.", "Die berühmte Flussinsel im Xiang-Fluss mit der monumentalen Skulptur an ihrer Südspitze."],
      ["岳麓山 & 岳麓书院 & 爱晚亭", "Yuelu Mountain, Academy & Aiwan Pavilion", "Yuelu-Berg & Historische Akademie", "nature", 28.1818, 112.9395, 150, 40, "Yuelu Academy", "千年湖湘文脉「岳麓书院」与四大名亭之一「爱晚亭」，乘滑道或缆车俯瞰星城与湘江全景。", "Explore 1,000-year-old Yuelu Academy and maple-shaded Aiwan Pavilion before riding the cable car over the city.", "Jahrtausendealte Akademie, der berühmte Aiwan-Pavillon und Panoramablick über den Xiang-Fluss."],
      ["湖南博物院（马王堆汉墓展）", "Hunan Museum (Mawangdui Han Tombs)", "Provinzmuseum Hunan", "museum", 28.2116, 112.9937, 135, 0, "Hunan Museum", "中国顶级宝藏博物馆！亲眼震撼仰望素纱襌衣、T 形帛画与两千年前辛追夫人马王堆传奇（务必提前抢免费票）。", "Home to the extraordinary 2,100-year-old Mawangdui Han Tomb artifacts including gossamer silk robes (pre-book free entry).", "Weltberühmt für die sensationellen über 2.100 Jahre alten Funde aus den Han-Gräbern von Mawangdui."],
      ["五一广场 & IFS 国金中心 & 黄兴路步行街", "Wuyi Square, IFS & Huangxing Street", "Wuyi-Platz & Innenstadt", "walk", 28.1947, 112.9765, 105, 0, "Changsha IFS", "长沙潮流心脏！登 IFS 7 楼打卡 KAWS 雕塑，一路狂炫茶颜悦色、黑色经典臭豆腐与糖油粑粑。", "Changsha's neon-lit downtown heart—snap KAWS on the IFS rooftop and taste signature milk tea and stinky tofu.", "Das pulsierende Zentrum Changshas voller Streetfood, Neonlichter und moderner Kunst.", true],
      ["杜甫江阁夜景", "Du Fu Pavilion Night View", "Du-Fu-Pavillon bei Nacht", "sight", 28.1872, 112.9685, 60, 11, "Du Fu Pavilion", "小红书全网爆火「盛唐亮灯瞬间」！19:30 守候江阁金碧辉煌全塔点亮，隔江遥望橘子洲绝美夜景。", "Iconic riverside Tang-style pavilion that erupts in golden illumination at dusk overlooking Orange Isle.", "Prachtvoller Uferpavillon im Tang-Stil – abends golden beleuchtet mit Blick auf die Orangeninsel.", true],
      ["太平老街 & 坡子街 & 超级文和友", "Taiping Old Street, Pozi Street & Wenheyou", "Altstadt & Streetfood-Meilen", "food", 28.1924, 112.9718, 120, 160, "Changsha", "钻进贾谊故居所在的百年太平街与 80 年代复古奇观超级文和友，狂吃口味虾、辣椒炒肉与剁椒鱼头。", "Feast your way through historic food alleys and retro Wenheyou on spicy crayfish and iconic Hunan dishes.", "Historische Gassen voller berühmter scharfer Hunan-Spezialitäten und nostalgischem Retro-Flair.", true],
      ["谢子龙影像艺术馆 & 李自健美术馆", "Xie Zilong Photography Museum", "Xie-Zilong-Fotomuseum", "museum", 28.1286, 112.9508, 105, 50, "Changsha", "全网最出片清水混凝土极简建筑奇迹！纯白光影墙与天鹅湖畔极具高级杂志氛围感。", "Minimalist architectural icon in pale concrete celebrated nationwide for dramatic geometric light and exhibitions.", "Minimalistisches Architektur-Highlight aus Sichtbeton direkt am Wasser – ein Paradies für Fotografie-Fans."],
    ]),
  },

  // ==================== 29. AMSTERDAM ====================
  {
    aliases: ["阿姆斯特丹", "amsterdam"],
    name: { zh: "阿姆斯特丹", en: "Amsterdam", de: "Amsterdam" },
    editionLabel: { zh: "阿姆斯特丹运河与艺术全览", en: "AMSTERDAM CANALS & MASTERS", de: "AMSTERDAM GRACHTEN & KUNST" },
    country: { zh: "荷兰", en: "Netherlands", de: "Niederlande" },
    lat: 52.3676,
    lng: 4.9041,
    coverLandmarkQuery: "Canals of Amsterdam",
    season: { zh: "4月-5月（郁金香花季）/ 6月-9月", en: "Apr–May (Tulips) / Jun–Sep", de: "Apr–Mai (Tulpen) / Jun–Sep" },
    defaultBudget: 13000,
    spots: expandSpots({ zh: "阿姆斯特丹", en: "Amsterdam", de: "Amsterdam" }, [
      ["荷兰国立博物馆（伦勃朗《夜巡》）", "Rijksmuseum", "Rijksmuseum", "museum", 52.36, 4.8852, 135, 180, "Rijksmuseum", "荷兰艺术圣殿！亲眼仰望镇馆之宝伦勃朗《夜巡》、维米尔《倒牛奶的女仆》与美到窒息的百年图书室。", "The Netherlands' flagship museum showcasing Rembrandt's Night Watch, Vermeer's Milkmaid, and a grand historic library.", "Das berühmteste Museum der Niederlande mit Rembrandts ‚Nachtwache‘ und Vermeers Meisterwerken."],
      ["梵高博物馆", "Van Gogh Museum", "Van Gogh Museum", "museum", 52.3584, 4.8811, 120, 175, "Van Gogh Museum", "全球收藏梵高真迹最多的殿堂！近距离感受《向日葵》《杏花》《吃土豆的人》炽热笔触（需提前数周抢票）。", "Home to the world's largest collection of Van Gogh paintings including Sunflowers and Almond Blossom (book weeks ahead).", "Die weltweit größte Sammlung von Werken Vincent van Goghs – unbedingt Wochen im Voraus buchen."],
      ["阿姆斯特丹运河游船（世界遗产环城水系）", "Amsterdam Canal Cruise", "Grachtenfahrt Amsterdam", "sight", 52.3745, 4.8975, 75, 155, "Canals of Amsterdam", "打开阿姆斯特丹最浪漫的方式！乘玻璃敞篷游船穿行 17 世纪黄金时代山形屋与百座拱桥之间。", "Glide past 17th-century gabled canal houses and illuminated stone bridges through UNESCO-listed waterways.", "Gleite vorbei an historischen Giebelhäusern und beleuchteten Brücken durch den UNESCO-Grachtengürtel.", true],
      ["约旦区（Jordaan）& 九小街 & 安妮之家", "Jordaan, Nine Streets & Anne Frank House", "Jordaan & Anne-Frank-Haus", "walk", 52.3752, 4.884, 120, 125, "Anne Frank House", "漫步全城最具文艺气息的约旦运河区与九小街买手店，并参观发人深省的安妮·弗兰克故居。", "Explore charming boutique-filled Nine Streets and visit the poignant historic Anne Frank House along Prinsengracht.", "Spaziere durch die malerischen Neun Straßen im Jordaan-Viertel und besuche das bewegende Anne-Frank-Haus."],
      ["水坝广场 & 阿姆斯特丹王宫", "Dam Square & Royal Palace", "Dam-Platz & Königlicher Palast", "sight", 52.3731, 4.8926, 75, 100, "Royal Palace of Amsterdam", "阿姆斯特丹历史原点！宏伟巴洛克市民大厅与白鸽广场展现荷兰黄金时代荣光。", "The city's historic heart anchored by the grand 17th-century Royal Palace and lively Dam Square.", "Das historische Zentrum Amsterdams rund um den prächtigen Königlichen Palast."],
      ["桑斯安斯风车村（Zaanse Schans）", "Zaanse Schans Windmill Village", "Windmühlendorf Zaanse Schans", "sight", 52.4731, 4.8166, 135, 90, "Zaanse Schans", "距离市中心仅 20 分钟！童话般的绿色木屋、旋转百年大风车、木鞋工坊与现切荷兰奶酪一站打卡。", "A living Dutch postcard just 20 minutes away with working historic windmills, clog workshops, and cheese tastings.", "Nur 20 Minuten entfernt: historische Windmühlen, grüne Holzhäuser, Holzschuhmacherei und Käse."],
      ["海尼根体验馆 / A'DAM 观景台高空秋千", "A'DAM Lookout & Over-the-Edge Swing", "A'DAM Lookout Aussichtsplattform", "sight", 52.3839, 4.9022, 90, 140, "A'DAM Tower", "乘免费渡轮过 IJ 河登顶 360° 全景天台，大胆打卡欧洲最高悬空屋顶秋千俯瞰落日运河城。", "Ride the free ferry across the IJ River for 360° rooftop panoramas and Europe's highest over-the-edge swing.", "Kostenlose Fähre zum 360°-Panoramadeck mit Europas höchster Schaukel über der Stadt.", true],
      ["阿尔伯特市场（现烤焦糖华夫饼）", "Albert Cuyp Market & Dutch Stroopwafel", "Albert-Cuyp-Markt", "food", 52.3559, 4.895, 75, 120, "Albert Cuyp Market", "百年露天市集！必吃热腾腾现压焦糖华夫饼、鲜嫩生鲱鱼与黄金芝士脆炸丸子 Bitterballen。", "Taste warm freshly pressed stroopwafels, Dutch herring, and crispy bitterballen at Amsterdam's liveliest street market.", "Probiere frische warme Stroopwafels und holländische Spezialitäten auf Amsterdams berühmtestem Straßenmarkt."],
    ]),
  },

  // ==================== 30. VENICE ====================
  {
    aliases: ["威尼斯", "venice", "venezia", "venedig"],
    name: { zh: "威尼斯", en: "Venice", de: "Venedig" },
    editionLabel: { zh: "威尼斯水城浪漫全览", en: "VENICE LAGOON & PALACES", de: "VENEDIG LAGUNE & PALÄSTE" },
    country: { zh: "意大利", en: "Italy", de: "Italien" },
    lat: 45.4408,
    lng: 12.3155,
    coverLandmarkQuery: "Grand Canal (Venice)",
    season: { zh: "4月-6月 / 9月-10月 / 2月狂欢节", en: "Apr–Jun / Sep–Oct", de: "Apr–Jun / Sep–Okt" },
    defaultBudget: 13500,
    spots: expandSpots({ zh: "威尼斯", en: "Venice", de: "Venedig" }, [
      ["圣马可广场 & 圣马可大教堂", "St. Mark's Square & Basilica", "Markusplatz & Markusdom", "sight", 45.4342, 12.3388, 105, 80, "St Mark's Basilica", "拿破仑盛赞「欧洲最美客厅」！步入 8000 平方米金色拜占庭马赛克穹顶教堂，登钟楼俯瞰整座泻湖红屋顶。", "Napoleon's 'Drawing Room of Europe'—marvel at shimmering golden Byzantine mosaics inside the Basilica and climb the Campanile.", "Der berühmteste Platz Europas mit den goldenen Mosaiken des Markusdoms und Blick vom Campanile."],
      ["总督宫 & 叹息桥", "Doge's Palace & Bridge of Sighs", "Dogenpalast & Seufzerbrücke", "museum", 45.4337, 12.3404, 120, 235, "Doge's Palace", "威尼斯共和国权力巅峰！走过宏伟黄金阶梯与世界最大油画大厅，亲身穿越传说中的巴洛克石雕「叹息桥」。", "Walk the opulent gilded chambers of Venetian Doges and step directly inside the legendary enclosed Bridge of Sighs.", "Prunkvolle Säle der venezianischen Dogen inklusive Überquerung der weltberühmten Seufzerbrücke."],
      ["里亚托桥 & 大运河水上巴士", "Rialto Bridge & Grand Canal Vaporetto", "Rialtobrücke & Canal Grande", "sight", 45.438, 12.3359, 90, 75, "Rialto Bridge", "跨越 S 形大运河的百年白色石拱桥！傍晚乘 1 路水上巴士缓缓漂过两岸百座文艺复兴宫殿，美到失语。", "Cross Venice's iconic white marble arch and ride Vaporetto Line 1 down the Grand Canal past floating Renaissance palaces.", "Überquere die berühmte Marmorbrücke und fahre mit dem Vaporetto entlang prachtvoller Paläste am Canal Grande.", true],
      ["贡多拉经典摇橹船体验", "Traditional Gondola Ride", "Klassische Gondelfahrt", "sight", 45.4355, 12.3325, 60, 320, "Gondola", "坐进手工漆黑木舟穿梭静谧水巷与拱桥之下，在柔和波光中感受世界独一份的水城浪漫。", "Drift silently through tucked-away Venetian back canals beneath weathered bridges aboard a classic handcrafted gondola.", "Gleite lautlos in einer traditionellen Gondel durch romantische kleine Kanäle abseits des Trubels."],
      ["彩色岛（布拉诺岛 Burano）", "Burano Colorful Fishing Island", "Bunte Insel Burano", "walk", 45.4854, 12.4167, 150, 75, "Burano", "小红书梦中情岛！运河两岸排满马卡龙彩虹童话小屋，每一条水巷转角都是极致多巴胺色彩明信片。", "A fairytale lagoon island painted in vivid rainbow facades reflected in tranquil canals—pure photography bliss.", "Eine märchenhafte Laguneninsel voller knallbunter Fischerhäuser, die sich in stillen Kanälen spiegeln."],
      ["玻璃岛（穆拉诺岛 Murano）", "Murano Glassmaking Island", "Glasbläser-Insel Murano", "sight", 45.4586, 12.3568, 90, 60, "Murano", "传承七百年的世界琉璃艺术之都！现场观看火光四溅的手工吹制玻璃大师绝技。", "Watch master artisans hand-blow glowing molten glass using 700-year-old Venetian techniques.", "Erlebe 700 Jahre venezianische Glasbläserkunst hautnah in traditionsreichen Werkstätten."],
      ["学院桥日落（安康圣母教堂明信片机位）", "Ponte dell'Accademia Sunset", "Accademia-Brücke zum Sonnenuntergang", "sight", 45.4317, 12.3289, 60, 0, "Ponte dell'Accademia", "威尼斯全网封神日落机位！站在木质学院桥正对巴洛克圆顶安康圣母教堂与金色大运河。", "Venice's undisputed #1 sunset viewpoint framing Santa Maria della Salute's white dome glowing over the Grand Canal.", "Venedigs berühmtester Sonnenuntergangsblick über den Canal Grande auf die Kuppel von Santa Maria della Salute.", true],
      ["威尼斯墨鱼面 & Cicchetti 小酒馆", "Venetian Squid Ink Pasta & Cicchetti", "Venezianische Küche & Cicchetti", "food", 45.4392, 12.3321, 90, 220, "Venice", "逛完里亚托市场钻进百年 Bacaro 小酒馆，点几盘海鲜 Cicchetti 小食、招牌墨鱼意面配一杯 Spritz 橙酒。", "Hop into authentic Venetian bacari near Rialto for fresh seafood cicchetti, black squid-ink pasta, and an Aperol Spritz.", "Genieße venezianische Cicchetti, berühmte Tintenfischnudeln und einen Aperol Spritz am Kanal.", true],
    ]),
  },

  // ==================== 31. LISBON ====================
  {
    aliases: ["里斯本", "lisbon", "lisboa", "lissabon"],
    name: { zh: "里斯本", en: "Lisbon", de: "Lissabon" },
    editionLabel: { zh: "里斯本电车与大西洋全览", en: "LISBON TRAMS & VIEWPOINTS", de: "LISSABON TRAMS & AUSSICHTEN" },
    country: { zh: "葡萄牙", en: "Portugal", de: "Portugal" },
    lat: 38.7223,
    lng: -9.1393,
    coverLandmarkQuery: "Belém Tower",
    season: { zh: "4月-6月 / 9月-10月（全年 300 天日照）", en: "Apr–Jun / Sep–Oct", de: "Apr–Jun / Sep–Okt" },
    defaultBudget: 11000,
    spots: expandSpots({ zh: "里斯本", en: "Lisbon", de: "Lissabon" }, [
      ["贝伦塔 & 发现者纪念碑", "Belém Tower & Monument to the Discoveries", "Torre de Belém & Entdeckerdenkmal", "sight", 38.6916, -9.216, 105, 70, "Belém Tower", "世界文化遗产大航海时代起点！漫步特茹河口白色石雕古堡与帆船造型纪念碑，迎着大西洋海风拍照。", "UNESCO riverside fortress marking the Age of Discovery beside the soaring prow-shaped Monument to the Discoveries.", "UNESCO-Festung am Tejo und eindrucksvolles Entdeckerdenkmal im maritimen Viertel Belém."],
      ["热罗尼莫斯修道院 & 百年正宗葡式蛋挞总店", "Jerónimos Monastery & Pastéis de Belém", "Hieronymuskloster & Pastéis de Belém", "sight", 38.6979, -9.2067, 120, 95, "Jerónimos Monastery", "曼努埃尔式蕾丝石雕建筑奇迹！参观完回廊步行 3 分钟打卡 1837 年全球第一家百年正宗蛋挞老店。", "Exquisite UNESCO stone cloisters paired with warm cinnamon-dusted custard tarts at the original 1837 bakery next door.", "UNESCO-Meisterwerk der Manuelinik direkt neben der weltberühmten Ur-Bäckerei der Pastéis de Belém."],
      ["28 路复古黄色电车 & 阿尔法玛老城", "Tram 28 & Alfama Historic Quarter", "Straßenbahn 28 & Altstadt Alfama", "walk", 38.7117, -9.1303, 105, 30, "Trams in Lisbon", "小红书里斯本灵魂体验！乘百年明黄木质 28 路叮当电车穿梭蓝白瓷砖斜坡窄巷，逛中世纪迷宫阿尔法玛。", "Ride iconic vintage yellow Tram 28 rattling up tiled cobblestone hills through Lisbon's oldest Moorish quarter, Alfama.", "Fahre mit der legendären gelben Tram 28 durch die verwinkelten Fliesen-Gassen der Altstadt Alfama."],
      ["圣乔治城堡 & 太阳门日落观景台", "São Jorge Castle & Miradouro das Portas do Sol", "Castelo de São Jorge & Aussichtsterrasse", "sight", 38.7139, -9.1334, 105, 115, "São Jorge Castle", "登顶摩尔人千年山顶城堡，并在太阳门露台俯瞰橘红屋顶海、洁白教堂穹顶与闪耀特茹河日落。", "Crown-jewel hilltop castle and Lisbon's dreamiest terracotta-rooftop terrace overlooking the Tagus River at sunset.", "Mittelalterliche Burg über den roten Dächern mit dem berühmtesten Sonnenuntergangsblick über den Tejo.", true],
      ["商业广场 & 圣胡斯塔升降机", "Praça do Comércio & Santa Justa Lift", "Praça do Comércio & Elevador de Santa Justa", "sight", 38.7078, -9.1366, 90, 45, "Praça do Comércio", "明黄色拱廊三面环抱的欧洲最气派海滨广场，穿凯旋门漫步下城并打卡新哥特铁艺古董升降机。", "Grand yellow-arcaded waterfront plaza opening into Baixa's avenues and Eiffel-inspired iron Santa Justa Lift.", "Prachtvoller gelber Platz direkt am Fluss, gefolgt vom neugotischen Eisenaufzug Santa Justa."],
      ["粉色街道 & Time Out Market 美食广场", "Pink Street & Time Out Market", "Time Out Market Lissabon", "food", 38.707, -9.1459, 90, 170, "Mercado da Ribeira", "在全城顶级名厨云集的百年红砖美食市场一站吃遍烤鳕鱼、海鲜饭、牛排三明治与波特酒。", "Sample Lisbon's finest chefs under one historic market roof—bacalhau, seafood rice, bifanas, and port wine.", "Historische Markthalle voller Spitzenküche mit Kabeljau, Meeresfrüchten und portugiesischen Spezialitäten.", true],
      ["LX Factory 文创厂区 & 4月25日大桥", "LX Factory & 25 de Abril Bridge", "Kreativareal LX Factory", "walk", 38.7034, -9.1788, 90, 0, "25 de Abril Bridge", "红色跨海大桥脚下的复古印刷厂改造潮玩街区，打卡全球最美书店之一 Ler Devagar 飞天自行车。", "Vibrant industrial arts hub beneath the crimson suspension bridge featuring the famous Ler Devagar bookstore.", "Kreatives Viertel unterhalb der roten Hängebrücke mit einer der schönsten Buchhandlungen Europas."],
      ["辛特拉佩纳宫（七彩童话城堡）", "Sintra Pena Palace Day Excursion", "Märchenschloss Palácio da Pena", "sight", 38.7876, -9.3906, 180, 160, "Pena Palace", "距离里斯本仅 40 分钟！红黄蓝撞色浪漫主义云端童话城堡，堪称全欧洲色彩最梦幻的世界遗产。", "Just 40 minutes away—a whimsical red-and-yellow UNESCO fairytale castle perched high in Sintra's misty hills.", "Nur 40 Minuten entfernt: das farbenprächtige UNESCO-Märchenschloss hoch über den Hügeln von Sintra."],
    ]),
  },

  // ==================== 32. ZURICH ====================
  {
    aliases: ["苏黎世", "zurich", "zürich"],
    name: { zh: "苏黎世", en: "Zurich", de: "Zürich" },
    editionLabel: { zh: "苏黎世湖畔与老城全览", en: "ZURICH OLD TOWN & ALPS", de: "ZÜRICH ALTSTADT & SEE" },
    country: { zh: "瑞士", en: "Switzerland", de: "Schweiz" },
    lat: 47.3769,
    lng: 8.5417,
    coverLandmarkQuery: "Grossmünster",
    season: { zh: "5月-9月（湖畔晴空）/ 12月圣诞集市", en: "May–Sep / Dec Markets", de: "Mai–Sep / Dez Weihnachtsmärkte" },
    defaultBudget: 16500,
    spots: expandSpots({ zh: "苏黎世", en: "Zurich", de: "Zürich" }, [
      ["苏黎世大教堂（双塔登顶）", "Grossmünster Twin Towers", "Grossmünster", "sight", 47.3701, 8.5441, 75, 45, "Grossmünster", "苏黎世最经典罗马式双塔地标！登上 187 级木梯俯瞰利马特河、彩色老城与远方阿尔卑斯雪峰。", "Zurich's iconic twin-towered Romanesque landmark—climb the Karlsturm for sweeping river, lake, and Alps views.", "Das berühmte Doppelturm-Wahrzeichen Zürichs mit traumhaftem Panoramablick über Fluss, See und Alpen."],
      ["林登霍夫山观景台（《爱的迫降》机位）", "Lindenhof Hilltop Viewpoint", "Lindenhof", "sight", 47.3729, 8.5408, 60, 0, "Lindenhof, Zurich", "小红书苏黎世必拍明信片机位！古罗马堡垒绿荫高台俯瞰整条利马特河与大教堂双塔同框。", "A serene linden-shaded historic plateau framing Zurich's classic postcard panorama over the Limmat River.", "Ruhige historische Aussichtsterrasse mit dem berühmtesten Postkartenblick über die Limmat auf das Grossmünster."],
      ["圣母大教堂（夏加尔彩绘玻璃）& 圣彼得教堂", "Fraumünster & St. Peter's Clock", "Fraumünster & St. Peter", "sight", 47.3698, 8.5413, 75, 45, "Fraumünster", "欣赏艺术大师马克·夏加尔璀璨彩绘花窗，顺路仰望拥有欧洲最大表盘的圣彼得大教堂钟楼。", "Admire Marc Chagall's luminous stained-glass choir windows and Europe's largest church clock face next door.", "Berühmt für Marc Chagalls leuchtende Glasfenster direkt neben Europas größtem Kirchturm-Zifferblatt."],
      ["苏黎世湖游船 & 湖畔漫步", "Lake Zurich Scenic Promenade & Cruise", "Zürichsee Promenade & Schifffahrt", "nature", 47.3652, 8.5456, 105, 85, "Lake Zurich", "天鹅悠游于碧蓝清澈的阿尔卑斯冰川湖面，乘游船远眺雪山连绵，惬意松弛感拉满。", "Stroll swan-dotted lakeside lawns or board a classic lake steamer toward snow-dusted Alpine peaks.", "Spaziere am glasklaren Zürichsee oder unternimm eine entspannte Schifffahrt mit Blick auf die Alpen.", true],
      ["班霍夫大街 & 瑞士百年巧克力", "Bahnhofstrasse & Sprüngli Chocolates", "Bahnhofstrasse & Paradeplatz", "walk", 47.3717, 8.5386, 75, 110, "Bahnhofstrasse", "漫步世界最奢华林荫大道，在百年甜品殿堂 Confiserie Sprüngli 品尝入口即化的招牌 Luxemburgerli 马卡龙。", "Stroll Zurich's grand boulevard and savor melt-in-your-mouth Luxemburgerli at heritage chocolatier Sprüngli.", "Flaniere über die weltberühmte Einkaufsmeile und genieße frische Luxemburgerli am Paradeplatz."],
      ["苏黎世美术馆（Kunsthaus Zürich）", "Kunsthaus Zürich", "Kunsthaus Zürich", "museum", 47.3702, 8.5485, 120, 180, "Kunsthaus Zürich", "瑞士最大艺术博物馆！珍藏全瑞士最全贾科梅蒂雕塑、莫奈巨幅睡莲、毕加索与夏加尔大师杰作。", "Switzerland's largest art museum housing monumental Monet Water Lilies, Giacometti sculptures, and Swiss masters.", "Das größte Kunstmuseum der Schweiz mit Monets Seerosen, Giacometti und modernem Chipperfield-Bau."],
      ["玉特利山（Uetliberg）全景日落", "Uetliberg Mountain Panorama", "Hausberg Uetliberg", "nature", 47.3495, 8.492, 120, 75, "Uetliberg", "乘高山小火车 20 分钟直达苏黎世屋脊，360° 俯瞰整座苏黎世湖与阿尔卑斯群峰金色晚霞。", "A 20-minute mountain train lifts you high above Lake Zurich for dramatic Alpine golden-hour panoramas.", "In nur 20 Minuten per Bahn hinauf auf Zürichs Hausberg für unvergessliche Alpen-Panoramen zum Sonnenuntergang.", true],
      ["苏黎世老城芝士火锅 & 瑞士小牛肉晚餐", "Traditional Swiss Fondue & Zürcher Geschnetzeltes", "Schweizer Fondue & Geschnetzeltes", "food", 47.3715, 8.5438, 90, 320, "Niederdorf, Zurich", "走进百年军械库餐厅或老城酒馆，品尝正宗拉丝瑞士芝士火锅与苏黎世奶油蘑菇小牛肉配 Rösti 薯饼。", "Dine in historic Niederdorf on bubbling Swiss cheese fondue and classic Zürich veal with crispy rösti.", "Genieße authentisches Schweizer Käsefondue und Zürcher Geschnetzeltes mit Rösti im historischen Niederdorf.", true],
    ]),
  },

  // ==================== 33. ISTANBUL ====================
  {
    aliases: ["伊斯坦布尔", "istanbul"],
    name: { zh: "伊斯坦布尔", en: "Istanbul", de: "Istanbul" },
    editionLabel: { zh: "伊斯坦布尔欧亚帝国全览", en: "ISTANBUL EMPIRES & BOSPHORUS", de: "ISTANBUL BOSPORUS & KLASSIKER" },
    country: { zh: "土耳其", en: "Turkey", de: "Türkei" },
    lat: 41.0082,
    lng: 28.9784,
    coverLandmarkQuery: "Hagia Sophia",
    season: { zh: "4月-6月 / 9月-11月", en: "Apr–Jun / Sep–Nov", de: "Apr–Jun / Sep–Nov" },
    defaultBudget: 10500,
    spots: expandSpots({ zh: "伊斯坦布尔", en: "Istanbul", de: "Istanbul" }, [
      ["圣索菲亚大清真寺", "Hagia Sophia", "Hagia Sophia", "sight", 41.0086, 28.9802, 105, 195, "Hagia Sophia", "跨越 1500 年拜占庭与奥斯曼帝国的建筑史诗！仰望悬浮天际般的巨大黄金穹顶与千年镶嵌画。", "A 1,500-year architectural marvel bridging Byzantine mosaics and Ottoman calligraphy beneath a soaring dome.", "Ein 1.500 Jahre altes Weltwunder zwischen byzantinischer und osmanischer Geschichte."],
      ["蓝色清真寺（苏丹艾哈迈德清真寺）", "Blue Mosque (Sultan Ahmed Mosque)", "Blaue Moschee", "sight", 41.0054, 28.9768, 75, 0, "Blue Mosque, Istanbul", "与圣索菲亚遥遥相对！拥有罕见六座宣礼塔，殿内两万片手工蓝色伊兹尼克瓷砖在阳光下梦幻流光。", "Facing Hagia Sophia—step beneath six soaring minarets into an interior lined with 20,000 luminous blue Iznik tiles.", "Berühmt für ihre sechs Minarette und über 20.000 leuchtend blaue Iznik-Fliesen im Inneren."],
      ["地下水宫（耶莱巴坦蓄水池）", "Basilica Cistern", "Cisterna Basilica", "sight", 41.0084, 28.9779, 75, 210, "Basilica Cistern", "《007》《但丁密码》取景地！336 根神秘罗马石柱倒映幽暗水面，必找传奇倒置美杜莎石雕头像。", "Wander atmospheric dimly lit subterranean marble columns from 532 AD to discover the mysterious carved Medusa heads.", "Mystische unterirdische Säulenhalle aus dem Jahr 532 mit den berühmten antiken Medusenköpfen."],
      ["托普卡帕皇宫", "Topkapı Palace", "Topkapı-Palast", "museum", 41.0115, 28.9834, 150, 320, "Topkapı Palace", "奥斯曼苏丹四百年帝国皇宫！参观奢华珍宝馆、瓷砖满壁的后宫与俯瞰博斯普鲁斯海峡的皇家露台。", "Four centuries of Ottoman imperial splendor featuring dazzling jewels, tiled Harem halls, and sweeping Bosphorus terraces.", "Vier Jahrhunderte osmanische Pracht mit Schatzkammer, Harem und Traumausblick über den Bosporus."],
      ["大巴扎 & 埃及香料市场", "Grand Bazaar & Spice Bazaar", "Großer Basar & Gewürzbasar", "food", 41.0107, 28.968, 105, 120, "Grand Bazaar, Istanbul", "全球最古老最大有顶集市之一！漫步 4000 家彩色马赛克灯饰、地毯与土耳其软糖店铺，感受浓郁一千零一夜风情。", "Get delightfully lost among 4,000 lantern, carpet, and Turkish delight stalls inside one of the world's oldest covered markets.", "Einer der ältesten und größten überdachten Basare der Welt voller Gewürze, Laternen und Lokum."],
      ["加拉太塔 & 独立大街复古红电车", "Galata Tower & Istiklal Street Tram", "Galataturm & Istiklal-Straße", "sight", 41.0256, 28.9744, 105, 210, "Galata Tower", "小红书伊斯坦布尔必拍封面机位！登 14 世纪石塔 360° 俯瞰金角湾、欧亚大桥与清真寺剪影日落。", "Ascend the 14th-century stone tower for sweeping 360° sunset panoramas across the Golden Horn and historic mosques.", "Erklimme den mittelalterlichen Steinturm für den schönsten Rundumblick über das Goldene Horn.", true],
      ["博斯普鲁斯海峡日落游船（一眼跨欧亚）", "Bosphorus Strait Sunset Cruise", "Bosporus-Bootsfahrt zum Sonnenuntergang", "sight", 41.0176, 28.972, 105, 110, "Bosphorus", "左手欧洲、右手亚洲！迎着海鸥群乘船穿行跨海大桥与多尔玛巴赫切海滨白宫，金色夕阳浪漫封神。", "Sail right between Europe and Asia past waterfront palaces and suspension bridges as golden sunset hues fill the sky.", "Kreuzfahrt genau zwischen Europa und Asien vorbei an prachtvollen Uferpalästen im Abendlicht.", true],
      ["巴拉特彩色老街 & 土耳其烤肉盛宴", "Balat Colorful Houses & Turkish Kebab Feast", "Buntes Viertel Balat & Türkische Küche", "food", 41.0298, 28.9488, 105, 160, "Balat, Istanbul", "漫步多巴胺彩虹阶梯老街撸满街慵懒小猫，晚上大快朵颐炭火陶罐烤肉、酥脆开心果果仁蜜饼与红茶。", "Stroll Balat's rainbow-painted hillside lanes and friendly street cats before feasting on sizzling kebabs and pistachio baklava.", "Bunte historische Gassen im Viertel Balat, freundliche Straßenkatzen und abends authentische türkische Küche.", true],
    ]),
  },

  // ==================== 34. MELBOURNE ====================
  {
    aliases: ["墨尔本", "melbourne"],
    name: { zh: "墨尔本", en: "Melbourne", de: "Melbourne" },
    editionLabel: { zh: "墨尔本艺术与海岸全览", en: "MELBOURNE CULTURE & COAST", de: "MELBOURNE KULTUR & KÜSTE" },
    country: { zh: "澳大利亚", en: "Australia", de: "Australien" },
    lat: -37.8136,
    lng: 144.9631,
    coverLandmarkQuery: "Flinders Street railway station",
    season: { zh: "10月-次年4月（春暖花开与澳洲夏秋）", en: "Oct–Apr", de: "Okt–Apr" },
    defaultBudget: 13000,
    spots: expandSpots({ zh: "墨尔本", en: "Melbourne", de: "Melbourne" }, [
      ["弗林德斯街车站 & 联邦广场", "Flinders Street Station & Federation Square", "Flinders Street Station & Federation Square", "sight", -37.8183, 144.9671, 75, 0, "Flinders Street railway station", "墨尔本百年鹅黄铜绿穹顶地标！隔街对望先锋几何建筑联邦广场与哥特圣保罗大教堂。", "Melbourne's beloved yellow-and-green 1909 landmark station facing contemporary Federation Square and St Paul's Cathedral.", "Melbournes ikonischer gelb-grüner Bahnhof von 1909 direkt gegenüber dem modernen Federation Square."],
      ["维多利亚州立图书馆（八角穹顶阅览室）", "State Library Victoria (La Trobe Dome)", "State Library Victoria", "museum", -37.8098, 144.9652, 75, 0, "State Library Victoria", "小红书全网刷屏的墨尔本必拍建筑奇迹！登 6 楼俯拍六层挑高对称八角星空穹顶与放射状绿色台灯书桌。", "Ascend to Level 6 for the breathtaking symmetrical bird's-eye view of the six-story octagonal La Trobe Reading Room.", "Weltberühmt für den symmetrischen Blick von oben in den majestätischen achteckigen Kuppel-Lesesaal."],
      ["霍西尔涂鸦巷 & 复古拱廊（皇家拱廊）", "Hosier Lane Street Art & Royal Arcade", "Street-Art Hosier Lane & Arkaden", "walk", -37.8166, 144.9691, 90, 0, "Hosier Lane", "漫步世界级街头涂鸦艺术巷道霍西尔巷，穿行百年马赛克地砖皇家拱廊与布洛克拱廊感受复古澳式风情。", "Discover Melbourne's vibrant ever-changing street-art murals alongside ornate 19th-century tiled shopping arcades.", "Bunte Street-Art-Gassen kombiniert mit historischen viktorianischen Einkaufspassagen voller Charme."],
      ["维多利亚国家美术馆（NGV）", "National Gallery of Victoria (NGV)", "National Gallery of Victoria", "museum", -37.8226, 144.9689, 120, 0, "National Gallery of Victoria", "澳大利亚最古老最受推崇的免费世界级艺术馆！入口玻璃瀑布水墙与巨型彩色天花玻璃大厅极其惊艳。", "Australia's oldest public art gallery—walk through its iconic waterwall entrance beneath a dazzling stained-glass ceiling.", "Australiens älteste und bedeutendste Kunstgalerie mit Wasserwand-Eingang und bunter Glasdecke."],
      ["布莱顿彩虹海滩小屋（Brighton Bathing Boxes）", "Brighton Beach Bathing Boxes", "Bunte Badehäuschen Brighton Beach", "sight", -37.9196, 144.9866, 90, 0, "Brighton Bathing Boxes", "82 座色彩绚丽的百年维多利亚木屋一字排开在蔚蓝菲利普港海滩上，是墨尔本最欢快的明信片机位。", "82 brightly painted historic timber bathing boxes lining sandy Brighton Beach against the distant city skyline.", "82 farbenfrohe historische Badehäuschen direkt am Sandstrand mit Blick auf die ferne Skyline."],
      ["雅拉河畔南岸 & 墨尔本观景台（Melbourne Skydeck）", "Southbank Promenade & Melbourne Skydeck", "Southbank & Melbourne Skydeck", "sight", -37.8213, 144.9647, 90, 150, "Eureka Tower", "漫步充满活力的雅拉河滨步道，日落时分登顶南半球最高 88 层全玻璃观景台俯瞰百万灯火。", "Stroll vibrant Yarra River cafés before ascending 88 stories to the Southern Hemisphere's highest observation deck at sunset.", "Spaziere am Yarra-Fluss und genieße zum Sonnenuntergang den 360°-Blick aus dem 88. Stockwerk.", true],
      ["维多利亚女王市场（Queen Victoria Market）", "Queen Victoria Market", "Queen Victoria Market", "food", -37.8076, 144.9568, 90, 120, "Queen Victoria Market", "南半球最大百年露天市集！尝热乎乎的果酱甜甜圈、生蚝、地道澳式澳白咖啡与各国风味小吃。", "Browse historic sheds for warm jam doughnuts, fresh oysters, artisan cheeses, and Melbourne's legendary coffee.", "Historische Markthallen voller frischer Delikatessen, Austern und Melbournes berühmter Kaffeekultur."],
      ["圣基尔达海滩日落 & 小企鹅归巢", "St Kilda Pier Sunset & Little Penguins", "St Kilda Pier & Zwergpinguine", "nature", -37.864, 144.9675, 105, 0, "St Kilda Pier", "日落时分漫步百年圣基尔达栈桥看粉色晚霞，天黑后可免费邂逅栖息在防波堤石缝间的野生蓝企鹅归巢！", "Walk St Kilda Pier into glowing bay sunsets and spot adorable wild little penguins returning to the breakwater at dusk.", "Romantischer Sonnenuntergang am Pier – bei Einbruch der Dunkelheit kehren wilde Zwergpinguine an Land zurück.", true],
    ]),
  },

  // ==================== 35. BUDAPEST ====================
  {
    aliases: ["布达佩斯", "budapest"],
    name: { zh: "布达佩斯", en: "Budapest", de: "Budapest" },
    editionLabel: { zh: "布达佩斯多瑙河明珠全览", en: "BUDAPEST DANUBE CLASSICS", de: "BUDAPEST PERLE DER DONAU" },
    country: { zh: "匈牙利", en: "Hungary", de: "Ungarn" },
    lat: 47.4979,
    lng: 19.0402,
    coverLandmarkQuery: "Hungarian Parliament Building",
    season: { zh: "4月-6月 / 9月-10月（欧洲最美多瑙河夜景）", en: "Apr–Jun / Sep–Oct", de: "Apr–Jun / Sep–Okt" },
    defaultBudget: 9800,
    spots: expandSpots({ zh: "布达佩斯", en: "Budapest", de: "Budapest" }, [
      ["渔人堡（Halászbástya）", "Fisherman's Bastion", "Fischerbastei", "sight", 47.5022, 19.0348, 90, 30, "Fisherman's Bastion", "布达佩斯头号明信片机位！纯白新罗马式童话尖塔与石拱门廊正对多瑙河与国会大厦，清晨或日出几乎包场出片。", "Budapest's fairytale white-stone terrace framing panoramic views of the Danube and Parliament through neo-Romanesque arches.", "Märchenhafte weiße Aussichtsterrasse mit dem berühmtesten Panoramablick über die Donau direkt auf das Parlament."],
      ["马加什教堂", "Matthias Church", "Matthiaskirche", "sight", 47.5019, 19.0342, 60, 65, "Matthias Church", "紧邻渔人堡！绚丽彩色琉璃瓦马赛克屋顶与茜茜公主加冕礼教堂，内部金碧彩绘华丽非凡。", "Right beside Fisherman's Bastion—famous for its jewel-toned Zsolnay ceramic tile roof and ornate royal coronation interior.", "Direkt neben der Fischerbastei mit buntem Zsolnay-Keramikdach und prachtvoller Krönungskirche von Kaiserin Sisi."],
      ["布达城堡 & 城堡山缆车", "Buda Castle & Funicular", "Burgpalast & Standseilbahn", "sight", 47.4962, 19.0396, 105, 85, "Buda Castle", "世界文化遗产皇宫建筑群！乘百年复古木质缆车登城堡山，俯瞰塞切尼链桥与佩斯全城天际线。", "Ride the historic 1870 Castle Hill Funicular up to the UNESCO royal palace overlooking Chain Bridge and Pest.", "Mit der historischen Standseilbahn hinauf zum UNESCO-Burgpalast mit traumhaftem Blick über Kettenbrücke und Donau."],
      ["匈牙利国会大厦", "Hungarian Parliament Building", "Parlamentsgebäude Budapest", "sight", 47.5071, 19.0457, 105, 195, "Hungarian Parliament Building", "欧洲最宏伟的新哥特式地标建筑！参观金箔大厅与圣史蒂芬王冠，夜晚全建筑亮起金色灯海震撼心灵。", "One of Europe's grandest neo-Gothic monuments along the Danube—home to the Hungarian Crown Jewels and glowing gold at night.", "Eines der prächtigsten neugotischen Bauwerke Europas direkt am Donauufer – abends atemberaubend golden beleuchtet.", true],
      ["塞切尼链桥 & 2 路复古黄色电车", "Széchenyi Chain Bridge & Tram 2", "Kettenbrücke & Straßenbahn 2", "walk", 47.499, 19.0437, 60, 10, "Széchenyi Chain Bridge", "连接布达与佩斯的第一座百年铁索石狮大桥！顺路乘坐《国家地理》推荐的沿河明黄 2 路有轨电车赏两岸风景。", "Cross the iconic lion-guarded 1849 suspension bridge and ride scenic yellow Tram 2 right along the Danube embankment.", "Spaziere über die weltberühmte Kettenbrücke und fahre mit der malerischen gelben Tram 2 direkt entlang der Donau."],
      ["多瑙河金色夜景游船", "Danube Illuminated Night Cruise", "Donau-Lichterfahrt bei Nacht", "sight", 47.4955, 19.0485, 75, 160, "Danube", "小红书布达佩斯必冲封神体验！傍晚蓝调时刻乘船缓缓驶过全城最璀璨的国会大厦黄金倒影与多座古桥。", "Unforgettable evening cruise gliding past the dazzling golden reflections of Parliament and illuminated Danube bridges.", "Unvergessliche abendliche Bootsfahrt vorbei am strahlend golden beleuchteten Parlament und den Brücken.", true],
      ["塞切尼温泉浴场", "Széchenyi Thermal Bath", "Széchenyi-Heilbad", "nature", 47.5186, 19.0823, 135, 220, "Széchenyi thermal bath", "欧洲最大新巴洛克黄色宫殿露天温泉！置身热气氤氲的天然矿泉泡池，看当地老爷爷在水中悠闲下国际象棋。", "Europe's largest neo-Baroque medicinal thermal palace—soak in steaming outdoor pools framed by golden domes.", "Europas größtes historisches Thermalbad mit dampfenden Außenbecken inmitten einer gelben Neobarock-Palastanlage."],
      ["圣伊什特万圣殿 & 自由桥日落", "St. Stephen's Basilica", "St.-Stephans-Basilika", "sight", 47.5009, 19.054, 75, 55, "St. Stephen's Basilica", "布达佩斯最高古典圆顶大教堂，可登 96 米穹顶露台 360° 俯瞰红瓦屋顶海，门口还可尝网红玫瑰花冰淇淋。", "Budapest's towering neo-Classical cathedral—ascend the 96m dome terrace for sweeping 360° city views.", "Budapests höchste Kirche mit 360°-Panoramaterrasse auf 96 Metern Höhe."],
      ["英雄广场 & 沃伊达奇城堡", "Heroes' Square & Vajdahunyad Castle", "Heldenplatz & Burg Vajdahunyad", "sight", 47.5149, 19.0779, 75, 0, "Heroes' Square, Budapest", "气势磅礴的千年纪念碑半圆廊柱广场，紧邻童话般护城河古堡与欧洲第一条大陆地铁 1 号线。", "Monumental Millennium colonnade right next to fairytale Vajdahunyad Castle and continental Europe's oldest metro line.", "Monumentaler Heldenplatz direkt neben der märchenhaften Burg Vajdahunyad im Stadtwäldchen."],
      ["纽约咖啡馆 / 布达佩斯中央大市场 & 匈牙利炖牛肉", "Central Market Hall & Hungarian Goulash", "Große Markthalle & Gulasch", "food", 47.487, 19.0585, 90, 150, "Great Market Hall, Budapest", "走进百年彩色琉璃瓦铁艺大市场买鹅肝酱与辣椒粉，品尝浓郁正宗匈牙利炖牛肉汤（Goulash）与烟囱卷。", "Explore the vaulted Zsolnay-tiled 1897 market hall and feast on authentic paprika goulash, lángos, and Tokaji wine.", "Historische Markthalle von 1897 – genieße echtes ungarisches Gulasch, Lángos und berühmten Tokajer Wein.", true],
    ]),
  },
];

export function findPopularCitySeed(query: string): PopularCitySeed | undefined {
  const lower = query.trim().toLowerCase();
  if (!lower) return undefined;
  return POPULAR_CITIES.find((c) =>
    c.aliases.some((a) => {
      if (lower === a || lower.includes(a)) return true;
      // Avoid accidental 1-2 letter substring matches like "a" matching "paris"
      const isCjk = /[\u4e00-\u9fa5]/.test(lower);
      return (isCjk ? lower.length >= 2 : lower.length >= 3) && a.includes(lower);
    })
  );
}
