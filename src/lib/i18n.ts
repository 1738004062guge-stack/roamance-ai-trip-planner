import { Lang, StopCategory } from "@/types/trip";

export interface UiDictionary {
  brandName: string;
  slogan: string;
  navBadge: string;
  navAiEngine: string;
  navApiConnected: string;
  navSavedTrips: string;
  navNewTrip: string;
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroDesc: string;
  heroFeaturePills: string[];
  composerTitle: string;
  composerSubtitle: string;
  composerPlaceholder: string;
  tryIdeasLabel: string;
  quickIdeas: Array<{ label: string; dest: string; days: number; budget: number; prompt: string }>;
  destLabel: string;
  destPlaceholder: string;
  daysLabel: string;
  dayUnit: string;
  budgetLabel: string;
  budgetHint: string;
  travelersLabel: string;
  travelerOptions: string[];
  vibesLabel: string;
  vibeOptions: Array<{ id: string; label: string; emoji: string }>;
  generateBtn: string;
  loadingEyebrow: string;
  loadingPhases: string[];
  loadingSub: string;
  curatedEyebrow: string;
  curatedTitle: string;
  curatedDesc: string;
  backToHome: string;
  sourceAi: string;
  sourceCurated: string;
  daysSuffix: string;
  estBudgetPrefix: string;
  saveTrip: string;
  savedTrip: string;
  shareExport: string;
  tabItinerary: string;
  tabOverview: string;
  tabBudget: string;
  tabChecklist: string;
  tabChat: string;
  stopsCountSuffix: string;
  freeLabel: string;
  estPrefix: string;
  photoTipLabel: string;
  clickToMapHint: string;
  removeStopTitle: string;
  inlineChatPlaceholder: (day: number) => string;
  inlineChatBtn: string;
  mapLoading: string;
  mapAllStops: string;
  mapDayRoute: (day: number) => string;
  mapToggleDayOnly: string;
  mapToggleAll: string;
  mapRecenter: string;
  mapNavigate: string;
  budgetEyebrow: string;
  budgetPlannedTotal: string;
  budgetDailyAvg: string;
  budgetPerDay: string;
  budgetTargetLabel: string;
  budgetTargetDesc: string;
  budgetAutoScaleBtn: string;
  budgetWithinTarget: (diffFormatted: string) => string;
  budgetOverTarget: (diffFormatted: string) => string;
  budgetExactTarget: string;
  startDateLabel: string;
  rainyModeBtn: string;
  rainyModeActiveBtn: string;
  rainyModeLoading: string;
  swapNearbyBtn: string;
  moveToDayLabel: string;
  moveToOpenDayBtn: string;
  transitDirectionsLabel: string;
  dragToReorderTitle: string;
  prevDayLabel: string;
  nextDayLabel: string;
  jumpToDayLabel: string;
  lastDayBudgetCta: string;
  weatherForecastBadge: string;
  weatherSeasonalBadge: string;
  weatherAstroBadge: string;
  rainProbLabel: string;
  sunriseLabel: string;
  goldenHourLabel: string;
  blueHourLabel: string;
  rainAlertTitle: (prob: number | null, outdoorCount: number) => string;
  rainAlertAction: string;
  stopGoldenLightBadge: string;
  stopBlueLightBadge: string;
  budgetCategories: Record<"transport" | "stay" | "food" | "activity" | "shopping", string>;
  budgetAddHeading: string;
  budgetAddPlaceholder: string;
  budgetAddAmountPlaceholder: string;
  budgetAddBtn: string;
  checklistEyebrow: string;
  checklistTitle: string;
  checklistSubtitle: (dest: string) => string;
  checklistDoneSuffix: string;
  checklistCategories: Record<"docs" | "outfit" | "camera" | "essentials" | "booking", string>;
  checklistAddPlaceholder: string;
  checklistAddBtn: string;
  chatTitle: string;
  chatSubtitle: (day: number) => string;
  chatOnline: string;
  chatThinking: string;
  chatPlaceholder: string;
  chatQuickPrompts: string[];
  chatWelcome: (title: string) => string;
  chatError: string;
  shareTitle: string;
  shareSocialTitle: string;
  shareSocialDesc: string;
  shareCopySocial: string;
  shareCopiedSocial: string;
  shareDownloadMd: string;
  sharePrintPdf: string;
  shareCopyMd: string;
  shareCopiedMd: string;
  sharePrintHint: string;
  drawerEyebrow: string;
  drawerTitle: string;
  drawerEmptyTitle: string;
  drawerEmptyDesc: string;
  apiEyebrow: string;
  apiTitle: string;
  apiNoticeTitle: string;
  apiNoticeDesc: string;
  apiPresetsLabel: string;
  apiKeyLabel: string;
  apiModelLabel: string;
  apiPrivacyNote: string;
  apiResetBtn: string;
  apiSaveBtn: string;
  stopCategories: Record<StopCategory, string>;
  toasts: {
    generatedAi: string;
    generatedCurated: string;
    generateError: string;
    saved: string;
    unsaved: string;
    deletedTrip: string;
    removedStop: string;
    chatUpdated: string;
    apiConnected: string;
    apiReset: string;
    budgetScaled: string;
    swappedLandmark: (name: string) => string;
    swapEmpty: string;
    rainyEnabled: (count: number) => string;
    rainyNoChange: string;
    rainyRestored: string;
    movedToDay: (day: number) => string;
    reordered: string;
  };
}

export const I18N: Record<Lang, UiDictionary> = {
  zh: {
    brandName: "Roamance",
    slogan: "Find your way, make it yours.",
    navBadge: "Find your way, make it yours.",
    navAiEngine: "AI 引擎",
    navApiConnected: "API 已接入",
    navSavedTrips: "行程本",
    navNewTrip: "新建行程",
    heroEyebrow: "ROAMANCE · 智能旅行策划",
    heroTitleLine1: "把每一座城的经典，",
    heroTitleHighlight: "走成你的专属故事",
    heroDesc:
      "覆盖城市必去经典地标与真实实景，自由设定预算数额，10 秒生成带地图联动、预算拆分、行前清单与对话微调的专属旅行志。",
    heroFeaturePills: [
      "经典地标全覆盖",
      "自由设定预算数额",
      "真实景点实景配图",
      "中 / 英 / 德三语切换",
    ],
    composerTitle: "定制你的专属行程",
    composerSubtitle: "支持任意城市 · 经典地标优先",
    composerPlaceholder:
      "例如：想去京都玩 3 天，把清水寺、金阁寺、伏见稻荷和岚山都安排顺路，预算 7500 左右，喜欢人文古迹和地道美食...",
    tryIdeasLabel: "试试经典灵感：",
    quickIdeas: [
      {
        label: "京都 3 天经典古都巡礼",
        dest: "京都",
        days: 3,
        budget: 7500,
        prompt: "想去京都玩3天，打卡清水寺、金阁寺、伏见稻荷大社和岚山竹林等经典地标，预算7500元",
      },
      {
        label: "巴黎 3 天艺术与地标之旅",
        dest: "巴黎",
        days: 3,
        budget: 14000,
        prompt: "巴黎3天经典行程，包含埃菲尔铁塔、卢浮宫、巴黎圣母院、凯旋门和蒙马特圣心堂，预算14000元",
      },
      {
        label: "柏林 3 天历史与建筑漫游",
        dest: "柏林",
        days: 3,
        budget: 11000,
        prompt: "想去柏林玩3天，游览勃兰登堡门、博物馆岛、柏林墙东边画廊和国会大厦，预算11000元",
      },
      {
        label: "东京 3 天经典都市与古韵",
        dest: "东京",
        days: 3,
        budget: 8500,
        prompt: "东京3天经典行程，包含浅草寺、明治神宫、涩谷十字路口和东京塔夜景，预算8500元",
      },
    ],
    destLabel: "目的地（选填）",
    destPlaceholder: "京都 / 巴黎 / 柏林 / 东京 / 罗马...",
    daysLabel: "出行天数",
    dayUnit: "天",
    budgetLabel: "自定义预算总额（¥）",
    budgetHint: "可输入任意金额",
    travelersLabel: "同行伙伴",
    travelerOptions: ["情侣 / 闺蜜", "Solo 独行", "三五好友", "家庭出游"],
    vibesLabel: "旅行偏好：",
    vibeOptions: [
      { id: "classic", label: "经典地标", emoji: "🏛️" },
      { id: "photo", label: "出片机位", emoji: "📷" },
      { id: "food", label: "地道美食", emoji: "🍜" },
      { id: "museum", label: "博物馆与历史", emoji: "🎨" },
      { id: "nature", label: "自然风光", emoji: "🌿" },
      { id: "walk", label: "城市漫步", emoji: "🚶" },
    ],
    generateBtn: "生成我的 Roamance 行程",
    loadingEyebrow: "FIND YOUR WAY, MAKE IT YOURS",
    loadingPhases: [
      "正在串联城市必去经典地标与历史古迹…",
      "正在匹配真实景点坐标与顺路动线…",
      "正在按你的预算目标拆解机酒餐饮花费…",
      "正在生成你的专属 Roamance 旅行志…",
    ],
    loadingSub: "真实地标实景 · 自定义预算配比 · 交互地图同步",
    curatedEyebrow: "精选经典城市样本",
    curatedTitle: "精选经典路线 · 点击即刻出发",
    curatedDesc: "每份样本均精选该城最具代表性的经典地标、真实实景照片与可交互地图",
    backToHome: "返回首页",
    sourceAi: "✨ AI 实时定制",
    sourceCurated: "✦ Roamance 经典引擎",
    daysSuffix: "天行程",
    estBudgetPrefix: "预算",
    saveTrip: "收藏行程",
    savedTrip: "已收藏至行程本",
    shareExport: "分享海报 / 导出",
    tabItinerary: "每日路线",
    tabOverview: "全程总览",
    tabBudget: "自定义预算",
    tabChecklist: "行前清单",
    tabChat: "AI 对话微调",
    stopsCountSuffix: "站",
    freeLabel: "免费",
    estPrefix: "约 ¥",
    photoTipLabel: "📷 实景机位 Tips",
    clickToMapHint: "点击定位到右侧地图 →",
    removeStopTitle: "移除此站",
    inlineChatPlaceholder: (day) =>
      `想微调第 ${day} 天？试试输入「增加一个必去博物馆」「放慢节奏」或「预算调整到 6000」...`,
    inlineChatBtn: "AI 微调",
    mapLoading: "正在加载交互地图…",
    mapAllStops: "全程经典地标",
    mapDayRoute: (day) => `第 ${day} 天 · 路线联动`,
    mapToggleDayOnly: "只看当日",
    mapToggleAll: "全览点位",
    mapRecenter: "重置视野",
    mapNavigate: "导航",
    budgetEyebrow: "自定义预算规划",
    budgetPlannedTotal: "当前各项明细合计",
    budgetDailyAvg: "日均花费",
    budgetPerDay: "/ 天",
    budgetTargetLabel: "我的自定义总预算目标",
    budgetTargetDesc: "输入你希望控制的总金额，可一键按比例重新分配各项预算，也可自由修改下方任意明细",
    budgetAutoScaleBtn: "按目标金额一键分配",
    budgetWithinTarget: (diffFormatted) => `在目标预算内，还余 ${diffFormatted} 机动空间`,
    budgetOverTarget: (diffFormatted) => `当前明细超出目标预算 ${diffFormatted}，可调整下方金额或一键缩放`,
    budgetExactTarget: "当前明细与你的目标总预算完全吻合 ✨",
    startDateLabel: "出发日期",
    rainyModeBtn: "雨天室内模式",
    rainyModeActiveBtn: "恢复晴天原路线",
    rainyModeLoading: "切换室内方案中…",
    swapNearbyBtn: "换个顺路景点",
    moveToDayLabel: "移至",
    moveToOpenDayBtn: "一键换至开放日",
    transitDirectionsLabel: "查路线",
    dragToReorderTitle: "按住拖拽可调整当日顺序",
    prevDayLabel: "上一天",
    nextDayLabel: "下一天行程",
    jumpToDayLabel: "快速切换天数",
    lastDayBudgetCta: "查看自定义预算",
    weatherForecastBadge: "实时天气预报",
    weatherSeasonalBadge: "同期气候参考",
    weatherAstroBadge: "当地日照时刻",
    rainProbLabel: "降雨概率",
    sunriseLabel: "日出",
    goldenHourLabel: "黄金日落",
    blueHourLabel: "蓝调夜景",
    rainAlertTitle: (prob, outdoorCount) =>
      prob !== null
        ? `当日降雨预警（降雨概率 ${prob}%）· 检测到 ${outdoorCount} 处户外景点，建议备好雨具或一键换为室内经典`
        : `当日可能有降雨 · 检测到 ${outdoorCount} 处户外景点，建议备好雨具或一键换为室内经典`,
    rainAlertAction: "一键切换室内路线",
    stopGoldenLightBadge: "黄金日落光影",
    stopBlueLightBadge: "蓝调亮灯时刻",
    budgetCategories: {
      transport: "往返与市内交通",
      stay: "精选住宿",
      food: "当地特色餐饮",
      activity: "景点门票与体验",
      shopping: "购物与机动预算",
    },
    budgetAddHeading: "添加自定义预算项（上方每一项金额均可直接输入修改）",
    budgetAddPlaceholder: "例如：博物馆语音导览 / 纪念品 / 交通周票",
    budgetAddAmountPlaceholder: "金额 ¥",
    budgetAddBtn: "加入",
    checklistEyebrow: "行前打包与准备",
    checklistTitle: "行前准备清单",
    checklistSubtitle: (dest) => `根据${dest}经典行程与气候定制，勾选状态自动保存`,
    checklistDoneSuffix: "已完成",
    checklistCategories: {
      docs: "证件与支付",
      booking: "门票与预约",
      outfit: "穿搭与步行",
      camera: "摄影器材",
      essentials: "实用好物",
    },
    checklistAddPlaceholder: "添加自定义准备项，例如：转换插头 / 门票二维码...",
    checklistAddBtn: "添加",
    chatTitle: "Roamance 智能行程副驾",
    chatSubtitle: (day) => `正在协同编辑第 ${day} 天 · 对话微调实时同步地图与预算`,
    chatOnline: "在线待命",
    chatThinking: "正在为你重新规划经典路线与坐标…",
    chatPlaceholder: "输入你想调整的内容，例如：换一个历史古迹、把预算改为 5000、加一天...",
    chatQuickPrompts: [
      "这一天太赶了，帮我放慢节奏",
      "增加一个必去的历史文化地标",
      "晚餐换成当地百年老字号餐厅",
      "把总预算调整为 5000 元",
      "多加一天深度游览经典景点",
    ],
    chatWelcome: (title) =>
      `欢迎来到「${title}」✨ 我是 Roamance AI 行程副驾。你可以随时让我增减经典景点、调整节奏、替换当地特色餐厅、或直接指定新的总预算数额（例如「把预算调到 6000」），地图和预算都会实时更新！`,
    chatError: "抱歉，刚刚网络波动了一下，请再发送一次你的微调想法～",
    shareTitle: "分享海报与攻略导出",
    shareSocialTitle: "社交平台种草文案",
    shareSocialDesc: "自动生成带每日经典路线、自定义预算与标签的精美文案，一键复制分享。",
    shareCopySocial: "一键复制分享文案",
    shareCopiedSocial: "已复制分享文案！",
    shareDownloadMd: "导出 Markdown",
    sharePrintPdf: "打印 / 存为 PDF",
    shareCopyMd: "复制完整 Markdown 攻略（粘贴到 Notion / 备忘录）",
    shareCopiedMd: "已复制完整 Markdown 攻略",
    sharePrintHint: "提示：点击「打印 / 存为 PDF」可在浏览器打印面板中保存离线行程手册。",
    drawerEyebrow: "我的旅行收藏",
    drawerTitle: "我的行程本",
    drawerEmptyTitle: "行程本还是空的",
    drawerEmptyDesc: "生成或打开任意行程后，点击「收藏行程」即可保存在本地浏览器，随时继续微调。",
    apiEyebrow: "模型引擎配置",
    apiTitle: "AI 模型引擎设置",
    apiNoticeTitle: "开箱即用 · 双引擎模式",
    apiNoticeDesc:
      "未填写密钥时自动使用内置经典路线引擎；填入任意 OpenAI 兼容 API Key 后，即可启用实时大模型按三语与自定义预算深度定制。",
    apiPresetsLabel: "快捷服务商预设",
    apiKeyLabel: "API Key（选填，留空则使用内置引擎或服务端 .env）",
    apiModelLabel: "模型名称",
    apiPrivacyNote: "密钥仅保存在你当前浏览器的 localStorage 中，随时可清空。",
    apiResetBtn: "清空并恢复内置引擎",
    apiSaveBtn: "保存配置",
    stopCategories: {
      sight: "经典地标",
      museum: "艺术博物馆",
      food: "地道美食",
      walk: "老城漫步",
      nature: "自然奇观",
      shop: "特色街区",
      cafe: "休憩茶点",
    },
    toasts: {
      generatedAi: "AI 已按你的预算与偏好定制专属行程 ✨",
      generatedCurated: "已为你生成 Roamance 经典行程 ✨",
      generateError: "生成遇到了一点网络问题，请重试",
      saved: "已收藏至「我的行程本」",
      unsaved: "已从行程本移除",
      deletedTrip: "已删除该行程",
      removedStop: "已从当日路线移除该景点",
      chatUpdated: "行程、地图与预算已实时同步 ✨",
      apiConnected: "已连接自定义 AI 模型引擎",
      apiReset: "已切换回内置经典策划引擎",
      budgetScaled: "已按你的目标总预算重新分配各项明细 ✨",
      swappedLandmark: (name) => `已顺路替换为「${name}」，地图与通勤已刷新 ✨`,
      swapEmpty: "附近暂无更多未游览的经典备选景点",
      rainyEnabled: (count) => `雨天模式已开启：已将 ${count} 处户外景点换为室内经典 🌧️`,
      rainyNoChange: "当天行程本身已以室内景点为主，雨天无忧 ✨",
      rainyRestored: "已恢复原晴天经典路线 ☀️",
      movedToDay: (day) => `已移动至第 ${day} 天并重新计算路线与时间 ✨`,
      reordered: "已调整顺序并重算游览时间与通勤距离 ✨",
    },
  },

  en: {
    brandName: "Roamance",
    slogan: "Find your way, make it yours.",
    navBadge: "Find your way, make it yours.",
    navAiEngine: "AI Engine",
    navApiConnected: "API Connected",
    navSavedTrips: "Saved Trips",
    navNewTrip: "New Trip",
    heroEyebrow: "ROAMANCE · AI TRAVEL STUDIO",
    heroTitleLine1: "Every iconic landmark,",
    heroTitleHighlight: "shaped to your own rhythm",
    heroDesc:
      "Discover must-see city landmarks with true-to-life photography, set your exact budget amount, and craft an interactive itinerary with live maps, checklists, and AI co-pilot editing.",
    heroFeaturePills: [
      "Iconic Landmarks Included",
      "Your Exact Custom Budget",
      "True-to-Life Landmark Photos",
      "ZH / EN / DE Trilingual",
    ],
    composerTitle: "Design Your Journey",
    composerSubtitle: "Any destination · Iconic sights first",
    composerPlaceholder:
      "e.g. 3 days in Kyoto covering Kiyomizu-dera, Kinkaku-ji, Fushimi Inari, and Arashiyama with classic local cuisine on a ¥7,500 budget...",
    tryIdeasLabel: "Try a classic route:",
    quickIdeas: [
      {
        label: "Kyoto 3D Heritage Classics",
        dest: "Kyoto",
        days: 3,
        budget: 7500,
        prompt: "3 days in Kyoto visiting iconic landmarks: Kiyomizu-dera, Kinkaku-ji Golden Pavilion, Fushimi Inari, and Arashiyama Bamboo Grove, budget 7500",
      },
      {
        label: "Paris 3D Icons & Museums",
        dest: "Paris",
        days: 3,
        budget: 14000,
        prompt: "3 days in Paris featuring Eiffel Tower, Louvre Museum, Notre-Dame Cathedral, Seine River, and Sacré-Cœur in Montmartre, budget 14000",
      },
      {
        label: "Berlin 3D History & Landmarks",
        dest: "Berlin",
        days: 3,
        budget: 11000,
        prompt: "3 days in Berlin exploring Brandenburg Gate, Museum Island, Reichstag Dome, and East Side Gallery, budget 11000",
      },
      {
        label: "Tokyo 3D Must-See Classics",
        dest: "Tokyo",
        days: 3,
        budget: 8500,
        prompt: "3 days in Tokyo with Senso-ji Temple, Meiji Shrine, Shibuya Crossing, and Tokyo Tower skyline, budget 8500",
      },
    ],
    destLabel: "Destination (optional)",
    destPlaceholder: "Kyoto / Paris / Berlin / Tokyo / Rome...",
    daysLabel: "Trip Duration",
    dayUnit: "D",
    budgetLabel: "Your Custom Budget (¥)",
    budgetHint: "Enter any exact amount",
    travelersLabel: "Travel Style",
    travelerOptions: ["Couple / Duo", "Solo Explorer", "Friends Group", "Family Trip"],
    vibesLabel: "Highlights:",
    vibeOptions: [
      { id: "classic", label: "Iconic Landmarks", emoji: "🏛️" },
      { id: "photo", label: "Photo Spots", emoji: "📷" },
      { id: "food", label: "Local Cuisine", emoji: "🍜" },
      { id: "museum", label: "Museums & History", emoji: "🎨" },
      { id: "nature", label: "Scenic Nature", emoji: "🌿" },
      { id: "walk", label: "Historic Walks", emoji: "🚶" },
    ],
    generateBtn: "Create My Roamance Plan",
    loadingEyebrow: "FIND YOUR WAY, MAKE IT YOURS",
    loadingPhases: [
      "Curating the city's must-see landmarks & heritage sites…",
      "Matching authentic landmark coordinates & smooth routes…",
      "Allocating your custom budget across stay, dining & tickets…",
      "Typesetting your Roamance travel edition…",
    ],
    loadingSub: "True-to-life landmark photos · Custom budget · Live map sync",
    curatedEyebrow: "ICONIC EDITIONS · CURATED CLASSICS",
    curatedTitle: "Signature City Guides · Explore Instantly",
    curatedDesc: "Every edition highlights iconic must-see landmarks, authentic photography, and live map routes",
    backToHome: "Back to Home",
    sourceAi: "✨ Live AI Custom",
    sourceCurated: "✦ Roamance Classic Engine",
    daysSuffix: "Days",
    estBudgetPrefix: "Budget",
    saveTrip: "Save Trip",
    savedTrip: "Saved in Archive",
    shareExport: "Share / Export",
    tabItinerary: "Itinerary",
    tabOverview: "Overview",
    tabBudget: "Custom Budget",
    tabChecklist: "Checklist",
    tabChat: "AI Co-Pilot",
    stopsCountSuffix: "stops",
    freeLabel: "Free",
    estPrefix: "Est. ¥",
    photoTipLabel: "📷 Landmark Photo Tip",
    clickToMapHint: "Locate on map →",
    removeStopTitle: "Remove stop",
    inlineChatPlaceholder: (day) =>
      `Refine Day 0${day}? Try "Add a famous museum", "Slow down the pace", or "Set budget to 6000"...`,
    inlineChatBtn: "Ask AI",
    mapLoading: "Loading interactive map…",
    mapAllStops: "All Iconic Stops",
    mapDayRoute: (day) => `Day 0${day} · Live Route`,
    mapToggleDayOnly: "Active Day",
    mapToggleAll: "All Days",
    mapRecenter: "Recenter map",
    mapNavigate: "Navigate",
    budgetEyebrow: "CUSTOM BUDGET PLANNER",
    budgetPlannedTotal: "Planned Itemized Total",
    budgetDailyAvg: "Daily Average",
    budgetPerDay: "/ day",
    budgetTargetLabel: "Your Custom Total Budget Target",
    budgetTargetDesc:
      "Set any total amount you want. Auto-scale all categories to fit your target, or edit any line item freely below.",
    budgetAutoScaleBtn: "Auto-Allocate to Target",
    budgetWithinTarget: (diffFormatted) => `Under budget with ${diffFormatted} buffer remaining`,
    budgetOverTarget: (diffFormatted) => `${diffFormatted} over your target — edit items or click Auto-Allocate`,
    budgetExactTarget: "Planned breakdown matches your exact target budget ✨",
    startDateLabel: "Start Date",
    rainyModeBtn: "Rainy-Day Indoor",
    rainyModeActiveBtn: "Restore Sunny Plan",
    rainyModeLoading: "Finding indoor sights…",
    swapNearbyBtn: "Swap Nearby",
    moveToDayLabel: "Move to",
    moveToOpenDayBtn: "Move to Open Day",
    transitDirectionsLabel: "Directions",
    dragToReorderTitle: "Drag to reorder stops",
    prevDayLabel: "Previous Day",
    nextDayLabel: "Next Day",
    jumpToDayLabel: "Jump to Day",
    lastDayBudgetCta: "Review Custom Budget",
    weatherForecastBadge: "Live Forecast",
    weatherSeasonalBadge: "Seasonal Climate",
    weatherAstroBadge: "Local Solar Light",
    rainProbLabel: "Rain",
    sunriseLabel: "Sunrise",
    goldenHourLabel: "Golden Hour",
    blueHourLabel: "Blue Hour",
    rainAlertTitle: (prob, outdoorCount) =>
      prob !== null
        ? `Rain Alert (${prob}% chance) · ${outdoorCount} outdoor stops today — consider switching to our indoor classics plan`
        : `Rain Expected · ${outdoorCount} outdoor stops today — consider switching to our indoor classics plan`,
    rainAlertAction: "Switch to Indoor Plan",
    stopGoldenLightBadge: "Golden Hour Light",
    stopBlueLightBadge: "Blue Hour Glow",
    budgetCategories: {
      transport: "Flights & Local Transit",
      stay: "Accommodation",
      food: "Local Dining",
      activity: "Landmark Tickets & Tours",
      shopping: "Shopping & Buffer",
    },
    budgetAddHeading: "Add custom budget item (click any amount above to edit directly)",
    budgetAddPlaceholder: "e.g. Museum Pass / Airport Express / Souvenirs",
    budgetAddAmountPlaceholder: "Amount ¥",
    budgetAddBtn: "Add",
    checklistEyebrow: "PACKING & PREP CHECKLIST",
    checklistTitle: "Pre-Trip Preparation",
    checklistSubtitle: (dest) => `Tailored for ${dest}'s classic sights and weather — progress auto-saves`,
    checklistDoneSuffix: "Done",
    checklistCategories: {
      docs: "Documents & Pay",
      booking: "Tickets & Booking",
      outfit: "Attire & Footwear",
      camera: "Photography Gear",
      essentials: "Essentials",
    },
    checklistAddPlaceholder: "Add custom item, e.g. Power adapter / Museum QR ticket...",
    checklistAddBtn: "Add",
    chatTitle: "Roamance AI Co-Pilot",
    chatSubtitle: (day) => `Co-editing Day 0${day} · Changes sync live to map & budget`,
    chatOnline: "Ready",
    chatThinking: "Updating iconic route, map pins & budget…",
    chatPlaceholder: "Tell me what to change, e.g. Add a historic landmark, set budget to 5000, add a day...",
    chatQuickPrompts: [
      "Slow down today's schedule",
      "Add another iconic historic landmark",
      "Swap dinner for a classic heritage restaurant",
      "Set total budget to 5000",
      "Add one extra day of classic sightseeing",
    ],
    chatWelcome: (title) =>
      `Welcome to "${title}" ✨ I'm your Roamance AI Co-Pilot. Ask me to add classic landmarks, slow down the pace, swap restaurants, or set any exact budget (e.g. "Set budget to 6000") — your map and budget update in real time!`,
    chatError: "Connection hiccupped briefly — please send your request again.",
    shareTitle: "Share Poster & Export Guide",
    shareSocialTitle: "Ready-to-Post Travel Caption",
    shareSocialDesc: "Auto-formatted summary with daily classic landmarks, custom budget, and hashtags.",
    shareCopySocial: "Copy Social Caption",
    shareCopiedSocial: "Caption Copied!",
    shareDownloadMd: "Download Markdown",
    sharePrintPdf: "Print / Save PDF",
    shareCopyMd: "Copy Full Markdown (for Notion / Notes)",
    shareCopiedMd: "Full Markdown Copied!",
    sharePrintHint: "Tip: Choose 'Save as PDF' in your browser's print dialog for an offline travel booklet.",
    drawerEyebrow: "MY ROAMANCE ARCHIVE",
    drawerTitle: "Saved Trips",
    drawerEmptyTitle: "No saved trips yet",
    drawerEmptyDesc: "Open or generate any itinerary and click 'Save Trip' to keep it in your browser.",
    apiEyebrow: "AI ENGINE CONFIG",
    apiTitle: "AI Model Engine Settings",
    apiNoticeTitle: "Zero-Config · Dual Engine Mode",
    apiNoticeDesc:
      "Works out of the box with our built-in classic planner. Add any OpenAI-compatible API key anytime to enable live LLM customization.",
    apiPresetsLabel: "Quick Provider Presets",
    apiKeyLabel: "API Key (optional — leave blank for built-in engine or server .env)",
    apiModelLabel: "Model Name",
    apiPrivacyNote: "Stored locally in your browser's localStorage only. Clear anytime.",
    apiResetBtn: "Clear & Use Built-in Engine",
    apiSaveBtn: "Save Settings",
    stopCategories: {
      sight: "Iconic Landmark",
      museum: "Museum & Art",
      food: "Local Dining",
      walk: "Historic Quarter",
      nature: "Natural Wonder",
      shop: "Heritage Market",
      cafe: "Tea & Rest",
    },
    toasts: {
      generatedAi: "AI crafted your personalized Roamance trip ✨",
      generatedCurated: "Your Roamance classic itinerary is ready ✨",
      generateError: "Something went wrong generating the trip. Please retry.",
      saved: "Saved to your Roamance Archive",
      unsaved: "Removed from Saved Trips",
      deletedTrip: "Trip deleted",
      removedStop: "Landmark removed from day",
      chatUpdated: "Itinerary, map & budget synced live ✨",
      apiConnected: "Connected custom AI model engine",
      apiReset: "Switched back to built-in classic engine",
      budgetScaled: "Budget breakdown scaled to match your custom target ✨",
      swappedLandmark: (name) => `Swapped to nearby classic "${name}" & refreshed map ✨`,
      swapEmpty: "All nearby classic sights are already in your plan",
      rainyEnabled: (count) => `Rainy-Day Mode: swapped ${count} outdoor stops to indoor classics 🌧️`,
      rainyNoChange: "Today's route is already indoor-friendly ✨",
      rainyRestored: "Restored original sunny itinerary ☀️",
      movedToDay: (day) => `Moved to Day 0${day} & recalculated timing ✨`,
      reordered: "Reordered stops & recalculated transit times ✨",
    },
  },

  de: {
    brandName: "Roamance",
    slogan: "Find your way, make it yours.",
    navBadge: "Find your way, make it yours.",
    navAiEngine: "KI-Engine",
    navApiConnected: "API verbunden",
    navSavedTrips: "Reisebuch",
    navNewTrip: "Neue Reise",
    heroEyebrow: "ROAMANCE · KI-REISESTUDIO",
    heroTitleLine1: "Die Klassiker jeder Stadt,",
    heroTitleHighlight: "ganz nach deinem Rhythmus",
    heroDesc:
      "Plane ikonische Sehenswürdigkeiten mit realistischen Fotos, lege dein eigenes Budget fest und bearbeite Route, Karte und Packliste live mit dem KI-Copiloten.",
    heroFeaturePills: [
      "Alle klassischen Wahrzeichen",
      "Eigenes Wunschbudget festlegen",
      "Realistische Sehenswürdigkeiten-Fotos",
      "ZH / EN / DE Dreisprachig",
    ],
    composerTitle: "Deine Reise gestalten",
    composerSubtitle: "Jedes Reiseziel · Klassiker im Fokus",
    composerPlaceholder:
      "z. B. 3 Tage in Kyoto mit Kiyomizu-dera, Kinkaku-ji, Fushimi Inari und Arashiyama, klassische Küche, Budget 7500...",
    tryIdeasLabel: "Klassische Ideen:",
    quickIdeas: [
      {
        label: "Kyoto 3T · Tempel & Klassiker",
        dest: "Kyoto",
        days: 3,
        budget: 7500,
        prompt: "3 Tage Kyoto mit den klassischen Sehenswürdigkeiten: Kiyomizu-dera, Kinkaku-ji Goldener Pavillon, Fushimi Inari und Arashiyama Bambuswald, Budget 7500",
      },
      {
        label: "Paris 3T · Wahrzeichen & Kunst",
        dest: "Paris",
        days: 3,
        budget: 14000,
        prompt: "3 Tage Paris mit Eiffelturm, Louvre, Notre-Dame, Seine und Sacré-Cœur auf dem Montmartre, Budget 14000",
      },
      {
        label: "Berlin 3T · Geschichte & Kultur",
        dest: "Berlin",
        days: 3,
        budget: 11000,
        prompt: "3 Tage Berlin mit Brandenburger Tor, Museumsinsel, Reichstagskuppel und East Side Gallery, Budget 11000",
      },
      {
        label: "Tokio 3T · Highlights & Tradition",
        dest: "Tokio",
        days: 3,
        budget: 8500,
        prompt: "3 Tage Tokio mit Senso-ji Tempel, Meiji-Schrein, Shibuya Crossing und Tokyo Tower, Budget 8500",
      },
    ],
    destLabel: "Reiseziel (optional)",
    destPlaceholder: "Kyoto / Paris / Berlin / Tokio / Rom...",
    daysLabel: "Reisedauer",
    dayUnit: "T",
    budgetLabel: "Eigenes Wunschbudget (¥)",
    budgetHint: "Beliebigen Betrag eingeben",
    travelersLabel: "Reisebegleitung",
    travelerOptions: ["Paar / Duo", "Solo-Reise", "Freunde", "Familienreise"],
    vibesLabel: "Schwerpunkte:",
    vibeOptions: [
      { id: "classic", label: "Klassische Wahrzeichen", emoji: "🏛️" },
      { id: "photo", label: "Fotospots", emoji: "📷" },
      { id: "food", label: "Lokale Küche", emoji: "🍜" },
      { id: "museum", label: "Museen & Geschichte", emoji: "🎨" },
      { id: "nature", label: "Natur & Panorama", emoji: "🌿" },
      { id: "walk", label: "Altstadt-Spaziergang", emoji: "🚶" },
    ],
    generateBtn: "Meinen Roamance-Plan erstellen",
    loadingEyebrow: "FIND YOUR WAY, MAKE IT YOURS",
    loadingPhases: [
      "Stelle die wichtigsten Wahrzeichen & Kultur-Highlights zusammen…",
      "Verknüpfe echte Koordinaten & optimale Tagesrouten…",
      "Verteile dein Wunschbudget auf Unterkunft, Essen & Tickets…",
      "Gestalte dein persönliches Roamance-Reisejournal…",
    ],
    loadingSub: "Realistische Fotos · Wunschbudget · Interaktive Karte",
    curatedEyebrow: "KLASSIKER-AUSWAHL",
    curatedTitle: "Kuratierte Klassiker · Direkt entdecken",
    curatedDesc: "Jede Ausgabe enthält die berühmtesten Wahrzeichen, realistische Fotos und interaktive Karten",
    backToHome: "Zur Übersicht",
    sourceAi: "✨ Live-KI Maßgeschneidert",
    sourceCurated: "✦ Roamance Klassik-Engine",
    daysSuffix: "Tage",
    estBudgetPrefix: "Budget",
    saveTrip: "Reise merken",
    savedTrip: "Im Reisebuch gespeichert",
    shareExport: "Teilen / Export",
    tabItinerary: "Tagesroute",
    tabOverview: "Übersicht",
    tabBudget: "Eigenes Budget",
    tabChecklist: "Packliste",
    tabChat: "KI-Copilot",
    stopsCountSuffix: "Stationen",
    freeLabel: "Kostenlos",
    estPrefix: "ca. ¥",
    photoTipLabel: "📷 Fototipp vor Ort",
    clickToMapHint: "Auf Karte anzeigen →",
    removeStopTitle: "Station entfernen",
    inlineChatPlaceholder: (day) =>
      `Tag 0${day} anpassen? z. B. „Ein berühmtes Museum ergänzen“, „Entspannteres Tempo“ oder „Budget auf 6000 setzen“...`,
    inlineChatBtn: "KI fragen",
    mapLoading: "Interaktive Karte wird geladen…",
    mapAllStops: "Alle Wahrzeichen",
    mapDayRoute: (day) => `Tag 0${day} · Live-Route`,
    mapToggleDayOnly: "Nur heute",
    mapToggleAll: "Alle Tage",
    mapRecenter: "Karte zentrieren",
    mapNavigate: "Route",
    budgetEyebrow: "EIGENES BUDGET PLANEN",
    budgetPlannedTotal: "Aktuelle Summe aller Posten",
    budgetDailyAvg: "Tagesdurchschnitt",
    budgetPerDay: "/ Tag",
    budgetTargetLabel: "Dein selbst gewähltes Gesamtbudget",
    budgetTargetDesc:
      "Gib deinen Wunschbetrag ein: Verteile alle Kategorien automatisch per Klick oder bearbeite jeden Posten einzeln.",
    budgetAutoScaleBtn: "Automatisch anpassen",
    budgetWithinTarget: (diffFormatted) => `Im Budgetrahmen – noch ${diffFormatted} Puffer übrig`,
    budgetOverTarget: (diffFormatted) => `${diffFormatted} über deinem Zielbudget – Posten ändern oder automatisch anpassen`,
    budgetExactTarget: "Deine Aufstellung entspricht exakt deinem Zielbudget ✨",
    startDateLabel: "Startdatum",
    rainyModeBtn: "Regen-Modus (Indoor)",
    rainyModeActiveBtn: "Originalroute laden",
    rainyModeLoading: "Suche Indoor-Ziele…",
    swapNearbyBtn: "Nahes Ziel tauschen",
    moveToDayLabel: "Zu Tag",
    moveToOpenDayBtn: "Auf offenen Tag legen",
    transitDirectionsLabel: "Route",
    dragToReorderTitle: "Zum Sortieren ziehen",
    prevDayLabel: "Vorheriger Tag",
    nextDayLabel: "Nächster Tag",
    jumpToDayLabel: "Tag wechseln",
    lastDayBudgetCta: "Zum Budget-Planer",
    weatherForecastBadge: "Live-Vorhersage",
    weatherSeasonalBadge: "Saisonaler Trend",
    weatherAstroBadge: "Sonnenlicht",
    rainProbLabel: "Regen",
    sunriseLabel: "Aufgang",
    goldenHourLabel: "Goldene Stunde",
    blueHourLabel: "Blaue Stunde",
    rainAlertTitle: (prob, outdoorCount) =>
      prob !== null
        ? `Regenwarnung (${prob} % Risiko) · ${outdoorCount} Outdoor-Stationen heute – wechsle bequem in den Indoor-Modus`
        : `Regen erwartet · ${outdoorCount} Outdoor-Stationen heute – wechsle bequem in den Indoor-Modus`,
    rainAlertAction: "Indoor-Modus starten",
    stopGoldenLightBadge: "Goldene Stunde",
    stopBlueLightBadge: "Blaue Stunde",
    budgetCategories: {
      transport: "Anreise & Nahverkehr",
      stay: "Unterkunft",
      food: "Lokale Gastronomie",
      activity: "Eintritte & Führungen",
      shopping: "Shopping & Reserve",
    },
    budgetAddHeading: "Eigenen Budgetposten hinzufügen (jeder Betrag oben ist direkt editierbar)",
    budgetAddPlaceholder: "z. B. Museumspass / Flughafenzug / Souvenirs",
    budgetAddAmountPlaceholder: "Betrag ¥",
    budgetAddBtn: "Hinzufügen",
    checklistEyebrow: "PACK- & VORBEREITUNGSLISTE",
    checklistTitle: "Reisevorbereitung",
    checklistSubtitle: (dest) => `Abgestimmt auf die Klassiker und das Wetter in ${dest} – wird automatisch gespeichert`,
    checklistDoneSuffix: "erledigt",
    checklistCategories: {
      docs: "Dokumente & Zahlung",
      booking: "Tickets & Buchungen",
      outfit: "Kleidung & Schuhe",
      camera: "Kamera & Technik",
      essentials: "Wichtiges",
    },
    checklistAddPlaceholder: "Eigenen Punkt hinzufügen, z. B. Reiseadapter / QR-Tickets...",
    checklistAddBtn: "Hinzufügen",
    chatTitle: "Roamance KI-Copilot",
    chatSubtitle: (day) => `Bearbeitet Tag 0${day} · Änderungen erscheinen live auf Karte & im Budget`,
    chatOnline: "Bereit",
    chatThinking: "Aktualisiere Route, Kartenpunkte & Budget…",
    chatPlaceholder: "Was möchtest du ändern? z. B. Mehr Geschichte, Budget auf 5000 setzen, +1 Tag...",
    chatQuickPrompts: [
      "Tempo heute etwas entspannen",
      "Ein berühmtes historisches Wahrzeichen hinzufügen",
      "Abendessen durch ein Traditionsrestaurant ersetzen",
      "Gesamtbudget auf 5000 setzen",
      "Einen weiteren Tag mit Klassikern ergänzen",
    ],
    chatWelcome: (title) =>
      `Willkommen bei „${title}“ ✨ Ich bin dein Roamance KI-Copilot. Sag mir einfach, wenn ich berühmte Sehenswürdigkeiten ergänzen, das Tempo drosseln, Restaurants tauschen oder dein Budget auf einen exakten Betrag (z. B. „Budget auf 6000“) setzen soll!`,
    chatError: "Kurze Verbindungsstörung – bitte sende deine Nachricht noch einmal.",
    shareTitle: "Reisekarte teilen & exportieren",
    shareSocialTitle: "Fertiger Social-Media-Text",
    shareSocialDesc: "Automatisch formatierte Übersicht mit Tagesklassikern, Wunschbudget und Hashtags.",
    shareCopySocial: "Text kopieren",
    shareCopiedSocial: "Text kopiert!",
    shareDownloadMd: "Markdown laden",
    sharePrintPdf: "Drucken / PDF",
    shareCopyMd: "Komplettes Markdown kopieren (für Notion / Notizen)",
    shareCopiedMd: "Markdown kopiert!",
    sharePrintHint: "Tipp: Wähle im Druckdialog „Als PDF sichern“, um deinen Offline-Guide zu speichern.",
    drawerEyebrow: "MEIN ROAMANCE-ARCHIV",
    drawerTitle: "Gespeicherte Reisen",
    drawerEmptyTitle: "Noch keine Reisen gespeichert",
    drawerEmptyDesc: "Erstelle oder öffne eine Reise und klicke auf „Reise merken“, um sie lokal zu sichern.",
    apiEyebrow: "KI-ENGINE KONFIGURATION",
    apiTitle: "KI-Modell-Einstellungen",
    apiNoticeTitle: "Sofort einsatzbereit · Dual-Engine",
    apiNoticeDesc:
      "Funktioniert ohne Schlüssel mit unserer integrierten Klassik-Engine. Mit einem OpenAI-kompatiblen API-Key aktivierst du Live-LLM-Planung.",
    apiPresetsLabel: "Anbieter-Vorlagen",
    apiKeyLabel: "API-Schlüssel (optional – leer lassen für integrierte Engine)",
    apiModelLabel: "Modellname",
    apiPrivacyNote: "Wird ausschließlich lokal im localStorage deines Browsers gespeichert.",
    apiResetBtn: "Leeren & Standard-Engine nutzen",
    apiSaveBtn: "Speichern",
    stopCategories: {
      sight: "Wahrzeichen",
      museum: "Museum & Kunst",
      food: "Lokale Küche",
      walk: "Altstadt",
      nature: "Naturwunder",
      shop: "Markt & Viertel",
      cafe: "Pause & Tee",
    },
    toasts: {
      generatedAi: "KI hat deine persönliche Roamance-Reise erstellt ✨",
      generatedCurated: "Dein klassischer Roamance-Plan ist bereit ✨",
      generateError: "Fehler beim Erstellen – bitte erneut versuchen.",
      saved: "Im Roamance-Reisebuch gespeichert",
      unsaved: "Aus dem Reisebuch entfernt",
      deletedTrip: "Reise gelöscht",
      removedStop: "Station aus der Tagesroute entfernt",
      chatUpdated: "Route, Karte & Budget live aktualisiert ✨",
      apiConnected: "Eigene KI-Engine verbunden",
      apiReset: "Zurück zur integrierten Klassik-Engine",
      budgetScaled: "Budgetposten auf dein Wunschbudget abgestimmt ✨",
      swappedLandmark: (name) => `Gegen nahes Highlight „${name}“ getauscht ✨`,
      swapEmpty: "Alle nahen Klassiker sind bereits in deinem Plan",
      rainyEnabled: (count) => `Regen-Modus aktiv: ${count} Outdoor-Ziele gegen Indoor-Klassiker getauscht 🌧️`,
      rainyNoChange: "Deine Tagesroute ist bereits wetterfest geplant ✨",
      rainyRestored: "Ursprüngliche Route wiederhergestellt ☀️",
      movedToDay: (day) => `Auf Tag 0${day} verschoben & Zeiten neu berechnet ✨`,
      reordered: "Reihenfolge & Wegzeiten aktualisiert ✨",
    },
  },
};
