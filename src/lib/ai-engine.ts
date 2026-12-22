import { getCuratedTrips } from "@/data/curated-trips";
import { findPopularCitySeed, POPULAR_CITIES } from "@/data/popular-cities";
import {
  discoverRealCityProfile,
  formatDurationLabel,
  haversineKm,
  RealLandmark,
  resolveRealLandmarkPhoto,
} from "@/lib/real-world-places";
import {
  isCategoryIndoorFriendly,
  isStopOutdoorExposed,
  optimizeDayRoute,
  retimeStopsForDay,
} from "@/lib/travel-intelligence";
import {
  BudgetItem,
  ChatRefineRequest,
  ChatRefineResponse,
  GenerateTripRequest,
  IntercityTransfer,
  Lang,
  StopCategory,
  TripDay,
  TripPlan,
  TripStop,
} from "@/types/trip";

interface SeedLandmark {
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
  exactLocalImage?: string;
  landmarkQuery: string;
}

interface CitySeed {
  aliases: string[];
  name: Record<Lang, string>;
  editionLabel: Record<Lang, string>;
  country: Record<Lang, string>;
  lat: number;
  lng: number;
  exactLocalCover?: string;
  coverLandmarkQuery: string;
  season: Record<Lang, string>;
  defaultBudget: number;
  landmarks: SeedLandmark[];
}

const CITY_SEEDS: CitySeed[] = [
  {
    aliases: ["东京", "tokyo", "tokio"],
    name: { zh: "东京", en: "Tokyo", de: "Tokio" },
    editionLabel: { zh: "东京经典全览", en: "TOKYO ICONIC HIGHLIGHTS", de: "TOKIO KLASSIKER" },
    country: { zh: "日本", en: "Japan", de: "Japan" },
    lat: 35.6762,
    lng: 139.6503,
    exactLocalCover: "/images/landmarks/tokyo_sensoji.jpg",
    coverLandmarkQuery: "Sensō-ji",
    season: {
      zh: "3月-5月（樱花）/ 10月-12月（秋高气爽）",
      en: "Mar–May (Spring) / Oct–Dec (Crisp Autumn)",
      de: "März–Mai (Frühling) / Okt–Dez (Herbst)",
    },
    defaultBudget: 8500,
    landmarks: [
      {
        title: { zh: "浅草寺 & 雷门仲见世通", en: "Senso-ji Temple & Kaminarimon Gate", de: "Senso-ji Tempel & Kaminarimon-Tor" },
        subtitle: { zh: "东京最古老千年名刹", en: "Tokyo's Oldest Buddhist Temple", de: "Tokios ältester buddhistischer Tempel" },
        category: "sight",
        neighborhood: { zh: "台东区浅草", en: "Asakusa", de: "Asakusa" },
        description: {
          zh: "东京最古老的千年名刹，从标志性大红灯笼「雷门」步入热闹的仲见世商店街，仰望本堂与五重塔并立的壮观画面。",
          en: "Tokyo's oldest temple dating to 645 AD. Enter through the giant red Kaminarimon lantern gate along lively Nakamise Street to the main hall and five-story pagoda.",
          de: "Tokios ältester Tempel: Durch das riesige rote Kaminarimon-Tor und die belebte Nakamise-Straße geht es zur Haupthalle und fünfstöckigen Pagode.",
        },
        photoTip: {
          zh: "上午 9 点前在宝藏门右侧拍摄五重塔与晴空塔古今同框。",
          en: "Frame the vermilion five-story pagoda together with Tokyo Skytree rising behind it.",
          de: "Rechts vom Hozomon-Tor gelingt das klassische Foto mit Pagode und Skytree im Hintergrund.",
        },
        durationMinutes: 90,
        cost: 0,
        lat: 35.7148,
        lng: 139.7967,
        exactLocalImage: "/images/landmarks/tokyo_sensoji.jpg",
        landmarkQuery: "Sensō-ji",
      },
      {
        title: { zh: "东京晴空塔", en: "Tokyo Skytree", de: "Tokyo Skytree" },
        subtitle: { zh: "世界第一高自立式电波塔", en: "World's Tallest Broadcasting Tower", de: "Höchster Fernsehturm der Welt" },
        category: "sight",
        neighborhood: { zh: "墨田区", en: "Sumida", de: "Sumida" },
        description: {
          zh: "高 634 米的东京新地标，紧邻浅草隅田川对岸，登上 350 米与 450 米天望回廊俯瞰东京湾与富士山全景。",
          en: "Rising 634 meters across the Sumida River from Asakusa, offering breathtaking panoramic views across Tokyo Bay and Mt. Fuji on clear days.",
          de: "634 Meter hoch direkt gegenüber von Asakusa – mit beeindruckendem Panoramablick über die Bucht von Tokio bis zum Fuji.",
        },
        photoTip: {
          zh: "在浅草吾妻桥旁拍摄晴空塔与隅田川游船全景。",
          en: "Capture Skytree rising cleanly across the Sumida River from Azuma Bridge.",
          de: "Von der Azuma-Brücke aus gelingt der klassische Blick über den Sumida-Fluss zum Turm.",
        },
        durationMinutes: 75,
        cost: 120,
        lat: 35.7101,
        lng: 139.8107,
        landmarkQuery: "Tokyo Skytree",
      },
      {
        title: { zh: "上野公园 & 东京国立博物馆", en: "Ueno Park & Tokyo National Museum", de: "Ueno-Park & Nationalmuseum Tokio" },
        subtitle: { zh: "日本规模最大国宝级博物馆", en: "Japan's Premier Cultural Museum", de: "Japans bedeutendstes Kulturmuseum" },
        category: "museum",
        neighborhood: { zh: "台东区上野", en: "Ueno", de: "Ueno" },
        description: {
          zh: "日本历史最悠久、藏品最丰富的博物馆，汇聚武士盔甲、浮世绘、国宝陶艺与古典屏风，毗邻赏樱名所上野恩赐公园。",
          en: "Japan's oldest and largest museum housing samurai armor, ukiyo-e woodblock prints, and national treasures inside leafy Ueno Park.",
          de: "Japans ältestes und größtes Museum mit Samurai-Rüstungen, Farbholzschnitten und Nationalschätzen mitten im Ueno-Park.",
        },
        photoTip: {
          zh: "本馆古典和洋折衷建筑与前庭水池倒影气势十足。",
          en: "Frame the grand Honkan building reflected across the central courtyard pond.",
          de: "Das prächtige Hauptgebäude spiegelt sich eindrucksvoll im Teich des Innenhofs.",
        },
        durationMinutes: 120,
        cost: 55,
        lat: 35.7188,
        lng: 139.7765,
        landmarkQuery: "Tokyo National Museum",
      },
      {
        title: { zh: "皇居东御苑 & 东京站红砖广场", en: "Imperial Palace East Gardens & Tokyo Station", de: "Kaiserpalast-Gärten & Bahnhof Tokio" },
        subtitle: { zh: "江户城遗址与百年红砖地标", en: "Historic Edo Castle Grounds", de: "Historische Anlage der Burg Edo" },
        category: "walk",
        neighborhood: { zh: "千代田区丸之内", en: "Marunouchi", de: "Marunouchi" },
        description: {
          zh: "漫步江户城遗址宏伟石垣与护城河二重桥，随后打卡百年复古红砖建筑东京站丸之内广场。",
          en: "Stroll the massive stone moats and Nijubashi Bridge of the Imperial Palace, then admire historic red-brick Tokyo Station.",
          de: "Spaziere entlang der historischen Burggräben des Kaiserpalasts bis zum prächtigen roten Backsteinbau des Bahnhofs Tokio.",
        },
        photoTip: {
          zh: "皇居外苑二重桥与丸之内行幸通对称感十足。",
          en: "Capture the double-arched Nijubashi Bridge reflected in the Imperial moat.",
          de: "Die Doppelbogenbrücke Nijubashi spiegelt sich klassisch im Wassergraben.",
        },
        durationMinutes: 75,
        cost: 0,
        lat: 35.6852,
        lng: 139.7528,
        landmarkQuery: "Tokyo Imperial Palace",
      },
      {
        title: { zh: "筑地场外市场 & 银座经典街区", en: "Tsukiji Outer Market & Ginza", de: "Tsukiji-Markt & Ginza" },
        subtitle: { zh: "百年海鲜美食与银座钟楼", en: "Legendary Seafood & Grand Boulevards", de: "Traditioneller Fischmarkt & Ginza" },
        category: "food",
        neighborhood: { zh: "中央区筑地 / 银座", en: "Tsukiji / Ginza", de: "Tsukiji / Ginza" },
        description: {
          zh: "上午在筑地场外市场大啖现切金枪鱼海鲜丼与玉子烧，午后步行至银座四丁目欣赏百年和光钟楼与现代建筑群。",
          en: "Feast on fresh tuna donburi and grilled scallops at Tsukiji Outer Market, then stroll Ginza's flagship architecture and historic Wako Clock Tower.",
          de: "Genieße fangfrisches Sushi auf dem Tsukiji-Markt und flaniere anschließend durch das elegante Architekturviertel Ginza.",
        },
        photoTip: {
          zh: "银座四丁目和光钟楼十字路口是东京经典百年地标机位。",
          en: "Frame the historic Wako Clock Tower at Ginza 4-chome crossing.",
          de: "Der historische Wako-Uhrturm an der Ginza-Kreuzung ist ein echtes Wahrzeichen.",
        },
        durationMinutes: 90,
        cost: 220,
        lat: 35.6655,
        lng: 139.7707,
        landmarkQuery: "Tsukiji fish market",
      },
      {
        title: { zh: "明治神宫", en: "Meiji Jingu Shrine", de: "Meiji-Schrein" },
        subtitle: { zh: "十万古木环绕的庄严神社", en: "Forested Imperial Shrine", de: "Waldschrein im Herzen Tokios" },
        category: "sight",
        neighborhood: { zh: "涩谷区原宿", en: "Harajuku / Shibuya", de: "Harajuku / Shibuya" },
        description: {
          zh: "坐落于十万棵常青古树森林中的庄严神社，穿过日本最大木造大鸟居与彩绘清酒桶墙，感受都市绿洲的静谧仪式感。",
          en: "A serene forested sanctuary of 100,000 trees in central Tokyo—pass beneath the monumental cypress torii gates and colorful sake barrel wall.",
          de: "Ein ruhiger Waldschrein mitten in Tokio mit monumentalen Holztorii und der berühmten Wand aus bunten Sake-Fässern.",
        },
        photoTip: {
          zh: "林荫参道大鸟居与传统清酒桶墙极具仪式感。",
          en: "Capture the giant wooden torii framed by towering forest cedars.",
          de: "Das gewaltige Holztorii inmitten der hohen Zedern wirkt besonders feierlich.",
        },
        durationMinutes: 75,
        cost: 0,
        lat: 35.6764,
        lng: 139.6993,
        landmarkQuery: "Meiji Shrine",
      },
      {
        title: { zh: "涩谷十字路口 & 忠犬八公像", en: "Shibuya Crossing & Hachiko Statue", de: "Shibuya Crossing & Hachiko-Statue" },
        subtitle: { zh: "世界最著名全向十字路口", en: "World's Most Famous Intersection", de: "Berühmteste Kreuzung der Welt" },
        category: "sight",
        neighborhood: { zh: "涩谷", en: "Shibuya", de: "Shibuya" },
        description: {
          zh: "亲身走过世界最繁忙的涩谷全向十字路口与忠犬八公像，并可登顶 229 米 SHIBUYA SKY 露天展望台俯瞰全城。",
          en: "Cross the iconic Shibuya Scramble past Hachiko Statue, and optionally rise 229m to SHIBUYA SKY for sweeping 360° city views.",
          de: "Überquere die berühmteste Kreuzung der Welt bei der Hachiko-Statue und genieße den 360°-Blick von SHIBUYA SKY.",
        },
        photoTip: {
          zh: "日落前 40 分钟登顶俯拍人潮如织的十字路口与华灯初上。",
          en: "Book a sunset slot above the crossing for dramatic twilight cityscapes.",
          de: "Zum Sonnenuntergang leuchtet die gesamte Skyline über der Kreuzung.",
        },
        durationMinutes: 75,
        cost: 120,
        lat: 35.6595,
        lng: 139.7004,
        landmarkQuery: "Shibuya Crossing",
      },
      {
        title: { zh: "新宿御苑", en: "Shinjuku Gyoen National Garden", de: "Shinjuku Gyoen Nationalgarten" },
        subtitle: { zh: "日式、法式与英式三合一名园", en: "Three-Style Imperial Garden", de: "Kaiserlicher Park im Herzen Shinjukus" },
        category: "nature",
        neighborhood: { zh: "新宿区", en: "Shinjuku", de: "Shinjuku" },
        description: {
          zh: "原为皇室园林，巧妙融合传统日式池泉庭园、法式几何林荫道与英式大草坪，春樱秋枫皆为东京顶级赏景胜地。",
          en: "A former imperial garden blending traditional Japanese pond landscapes, French formal avenues, and English lawns framed by Shinjuku skyscrapers.",
          de: "Ehemaliger kaiserlicher Garten, der japanische Teichlandschaften mit französischen Alleen und englischen Rasenflächen verbindet.",
        },
        photoTip: {
          zh: "旧御凉亭（台湾阁）池畔拍传统木亭与远处新宿摩天楼同框。",
          en: "Frame the traditional pavilion pond with Shinjuku's skyscrapers rising behind.",
          de: "Der historische Pavillon vor der modernen Skyline von Shinjuku ist ein klassisches Motiv.",
        },
        durationMinutes: 75,
        cost: 25,
        lat: 35.6852,
        lng: 139.71,
        landmarkQuery: "Shinjuku Gyoen",
      },
      {
        title: { zh: "东京塔 & 增上寺全景", en: "Tokyo Tower & Zojo-ji Temple", de: "Tokyo Tower & Zojo-ji Tempel" },
        subtitle: { zh: "东京经典红白铁塔地标", en: "Iconic Red-and-White Skyline Symbol", de: "Ikonischer rot-weißer Fernsehturm" },
        category: "sight",
        neighborhood: { zh: "港区芝公园", en: "Minato / Shiba Park", de: "Minato / Shiba Park" },
        description: {
          zh: "东京最经典的红白铁塔地标，先在百年古刹增上寺感受传统屋檐与铁塔同框，夜晚欣赏塔身亮灯后的温暖橙光。",
          en: "Tokyo's beloved red-and-white lattice tower—pair historic Zojo-ji Temple in the foreground with the glowing illuminated tower at dusk.",
          de: "Tokios ikonischer rot-weißer Turm: Besonders eindrucksvoll zusammen mit dem historischen Zojo-ji Tempel im Vordergrund.",
        },
        photoTip: {
          zh: "芝公园草坪与赤羽桥十字路口仰拍经典红白铁塔全景。",
          en: "Shiba Park and Akabanebashi intersection frame the tower cleanly from base to spire.",
          de: "Vom Shiba Park aus passt der gesamte beleuchtete Turm perfekt ins Bild.",
        },
        durationMinutes: 75,
        cost: 75,
        lat: 35.6586,
        lng: 139.7454,
        landmarkQuery: "Tokyo Tower",
      },
      {
        title: { zh: "台场海滨公园 & 彩虹大桥夜景", en: "Odaiba Waterfront & Rainbow Bridge", de: "Odaiba-Uferpromenade & Rainbow Bridge" },
        subtitle: { zh: "东京湾海景与自由女神像", en: "Tokyo Bay Skyline Promenade", de: "Bucht von Tokio & Hängebrücke" },
        category: "walk",
        neighborhood: { zh: "港区台场", en: "Odaiba", de: "Odaiba" },
        description: {
          zh: "漫步东京湾海滨木栈道，隔海远眺灯光璀璨的彩虹大桥、东京塔天际线与标志性台场自由女神像。",
          en: "Walk Tokyo Bay's breezy waterfront deck overlooking the illuminated Rainbow Bridge, Replica Statue of Liberty, and downtown skyline.",
          de: "Spaziere an der Bucht von Tokio mit freiem Blick auf die beleuchtete Rainbow Bridge und die Skyline der Metropole.",
        },
        photoTip: {
          zh: "日落蓝调时刻在自由女神像平台同时框进彩虹大桥与东京塔。",
          en: "At blue hour, align the Statue of Liberty with Rainbow Bridge and Tokyo Tower behind.",
          de: "Zur blauen Stunde reihen sich Freiheitsstatue, Rainbow Bridge und Skyline perfekt aneinander.",
        },
        durationMinutes: 75,
        cost: 0,
        lat: 35.6298,
        lng: 139.7753,
        landmarkQuery: "Rainbow Bridge (Tokyo)",
      },
    ],
  },
  {
    aliases: ["首尔", "seoul"],
    name: { zh: "首尔", en: "Seoul", de: "Seoul" },
    editionLabel: { zh: "首尔古宫与地标全览", en: "SEOUL ROYAL & SKYLINE", de: "SEOUL KLASSIKER" },
    country: { zh: "韩国", en: "South Korea", de: "Südkorea" },
    lat: 37.5759,
    lng: 126.9768,
    exactLocalCover: "/images/landmarks/seoul_gyeongbokgung.jpg",
    coverLandmarkQuery: "Gyeongbokgung",
    season: {
      zh: "4月-6月 / 9月-11月（银杏与红叶）",
      en: "Apr–Jun / Sep–Nov (Golden Ginkgo Autumn)",
      de: "Apr–Jun / Sep–Nov (Goldener Herbst)",
    },
    defaultBudget: 6000,
    landmarks: [
      {
        title: { zh: "景福宫 & 守门将换岗仪式", en: "Gyeongbokgung Palace", de: "Gyeongbokgung-Palast" },
        subtitle: { zh: "朝鲜王朝第一王宫", en: "Grand Royal Palace of the Joseon Dynasty", de: "Größter Königspalast der Joseon-Dynastie" },
        category: "sight",
        neighborhood: { zh: "钟路区", en: "Jongno", de: "Jongno" },
        description: {
          zh: "首尔五大古宫之首！观看光化门前色彩鲜明的王宫守门将换岗仪式，参观勤政殿与建于莲池上的绝美庆会楼。",
          en: "Seoul's grandest Joseon royal palace—watch the colorful Royal Guard Changing Ceremony at Gwanghwamun Gate and visit Geunjeongjeon Hall.",
          de: "Der größte Königspalast der Joseon-Dynastie mit farbenprächtiger Wachablösung am Gwanghwamun-Tor und dem berühmten Teichpavillon.",
        },
        photoTip: {
          zh: "勤政殿广场以北岳山为背景居中构图，威严壮丽。",
          en: "Frame Geunjeongjeon Hall directly against the rocky peak of Bugaksan Mountain behind it.",
          de: "Mit dem Berg Bugaksan im Hintergrund wirkt die Thronhalle besonders majestätisch.",
        },
        durationMinutes: 105,
        cost: 16,
        lat: 37.5796,
        lng: 126.977,
        exactLocalImage: "/images/landmarks/seoul_gyeongbokgung.jpg",
        landmarkQuery: "Gyeongbokgung",
      },
      {
        title: { zh: "北村韩屋村 & 三清洞", en: "Bukchon Hanok Village", de: "Bukchon Hanok-Dorf" },
        subtitle: { zh: "600年传统贵族韩屋聚落", en: "600-Year-Old Traditional Quarter", de: "600 Jahre altes Hanok-Viertel" },
        category: "walk",
        neighborhood: { zh: "北村", en: "Bukchon", de: "Bukchon" },
        description: {
          zh: "坐落于景福宫与昌德宫之间的 600 年历史贵族韩屋聚落，青瓦飞檐层层叠叠，远眺南山首尔塔与现代天际线交汇。",
          en: "Wander 600-year-old curved-roof hanok alleyways nestled between two royal palaces with sweeping views toward modern downtown Seoul.",
          de: "Spaziere durch 600 Jahre alte traditionelle Hanok-Gassen zwischen den Königspalästen mit Blick auf die moderne Skyline.",
        },
        photoTip: {
          zh: "北村坡道顶向下俯拍青瓦屋檐与远方南山塔同框。",
          en: "Look downhill from the top of Bukchon-ro 11-gil to align traditional roofs with N Seoul Tower.",
          de: "Vom oberen Ende der Bukchon-ro 11-gil blickt man über die Ziegeldächer bis zum N Seoul Tower.",
        },
        durationMinutes: 60,
        cost: 0,
        lat: 37.5826,
        lng: 126.983,
        landmarkQuery: "Bukchon Hanok Village",
      },
      {
        title: { zh: "昌德宫 & 秘苑", en: "Changdeokgung Palace & Secret Garden", de: "Changdeokgung-Palast & Geheimer Garten" },
        subtitle: { zh: "联合国世界文化遗产宫苑", en: "UNESCO Royal Garden Sanctuary", de: "UNESCO-Weltkulturerbe Königspalast" },
        category: "sight",
        neighborhood: { zh: "钟路区", en: "Jongno", de: "Jongno" },
        description: {
          zh: "朝鲜王宫中唯一入选世界文化遗产的宫殿，后苑「秘苑」顺应自然山势修建亭台池塘，四季风景如画。",
          en: "Seoul's UNESCO-listed royal palace, famed for its Huwon Secret Garden where pavilions and lotus ponds harmonize with forested hills.",
          de: "Der einzige UNESCO-gelistete Königspalast Seouls – berühmt für seinen harmonischen ‚Geheimen Garten‘.",
        },
        photoTip: {
          zh: "芙蓉池与宙合楼倒影是韩国古典园林的巅峰画面。",
          en: "Buyongji Pond with Juhamnu Pavilion above is one of Korea's most celebrated views.",
          de: "Der Buyongji-Teich mit dem darüberliegenden Pavillon ist ein Meisterwerk koreanischer Gartenkunst.",
        },
        durationMinutes: 90,
        cost: 45,
        lat: 37.5794,
        lng: 126.991,
        landmarkQuery: "Changdeokgung",
      },
      {
        title: { zh: "广藏市场地道美食", en: "Gwangjang Market", de: "Gwangjang-Markt" },
        subtitle: { zh: "百年传统小吃市场", en: "Century-Old Street Food Market", de: "100 Jahre alter Traditionsmarkt" },
        category: "food",
        neighborhood: { zh: "钟路五街", en: "Jongno 5-ga", de: "Jongno 5-ga" },
        description: {
          zh: "百年历史的韩国最大传统美食市场，必尝现煎绿豆煎饼、生拌牛肉、麻药紫菜包饭与手切刀削面。",
          en: "Taste freshly griddled mung bean pancakes, yukhoe, and hand-cut knife noodles at Korea's oldest covered market.",
          de: "Probiere frische Mungobohnen-Pfannkuchen und klassische koreanische Spezialitäten auf dem ältesten überdachten Markt Koreas.",
        },
        photoTip: {
          zh: "市场中庭热闹食摊与热气腾腾的传统美食充满烟火气。",
          en: "Capture the lively culinary stalls and traditional Korean street dishes.",
          de: "Das lebendige Markttreiben bietet authentische Momentaufnahmen.",
        },
        durationMinutes: 75,
        cost: 120,
        lat: 37.5701,
        lng: 126.9997,
        landmarkQuery: "Gwangjang Market",
      },
      {
        title: { zh: "清溪川 & 光化门广场", en: "Cheonggyecheon Stream & Gwanghwamun Plaza", de: "Cheonggyecheon & Gwanghwamun-Platz" },
        subtitle: { zh: "首尔城市中轴与亲水步道", en: "Civic Plaza & Urban Waterway", de: "Zentraler Platz & Stadtbach" },
        category: "walk",
        neighborhood: { zh: "市中心", en: "Downtown Seoul", de: "Innenstadt" },
        description: {
          zh: "打卡世宗大王与李舜臣铜像矗立的光化门广场，随后步下亲水清溪川沿清澈溪流漫步穿越繁华市中心。",
          en: "Visit the statues of King Sejong and Admiral Yi Sun-sin at Gwanghwamun Plaza, then stroll the sunken Cheonggyecheon waterway.",
          de: "Besuche die Statuen von König Sejong am Gwanghwamun-Platz und spaziere anschließend entlang des Cheonggyecheon-Bachs.",
        },
        photoTip: {
          zh: "清溪广场瀑布起点与石桥灯光倒影夜晚尤其动人。",
          en: "Evening lighting along the stepped Cheonggyecheon waterfalls looks atmospheric.",
          de: "Abends spiegeln sich die Lichter der Brücken wunderbar im Wasser.",
        },
        durationMinutes: 60,
        cost: 0,
        lat: 37.5691,
        lng: 126.9787,
        landmarkQuery: "Cheonggyecheon",
      },
      {
        title: { zh: "N首尔塔（南山缆车全景）", en: "N Seoul Tower & Namsan", de: "N Seoul Tower & Namsan" },
        subtitle: { zh: "首尔 360° 城市天际线地标", en: "Iconic 360° City Skyline View", de: "Berühmter Aussichtsturm über Seoul" },
        category: "sight",
        neighborhood: { zh: "南山公园", en: "Namsan", de: "Namsan" },
        description: {
          zh: "乘南山缆车登上首尔城市地标 N 首尔塔，俯瞰汉江两岸万家灯火与整座首尔盆地的璀璨夜色。",
          en: "Ride the Namsan Cable Car to Seoul's landmark hilltop tower for sweeping panoramic views across the Han River and city lights.",
          de: "Fahre mit der Seilbahn hinauf zum berühmten N Seoul Tower und genieße den Panoramablick über den Han-Fluss.",
        },
        photoTip: {
          zh: "日落蓝调时刻在南山城郭步道拍塔身亮灯与城市晚霞。",
          en: "Walk the illuminated fortress wall path below the tower at sunset.",
          de: "Entlang der beleuchteten historischen Stadtmauer entstehen fantastische Abendfotos.",
        },
        durationMinutes: 90,
        cost: 110,
        lat: 37.5512,
        lng: 126.9882,
        landmarkQuery: "N Seoul Tower",
      },
      {
        title: { zh: "韩国国立中央博物馆", en: "National Museum of Korea", de: "Koreanisches Nationalmuseum" },
        subtitle: { zh: "韩国最重磅国家级历史殿堂", en: "Korea's Flagship History Museum", de: "Bedeutendstes Museum Koreas" },
        category: "museum",
        neighborhood: { zh: "龙山区", en: "Yongsan", de: "Yongsan" },
        description: {
          zh: "免费参观世界级宏伟博物馆，珍藏新罗金冠、半跏思惟像与高丽青瓷，中庭廊道更是远眺南山塔的绝美画框。",
          en: "Free entry to Korea's premier cultural institution showcasing Silla gold crowns, celadon ceramics, and a dramatic open-air frame of N Seoul Tower.",
          de: "Kostenloser Eintritt zu den größten Kunstschätzen Koreas – mit einem berühmten architektonischen Durchblick direkt auf den N Seoul Tower.",
        },
        photoTip: {
          zh: "户外主阶梯走廊正对南山塔，经典对称框景必拍。",
          en: "Stand in the central open corridor framing N Seoul Tower directly between the stone wings.",
          de: "Die zentrale offene Achse rahmt den N Seoul Tower perfekt ein.",
        },
        durationMinutes: 105,
        cost: 0,
        lat: 37.5239,
        lng: 126.9804,
        landmarkQuery: "National Museum of Korea",
      },
      {
        title: { zh: "东大门设计广场 DDP", en: "Dongdaemun Design Plaza (DDP)", de: "Dongdaemun Design Plaza (DDP)" },
        subtitle: { zh: "扎哈·哈迪德流线建筑地标", en: "Zaha Hadid Architectural Icon", de: "Futuristische Architektur von Zaha Hadid" },
        category: "museum",
        neighborhood: { zh: "东大门", en: "Dongdaemun", de: "Dongdaemun" },
        description: {
          zh: "打卡建筑大师扎哈·哈迪德设计的银色流线型地标，参观设计展与毗邻的兴仁之门城墙遗址。",
          en: "Admire Zaha Hadid's futuristic silver curves alongside ancient fortress ruins and design exhibitions.",
          de: "Entdecke Zaha Hadids futuristische Aluminium-Architektur direkt neben den historischen Stadtmauer-Resten.",
        },
        photoTip: {
          zh: "傍晚金属曲面反射天空晚霞，线条极富雕塑感。",
          en: "DDP's sweeping aluminum facade glows beautifully under twilight lighting.",
          de: "Die geschwungene Fassade leuchtet in der Dämmerung besonders eindrucksvoll.",
        },
        durationMinutes: 75,
        cost: 50,
        lat: 37.5665,
        lng: 127.009,
        landmarkQuery: "Dongdaemun Design Plaza",
      },
      {
        title: { zh: "乐天世界塔 SEOUL SKY", en: "Lotte World Tower & Seokchon Lake", de: "Lotte World Tower & Seokchon-See" },
        subtitle: { zh: "555米韩国第一摩天高楼", en: "555m Tallest Tower in Korea", de: "555 m höchster Wolkenkratzer Koreas" },
        category: "sight",
        neighborhood: { zh: "松坡区蚕室", en: "Jamsil", de: "Jamsil" },
        description: {
          zh: "韩国最高、世界前列的 123 层摩天大楼，漫步脚下石村湖环湖步道并登顶玻璃地板观景台俯瞰汉江全景。",
          en: "Stroll scenic Seokchon Lake before ascending South Korea's 555-meter flagship skyscraper with glass-floor sky decks.",
          de: "Spaziere am Seokchon-See und fahre hinauf auf Südkoreas 555 Meter hohes Wahrzeichen mit Glasboden-Aussichtsplattform.",
        },
        photoTip: {
          zh: "石村湖西岸拍摄 555 米高塔完整倒映湖面。",
          en: "Shoot from the western shore of Seokchon Lake to capture the full tower reflection.",
          de: "Vom Westufer des Seokchon-Sees spiegelt sich der gesamte Wolkenkratzer im Wasser.",
        },
        durationMinutes: 90,
        cost: 150,
        lat: 37.5125,
        lng: 127.1025,
        landmarkQuery: "Lotte World Tower",
      },
    ],
  },
];

function cloneTrip(trip: TripPlan): TripPlan {
  return JSON.parse(JSON.stringify(trip)) as TripPlan;
}

export function scaleBudgetItems(items: BudgetItem[], targetTotal: number): BudgetItem[] {
  const safeTarget = Math.max(500, Math.round(targetTotal));
  const currentSum = items.reduce((sum, item) => sum + Math.max(0, item.amount), 0);
  if (currentSum <= 0 || items.length === 0) return items;

  const ratio = safeTarget / currentSum;
  const scaled = items.map((item) => ({
    ...item,
    amount: Math.max(0, Math.round((item.amount * ratio) / 10) * 10),
  }));

  const newSum = scaled.reduce((sum, item) => sum + item.amount, 0);
  const diff = safeTarget - newSum;
  if (diff !== 0) {
    let maxIdx = 0;
    for (let i = 1; i < scaled.length; i++) {
      if (scaled[i].amount > scaled[maxIdx].amount) maxIdx = i;
    }
    scaled[maxIdx].amount = Math.max(0, scaled[maxIdx].amount + diff);
  }
  return scaled;
}

function recalculateTotalBudget(items: BudgetItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, Math.round(item.amount)), 0);
}

function extractBudgetFromPrompt(prompt: string, explicit?: number): number | undefined {
  if (explicit && explicit >= 500) return Math.round(explicit);
  const match =
    prompt.match(/(?:预算|budget|¥|￥|€|\$)\s*(\d{3,6})/i) ||
    prompt.match(/(\d{4,6})\s*(?:元|块|rmb|cny|eur|usd)/i);
  if (match?.[1]) {
    const num = Number(match[1]);
    if (num >= 500 && num <= 500000) return num;
  }
  return undefined;
}

function extractDaysFromPrompt(prompt: string, explicit?: number): number {
  if (explicit && explicit >= 1 && explicit <= 7) return explicit;
  const numMatch = prompt.match(/(\d)\s*(?:天|日|days?|d|tage?)/i);
  if (numMatch?.[1]) {
    return Math.min(7, Math.max(2, Number(numMatch[1])));
  }
  const cnMap: Record<string, number> = { 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7 };
  const cnMatch = prompt.match(/([两二三四五六七])\s*天/);
  if (cnMatch?.[1] && cnMap[cnMatch[1]]) return cnMap[cnMatch[1]];
  return 3;
}

function extractDestinationFromPrompt(prompt: string, explicit?: string, lang: Lang = "zh"): string {
  if (explicit && explicit.trim().length > 0) return explicit.trim();

  const lower = prompt.toLowerCase();
  const curatedMap: Array<{ aliases: string[]; name: Record<Lang, string> }> = [
    { aliases: ["京都", "kyoto"], name: { zh: "京都", en: "Kyoto", de: "Kyoto" } },
    { aliases: ["巴黎", "paris"], name: { zh: "巴黎", en: "Paris", de: "Paris" } },
    { aliases: ["柏林", "berlin"], name: { zh: "柏林", en: "Berlin", de: "Berlin" } },
    { aliases: ["济州岛", "济州", "jeju"], name: { zh: "济州岛", en: "Jeju Island", de: "Jeju-Insel" } },
  ];
  for (const c of curatedMap) {
    if (c.aliases.some((a) => lower.includes(a))) return c.name[lang];
  }
  for (const s of CITY_SEEDS) {
    if (s.aliases.some((a) => lower.includes(a))) return s.name[lang];
  }
  for (const p of POPULAR_CITIES) {
    if (p.aliases.some((a) => lower.includes(a))) return p.name[lang];
  }

  const zhMatch = prompt.match(/(?:去|到|游览|玩转)([\u4e00-\u9fa5A-Za-z]{2,10}?)(?:玩|旅游|旅行|待|过|逛|度假|游|\d|三|四|五|两|一|，|,|。|$)/);
  if (zhMatch?.[1]) return zhMatch[1];

  const deMatch = prompt.match(/(?:nach|in)\s+([A-ZÄÖÜ][a-zA-Zäöüß\-\s]{2,18}?)(?:,|\.|für|mit|\d|$)/);
  if (deMatch?.[1]) return deMatch[1].trim();

  const enMatch = prompt.match(/(?:in|to|visit)\s+([A-Z][a-zA-Z\-\s]{2,18}?)(?:,|\.|for|with|\d|$)/);
  if (enMatch?.[1]) return enMatch[1].trim();

  const trimmed = prompt.trim();
  if (trimmed.length >= 2 && trimmed.length <= 24 && !/\d/.test(trimmed)) {
    return trimmed;
  }

  return lang === "zh" ? "京都" : "Kyoto";
}

function buildPhotoTipForCategory(category: StopCategory, lang: Lang): string {
  if (lang === "en") {
    if (category === "museum") return "Capture the architectural facade and grand interior halls; follow flash-free gallery rules.";
    if (category === "nature") return "Morning or late afternoon golden light brings out the richest natural colors and reflections.";
    if (category === "food") return "Photograph the vibrant local market stalls and signature regional dishes in warm natural light.";
    return "Step back for a wide architectural shot in morning or late afternoon light to frame the entire landmark.";
  }
  if (lang === "de") {
    if (category === "museum") return "Fotografiere die historische Fassade und das Atrium (ohne Blitz in den Ausstellungsräumen).";
    if (category === "nature") return "Im Morgen- oder späten Nachmittagslicht wirken Naturfarben und Spiegelungen am eindrucksvollsten.";
    if (category === "food") return "Halte die lebendige Atmosphäre und regionale Spezialitäten im natürlichen Tageslicht fest.";
    return "Mit etwas Abstand im Morgen- oder Abendlicht lässt sich das gesamte Wahrzeichen harmonisch einfangen.";
  }
  if (category === "museum") return "先拍摄宏伟的博物馆外立面与挑高中庭，展厅内注意关闭闪光灯文明参观。";
  if (category === "nature") return "建议上午顺光或日落前 1 小时拍摄，水面反光与自然层次最通透立体。";
  if (category === "food") return "记录热闹的传统市集氛围与本地招牌特色料理，烟火气十足。";
  return "建议站在广场或对岸稍远处广角拍摄完整地标轮廓，上午顺光或黄昏金光最出片。";
}

function estimateCostForCategory(category: StopCategory): number {
  switch (category) {
    case "museum":
      return 85;
    case "food":
      return 160;
    case "sight":
      return 60;
    case "nature":
      return 35;
    default:
      return 0;
  }
}

function minutesToHHMM(totalMinutes: number): string {
  const clamped = Math.min(22 * 60, Math.max(7 * 60, Math.round(totalMinutes / 5) * 5));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function computeTransitMinutes(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const km = haversineKm(a.lat, a.lng, b.lat, b.lng);
  if (km <= 0.8) return 15;
  if (km <= 3.0) return 20;
  if (km <= 10.0) return 30;
  return 45;
}

/**
 * Orders landmarks within a day using nearest-neighbor spatial routing (placing night/sunset icons
 * like Times Square, Empire State Building, TV towers, or illuminated bridges at the end of the day)
 * and guarantees a FULL DAY schedule covering Morning, Midday/Lunch, Afternoon, and Early Evening!
 */
function scheduleDayLandmarks(
  rawStops: Array<RealLandmark>,
  dayNum: number,
  cityName: string,
  lang: Lang,
  vibes: string[]
): TripStop[] {
  if (rawStops.length === 0) return [];

  // Pull out evening/night highlights (e.g. Times Square, Empire State, Gardens by the Bay, Jinli) to place at end of day,
  // and pin morning-critical attractions (e.g. Giant Panda Base, Forbidden City, Statue of Liberty, Great Wall, Universal Studios) first!
  const pool = [...rawStops];
  const nightAnchors: RealLandmark[] = [];
  if (pool.length >= 3) {
    for (let i = pool.length - 1; i >= 0; i--) {
      if (pool[i].isNightHighlight && pool.length - nightAnchors.length > 1) {
        nightAnchors.unshift(pool.splice(i, 1)[0]);
      }
    }
  }

  const morningPriorityRe =
    /(大熊猫|giant panda|panda-forschungs|故宫|forbidden city|自由女神|statue of liberty|长城|great wall|兵马俑|terracotta|环球影城|universal studios|迪士尼|disneyland|梵蒂冈|vatican|圣家族|sagrada|都江堰|dujiangyan)/i;
  const morningIdx = pool.findIndex((l) => morningPriorityRe.test(l.title));
  const firstStop = morningIdx >= 0 ? pool.splice(morningIdx, 1)[0] : pool.shift()!;

  // Nearest-neighbor ordering for daytime stops
  const ordered: RealLandmark[] = [firstStop];
  while (pool.length > 0) {
    const last = ordered[ordered.length - 1];
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const d = haversineKm(last.lat, last.lng, pool[i].lat, pool[i].lng);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    ordered.push(pool.splice(bestIdx, 1)[0]);
  }
  if (nightAnchors.length > 0) {
    // Order night anchors by proximity from the last daytime stop
    const nightPool = [...nightAnchors];
    while (nightPool.length > 0) {
      const last = ordered[ordered.length - 1];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < nightPool.length; i++) {
        const d = haversineKm(last.lat, last.lng, nightPool[i].lat, nightPool[i].lng);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      ordered.push(nightPool.splice(bestIdx, 1)[0]);
    }
  }
  const nightAnchor = nightAnchors.length > 0 ? ordered[ordered.length - 1] : null;

  const totalStops = ordered.length;
  const scheduled: TripStop[] = [];

  // If a day has only 2–3 stops, anchor them cleanly across Morning + Afternoon + Evening
  // so no day ever finishes before noon!
  if (totalStops <= 3) {
    const fullDaySlots =
      totalStops === 1
        ? [10 * 60]
        : totalStops === 2
        ? [9 * 60 + 30, 14 * 60]
        : [9 * 60 + 30, 13 * 60 + 30, 16 * 60 + 45];

    ordered.forEach((lm, i) => {
      const dur = Math.max(90, lm.durationMinutes);
      scheduled.push({
        id: `real-${dayNum}-${i + 1}-${Date.now().toString().slice(-4)}`,
        time: minutesToHHMM(fullDaySlots[i]),
        duration: formatDurationLabel(dur, lang),
        title: lm.title,
        subtitle: lm.subtitle && lm.subtitle !== lm.title ? lm.subtitle : cityName,
        category: lm.category,
        neighborhood: cityName,
        description: lm.description,
        photoTip: lm.photoTip || buildPhotoTipForCategory(lm.category, lang),
        tags: vibes.slice(0, 3),
        estimatedCost: lm.estimatedCost ?? estimateCostForCategory(lm.category),
        lat: lm.lat,
        lng: lm.lng,
        address: `${cityName} · ${lm.title}`,
        imageUrl: lm.imageUrl,
        landmarkQuery: lm.landmarkQuery,
      });
    });
    return scheduled;
  }

  // For 4–6 stops: pack realistic morning + lunch break + afternoon + evening flow (09:00 → ~19:00)
  let clockMinutes = 9 * 60; // 09:00
  let lunchInserted = false;

  for (let i = 0; i < ordered.length; i++) {
    const lm = ordered[i];
    if (i > 0) {
      clockMinutes += computeTransitMinutes(ordered[i - 1], lm);
    }

    // Ensure natural midday lunch break so afternoon stops begin at/after 13:15–13:45
    if (
      !lunchInserted &&
      (clockMinutes >= 11 * 60 + 45 || (i === Math.floor(ordered.length / 2) && clockMinutes < 13 * 60))
    ) {
      if (lm.category !== "food") {
        clockMinutes = Math.max(clockMinutes + 55, 13 * 60 + 15);
      }
      lunchInserted = true;
    }

    // Push dedicated night highlight to at least 17:30 for sunset/neon atmosphere
    if (nightAnchor && lm === nightAnchor && clockMinutes < 17 * 60 + 30) {
      clockMinutes = 17 * 60 + 30;
    }

    if (clockMinutes > 20 * 60 && scheduled.length >= 4) {
      break;
    }

    scheduled.push({
      id: `real-${dayNum}-${i + 1}-${Date.now().toString().slice(-4)}`,
      time: minutesToHHMM(clockMinutes),
      duration: formatDurationLabel(lm.durationMinutes, lang),
      title: lm.title,
      subtitle: lm.subtitle && lm.subtitle !== lm.title ? lm.subtitle : cityName,
      category: lm.category,
      neighborhood: cityName,
      description: lm.description,
      photoTip: lm.photoTip || buildPhotoTipForCategory(lm.category, lang),
      tags: vibes.slice(0, 3),
      estimatedCost: lm.estimatedCost ?? estimateCostForCategory(lm.category),
      lat: lm.lat,
      lng: lm.lng,
      address: `${cityName} · ${lm.title}`,
      imageUrl: lm.imageUrl,
      landmarkQuery: lm.landmarkQuery,
    });

    clockMinutes += lm.durationMinutes;
  }

  return scheduled;
}

/**
 * Packs up to 5–6 realistic-duration landmarks per day (roughly 8–9.5 hours of active
 * sightseeing + transit per day), clustered geographically so each day covers a coherent zone!
 */
function clusterLandmarksIntoFullDays(
  landmarks: RealLandmark[],
  daysCount: number
): RealLandmark[][] {
  if (landmarks.length === 0) return Array.from({ length: daysCount }, () => []);

  // Allow up to 6 classic landmarks per day when real duration allows!
  const maxTotal = Math.min(landmarks.length, daysCount * 6);
  const selected = landmarks.slice(0, maxTotal);

  // Sort spatially along dominant geographic axis so nearby landmarks stay on the same day
  const lats = selected.map((l) => l.lat);
  const lngs = selected.map((l) => l.lng);
  const latSpan = Math.max(...lats) - Math.min(...lats);
  const lngSpan = Math.max(...lngs) - Math.min(...lngs);

  const spatiallySorted = [...selected].sort((a, b) =>
    lngSpan >= latSpan ? a.lng - b.lng : a.lat - b.lat
  );

  // Partition using realistic daily time budget (~480–540 min of visit durations per day)
  const totalMinutes = spatiallySorted.reduce((s, l) => s + l.durationMinutes, 0);
  const targetDayMinutes = Math.max(320, Math.min(520, Math.ceil(totalMinutes / daysCount)));

  const buckets: RealLandmark[][] = Array.from({ length: daysCount }, () => []);
  let currentDay = 0;
  let accMinutes = 0;

  for (let i = 0; i < spatiallySorted.length; i++) {
    const lm = spatiallySorted[i];
    const remainingItems = spatiallySorted.length - i;
    const remainingDays = daysCount - currentDay - 1;

    if (
      currentDay < daysCount - 1 &&
      buckets[currentDay].length >= 2 &&
      (accMinutes + lm.durationMinutes > targetDayMinutes + 45 ||
        buckets[currentDay].length >= 6 ||
        remainingItems <= remainingDays * 2)
    ) {
      currentDay++;
      accMinutes = 0;
    }

    buckets[currentDay].push(lm);
    accMinutes += lm.durationMinutes + 20;
  }

  return buckets;
}

function formatDayDateLabel(dayNum: number, cityName: string, lang: Lang): string {
  if (lang === "zh") return `第 ${dayNum} 天 · ${cityName}经典路线`;
  if (lang === "de") return `TAG 0${dayNum} · ${cityName} Klassiker`;
  return `DAY 0${dayNum} · ${cityName} Classics`;
}

export async function generateSmartFallbackTrip(req: GenerateTripRequest): Promise<TripPlan> {
  const lang: Lang = req.lang || "zh";
  const destination = extractDestinationFromPrompt(req.prompt, req.destination, lang);
  const daysCount = extractDaysFromPrompt(req.prompt, req.days);
  const customBudget = extractBudgetFromPrompt(req.prompt, req.customBudget);
  const travelers =
    req.travelers ||
    (lang === "en" ? "Couple / Duo" : lang === "de" ? "Paar / Duo" : "情侣 / 闺蜜");
  const vibes =
    req.vibes && req.vibes.length > 0
      ? req.vibes
      : lang === "en"
      ? ["Iconic Landmarks", "Photo Spots", "Local Cuisine"]
      : lang === "de"
      ? ["Klassische Wahrzeichen", "Fotospots", "Lokale Küche"]
      : ["经典地标", "出片机位", "地道美食"];

  const lowerDest = destination.toLowerCase();

  // 1. Flagship curated cities (Kyoto, Paris, Berlin, Jeju)
  const curatedTrips = getCuratedTrips(lang);
  const curatedMatch = curatedTrips.find(
    (t) =>
      lowerDest.includes(t.destination.toLowerCase()) ||
      t.destination.toLowerCase().includes(lowerDest) ||
      (t.slug && lowerDest.includes(t.slug.split("-")[0]))
  );

  if (curatedMatch) {
    const plan = cloneTrip(curatedMatch);
    plan.id = `trip-${Date.now()}`;
    plan.lang = lang;
    plan.createdAt = new Date().toISOString();
    plan.travelers = travelers;
    plan.daysCount = daysCount;
    plan.source = "curated";
    plan.vibeTags = Array.from(new Set([...vibes, ...plan.vibeTags])).slice(0, 4);

    if (daysCount < plan.days.length) {
      plan.days = plan.days.slice(0, daysCount);
    } else if (daysCount > plan.days.length) {
      const realProfile = await discoverRealCityProfile(plan.destination, lang);
      const existingTitles = new Set(
        plan.days.flatMap((d) => d.stops.map((s) => s.title.toLowerCase()))
      );
      const extraPool = (realProfile?.landmarks || []).filter(
        (lm) =>
          !Array.from(existingTitles).some(
            (et) => et.includes(lm.title.toLowerCase()) || lm.title.toLowerCase().includes(et)
          )
      );

      const extraDaysNeeded = daysCount - plan.days.length;
      const extraBuckets = clusterLandmarksIntoFullDays(extraPool, extraDaysNeeded);
      for (let i = 0; i < extraBuckets.length; i++) {
        const dNum = plan.days.length + 1;
        const stops = scheduleDayLandmarks(extraBuckets[i], dNum, plan.destination, lang, vibes);
        if (stops.length > 0) {
          plan.days.push({
            day: dNum,
            dateLabel: formatDayDateLabel(dNum, plan.destination, lang),
            theme: stops.map((s) => s.title).slice(0, 3).join(" × "),
            vibeQuote:
              lang === "en"
                ? `Discover even more iconic landmarks across ${plan.destination}.`
                : lang === "de"
                ? `Entdecke noch mehr sehenswerte Klassiker in ${plan.destination}.`
                : `继续按顺路时间线游览${plan.destination}更多必去经典地标与历史名胜。`,
            stops,
          });
        }
      }
      plan.daysCount = plan.days.length;
    }

    const defaultScaled = Math.round(plan.targetBudget * (plan.daysCount / 3));
    const finalTarget = customBudget ?? defaultScaled;
    plan.targetBudget = finalTarget;
    plan.budgetBreakdown = scaleBudgetItems(plan.budgetBreakdown, finalTarget);
    plan.totalBudget = recalculateTotalBudget(plan.budgetBreakdown);
    return plan;
  }

  // 2. Curated CITY_SEEDS (Tokyo, Seoul) with live real photo resolution + realistic time scheduling
  const seedMatch = CITY_SEEDS.find((s) =>
    s.aliases.some((a) => lowerDest.includes(a) || a.includes(lowerDest))
  );

  if (seedMatch) {
    const destName = seedMatch.name[lang];
    const targetBudget = customBudget ?? Math.round(seedMatch.defaultBudget * (daysCount / 3));

    const [resolvedCover, resolvedLandmarkPhotos, extraRealProfile] = await Promise.all([
      seedMatch.exactLocalCover
        ? Promise.resolve(seedMatch.exactLocalCover)
        : resolveRealLandmarkPhoto(seedMatch.coverLandmarkQuery, "en"),
      Promise.all(
        seedMatch.landmarks.map((lm) =>
          lm.exactLocalImage
            ? Promise.resolve(lm.exactLocalImage)
            : resolveRealLandmarkPhoto(lm.landmarkQuery, "en")
        )
      ),
      discoverRealCityProfile(destName, lang),
    ]);

    const coverImage =
      resolvedCover || resolvedLandmarkPhotos.find(Boolean) || extraRealProfile?.coverImage || "";

    const combinedLandmarks: RealLandmark[] = seedMatch.landmarks.map((lm, idx) => ({
      title: lm.title[lang],
      subtitle: lm.subtitle[lang],
      description: lm.description[lang],
      category: lm.category,
      lat: lm.lat,
      lng: lm.lng,
      imageUrl: resolvedLandmarkPhotos[idx] || "",
      landmarkQuery: lm.exactLocalImage ? "" : lm.landmarkQuery,
      durationMinutes: lm.durationMinutes,
      monthlyViews: 50000,
      isNightHighlight: /(tower|塔|crossing|涩谷|台场|彩虹大桥)/i.test(lm.title[lang]),
      score: 100 - idx,
    }));

    // Enrich with extra real native-language sights from Wikipedia so 3-6 days stay packed with authentic classics!
    if (extraRealProfile?.landmarks.length) {
      const existingLower = new Set(combinedLandmarks.map((l) => l.title.toLowerCase()));
      for (const lm of extraRealProfile.landmarks) {
        if (combinedLandmarks.length >= daysCount * 5) break;
        if (
          Array.from(existingLower).some(
            (e) => e.includes(lm.title.toLowerCase()) || lm.title.toLowerCase().includes(e)
          )
        ) {
          continue;
        }
        combinedLandmarks.push(lm);
      }
    }

    const buckets = clusterLandmarksIntoFullDays(combinedLandmarks, daysCount);
    const days: TripDay[] = buckets
      .map((bucket, idx) => {
        const dayNum = idx + 1;
        const stops = scheduleDayLandmarks(bucket, dayNum, destName, lang, vibes);
        return {
          day: dayNum,
          dateLabel: formatDayDateLabel(dayNum, destName, lang),
          theme: stops.map((s) => s.title.split(" ")[0]).slice(0, 3).join(" × ") || destName,
          vibeQuote:
            lang === "en"
              ? `A full, realistically paced day across ${destName}'s must-see landmarks.`
              : lang === "de"
              ? `Ein optimal getakteter Tag voller klassischer Wahrzeichen in ${destName}.`
              : `依据真实游览时长与地理动线，高效打卡${destName}最经典的必去地标。`,
          stops,
        };
      })
      .filter((d) => d.stops.length > 0);

    const baseBudget: BudgetItem[] = [
      { id: "sb1", category: "transport", label: lang === "en" ? "Flights & City Transit" : lang === "de" ? "Anreise & Nahverkehr" : "往返交通 + 市内轨交", amount: 3400, note: destName },
      { id: "sb2", category: "stay", label: lang === "en" ? `Central Hotel (${Math.max(1, days.length - 1)} Nights)` : lang === "de" ? `Zentrales Hotel (${Math.max(1, days.length - 1)} Nächte)` : `核心地段酒店（${Math.max(1, days.length - 1)}晚）`, amount: 2400, note: destName },
      { id: "sb3", category: "food", label: lang === "en" ? "Classic Local Dining" : lang === "de" ? "Lokale Küche" : "当地经典美食与老字号", amount: 1400, note: destName },
      { id: "sb4", category: "activity", label: lang === "en" ? "Landmark & Museum Tickets" : lang === "de" ? "Eintritte & Museen" : "经典地标与博物馆门票", amount: 600, note: destName },
      { id: "sb5", category: "shopping", label: lang === "en" ? "Souvenirs & Buffer" : lang === "de" ? "Souvenirs & Reserve" : "纪念品与机动预算", amount: 700, note: destName },
    ];
    const scaled = scaleBudgetItems(baseBudget, targetBudget);

    return {
      id: `trip-${Date.now()}`,
      lang,
      title:
        lang === "en"
          ? `${destName} · ${days.length}-Day Iconic Classics`
          : lang === "de"
          ? `${destName} · ${days.length} Tage Klassiker-Route`
          : `${destName} · ${days.length}日必去经典地标全览`,
      englishTitle: seedMatch.editionLabel[lang],
      destination: destName,
      country: seedMatch.country[lang],
      coverImage,
      summary:
        lang === "en"
          ? `A comprehensive ${days.length}-day Roamance classic guide to ${destName}'s must-see landmarks with realistic visit timing and your ¥${targetBudget.toLocaleString()} custom budget.`
          : lang === "de"
          ? `Dein umfassender ${days.length}-Tage-Guide für ${destName} mit allen klassischen Wahrzeichen, realistischer Zeitplanung und deinem Budget von ¥${targetBudget.toLocaleString()}.`
          : `为你定制的${destName} ${days.length} 天经典全览行程：全面涵盖必去世界级地标与真实游览时间安排，并按 ¥${targetBudget.toLocaleString()} 自定义预算精准拆解。`,
      vibeTags: vibes.slice(0, 4),
      daysCount: days.length,
      travelers,
      targetBudget,
      totalBudget: recalculateTotalBudget(scaled),
      currency: "CNY",
      bestSeason: seedMatch.season[lang],
      createdAt: new Date().toISOString(),
      source: "curated",
      center: { lat: seedMatch.lat, lng: seedMatch.lng, zoom: 12 },
      days,
      budgetBreakdown: scaled,
      checklist: buildDefaultChecklist(destName, lang),
    };
  }

  // 2b. 22+ Xiaohongshu & Global Must-Visit Hot Cities (New York, London, Rome, Barcelona,
  // Singapore, Bangkok, Osaka, Hong Kong, Munich, Vienna, Prague, Beijing, Shanghai, Chengdu,
  // Chongqing, Xi'an, Hangzhou, Nanjing, Xiamen, Guangzhou, Florence, Sydney)
  const popularMatch = findPopularCitySeed(destination);

  if (popularMatch) {
    const destName = popularMatch.name[lang];
    const targetBudget = customBudget ?? Math.round(popularMatch.defaultBudget * (daysCount / 3));
    const needExtraLiveSights = daysCount * 3 > popularMatch.spots.length;

    const [resolvedCover, resolvedSpotPhotos, extraRealProfile] = await Promise.all([
      resolveRealLandmarkPhoto(popularMatch.coverLandmarkQuery, "en"),
      Promise.all(
        popularMatch.spots.map((sp) => resolveRealLandmarkPhoto(sp.landmarkQuery, "en"))
      ),
      needExtraLiveSights ? discoverRealCityProfile(destName, lang) : Promise.resolve(null),
    ]);

    const coverImage =
      resolvedCover || resolvedSpotPhotos.find(Boolean) || extraRealProfile?.coverImage || "";

    const combinedLandmarks: RealLandmark[] = popularMatch.spots.map((sp, idx) => ({
      title: sp.title[lang],
      subtitle: sp.subtitle[lang],
      description: sp.description[lang],
      category: sp.category,
      lat: sp.lat,
      lng: sp.lng,
      imageUrl: resolvedSpotPhotos[idx] || "",
      landmarkQuery: sp.landmarkQuery,
      durationMinutes: sp.durationMinutes,
      monthlyViews: 120000 - idx * 3000,
      isNightHighlight: Boolean(sp.isNightHighlight),
      score: 160 - idx,
      photoTip: sp.photoTip[lang],
      estimatedCost: sp.cost,
    }));

    if (extraRealProfile?.landmarks.length) {
      const existingLower = new Set(combinedLandmarks.map((l) => l.title.toLowerCase()));
      for (const lm of extraRealProfile.landmarks) {
        if (combinedLandmarks.length >= daysCount * 5) break;
        if (
          Array.from(existingLower).some(
            (e) => e.includes(lm.title.toLowerCase()) || lm.title.toLowerCase().includes(e)
          )
        ) {
          continue;
        }
        combinedLandmarks.push(lm);
      }
    }

    const buckets = clusterLandmarksIntoFullDays(combinedLandmarks, daysCount);
    const days: TripDay[] = buckets
      .map((bucket, idx) => {
        const dayNum = idx + 1;
        const stops = scheduleDayLandmarks(bucket, dayNum, destName, lang, vibes);
        return {
          day: dayNum,
          dateLabel: formatDayDateLabel(dayNum, destName, lang),
          theme: stops.map((s) => s.title.split(/[（(&]/)[0].trim()).slice(0, 3).join(" × ") || destName,
          vibeQuote:
            lang === "en"
              ? `A full, realistically paced day covering ${destName}'s highest-rated viral & iconic landmarks.`
              : lang === "de"
              ? `Ein perfekt getakteter Tag voller beliebter Top-Highlights und Klassiker in ${destName}.`
              : `精选小红书与全网口碑最高的${destName}必去热门地标，按顺路动线与真实游览时长排满精彩一整天。`,
          stops,
        };
      })
      .filter((d) => d.stops.length > 0);

    const baseBudget: BudgetItem[] = [
      { id: "pb1", category: "transport", label: lang === "en" ? "Flights / Rail & City Transit" : lang === "de" ? "Anreise & Nahverkehr" : "往返大交通 + 市内轨交", amount: 3000, note: destName },
      { id: "pb2", category: "stay", label: lang === "en" ? `Central Hotel (${Math.max(1, days.length - 1)} Nights)` : lang === "de" ? `Zentrales Hotel (${Math.max(1, days.length - 1)} Nächte)` : `核心地段舒适酒店（${Math.max(1, days.length - 1)}晚）`, amount: 2400, note: destName },
      { id: "pb3", category: "food", label: lang === "en" ? "Must-Try Local Dining" : lang === "de" ? "Lokale Spezialitäten" : "当地必吃美食与老字号", amount: 1400, note: destName },
      { id: "pb4", category: "activity", label: lang === "en" ? "Landmark & Observatory Tickets" : lang === "de" ? "Tickets & Museen" : "热门景点与观景台门票", amount: 750, note: destName },
      { id: "pb5", category: "shopping", label: lang === "en" ? "Souvenirs & Buffer" : lang === "de" ? "Souvenirs & Reserve" : "伴手礼与机动预算", amount: 650, note: destName },
    ];
    const scaled = scaleBudgetItems(baseBudget, targetBudget);
    const topNames = popularMatch.spots
      .slice(0, 5)
      .map((s) => s.title[lang].split(/[（(&]/)[0].trim())
      .join(lang === "zh" ? "、" : ", ");

    return {
      id: `trip-pop-${Date.now()}`,
      lang,
      title:
        lang === "en"
          ? `${destName} · ${days.length}-Day Top Must-See Classics`
          : lang === "de"
          ? `${destName} · ${days.length} Tage Top-Highlights`
          : `${destName} · ${days.length}日必去热门地标全览`,
      englishTitle: popularMatch.editionLabel[lang],
      destination: destName,
      country: popularMatch.country[lang],
      coverImage,
      summary:
        lang === "en"
          ? `Curated ${days.length}-day Roamance itinerary covering ${destName}'s most popular must-visit icons (${topNames} and more) with realistic full-day pacing, authentic photos, and your ¥${targetBudget.toLocaleString()} custom budget.`
          : lang === "de"
          ? `Dein kuratierter ${days.length}-Tage-Guide für ${destName} mit den beliebtesten Wahrzeichen (${topNames} u. v. m.), realistischer Tagesplanung und deinem Budget von ¥${targetBudget.toLocaleString()}.`
          : `结合小红书等平台超高人气必去榜单为你定制${destName} ${days.length} 天行程：一网打尽${topNames}等热门经典地标，按真实游览耗时排满全天，并精准匹配你的 ¥${targetBudget.toLocaleString()} 预算。`,
      vibeTags: vibes.slice(0, 4),
      daysCount: days.length,
      travelers,
      targetBudget,
      totalBudget: recalculateTotalBudget(scaled),
      currency: "CNY",
      bestSeason: popularMatch.season[lang],
      createdAt: new Date().toISOString(),
      source: "curated",
      center: { lat: popularMatch.lat, lng: popularMatch.lng, zoom: 12 },
      days,
      budgetBreakdown: scaled,
      checklist: buildDefaultChecklist(destName, lang),
    };
  }

  // 3. LIVE GLOBAL REAL-WORLD CITY DISCOVERY FOR ANY CITY ON EARTH!
  const realProfile = await discoverRealCityProfile(destination, lang);
  const targetBudget = customBudget ?? Math.round(1800 * daysCount);

  if (realProfile && realProfile.landmarks.length > 0) {
    const cityName = realProfile.name;
    const effectiveDays = Math.min(
      daysCount,
      Math.max(1, Math.ceil(realProfile.landmarks.length / 2))
    );
    const buckets = clusterLandmarksIntoFullDays(realProfile.landmarks, effectiveDays);

    const days: TripDay[] = buckets
      .map((bucket, idx) => {
        const dayNum = idx + 1;
        const stops = scheduleDayLandmarks(bucket, dayNum, cityName, lang, vibes);
        return {
          day: dayNum,
          dateLabel: formatDayDateLabel(dayNum, cityName, lang),
          theme: stops.map((s) => s.title).slice(0, 3).join(" × "),
          vibeQuote:
            lang === "en"
              ? `Realistically timed route connecting ${stops.length} iconic landmarks across ${cityName}.`
              : lang === "de"
              ? `Realistisch geplante Tagesroute zu ${stops.length} echten Sehenswürdigkeiten in ${cityName}.`
              : `按各景点真实游览耗时与顺路坐标，高效串联当日 ${stops.length} 处${cityName}真实经典地标。`,
          stops,
        };
      })
      .filter((d) => d.stops.length > 0);

    const baseBudget: BudgetItem[] = [
      { id: "rb1", category: "transport", label: lang === "en" ? "Flights / Rail & Local Transit" : lang === "de" ? "Anreise & Nahverkehr" : "往返大交通 + 市内出行", amount: 2200, note: cityName },
      { id: "rb2", category: "stay", label: lang === "en" ? `Central Hotel (${Math.max(1, days.length - 1)} Nights)` : lang === "de" ? `Zentrales Hotel (${Math.max(1, days.length - 1)} Nächte)` : `中心城区舒适住宿（${Math.max(1, days.length - 1)}晚）`, amount: 1800, note: cityName },
      { id: "rb3", category: "food", label: lang === "en" ? "Local Specialties & Dining" : lang === "de" ? "Regionale Küche & Restaurants" : "当地特色正餐与老字号", amount: 1100, note: cityName },
      { id: "rb4", category: "activity", label: lang === "en" ? "Landmark & Museum Tickets" : lang === "de" ? "Eintrittsgelder & Museen" : "景点与博物馆门票", amount: 500, note: cityName },
      { id: "rb5", category: "shopping", label: lang === "en" ? "Souvenirs & Buffer" : lang === "de" ? "Souvenirs & Reserve" : "纪念品与机动预算", amount: 400, note: cityName },
    ];
    const scaled = scaleBudgetItems(baseBudget, targetBudget);

    const topNames = realProfile.landmarks
      .slice(0, 5)
      .map((l) => l.title)
      .join(lang === "zh" ? "、" : ", ");

    return {
      id: `trip-real-${Date.now()}`,
      lang,
      title:
        lang === "en"
          ? `${cityName} · ${days.length}-Day Classic Landmarks`
          : lang === "de"
          ? `${cityName} · ${days.length} Tage Klassiker & Highlights`
          : `${cityName} · ${days.length}日经典地标全览线`,
      englishTitle:
        lang === "zh"
          ? `${cityName} · 经典实景精选`
          : lang === "de"
          ? `${cityName.toUpperCase()} KLASSIKER`
          : `${realProfile.canonicalName.toUpperCase()} EXPLORATION`,
      destination: cityName,
      country: realProfile.country || (lang === "en" ? "Global Destination" : lang === "de" ? "Reiseziel" : "真实目的地"),
      coverImage: realProfile.coverImage,
      summary:
        lang === "en"
          ? `Real landmark itinerary for ${cityName} covering ${topNames} and more — realistically paced with authentic photos, verified GPS coordinates, and your ¥${targetBudget.toLocaleString()} budget.`
          : lang === "de"
          ? `Umfassende Route durch ${cityName} mit ${topNames} und weiteren Klassikern – realistisch getaktet mit echten Fotos, geprüften Koordinaten und deinem Budget von ¥${targetBudget.toLocaleString()}.`
          : `为你全面串联${cityName}真实必去经典景点：涵盖${topNames}等核心地标，依据各景点真实游览时长合理排程，配备真实景观照与 ¥${targetBudget.toLocaleString()} 自定义预算拆解。`,
      vibeTags: vibes.slice(0, 4),
      daysCount: days.length,
      travelers,
      targetBudget,
      totalBudget: recalculateTotalBudget(scaled),
      currency: "CNY",
      bestSeason: lang === "en" ? "Spring & Autumn" : lang === "de" ? "Frühling & Herbst" : "春秋四季皆宜",
      createdAt: new Date().toISOString(),
      source: "curated",
      center: { lat: realProfile.lat, lng: realProfile.lng, zoom: 12 },
      days,
      budgetBreakdown: scaled,
      checklist: buildDefaultChecklist(cityName, lang),
    };
  }

  throw new Error(`Could not find real landmarks for "${destination}"`);
}

function buildDefaultChecklist(cityName: string, lang: Lang) {
  return [
    {
      id: "dc1",
      category: "docs" as const,
      label: lang === "en" ? "Passport / ID & Travel Confirmations" : lang === "de" ? "Reisepass / Ausweis & Buchungsbestätigungen" : "身份证 / 护照与机酒行程单",
      checked: true,
      tip: lang === "en" ? "Save offline screenshots" : lang === "de" ? "Offline auf dem Handy speichern" : "建议提前离线保存电子凭证",
    },
    {
      id: "dc2",
      category: "booking" as const,
      label: lang === "en" ? `Pre-book popular landmark tickets in ${cityName}` : lang === "de" ? `Beliebte Tickets in ${cityName} vorab buchen` : `提前预约${cityName}热门景点与博物馆门票`,
      checked: false,
      tip: lang === "en" ? "Avoid peak-hour queues" : lang === "de" ? "Spart Wartezeit vor Ort" : "旺季与周末强烈建议提前预约",
    },
    {
      id: "dc3",
      category: "outfit" as const,
      label: lang === "en" ? "Comfortable Walking Shoes & Weather Layers" : lang === "de" ? "Bequeme Laufschuhe & Wetterkleidung" : "舒适防滑步行鞋 + 应季外套",
      checked: false,
      tip: lang === "en" ? "Expect 12,000+ steps exploring landmarks" : lang === "de" ? "Für entspannte Stadterkundungen" : "经典地标深度游步数较多，轻便舒适优先",
    },
    {
      id: "dc4",
      category: "camera" as const,
      label: lang === "en" ? "Camera / Phone + Portable Power Bank" : lang === "de" ? "Kamera / Smartphone + Powerbank" : "相机 / 手机 + 便携充电宝",
      checked: false,
      tip: lang === "en" ? "Essential for maps and landmark photography" : lang === "de" ? "Für Navigation und Fotos unterwegs" : "全天导航与景点实景拍摄必备",
    },
  ];
}

function extractDayNumberFromText(msg: string, maxDays: number): number | null {
  const numMatch = msg.match(/(?:第\s*(\d)\s*天|day\s*0?(\d)|tag\s*0?(\d))/i);
  if (numMatch) {
    const n = Number(numMatch[1] || numMatch[2] || numMatch[3]);
    if (n >= 1 && n <= maxDays) return n;
  }
  const cnMap: Record<string, number> = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7 };
  const cnMatch = msg.match(/第\s*([一二三四五六七])\s*天/);
  if (cnMatch?.[1] && cnMap[cnMatch[1]] <= maxDays) return cnMap[cnMatch[1]];
  return null;
}

function findStopByNameInTrip(
  queryText: string,
  trip: TripPlan,
  preferredDayIdx: number
): { dayIdx: number; stopIdx: number; stop: TripStop } | null {
  const cleanMsg = queryText.toLowerCase().replace(/[\s，。！？、·&()（）\-]/g, "");
  // Search preferred day first, then all days
  const dayOrder = [
    preferredDayIdx,
    ...trip.days.map((_, idx) => idx).filter((idx) => idx !== preferredDayIdx),
  ];

  for (const dIdx of dayOrder) {
    const day = trip.days[dIdx];
    if (!day) continue;
    for (let sIdx = 0; sIdx < day.stops.length; sIdx++) {
      const s = day.stops[sIdx];
      const parts = s.title
        .split(/[&·（()）\s\/]+/)
        .map((p) => p.trim().toLowerCase())
        .filter((p) => p.length >= 2);
      const fullNorm = s.title.toLowerCase().replace(/[\s，。！？、·&()（）\-]/g, "");
      if (
        (fullNorm.length >= 2 && cleanMsg.includes(fullNorm)) ||
        parts.some((part) => part.length >= 2 && cleanMsg.includes(part))
      ) {
        return { dayIdx: dIdx, stopIdx: sIdx, stop: s };
      }
    }
  }
  return null;
}

async function lookupSpecificRealPlace(
  placeName: string,
  cityName: string,
  center: { lat: number; lng: number },
  lang: Lang
): Promise<RealLandmark | null> {
  const cleanPlace = placeName.trim().replace(/^[「『"“']|[」』"”'。！？!?.]+$/g, "").trim();
  if (cleanPlace.length < 2) return null;
  const lower = cleanPlace.toLowerCase();

  // 1. Check curated city spots first for instant high-quality data
  const popularCity = findPopularCitySeed(cityName);
  if (popularCity) {
    const hit = popularCity.spots.find(
      (sp) =>
        sp.title.zh.toLowerCase().includes(lower) ||
        sp.title.en.toLowerCase().includes(lower) ||
        sp.title.de.toLowerCase().includes(lower) ||
        lower.includes(sp.title[lang].split(/[（(&]/)[0].trim().toLowerCase())
    );
    if (hit) {
      const photo = (await resolveRealLandmarkPhoto(hit.landmarkQuery, "en")) || "";
      return {
        title: hit.title[lang],
        subtitle: hit.subtitle[lang],
        description: hit.description[lang],
        category: hit.category,
        lat: hit.lat,
        lng: hit.lng,
        imageUrl: photo,
        landmarkQuery: hit.landmarkQuery,
        durationMinutes: hit.durationMinutes,
        monthlyViews: 120000,
        isNightHighlight: Boolean(hit.isNightHighlight),
        score: 150,
        photoTip: hit.photoTip[lang],
        estimatedCost: hit.cost,
      };
    }
  }

  // 2. Live Nominatim search bounded around the trip city + Wikipedia/Commons real photo
  try {
    const acceptLang = lang === "zh" ? "zh-CN,zh,en" : lang === "de" ? "de,en" : "en";
    const fullQuery = `${cleanPlace}, ${cityName}`;
    const viewbox = `${(center.lng - 0.5).toFixed(4)},${(center.lat + 0.5).toFixed(4)},${(
      center.lng + 0.5
    ).toFixed(4)},${(center.lat - 0.5).toFixed(4)}`;
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        fullQuery
      )}&format=jsonv2&limit=3&accept-language=${acceptLang}&viewbox=${viewbox}`,
      {
        headers: {
          "User-Agent": "RoamanceTravelApp/1.0 (https://roamance.travel; contact@roamance.travel)",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(6500),
      }
    );
    if (res.ok) {
      const hits = (await res.json()) as Array<{
        name?: string;
        display_name: string;
        lat: string;
        lon: string;
        class?: string;
        type?: string;
      }>;
      const valid = hits.find((h) => {
        const lat = Number(h.lat);
        const lng = Number(h.lon);
        return Number.isFinite(lat) && Number.isFinite(lng) && haversineKm(center.lat, center.lng, lat, lng) <= 65;
      });
      if (valid) {
        const lat = Number(valid.lat);
        const lng = Number(valid.lon);
        const displayName = (valid.name || cleanPlace).split(/[;；/]/)[0].trim();
        const combined = `${valid.class || ""} ${valid.type || ""} ${displayName} ${cleanPlace}`.toLowerCase();
        const category: StopCategory = /(restaurant|food|cafe|market|火锅|餐厅|美食|小吃|拉面|寿司|咖啡|老字号|市场)/.test(
          combined
        )
          ? "food"
          : /(museum|gallery|博物|美术馆|艺术馆|纪念馆)/.test(combined)
          ? "museum"
          : /(park|garden|lake|mountain|beach|公园|湖|山|海滩|植物园)/.test(combined)
          ? "nature"
          : "sight";
        const photo = (await resolveRealLandmarkPhoto(displayName, lang)) || "";
        return {
          title: displayName,
          subtitle: `${cityName} · ${valid.display_name.split(",").slice(0, 2).join(", ").trim()}`,
          description:
            lang === "en"
              ? `Added per your request: ${displayName} in ${cityName}.`
              : lang === "de"
              ? `Auf deinen Wunsch ergänzt: ${displayName} in ${cityName}.`
              : `按你的指令精准加入的${cityName}真实地点：${displayName}。`,
          category,
          lat: Number(lat.toFixed(5)),
          lng: Number(lng.toFixed(5)),
          imageUrl: photo,
          landmarkQuery: displayName,
          durationMinutes: category === "museum" ? 105 : category === "food" ? 75 : 90,
          monthlyViews: 50000,
          isNightHighlight: /(夜景|日落|塔|桥|广场|夜市|night|sunset|tower)/i.test(displayName),
          score: 120,
          estimatedCost: estimateCostForCategory(category),
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function buildTripStopFromLandmark(
  lm: RealLandmark,
  cityName: string,
  lang: Lang,
  vibeTags: string[],
  time = "15:00"
): TripStop {
  return {
    id: `chat-real-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time,
    duration: formatDurationLabel(lm.durationMinutes, lang),
    title: lm.title,
    subtitle: lm.subtitle,
    category: lm.category,
    neighborhood: cityName,
    description: lm.description,
    photoTip: lm.photoTip || buildPhotoTipForCategory(lm.category, lang),
    tags: vibeTags.slice(0, 3),
    estimatedCost: lm.estimatedCost ?? estimateCostForCategory(lm.category),
    lat: lm.lat,
    lng: lm.lng,
    address: `${cityName} · ${lm.title}`,
    imageUrl: lm.imageUrl,
    landmarkQuery: lm.landmarkQuery,
  };
}

function shiftDayStartTime(stops: TripStop[], startMinutes: number): TripStop[] {
  if (stops.length === 0) return [];
  let clock = startMinutes;
  let lunchDone = startMinutes >= 12 * 60;
  return stops.map((s, i) => {
    if (i > 0) {
      const km = haversineKm(stops[i - 1].lat, stops[i - 1].lng, s.lat, s.lng);
      clock += km <= 1 ? 15 : km <= 4 ? 20 : 30;
    }
    if (!lunchDone && clock >= 12 * 60) {
      if (s.category !== "food") {
        clock = Math.max(clock + 50, 13 * 60 + 15);
      }
      lunchDone = true;
    }
    const clamped = Math.min(21 * 60 + 30, Math.round(clock / 5) * 5);
    const formatted = minutesToHHMM(clamped);
    const numMatch = s.duration.match(/(\d+(?:[.,]\d+)?)/);
    const val = numMatch ? Number(numMatch[1].replace(",", ".")) : 1.5;
    const durMin = /分|min|m$/i.test(s.duration) && !/小时|std|h/i.test(s.duration) ? val : Math.round(val * 60);
    clock = clamped + Math.max(45, Math.min(180, durMin));
    return { ...s, time: formatted };
  });
}

export async function refineFallbackTrip(req: ChatRefineRequest): Promise<ChatRefineResponse> {
  const trip = cloneTrip(req.trip);
  const lang: Lang = req.lang || trip.lang || "zh";
  const msg = req.message.trim();
  const mentionedDayNum = extractDayNumberFromText(msg, trip.days.length);
  const dayIdx = mentionedDayNum
    ? mentionedDayNum - 1
    : Math.max(0, Math.min(trip.days.length - 1, (req.activeDay || 1) - 1));
  const targetDay = trip.days[dayIdx];
  const dayCityName = targetDay.cityName || trip.destination.split(" × ")[0];
  const dayCenter = targetDay.cityCenter || trip.center;
  const changes: string[] = [];

  // 1. Custom budget override via chat
  const explicitBudgetMatch = msg.match(/(\d{3,6})/);
  if (/预算|budget|便宜|省钱|压缩|降低|贵|euro|元|¥|€/i.test(msg)) {
    const oldTotal = trip.totalBudget;
    const requestedAmount = explicitBudgetMatch?.[1]
      ? Math.max(500, Number(explicitBudgetMatch[1]))
      : Math.round(oldTotal * 0.8);

    trip.targetBudget = requestedAmount;
    trip.budgetBreakdown = scaleBudgetItems(trip.budgetBreakdown, requestedAmount);
    trip.totalBudget = recalculateTotalBudget(trip.budgetBreakdown);

    changes.push(
      lang === "en"
        ? `Total budget updated from ¥${oldTotal.toLocaleString()} to ¥${trip.totalBudget.toLocaleString()}`
        : lang === "de"
        ? `Gesamtbudget von ¥${oldTotal.toLocaleString()} auf ¥${trip.totalBudget.toLocaleString()} angepasst`
        : `总预算已从 ¥${oldTotal.toLocaleString()} 调整为 ¥${trip.totalBudget.toLocaleString()}`
    );
    const reply =
      lang === "en"
        ? `Done! Updated your custom budget target to ¥${trip.totalBudget.toLocaleString()} and proportionally rebalanced all categories.`
        : lang === "de"
        ? `Erledigt! Dein Gesamtbudget wurde auf ¥${trip.totalBudget.toLocaleString()} gesetzt und fair neu verteilt.`
        : `已按你的要求将总预算精准调整为 ¥${trip.totalBudget.toLocaleString()} ✨ 全部经典景点均完整保留，各项预算明细已按比例同步重算！`;
    return { reply, changesSummary: changes, updatedTrip: trip, source: "curated" };
  }

  // 2. Cross-day move: "把埃菲尔铁塔移到第2天" / "move Louvre to day 2"
  const moveMatch = msg.match(/(?:移到|挪到|改到|调到|换到|move\s+.+?\s+to)\s*(?:第\s*([1-7一二三四五六七])\s*天|day\s*0?([1-7])|tag\s*0?([1-7]))/i);
  if (moveMatch) {
    const cnMap: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7 };
    const rawDestDay = moveMatch[1] || moveMatch[2] || moveMatch[3];
    const destDayNum = cnMap[rawDestDay] || Number(rawDestDay);
    const found = findStopByNameInTrip(msg, trip, dayIdx);
    if (found && destDayNum >= 1 && destDayNum <= trip.days.length && found.dayIdx !== destDayNum - 1) {
      const [moved] = trip.days[found.dayIdx].stops.splice(found.stopIdx, 1);
      trip.days[found.dayIdx].stops = retimeStopsForDay(trip.days[found.dayIdx].stops);
      trip.days[destDayNum - 1].stops.push(moved);
      trip.days[destDayNum - 1].stops = retimeStopsForDay(trip.days[destDayNum - 1].stops);
      changes.push(
        lang === "zh"
          ? `已将「${moved.title}」从第 ${found.dayIdx + 1} 天移至第 ${destDayNum} 天并重算两天时间线`
          : `Moved "${moved.title}" from Day ${found.dayIdx + 1} to Day ${destDayNum}`
      );
      return {
        reply:
          lang === "zh"
            ? `没问题！已经把「${moved.title}」从第 ${found.dayIdx + 1} 天挪到第 ${destDayNum} 天，两天的游览时间与地图路线都已自动重算 ✨`
            : `Done! Moved "${moved.title}" to Day ${destDayNum} and retimed both days.`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
  }

  // 3. Targeted Replace: "把 A 换成 B" / "将 A 替换为 B" / "replace A with B"
  const replacePairMatch =
    msg.match(/(?:把|将)\s*(.+?)\s*(?:换成|替换为|改为|换作)\s*(.+)/) ||
    msg.match(/replace\s+(.+?)\s+with\s+(.+)/i);
  if (replacePairMatch) {
    const oldTargetText = replacePairMatch[1].trim();
    const newTargetText = replacePairMatch[2].trim();
    const foundOld =
      findStopByNameInTrip(oldTargetText, trip, dayIdx) ||
      (targetDay.stops.length > 0
        ? {
            dayIdx,
            stopIdx: /晚|夜|dinner|evening/i.test(oldTargetText) ? targetDay.stops.length - 1 : 0,
            stop:
              targetDay.stops[
                /晚|夜|dinner|evening/i.test(oldTargetText) ? targetDay.stops.length - 1 : 0
              ],
          }
        : null);

    if (foundOld) {
      const lookedUp = await lookupSpecificRealPlace(newTargetText, dayCityName, dayCenter, lang);
      if (lookedUp) {
        const replacement = buildTripStopFromLandmark(
          lookedUp,
          dayCityName,
          lang,
          trip.vibeTags,
          foundOld.stop.time
        );
        trip.days[foundOld.dayIdx].stops[foundOld.stopIdx] = replacement;
        trip.days[foundOld.dayIdx].stops = retimeStopsForDay(trip.days[foundOld.dayIdx].stops);
        changes.push(
          lang === "zh"
            ? `第 ${foundOld.dayIdx + 1} 天：「${foundOld.stop.title}」→ 替换为「${replacement.title}」`
            : `Day ${foundOld.dayIdx + 1}: replaced "${foundOld.stop.title}" with "${replacement.title}"`
        );
        return {
          reply:
            lang === "zh"
              ? `已精准将第 ${foundOld.dayIdx + 1} 天的「${foundOld.stop.title}」替换为真实地点「${replacement.title}」✨ 实景图、地图坐标和当日时间线均已同步更新！`
              : `Replaced "${foundOld.stop.title}" on Day ${foundOld.dayIdx + 1} with "${replacement.title}" and synced the map!`,
          changesSummary: changes,
          updatedTrip: trip,
          source: "curated",
        };
      }
    }
  }

  // 4. Delete a whole day: "删掉第3天" / "减少一天"
  if (/(?:删掉|删除|去掉|减少)\s*(?:第\s*[1-7一二三四五六七]\s*天|一天|1天)|remove\s+day|delete\s+day/i.test(msg)) {
    if (trip.days.length > 1) {
      const removeIdx = mentionedDayNum ? mentionedDayNum - 1 : trip.days.length - 1;
      const [removedDay] = trip.days.splice(removeIdx, 1);
      trip.days = trip.days.map((d, i) => ({
        ...d,
        day: i + 1,
        dateLabel: formatDayDateLabel(i + 1, d.cityName || trip.destination, lang),
      }));
      trip.daysCount = trip.days.length;
      changes.push(
        lang === "zh"
          ? `已删减第 ${removedDay.day} 天，当前行程调整为 ${trip.days.length} 天`
          : `Removed Day ${removedDay.day}; trip is now ${trip.days.length} days`
      );
      return {
        reply:
          lang === "zh"
            ? `已帮你删掉第 ${removedDay.day} 天，行程已精简为 ${trip.days.length} 天并自动顺延天数编号 ✨`
            : `Removed Day ${removedDay.day} — your trip is now ${trip.days.length} days.`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
  }

  // 5. Targeted Delete of a specific stop: "删掉凯旋门" / "不想去卢浮宫" / "remove Louvre"
  if (/删|去掉|取消|不想去|跳过|remove|delete|skip|entfern/i.test(msg)) {
    const foundStop = findStopByNameInTrip(msg, trip, dayIdx);
    if (foundStop) {
      const [removed] = trip.days[foundStop.dayIdx].stops.splice(foundStop.stopIdx, 1);
      trip.days[foundStop.dayIdx].stops = retimeStopsForDay(trip.days[foundStop.dayIdx].stops);
      changes.push(
        lang === "zh"
          ? `已从第 ${foundStop.dayIdx + 1} 天移除「${removed.title}」并重算时间`
          : `Removed "${removed.title}" from Day ${foundStop.dayIdx + 1}`
      );
      return {
        reply:
          lang === "zh"
            ? `已精准帮你从第 ${foundStop.dayIdx + 1} 天移除「${removed.title}」，剩余景点的游览时间与交通衔接已重新排顺 ✨`
            : `Removed "${removed.title}" from Day ${foundStop.dayIdx + 1} and recalculated timing.`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
  }

  // 6. Change start time: "改成10点出发" / "10:30出门" / "睡懒觉"
  const startTimeMatch = msg.match(/(?:(\d{1,2})\s*[:：]\s*(\d{2})|(\d{1,2})\s*点(?:半)?)/);
  if (/(出发|出门|开始|起|睡懒觉|start|morning|later)/i.test(msg) && (startTimeMatch || /睡懒觉|晚点起|later/i.test(msg))) {
    let startMin = 10 * 60 + 30;
    if (startTimeMatch) {
      const h = Number(startTimeMatch[1] || startTimeMatch[3]);
      const m = startTimeMatch[2] ? Number(startTimeMatch[2]) : /点半/.test(msg) ? 30 : 0;
      if (h >= 6 && h <= 16) startMin = h * 60 + m;
    }
    targetDay.stops = shiftDayStartTime(targetDay.stops, startMin);
    const label = minutesToHHMM(startMin);
    changes.push(
      lang === "zh"
        ? `第 ${targetDay.day} 天出发时间调整至 ${label}，全天时间线已顺延重排`
        : `Shifted Day ${targetDay.day} start to ${label}`
    );
    return {
      reply:
        lang === "zh"
          ? `已将第 ${targetDay.day} 天首站出发时间调整为 ${label}，当天所有后续景点的游览时间都已顺延重算 ✨`
          : `Updated Day ${targetDay.day} to start at ${label} and retimed the rest of the day.`,
      changesSummary: changes,
      updatedTrip: trip,
      source: "curated",
    };
  }

  // 7. Smart route optimization via chat: "顺路" / "不走回头路" / "optimize route"
  if (/顺路|回头路|重排|优化路线|optimize|reorder/i.test(msg)) {
    const opt = optimizeDayRoute(targetDay.stops, trip.hotel);
    if (opt.changed) {
      targetDay.stops = opt.optimizedStops;
      changes.push(
        lang === "zh"
          ? `第 ${targetDay.day} 天已按地理顺路重排，节省约 ${opt.savedKm} km（约 ${opt.savedMinutes} 分钟）`
          : `Optimized Day ${targetDay.day} route — saved ~${opt.savedKm} km`
      );
      return {
        reply:
          lang === "zh"
            ? `已为你重新按顺路优化了第 ${targetDay.day} 天动线，减少了约 ${opt.savedKm} km 折返路程（节省约 ${opt.savedMinutes} 分钟通勤）🧭`
            : `Optimized Day ${targetDay.day} route, saving ~${opt.savedKm} km of backtracking!`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
    return {
      reply:
        lang === "zh"
          ? `刚刚核对过第 ${targetDay.day} 天的坐标动线，当前顺序已经非常顺路、几乎没有折返了 ✨`
          : `Checked Day ${targetDay.day}'s coordinates — your current order is already optimal!`,
      changesSummary: [],
      updatedTrip: trip,
      source: "curated",
    };
  }

  // 8. Slow down pace (general)
  if (/慢|放慢|太赶|太累|轻松|精简|slow|relax|entspann/i.test(msg)) {
    if (targetDay.stops.length > 2) {
      const removed = targetDay.stops.splice(Math.floor(targetDay.stops.length / 2), 1)[0];
      targetDay.stops = retimeStopsForDay(targetDay.stops);
      changes.push(
        lang === "zh"
          ? `精简了第 ${targetDay.day} 天的「${removed.title}」并重算节奏`
          : `Removed "${removed.title}" from Day ${targetDay.day}`
      );
      return {
        reply:
          lang === "zh"
            ? `已帮你放慢第 ${targetDay.day} 天的节奏 🌿 去掉了「${removed.title}」，让剩下的经典景点游览更加从容。`
            : `Slowed down Day ${targetDay.day}: removed "${removed.title}" for a more relaxed pace.`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
    targetDay.stops = shiftDayStartTime(targetDay.stops, 10 * 60);
    changes.push(lang === "zh" ? `第 ${targetDay.day} 天出发时间延后至 10:00` : `Start → 10:00`);
    return {
      reply:
        lang === "zh"
          ? `第 ${targetDay.day} 天本身只有 ${targetDay.stops.length} 站非常轻松，已将出发时间延后至 10:00。`
          : `Day ${targetDay.day} is already light — shifted your start time to 10:00.`,
      changesSummary: changes,
      updatedTrip: trip,
      source: "curated",
    };
  }

  // 9. Discover unvisited classics for Rainy Swap / Add Day / Add Stop
  const popularCity = findPopularCitySeed(dayCityName);
  const existingTitles = new Set(
    trip.days.flatMap((d) => d.stops.map((s) => s.title.toLowerCase()))
  );

  const popularUnvisited: RealLandmark[] = [];
  if (popularCity) {
    const unusedSpots = popularCity.spots.filter((sp) => {
      const t = sp.title[lang].toLowerCase();
      return !Array.from(existingTitles).some((et) => et.includes(t) || t.includes(et));
    });
    if (unusedSpots.length > 0) {
      const photos = await Promise.all(
        unusedSpots.slice(0, 6).map((sp) => resolveRealLandmarkPhoto(sp.landmarkQuery, "en"))
      );
      unusedSpots.slice(0, 6).forEach((sp, i) => {
        popularUnvisited.push({
          title: sp.title[lang],
          subtitle: sp.subtitle[lang],
          description: sp.description[lang],
          category: sp.category,
          lat: sp.lat,
          lng: sp.lng,
          imageUrl: photos[i] || "",
          landmarkQuery: sp.landmarkQuery,
          durationMinutes: sp.durationMinutes,
          monthlyViews: 100000 - i * 2000,
          isNightHighlight: Boolean(sp.isNightHighlight),
          score: 150 - i,
          photoTip: sp.photoTip[lang],
          estimatedCost: sp.cost,
        });
      });
    }
  }

  const getUnvisitedPool = async () => {
    const realProfile =
      popularUnvisited.length >= 4 ? null : await discoverRealCityProfile(dayCityName, lang);
    const wikiUnvisited = (realProfile?.landmarks || []).filter(
      (lm) =>
        !Array.from(existingTitles).some(
          (et) => et.includes(lm.title.toLowerCase()) || lm.title.toLowerCase().includes(et)
        ) &&
        !popularUnvisited.some(
          (p) =>
            p.title.toLowerCase().includes(lm.title.toLowerCase()) ||
            lm.title.toLowerCase().includes(p.title.toLowerCase())
        )
    );
    return [...popularUnvisited, ...wikiUnvisited];
  };

  // 9a. Rainy / Indoor swap via chat
  if (/下雨|雨天|室内|避雨|rain|indoor|regen/i.test(msg)) {
    const pool = (await getUnvisitedPool()).filter((l) => isCategoryIndoorFriendly(l.category, l.title));
    let swapped = 0;
    const used = new Set<string>();
    targetDay.stops = targetDay.stops.map((st) => {
      if (!isStopOutdoorExposed(st)) return st;
      const pick = pool.find((p) => !used.has(p.title));
      if (!pick) return st;
      used.add(pick.title);
      swapped++;
      changes.push(
        lang === "zh"
          ? `雨天避雨：「${st.title}」→ 室内「${pick.title}」`
          : `Rainy swap: "${st.title}" → "${pick.title}"`
      );
      return buildTripStopFromLandmark(pick, dayCityName, lang, trip.vibeTags, st.time);
    });
    if (swapped > 0) {
      targetDay.stops = retimeStopsForDay(targetDay.stops);
      return {
        reply:
          lang === "zh"
            ? `已为你开启第 ${targetDay.day} 天雨天方案 🌧️ 将 ${swapped} 处户外景点替换为室内经典，地图与时间已同步更新！`
            : `Swapped ${swapped} outdoor stops on Day ${targetDay.day} to indoor classics!`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
  }

  // 9b. Add Extra Day
  if (/加一天|多玩一天|多加一天|extra day|add.*day|weiteren tag/i.test(msg)) {
    const unvisitedReal = await getUnvisitedPool();
    const newDayNum = trip.days.length + 1;
    const picked = unvisitedReal.slice(0, 4);
    if (picked.length > 0) {
      const stops = scheduleDayLandmarks(picked, newDayNum, dayCityName, lang, trip.vibeTags);
      trip.days.push({
        day: newDayNum,
        dateLabel: formatDayDateLabel(newDayNum, dayCityName, lang),
        theme: stops.map((s) => s.title).slice(0, 3).join(" × "),
        vibeQuote:
          lang === "zh"
            ? `多留一天，打卡更多${dayCityName}真实经典地标。`
            : `An extra day of real must-see sights across ${dayCityName}.`,
        stops,
      });
      trip.daysCount = trip.days.length;
      changes.push(
        lang === "zh"
          ? `新增第 ${newDayNum} 天：${stops.map((s) => s.title).join("、")}`
          : `Added Day 0${newDayNum}: ${stops.map((s) => s.title).join(", ")}`
      );
      return {
        reply:
          lang === "zh"
            ? `已为你新增第 ${newDayNum} 天，包含真实景点：${stops.map((s) => s.title).join("、")}，实景图与地图坐标均已同步上线！`
            : `Added Day 0${newDayNum} with real local sights (${stops.map((s) => s.title).join(", ")})!`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
  }

  // 9c. Add a specific named place OR a category stop ("加入奥赛美术馆" / "增加一个博物馆" / "晚餐换成当地老字号")
  const explicitAddMatch =
    msg.match(/(?:加入|加上|添加|插入|增加|想去|安排|add|include)\s*(?:一个|一家|一处)?\s*([^\s，。！？,!?]{2,20})/i);
  const wantsAddIntent =
    Boolean(explicitAddMatch) ||
    /(博物馆|美术馆|美食|餐厅|老字号|火锅|市场|夜市|公园|地标|museum|food|restaurant|dinner|landmark)/i.test(msg);

  // Avoid mistaking pure questions ("巴黎地铁怎么买票？") for an "add stop" request!
  const isPureQuestion =
    /[?？]$|怎么|如何|多少钱|需要提前|穿什么|建议|天气|交通|攻略|推荐吗|好玩吗|how to|what should|where can|tips/i.test(
      msg
    ) && !/加|添|换|删|移|改|调|预算/i.test(msg);

  if (wantsAddIntent && !isPureQuestion) {
    const requestedName = explicitAddMatch?.[1] || "";
    const isGenericCategoryWord = /^(博物馆|美术馆|美食|餐厅|老字号|地道美食|必去|景点|地标|历史文化地标|经典景点|公园|市场|museum|landmark|restaurant|food)$/i.test(
      requestedName
    );

    if (requestedName && !isGenericCategoryWord) {
      const specific = await lookupSpecificRealPlace(requestedName, dayCityName, dayCenter, lang);
      if (specific) {
        const newStop = buildTripStopFromLandmark(specific, dayCityName, lang, trip.vibeTags);
        targetDay.stops.push(newStop);
        targetDay.stops = retimeStopsForDay(targetDay.stops);
        changes.push(
          lang === "zh"
            ? `第 ${targetDay.day} 天精准加入真实地点「${newStop.title}」并重算时间线`
            : `Added "${newStop.title}" to Day ${targetDay.day}`
        );
        return {
          reply:
            lang === "zh"
              ? `已精准搜索并把「${newStop.title}」加入第 ${targetDay.day} 天 ✨ 真实坐标、实景图与路线衔接已同步到右侧地图！`
              : `Found and added "${newStop.title}" to Day ${targetDay.day} with verified coordinates!`,
          changesSummary: changes,
          updatedTrip: trip,
          source: "curated",
        };
      }
    }

    const unvisitedReal = await getUnvisitedPool();
    const candidate =
      (/博物馆|美术馆|museum/i.test(msg)
        ? unvisitedReal.find((l) => l.category === "museum")
        : /美食|餐厅|老字号|市场|夜市|晚餐|午餐|food|market|restaurant|dinner/i.test(msg)
        ? unvisitedReal.find((l) => l.category === "food")
        : /自然|公园|湖|海|nature|park/i.test(msg)
        ? unvisitedReal.find((l) => l.category === "nature")
        : unvisitedReal[0]) || unvisitedReal[0];

    if (candidate) {
      const newStop = buildTripStopFromLandmark(candidate, dayCityName, lang, trip.vibeTags);
      targetDay.stops.push(newStop);
      targetDay.stops = retimeStopsForDay(targetDay.stops);
      changes.push(
        lang === "zh"
          ? `第 ${targetDay.day} 天新增真实景点「${newStop.title}」`
          : `Added "${newStop.title}" to Day ${targetDay.day}`
      );
      return {
        reply:
          lang === "zh"
            ? `已经为你把${dayCityName}的真实景点「${newStop.title}」加入第 ${targetDay.day} 天，实景照片、地图坐标与全天时间线均已同步更新！`
            : `Added "${newStop.title}" to Day ${targetDay.day} with authentic photo and map pin!`,
        changesSummary: changes,
        updatedTrip: trip,
        source: "curated",
      };
    }
  }

  // 10. Honest, context-aware conversational guidance (NEVER randomly appends an unrelated stop!)
  const dayStopsList = targetDay.stops.map((s) => `${s.time} ${s.title}`).join(" → ");
  const reply =
    lang === "en"
      ? `You're currently using Roamance's built-in smart rule mode (no LLM API key connected yet).\n\nDay 0${targetDay.day} currently has: ${dayStopsList}.\n\nI can immediately execute commands like:\n• "Remove [landmark name]"\n• "Replace [A] with [B]"\n• "Move [landmark] to Day 2"\n• "Add [specific museum/restaurant]"\n• "Start at 10:30" / "Optimize route" / "Set budget to 6000"\n\nFor open-ended Q&A (transit passes, hidden gems, local etiquette), click "Connect Real AI" above to plug in DeepSeek, Gemini, or OpenAI!`
      : lang === "de"
      ? `Du nutzt aktuell den lokalen Regel-Assistenten (noch kein KI-API-Schlüssel verbunden).\n\nTag 0${targetDay.day}: ${dayStopsList}.\n\nDirekte Befehle funktionieren sofort (z. B. „[Ort] entfernen“, „[A] durch [B] ersetzen“, „Route optimieren“, „Budget auf 6000“). Für freie Beratung klicke oben auf „Echte KI verbinden“.`
      : `当前处于**内置智能副驾模式**（尚未填入外部大模型 API Key，所以暂不支持开放式闲聊，但已经可以直接精准执行行程改动）。\n\n第 ${targetDay.day} 天当前安排：${dayStopsList}\n\n你可以直接这样指挥我：\n• 「删掉 XX景点」或「把 XX 移到第 2 天」\n• 「把 XX 换成 YY（任意真实地名或餐厅）」\n• 「第 2 天加入 XX博物馆 / 当地美食」\n• 「第 1 天改成 10 点出发」/「按顺路重排」/「下雨了换室内」/「预算调到 6000」\n\n如果想进行自由深度问答（交通卡攻略、小众避坑、个性化定制），点右上角 **「AI 引擎」** 填入 DeepSeek / Gemini / 通义千问 / OpenAI 密钥即可立刻解锁完整真 AI ✨`;

  return { reply, changesSummary: [], updatedTrip: trip, source: "curated" };
}

function getApiConfig(customApi?: { apiKey?: string; baseUrl?: string; model?: string }) {
  const apiKey = customApi?.apiKey?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
  const rawBaseUrl = (
    customApi?.baseUrl?.trim() ||
    process.env.OPENAI_BASE_URL?.trim() ||
    "https://api.openai.com/v1"
  ).replace(/\/+$/, "");
  const chatUrl = /\/chat\/completions$/i.test(rawBaseUrl)
    ? rawBaseUrl
    : `${rawBaseUrl}/chat/completions`;
  const model =
    customApi?.model?.trim() ||
    process.env.OPENAI_MODEL?.trim() ||
    "gpt-4o-mini";
  return { apiKey, baseUrl: rawBaseUrl, chatUrl, model };
}

function extractJsonObject(raw: string): unknown {
  const cleaned = raw.trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match?.[1]) return JSON.parse(match[1].trim());
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Failed to parse JSON from model response");
  }
}

function buildIntercityTransfer(
  fromTrip: TripPlan,
  toTrip: TripPlan,
  lang: Lang
): IntercityTransfer {
  const km = Math.max(
    15,
    Math.round(haversineKm(fromTrip.center.lat, fromTrip.center.lng, toTrip.center.lat, toTrip.center.lng) * 1.15)
  );
  let mode: IntercityTransfer["mode"] = "rail";
  let hours = 2;
  if (km > 950) {
    mode = "flight";
    hours = Math.max(1.5, Number((km / 720 + 0.6).toFixed(1)));
  } else if (km <= 140) {
    mode = "rail";
    hours = Math.max(0.5, Number((km / 100).toFixed(1)));
  } else {
    mode = "rail";
    hours = Math.max(1, Number((km / 160).toFixed(1)));
  }

  const durationLabel =
    lang === "zh"
      ? `${mode === "flight" ? "直飞航班" : "城际高铁/列车"}约 ${hours} 小时`
      : lang === "de"
      ? `${mode === "flight" ? "Direktflug" : "Schnellzug"} ca. ${hours} Std.`
      : `${mode === "flight" ? "Direct Flight" : "High-Speed Rail"} ~${hours}h`;

  const tip =
    lang === "zh"
      ? mode === "flight"
        ? `建议选择早班机或前一晚航班抵达${toTrip.destination}，行李寄放酒店后轻装打卡首站。`
        : `建议搭乘上午 08:00–09:00 班次从${fromTrip.destination}直达${toTrip.destination}，无缝衔接当日经典路线。`
      : lang === "de"
      ? mode === "flight"
        ? `Morgens nach ${toTrip.destination} fliegen, Gepäck im Hotel abgeben und entspannt starten.`
        : `Nimm einen Morgenzug von ${fromTrip.destination} nach ${toTrip.destination} für nahtlose Tagesplanung.`
      : mode === "flight"
      ? `Take a morning flight into ${toTrip.destination}, drop luggage at your hotel, and start sightseeing fresh.`
      : `Catch a morning express train from ${fromTrip.destination} to ${toTrip.destination} for a seamless arrival.`;

  return {
    fromCity: fromTrip.destination,
    toCity: toTrip.destination,
    mode,
    durationLabel,
    distanceKm: km,
    tip,
  };
}

export async function generateMultiCityTrip(req: GenerateTripRequest): Promise<TripPlan> {
  const lang: Lang = req.lang || "zh";
  const validLegs = (req.multiCities || [])
    .map((l) => ({
      destination: l.destination.trim(),
      days: Math.min(4, Math.max(1, Number(l.days) || 2)),
    }))
    .filter((l) => l.destination.length > 0)
    .slice(0, 3);

  if (validLegs.length < 2) {
    return generateSmartFallbackTrip({
      ...req,
      destination: validLegs[0]?.destination || req.destination,
      days: validLegs[0]?.days || req.days,
    });
  }

  const totalDays = validLegs.reduce((sum, l) => sum + l.days, 0);
  const customBudget = extractBudgetFromPrompt(req.prompt, req.customBudget);

  const legTrips = await Promise.all(
    validLegs.map((leg) =>
      generateSmartFallbackTrip({
        prompt: leg.destination,
        destination: leg.destination,
        days: leg.days,
        customBudget: customBudget
          ? Math.max(1000, Math.round((customBudget * leg.days) / totalDays))
          : undefined,
        travelers: req.travelers,
        vibes: req.vibes,
        lang,
      })
    )
  );

  const combinedDays: TripDay[] = [];
  let runningDay = 1;
  legTrips.forEach((legTrip, legIdx) => {
    const prevLeg = legIdx > 0 ? legTrips[legIdx - 1] : null;
    legTrip.days.forEach((d, dIdx) => {
      const transfer = prevLeg && dIdx === 0 ? buildIntercityTransfer(prevLeg, legTrip, lang) : undefined;
      combinedDays.push({
        ...d,
        day: runningDay,
        cityName: legTrip.destination,
        cityCenter: { lat: legTrip.center.lat, lng: legTrip.center.lng },
        intercityTransfer: transfer,
        dateLabel:
          lang === "zh"
            ? `第 ${runningDay} 天 · ${legTrip.destination}`
            : lang === "de"
            ? `TAG 0${runningDay} · ${legTrip.destination}`
            : `DAY 0${runningDay} · ${legTrip.destination}`,
      });
      runningDay++;
    });
  });

  const cityChain = legTrips.map((lt) => lt.destination).join(" × ");
  const countries = Array.from(new Set(legTrips.map((lt) => lt.country).filter(Boolean))).join(" / ");
  const defaultSum = legTrips.reduce((s, lt) => s + lt.totalBudget, 0);
  const finalTarget = customBudget ?? defaultSum;

  const baseBudget: BudgetItem[] = [
    {
      id: "mc-transport",
      category: "transport",
      label:
        lang === "zh"
          ? "城际高铁/机票 + 市内轨交"
          : lang === "de"
          ? "Intercity-Zug / Flüge & ÖPNV"
          : "Intercity Rail/Flights & Transit",
      amount: Math.round(finalTarget * 0.34),
      note: cityChain,
    },
    {
      id: "mc-stay",
      category: "stay",
      label:
        lang === "zh"
          ? `多城核心地段酒店（${Math.max(1, combinedDays.length - 1)}晚）`
          : lang === "de"
          ? `Zentrale Hotels (${Math.max(1, combinedDays.length - 1)} Nächte)`
          : `Central Hotels (${Math.max(1, combinedDays.length - 1)} Nights)`,
      amount: Math.round(finalTarget * 0.3),
      note: cityChain,
    },
    {
      id: "mc-food",
      category: "food",
      label: lang === "zh" ? "各地招牌美食与老字号" : lang === "de" ? "Regionale Küche" : "Regional Signature Dining",
      amount: Math.round(finalTarget * 0.18),
      note: cityChain,
    },
    {
      id: "mc-activity",
      category: "activity",
      label: lang === "zh" ? "多城经典地标与博物馆门票" : lang === "de" ? "Tickets & Museen" : "Landmark & Museum Tickets",
      amount: Math.round(finalTarget * 0.11),
      note: cityChain,
    },
    {
      id: "mc-shopping",
      category: "shopping",
      label: lang === "zh" ? "伴手礼与机动备用" : lang === "de" ? "Souvenirs & Reserve" : "Souvenirs & Buffer",
      amount: Math.round(finalTarget * 0.07),
      note: cityChain,
    },
  ];
  const scaledBudget = scaleBudgetItems(baseBudget, finalTarget);

  return {
    id: `trip-multi-${Date.now()}`,
    lang,
    title:
      lang === "zh"
        ? `${cityChain} · ${combinedDays.length}日多城联游全览`
        : lang === "de"
        ? `${cityChain} · ${combinedDays.length} Tage Kombi-Route`
        : `${cityChain} · ${combinedDays.length}-Day Multi-City Journey`,
    englishTitle: `${legTrips.map((l) => l.destination).join(" → ")}`.toUpperCase(),
    destination: cityChain,
    country: countries || legTrips[0].country,
    coverImage: legTrips.find((l) => l.coverImage)?.coverImage || "",
    summary:
      lang === "zh"
        ? `为你串联 ${cityChain} 共 ${combinedDays.length} 天经典多城联游路线：自动衔接城际交通换乘、每日实时天气与黄金日落光影，并按 ¥${finalTarget.toLocaleString()} 自定义预算拆解。`
        : lang === "de"
        ? `Deine ${combinedDays.length}-tägige Kombi-Reise durch ${cityChain} mit automatischen Intercity-Verbindungen, Wetter-Check und deinem Wunschbudget von ¥${finalTarget.toLocaleString()}.`
        : `A seamless ${combinedDays.length}-day multi-city Roamance route connecting ${cityChain} with automatic intercity transfers, daily weather & golden hour, and your ¥${finalTarget.toLocaleString()} custom budget.`,
    vibeTags: Array.from(new Set(legTrips.flatMap((l) => l.vibeTags))).slice(0, 4),
    daysCount: combinedDays.length,
    travelers: legTrips[0].travelers,
    targetBudget: finalTarget,
    totalBudget: recalculateTotalBudget(scaledBudget),
    currency: "CNY",
    bestSeason: legTrips[0].bestSeason,
    createdAt: new Date().toISOString(),
    source: "curated",
    center: legTrips[0].center,
    days: combinedDays,
    budgetBreakdown: scaledBudget,
    checklist: buildDefaultChecklist(cityChain, lang),
  };
}

export async function generateTripWithAI(req: GenerateTripRequest): Promise<TripPlan> {
  if (Array.isArray(req.multiCities) && req.multiCities.filter((m) => m.destination.trim()).length >= 2) {
    return generateMultiCityTrip(req);
  }
  const lang: Lang = req.lang || "zh";
  const { apiKey, chatUrl, model } = getApiConfig(req.customApi);

  if (!apiKey) {
    return generateSmartFallbackTrip(req);
  }

  const destination = extractDestinationFromPrompt(req.prompt, req.destination, lang);
  const daysCount = extractDaysFromPrompt(req.prompt, req.days);
  const targetBudget = extractBudgetFromPrompt(req.prompt, req.customBudget) ?? Math.round(2000 * daysCount);
  const travelers =
    req.travelers ||
    (lang === "en" ? "Couple / Duo" : lang === "de" ? "Paar / Duo" : "情侣 / 闺蜜");

  const langInstruction =
    lang === "en"
      ? "Write EVERY single text field (title, subtitle, dateLabel, theme, vibeQuote, description, photoTip, tags, budgetBreakdown, checklist) STRICTLY in natural English. Zero mixed languages."
      : lang === "de"
      ? "Schreibe JEDES Textfeld (Titel, Untertitel, dateLabel, Thema, Beschreibung, Fototipp, Tags, Budget, Checkliste) AUSSCHLIESSLICH in natürlichem Deutsch. Keine Sprachmischung."
      : "所有字段（标题、副标题、dateLabel 如「第 1 天 · ...」、主题、简介、拍照建议、标签、预算项与清单）必须 100% 使用纯简体中文，严禁混杂英文或德文。";

  const systemPrompt = `You are the lead travel curator for "Roamance" (slogan: "Find your way, make it yours.").
CRITICAL RULES:
1. Recommend EVERY major iconic, must-see classic landmark, historic monument, museum, and signature quarter of the requested city.
2. Plan 4 to 6 classic stops per day from 09:00 to ~19:30 based on REALISTIC visit durations (e.g. 45m–1h for bridges/gates/squares/towers, 1.5h for temples/churches, 2–3h for major museums/palaces) and geographic proximity.
3. ${langInstruction}
4. Provide an accurate Wikipedia page title in "landmarkQuery" for every stop so its authentic photo is fetched.
5. Scale "budgetBreakdown" to sum to ¥${targetBudget} CNY.
Return ONLY valid JSON matching TripPlan.`;

  try {
    const [llmRes, realCity] = await Promise.all([
      fetch(chatUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.6,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Request: ${req.prompt || destination}\nDestination: ${destination}\nDays: ${daysCount}\nCustom Budget: ¥${targetBudget} CNY\nTravelers: ${travelers}`,
            },
          ],
        }),
        signal: AbortSignal.timeout(60000),
      }),
      discoverRealCityProfile(destination, lang),
    ]);

    if (!llmRes.ok) throw new Error(`LLM API returned ${llmRes.status}`);
    const data = (await llmRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty LLM content");

    const parsed = extractJsonObject(content) as Partial<TripPlan>;
    const rawDays = Array.isArray(parsed.days) && parsed.days.length > 0 ? parsed.days : [];
    if (rawDays.length === 0) throw new Error("LLM returned no days");

    const days: TripDay[] = await Promise.all(
      rawDays.map(async (d, idx) => {
        const stops = await Promise.all(
          (d.stops || []).map(async (s, sIdx) => {
            const q = s.landmarkQuery || s.title;
            const photo = await resolveRealLandmarkPhoto(q, lang);
            return {
              ...s,
              id: s.id || `ai-${idx + 1}-${sIdx + 1}`,
              lat: Number(s.lat) || realCity?.lat || 35.0,
              lng: Number(s.lng) || realCity?.lng || 135.0,
              estimatedCost: Number(s.estimatedCost) || 0,
              tags: Array.isArray(s.tags) ? s.tags : [],
              imageUrl: photo || "",
              landmarkQuery: q,
            };
          })
        );
        return { ...d, day: d.day || idx + 1, stops };
      })
    );

    const coverImage =
      realCity?.coverImage ||
      days.flatMap((d) => d.stops).find((s) => s.imageUrl)?.imageUrl ||
      "";

    const rawBudget =
      Array.isArray(parsed.budgetBreakdown) && parsed.budgetBreakdown.length > 0
        ? parsed.budgetBreakdown
        : [
            { id: "b1", category: "transport" as const, label: lang === "zh" ? "往返交通" : lang === "de" ? "Anreise & ÖPNV" : "Transit", amount: 2200, note: destination },
            { id: "b2", category: "stay" as const, label: lang === "zh" ? "酒店住宿" : lang === "de" ? "Unterkunft" : "Stay", amount: 1800, note: destination },
            { id: "b3", category: "food" as const, label: lang === "zh" ? "当地餐饮" : lang === "de" ? "Gastronomie" : "Dining", amount: 1100, note: destination },
            { id: "b4", category: "activity" as const, label: lang === "zh" ? "景点门票" : lang === "de" ? "Eintritte" : "Tickets", amount: 500, note: destination },
            { id: "b5", category: "shopping" as const, label: lang === "zh" ? "购物机动" : lang === "de" ? "Reserve" : "Buffer", amount: 400, note: destination },
          ];
    const budgetBreakdown = scaleBudgetItems(rawBudget, targetBudget);

    return {
      id: `trip-ai-${Date.now()}`,
      lang,
      title: parsed.title || `${realCity?.name || destination}`,
      englishTitle: parsed.englishTitle || (realCity?.name || destination),
      destination: parsed.destination || realCity?.name || destination,
      country: parsed.country || realCity?.country || "",
      coverImage,
      summary: parsed.summary || "",
      vibeTags: Array.isArray(parsed.vibeTags) && parsed.vibeTags.length ? parsed.vibeTags : [],
      daysCount: days.length,
      travelers,
      targetBudget,
      totalBudget: recalculateTotalBudget(budgetBreakdown),
      currency: "CNY",
      bestSeason: parsed.bestSeason || (lang === "zh" ? "春秋皆宜" : lang === "de" ? "Frühling & Herbst" : "Spring & Autumn"),
      createdAt: new Date().toISOString(),
      source: "ai",
      center:
        parsed.center && Number.isFinite(parsed.center.lat) && Number.isFinite(parsed.center.lng)
          ? { lat: Number(parsed.center.lat), lng: Number(parsed.center.lng), zoom: Number(parsed.center.zoom) || 12 }
          : { lat: realCity?.lat || 35.0, lng: realCity?.lng || 135.0, zoom: 12 },
      days,
      budgetBreakdown,
      checklist:
        Array.isArray(parsed.checklist) && parsed.checklist.length > 0
          ? parsed.checklist.map((c, idx) => ({ ...c, id: c.id || `c-${idx + 1}`, checked: Boolean(c.checked) }))
          : buildDefaultChecklist(realCity?.name || destination, lang),
    };
  } catch (err) {
    console.warn("[Roamance] LLM generate fallback triggered:", err);
    return generateSmartFallbackTrip(req);
  }
}

export async function refineTripWithAI(req: ChatRefineRequest): Promise<ChatRefineResponse> {
  const lang: Lang = req.lang || req.trip.lang || "zh";
  const { apiKey, chatUrl, model } = getApiConfig(req.customApi);
  if (!apiKey) {
    return refineFallbackTrip(req);
  }

  const langRule =
    lang === "en"
      ? "Reply and write all updated itinerary content STRICTLY in English."
      : lang === "de"
      ? "Antworte und schreibe alle aktualisierten Reiseinhalte AUSSCHLIESSLICH auf Deutsch."
      : "请 100% 使用简体中文回复并更新行程内容，不要混杂外语。";

  // Send a compact summary of the trip (saves ~70% tokens & prevents truncation/timeouts)
  const compactTrip = {
    destination: req.trip.destination,
    daysCount: req.trip.daysCount,
    targetBudget: req.trip.targetBudget ?? req.trip.totalBudget,
    hotel: req.trip.hotel ? { name: req.trip.hotel.name, lat: req.trip.hotel.lat, lng: req.trip.hotel.lng } : undefined,
    days: req.trip.days.map((d) => ({
      day: d.day,
      cityName: d.cityName || req.trip.destination,
      theme: d.theme,
      stops: d.stops.map((s) => ({
        id: s.id,
        time: s.time,
        duration: s.duration,
        title: s.title,
        subtitle: s.subtitle,
        category: s.category,
        neighborhood: s.neighborhood,
        estimatedCost: s.estimatedCost,
        lat: s.lat,
        lng: s.lng,
        description: s.description,
      })),
    })),
  };

  const systemPrompt = `You are the expert AI Travel Co-Pilot for "Roamance" ("Find your way, make it yours.").
${langRule}
Return ONLY valid JSON with this compact schema:
{
  "reply": "Warm, helpful, specific response to the user",
  "changesSummary": ["Short bullet summary of each itinerary change, or [] if pure Q&A"],
  "targetBudget": 8000,
  "modifiedDays": [
    {
      "day": 1,
      "theme": "Day theme",
      "stops": [
        {
          "id": "existing-id-or-new-id",
          "time": "09:30",
          "duration": "1.5小时",
          "title": "Real Place Name",
          "subtitle": "Short subtitle",
          "category": "sight|museum|food|walk|nature|shop|cafe",
          "neighborhood": "District/City",
          "description": "Concise 1-2 sentence description",
          "photoTip": "Brief photo/visit tip",
          "estimatedCost": 60,
          "lat": 35.0,
          "lng": 135.0,
          "landmarkQuery": "Accurate Wikipedia page title in English or local language"
        }
      ]
    }
  ]
}
CRITICAL RULES:
1. If the user asks a travel question (metro cards, food tips, packing, history, recommendations) WITHOUT asking to edit the itinerary, answer thoroughly in "reply", set "changesSummary": [], and OMIT "modifiedDays" and "targetBudget".
2. If the user asks to modify the itinerary, ONLY include the day(s) that actually changed inside "modifiedDays" (keep unchanged days out of "modifiedDays" so the response stays fast and compact). Keep existing stop "id" values for kept stops. Use ONLY real landmarks with accurate GPS coordinates (lat/lng).
3. Omit "targetBudget" unless the user asked to change the budget.`;

  const recentHistory = (req.history || [])
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.content }));

  const messages = [
    { role: "system", content: systemPrompt },
    ...recentHistory,
    {
      role: "user",
      content: `Active day: ${req.activeDay || 1}. User message: "${req.message}"\n\nCurrent Trip Summary:\n${JSON.stringify(compactTrip)}`,
    },
  ];

  async function callChatCompletion(useJsonFormat: boolean): Promise<Response> {
    const payload: Record<string, unknown> = {
      model,
      temperature: 0.6,
      messages,
    };
    if (useJsonFormat) {
      payload.response_format = { type: "json_object" };
    }
    return fetch(chatUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(60000),
    });
  }

  try {
    let res = await callChatCompletion(true);
    // Auto-retry without response_format if the provider/model rejects json_object (HTTP 400/422)
    if (res.status === 400 || res.status === 422) {
      res = await callChatCompletion(false);
    }

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      let detail = `HTTP ${res.status}`;
      try {
        const parsedErr = JSON.parse(errBody) as { error?: { message?: string } };
        if (parsedErr?.error?.message) detail = `HTTP ${res.status}: ${parsedErr.error.message}`;
        else if (errBody) detail = `HTTP ${res.status}: ${errBody.slice(0, 140)}`;
      } catch {
        if (errBody) detail = `HTTP ${res.status}: ${errBody.slice(0, 140)}`;
      }
      throw new Error(detail);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("Empty LLM chat response");

    // Parse JSON patch; if model answered in plain prose for a Q&A question, accept it cleanly instead of failing!
    type ModifiedDayPatch = {
      day: number;
      theme?: string;
      vibeQuote?: string;
      stops?: Partial<TripStop>[];
    };
    type ParsedRefinePayload = Partial<ChatRefineResponse> & {
      modifiedDays?: ModifiedDayPatch[];
      targetBudget?: number;
    };
    let parsed: ParsedRefinePayload;
    try {
      parsed = extractJsonObject(content) as ParsedRefinePayload;
    } catch {
      return {
        reply: content,
        changesSummary: [],
        updatedTrip: req.trip,
        source: "ai",
      };
    }

    // Build lookup of existing stops so kept stops retain verified photos, notes, check-in state, tags
    const existingStopById = new Map<string, TripStop>();
    const existingStopByTitle = new Map<string, TripStop>();
    for (const d of req.trip.days) {
      for (const s of d.stops) {
        existingStopById.set(s.id, s);
        existingStopByTitle.set(s.title.trim().toLowerCase(), s);
      }
    }

    const rawUpdatedDays =
      Array.isArray(parsed?.updatedTrip?.days) && parsed.updatedTrip.days.length > 0
        ? parsed.updatedTrip.days
        : null;
    const rawModifiedDays =
      Array.isArray(parsed?.modifiedDays) && parsed.modifiedDays.length > 0
        ? parsed.modifiedDays
        : null;

    const normalizeStop = async (
      s: Partial<TripStop>,
      dayNum: number,
      idx: number,
      cityName: string
    ): Promise<TripStop> => {
      const prev =
        (s.id ? existingStopById.get(s.id) : undefined) ||
        (s.title ? existingStopByTitle.get(s.title.trim().toLowerCase()) : undefined);
      const title = (s.title || prev?.title || "Landmark").trim();
      const q = s.landmarkQuery || prev?.landmarkQuery || title;
      let imageUrl = s.imageUrl || prev?.imageUrl || "";
      if (!imageUrl) {
        try {
          imageUrl = (await resolveRealLandmarkPhoto(q, lang)) || "";
        } catch {
          imageUrl = "";
        }
      }
      const validCats = new Set(["sight", "museum", "food", "walk", "nature", "shop", "cafe"]);
      const cat = (
        s.category && validCats.has(s.category) ? s.category : prev?.category || "sight"
      ) as StopCategory;
      return {
        ...(prev || {}),
        id: s.id || prev?.id || `ai-d${dayNum}-${idx + 1}-${Date.now().toString(36)}`,
        time: s.time || prev?.time || "10:00",
        duration: s.duration || prev?.duration || formatDurationLabel(90, lang),
        title,
        subtitle: s.subtitle || prev?.subtitle || cityName,
        category: cat,
        neighborhood: s.neighborhood || prev?.neighborhood || cityName,
        description: s.description || prev?.description || "",
        photoTip: s.photoTip || prev?.photoTip || "",
        tags: Array.isArray(s.tags) && s.tags.length > 0 ? s.tags : prev?.tags || [],
        estimatedCost:
          typeof s.estimatedCost === "number" && Number.isFinite(s.estimatedCost)
            ? s.estimatedCost
            : prev?.estimatedCost ?? 0,
        lat:
          typeof s.lat === "number" && Number.isFinite(s.lat)
            ? s.lat
            : prev?.lat ?? req.trip.center.lat,
        lng:
          typeof s.lng === "number" && Number.isFinite(s.lng)
            ? s.lng
            : prev?.lng ?? req.trip.center.lng,
        address: s.address || prev?.address || `${cityName} · ${title}`,
        imageUrl,
        landmarkQuery: q,
      };
    };

    let finalDays: TripDay[] = req.trip.days;
    if (rawUpdatedDays) {
      finalDays = await Promise.all(
        rawUpdatedDays.map(async (d, idx) => {
          const origDay = req.trip.days.find((od) => od.day === d.day) || req.trip.days[idx];
          const cityName = d.cityName || origDay?.cityName || req.trip.destination;
          const stops = await Promise.all(
            (d.stops || []).map((s, sIdx) => normalizeStop(s, d.day || idx + 1, sIdx, cityName))
          );
          return {
            ...(origDay || {}),
            ...d,
            day: d.day || idx + 1,
            cityName,
            stops,
          };
        })
      );
    } else if (rawModifiedDays) {
      const modMap = new Map(rawModifiedDays.map((md) => [Number(md.day), md]));
      finalDays = await Promise.all(
        req.trip.days.map(async (origDay) => {
          const mod = modMap.get(origDay.day);
          if (!mod) return origDay;
          const cityName = origDay.cityName || req.trip.destination;
          const stops = Array.isArray(mod.stops)
            ? await Promise.all(
                mod.stops.map((s, sIdx) => normalizeStop(s, origDay.day, sIdx, cityName))
              )
            : origDay.stops;
          return {
            ...origDay,
            theme: mod.theme || origDay.theme,
            vibeQuote: mod.vibeQuote || origDay.vibeQuote,
            stops,
          };
        })
      );
      // Append any newly added extra days (e.g. "加一天")
      for (const md of rawModifiedDays) {
        if (!req.trip.days.some((od) => od.day === Number(md.day)) && Array.isArray(md.stops)) {
          const dayNum = Number(md.day) || finalDays.length + 1;
          const cityName = req.trip.destination;
          const stops = await Promise.all(
            md.stops.map((s, sIdx) => normalizeStop(s, dayNum, sIdx, cityName))
          );
          finalDays.push({
            day: dayNum,
            cityName,
            dateLabel:
              lang === "zh"
                ? `第 ${dayNum} 天`
                : lang === "de"
                ? `TAG 0${dayNum}`
                : `DAY 0${dayNum}`,
            theme: md.theme || `${cityName} Day ${dayNum}`,
            vibeQuote: md.vibeQuote || "",
            stops,
          });
        }
      }
    }

    const requestedTargetBudget =
      typeof parsed?.targetBudget === "number" && parsed.targetBudget > 0
        ? Math.round(parsed.targetBudget)
        : typeof parsed?.updatedTrip?.targetBudget === "number" &&
          parsed.updatedTrip.targetBudget > 0
        ? Math.round(parsed.updatedTrip.targetBudget)
        : undefined;

    let updatedBudget = parsed?.updatedTrip?.budgetBreakdown || req.trip.budgetBreakdown;
    if (requestedTargetBudget && requestedTargetBudget !== req.trip.targetBudget) {
      updatedBudget = scaleBudgetItems(updatedBudget, requestedTargetBudget);
    }
    const total = recalculateTotalBudget(updatedBudget);

    const updatedTrip: TripPlan = {
      ...req.trip,
      ...(parsed?.updatedTrip || {}),
      lang,
      coverImage: req.trip.coverImage,
      source: "ai",
      daysCount: finalDays.length,
      days: finalDays,
      budgetBreakdown: updatedBudget,
      totalBudget: total,
      targetBudget: requestedTargetBudget ?? req.trip.targetBudget,
    };

    return {
      reply: parsed?.reply || "已根据你的要求更新行程、地图与预算 ✨",
      changesSummary: Array.isArray(parsed?.changesSummary) ? parsed.changesSummary : [],
      updatedTrip,
      source: "ai",
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : "LLM API call failed";
    const isFileCors =
      typeof window !== "undefined" &&
      window.location?.protocol === "file:" &&
      /failed to fetch|load failed|networkerror/i.test(rawMsg);
    const errMsg = isFileCors
      ? "本地单文件直接打开时该 API 服务商可能拦截了浏览器跨域请求（推荐改用 DeepSeek / 硅基流动，或用完整源码本地运行）"
      : rawMsg;
    console.warn("[Roamance] LLM chat fallback triggered:", rawMsg);
    const fallback = await refineFallbackTrip(req);
    return {
      ...fallback,
      aiError: errMsg,
      reply:
        lang === "zh"
          ? `⚠️ 外部大模型调用失败（${errMsg}），已自动回退到内置智能副驾为你处理：\n\n${fallback.reply}`
          : `⚠️ Live LLM error (${errMsg}) — fell back to built-in copilot:\n\n${fallback.reply}`,
    };
  }
}
