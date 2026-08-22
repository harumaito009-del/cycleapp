const DEFAULT_BIKE_IMAGE = "./assets/bikes/new-road-pro.png";

// The icon library is loaded independently so a slow network never blocks app startup.
window.addEventListener("lucide-ready", () => window.lucide?.createIcons());
const EMPTY_BIKE_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 540'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop stop-color='%23050d14'/%3E%3Cstop offset='1' stop-color='%23132332'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='960' height='540' fill='url(%23g)'/%3E%3Cg fill='none' stroke='%2329455b' stroke-width='2' opacity='.45'%3E%3Cpath d='M0 420h960M0 300h960M0 180h960M160 0v540M320 0v540M480 0v540M640 0v540M800 0v540'/%3E%3C/g%3E%3Cpath d='M270 350h145l85-110 120 110h70' stroke='%235f7f9b' stroke-width='16' stroke-linecap='round' stroke-linejoin='round' fill='none' opacity='.55'/%3E%3Ccircle cx='250' cy='350' r='68' fill='none' stroke='%235f7f9b' stroke-width='14' opacity='.45'/%3E%3Ccircle cx='710' cy='350' r='68' fill='none' stroke='%235f7f9b' stroke-width='14' opacity='.45'/%3E%3C/svg%3E";
const OLD_NEW_ROAD_IMAGE = "https://images.unsplash.com/photo-1485965120184-e220f721d03e";
const NEW_ROAD_IMAGE = "./assets/bikes/new-road-pro.png";
const BIKE_IMAGES = {
  "new-road": "./assets/bikes/new-road-pro.png",
  "aero-rs": "./assets/bikes/aero-rs.png",
  "climb-sl": "./assets/bikes/climb-sl.png",
};
const BIKE_DETAIL_PHOTO_WIDTH = 1280;
const BIKE_DETAIL_PHOTO_HEIGHT = 800;
const BIKE_DETAIL_PHOTO_ASPECT = BIKE_DETAIL_PHOTO_WIDTH / BIKE_DETAIL_PHOTO_HEIGHT;
const bikes = {
  "new-road": {
    name: "Termac SL7",
    type: "ロード",
    role: "メインバイク",
    roleClass: "blue",
    image: DEFAULT_BIKE_IMAGE,
    status: "良好",
    statusClass: "good",
    monthlyDistance: "214",
    distance: "5,246",
    hours: "265",
    next: "チェーン注油",
    nextSub: "あと 154 km",
    yearlyCost: "¥30,640",
    costPerKm: "¥5.86",
    recentCost: "¥3,200",
    topParts: [["チェーン", "¥8,460"], ["ブレーキ", "¥6,780"], ["タイヤ", "¥12,400"]],
  },
  "aero-rs": {
    name: "AERO RS",
    type: "ロード",
    role: "サブバイク",
    roleClass: "green",
    image: BIKE_IMAGES["aero-rs"],
    status: "注意",
    statusClass: "warn",
    monthlyDistance: "168",
    distance: "3,214",
    hours: "158",
    next: "ブレーキ点検",
    nextSub: "あと 320 km",
    yearlyCost: "¥18,420",
    costPerKm: "¥5.73",
    recentCost: "¥4,600",
    topParts: [["ブレーキ", "¥7,200"], ["タイヤ", "¥5,880"], ["チェーン", "¥3,640"]],
  },
  "climb-sl": {
    name: "CLIMB SL",
    type: "ロード",
    role: "サブバイク",
    roleClass: "muted",
    image: BIKE_IMAGES["climb-sl"],
    status: "確認",
    statusClass: "check",
    monthlyDistance: "86",
    distance: "1,128",
    hours: "74",
    next: "タイヤ交換",
    nextSub: "優先確認",
    yearlyCost: "¥12,760",
    costPerKm: "¥11.31",
    recentCost: "¥2,800",
    topParts: [["タイヤ", "¥6,540"], ["スプロケット", "¥2,600"], ["ブレーキ", "¥2,180"]],
  },
};

let bikeOrder = ["new-road", "aero-rs", "climb-sl"];

const maintenanceCycles = {
  lube: 150,
  chain: 3000,
  brake: 500,
  tire: 5000,
  cable: 4000,
  sprocket: 8000,
};
const MAINTENANCE_CYCLE_OPTIONS_KM = [100, 150, 300, 500, 1000, 1500, 2000, 3000, 4000, 5000, 8000, 10000];
const maintenanceCycleOptionValues = (selectedValue) => {
  const selectedKm = Number(selectedValue) || 0;
  return [...new Set([...MAINTENANCE_CYCLE_OPTIONS_KM, selectedKm].filter(Boolean))].sort((a, b) => a - b);
};
const maintenanceCycleWheelHtml = (name, selectedValue) => {
  const selectedKm = Number(selectedValue) || MAINTENANCE_CYCLE_OPTIONS_KM[0];
  return `
    <div class="cycle-wheel-picker js-cycle-wheel-picker" data-name="${name}">
      <input class="js-maintenance-cycle-value" name="${name}" type="hidden" value="${selectedKm}">
      <div class="cycle-wheel-highlight" aria-hidden="true"></div>
      <div class="cycle-wheel-column js-cycle-wheel-column" role="listbox" aria-label="周期距離">
        ${maintenanceCycleOptionValues(selectedKm).map((km) => `<button class="cycle-wheel-option ${km === selectedKm ? "is-selected" : ""}" data-value="${km}" type="button" role="option" aria-selected="${km === selectedKm ? "true" : "false"}">${formatNumber(km, 0)}</button>`).join("")}
      </div>
      <div class="cycle-wheel-unit" aria-hidden="true"><span>kmごと</span></div>
    </div>
  `;
};

const MAINTENANCE_STATUS_ORDER = ["needs_service", "pending_check", "snoozed"];
const MAINTENANCE_STATUS_META = {
  needs_service: { label: "要整備", icon: "circle-alert", className: "needs-service" },
  pending_check: { label: "確認", icon: "eye", className: "pending-check" },
  snoozed: { label: "延期中", icon: "calendar-clock", className: "snoozed" },
  checked_ok: { label: "OK", icon: "check-check", className: "checked-ok" },
  completed: { label: "完了", icon: "badge-check", className: "completed" },
};
const STATUS_ICON_ALIASES = {
  "search-check": "eye",
  "shield-check": "check-check",
  "clock-3": "calendar-clock",
};
const readableStatusIcon = (icon) => STATUS_ICON_ALIASES[icon] || icon;
const DEFAULT_MAINTENANCE_ITEMS = [
  {
    id: "chain-replace",
    bikeId: "new-road",
    part: "chain",
    title: "チェーン交換",
    triggerType: "distance",
    dueKm: 5000,
    currentKm: 5246,
    status: "pending_check",
    checkedAt: null,
    nextCheckKm: null,
    nextCheckDate: null,
    snoozedUntil: null,
    snoozedUntilKm: null,
    completedAt: null,
    note: "",
    intervalKm: 5000,
    lastNotifiedAt: null,
  },
  {
    id: "brake-pad-check",
    bikeId: "aero-rs",
    part: "brake",
    title: "ブレーキパッド確認",
    triggerType: "distance",
    dueKm: 3534,
    currentKm: 3214,
    status: "pending_check",
    checkedAt: null,
    nextCheckKm: null,
    nextCheckDate: null,
    snoozedUntil: null,
    snoozedUntilKm: null,
    completedAt: null,
    note: "",
    intervalKm: 500,
    lastNotifiedAt: null,
  },
  {
    id: "tire-check",
    bikeId: "climb-sl",
    part: "tire",
    title: "タイヤ確認",
    triggerType: "distance",
    dueKm: 1282,
    currentKm: 1128,
    status: "snoozed",
    checkedAt: null,
    nextCheckKm: null,
    nextCheckDate: null,
    snoozedUntil: todayISO(7),
    snoozedUntilKm: null,
    completedAt: null,
    note: "次の週末に確認",
    intervalKm: 5000,
    lastNotifiedAt: null,
  },
  {
    id: "chain-lube",
    bikeId: "new-road",
    part: "chain",
    title: "チェーン洗浄・注油",
    triggerType: "distance",
    dueKm: 5400,
    currentKm: 5246,
    status: "checked_ok",
    checkedAt: todayISO(-1),
    nextCheckKm: 5400,
    nextCheckDate: null,
    snoozedUntil: null,
    snoozedUntilKm: null,
    completedAt: null,
    note: "異音なし",
    intervalKm: 150,
    lastNotifiedAt: null,
  },
  {
    id: "brake-adjust-history",
    bikeId: "new-road",
    part: "brake",
    title: "ブレーキ調整",
    triggerType: "date",
    dueKm: null,
    currentKm: 5246,
    status: "completed",
    checkedAt: null,
    nextCheckKm: null,
    nextCheckDate: "2026-06-05",
    snoozedUntil: null,
    snoozedUntilKm: null,
    completedAt: "2026-05-05",
    note: "状態良好",
    intervalKm: 500,
    lastNotifiedAt: null,
  },
];
const DEFAULT_MAINTENANCE_HISTORY = [
  { id: "hist-brake-20260505", bikeId: "new-road", bikeName: "Termac SL7", part: "brake", title: "ブレーキ調整", date: "2026-05-05", note: "状態良好", cost: { originalAmount: 0, originalCurrency: "JPY", baseAmountJPY: 0, exchangeRateToJPY: 1, date: "2026-05-05" } },
];
const RIDE_CHECK_RECOMMENDATIONS = {
  雨: ["チェーン洗浄", "ブレーキ確認", "タイヤ確認"],
  泥: ["洗車", "駆動系洗浄", "ブレーキ確認", "異音確認"],
  砂利: ["タイヤ傷確認", "ブレーキ確認", "異音確認"],
  高強度: ["チェーン確認", "変速確認", "ボルト緩み確認"],
  ロングライド: ["タイヤ確認", "ブレーキ確認", "チェーン注油"],
  レース: ["駆動系確認", "ブレーキ確認", "消耗品確認"],
  強風: ["ホイール確認", "ブレーキ確認", "ボルト緩み確認"],
};

const DEFAULT_RIDES_DATA = [
  { id: "ride-20250518", bikeId: "new-road", date: "2025-05-18", title: "朝のロングライド", distanceKm: 92.4, duration: "3:42:18", averageSpeedKmh: 24.9, elevationM: 1256, weather: "sun", road: "dry", intensity: "long", location: "奥多摩", tags: ["晴れ", "ロングライド"], memo: "補給のタイミングがよく、後半まで脚が残った。", maintenanceImpact: "長距離走行。チェーン注油とタイヤ摩耗を確認。", maintenanceImpactScore: 2 },
  { id: "ride-20250514", bikeId: "new-road", date: "2025-05-14", title: "ヒルクライム練", distanceKm: 56.7, duration: "2:15:44", averageSpeedKmh: 25.1, elevationM: 1842, weather: "sun", road: "dry", intensity: "hard", location: "都民の森", tags: ["高強度", "登坂"], memo: "インターバル多め。ブレーキの鳴きはなし。", maintenanceImpact: "高負荷。ボルト緩みと変速の確認推奨。", maintenanceImpactScore: 3 },
  { id: "ride-20250511", bikeId: "aero-rs", date: "2025-05-11", title: "グラベルアドベンチャー", distanceKm: 64.3, duration: "2:48:07", averageSpeedKmh: 22.9, elevationM: 987, weather: "wind", road: "gravel", intensity: "long", location: "多摩川河川敷", tags: ["砂利", "強風"], memo: "砂利区間が長く、タイヤに小傷あり。", maintenanceImpact: "砂利走行。タイヤ傷、ブレーキ、異音を確認。", maintenanceImpactScore: 4 },
  { id: "ride-20250507", bikeId: "climb-sl", date: "2025-05-07", title: "リカバリーライド", distanceKm: 32.1, duration: "1:21:36", averageSpeedKmh: 23.6, elevationM: 312, weather: "sun", road: "dry", intensity: "easy", location: "荒川", tags: ["平地"], memo: "軽め。状態良好。", maintenanceImpact: "", maintenanceImpactScore: 0 },
  { id: "ride-20250503", bikeId: "new-road", date: "2025-05-03", title: "雨の耐久ライド", distanceKm: 78.0, duration: "3:28:59", averageSpeedKmh: 22.4, elevationM: 654, weather: "rain", road: "dry", intensity: "hard", location: "三浦半島", tags: ["雨", "高強度"], memo: "後半に雨。帰宅後に拭き上げ済み。", maintenanceImpact: "雨天走行。チェーン洗浄、注油、ブレーキ確認。", maintenanceImpactScore: 5 },
  { id: "ride-20250427", bikeId: "aero-rs", date: "2025-04-27", title: "林道ライド", distanceKm: 45.2, duration: "2:03:11", averageSpeedKmh: 22.0, elevationM: 728, weather: "wind", road: "mud", intensity: "easy", location: "飯能", tags: ["泥", "強風"], memo: "泥はね多め。ダウンチューブ周りに汚れ。", maintenanceImpact: "泥汚れ。洗車、駆動系洗浄、ブレーキ確認。", maintenanceImpactScore: 5 },
];

const DEFAULT_BIKE_INFO = {
  "new-road": {
    id: "new-road", brand: "Specialized", model: "Tarmac SL7", year: 2024, category: "road",
    color: "Matte Black", purchaseDate: "2024-03-12", purchasePriceJPY: 480000,
    frameMaterial: "carbon", mainUse: "long_ride", memo: "レース・ロングライド用",
  },
  "aero-rs": {
    id: "aero-rs", brand: "Canyon", model: "Aeroad CF", year: 2023, category: "road",
    color: "Deep Blue", purchaseDate: "2023-09-22", purchasePriceJPY: 420000,
    frameMaterial: "carbon", mainUse: "race", memo: "高速巡航用",
  },
  "climb-sl": {
    id: "climb-sl", brand: "Giant", model: "TCR Advanced", year: 2022, category: "road",
    color: "Silver", purchaseDate: "2022-06-18", purchasePriceJPY: 280000,
    frameMaterial: "carbon", mainUse: "hill_climb", memo: "軽量クライム用",
  },
};

const COMPONENT_TYPES = [
  ["chain", "チェーン", "link-2", 3000],
  ["brake", "ブレーキ", "disc-3", 500],
  ["tire", "タイヤ", "circle-dot", 5000],
  ["sprocket", "スプロケット", "settings-2", 8000],
  ["cable", "ワイヤー", "cable", 4000],
];

const PART_CATEGORY_META = {
  drivetrain: "ドライブトレイン",
  wheel: "ホイール",
  brake: "ブレーキ",
  cockpit: "コックピット",
};
const PART_CATEGORY_ICON = {
  drivetrain: "settings-2",
  wheel: "circle-dot",
  brake: "disc-3",
  cockpit: "armchair",
};
const PART_STATUS_META = {
  good: { label: "良好", className: "good", icon: "check-circle" },
  needs_check: { label: "確認", className: "needs-check", icon: "eye" },
  caution: { label: "確認", className: "caution", icon: "alert-triangle" },
  replacement_candidate: { label: "交換近い", className: "replacement", icon: "circle-alert" },
  needs_service: { label: "期限超過", className: "needs-service", icon: "circle-alert" },
};
const DETAIL_PARTS = [
  {
    id: "chain",
    category: "drivetrain",
    name: "チェーン",
    brand: "Shimano",
    grade: "Ultegra",
    model: "Ultegra 12s",
    status: "needs_check",
    usageDistanceKm: 2246,
    nextAction: "あと154 kmで注油",
    remainingLabel: "あと154 km",
    lastService: "前回注油 154 km前",
    actionType: "注油記録",
    icon: "link-2",
    installDate: "2026-03-10",
    replacementTarget: "3,000 km",
    memo: "",
  },
  {
    id: "sprocket",
    category: "drivetrain",
    name: "スプロケット",
    brand: "Shimano",
    grade: "Ultegra",
    model: "CS-R8100 11-30T",
    status: "good",
    usageDistanceKm: 2460,
    nextAction: "次回点検まで540 km",
    remainingLabel: "あと540 km",
    lastService: "前回点検 2026/04/22",
    actionType: "点検記録",
    icon: "settings-2",
    installDate: "2026-03-10",
    replacementTarget: "8,000 km",
    memo: "",
  },
  {
    id: "tire",
    category: "wheel",
    name: "タイヤ",
    brand: "Continental",
    grade: "GP Series",
    model: "GP5000",
    status: "caution",
    usageDistanceKm: 3820,
    nextAction: "後輪の摩耗チェック",
    remainingLabel: "摩耗チェック",
    lastService: "前回点検 82日前",
    actionType: "点検記録",
    icon: "circle",
    installDate: "2026-02-18",
    replacementTarget: "5,000 km",
    memo: "",
  },
  {
    id: "wheel",
    category: "wheel",
    name: "ホイール",
    brand: "Roval",
    grade: "Rapide",
    model: "CLX",
    status: "good",
    usageDistanceKm: 5246,
    nextAction: "振れ確認は次回点検でOK",
    remainingLabel: "次回点検",
    lastService: "前回点検 2026/04/10",
    actionType: "点検記録",
    icon: "circle-dot",
    installDate: "2025-11-03",
    replacementTarget: "点検ごと",
    memo: "",
  },
  {
    id: "brake-pad",
    category: "brake",
    name: "ブレーキパッド",
    brand: "Regal",
    grade: "ProStone",
    model: "GX",
    status: "needs_check",
    usageDistanceKm: 2120,
    nextAction: "あと240 kmで点検",
    remainingLabel: "あと240 km",
    lastService: "前回交換 2026/03/10",
    actionType: "点検記録",
    icon: "disc-3",
    installDate: "2026-03-10",
    replacementTarget: "2,500 km",
    memo: "",
  },
  {
    id: "crank",
    category: "drivetrain",
    name: "クランク",
    brand: "Shimano",
    grade: "Ultegra",
    model: "FC-R8100 172.5mm",
    status: "replacement_candidate",
    usageDistanceKm: 5246,
    nextAction: "あと230 kmで状態確認",
    remainingLabel: "あと230 km",
    lastService: "前回点検 2026/05/01",
    actionType: "点検記録",
    icon: "settings-2",
    installDate: "2025-11-03",
    replacementTarget: "状態判断",
    memo: "",
  },
  {
    id: "saddle",
    category: "cockpit",
    name: "サドル",
    brand: "Specialized",
    grade: "Body Geometry",
    model: "Power Comp",
    status: "replacement_candidate",
    usageDistanceKm: 5246,
    nextAction: "表皮とレールの状態確認",
    remainingLabel: "状態確認",
    lastService: "前回点検 2026/02/18",
    actionType: "点検記録",
    icon: "armchair",
    installDate: "2025-11-03",
    replacementTarget: "状態判断",
    memo: "",
  },
  {
    id: "rear-derailleur",
    category: "drivetrain",
    name: "リアディレイラー",
    brand: "Shimano",
    grade: "Ultegra",
    model: "RD-R8150",
    status: "good",
    usageDistanceKm: 5246,
    nextAction: "変速確認は次回点検でOK",
    remainingLabel: "次回点検",
    lastService: "前回点検 2026/04/28",
    actionType: "点検記録",
    icon: "git-branch",
    installDate: "2025-11-03",
    replacementTarget: "状態判断",
    memo: "",
  },
  {
    id: "rotor",
    category: "brake",
    name: "ディスクローター",
    brand: "Shimano",
    grade: "Ultegra",
    model: "RT-CL800",
    status: "good",
    usageDistanceKm: 5246,
    nextAction: "厚み確認は次回点検でOK",
    remainingLabel: "次回点検",
    lastService: "前回点検 2026/04/18",
    actionType: "点検記録",
    icon: "disc",
    installDate: "2025-11-03",
    replacementTarget: "状態判断",
    memo: "",
  },
  {
    id: "handlebar",
    category: "cockpit",
    name: "ハンドル",
    brand: "Specialized",
    grade: "Alloy",
    model: "Compact Road",
    status: "good",
    usageDistanceKm: 5246,
    nextAction: "ボルト緩み確認",
    remainingLabel: "次回点検",
    lastService: "前回点検 2026/05/01",
    actionType: "点検記録",
    icon: "panel-top",
    installDate: "2025-11-03",
    replacementTarget: "状態判断",
    memo: "",
  },
];

const DEFAULT_COMPONENT_STATUS = {
  chain: "pending_check",
  brake: "checked_ok",
  tire: "snoozed",
  sprocket: "checked_ok",
  cable: "completed",
};
const INITIAL_DETAIL_PARTS = DETAIL_PARTS.map((part) => ({ ...part }));

const costViews = {
  all: {
    title: "維持費",
    lead: "",
    active: "全体",
    yearlyLabel: "年間維持費（合計）",
    yearly: "¥46,820",
    perKm: "¥8.92 / km",
    parts: [["チェーン", "¥8,460", "18", "link-2", "soon-meter"], ["ブレーキ", "¥11,780", "25", "disc-3", ""], ["タイヤ", "¥16,420", "35", "circle-dot", "soon-meter"], ["スプロケット", "¥6,560", "14", "settings-2", ""], ["ワイヤー", "¥3,600", "8", "cable", ""]],
    total: "¥46,820",
  },
  "new-road": {
    title: "Termac SL7 の維持費",
    lead: "Termac SL7 単体の維持費を表示しています",
    active: "Termac SL7",
    yearlyLabel: "年間維持費",
    yearly: "¥30,640",
    perKm: "¥5.86 / km",
    parts: [["チェーン", "¥8,460", "28", "link-2", "soon-meter"], ["ブレーキ", "¥6,780", "22", "disc-3", ""], ["タイヤ", "¥12,400", "40", "circle-dot", "soon-meter"], ["スプロケット", "¥2,600", "8", "settings-2", ""], ["ワイヤー", "¥400", "2", "cable", ""]],
    total: "¥30,640",
  },
  "aero-rs": {
    title: "AERO RS の維持費",
    lead: "AERO RS 単体の維持費を表示しています",
    active: "AERO RS",
    yearlyLabel: "年間維持費",
    yearly: "¥18,420",
    perKm: "¥5.73 / km",
    parts: [["ブレーキ", "¥7,200", "39", "disc-3", ""], ["タイヤ", "¥5,880", "32", "circle-dot", "soon-meter"], ["チェーン", "¥3,640", "20", "link-2", ""], ["ワイヤー", "¥1,200", "7", "cable", ""], ["小物", "¥500", "2", "circle-dot", ""]],
    total: "¥18,420",
  },
  "climb-sl": {
    title: "CLIMB SL の維持費",
    lead: "CLIMB SL 単体の維持費を表示しています",
    active: "CLIMB SL",
    yearlyLabel: "年間維持費",
    yearly: "¥12,760",
    perKm: "¥11.31 / km",
    parts: [["タイヤ", "¥6,540", "51", "circle-dot", "soon-meter"], ["スプロケット", "¥2,600", "20", "settings-2", ""], ["ブレーキ", "¥2,180", "17", "disc-3", ""], ["チェーン", "¥1,040", "8", "link-2", ""], ["ワイヤー", "¥400", "4", "cable", ""]],
    total: "¥12,760",
  },
};

const COST_CATEGORIES = [
  ["parts", "パーツ", "settings-2"],
  ["labor", "工賃", "wrench"],
  ["consumables", "消耗品", "droplet"],
  ["tools", "工具", "hammer"],
  ["accessories", "アクセサリー", "badge-plus"],
  ["other", "その他", "circle-dot"],
];
const COST_PART_OPTIONS = [
  ["chain", "チェーン"],
  ["brake", "ブレーキ"],
  ["tire", "タイヤ"],
  ["sprocket", "スプロケット"],
  ["cable", "ワイヤー"],
  ["wheel", "ホイール"],
  ["other", "その他"],
];

const storyboardScreens = [
  { target: "garage", label: "1. ホーム" },
  { target: "detail", label: "2. 自転車詳細" },
  { target: "rides", label: "3. ライド履歴" },
  { target: "entry", label: "4. ライド登録" },
  { target: "maintenance", label: "5. 整備" },
  { target: "costs", label: "6. 維持費" },
];

function bikeRoleClass(role) {
  return role === "メインバイク" ? "blue" : "green";
}

function numberText(value) {
  return String(value || "0").replace(/[^\d.]/g, "") || "0";
}
function optionalNumberText(value) {
  return String(value ?? "").replace(/[^\d.]/g, "");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const UNIT_SETTINGS_KEY = "bikeGarageUnitSettings";
const MAINTENANCE_ITEMS_KEY = "bikeGarageMaintenanceItems";
const MAINTENANCE_HISTORY_KEY = "bikeGarageMaintenanceHistory";
const NOTIFICATION_QUEUE_KEY = "bikeGarageNotificationQueue";
const PREFERRED_BIKE_KEY = "bikeGaragePreferredBike";
const BIKES_STORAGE_KEY = "bikeGarageBikes";
const COMPONENT_STORAGE_KEY = "bikeGarageComponents";
const PARTS_STORAGE_KEY = "bikeGarageParts";
const RIDES_STORAGE_KEY = "bikeGarageRides";
const COSTS_STORAGE_KEY = "bikeGarageCosts";
const NOTIFICATION_SETTINGS_KEY = "bikeGarageNotificationSettings";
const NOTIFICATION_DEVICE_IDS_KEY = "bikeGarageDeviceNotificationIds";
const LAST_BACKUP_KEY = "bikeGarageLastBackupAt";
const GARAGE_NAME_KEY = "bikeGarageName";
const THEME_STORAGE_KEY = "bikeGarageTheme";
const MAINTENANCE_COLLAPSED_KEY = "bikeGarageMaintenanceCollapsed";
const STRAVA_CONNECTION_KEY = "bikeGarageStravaConnection";
const STRAVA_SYNC_STATE_KEY = "bikeGarageStravaSyncState";
const STRAVA_GEAR_MAP_KEY = "bikeGarageStravaGearMap";
const PART_VIEW_MODE_KEY = "bikeGaragePartViewMode";
const DATA_SAVED_AT_KEY = "bikeGarageDataSavedAt";
const AUTO_BACKUPS_KEY = "bikeGarageAutomaticBackups";
const ALBUM_DB_NAME = "bikeGarageAlbum";
const ALBUM_DB_VERSION = 1;
const ALBUM_STORE_NAME = "photos";
const ALBUM_LEGACY_KEY = "bikeGarageAlbumPhotos";
const MAX_AUTO_BACKUPS = 7;
const DEFAULT_GARAGE_NAME = "My Garage";
const APP_STORAGE_KEYS = [
  BIKES_STORAGE_KEY,
  COMPONENT_STORAGE_KEY,
  PARTS_STORAGE_KEY,
  MAINTENANCE_ITEMS_KEY,
  MAINTENANCE_HISTORY_KEY,
  NOTIFICATION_QUEUE_KEY,
  RIDES_STORAGE_KEY,
  COSTS_STORAGE_KEY,
  UNIT_SETTINGS_KEY,
  NOTIFICATION_SETTINGS_KEY,
  NOTIFICATION_DEVICE_IDS_KEY,
  PREFERRED_BIKE_KEY,
  GARAGE_NAME_KEY,
  THEME_STORAGE_KEY,
  MAINTENANCE_COLLAPSED_KEY,
  STRAVA_CONNECTION_KEY,
  STRAVA_SYNC_STATE_KEY,
  STRAVA_GEAR_MAP_KEY,
  PART_VIEW_MODE_KEY,
  DATA_SAVED_AT_KEY,
];
const DEFAULT_UNIT_SETTINGS = {
  distance: "km",
  speed: "km/h",
  weight: "kg",
  currency: "JPY",
  dateFormat: "YYYY/MM/DD",
  applyHistory: true,
};
const DEFAULT_NOTIFICATION_SETTINGS = {
  maintenance: true,
  checkRequest: true,
  postRide: false,
  deliveryTiming: "scheduled",
  notifyTime: "20:00",
};
const DEVICE_NOTIFICATION_CHANNEL_ID = "bike-garage-maintenance";
const DEVICE_NOTIFICATION_SMALL_ICON = "ic_stat_bike_garage";
const DEVICE_NOTIFICATION_COPY_VERSION = 2;
const NOTIFICATION_SETTING_LABELS = {
  maintenance: "整備リマインダー",
  checkRequest: "点検リマインダー",
  postRide: "ライド後チェック",
};
const THEME_OPTIONS = [
  { value: "system", label: "システム設定に合わせる", summary: "システム設定に合わせる" },
  { value: "garage-dark", label: "Garage Dark", summary: "Garage Dark" },
  { value: "calm-white", label: "Calm White", summary: "Calm White" },
];
const normalizeThemeMode = (mode) => ({
  "ダーク": "garage-dark",
  "ライト": "calm-white",
  "システム": "system",
  dark: "garage-dark",
  light: "calm-white",
  system: "system",
  "garage-dark": "garage-dark",
  "calm-white": "calm-white",
}[mode] || "garage-dark");
const themeOptionLabel = (mode) => THEME_OPTIONS.find((option) => option.value === normalizeThemeMode(mode))?.label || "Garage Dark";
const EXCHANGE_RATES_TO_JPY = { JPY: 1, USD: 155, EUR: 170 };
const CURRENCY_SYMBOLS = { JPY: "¥", USD: "$", EUR: "€" };

function kmToMile(value) { return value * 0.621371; }
function mileToKm(value) { return value * 1.60934; }
function kmhToMph(value) { return value * 0.621371; }
function mphToKmh(value) { return value * 1.60934; }
function kgToLb(value) { return value * 2.20462; }
function lbToKg(value) { return value * 0.453592; }
function jpyToCurrency(value, currency) { return value / (EXCHANGE_RATES_TO_JPY[currency] || 1); }
function currencyToJpy(value, currency) { return value * (EXCHANGE_RATES_TO_JPY[currency] || 1); }
function costRecord(originalAmount, originalCurrency = "JPY", date = new Date().toISOString().slice(0, 10)) {
  return {
    originalAmount,
    originalCurrency,
    baseAmountJPY: currencyToJpy(originalAmount, originalCurrency),
    exchangeRateToJPY: EXCHANGE_RATES_TO_JPY[originalCurrency] || 1,
    date,
  };
}
function parseNumber(value) {
  return Number(String(value || "0").replace(/[^\d.-]/g, "")) || 0;
}
function loadUnitSettings() {
  try {
    return { ...DEFAULT_UNIT_SETTINGS, ...JSON.parse(localStorage.getItem(UNIT_SETTINGS_KEY) || "{}") };
  } catch {
    return { ...DEFAULT_UNIT_SETTINGS };
  }
}
function saveUnitSettings(settings) {
  return saveToStorage(UNIT_SETTINGS_KEY, settings);
}
function loadStoredList(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    window.dispatchEvent(new CustomEvent("bike-garage-storage-error", { detail: { key, error } }));
    return false;
  }
}
function saveTextToStorage(key, value) {
  try {
    localStorage.setItem(key, String(value));
    return true;
  } catch (error) {
    window.dispatchEvent(new CustomEvent("bike-garage-storage-error", { detail: { key, error } }));
    return false;
  }
}
function loadStoredObject(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
function saveStoredList(key, value) {
  saveToStorage(key, value);
}

function openAlbumDatabase() {
  if (!window.indexedDB) return Promise.resolve(null);
  return new Promise((resolve) => {
    const request = window.indexedDB.open(ALBUM_DB_NAME, ALBUM_DB_VERSION);
    request.onupgradeneeded = () => request.result.createObjectStore(ALBUM_STORE_NAME, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

function albumDbRequest(mode, operation) {
  return openAlbumDatabase().then((db) => {
    if (!db) return null;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(ALBUM_STORE_NAME, mode);
      const request = operation(transaction.objectStore(ALBUM_STORE_NAME));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }).catch(() => null);
}

function loadAlbumRecords() {
  return albumDbRequest("readonly", (store) => store.getAll()).then((records) => {
    if (Array.isArray(records) && records.length) return records;
    return loadStoredList(ALBUM_LEGACY_KEY, []);
  });
}

function saveAlbumRecord(record) {
  return albumDbRequest("readwrite", (store) => store.put(record));
}

function deleteAlbumRecord(id) {
  return albumDbRequest("readwrite", (store) => store.delete(id));
}

function replaceAlbumRecords(records) {
  const safeRecords = Array.isArray(records) ? records : [];
  saveToStorage(ALBUM_LEGACY_KEY, safeRecords);
  return openAlbumDatabase().then((db) => {
    if (!db) return;
    return new Promise((resolve) => {
      const transaction = db.transaction(ALBUM_STORE_NAME, "readwrite");
      const store = transaction.objectStore(ALBUM_STORE_NAME);
      store.clear();
      safeRecords.forEach((record) => store.put(record));
      transaction.oncomplete = resolve;
      transaction.onerror = resolve;
    });
  });
}
function todayISO(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}
function statusLabel(status) {
  return {
    pending_check: "確認",
    checked_ok: "OK",
    needs_service: "要整備",
    completed: "完了",
    snoozed: "延期中",
  }[status] || "確認";
}
function formatNumber(value, digits = 1) {
  const fixed = Number(value).toFixed(digits);
  return fixed.replace(/\.0$/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function formatDistance(valueKm, settings, digits = 1) {
  const value = settings.distance === "mile" ? kmToMile(valueKm) : valueKm;
  return `${formatNumber(value, digits)} ${settings.distance}`;
}
function formatSpeed(valueKmh, settings, digits = 1) {
  const value = settings.speed === "mph" ? kmhToMph(valueKmh) : valueKmh;
  return `${formatNumber(value, digits)} ${settings.speed}`;
}
function formatWeight(valueKg, settings, digits = 1) {
  const value = settings.weight === "lb" ? kgToLb(valueKg) : valueKg;
  return `${formatNumber(value, digits)} ${settings.weight}`;
}
function formatCurrency(valueJpy, settings, digits) {
  const currency = settings.currency;
  const value = jpyToCurrency(valueJpy, currency);
  const decimals = digits ?? (currency === "JPY" ? 0 : 2);
  return `${CURRENCY_SYMBOLS[currency] || ""}${formatNumber(value, decimals)}`;
}
function formatCostPerDistance(valueJpyPerKm, settings) {
  const distanceFactor = settings.distance === "mile" ? 1.60934 : 1;
  return `${formatCurrency(valueJpyPerKm * distanceFactor, settings, 2)} / ${settings.distance}`;
}
function formatCompactCostPerDistance(valueJpyPerKm, settings) {
  const distanceFactor = settings.distance === "mile" ? 1.60934 : 1;
  return `${formatCurrency(valueJpyPerKm * distanceFactor, settings, 2)}/${settings.distance}`;
}
function formatDisplayDate(baseDate, format = "YYYY/MM/DD") {
  const [year, month, day] = String(baseDate || "").replaceAll("/", "-").split("-");
  if (!year || !month || !day) return baseDate || "";
  if (format === "YYYY-MM-DD") return `${year}-${month}-${day}`;
  if (format === "M月D日") return `${Number(month)}月${Number(day)}日`;
  if (format === "MM/DD/YYYY") return `${month}/${day}/${year}`;
  if (format === "DD/MM/YYYY") return `${day}/${month}/${year}`;
  return `${year}/${month}/${day}`;
}

function setupPhone(phone, initialTarget = "garage") {
  const navButtons = [...phone.querySelectorAll(".nav-button")];
  const bottomNav = phone.querySelector(".bottom-nav");
  const mainNavIndicator = bottomNav?.querySelector(".nav-indicator");
  const mainNavIndicatorShape = mainNavIndicator?.querySelector(".nav-indicator-shape");
  const MAIN_TAB_ORDER = navButtons.map((button) => button.dataset.target).filter(Boolean);
  const mainTabScreens = new Map(MAIN_TAB_ORDER.map((target) => [target, phone.querySelector(`[data-screen="${target}"]`)]));
  let currentBikeId = "new-road";
  let toastTimer;
  let themeMode = normalizeThemeMode(localStorage.getItem(THEME_STORAGE_KEY));
  let reorderDrag = null;
  let detailSwipe = null;
  let costSwipe = null;
  let mainTabSwipe = null;
  let mainTabTransitionTimer = null;
  let mainTabTransitionComplete = null;
  let mainTabHistoryTimer = null;
  let mainNavIndicatorAnimation = null;
  let mainNavIndicatorSettleTimer = null;
  let suppressMainTabClickUntil = 0;
  let suppressMainTabClickTarget = null;
  let unitSettings = loadUnitSettings();
  let rideSortMode = "newest";
  let preferredBikeId = localStorage.getItem(PREFERRED_BIKE_KEY) || "new-road";
  let garageName = localStorage.getItem(GARAGE_NAME_KEY) || DEFAULT_GARAGE_NAME;
  let bikeInfoStore = { ...DEFAULT_BIKE_INFO, ...loadStoredObject(BIKES_STORAGE_KEY, {}) };
  const storedDetailParts = loadStoredList(PARTS_STORAGE_KEY, null);
  if (Array.isArray(storedDetailParts) && storedDetailParts.length) DETAIL_PARTS.splice(0, DETAIL_PARTS.length, ...storedDetailParts);
  let partViewMode = localStorage.getItem(PART_VIEW_MODE_KEY) || "category";
  let partsEditMode = false;
  let bikePhotoCrop = null;
  let albumPhotos = [];
  let albumBikeFilter = "all";
  let albumSearch = "";
  Object.entries(BIKE_IMAGES).forEach(([bikeId, image]) => {
    if (bikes[bikeId]) bikes[bikeId].image = image;
  });
  const storedNewRoad = bikeInfoStore["new-road"];
  if (storedNewRoad && (!storedNewRoad.image || String(storedNewRoad.image).includes(OLD_NEW_ROAD_IMAGE))) {
    bikeInfoStore["new-road"] = { ...storedNewRoad, image: NEW_ROAD_IMAGE };
  }
  Object.entries(bikeInfoStore).forEach(([bikeId, info]) => {
    if (!bikes[bikeId]) return;
    if (info.name) bikes[bikeId].name = info.name;
    if (info.image) bikes[bikeId].image = info.image;
  });
  let bikeComponents = loadStoredList(COMPONENT_STORAGE_KEY, loadStoredList("bikeGarageBikeComponents", []));
  let maintenanceItems = loadStoredList(MAINTENANCE_ITEMS_KEY, DEFAULT_MAINTENANCE_ITEMS);
  let maintenanceHistory = loadStoredList(MAINTENANCE_HISTORY_KEY, DEFAULT_MAINTENANCE_HISTORY);
  let notificationQueue = loadStoredList(NOTIFICATION_QUEUE_KEY, []);
  let deviceNotificationIds = loadStoredList(NOTIFICATION_DEVICE_IDS_KEY, []);
  let ridesData = loadStoredList(RIDES_STORAGE_KEY, DEFAULT_RIDES_DATA);
  let entryState = { mode: "new", rideId: null, bikeId: preferredBikeId || "new-road", weather: "sun", road: "dry", intensity: "easy" };
  let costsData = loadStoredList(COSTS_STORAGE_KEY, []);
  let costViewFilter = "all";
  let costViewMode = "monthly";
  let costViewYear = Number(todayISO().slice(0, 4));
  let costSection = "overview";
  let costAnalysisView = "menu";
  let selectedCostMonth = Number(todayISO().slice(5, 7));
  let selectedCostOverviewMonth = 0;
  let costChartModeMenuOpen = false;
  let costRecordCategoryFilter = "all";
  let costRecordSort = "date-desc";
  let costBreakdownMode = "bike";
  let costRecordFilters = { part: "all", min: "", max: "", month: 0 };
  let recentlyDeletedCost = null;
  let lastCostUndoAction = "";
  let maintenanceStatusFilter = "all";
  let maintenanceBikeFilter = "all";
  const createDefaultMaintenanceCollapsedBlocks = () => new Set();
  let collapsedMaintenanceBlocks = createDefaultMaintenanceCollapsedBlocks();
  let detailHistoryFilter = "all";
  let notificationSettings = { ...DEFAULT_NOTIFICATION_SETTINGS, ...loadStoredObject(NOTIFICATION_SETTINGS_KEY, {}) };
  let actionMenuHandlers = [];
  let pendingDangerConfirm = null;
  let stravaConnection = loadStoredObject(STRAVA_CONNECTION_KEY, null);
  let stravaSyncState = loadStoredObject(STRAVA_SYNC_STATE_KEY, { lastSyncAt: "", lastAfterEpoch: 0, lastResult: null, error: "" });
  let stravaGearMap = loadStoredObject(STRAVA_GEAR_MAP_KEY, {});
  let stravaGearDetails = {};

  const showToast = (message) => {
    const toast = phone.querySelector(".toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
  };

  const albumBikeName = (bikeId) => bikes[bikeId] ? displayBikeName(bikeId, bikes[bikeId].name) : "未分類";
  const albumDateText = (value) => {
    const date = new Date(value || 0);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("ja-JP", { year: "numeric", month: "short", day: "numeric" });
  };
  const albumVisiblePhotos = () => albumPhotos
    .filter((photo) => albumBikeFilter === "all" || photo.bikeId === albumBikeFilter)
    .filter((photo) => {
      if (!albumSearch) return true;
      const haystack = `${photo.memo || ""} ${albumBikeName(photo.bikeId)}`.toLowerCase();
      return haystack.includes(albumSearch.toLowerCase());
    })
    .sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0));

  const renderAlbumFilters = () => {
    const container = phone.querySelector(".js-album-bike-filters");
    if (!container) return;
    if (!bikes[albumBikeFilter] && albumBikeFilter !== "all") albumBikeFilter = "all";
    container.innerHTML = [
      `<button class="album-filter-chip ${albumBikeFilter === "all" ? "active" : ""}" data-album-bike="all" type="button">すべて</button>`,
      ...orderedBikeEntries().map(([id, bike]) => `<button class="album-filter-chip ${albumBikeFilter === id ? "active" : ""}" data-album-bike="${escapeHtml(id)}" type="button">${escapeHtml(displayBikeName(id, bike.name))}</button>`),
    ].join("");
  };

  const renderAlbum = () => {
    const screen = phone.querySelector('[data-screen="album"]');
    if (!screen) return;
    renderAlbumFilters();
    const grid = screen.querySelector(".js-album-grid");
    const empty = screen.querySelector(".album-empty");
    const photos = albumVisiblePhotos();
    const count = screen.querySelector(".js-album-count");
    if (count) count.textContent = `${photos.length}枚`;
    grid.innerHTML = photos.map((photo) => `
      <article class="album-card" data-album-id="${escapeHtml(photo.id)}">
        <button class="album-card-photo js-album-detail" type="button" aria-label="写真を拡大表示">
          <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.memo || albumBikeName(photo.bikeId))}" loading="lazy" decoding="async">
          <span class="album-card-menu js-album-edit" role="button" tabindex="0" aria-label="写真を編集"><i data-lucide="ellipsis"></i></span>
        </button>
        <div class="album-card-body">
          <span class="album-card-bike">${escapeHtml(albumBikeName(photo.bikeId))}</span>
          <span class="album-card-note">${escapeHtml(photo.memo || "メモなし")}</span>
          <time class="album-card-date" datetime="${escapeHtml(photo.addedAt || "")}">${escapeHtml(albumDateText(photo.addedAt))}</time>
        </div>
      </article>
    `).join("");
    empty.hidden = Boolean(photos.length);
    grid.hidden = !photos.length;
    window.lucide?.createIcons();
  };

  const compressAlbumImage = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxDimension = 1600;
        const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", .82));
      };
      image.onerror = reject;
      image.src = String(reader.result || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const persistAlbum = () => replaceAlbumRecords(albumPhotos);

  const addAlbumPhotos = async (files) => {
    const imageFiles = [...(files || [])].filter((file) => file.type.startsWith("image/"));
    if (!imageFiles.length) return showToast("画像ファイルを選択してください");
    const now = Date.now();
    const imported = [];
    for (const [index, file] of imageFiles.entries()) {
      try {
        imported.push({ id: `album-${now}-${index}-${Math.random().toString(16).slice(2)}`, src: await compressAlbumImage(file), bikeId: albumBikeFilter === "all" ? preferredBikeId : albumBikeFilter, memo: "", addedAt: new Date(now + index).toISOString() });
      } catch {
        showToast("写真を読み込めませんでした");
      }
    }
    albumPhotos = [...imported, ...albumPhotos];
    await persistAlbum();
    renderAlbum();
    renderDetailOverview(currentBikeId);
    showToast(`${imported.length}枚の写真を追加しました`);
  };

  const openAlbumDetailSheet = (photo) => {
    if (!photo) return;
    openDynamicSheet("album-detail", "写真", `
      <div class="album-detail-sheet">
        <img class="album-detail-image" src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.memo || albumBikeName(photo.bikeId))}">
        <div class="album-detail-meta"><strong>${escapeHtml(albumBikeName(photo.bikeId))}</strong><span>${escapeHtml(photo.memo || "メモなし")}</span><time>${escapeHtml(albumDateText(photo.addedAt))}</time></div>
        <div class="sheet-actions action-stack"><button class="primary-action js-album-edit-sheet" data-album-id="${escapeHtml(photo.id)}" type="button">写真を編集</button></div>
      </div>
    `, "settings-modal simple-info-sheet");
  };

  const openAlbumEditSheet = (photo) => {
    if (!photo) return;
    openDynamicSheet("album-edit", "写真を編集", `
      <div class="album-edit-sheet" data-album-id="${escapeHtml(photo.id)}">
        <img class="album-edit-preview" src="${escapeHtml(photo.src)}" alt="">
        <label class="form-field"><span>所属バイク</span><select name="albumBikeId"><option value="">未分類</option>${orderedBikeEntries().map(([id, bike]) => `<option value="${escapeHtml(id)}" ${photo.bikeId === id ? "selected" : ""}>${escapeHtml(displayBikeName(id, bike.name))}</option>`).join("")}</select></label>
        <label class="form-field"><span>メモ</span><textarea name="albumMemo" maxlength="120" rows="3" placeholder="例：春の整備後">${escapeHtml(photo.memo || "")}</textarea></label>
        <div class="sheet-actions action-stack"><button class="primary-action js-album-save-edit" type="button">保存</button><button class="danger-action js-album-delete" type="button">この写真を削除</button></div>
      </div>
    `, "settings-modal simple-info-sheet");
  };

  const saveAlbumEdit = async () => {
    const sheet = phone.querySelector(".album-edit-sheet");
    const photo = albumPhotos.find((item) => item.id === sheet?.dataset.albumId);
    if (!photo) return;
    photo.bikeId = sheet.querySelector('[name="albumBikeId"]')?.value || "";
    photo.memo = sheet.querySelector('[name="albumMemo"]')?.value.trim() || "";
    await persistAlbum();
    closeAllSheets();
    renderAlbum();
    renderDetailOverview(currentBikeId);
    showToast("写真を保存しました");
  };

  const deleteAlbumPhoto = async () => {
    const sheet = phone.querySelector(".album-edit-sheet");
    const id = sheet?.dataset.albumId;
    if (!id || !confirm("この写真をアルバムから削除しますか？")) return;
    albumPhotos = albumPhotos.filter((photo) => photo.id !== id);
    await deleteAlbumRecord(id);
    await persistAlbum();
    closeAllSheets();
    renderAlbum();
    renderDetailOverview(currentBikeId);
    showToast("写真を削除しました");
  };

  if (!phone.classList.contains("story-phone") && !window.__bikeGarageStorageErrorListenerAttached) {
    window.__bikeGarageStorageErrorListenerAttached = true;
    window.addEventListener("bike-garage-storage-error", () => {
      showToast("保存容量が不足しています。バックアップ後に不要な写真を整理してください");
    });
  }

  const saveStravaConnection = () => {
    if (stravaConnection) saveToStorage(STRAVA_CONNECTION_KEY, stravaConnection);
    else localStorage.removeItem(STRAVA_CONNECTION_KEY);
    refreshStravaSettingsRows();
  };

  const saveStravaSyncState = () => {
    saveToStorage(STRAVA_SYNC_STATE_KEY, stravaSyncState);
    saveToStorage(STRAVA_GEAR_MAP_KEY, stravaGearMap);
    refreshStravaSettingsRows();
  };

  const stravaAthleteName = () => {
    const athlete = stravaConnection?.athlete || {};
    return [athlete.firstname, athlete.lastname].filter(Boolean).join(" ") || athlete.username || "Strava athlete";
  };

  const stravaHasActivityScope = () => String(stravaConnection?.scope || "").split(/[,\s]+/).includes("activity:read");

  const refreshStravaSettingsRows = () => {
    const connected = Boolean(stravaConnection?.access_token || stravaConnection?.refresh_token);
    const status = phone.querySelector(".connection-status");
    if (status) {
      status.textContent = connected ? "連携済み" : "未連携";
      status.classList.toggle("connected", connected);
    }
    const integrationCopy = phone.querySelector('[data-setting="integration"] p');
    if (integrationCopy) integrationCopy.textContent = connected ? `${stravaAthleteName()} と連携中` : "ライドデータを取り込む";
    const syncCopy = phone.querySelector('[data-setting="strava-sync"] p');
    if (syncCopy) {
      const last = stravaSyncState.lastSyncAt ? new Date(stravaSyncState.lastSyncAt).toLocaleString("ja-JP") : "未実行";
      syncCopy.textContent = `最終同期: ${last}`;
    }
  };

  const stravaReturnTo = () => {
    if (window.Capacitor?.isNativePlatform?.()) return "bikegarage://strava-auth";
    return window.location.href.split("#")[0];
  };

  const stravaApiPost = async (path, data) => {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data || {}),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(payload.message || payload.error || "Strava API error");
      error.payload = payload;
      throw error;
    }
    return payload;
  };

  const connectStrava = async () => {
    try {
      const response = await fetch(`/api/strava/start?return_to=${encodeURIComponent(stravaReturnTo())}`);
      const payload = await response.json();
      if (!response.ok || !payload.authUrl) throw new Error(payload.error || "Strava認可URLを取得できませんでした");
      window.location.href = payload.authUrl;
    } catch (error) {
      showToast(error.message || "Strava連携を開始できませんでした");
    }
  };

  const handleStravaAuthPayload = (payload) => {
    if (!payload) return false;
    if (!payload.ok) {
      stravaSyncState.error = payload.message || "Strava連携に失敗しました";
      saveStravaSyncState();
      showToast("Strava連携に失敗しました");
      return true;
    }
    stravaConnection = payload.connection;
    stravaSyncState.error = "";
    saveStravaConnection();
    saveStravaSyncState();
    showToast("Stravaと連携しました");
    openStravaIntegrationSheet();
    return true;
  };

  const handleStravaAuthUrl = (url) => {
    if (window.__bikeGarageStravaAuthHandled) return false;
    try {
      const parsed = new URL(url, window.location.href);
      const raw = parsed.hash.match(/stravaAuth=([^&]+)/)?.[1];
      if (!raw) return false;
      window.__bikeGarageStravaAuthHandled = true;
      const handled = handleStravaAuthPayload(JSON.parse(decodeURIComponent(raw)));
      if (handled && parsed.href === window.location.href && window.history?.replaceState) {
        window.history.replaceState(window.history.state, "", window.location.href.split("#")[0]);
      }
      return handled;
    } catch {
      return false;
    }
  };

  const ensureStravaAccessToken = async () => {
    if (!stravaConnection?.refresh_token) throw new Error("Stravaと連携してください");
    const expiresAt = Number(stravaConnection.expires_at || 0);
    if (stravaConnection.access_token && expiresAt > Math.floor(Date.now() / 1000) + 3600) return stravaConnection.access_token;
    const token = await stravaApiPost("/api/strava/refresh", { refresh_token: stravaConnection.refresh_token });
    stravaConnection = { ...stravaConnection, ...token };
    saveStravaConnection();
    return stravaConnection.access_token;
  };

  const normalizeStravaText = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9一-龠ぁ-んァ-ヶー]/g, "");
  const stravaRideTypes = new Set(["Ride", "VirtualRide", "MountainBikeRide", "GravelRide", "EBikeRide", "EMountainBikeRide"]);
  const isStravaRideActivity = (activity) => stravaRideTypes.has(activity?.sport_type) || stravaRideTypes.has(activity?.type);

  const fetchStravaGear = async (accessToken, gearId) => {
    if (!gearId) return null;
    if (stravaGearDetails[gearId]) return stravaGearDetails[gearId];
    const payload = await stravaApiPost("/api/strava/gear", { access_token: accessToken, gear_id: gearId });
    stravaGearDetails[gearId] = payload.data || null;
    return stravaGearDetails[gearId];
  };

  const matchBikeByGear = (gear) => {
    const gearName = [gear?.name, gear?.brand_name, gear?.model_name, gear?.description].filter(Boolean).join(" ");
    const normalizedGear = normalizeStravaText(gearName);
    if (!normalizedGear) return "";
    const match = orderedBikeEntries().find(([, bike]) => {
      const bikeName = normalizeStravaText(bike.name);
      return bikeName && (normalizedGear.includes(bikeName) || bikeName.includes(normalizedGear));
    });
    return match?.[0] || "";
  };

  const resolveStravaBikeId = async (accessToken, activity) => {
    const gearId = activity.gear_id || activity.gear?.id || "";
    if (gearId && stravaGearMap[gearId] && bikes[stravaGearMap[gearId]]) return { bikeId: stravaGearMap[gearId], gear: stravaGearDetails[gearId] || null, matched: true };
    const gear = gearId ? await fetchStravaGear(accessToken, gearId).catch(() => null) : null;
    const matchedBikeId = matchBikeByGear(gear || activity.gear);
    if (gearId && matchedBikeId) {
      stravaGearMap[gearId] = matchedBikeId;
      return { bikeId: matchedBikeId, gear, matched: true };
    }
    const fallbackBikeId = bikes[preferredBikeId] ? preferredBikeId : (bikeOrder.find((key) => bikes[key]) || "new-road");
    return { bikeId: fallbackBikeId, gear, matched: false };
  };

  const stravaActivityToRide = async (accessToken, activity) => {
    const mapping = await resolveStravaBikeId(accessToken, activity);
    const distanceKm = Math.round(((Number(activity.distance) || 0) / 1000) * 10) / 10;
    const duration = secondsToDuration(activity.moving_time || activity.elapsed_time || 0);
    const gearId = activity.gear_id || activity.gear?.id || "";
    const gearName = mapping.gear?.name || [mapping.gear?.brand_name, mapping.gear?.model_name].filter(Boolean).join(" ") || activity.gear?.name || "";
    return {
      id: `strava-${activity.id}`,
      bikeId: mapping.bikeId,
      date: String(activity.start_date_local || activity.start_date || "").slice(0, 10) || todayISO(),
      title: activity.name || "Strava Ride",
      distanceKm,
      duration,
      averageSpeedKmh: Math.round((Number(activity.average_speed) || 0) * 3.6 * 10) / 10,
      elevationM: Math.round(Number(activity.total_elevation_gain) || 0),
      weather: "sun",
      road: activity.sport_type === "GravelRide" ? "gravel" : "dry",
      intensity: distanceKm >= 80 ? "long" : "easy",
      location: [activity.location_city, activity.location_state, activity.location_country].filter(Boolean).join(", "),
      tags: ["Strava"],
      memo: "",
      maintenanceImpact: "",
      source: "strava",
      stravaActivityId: String(activity.id),
      stravaGearId: gearId,
      stravaGearName: gearName,
      stravaGearMatched: mapping.matched,
      stravaSportType: activity.sport_type || activity.type || "",
    };
  };

  const applyRideSyncDelta = (previousRide, nextRide) => {
    const oldHours = previousRide ? durationToSeconds(previousRide.duration) / 3600 : 0;
    const newHours = durationToSeconds(nextRide.duration) / 3600;
    if (previousRide?.bikeId && previousRide.bikeId !== nextRide.bikeId) {
      addRideDeltaToBike(previousRide.bikeId, -Number(previousRide.distanceKm || 0), -oldHours);
      addRideDeltaToBike(nextRide.bikeId, Number(nextRide.distanceKm || 0), newHours);
      return;
    }
    addRideDeltaToBike(nextRide.bikeId, Number(nextRide.distanceKm || 0) - Number(previousRide?.distanceKm || 0), newHours - oldHours);
  };

  const syncStravaActivities = async () => {
    if (!stravaConnection) return showToast("Stravaと連携してください");
    try {
      const accessToken = await ensureStravaAccessToken();
      const after = Number(stravaSyncState.lastAfterEpoch || 0);
      const importedAt = new Date().toISOString();
      const activities = [];
      let lastRateLimit = null;
      for (let page = 1; page <= 5; page += 1) {
        const payload = await stravaApiPost("/api/strava/activities", { access_token: accessToken, after, page, per_page: 50 });
        lastRateLimit = payload.rateLimit || null;
        const pageItems = Array.isArray(payload.data) ? payload.data : [];
        activities.push(...pageItems);
        if (pageItems.length < 50) break;
      }
      const cyclingActivities = activities.filter(isStravaRideActivity);
      const incoming = [];
      for (const activity of cyclingActivities) incoming.push(await stravaActivityToRide(accessToken, activity));
      const current = collectRideData().map(normalizeRide);
      const byStravaId = new Map(current.filter((ride) => ride.stravaActivityId).map((ride) => [String(ride.stravaActivityId), ride]));
      let created = 0;
      let updated = 0;
      incoming.forEach((ride) => {
        const previous = byStravaId.get(String(ride.stravaActivityId));
        const nextRide = previous
          ? { ...previous, ...ride, id: previous.id, bikeId: previous.bikeMappingOverride ? previous.bikeId : ride.bikeId, bikeMappingOverride: previous.bikeMappingOverride || false }
          : ride;
        applyRideSyncDelta(previous, nextRide);
        if (previous) {
          const index = current.findIndex((item) => item.id === previous.id);
          if (index >= 0) current[index] = nextRide;
          updated += 1;
        } else {
          current.unshift(nextRide);
          created += 1;
        }
      });
      ridesData = current.map(normalizeRide).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      const newestEpoch = cyclingActivities.reduce((max, activity) => {
        const epoch = Math.floor(new Date(activity.start_date || activity.start_date_local || 0).getTime() / 1000);
        return Number.isFinite(epoch) ? Math.max(max, epoch) : max;
      }, after);
      stravaSyncState = {
        lastSyncAt: importedAt,
        lastAfterEpoch: newestEpoch || after,
        lastResult: { fetched: activities.length, imported: incoming.length, created, updated, rateLimit: lastRateLimit },
        unmatchedGear: incoming.filter((ride) => ride.stravaGearId && !ride.stravaGearMatched).map((ride) => ({ gearId: ride.stravaGearId, gearName: ride.stravaGearName, fallbackBikeId: ride.bikeId })),
        error: "",
      };
      saveStoredList(RIDES_STORAGE_KEY, ridesData);
      saveBikeInfoStore();
      saveMaintenanceState();
      saveComponents();
      saveStravaSyncState();
      renderRideList();
      refreshBikeCards();
      renderMaintenance();
      renderNotifications();
      openStravaSyncSheet();
      showToast(`${created + updated}件のStravaライドを同期しました`);
    } catch (error) {
      stravaSyncState = { ...stravaSyncState, error: error.message || "Strava同期に失敗しました" };
      saveStravaSyncState();
      openStravaSyncSheet();
      showToast("Strava同期に失敗しました");
    }
  };

  const disconnectStrava = async () => {
    if (!stravaConnection) return;
    const accessToken = stravaConnection.access_token;
    stravaConnection = null;
    saveStravaConnection();
    if (accessToken) stravaApiPost("/api/strava/deauthorize", { access_token: accessToken }).catch(() => {});
    closeAllSheets();
    showToast("Strava連携を解除しました");
  };

  const openStravaIntegrationSheet = () => {
    const connected = Boolean(stravaConnection);
    const scopeWarning = connected && !stravaHasActivityScope() ? `<div class="simple-copy warning-copy"><p>activity:read scope が許可されていないため、ライド同期ができません。再連携してください。</p></div>` : "";
    openDynamicSheet("strava-integration", "Strava連携", `
      <div class="strava-sheet">
        <div class="strava-status-card ${connected ? "connected" : ""}">
          <i data-lucide="${connected ? "check-circle-2" : "activity"}"></i>
          <div><h3>${connected ? "連携済み" : "未連携"}</h3><p>${connected ? `${escapeHtml(stravaAthleteName())} と連携中` : "StravaからRide系アクティビティを取り込みます"}</p></div>
        </div>
        ${scopeWarning}
        <div class="sheet-actions action-stack">
          ${connected ? `<button class="primary-action js-strava-sync-now" type="button"><i data-lucide="refresh-cw"></i>今すぐ同期</button><button class="danger-action js-strava-disconnect" type="button">連携を解除</button>` : `<button class="primary-action js-strava-connect" type="button"><i data-lucide="activity"></i>Stravaと連携</button>`}
        </div>
      </div>
    `, "settings-modal simple-info-sheet strava-bottom-sheet");
  };

  const openStravaSyncSheet = () => {
    const result = stravaSyncState.lastResult || {};
    const last = stravaSyncState.lastSyncAt ? new Date(stravaSyncState.lastSyncAt).toLocaleString("ja-JP") : "未実行";
    const unmatched = Array.isArray(stravaSyncState.unmatchedGear) ? stravaSyncState.unmatchedGear : [];
    openDynamicSheet("strava-sync", "データ同期", `
      <div class="strava-sheet">
        <div class="strava-sync-summary">
          <article><span>最終同期</span><strong>${escapeHtml(last)}</strong></article>
          <article><span>取込</span><strong>${Number(result.imported || 0)}件</strong></article>
          <article><span>新規 / 更新</span><strong>${Number(result.created || 0)} / ${Number(result.updated || 0)}</strong></article>
        </div>
        ${stravaSyncState.error ? `<div class="simple-copy warning-copy"><p>${escapeHtml(stravaSyncState.error)}</p></div>` : ""}
        ${unmatched.length ? `<section class="strava-gear-map"><h3>未一致のStrava gear</h3>${unmatched.map((item) => `
          <label class="form-field full"><span>${escapeHtml(item.gearName || item.gearId)}</span><select class="js-strava-gear-map" data-gear-id="${escapeHtml(item.gearId)}">${orderedBikeEntries().map(([id, bike]) => `<option value="${escapeHtml(id)}" ${item.fallbackBikeId === id ? "selected" : ""}>${escapeHtml(bike.name)}</option>`).join("")}</select></label>
        `).join("")}<button class="primary-action js-save-strava-gear-map" type="button">紐付けを保存</button></section>` : ""}
        <div class="sheet-actions action-stack">
          <button class="primary-action js-strava-sync-now" type="button"><i data-lucide="refresh-cw"></i>今すぐ同期</button>
          <button class="danger-action js-close-sheet" type="button">閉じる</button>
        </div>
      </div>
    `, "settings-modal simple-info-sheet strava-bottom-sheet");
  };

  const saveStravaGearMapSelections = () => {
    phone.querySelectorAll(".js-strava-gear-map").forEach((select) => {
      if (select.dataset.gearId && bikes[select.value]) stravaGearMap[select.dataset.gearId] = select.value;
    });
    stravaSyncState.unmatchedGear = [];
    saveStravaSyncState();
    closeAllSheets();
    showToast("Strava gearの紐付けを保存しました");
  };

  const applyBikeImages = () => {
    Object.entries(BIKE_IMAGES).forEach(([bikeId, image]) => {
      const storedImage = bikes[bikeId]?.image || bikeInfoStore[bikeId]?.image || "";
      const resolvedImage = storedImage && !String(storedImage).includes(OLD_NEW_ROAD_IMAGE) ? storedImage : image;
      if (bikes[bikeId]) bikes[bikeId].image = resolvedImage;
      bikeInfoStore[bikeId] = {
        ...(bikeInfoStore[bikeId] || DEFAULT_BIKE_INFO[bikeId] || {}),
        image: resolvedImage,
      };
    });
  };

  const systemPrefersLight = () => window.matchMedia?.("(prefers-color-scheme: light)").matches;

  const applyTheme = (mode = themeMode) => {
    const normalized = normalizeThemeMode(mode);
    themeMode = normalized;
    const useLight = normalized === "calm-white" || (normalized === "system" && systemPrefersLight());
    const resolvedTheme = useLight ? "calm-white" : "garage-dark";
    phone.classList.toggle("theme-light", useLight);
    phone.classList.toggle("theme-calm-white", useLight);
    phone.classList.toggle("theme-garage-dark", !useLight);
    phone.dataset.themeMode = normalized;
    phone.dataset.resolvedTheme = resolvedTheme;
    document.documentElement.dataset.themeMode = normalized;
    document.documentElement.dataset.resolvedTheme = resolvedTheme;
    document.documentElement.style.colorScheme = useLight ? "light" : "dark";
    document.documentElement.style.backgroundColor = useLight ? "#F8FAFC" : "#05070b";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", useLight ? "#F7F6F2" : "#05070b");
    const themeRowCopy = phone.querySelector('[data-setting="theme"] p');
    if (themeRowCopy) themeRowCopy.textContent = "ガレージUIの表示設定";
    const themeRowValue = phone.querySelector('[data-setting="theme"] .settings-value');
    if (themeRowValue) {
      themeRowValue.textContent = normalized === "system" ? "端末設定" : normalized === "calm-white" ? "ライト" : "ダーク";
    }
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  };

  const closeAllSheets = () => {
    phone.querySelectorAll(".bottom-sheet.active").forEach((sheet) => sheet.classList.remove("active"));
    phone.querySelectorAll(".modal-backdrop.active").forEach((backdrop) => {
      backdrop.classList.remove("active");
      setTimeout(() => { backdrop.hidden = true; }, 200);
    });
  };

  const closeTopSheet = () => {
    const sheets = [...phone.querySelectorAll(".bottom-sheet.active")];
    const sheet = sheets.at(-1);
    if (!sheet) return false;
    const sheetName = sheet.dataset.sheet;
    sheet.classList.remove("active");
    const backdrop = phone.querySelector(`.modal-backdrop[data-sheet="${sheetName}"]`);
    if (backdrop) {
      backdrop.classList.remove("active");
      setTimeout(() => { backdrop.hidden = true; }, 200);
    }
    return true;
  };

  const closeBikePhotoViewer = () => {
    const viewer = document.querySelector(".bike-photo-viewer");
    if (!viewer) return false;
    const previousFocus = viewer._previousFocus;
    viewer.classList.remove("active");
    const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
    if (fullscreenElement === viewer) {
      const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
      exitFullscreen?.call(document)?.catch?.(() => {});
    }
    setTimeout(() => {
      viewer.remove();
      previousFocus?.focus?.({ preventScroll: true });
    }, 200);
    return true;
  };

  const openBikePhotoViewer = () => {
    const sourceImage = phone.querySelector(".detail-bike-image");
    if (!sourceImage?.src) return;
    closeBikePhotoViewer();
    const viewer = document.createElement("section");
    viewer.className = "bike-photo-viewer";
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-modal", "true");
    viewer.setAttribute("aria-label", `${sourceImage.alt || "バイク"}の写真`);
    viewer._previousFocus = document.activeElement;

    const closeButton = document.createElement("button");
    closeButton.className = "bike-photo-viewer-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "写真を閉じる");
    closeButton.innerHTML = '<i data-lucide="x"></i>';
    const stage = document.createElement("div");
    stage.className = "bike-photo-viewer-stage";
    const image = document.createElement("img");
    image.src = sourceImage.currentSrc || sourceImage.src;
    image.alt = sourceImage.alt;
    stage.append(image);
    viewer.append(closeButton, stage);
    viewer.addEventListener("click", (event) => {
      if (event.target === viewer || event.target.closest(".bike-photo-viewer-close")) closeBikePhotoViewer();
    });
    const pointers = new Map();
    const photo = { scale: 1, x: 0, y: 0, startX: 0, startY: 0, startScale: 1, startDistance: 0 };
    const clampPhotoPosition = () => {
      const maxX = Math.max(0, (image.offsetWidth * photo.scale - stage.clientWidth) / 2);
      const maxY = Math.max(0, (image.offsetHeight * photo.scale - stage.clientHeight) / 2);
      photo.x = Math.max(-maxX, Math.min(maxX, photo.x));
      photo.y = Math.max(-maxY, Math.min(maxY, photo.y));
    };
    const renderPhotoTransform = () => {
      clampPhotoPosition();
      image.style.setProperty("--photo-scale", String(photo.scale));
      image.style.setProperty("--photo-x", `${photo.x}px`);
      image.style.setProperty("--photo-y", `${photo.y}px`);
    };
    const distanceBetweenPointers = () => {
      const [first, second] = [...pointers.values()];
      return Math.hypot(second.x - first.x, second.y - first.y);
    };
    stage.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      stage.setPointerCapture?.(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        photo.startX = event.clientX - photo.x;
        photo.startY = event.clientY - photo.y;
      } else if (pointers.size === 2) {
        photo.startScale = photo.scale;
        photo.startDistance = distanceBetweenPointers();
      }
    });
    stage.addEventListener("pointermove", (event) => {
      if (!pointers.has(event.pointerId)) return;
      event.preventDefault();
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size >= 2 && photo.startDistance) {
        photo.scale = Math.min(4, Math.max(1, photo.startScale * (distanceBetweenPointers() / photo.startDistance)));
      } else if (pointers.size === 1 && photo.scale > 1) {
        photo.x = event.clientX - photo.startX;
        photo.y = event.clientY - photo.startY;
      }
      renderPhotoTransform();
    });
    const finishPhotoPointer = (event) => {
      pointers.delete(event.pointerId);
      if (pointers.size === 1) {
        const remaining = [...pointers.values()][0];
        photo.startX = remaining.x - photo.x;
        photo.startY = remaining.y - photo.y;
      }
      if (!pointers.size && photo.scale === 1) {
        photo.x = 0;
        photo.y = 0;
        renderPhotoTransform();
      }
    };
    stage.addEventListener("pointerup", finishPhotoPointer);
    stage.addEventListener("pointercancel", finishPhotoPointer);
    stage.addEventListener("wheel", (event) => {
      event.preventDefault();
      photo.scale = Math.min(4, Math.max(1, photo.scale + (event.deltaY < 0 ? .2 : -.2)));
      if (photo.scale === 1) {
        photo.x = 0;
        photo.y = 0;
      }
      renderPhotoTransform();
    }, { passive: false });
    const handleFullscreenChange = () => {
      const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
      if (viewer.isConnected && fullscreenElement !== viewer) {
        viewer.remove();
        viewer._previousFocus?.focus?.({ preventScroll: true });
      }
      if (!viewer.isConnected) document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.body.append(viewer);
    window.lucide?.createIcons();
    const requestFullscreen = viewer.requestFullscreen || viewer.webkitRequestFullscreen;
    requestFullscreen?.call(viewer)?.catch?.(() => {});
    requestAnimationFrame(() => {
      viewer.classList.add("active");
      closeButton.focus({ preventScroll: true });
    });
  };

  const updateFilterChipRows = () => {
    phone.querySelectorAll(".filter-chip-group").forEach((group) => {
      const chips = [...group.querySelectorAll(":scope > .filter-chip")];
      if (chips.length < 2 || !group.clientWidth) return;
      const fitsCurrentRow = () => chips.every((chip) => chip.offsetTop === chips[0].offsetTop);
      group.classList.remove("fit-one-row", "tight-one-row");
      if (fitsCurrentRow()) return;
      group.classList.add("fit-one-row");
      if (fitsCurrentRow()) return;
      group.classList.add("tight-one-row");
      if (fitsCurrentRow()) return;
      group.classList.remove("fit-one-row", "tight-one-row");
    });
  };

  const ensureSheet = (name, title, body, className = "") => {
    phone.querySelector(`.bottom-sheet[data-sheet="${name}"]`)?.remove();
    phone.querySelector(`.modal-backdrop[data-sheet="${name}"]`)?.remove();
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.dataset.sheet = name;
    backdrop.hidden = true;
    const sheet = document.createElement("section");
    sheet.className = `bottom-sheet ${className}`;
    sheet.dataset.sheet = name;
    sheet.innerHTML = `
      <header class="sheet-header">
        <h2>${title}</h2>
        <span></span>
        <button class="icon-button js-close-sheet" type="button" aria-label="閉じる"><i data-lucide="x"></i></button>
      </header>
      ${body}
    `;
    phone.append(backdrop, sheet);
    window.lucide?.createIcons();
    return sheet;
  };

  const openSheet = (name) => {
    const sheet = phone.querySelector(`.bottom-sheet[data-sheet="${name}"]`);
    const backdrop = phone.querySelector(`.modal-backdrop[data-sheet="${name}"]`);
    if (!sheet || !backdrop) return;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add("active");
      sheet.classList.add("active");
      updateFilterChipRows();
    });
  };

  const openDynamicSheet = (name, title, body, className = "") => {
    ensureSheet(name, title, body, className);
    openSheet(name);
  };

  const closeSheet = () => closeAllSheets();

  const openActionMenu = (actions = [], title = "操作") => {
    actionMenuHandlers = actions.map((action) => action.onSelect);
    openDynamicSheet("action-menu", title, `
      <div class="sheet-actions action-stack">
        ${actions.map((action, index) => `
          <button class="settings-row ${action.danger ? "danger-row" : ""} ${action.separatorBefore ? "action-separated" : ""}" data-action-menu-index="${index}" type="button" aria-label="${escapeHtml(action.label || title)}">
            <i data-lucide="${action.icon || "circle"}"></i>
            <div><h3>${escapeHtml(action.label || "")}</h3>${action.description ? `<p>${escapeHtml(action.description)}</p>` : ""}</div>
            <i data-lucide="chevron-right"></i>
          </button>
        `).join("")}
      </div>
    `, "action-menu-sheet");
  };

  const confirmDangerAction = (title, message, actionText, onConfirm, options = {}) => {
    pendingDangerConfirm = typeof onConfirm === "function" ? onConfirm : null;
    const cancelButton = `<button class="primary-action js-close-sheet" type="button">キャンセル</button>`;
    const actionButton = `<button class="danger-action js-confirm-danger-action" type="button">${escapeHtml(actionText)}</button>`;
    openDynamicSheet("danger-confirm", title, `
      <div class="confirm-sheet">
        <p>${escapeHtml(message)}</p>
        <div class="sheet-actions">
          ${options.actionFirst ? `${actionButton}${cancelButton}` : `${cancelButton}${actionButton}`}
        </div>
      </div>
    `, "confirm-sheet");
  };

  const updateUnitSummary = () => {
    const row = phone.querySelector('[data-setting="units"] p');
    const value = phone.querySelector('[data-setting="units"] .settings-value');
    if (row) row.textContent = "距離・重量・通貨の表示";
    if (value) value.textContent = `${unitSettings.distance === "mile" ? "mi" : "km"} / ${CURRENCY_SYMBOLS[unitSettings.currency] || unitSettings.currency}`;
  };

  const updateGarageNameDisplay = () => {
    const displayName = garageName.trim() || DEFAULT_GARAGE_NAME;
    phone.querySelectorAll("[data-garage-name]").forEach((node) => {
      node.textContent = displayName;
    });
    const summary = phone.querySelector('[data-setting="garage-name"] p');
    if (summary) summary.textContent = displayName;
  };

  const rememberBaseText = (element, key, value) => {
    if (!element) return "";
    const attr = `base${key}`;
    if (!element.dataset[attr]) element.dataset[attr] = value ?? element.textContent.trim();
    return element.dataset[attr];
  };

  const formatDistanceText = (text) => {
    const match = String(text || "").match(/(あと|超過|残り)\s*([\d,.]+)\s*km/);
    if (!match) return text;
    return String(text).replace(match[0], `${match[1]} ${formatDistance(parseNumber(match[2]), unitSettings, 0)}`);
  };

  const applyMaintenanceUnits = () => {
    phone.querySelectorAll(".maintenance-item").forEach((item) => {
      const paragraph = item.querySelector("p");
      const strong = item.querySelector("strong");
      if (paragraph) {
        const base = rememberBaseText(paragraph, "Text");
        const distanceMatch = base.match(/(あと|超過)\s*([\d,.]+)\s*km/);
        const doneDateMatch = base.match(/完了日：([\d/-]+)/);
        if (distanceMatch) {
          paragraph.textContent = formatDistanceText(base);
        } else if (doneDateMatch) {
          paragraph.textContent = base.replace(doneDateMatch[1], formatDisplayDate(doneDateMatch[1], unitSettings.dateFormat));
        } else if (base.includes("・")) {
          const parts = base.split("・").map((part) => part.trim());
          const dateIndex = parts.findIndex((part) => /^\d{4}[/-]\d{2}[/-]\d{2}$/.test(part));
          const costIndex = parts.findIndex((part) => part.includes("¥"));
          if (dateIndex >= 0) parts[dateIndex] = formatDisplayDate(parts[dateIndex], unitSettings.dateFormat);
          if (costIndex >= 0) parts[costIndex] = formatCurrency(parseNumber(parts[costIndex]), unitSettings);
          paragraph.textContent = parts.join(" ・ ");
        }
      }
      if (strong) {
        const base = rememberBaseText(strong, "Text");
        const distanceMatch = base.match(/残り\s*([\d,.]+)\s*km/);
        if (distanceMatch) strong.textContent = formatDistanceText(base);
      }
    });
  };

  const applyRideUnits = () => {
    phone.querySelectorAll(".history-card").forEach((card) => {
      const values = card.querySelectorAll("p strong");
      if (values.length >= 3) {
        values[0].textContent = formatDistance(parseNumber(rememberBaseText(values[0], "Km")), unitSettings, 1);
        values[2].textContent = formatSpeed(parseNumber(rememberBaseText(values[2], "Kmh")), unitSettings, 1);
      }
      const time = card.querySelector("time b");
      if (time && card.dataset.date) {
        const [, month, day] = card.dataset.date.split("-");
        if (unitSettings.dateFormat === "YYYY/MM/DD") time.textContent = `${Number(month)}/${Number(day)}`;
        if (unitSettings.dateFormat === "MM/DD/YYYY") time.textContent = `${Number(month)}/${Number(day)}`;
        if (unitSettings.dateFormat === "DD/MM/YYYY") time.textContent = `${Number(day)}/${Number(month)}`;
      }
    });
    const entryDistance = phone.querySelector(".entry-summary article:first-child strong");
    const entrySpeed = phone.querySelector(".entry-summary article:nth-child(3) strong");
    if (entryDistance) entryDistance.textContent = formatDistance(parseNumber(rememberBaseText(entryDistance, "Km")), unitSettings, 1);
    if (entrySpeed) entrySpeed.textContent = formatSpeed(parseNumber(rememberBaseText(entrySpeed, "Kmh")), unitSettings, 1);
  };

  const saveMaintenanceState = () => {
    saveStoredList(MAINTENANCE_ITEMS_KEY, maintenanceItems);
    saveStoredList(MAINTENANCE_HISTORY_KEY, maintenanceHistory);
    saveStoredList(NOTIFICATION_QUEUE_KEY, notificationQueue);
  };

  const localNotificationsPlugin = () => window.Capacitor?.Plugins?.LocalNotifications || window.capacitorLocalNotifications?.LocalNotifications;

  const deviceNotificationsAvailable = () => Boolean(
    !phone.classList.contains("story-phone") &&
    window.Capacitor?.isNativePlatform?.() &&
    localNotificationsPlugin()
  );

  const saveDeviceNotificationIds = () => {
    deviceNotificationIds = deviceNotificationIds
      .filter((record) => record?.key && Number.isFinite(Number(record.id)))
      .slice(-48);
    saveStoredList(NOTIFICATION_DEVICE_IDS_KEY, deviceNotificationIds);
  };

  const notificationNumericId = (key) => {
    const text = String(key || "bike-garage-notification");
    let hash = 0;
    for (let index = 0; index < text.length; index += 1) {
      hash = ((hash * 31) + text.charCodeAt(index)) & 0x7fffffff;
    }
    return hash || 1;
  };

  const notificationPlainText = (value, fallback = "") => String(value || fallback)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const nextDeviceNotificationTime = () => {
    const [hours, minutes] = String(notificationSettings.notifyTime || DEFAULT_NOTIFICATION_SETTINGS.notifyTime)
      .split(":")
      .map((part) => Number(part));
    const at = new Date();
    at.setHours(Number.isFinite(hours) ? hours : 20, Number.isFinite(minutes) ? minutes : 0, 0, 0);
    if (at.getTime() <= Date.now() + 30000) at.setTime(Date.now() + 5000);
    return at;
  };

  const ensureDeviceNotificationPermission = async () => {
    const plugin = localNotificationsPlugin();
    if (!plugin) return false;
    let status = await plugin.checkPermissions?.().catch(() => null);
    if (status?.display !== "granted") {
      status = await plugin.requestPermissions?.().catch(() => null);
    }
    return status?.display === "granted";
  };

  const ensureDeviceNotificationChannel = async () => {
    const plugin = localNotificationsPlugin();
    if (!plugin?.createChannel) return;
    await plugin.createChannel({
      id: DEVICE_NOTIFICATION_CHANNEL_ID,
      name: "Bike Garage",
      description: "整備・点検のリマインダー",
      importance: 4,
      visibility: 1,
      lights: true,
      lightColor: "#26A69A",
      vibration: true,
    }).catch(() => {});
  };

  const cancelDeviceNotifications = async (records) => {
    const plugin = localNotificationsPlugin();
    const notifications = records
      .map((record) => ({ id: Number(record.id) }))
      .filter((record) => Number.isFinite(record.id));
    if (!plugin || !notifications.length) return;
    await plugin.cancel?.({ notifications }).catch(() => {});
    await plugin.removeDeliveredNotifications?.({ notifications }).catch(() => {});
  };

  const syncDeviceNotifications = async () => {
    if (!deviceNotificationsAvailable()) return;
    const deliveryTiming = notificationSettings.deliveryTiming === "immediate" ? "immediate" : "scheduled";
    const notifyTime = notificationSettings.notifyTime || DEFAULT_NOTIFICATION_SETTINGS.notifyTime;
    const scheduleSignature = deliveryTiming === "immediate" ? "immediate" : `scheduled:${notifyTime}`;
    const wantedNotices = notificationQueue.filter((notice) => notice.unread && notificationTypeEnabled(notice.type));
    const wantedKeys = new Set(wantedNotices.map((notice) => notice.id));
    const staleRecords = deviceNotificationIds.filter((record) => (
      !wantedKeys.has(record.key)
      || record.copyVersion !== DEVICE_NOTIFICATION_COPY_VERSION
      || record.scheduleSignature !== scheduleSignature
    ));
    if (staleRecords.length) {
      await cancelDeviceNotifications(staleRecords);
      deviceNotificationIds = deviceNotificationIds.filter((record) => wantedKeys.has(record.key) && !staleRecords.includes(record));
      saveDeviceNotificationIds();
    }

    const scheduledKeys = new Set(deviceNotificationIds.map((record) => record.key));
    const unscheduled = wantedNotices.filter((notice) => !scheduledKeys.has(notice.id));
    if (!unscheduled.length) return;
    if (!await ensureDeviceNotificationPermission()) return;
    await ensureDeviceNotificationChannel();

    const firstAt = deliveryTiming === "scheduled" ? nextDeviceNotificationTime() : null;
    const notifications = unscheduled.map((notice, index) => {
      const id = notificationNumericId(notice.id);
      const scheduleOptions = firstAt ? { schedule: { at: new Date(firstAt.getTime() + (index * 1000)) } } : {};
      return {
        id,
        title: notificationPlainText(notice.title, "Bike Garageからのお知らせ"),
        body: notificationPlainText(notice.body, "整備・点検が必要な項目を確認してください。"),
        ...scheduleOptions,
        channelId: DEVICE_NOTIFICATION_CHANNEL_ID,
        smallIcon: DEVICE_NOTIFICATION_SMALL_ICON,
        extra: {
          target: notice.target || "maintenance",
          notificationId: notice.id,
        },
      };
    });
    await localNotificationsPlugin()?.schedule?.({ notifications });
    deviceNotificationIds = [
      ...deviceNotificationIds.filter((record) => wantedKeys.has(record.key)),
      ...notifications.map((notification, index) => ({
        key: unscheduled[index].id,
        id: notification.id,
        copyVersion: DEVICE_NOTIFICATION_COPY_VERSION,
        scheduleSignature,
      })),
    ];
    saveDeviceNotificationIds();
  };

  let deviceNotificationSyncTimer;
  const queueDeviceNotificationSync = () => {
    if (!deviceNotificationsAvailable()) return;
    clearTimeout(deviceNotificationSyncTimer);
    deviceNotificationSyncTimer = setTimeout(() => {
      syncDeviceNotifications().catch((error) => console.warn("Device notification sync failed:", error));
    }, 250);
  };

  const attachDeviceNotificationListener = () => {
    if (!deviceNotificationsAvailable() || window.__bikeGarageDeviceNotificationListenerAttached) return;
    window.__bikeGarageDeviceNotificationListenerAttached = true;
    localNotificationsPlugin()?.addListener?.("localNotificationActionPerformed", (event) => {
      const notification = event?.notification || {};
      const payload = notification.extra || notification.data || {};
      const notificationId = payload.notificationId;
      if (notificationId) {
        notificationQueue = notificationQueue.map((notice) => notice.id === notificationId ? { ...notice, unread: false } : notice);
        saveMaintenanceState();
        renderNotifications();
      }
      setActiveScreen(payload.target || "maintenance");
    }).catch(() => {
      window.__bikeGarageDeviceNotificationListenerAttached = false;
    });
  };

  const saveMaintenanceCollapsedState = () => {
    localStorage.removeItem(MAINTENANCE_COLLAPSED_KEY);
  };

  const normalizeNotificationSettings = (settings = {}) => {
    const { notifyAtTime: _legacyNotifyAtTime, ...storedSettings } = settings;
    return {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...storedSettings,
      maintenance: settings.maintenance !== false,
      checkRequest: settings.checkRequest !== false,
      postRide: settings.postRide === true,
      deliveryTiming: settings.deliveryTiming === "immediate" ? "immediate" : "scheduled",
      notifyTime: /^\d{2}:\d{2}$/.test(settings.notifyTime || "") ? settings.notifyTime : DEFAULT_NOTIFICATION_SETTINGS.notifyTime,
    };
  };

  const saveNotificationSettings = () => {
    notificationSettings = normalizeNotificationSettings(notificationSettings);
    const saved = saveToStorage(NOTIFICATION_SETTINGS_KEY, notificationSettings);
    queueDeviceNotificationSync();
    return saved;
  };

  const updateNotificationSettingsUi = () => {
    phone.querySelectorAll("[data-notification-setting]").forEach((row) => {
      const key = row.dataset.notificationSetting;
      const enabled = notificationSettings[key] !== false;
      const toggle = row.querySelector(".toggle-switch");
      toggle?.classList.toggle("active", enabled);
      toggle?.setAttribute("aria-checked", enabled ? "true" : "false");
      row.setAttribute("aria-label", `${NOTIFICATION_SETTING_LABELS[key] || "通知"}：${enabled ? "オン" : "オフ"}`);
    });
    const enabledCount = Object.keys(NOTIFICATION_SETTING_LABELS)
      .filter((key) => notificationSettings[key] !== false).length;
    const deliveryTiming = notificationSettings.deliveryTiming === "immediate" ? "immediate" : "scheduled";
    const notifyTime = notificationSettings.notifyTime || DEFAULT_NOTIFICATION_SETTINGS.notifyTime;
    phone.querySelectorAll("[data-notification-timing]").forEach((row) => {
      const selected = row.dataset.notificationTiming === deliveryTiming;
      row.classList.toggle("selected", selected);
      row.setAttribute("aria-pressed", selected ? "true" : "false");
      row.querySelector(".notification-timing-indicator")?.classList.toggle("active", selected);
    });
    phone.querySelectorAll('[data-setting="notify-time"]').forEach((row) => {
      const visible = deliveryTiming === "scheduled";
      row.hidden = !visible;
      row.setAttribute("aria-hidden", visible ? "false" : "true");
    });
    phone.querySelectorAll("[data-notification-summary]").forEach((summary) => {
      summary.textContent = enabledCount ? `${enabledCount}種類オン` : "すべてオフ";
    });
    phone.querySelectorAll("[data-notification-status]").forEach((status) => {
      status.textContent = enabledCount
        ? deliveryTiming === "immediate" ? "確定したらすぐ通知します" : "指定時刻に通知します"
        : "通知はすべてオフです";
    });
    phone.querySelectorAll("[data-notification-next]").forEach((next) => {
      next.textContent = enabledCount
        ? deliveryTiming === "immediate"
          ? `${enabledCount}種類を通知条件の確定時に届けます`
          : `${enabledCount}種類を${notifyTime}ごろ通知します`
        : "通知する内容をオンにすると受け取れます";
    });
    phone.querySelectorAll("[data-notification-time]").forEach((time) => {
      time.textContent = notifyTime;
    });
    phone.querySelectorAll("[data-notification-footnote]").forEach((footnote) => {
      footnote.textContent = deliveryTiming === "immediate"
        ? "通知条件が確定した時点で届けます。"
        : "通知する内容がない日は届きません。";
    });
  };

  const saveBikeInfoStore = () => {
    saveToStorage(BIKES_STORAGE_KEY, collectBikeBackupData());
  };

  const saveComponents = () => {
    saveStoredList(COMPONENT_STORAGE_KEY, bikeComponents);
  };

  const saveDetailParts = () => {
    saveStoredList(PARTS_STORAGE_KEY, DETAIL_PARTS);
    saveTextToStorage(PART_VIEW_MODE_KEY, partViewMode);
  };

  const collectBikeBackupData = () => orderedBikeEntries().map(([id, bike]) => ({
    id,
    ...bike,
    ...(bikeInfoStore[id] || {}),
  }));

  const replaceBikesFromRecords = (records) => {
    if (!Array.isArray(records) || !records.some((record) => record?.id)) return false;
    Object.keys(bikes).forEach((key) => delete bikes[key]);
    bikeOrder = [];
    bikeInfoStore = {};
    records.forEach((record) => {
      if (!record?.id || bikeOrder.includes(record.id)) return;
      const { id, ...rest } = record;
      bikeOrder.push(id);
      bikes[id] = {
        name: rest.name || id,
        type: rest.type || "ロード",
        role: rest.role || "サブバイク",
        roleClass: rest.roleClass || bikeRoleClass(rest.role),
        image: rest.image || rest.imageUrl || (isPresetBike(id) ? DEFAULT_BIKE_IMAGE : EMPTY_BIKE_IMAGE),
        status: rest.status || (isPresetBike(id) ? "良好" : ""),
        statusClass: rest.statusClass || (isPresetBike(id) ? "good" : "muted"),
        monthlyDistance: rest.monthlyDistance || "",
        distance: rest.distance !== undefined ? String(rest.distance) : rest.totalDistanceKm !== undefined ? String(rest.totalDistanceKm) : "",
        hours: rest.hours !== undefined ? String(rest.hours) : rest.totalHours !== undefined ? String(rest.totalHours) : "",
        next: rest.next || "",
        nextSub: rest.nextSub || "",
        yearlyCost: rest.yearlyCost || "",
        costPerKm: rest.costPerKm || "",
        recentCost: rest.recentCost || "",
        topParts: Array.isArray(rest.topParts) ? rest.topParts : [],
      };
      bikeInfoStore[id] = { ...rest };
    });
    return bikeOrder.length > 0;
  };

  const collectRideData = () => {
    return ridesData;
  };

  const collectCostData = () => {
    const normalize = (item) => {
      const categoryMeta = COST_CATEGORIES.find(([value]) => value === item.category);
      const partLabel = item.relatedPart || item.part || (item.category === "parts" ? "パーツ" : "");
      return {
        ...item,
        id: item.id || `cost-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        bikeId: bikes[item.bikeId] ? item.bikeId : (bikeOrder.find((key) => bikes[key]) || "new-road"),
        category: item.category || (item.source === "maintenance" ? "labor" : "parts"),
        categoryLabel: item.categoryLabel || categoryMeta?.[1] || "その他",
        relatedPart: partLabel,
        part: partLabel,
        title: item.title || partLabel || "維持費",
        baseAmountJPY: parseNumber(item.baseAmountJPY ?? item.amount ?? item.originalAmount),
        originalAmount: parseNumber(item.originalAmount ?? item.baseAmountJPY ?? item.amount),
        originalCurrency: item.originalCurrency || "JPY",
        date: item.date || todayISO(),
        memo: item.memo || "",
      };
    };
    if (costsData.length || localStorage.getItem(COSTS_STORAGE_KEY)) return costsData.map(normalize);
    return Object.entries(costViews).filter(([bikeId]) => bikeId !== "all").flatMap(([bikeId, view]) => view.parts.map(([part, amount], index) => normalize({
      id: `${bikeId}-${part}-${index}`,
      bikeId,
      category: "parts",
      relatedPart: part,
      part,
      title: `${part} 整備`,
      baseAmountJPY: parseNumber(amount),
      originalAmount: parseNumber(amount),
      originalCurrency: "JPY",
      date: `2026-${String((index % 6) + 1).padStart(2, "0")}-05`,
      source: "sample",
    })));
  };

  const loadAppData = () => {
    const storedBikes = loadFromStorage(BIKES_STORAGE_KEY, null);
    if (Array.isArray(storedBikes)) {
      replaceBikesFromRecords(storedBikes);
    } else if (storedBikes && typeof storedBikes === "object") {
      bikeInfoStore = { ...DEFAULT_BIKE_INFO, ...storedBikes };
      Object.entries(bikeInfoStore).forEach(([bikeId, info]) => {
        if (bikes[bikeId]) Object.assign(bikes[bikeId], info);
      });
    }
    bikeComponents = loadStoredList(COMPONENT_STORAGE_KEY, bikeComponents);
    const storedParts = loadStoredList(PARTS_STORAGE_KEY, null);
    if (storedParts) DETAIL_PARTS.splice(0, DETAIL_PARTS.length, ...storedParts);
    maintenanceItems = loadStoredList(MAINTENANCE_ITEMS_KEY, maintenanceItems);
    maintenanceHistory = loadStoredList(MAINTENANCE_HISTORY_KEY, maintenanceHistory);
    notificationQueue = loadStoredList(NOTIFICATION_QUEUE_KEY, notificationQueue);
    deviceNotificationIds = loadStoredList(NOTIFICATION_DEVICE_IDS_KEY, deviceNotificationIds);
    ridesData = loadStoredList(RIDES_STORAGE_KEY, ridesData);
    costsData = loadStoredList(COSTS_STORAGE_KEY, collectCostData());
    unitSettings = loadUnitSettings();
    notificationSettings = normalizeNotificationSettings(loadStoredObject(NOTIFICATION_SETTINGS_KEY, {}));
    preferredBikeId = localStorage.getItem(PREFERRED_BIKE_KEY) || "new-road";
    if (!bikes[preferredBikeId]) preferredBikeId = bikeOrder[0] || "new-road";
    garageName = localStorage.getItem(GARAGE_NAME_KEY) || DEFAULT_GARAGE_NAME;
    partViewMode = localStorage.getItem(PART_VIEW_MODE_KEY) || "category";
    stravaConnection = loadStoredObject(STRAVA_CONNECTION_KEY, stravaConnection);
    stravaSyncState = loadStoredObject(STRAVA_SYNC_STATE_KEY, stravaSyncState);
    stravaGearMap = loadStoredObject(STRAVA_GEAR_MAP_KEY, stravaGearMap);
    applyBikeImages();
    loadAlbumRecords().then((records) => {
      albumPhotos = Array.isArray(records) ? records.filter((photo) => photo?.id && photo?.src) : [];
      renderAlbum();
      renderDetailOverview(currentBikeId);
    });
  };

  const saveAppData = () => {
    saveToStorage(BIKES_STORAGE_KEY, collectBikeBackupData());
    saveToStorage(COMPONENT_STORAGE_KEY, bikeComponents);
    saveToStorage(PARTS_STORAGE_KEY, DETAIL_PARTS);
    saveToStorage(MAINTENANCE_ITEMS_KEY, maintenanceItems);
    saveToStorage(MAINTENANCE_HISTORY_KEY, maintenanceHistory);
    saveToStorage(NOTIFICATION_QUEUE_KEY, notificationQueue);
    saveToStorage(NOTIFICATION_DEVICE_IDS_KEY, deviceNotificationIds);
    saveToStorage(RIDES_STORAGE_KEY, collectRideData());
    saveToStorage(COSTS_STORAGE_KEY, collectCostData());
    saveToStorage(UNIT_SETTINGS_KEY, unitSettings);
    saveNotificationSettings();
    saveTextToStorage(PREFERRED_BIKE_KEY, preferredBikeId || "new-road");
    saveTextToStorage(GARAGE_NAME_KEY, garageName.trim() || DEFAULT_GARAGE_NAME);
    if (stravaConnection) saveToStorage(STRAVA_CONNECTION_KEY, stravaConnection);
    else localStorage.removeItem(STRAVA_CONNECTION_KEY);
    saveToStorage(STRAVA_SYNC_STATE_KEY, stravaSyncState);
    saveToStorage(STRAVA_GEAR_MAP_KEY, stravaGearMap);
    saveTextToStorage(PART_VIEW_MODE_KEY, partViewMode);
    saveTextToStorage(DATA_SAVED_AT_KEY, new Date().toISOString());
  };

  const backupPayload = () => ({
    appName: "Bike Garage",
    version: 2,
    exportedAt: new Date().toISOString(),
    data: {
      bikes: collectBikeBackupData(),
      components: bikeComponents,
      parts: DETAIL_PARTS,
      maintenanceItems,
      maintenanceHistory,
      notificationQueue,
      deviceNotificationIds,
      rides: collectRideData(),
      costs: collectCostData(),
      unitSettings,
      notificationSettings,
      preferredBike: preferredBikeId || "new-road",
      garageName: garageName.trim() || DEFAULT_GARAGE_NAME,
      partViewMode,
      stravaSyncState,
      stravaGearMap,
      albumPhotos,
    },
  });

  const saveAutomaticBackup = (reason = "daily") => {
    const payload = { ...backupPayload(), reason };
    let backups = loadStoredList(AUTO_BACKUPS_KEY, []);
    if (reason === "daily") {
      const backupDay = payload.exportedAt.slice(0, 10);
      backups = backups.filter((item) => item?.reason !== "daily" || String(item.exportedAt || "").slice(0, 10) !== backupDay);
    }
    backups.push(payload);
    const saved = saveToStorage(AUTO_BACKUPS_KEY, backups.slice(-MAX_AUTO_BACKUPS));
    if (saved) saveTextToStorage(LAST_BACKUP_KEY, payload.exportedAt);
    return saved;
  };

  const redrawAppData = () => {
    refreshBikeCards();
    setDetailBike(currentBikeId in bikes ? currentBikeId : "new-road");
    renderAlbum();
    setCostView(phone.querySelector(".cost-bike-tabs .active")?.dataset.costFilter || "all");
    renderMaintenance();
    renderNotifications();
    updateEntryBikeChoice();
    updateGarageNameDisplay();
    updateNotificationSettingsUi();
    refreshStravaSettingsRows();
    applyUnitDisplays();
  };

  const resetAppData = () => {
    if (!saveAutomaticBackup("before-reset")) return false;
    APP_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    localStorage.removeItem("bikeGarageBikeComponents");
    Object.keys(bikes).forEach((key) => delete bikes[key]);
    Object.assign(bikes, {
      "new-road": {
        name: "Termac SL7", type: "ロード", role: "メインバイク", roleClass: "blue", image: DEFAULT_BIKE_IMAGE,
        status: "良好", statusClass: "good", monthlyDistance: "214", distance: "5,246", hours: "265",
        next: "チェーン注油", nextSub: "あと 154 km", yearlyCost: "¥30,640", costPerKm: "¥5.86",
        recentCost: "¥3,200", topParts: [["チェーン", "¥8,460"], ["ブレーキ", "¥6,780"], ["タイヤ", "¥12,400"]],
      },
      "aero-rs": {
        name: "AERO RS", type: "ロード", role: "サブバイク", roleClass: "green", image: BIKE_IMAGES["aero-rs"],
        status: "注意", statusClass: "warn", monthlyDistance: "168", distance: "3,214", hours: "158",
        next: "ブレーキ点検", nextSub: "あと 320 km", yearlyCost: "¥18,420", costPerKm: "¥5.73",
        recentCost: "¥4,600", topParts: [["ブレーキ", "¥7,200"], ["タイヤ", "¥5,880"], ["チェーン", "¥3,640"]],
      },
      "climb-sl": {
        name: "CLIMB SL", type: "ロード", role: "サブバイク", roleClass: "muted", image: BIKE_IMAGES["climb-sl"],
        status: "確認", statusClass: "check", monthlyDistance: "86", distance: "1,128", hours: "74",
        next: "タイヤ交換", nextSub: "優先確認", yearlyCost: "¥12,760", costPerKm: "¥11.31",
        recentCost: "¥2,800", topParts: [["タイヤ", "¥6,540"], ["スプロケット", "¥2,600"], ["ブレーキ", "¥2,180"]],
      },
    });
    bikeOrder = ["new-road", "aero-rs", "climb-sl"];
    bikeInfoStore = { ...DEFAULT_BIKE_INFO };
    bikeComponents = [];
    DETAIL_PARTS.splice(0, DETAIL_PARTS.length, ...INITIAL_DETAIL_PARTS.map((part) => ({ ...part })));
    partViewMode = "category";
    partsEditMode = false;
    maintenanceItems = DEFAULT_MAINTENANCE_ITEMS.map((item) => ({ ...item }));
    maintenanceHistory = DEFAULT_MAINTENANCE_HISTORY.map((item) => ({ ...item }));
    notificationQueue = [];
    deviceNotificationIds = [];
    ridesData = [];
    costsData = [];
    unitSettings = { ...DEFAULT_UNIT_SETTINGS };
    notificationSettings = normalizeNotificationSettings();
    preferredBikeId = "new-road";
    garageName = DEFAULT_GARAGE_NAME;
    stravaConnection = null;
    stravaSyncState = { lastSyncAt: "", lastAfterEpoch: 0, lastResult: null, error: "" };
    stravaGearMap = {};
    stravaGearDetails = {};
    albumPhotos = [];
    replaceAlbumRecords([]);
    saveAppData();
    redrawAppData();
    return true;
  };

  const exportBackup = async () => {
    albumPhotos = await loadAlbumRecords() || albumPhotos;
    saveAppData();
    const payload = backupPayload();
    const json = JSON.stringify(payload, null, 2);
    const date = payload.exportedAt.slice(0, 10);
    const fileName = `bike-garage-backup-${date}.json`;
    const filesystem = window.Capacitor?.Plugins?.Filesystem;
    const share = window.Capacitor?.Plugins?.Share;
    if (window.Capacitor?.isNativePlatform?.() && filesystem?.writeFile && share?.share) {
      try {
        const result = await filesystem.writeFile({
          path: fileName,
          data: json,
          directory: "CACHE",
          encoding: "utf8",
        });
        await share.share({
          title: "Bike Garage バックアップ",
          text: "機種変更・復元用のバックアップです。",
          files: [result.uri],
          dialogTitle: "バックアップの保存先を選択",
        });
        saveTextToStorage(LAST_BACKUP_KEY, payload.exportedAt);
        renderBackupSheet();
        showToast("バックアップを共有しました");
        return;
      } catch (error) {
        console.warn("Native backup share failed:", error);
        showToast("バックアップを共有できませんでした");
        return;
      }
    }
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    saveTextToStorage(LAST_BACKUP_KEY, payload.exportedAt);
    renderBackupSheet();
    showToast("バックアップを書き出しました");
  };

  const applyImportedData = (data) => {
    if (Array.isArray(data.bikes)) replaceBikesFromRecords(data.bikes);
    bikeComponents = Array.isArray(data.components) ? data.components : [];
    if (Array.isArray(data.parts)) DETAIL_PARTS.splice(0, DETAIL_PARTS.length, ...data.parts);
    maintenanceItems = Array.isArray(data.maintenanceItems) ? data.maintenanceItems : [];
    maintenanceHistory = Array.isArray(data.maintenanceHistory) ? data.maintenanceHistory : [];
    notificationQueue = Array.isArray(data.notificationQueue) ? data.notificationQueue : [];
    deviceNotificationIds = Array.isArray(data.deviceNotificationIds) ? data.deviceNotificationIds : [];
    ridesData = Array.isArray(data.rides) ? data.rides : [];
    costsData = Array.isArray(data.costs) ? data.costs : [];
    unitSettings = { ...DEFAULT_UNIT_SETTINGS, ...(data.unitSettings || {}) };
    notificationSettings = normalizeNotificationSettings(data.notificationSettings || {});
    preferredBikeId = data.preferredBike || "new-road";
    if (!bikes[preferredBikeId]) preferredBikeId = bikeOrder[0] || "new-road";
    garageName = data.garageName || DEFAULT_GARAGE_NAME;
    partViewMode = data.partViewMode === "list" ? "list" : "category";
    stravaSyncState = data.stravaSyncState || { lastSyncAt: "", lastAfterEpoch: 0, lastResult: null, error: "" };
    stravaGearMap = data.stravaGearMap || {};
    albumPhotos = Array.isArray(data.albumPhotos) ? data.albumPhotos.filter((photo) => photo?.id && photo?.src) : [];
    replaceAlbumRecords(albumPhotos);
    saveAppData();
    redrawAppData();
  };

  const importBackup = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (parsed.appName !== "Bike Garage" || !parsed.data || ![1, 2].includes(parsed.version)) {
          showToast("バックアップファイルを読み込めません");
          return;
        }
        if (!confirm("現在のデータをバックアップ内容で上書きします。よろしいですか？")) return;
        if (!saveAutomaticBackup("before-restore")) {
          showToast("現在のデータを保全できなかったため、復元を中止しました");
          return;
        }
        applyImportedData(parsed.data);
        closeAllSheets();
        showToast("バックアップを復元しました");
      } catch {
        showToast("バックアップファイルを読み込めません");
      }
    };
    reader.onerror = () => showToast("バックアップファイルを読み込めません");
    reader.readAsText(file);
  };

  const ensureBikeComponents = (bikeId) => {
    const bike = bikes[bikeId];
    if (!bike) return [];
    if (!isPresetBike(bikeId) && !bikeComponents.some((component) => component.bikeId === bikeId)) return [];
    const totalKm = parseNumber(bike.distance);
    COMPONENT_TYPES.forEach(([type, name, icon, recommendedKm], index) => {
      const id = `${type}-${bikeId}`;
      if (bikeComponents.some((component) => component.id === id)) return;
      const usageKm = Math.max(120, Math.round((index + 1) * totalKm * 0.09));
      bikeComponents.push({
        id,
        bikeId,
        type,
        name,
        icon,
        currentKm: totalKm,
        installedDistanceKm: Math.max(0, totalKm - usageKm),
        usageKm,
        recommendedKm,
        status: DEFAULT_COMPONENT_STATUS[type] || "checked_ok",
        checkedAt: type === "chain" ? null : todayISO(-index - 1),
        nextCheckKm: null,
        completedAt: type === "cable" ? todayISO(-12) : null,
        snoozedUntil: type === "tire" ? todayISO(7) : null,
        snoozedUntilKm: null,
        memo: "",
      });
    });
    saveComponents();
    return bikeComponents.filter((component) => component.bikeId === bikeId);
  };

  const syncComponentToMaintenance = (component) => {
    const existing = maintenanceItems.find((item) => item.id === component.id);
    const dueKm = component.installedDistanceKm + component.recommendedKm;
    const itemData = {
      id: component.id,
      bikeId: component.bikeId,
      part: component.type,
      title: `${component.name}確認`,
      triggerType: "distance",
      dueKm,
      currentKm: component.currentKm,
      status: component.status,
      checkedAt: component.checkedAt || null,
      nextCheckKm: component.nextCheckKm || null,
      nextCheckDate: null,
      snoozedUntil: component.snoozedUntil || null,
      snoozedUntilKm: component.snoozedUntilKm || null,
      completedAt: component.completedAt || null,
      note: component.memo || "",
      intervalKm: component.recommendedKm,
      lastNotifiedAt: component.status === "checked_ok" ? todayISO() : null,
    };
    if (existing) Object.assign(existing, itemData);
    else maintenanceItems.push(itemData);
    saveMaintenanceState();
  };

  const componentStatusClass = (status) => MAINTENANCE_STATUS_META[status]?.className || "pending-check";

  const formatBikeInfoValue = (key, value) => {
    if (key === "purchaseDate") return formatDisplayDate(value, unitSettings.dateFormat);
    if (key === "purchasePriceJPY") return formatCurrency(Number(value || 0), unitSettings);
    if (key === "totalDistanceKm") return formatDistance(Number(value || 0), unitSettings, 0);
    if (key === "totalHours") return `${formatNumber(Number(value || 0), 0)} h`;
    const maps = {
      category: { road: "ロード", gravel: "グラベル", mtb: "MTB", cross: "クロス", other: "その他" },
      frameMaterial: { carbon: "カーボン", aluminum: "アルミ", steel: "スチール", titanium: "チタン" },
      mainUse: { long_ride: "ロングライド", race: "レース", hill_climb: "ヒルクライム", commute: "通勤", training: "トレーニング" },
    };
    return maps[key]?.[value] || value || "未設定";
  };

  const hasDisplayValue = (value) => value !== "" && value !== null && value !== undefined && !(typeof value === "number" && Number.isNaN(value));
  const optionalInfoRow = (label, rawValue, displayValue = rawValue) => hasDisplayValue(rawValue) ? `<article><span>${label}</span><strong>${displayValue}</strong></article>` : "";
  const blankOption = (label = "選択なし") => `<option value="">${label}</option>`;
  const displayBikeName = (bikeId, fallback = "") => {
    const stored = bikeInfoStore[bikeId]?.name;
    const base = stored !== undefined ? stored : fallback;
    return base || "名称未設定のバイク";
  };
  const isPresetBike = (bikeId) => Object.prototype.hasOwnProperty.call(DEFAULT_BIKE_INFO, bikeId);
  const optionalFallback = (value, fallback = "未設定") => hasDisplayValue(value) ? value : fallback;
  const optionalDistanceDisplay = (value) => hasDisplayValue(value) ? formatDistance(parseNumber(value), unitSettings, 0) : "未設定";
  const optionalHoursDisplay = (value) => hasDisplayValue(value) ? `${formatNumber(parseNumber(value), 0)} <small>h</small>` : "未設定";

  const normalizeMaintenanceStatuses = () => {
    const today = todayISO();
    maintenanceItems.forEach((item) => {
      if (item.status === "checked_ok") {
        const reachedKm = item.nextCheckKm && item.currentKm >= item.nextCheckKm;
        const reachedDate = item.nextCheckDate && today >= item.nextCheckDate;
        if (reachedKm || reachedDate) item.status = "pending_check";
      }
      if (item.status === "snoozed") {
        const reachedKm = item.snoozedUntilKm && item.currentKm >= item.snoozedUntilKm;
        const reachedDate = item.snoozedUntil && today >= item.snoozedUntil;
        if (reachedKm || reachedDate) {
          item.status = "pending_check";
          item.snoozedUntil = null;
          item.snoozedUntilKm = null;
        }
      }
    });
  };

  const notificationTypeEnabled = (type) => {
    if (["needs_service", "periodic_check"].includes(type)) return notificationSettings.maintenance !== false;
    if (type === "pending_check") return notificationSettings.checkRequest !== false;
    if (type === "post_ride_check") return notificationSettings.postRide === true;
    return true;
  };

  const shouldNotifyMaintenanceItem = (item) => {
    if (!["pending_check", "needs_service"].includes(item.status)) return false;
    if (!notificationTypeEnabled(item.status)) return false;
    if (item.lastNotifiedAt === todayISO()) return false;
    return true;
  };

  const maintenanceCheckSubject = (title) => {
    const label = String(title || "").trim();
    return label.replace(/(?:の状態)?確認$/, "").trim() || label || "整備項目";
  };

  const buildMaintenanceNotification = (item) => {
    const bike = bikes[item.bikeId];
    const overKm = item.dueKm ? Math.max(0, item.currentKm - item.dueKm) : 0;
    if (item.status === "needs_service") {
      return {
        id: `service-${item.id}-${todayISO()}`,
        type: "needs_service",
        target: "maintenance",
        title: `「${item.title}」の整備が必要です`,
        body: "整備が済んだら、記録を更新してください。",
        time: "今日",
        color: "red",
        icon: "wrench",
        unread: true,
      };
    }
    const subject = maintenanceCheckSubject(item.title);
    return {
      id: `check-${item.id}-${todayISO()}`,
      type: "pending_check",
      target: "maintenance",
      title: `「${subject}」の状態を確認してください`,
      body: overKm > 0
        ? `交換目安を ${formatDistance(overKm, unitSettings, 0)} 超過しています。整備または交換をご検討ください。`
        : `${bike?.name || "バイク"} の${subject}を点検し、問題なければ「確認OK」にしてください。`,
      time: "今日",
      color: overKm > 0 ? "orange" : "blue",
      icon: "eye",
      unread: true,
    };
  };

  const refreshNotificationQueue = () => {
    normalizeMaintenanceStatuses();
    const existing = new Map(notificationQueue.filter((notice) => notificationTypeEnabled(notice.type)).map((notice) => [notice.id, notice]));
    const periodicId = `periodic-weekly-${todayISO()}`;
    if (notificationTypeEnabled("periodic_check")) {
      const previousNotice = existing.get(periodicId);
      existing.set(periodicId, {
        id: periodicId,
        type: "periodic_check",
        target: "maintenance",
        title: `${garageName.trim() || DEFAULT_GARAGE_NAME} の定期点検`,
        body: "空気圧とブレーキの状態を確認しましょう。",
        time: "今日",
        color: "blue",
        icon: "calendar-check",
        unread: previousNotice?.unread ?? true,
      });
    }
    const latestRide = ridesData.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    if (notificationTypeEnabled("post_ride_check") && latestRide?.date === todayISO()) {
      const rideId = latestRide.id || `${latestRide.date}-${latestRide.title || "ride"}`;
      const postRideId = `post-ride-${rideId}-${todayISO()}`;
      const previousNotice = existing.get(postRideId);
      if (!previousNotice || previousNotice.type === "post_ride_check") {
        existing.set(postRideId, {
          id: postRideId,
          type: "post_ride_check",
          target: "maintenance",
          title: "ライド後のかんたんチェック",
          body: `「${latestRide.title || "今日のライド"}」の後は、タイヤ・ブレーキ・チェーンの状態を確認しましょう。`,
          time: "今日",
          color: "green",
          icon: "clipboard-check",
          unread: previousNotice?.unread ?? true,
        });
      }
    }
    maintenanceItems.forEach((item) => {
      if (!["pending_check", "needs_service"].includes(item.status)) return;
      const notice = buildMaintenanceNotification(item);
      const previousNotice = existing.get(notice.id);
      if (previousNotice) {
        existing.set(notice.id, { ...notice, unread: previousNotice.unread });
        return;
      }
      if (!shouldNotifyMaintenanceItem(item)) return;
      existing.set(notice.id, notice);
      item.lastNotifiedAt = todayISO();
    });
    notificationQueue = [...existing.values()].slice(-12);
    saveMaintenanceState();
  };

  const renderNotifications = () => {
    refreshNotificationQueue();
    const list = phone.querySelector(".notification-list");
    if (!list) return;
    list.innerHTML = notificationQueue.length ? notificationQueue.slice().reverse().map((notice) => `
      <button class="notification-card ${notice.unread ? "unread" : ""} ${notice.color || "blue"}" type="button" data-target="${notice.target || "maintenance"}" data-notification-id="${notice.id}">
        <i data-lucide="${readableStatusIcon(notice.icon) || "bell"}"></i>
        <div><h3>${notice.title}</h3><p>${notice.body}</p><time>${notice.time || "今日"}</time></div>
        <span></span>
        <i data-lucide="chevron-right"></i>
      </button>
    `).join("") : `<div class="simple-copy"><p>現在の通知はありません。</p></div>`;
    phone.querySelector(".js-notification-trigger")?.classList.toggle("has-unread", notificationQueue.some((notice) => notice.unread));
    window.lucide?.createIcons();
    queueDeviceNotificationSync();
  };

  const applyUnitDisplays = () => {
    updateUnitSummary();
    applyRideUnits();
    applyMaintenanceUnits();
    const total = phone.querySelector(".garage-summary article:first-child strong");
    if (total) total.textContent = formatDistance(parseNumber(rememberBaseText(total, "Km")), unitSettings, 0);
    renderRideList();
    renderMaintenance();
    renderNotifications();
    renderDetailOverview(currentBikeId);
    renderDetailHistory(currentBikeId);
    window.lucide?.createIcons();
  };

  let activeScreenTarget = initialTarget;
  const screenHistory = [];

  const syncBrowserHistory = (target, replace = false) => {
    if (!window.history?.pushState) return;
    const state = { bikeGarageScreen: target, bikeId: currentBikeId };
    try {
      if (replace) window.history.replaceState(state, "", location.href);
      else window.history.pushState(state, "", location.href);
    } catch {
      // Some file:// WebViews can reject history writes. Android back still uses the native listener below.
    }
  };

  const mainNavTargetForScreen = (target = activeScreenTarget) => (
    target === "detail" ? "garage" : target === "entry" ? "rides" : target.startsWith("settings-") ? "settings" : target
  );

  const setMainNavButtonState = (target) => {
    navButtons.forEach((button) => {
      const isActive = button.dataset.target === target;
      button.classList.toggle("active", isActive);
      if (isActive) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  };

  const clearMainNavIndicatorAnimation = () => {
    const animation = mainNavIndicatorAnimation;
    mainNavIndicatorAnimation = null;
    animation?.position?.cancel();
    animation?.shape?.cancel();
    bottomNav?.classList.remove("is-tap-switching");
  };

  const clearMainNavIndicatorSettle = () => {
    clearTimeout(mainNavIndicatorSettleTimer);
    mainNavIndicatorSettleTimer = null;
    bottomNav?.classList.remove("is-settling");
  };

  const captureMainNavIndicatorMotion = () => {
    if (!mainNavIndicator || !mainNavIndicatorShape || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return null;
    const indicatorStyles = getComputedStyle(mainNavIndicator);
    const shapeStyles = getComputedStyle(mainNavIndicatorShape);
    const transformValues = indicatorStyles.transform.match(/^matrix\((.+)\)$/)?.[1]?.split(",").map(Number);
    const translateX = transformValues?.[4] || 0;
    const shapeWidth = parseFloat(shapeStyles.width) || parseFloat(indicatorStyles.width) || 56;
    clearMainNavIndicatorAnimation();
    clearMainNavIndicatorSettle();
    bottomNav?.classList.add("is-tap-switching");
    return { translateX, shapeWidth };
  };

  const animateMainNavIndicator = (motion, targetIndex) => {
    if (!mainNavIndicator || !mainNavIndicatorShape || !motion) return;
    const { baseWidth, circleWidth } = mainNavIndicatorMetrics();
    const targetX = baseWidth * targetIndex + (baseWidth - circleWidth) / 2;
    const positionAnimation = mainNavIndicator.animate([
      { transform: `translate3d(${motion.translateX}px, 0, 0)`, offset: 0 },
      { transform: `translate3d(${motion.translateX}px, 0, 0)`, offset: .18 },
      { transform: `translate3d(${targetX}px, 0, 0)`, offset: 1 },
    ], {
      duration: 320,
      easing: "cubic-bezier(.2, .82, .2, 1)",
    });
    const shapeAnimation = mainNavIndicatorShape.animate([
      { width: `${motion.shapeWidth}px`, offset: 0 },
      { width: `${circleWidth}px`, offset: .22 },
      { width: `${circleWidth}px`, offset: .42 },
      { width: `${baseWidth}px`, offset: 1 },
    ], {
      duration: 320,
      easing: "cubic-bezier(.2, .82, .2, 1)",
    });
    const animation = { position: positionAnimation, shape: shapeAnimation };
    mainNavIndicatorAnimation = animation;
    const releaseAnimation = () => {
      if (mainNavIndicatorAnimation !== animation) return;
      mainNavIndicatorAnimation = null;
      bottomNav?.classList.remove("is-tap-switching");
    };
    positionAnimation.addEventListener("finish", releaseAnimation, { once: true });
    positionAnimation.addEventListener("cancel", releaseAnimation, { once: true });
  };

  const mainNavIndicatorMetrics = () => {
    if (!mainNavIndicator || !MAIN_TAB_ORDER.length) return { baseWidth: 1, circleWidth: 1, reducedMotion: false };
    const circleWidth = Math.max(1, parseFloat(getComputedStyle(mainNavIndicator).width));
    const baseWidth = Math.max(circleWidth, navButtons[0]?.getBoundingClientRect().width || circleWidth);
    const reducedMotion = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    return { baseWidth, circleWidth, reducedMotion };
  };

  const mainNavIndicatorShapeWidth = (position, baseWidth, circleWidth, reducedMotion = false) => {
    if (reducedMotion) return baseWidth;
    const distanceFromTab = Math.abs(position - Math.round(position));
    return baseWidth - (baseWidth - circleWidth) * Math.sin(Math.PI * distanceFromTab);
  };

  const setMainNavPosition = (position, { dragging = false, preview = false, metrics = null } = {}) => {
    if (!bottomNav || !MAIN_TAB_ORDER.length) return;
    const boundedPosition = Math.min(MAIN_TAB_ORDER.length - 1, Math.max(0, Number(position) || 0));
    const wasDragging = bottomNav.classList.contains("is-dragging");
    if (dragging) {
      clearMainNavIndicatorAnimation();
      clearMainNavIndicatorSettle();
    }
    if (wasDragging && !dragging && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      bottomNav.classList.add("is-settling");
      bottomNav.classList.remove("is-dragging");
      if (mainNavIndicator) void mainNavIndicator.offsetWidth;
      clearTimeout(mainNavIndicatorSettleTimer);
      mainNavIndicatorSettleTimer = setTimeout(clearMainNavIndicatorSettle, 320);
    }
    const { baseWidth, circleWidth, reducedMotion } = metrics || mainNavIndicatorMetrics();
    const indicatorTranslate = boundedPosition * baseWidth + (baseWidth - circleWidth) / 2;
    const shapeWidth = dragging ? mainNavIndicatorShapeWidth(boundedPosition, baseWidth, circleWidth, reducedMotion) : baseWidth;
    bottomNav.style.setProperty("--nav-indicator-position", boundedPosition.toFixed(3));
    bottomNav.style.setProperty("--nav-indicator-rest-width", `${baseWidth.toFixed(3)}px`);
    bottomNav.style.setProperty("--nav-indicator-translate", `${indicatorTranslate.toFixed(3)}px`);
    bottomNav.style.setProperty("--nav-indicator-shape-width", `${shapeWidth.toFixed(3)}px`);
    bottomNav.classList.toggle("is-dragging", dragging);
    if (preview) setMainNavButtonState(MAIN_TAB_ORDER[Math.round(boundedPosition)]);
  };

  const settleMainNav = (screenTarget = activeScreenTarget) => {
    const navTarget = mainNavTargetForScreen(screenTarget);
    const navIndex = Math.max(0, MAIN_TAB_ORDER.indexOf(navTarget));
    setMainNavButtonState(navTarget);
    setMainNavPosition(navIndex);
  };

  const clearMainTabPageMotion = () => {
    clearTimeout(mainTabTransitionTimer);
    mainTabTransitionTimer = null;
    mainTabTransitionComplete = null;
    phone.classList.remove("main-tab-page-swiping");
    phone.style.removeProperty("--main-tab-settle-duration");
    MAIN_TAB_ORDER.forEach((target) => {
      const screen = mainTabScreens.get(target);
      if (!screen) return;
      screen.classList.remove("main-tab-swipe-page", "main-tab-swipe-animate");
      screen.style.removeProperty("transform");
    });
  };

  const completeMainTabPageTransition = () => {
    if (!mainTabTransitionComplete) return;
    const onComplete = mainTabTransitionComplete;
    clearMainTabPageMotion();
    onComplete();
  };

  const scheduleMainTabHistorySync = (target) => {
    clearTimeout(mainTabHistoryTimer);
    mainTabHistoryTimer = setTimeout(() => {
      mainTabHistoryTimer = null;
      syncBrowserHistory(target);
    }, 220);
  };

  const updateMainTabPageMotion = (swipe, dx) => {
    if (swipe.source !== "screen") return;
    const width = swipe.pageWidth;
    const direction = dx < 0 ? 1 : -1;
    const neighborIndex = swipe.startIndex + direction;
    const hasNeighbor = neighborIndex >= 0 && neighborIndex < MAIN_TAB_ORDER.length;
    const currentScreen = swipe.currentScreen || mainTabScreens.get(MAIN_TAB_ORDER[swipe.startIndex]);
    const neighborScreen = hasNeighbor ? mainTabScreens.get(MAIN_TAB_ORDER[neighborIndex]) : null;
    if (!currentScreen) return;

    if (swipe.neighborScreen && swipe.neighborScreen !== neighborScreen) {
      swipe.neighborScreen.classList.remove("main-tab-swipe-page", "main-tab-swipe-animate");
      swipe.neighborScreen.style.removeProperty("transform");
    }
    const pageX = hasNeighbor ? Math.max(-width, Math.min(width, dx)) : dx * .18;
    phone.classList.add("main-tab-page-swiping");
    currentScreen.classList.add("main-tab-swipe-page");
    currentScreen.style.transform = `translate3d(${pageX}px, 0, 0)`;
    swipe.currentScreen = currentScreen;
    swipe.neighborScreen = neighborScreen;
    swipe.pageDirection = hasNeighbor ? direction : 0;
    if (!neighborScreen) return;
    if (swipe.neighborTarget !== MAIN_TAB_ORDER[neighborIndex]) neighborScreen.scrollTop = 0;
    neighborScreen.classList.add("main-tab-swipe-page");
    neighborScreen.style.transform = `translate3d(${pageX + direction * width}px, 0, 0)`;
    swipe.neighborTarget = MAIN_TAB_ORDER[neighborIndex];
  };

  const animateMainTabPageSettle = (swipe, targetIndex, onComplete) => {
    if (swipe.source !== "screen" || !swipe.currentScreen) return false;
    const width = swipe.pageWidth;
    const direction = targetIndex - swipe.startIndex;
    const completesSwitch = direction !== 0 && swipe.neighborScreen && swipe.neighborTarget === MAIN_TAB_ORDER[targetIndex];
    const settleDuration = swipe.releaseVelocity >= 1.2 ? 120 : swipe.releaseVelocity >= .7 ? 180 : 280;
    phone.style.setProperty("--main-tab-settle-duration", `${settleDuration}ms`);
    swipe.currentScreen.classList.add("main-tab-swipe-animate");
    swipe.neighborScreen?.classList.add("main-tab-swipe-animate");
    void swipe.currentScreen.offsetWidth;
    swipe.currentScreen.style.transform = `translate3d(${completesSwitch ? -direction * width : 0}px, 0, 0)`;
    if (swipe.neighborScreen) {
      const restingX = completesSwitch ? 0 : (swipe.pageDirection || direction || 1) * width;
      swipe.neighborScreen.style.transform = `translate3d(${restingX}px, 0, 0)`;
    }
    mainTabTransitionComplete = onComplete;
    mainTabTransitionTimer = setTimeout(completeMainTabPageTransition, settleDuration + 10);
    return true;
  };

  const startMainTabSwipe = (event) => {
    const startedOnNav = Boolean(event.target.closest(".bottom-nav"));
    completeMainTabPageTransition();
    if (!event.isPrimary || event.button > 0 || !bottomNav || !MAIN_TAB_ORDER.includes(activeScreenTarget)) return false;
    if (phone.querySelector(".bottom-sheet.active, .modal-backdrop.active")) return false;
    // Main sections can only be changed from the bottom tab bar.
    if (!startedOnNav) return false;

    const startIndex = Math.max(0, MAIN_TAB_ORDER.indexOf(activeScreenTarget));
    const navRect = bottomNav.getBoundingClientRect();
    const cellWidth = Math.max(1, (navRect.width - 16) / MAIN_TAB_ORDER.length);
    const navMetrics = mainNavIndicatorMetrics();
    const initialPosition = Math.min(MAIN_TAB_ORDER.length - 1, Math.max(0, (event.clientX - navRect.left - 8) / cellWidth - .5));
    mainTabSwipe = {
      pointerId: event.pointerId,
      source: "nav",
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      startIndex,
      initialPosition,
      position: initialPosition,
      cellWidth,
      navMetrics,
      previewIndex: startIndex,
      horizontal: false,
      moved: false,
      startedAt: performance.now(),
      startTarget: event.target instanceof Element ? event.target : null,
    };
    return true;
  };

  const updateMainTabSwipe = (event) => {
    if (!mainTabSwipe || mainTabSwipe.pointerId !== event.pointerId) return;
    const coalescedEvents = event.getCoalescedEvents?.();
    const latestEvent = coalescedEvents?.length ? coalescedEvents[coalescedEvents.length - 1] : event;
    const dx = latestEvent.clientX - mainTabSwipe.startX;
    const dy = latestEvent.clientY - mainTabSwipe.startY;
    mainTabSwipe.lastX = latestEvent.clientX;
    mainTabSwipe.lastY = latestEvent.clientY;
    if (!mainTabSwipe.horizontal) {
      if (Math.hypot(dx, dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.05) {
        mainTabSwipe = null;
        settleMainNav();
        return;
      }
      mainTabSwipe.horizontal = true;
      mainTabSwipe.moved = true;
      phone.setPointerCapture?.(event.pointerId);
    }
    event.preventDefault();
    const rawPosition = mainTabSwipe.source === "nav"
      ? mainTabSwipe.initialPosition + dx / mainTabSwipe.cellWidth
      : mainTabSwipe.startIndex - dx / mainTabSwipe.pageWidth;
    mainTabSwipe.position = Math.min(MAIN_TAB_ORDER.length - 1, Math.max(0, rawPosition));
    const previewIndex = Math.round(mainTabSwipe.position);
    const previewChanged = previewIndex !== mainTabSwipe.previewIndex;
    mainTabSwipe.previewIndex = previewIndex;
    setMainNavPosition(mainTabSwipe.position, { dragging: true, preview: previewChanged, metrics: mainTabSwipe.navMetrics });
    updateMainTabPageMotion(mainTabSwipe, dx);
  };

  const finishMainTabSwipe = (event, cancelled = false) => {
    if (!mainTabSwipe || mainTabSwipe.pointerId !== event.pointerId) return false;
    const swipe = mainTabSwipe;
    mainTabSwipe = null;
    phone.releasePointerCapture?.(event.pointerId);
    if (event.type === "pointerup" && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
      swipe.lastX = event.clientX;
      swipe.lastY = event.clientY;
    }
    if (!cancelled && !swipe.horizontal) {
      const finalDx = swipe.lastX - swipe.startX;
      const finalDy = swipe.lastY - swipe.startY;
      if (Math.hypot(finalDx, finalDy) >= 7 && Math.abs(finalDy) <= Math.abs(finalDx) * 1.05) {
        swipe.horizontal = true;
        swipe.moved = true;
        const rawPosition = swipe.source === "nav"
          ? swipe.initialPosition + finalDx / swipe.cellWidth
          : swipe.startIndex - finalDx / swipe.pageWidth;
        swipe.position = Math.min(MAIN_TAB_ORDER.length - 1, Math.max(0, rawPosition));
        setMainNavPosition(swipe.position, { dragging: true, preview: true, metrics: swipe.navMetrics });
        updateMainTabPageMotion(swipe, finalDx);
      }
    }
    if (!swipe.horizontal || !swipe.moved) {
      settleMainNav();
      return false;
    }

    let targetIndex = swipe.startIndex;
    if (!cancelled && swipe.source === "nav") {
      targetIndex = Math.round(swipe.position);
    } else if (!cancelled) {
      const dx = swipe.lastX - swipe.startX;
      const elapsed = Math.max(1, performance.now() - swipe.startedAt);
      swipe.releaseVelocity = Math.abs(dx / elapsed);
      const crossedDistance = Math.abs(dx) >= Math.min(54, swipe.pageWidth * .14);
      const hasFlickVelocity = swipe.releaseVelocity >= .42 && Math.abs(dx) >= 16;
      if (crossedDistance || hasFlickVelocity) targetIndex = swipe.startIndex + (dx < 0 ? 1 : -1);
    }
    targetIndex = Math.min(MAIN_TAB_ORDER.length - 1, Math.max(0, targetIndex));
    const target = MAIN_TAB_ORDER[targetIndex];
    suppressMainTabClickUntil = performance.now() + (swipe.source === "screen" ? 700 : 450);
    suppressMainTabClickTarget = swipe.startTarget;
    if (target === "costs" && costViewFilter !== "all") setCostView("all");
    if (swipe.source === "screen") {
      setMainNavButtonState(target);
      setMainNavPosition(targetIndex);
      if (target !== activeScreenTarget) {
        setActiveScreen(target, {
          skipMainNavAnimation: true,
          preserveMainTabPageMotion: true,
          updateHistory: false,
          skipMainNavSettle: true,
          skipSheetClose: true,
          skipScreenScrollReset: true,
        });
        scheduleMainTabHistorySync(target);
      }
      if (animateMainTabPageSettle(swipe, targetIndex, () => settleMainNav(target))) return true;
    }
    if (target !== activeScreenTarget) setActiveScreen(target, { skipMainNavAnimation: true });
    else settleMainNav();
    return true;
  };

  const setActiveScreen = (target, options = {}) => {
    const {
      track = true,
      updateHistory = true,
      replaceHistory = false,
      keepEntryState = false,
      skipEntryConfirm = false,
      skipMainNavAnimation = false,
      preserveMainTabPageMotion = false,
      skipMainNavSettle = false,
      skipSheetClose = false,
      skipScreenScrollReset = false,
    } = options;
    if (updateHistory && mainTabHistoryTimer) {
      clearTimeout(mainTabHistoryTimer);
      mainTabHistoryTimer = null;
    }
    if (!preserveMainTabPageMotion) clearMainTabPageMotion();
    const nextScreen = phone.querySelector(`[data-screen="${target}"]`);
    if (!nextScreen) return;
    const previousMainNavTarget = mainNavTargetForScreen(activeScreenTarget);
    const nextMainNavTarget = mainNavTargetForScreen(target);
    const shouldAnimateMainNav = !skipMainNavAnimation
      && MAIN_TAB_ORDER.includes(previousMainNavTarget)
      && MAIN_TAB_ORDER.includes(nextMainNavTarget)
      && previousMainNavTarget !== nextMainNavTarget;
    const resetMaintenanceBlocks = target === "maintenance" && (activeScreenTarget !== "maintenance" || !nextScreen.classList.contains("active"));
    if (!skipEntryConfirm && activeScreenTarget === "entry" && target !== "entry" && isEntryDirty()) {
      if (!confirm("未保存の入力があります。閉じてもよろしいですか？")) return;
      entryState.initialSignature = "";
    }
    const mainNavTapMotion = shouldAnimateMainNav ? captureMainNavIndicatorMotion() : null;
    if (track && activeScreenTarget && activeScreenTarget !== target) {
      screenHistory.push(activeScreenTarget);
      if (screenHistory.length > 30) screenHistory.shift();
    }
    activeScreenTarget = target;
    phone.dataset.activeScreen = target;
    if (resetMaintenanceBlocks) {
      collapsedMaintenanceBlocks = createInitialMaintenanceCollapsedBlocks();
      renderMaintenance();
    }
    if (target === "entry") {
      if (!keepEntryState) prepareRideEntry();
      renderRideEntry();
    }
    if (target === "settings-bike-management") renderSettingsBikeManagementScreen();
    if (target === "settings-bike-edit") renderSettingsBikeEditScreen(currentBikeId);
    if (target === "settings-part-cycles") renderSettingsPartCyclesScreen();
    if (target === "settings-units") renderSettingsUnitsScreen();
    if (target === "settings-theme") renderSettingsThemeScreen();
    if (target === "album") renderAlbum();
    if (!skipSheetClose) closeAllSheets();
    [...phone.querySelectorAll(".screen")].forEach((screen) => {
      screen.classList.toggle("active", screen === nextScreen);
      if (screen === nextScreen && !skipScreenScrollReset) screen.scrollTop = 0;
    });
    if (!skipMainNavSettle) settleMainNav(target);
    if (mainNavTapMotion) animateMainNavIndicator(mainNavTapMotion, MAIN_TAB_ORDER.indexOf(nextMainNavTarget));
    if (updateHistory) syncBrowserHistory(target, replaceHistory);
  };

  const handleBackNavigation = () => {
    if (closeBikePhotoViewer()) return;
    if (closeTopSheet()) return;
    const previousScreen = screenHistory.pop();
    if (previousScreen) {
      setActiveScreen(previousScreen, { track: false, updateHistory: false });
      return;
    }
    if (activeScreenTarget !== "garage") {
      setActiveScreen("garage", { track: false, updateHistory: false });
      return;
    }
    window.Capacitor?.Plugins?.App?.exitApp?.();
  };

  window.addEventListener("popstate", (event) => {
    const target = event.state?.bikeGarageScreen;
    if (target && phone.querySelector(`[data-screen="${target}"]`)) {
      setActiveScreen(target, { track: false, updateHistory: false });
      return;
    }
    handleBackNavigation();
  });

  const capacitorAppPlugin = window.Capacitor?.Plugins?.App || window.capacitorApp?.App;
  capacitorAppPlugin?.addListener?.("backButton", () => {
    handleBackNavigation();
  });
  capacitorAppPlugin?.addListener?.("appUrlOpen", (event) => {
    if (event?.url) handleStravaAuthUrl(event.url);
  });
  handleStravaAuthUrl(window.location.href);

  const orderedBikeEntries = () => bikeOrder
    .filter((key) => bikes[key])
    .map((key) => [key, bikes[key]])
    .sort((a, b) => (a[1]?.status === "sold" ? 1 : 0) - (b[1]?.status === "sold" ? 1 : 0));

  const renderBikeFilterTabs = ({ activeKey = "all", allAttribute, bikeAttribute, includeCommon = false }) => {
    const entries = includeCommon
      ? [["common", { name: "共通費" }], ...orderedBikeEntries()]
      : orderedBikeEntries();
    const chipState = (key) => `aria-pressed="${activeKey === key ? "true" : "false"}"`;
    const allButton = `<button class="${activeKey === "all" ? "active" : ""}" ${allAttribute}="all" data-bike-filter-static="true" type="button" ${chipState("all")}>全体</button>`;
    const entryLabel = ([bikeId, bike]) => bikeId === "common" ? "共通費" : displayBikeName(bikeId, bike.name);
    const bikeButton = (entry) => `<button class="${activeKey === entry[0] ? "active" : ""}" ${bikeAttribute}="${escapeHtml(entry[0])}" data-bike-filter-item="${escapeHtml(entry[0])}" type="button" ${chipState(entry[0])}>${escapeHtml(entryLabel(entry))}</button>`;
    const menuButton = (entry) => `<button class="${activeKey === entry[0] ? "active" : ""}" ${bikeAttribute}="${escapeHtml(entry[0])}" data-bike-filter-menu-item="${escapeHtml(entry[0])}" type="button" ${chipState(entry[0])} hidden>${escapeHtml(entryLabel(entry))}</button>`;
    return `
      ${allButton}
      ${entries.map(bikeButton).join("")}
      <span class="bike-filter-overflow" hidden>
        <button class="bike-filter-more" type="button" aria-label="さらに表示">+0</button>
        <span class="bike-filter-menu">
          ${entries.map(menuButton).join("")}
        </span>
      </span>
    `;
  };

  let bikeFilterLayoutFrame = 0;
  const layoutBikeFilterTabs = (bar) => {
    const allButton = bar.querySelector(":scope > [data-bike-filter-static]");
    const bikeButtons = [...bar.querySelectorAll(":scope > [data-bike-filter-item]")];
    const overflow = bar.querySelector(":scope > .bike-filter-overflow");
    const moreButton = overflow?.querySelector(".bike-filter-more");
    const menuButtons = [...(overflow?.querySelectorAll("[data-bike-filter-menu-item]") || [])];
    if (!allButton || !overflow || !moreButton || !bikeButtons.length) return;

    bikeButtons.forEach((button) => { button.hidden = false; });
    menuButtons.forEach((button) => { button.hidden = true; });
    overflow.hidden = true;
    overflow.style.visibility = "hidden";
    overflow.classList.remove("is-open");

    const availableWidth = Math.floor(bar.clientWidth);
    if (!availableWidth) {
      overflow.style.visibility = "";
      return;
    }

    const styles = getComputedStyle(bar);
    const gap = parseFloat(styles.columnGap || styles.gap) || 0;
    const widthOf = (element) => Math.ceil(element.getBoundingClientRect().width);
    const allWidth = widthOf(allButton);
    const bikeWidths = bikeButtons.map(widthOf);
    const allVisibleWidth = allWidth + bikeWidths.reduce((sum, width) => sum + width, 0) + gap * bikeButtons.length;

    if (allVisibleWidth <= availableWidth) {
      overflow.style.visibility = "";
      return;
    }

    overflow.hidden = false;
    moreButton.textContent = `+${bikeButtons.length}`;
    const moreWidth = widthOf(overflow);
    let visibleCount = 0;
    let visibleBikeWidth = 0;

    for (let index = 0; index < bikeButtons.length - 1; index += 1) {
      const nextWidth = visibleBikeWidth + bikeWidths[index];
      const nextCount = index + 1;
      const totalWidth = allWidth + nextWidth + moreWidth + gap * (nextCount + 1);
      if (totalWidth > availableWidth) break;
      visibleBikeWidth = nextWidth;
      visibleCount = nextCount;
    }

    const hiddenIds = new Set();
    bikeButtons.forEach((button, index) => {
      const hidden = index >= visibleCount;
      button.hidden = hidden;
      if (hidden) hiddenIds.add(button.dataset.bikeFilterItem);
    });
    menuButtons.forEach((button) => {
      button.hidden = !hiddenIds.has(button.dataset.bikeFilterMenuItem);
    });
    moreButton.textContent = `+${hiddenIds.size}`;
    moreButton.classList.toggle("active", menuButtons.some((button) => !button.hidden && button.classList.contains("active")));
    overflow.hidden = hiddenIds.size === 0;
    overflow.style.visibility = "";
  };
  const layoutAllBikeFilterTabs = () => {
    phone.querySelectorAll(".cost-bike-tabs, .maintenance-bike-tabs").forEach(layoutBikeFilterTabs);
  };
  const scheduleBikeFilterLayout = () => {
    cancelAnimationFrame(bikeFilterLayoutFrame);
    bikeFilterLayoutFrame = requestAnimationFrame(layoutAllBikeFilterTabs);
  };

  const costCategoryMeta = (category) => COST_CATEGORIES.find(([value]) => value === category) || COST_CATEGORIES.at(-1);
  const costPartLabel = (part) => COST_PART_OPTIONS.find(([value, label]) => value === part || label === part)?.[1] || part || "未分類";
  const costAmount = (item) => parseNumber(item.baseAmountJPY ?? item.amount ?? item.originalAmount);
  const costDateYear = (item) => Number(String(item.date || "").slice(0, 4)) || costViewYear;
  const costDateMonth = (item) => Number(String(item.date || "").slice(5, 7)) || 1;
  const filteredCostItems = (includeYear = true) => collectCostData()
    .filter((item) => costViewFilter === "all" || item.bikeId === costViewFilter)
    .filter((item) => !includeYear || costDateYear(item) === costViewYear);
  const sumCostItems = (items) => items.reduce((sum, item) => sum + costAmount(item), 0);
  const activeCostBikeName = () => costViewFilter === "all" ? "全体" : costBikeLabel(costViewFilter);
  const costBikeLabel = (bikeId) => bikeId === "common" ? "共通費" : displayBikeName(bikeId, bikes[bikeId]?.name);
  const costDistanceKm = () => {
    const entries = costViewFilter === "all" ? orderedBikeEntries() : [[costViewFilter, bikes[costViewFilter]]];
    return entries.reduce((sum, [, bike]) => sum + parseNumber(bike?.distance), 0);
  };
  const aggregateCostMap = (items, keyFn) => {
    const totals = new Map();
    items.forEach((item) => {
      const key = keyFn(item);
      totals.set(key, (totals.get(key) || 0) + costAmount(item));
    });
    return [...totals.entries()].sort((a, b) => b[1] - a[1]);
  };
  const renderCostRows = (rows, total) => rows.map(([name, amount, icon = "circle-dot"]) => {
    const percent = total ? Math.round((amount / total) * 100) : 0;
    return `
      <article><i data-lucide="${icon}"></i><b>${escapeHtml(name)}</b><meter min="0" max="100" value="${percent}"></meter><strong>${formatCurrency(amount, unitSettings)}</strong><span>${percent}%</span></article>
    `;
  }).join("") || `<div class="empty-state compact-empty"><h3>費用記録はまだありません</h3><p>追加ボタンからパーツ代や工賃を記録できます。</p></div>`;
  const monthlyCostTotals = (items) => Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    return items.filter((item) => costDateMonth(item) === month).reduce((sum, item) => sum + costAmount(item), 0);
  });
  const weeklyCostTotals = (items, month = Number(todayISO().slice(5, 7))) => {
    const firstDay = new Date(costViewYear, month - 1, 1).getDay();
    const weekCount = Math.ceil((new Date(costViewYear, month, 0).getDate() + firstDay) / 7);
    return Array.from({ length: weekCount }, (_, index) => {
      const week = index + 1;
      return items
        .filter((item) => costDateMonth(item) === month)
        .filter((item) => {
          const day = Number(String(item.date || "").slice(8, 10)) || 1;
          return Math.floor((day + firstDay - 1) / 7) + 1 === week;
        })
        .reduce((sum, item) => sum + costAmount(item), 0);
    });
  };
  const yearlyCostTotals = () => {
    const labels = [costViewYear - 4, costViewYear - 3, costViewYear - 2, costViewYear - 1, costViewYear];
    const values = labels.map((year) => sumCostItems(filteredCostItems(false).filter((item) => costDateYear(item) === year)));
    return { labels, values };
  };
  const formatCostOrEmpty = (amount) => amount > 0 ? formatCurrency(amount, unitSettings) : "記録なし";
  const formatCostPerDistanceOrEmpty = (amount) => amount > 0 ? formatCostPerDistance(amount, unitSettings) : "記録なし";
  const costRecordCategoryGroup = (category) => {
    if (["parts", "consumables"].includes(category)) return "consumables";
    if (category === "labor") return "labor";
    if (["accessories", "tools", "custom"].includes(category)) return "custom";
    return "other";
  };
  const costRecordCategoryOptions = [["all", "すべて"], ...COST_CATEGORIES.map(([value, label]) => [value, label])];
  const costRecordCategoryLabel = (value = "all") => costRecordCategoryOptions.find(([key]) => key === value)?.[1]
    || costCategoryMeta(value)[1]
    || "すべて";
  const currentCostRecordFilterState = () => ({
    category: costRecordCategoryFilter,
    bike: costViewFilter,
    part: costRecordFilters.part,
    month: Number(costRecordFilters.month) || 0,
    min: costRecordFilters.min,
    max: costRecordFilters.max,
  });
  const costRecordMatchesFilters = (item, filters = currentCostRecordFilterState()) => {
    const categoryMatches = filters.category === "all"
      || item.category === filters.category || costRecordCategoryGroup(item.category) === filters.category;
    const part = item.relatedPart || item.part || "";
    const partMatches = filters.part === "all" || part === filters.part;
    const amount = costAmount(item);
    return categoryMatches && partMatches && (!filters.month || costDateMonth(item) === Number(filters.month))
      && (!filters.min || amount >= Number(filters.min))
      && (!filters.max || amount <= Number(filters.max));
  };
  const filteredCostRecordItems = (items, filters = currentCostRecordFilterState()) => items.filter((item) => costRecordMatchesFilters(item, filters));
  const costItemMatchesSearch = (item, searchQuery = "") => {
    if (!searchQuery) return true;
    const [, categoryLabel] = costCategoryMeta(item.category);
    return [item.title, item.memo, item.store, categoryLabel, costBikeLabel(item.bikeId), costAmount(item)]
      .some((value) => String(value ?? "").toLocaleLowerCase("ja").includes(searchQuery));
  };
  const resetCostRecordFilters = ({ includeBike = true } = {}) => {
    costRecordCategoryFilter = "all";
    costRecordFilters = { part: "all", min: "", max: "", month: 0 };
    selectedCostOverviewMonth = null;
    if (includeBike) costViewFilter = "all";
  };
  const costActiveFilterEntries = () => [
    costViewFilter !== "all" ? ["bike", activeCostBikeName()] : null,
    costRecordCategoryFilter !== "all" ? ["category", costRecordCategoryLabel(costRecordCategoryFilter)] : null,
    costRecordFilters.part !== "all" ? ["part", costPartLabel(costRecordFilters.part)] : null,
    costRecordFilters.month ? ["month", `${costRecordFilters.month}月`] : null,
    costRecordFilters.min || costRecordFilters.max
      ? ["amount", `${costRecordFilters.min || "0"}円〜${costRecordFilters.max || "上限なし"}`]
      : null,
  ].filter(Boolean);
  const costMonthState = (month, year = costViewYear) => {
    const currentYear = Number(todayISO().slice(0, 4));
    const currentMonth = Number(todayISO().slice(5, 7));
    if (year > currentYear || (year === currentYear && month > currentMonth)) return "future";
    if (year === currentYear && month === currentMonth) return "current";
    return "past";
  };
  const renderCostAxisLabels = (max) => {
    const values = [max, Math.round(max / 2), 0];
    return `<div class="cost-chart-axis" aria-hidden="true">${values.map((value) => `<span>${formatCurrency(value, unitSettings)}</span>`).join("")}</div>`;
  };
  const renderCostBars = (values, labels, options = {}) => {
    const max = Math.max(...values, 1);
    const { interactiveMonths = false, selectedMonth = 0, temporalMonths = interactiveMonths } = options;
    return `
      <div class="bar-chart">${renderCostAxisLabels(max)}${values.map((value, index) => {
        const month = index + 1;
        const state = temporalMonths ? costMonthState(month) : "";
        const isFuture = state === "future";
        const isZeroPast = !isFuture && value <= 0;
        const height = isFuture || isZeroPast ? 4 : Math.max(value ? 8 : 2, Math.round((value / max) * 100));
        const displayValue = isFuture ? "-" : formatCurrency(value, unitSettings);
        const title = `${labels[index]}: ${displayValue}`;
        const className = [
          selectedMonth === month ? "active" : "",
          state === "current" ? "is-current" : "",
          isFuture ? "is-future" : "",
          isZeroPast ? "is-zero-past" : "",
        ].filter(Boolean).join(" ");
        const amountLabel = selectedMonth === month ? `<b>${displayValue}</b>` : "";
        if (!interactiveMonths) return `<span class="${className}" title="${escapeHtml(title)}" style="--h:${height}%">${amountLabel}</span>`;
        return `<button class="${className}" type="button" data-cost-month="${month}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}" style="--h:${height}%"><span></span>${amountLabel}</button>`;
      }).join("")}</div>
      <div class="month-labels">${labels.join(" ")}</div>
    `;
  };
  const updateCostChart = (chart, title, values, labels, cardMarkup = "") => {
    chart.querySelector("h2").textContent = title;
    chart.querySelector(".bar-chart")?.remove();
    chart.querySelector(".month-labels")?.remove();
    chart.querySelector(".cost-month-cards")?.remove();
    chart.insertAdjacentHTML("beforeend", renderCostBars(values, labels));
    if (cardMarkup) chart.insertAdjacentHTML("beforeend", cardMarkup);
  };
  const renderCostRecordList = (items, limit = 20) => {
    const sorted = [...items].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const list = limit ? sorted.slice(0, limit) : sorted;
    return list.map((item) => {
      const [, categoryLabel] = costCategoryMeta(item.category);
      return `
        <article class="cost-record-card js-cost-detail" data-cost-id="${escapeHtml(item.id)}" role="button" tabindex="0">
          <div><time>${formatDisplayDate(item.date, unitSettings.dateFormat)}</time><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(costBikeLabel(item.bikeId))} ・ ${escapeHtml(categoryLabel)}</p></div>
          <strong>${formatCurrency(costAmount(item), unitSettings)}</strong>
          <button class="icon-button subtle-icon js-cost-menu" data-cost-id="${escapeHtml(item.id)}" type="button" aria-label="費用メニュー"><i data-lucide="more-horizontal"></i></button>
        </article>
      `;
    }).join("") || `<div class="empty-state compact-empty"><h3>まだ費用記録がありません</h3><p>この表示対象に該当する費用はありません。</p></div>`;
  };

  const renderBikeCostCards = (activeKey = "all", items = filteredCostItems(true)) => orderedBikeEntries().map(([key, bike]) => {
    const bikeItems = items.filter((item) => item.bikeId === key);
    const yearly = sumCostItems(bikeItems);
    const perKm = yearly / Math.max(1, parseNumber(bike.distance));
    return `
    <article class="${activeKey === key ? "selected" : ""}" data-cost-card="${key}">
      <img src="${(bike.image || EMPTY_BIKE_IMAGE).replace("w=960", "w=320")}" alt="${displayBikeName(key, bike.name)}">
      <h3>${displayBikeName(key, bike.name)}</h3>
      <p>${costViewYear}年 維持費</p><strong>${formatCurrency(yearly, unitSettings)}</strong><p>1 ${unitSettings.distance}あたり</p><strong>${formatCostPerDistance(perKm, unitSettings)}</strong>
    </article>
  `;
  }).join("");

  const costChartModeLabels = {
    monthly: "月",
    weekly: "週",
    yearly: "年",
  };
  const costChartModeOptions = ["weekly", "monthly", "yearly"];
  const renderCostChartModeToggle = () => `
    <button class="cost-chart-mode-toggle ${costChartModeMenuOpen ? "active" : ""}" type="button" data-cost-mode-menu aria-label="グラフ表示を変更">
      <span>${costChartModeLabels[costViewMode] || costChartModeLabels.monthly}</span>
      <i data-lucide="${costChartModeMenuOpen ? "chevron-up" : "chevron-down"}"></i>
    </button>
  `;
  const renderCostChartModeSwitch = () => `
    <div class="cost-chart-mode-switch" aria-label="グラフ表示" role="menu">
      ${costChartModeOptions.map((value) => `
        <button class="${costViewMode === value ? "active" : ""}" type="button" data-cost-mode="${value}" role="menuitemradio" aria-checked="${costViewMode === value ? "true" : "false"}">${costChartModeLabels[value]}</button>
      `).join("")}
    </div>
  `;
  const renderCostSparkline = (values, labels, options = {}) => {
    const { mode = "monthly", selectedMonth = 0, counts = [] } = options;
    const max = Math.max(...values, 1);
    return `
      ${renderCostAxisLabels(max)}
      ${values.map((value, index) => {
        const month = index + 1;
        const state = mode === "monthly" ? costMonthState(month) : (index === values.length - 1 ? "current" : "past");
        const isFuture = mode === "monthly" && state === "future";
        const isZeroPast = mode === "monthly" && !isFuture && value <= 0;
        const recordCount = counts[index] || 0;
        const displayValue = isFuture ? "-" : formatCurrency(value, unitSettings);
        const title = isFuture
          ? `${labels[index]}: 未到来のためデータ対象外`
          : isZeroPast
            ? `${labels[index]}: 支出なし（0円・記録${recordCount}件）`
            : `${labels[index]}: ${displayValue}・記録${recordCount}件`;
        const height = isFuture || isZeroPast ? 8 : Math.max(value ? 18 : 8, Math.round((value / max) * 100));
        const className = [
          "cost-sparkline-bar",
          state === "current" ? "is-current" : "",
          selectedMonth === month ? "active" : "",
          isFuture ? "is-future" : "",
          isZeroPast ? "is-zero-past" : "",
        ].filter(Boolean).join(" ");
        const shouldShowAmount = selectedMonth === month || (mode === "monthly" && state === "current" && value > 0);
        const amountLabel = selectedMonth === month && isZeroPast
          ? `<span class="cost-sparkline-zero-label">支出なし</span>`
          : shouldShowAmount ? `<b>${displayValue}</b>` : "";
        if (mode !== "monthly") return `<span class="${className}" title="${escapeHtml(title)}" style="--h:${height}%">${amountLabel}</span>`;
        return `<button class="${className}" type="button" data-cost-overview-month="${month}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}" style="--h:${height}%">${amountLabel}</button>`;
      }).join("")}
    `;
  };
  const renderCostSparklineLabels = (labels) => labels.map((label, index) => {
    const className = costViewMode === "monthly" && costMonthState(index + 1) === "current" ? ` class="is-current"` : "";
    return `<span${className}>${escapeHtml(label)}</span>`;
  }).join("");
  const costOverviewGraphModel = (yearItems) => {
    if (costViewMode === "weekly") {
      const month = selectedCostOverviewMonth || Number(todayISO().slice(5, 7));
      const values = weeklyCostTotals(yearItems, month);
      return {
        title: `${month}月の週コスト`,
        labels: values.map((_, index) => `${index + 1}週`),
        values,
      };
    }
    if (costViewMode === "yearly") {
      const { labels, values } = yearlyCostTotals();
      return {
        title: "年のコスト推移",
        labels: labels.map((year) => `${year}年`),
        values,
      };
    }
    const values = monthlyCostTotals(yearItems);
    return {
      title: "月別コスト推移",
      labels: values.map((_, index) => `${index + 1}月`),
      values,
    };
  };
  const renderCostBikeBreakdown = (rows, total, items) => {
    if (!rows.length) return `<div class="cost-inline-empty"><i data-lucide="bike"></i><span>この年の費用記録はありません</span></div>`;
    return rows.map((row) => {
      const bikeDistance = parseNumber(bikes[row.id]?.distance);
      const percent = total ? Math.round((row.amount / total) * 100) : 0;
      const perKm = bikeDistance > 0 ? formatCostPerDistance(row.amount / bikeDistance, unitSettings) : "距離未登録";
      return `
      <button class="cost-bike-row" type="button" data-cost-record-bike="${escapeHtml(row.id)}" aria-label="${escapeHtml(row.name)}の記録一覧を表示" style="--percent:${percent}%">
        <span class="cost-bike-row-head"><strong>${escapeHtml(row.name)}</strong><span>${formatCurrency(row.amount, unitSettings)}</span></span>
        <small>${percent}% ・ ${perKm}</small>
      </button>
    `;
    }).join("");
  };
  const renderCostCategoryBreakdown = (rows, total) => rows.length ? rows.map((row) => `
      <button class="cost-category-row" type="button" data-cost-record-category="${escapeHtml(row.id)}" aria-label="${escapeHtml(row.label)}の記録一覧を表示" style="--percent:${total ? Math.round(row.amount / total * 100) : 0}%">
        <div><strong>${escapeHtml(row.label)}</strong><small>${total ? Math.round(row.amount / total * 100) : 0}% ・ ${row.count}件</small></div>
        <span>${formatCurrency(row.amount, unitSettings)}</span>
      </button>
    `).join("") : `<div class="cost-inline-empty"><i data-lucide="receipt-japanese-yen"></i><span>内訳は記録後に表示されます</span></div>`;
  const renderCostPartBreakdown = (rows, total) => rows.length ? rows.map((row) => `
    <button class="cost-category-row" type="button" data-cost-record-part="${escapeHtml(row.id)}" aria-label="${escapeHtml(row.label)}の記録一覧を表示" style="--percent:${total ? Math.round(row.amount / total * 100) : 0}%"><div><strong>${escapeHtml(row.label)}</strong><small>${total ? Math.round(row.amount / total * 100) : 0}% ・ ${row.count}件</small></div><span>${formatCurrency(row.amount, unitSettings)}</span></button>
  `).join("") : `<div class="cost-inline-empty"><i data-lucide="settings-2"></i><span>パーツに紐づく費用はまだありません</span></div>`;

  const renderCostRecordGroups = (items, hasActiveQuery = false) => {
    const sorters = {
      "date-desc": (a, b) => String(b.date).localeCompare(String(a.date)),
      "date-asc": (a, b) => String(a.date).localeCompare(String(b.date)),
      "amount-desc": (a, b) => costAmount(b) - costAmount(a),
      "amount-asc": (a, b) => costAmount(a) - costAmount(b),
    };
    const sorted = [...items].sort(sorters[costRecordSort] || sorters["date-desc"]);
    const groups = new Map();
    sorted.forEach((item) => {
      const key = String(item.date || "").slice(0, 7) || `${costViewYear}-01`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });
    return [...groups.entries()].map(([key, groupItems]) => {
      const total = sumCostItems(groupItems);
      const label = `${Number(key.slice(0, 4))}年${Number(key.slice(5, 7))}月`;
      return `
        <section class="cost-record-month">
          <header><h2>${label}</h2><strong>${formatCurrency(total, unitSettings)}</strong></header>
          <div>${renderCostRecordList(groupItems)}</div>
        </section>
      `;
    }).join("") || (hasActiveQuery
      ? `<div class="empty-state compact-empty cost-filter-empty"><i data-lucide="search-x"></i><h3>条件に合う記録がありません</h3><p>絞り込みを減らすか、検索語を変えてください。</p><button class="secondary-action js-cost-filters-clear" type="button">条件をすべて解除</button></div>`
      : `<div class="empty-state compact-empty"><h3>まだ費用記録がありません</h3><p>追加ボタンからパーツ代や工賃を記録できます。</p></div>`);
  };

  const costRecordFilterSheetHtml = () => `
    <div class="cost-filter-sheet-body">
      <section>
        <h3>カテゴリ</h3>
        <div class="cost-filter-options">
          ${costRecordCategoryOptions.map(([value, label]) => `
            <button class="${costRecordCategoryFilter === value ? "active" : ""}" type="button" data-cost-filter-choice="category" data-value="${value}" aria-pressed="${costRecordCategoryFilter === value}">
              <span>${label}</span>
              <i data-lucide="check"></i>
            </button>
          `).join("")}
        </div>
      </section>
      <section>
        <h3>バイク</h3>
        <div class="cost-filter-options">
          <button class="${costViewFilter === "all" ? "active" : ""}" type="button" data-cost-filter-choice="bike" data-value="all" aria-pressed="${costViewFilter === "all"}">
            <span>全体</span>
            <i data-lucide="check"></i>
          </button>
          <button class="${costViewFilter === "common" ? "active" : ""}" type="button" data-cost-filter-choice="bike" data-value="common" aria-pressed="${costViewFilter === "common"}">
            <span>共通費</span>
            <i data-lucide="check"></i>
          </button>
          ${orderedBikeEntries().map(([bikeId, bike]) => `
            <button class="${costViewFilter === bikeId ? "active" : ""}" type="button" data-cost-filter-choice="bike" data-value="${escapeHtml(bikeId)}" aria-pressed="${costViewFilter === bikeId}">
              <span>${escapeHtml(displayBikeName(bikeId, bike.name))}</span>
              <i data-lucide="check"></i>
            </button>
          `).join("")}
        </div>
      </section>
      <section>
        <h3>パーツ</h3>
        <div class="cost-filter-options">
          <button class="${costRecordFilters.part === "all" ? "active" : ""}" type="button" data-cost-filter-choice="part" data-value="all" aria-pressed="${costRecordFilters.part === "all"}"><span>すべて</span><i data-lucide="check"></i></button>
          ${costPartOptionsForForm().map((part) => `<button class="${costRecordFilters.part === part ? "active" : ""}" type="button" data-cost-filter-choice="part" data-value="${escapeHtml(part)}" aria-pressed="${costRecordFilters.part === part}"><span>${escapeHtml(part)}</span><i data-lucide="check"></i></button>`).join("")}
        </div>
      </section>
      <section>
        <h3>期間</h3>
        <div class="cost-filter-options cost-month-filter-options">
          <button class="${!costRecordFilters.month ? "active" : ""}" type="button" data-cost-filter-choice="month" data-value="0" aria-pressed="${!costRecordFilters.month}"><span>年すべて</span><i data-lucide="check"></i></button>
          ${Array.from({ length: costViewYear === Number(todayISO().slice(0, 4)) ? Number(todayISO().slice(5, 7)) : 12 }, (_, index) => index + 1).map((month) => `<button class="${Number(costRecordFilters.month) === month ? "active" : ""}" type="button" data-cost-filter-choice="month" data-value="${month}" aria-pressed="${Number(costRecordFilters.month) === month}"><span>${month}月</span><i data-lucide="check"></i></button>`).join("")}
        </div>
      </section>
      <section class="cost-amount-filter"><h3>金額範囲</h3><div><label>下限<input name="costMin" type="number" min="0" inputmode="numeric" value="${escapeHtml(costRecordFilters.min)}" placeholder="0"><span>円以上</span></label><label>上限<input name="costMax" type="number" min="0" inputmode="numeric" value="${escapeHtml(costRecordFilters.max)}" placeholder="指定なし"><span>円以下</span></label></div><p class="cost-filter-validation" data-cost-filter-validation role="alert" hidden>下限は上限以下にしてください。</p></section>
      <p class="cost-filter-preview" data-cost-filter-preview aria-live="polite"></p>
      <footer>
        <button class="text-action js-cost-filter-reset" type="button">リセット</button>
        <button class="primary-action compact js-cost-filter-apply" type="button">結果を表示</button>
      </footer>
    </div>
  `;

  const costFilterStateFromSheet = (sheet) => ({
    category: sheet?.querySelector('[data-cost-filter-choice="category"].active')?.dataset.value || "all",
    bike: sheet?.querySelector('[data-cost-filter-choice="bike"].active')?.dataset.value || "all",
    part: sheet?.querySelector('[data-cost-filter-choice="part"].active')?.dataset.value || "all",
    month: Number(sheet?.querySelector('[data-cost-filter-choice="month"].active')?.dataset.value || 0),
    min: sheet?.querySelector('[name="costMin"]')?.value || "",
    max: sheet?.querySelector('[name="costMax"]')?.value || "",
  });
  const updateCostFilterPreview = (sheet = phone.querySelector('.cost-filter-sheet [data-cost-filter-preview]')?.closest(".cost-filter-sheet-body")) => {
    if (!sheet) return;
    const filters = costFilterStateFromSheet(sheet);
    const invalidRange = Boolean(filters.min && filters.max && Number(filters.min) > Number(filters.max));
    const validation = sheet.querySelector("[data-cost-filter-validation]");
    const applyButton = sheet.querySelector(".js-cost-filter-apply");
    if (validation) validation.hidden = !invalidRange;
    if (applyButton) applyButton.disabled = invalidRange;
    if (invalidRange) {
      if (applyButton) applyButton.textContent = "金額範囲を確認";
      return;
    }
    const searchQuery = String(phone.querySelector('.screen[data-screen="costs"] .cost-search input')?.value || "").trim().toLocaleLowerCase("ja");
    const items = collectCostData()
      .filter((item) => costDateYear(item) === costViewYear)
      .filter((item) => filters.bike === "all" || item.bikeId === filters.bike)
      .filter((item) => costRecordMatchesFilters(item, filters))
      .filter((item) => costItemMatchesSearch(item, searchQuery));
    const preview = sheet.querySelector("[data-cost-filter-preview]");
    if (preview) preview.textContent = `${items.length}件 ・ 合計 ${formatCurrency(sumCostItems(items), unitSettings)}`;
    if (applyButton) applyButton.textContent = `${items.length}件を表示`;
  };
  const openCostRecordFilterSheet = () => {
    openDynamicSheet("cost-record-filter", "記録を絞り込む", costRecordFilterSheetHtml(), "cost-filter-sheet");
    updateCostFilterPreview(phone.querySelector('.cost-filter-sheet .cost-filter-sheet-body'));
  };

  const costAnalysisItems = [
    ["parts", "パーツ別維持費", "どのパーツに費用が多くかかっているか", "settings", "blue"],
    ["bikes", "バイク別維持費", "バイクごとの維持費や1kmあたりを比較", "bike", "green"],
    ["monthly", "月別", "月ごとの支出の推移を確認できます", "bar-chart-3", "purple"],
    ["yearly", "年別", "年ごとの維持費を比較できます", "calendar-days", "orange"],
    ["perKm", `1${unitSettings.distance}あたり`, "走行距離あたりの費用を確認できます", "gauge", "cyan"],
    ["category", "カテゴリ別", "消耗品・工賃・カスタムなどの内訳を確認", "pie-chart", "pink"],
  ];

  const renderCostAnalysisMenu = () => costAnalysisItems.map(([key, title, description, icon, tone]) => `
    <button class="cost-analysis-card ${tone}" type="button" data-cost-analysis="${key}">
      <i data-lucide="${icon}"></i>
      <strong>${title}</strong>
      <span>${description}</span>
    </button>
  `).join("");

  const renderCostDonut = (rows, total) => {
    if (!total) return `<div class="cost-donut empty"><span>0%</span></div>`;
    const colors = ["#2f7ec4", "#4db38c", "#8b6ee8", "#f06b78", "#f3a43b", "#38aebd"];
    let cursor = 0;
    const stops = rows.map(([, amount], index) => {
      const start = cursor;
      cursor += (amount / total) * 100;
      return `${colors[index % colors.length]} ${start}% ${cursor}%`;
    }).join(", ");
    return `<div class="cost-donut" style="--segments:${stops}"><span>${Math.round((rows[0]?.[1] || 0) / total * 100)}%</span></div>`;
  };

  const renderCostAnalysisDetail = (kind, model) => {
    const { yearItems, allYearItems, yearlyTotal, monthValues, partRows, categoryRows, bikeRows, perKm } = model;
    const yearLabels = [costViewYear - 3, costViewYear - 2, costViewYear - 1, costViewYear];
    const yearValues = yearLabels.map((year) => sumCostItems(filteredCostItems(false).filter((item) => costDateYear(item) === year)));
    const bikeDistanceRows = orderedBikeEntries().map(([bikeId, bike]) => {
      const total = sumCostItems(allYearItems.filter((item) => item.bikeId === bikeId));
      return [displayBikeName(bikeId, bike.name), total / Math.max(1, parseNumber(bike.distance)), "activity"];
    }).sort((a, b) => a[1] - b[1]);
    const detailMap = {
      parts: {
        title: "パーツ別維持費",
        summary: `合計 ${formatCurrency(yearlyTotal, unitSettings)}`,
        body: `<div class="cost-analysis-split">${renderCostDonut(partRows, yearlyTotal)}<div class="cost-items-list">${renderCostRows(partRows, yearlyTotal)}</div></div>`,
      },
      bikes: {
        title: "バイク別維持費",
        summary: `全体 ${formatCurrency(yearlyTotal, unitSettings)}`,
        body: `<div class="bike-cost-list">${renderBikeCostCards(costViewFilter, allYearItems)}</div>`,
      },
      monthly: {
        title: "月別",
        summary: `今年 ${formatCurrency(yearlyTotal, unitSettings)}`,
        body: (() => {
          const selectedMonth = selectedCostMonth;
          const selectedItems = selectedMonth ? yearItems.filter((item) => costDateMonth(item) === selectedMonth) : [];
          return renderCostBars(monthValues, Array.from({ length: 12 }, (_, index) => `${index + 1}月`), { interactiveMonths: true, selectedMonth })
            + `<div class="cost-month-cards">${monthValues.map((amount, index) => {
              const month = index + 1;
              return `<button class="${selectedMonth === month ? "active" : ""}" type="button" data-cost-month="${month}"><span>${month}月</span><strong>${formatCurrency(amount, unitSettings)}</strong></button>`;
            }).join("")}</div>`
            + (selectedMonth ? `<section class="cost-month-records"><header><h3>${selectedMonth}月の記録</h3><strong>${formatCurrency(monthValues[selectedMonth - 1] || 0, unitSettings)}</strong></header><div class="cost-record-list">${renderCostRecordList(selectedItems, 0)}</div></section>` : "");
        })(),
      },
      yearly: {
        title: "年別",
        summary: `今年 ${formatCurrency(yearlyTotal, unitSettings)}`,
        body: renderCostBars(yearValues, yearLabels.map((year) => `${year}年`)) + `<div class="cost-year-list">${yearLabels.map((year, index) => `<article><span>${year}年</span><strong>${formatCurrency(yearValues[index], unitSettings)}</strong></article>`).join("")}</div>`,
      },
      perKm: {
        title: `1${unitSettings.distance}あたり`,
        summary: formatCostPerDistanceOrEmpty(yearlyTotal ? perKm : 0),
        body: `<section class="cost-km-summary"><span>全体</span><strong>${formatCostPerDistanceOrEmpty(yearlyTotal ? perKm : 0)}</strong><p>年間維持費 ${formatCurrency(yearlyTotal, unitSettings)}</p></section><div class="cost-per-km-list">${bikeDistanceRows.map(([name, value]) => `<article><span>${escapeHtml(name)}</span><meter min="0" max="100" value="${Math.round((value / Math.max(...bikeDistanceRows.map(([, amount]) => amount), 1)) * 100)}"></meter><strong>${formatCostPerDistance(value, unitSettings)}</strong></article>`).join("")}</div>`,
      },
      category: {
        title: "カテゴリ別",
        summary: `合計 ${formatCurrency(yearlyTotal, unitSettings)}`,
        body: `<div class="cost-analysis-split">${renderCostDonut(categoryRows, yearlyTotal)}<div class="cost-items-list">${renderCostRows(categoryRows, yearlyTotal)}</div></div>`,
      },
    };
    const detail = detailMap[kind] || detailMap.parts;
    return `
      <button class="cost-analysis-back" type="button" data-cost-analysis-back><i data-lucide="chevron-left"></i><span>${detail.title}</span></button>
      <div class="cost-detail-filter-row"><span>${costViewYear}年</span><span>${activeCostBikeName()}</span></div>
      <section class="cost-analysis-detail-card">
        <header><span>${detail.summary}</span></header>
        ${detail.body}
      </section>
    `;
  };

  const setCostView = (key = "all") => {
    costViewFilter = bikes[key] || key === "all" || key === "common" ? key : "all";
    const screen = phone.querySelector('[data-screen="costs"]');
    if (!screen) return;
    const tabs = screen.querySelector(".cost-bike-tabs");
    if (tabs) {
      tabs.innerHTML = renderBikeFilterTabs({
        activeKey: costViewFilter,
        allAttribute: "data-cost-filter",
        bikeAttribute: "data-cost-filter",
        includeCommon: true,
      });
      scheduleBikeFilterLayout();
    }
    const yearItems = filteredCostItems(true);
    const allYearItems = yearItems;
    const month = Number(todayISO().slice(5, 7));
    const monthlyItems = yearItems.filter((item) => costDateMonth(item) === month);
    const yearlyTotal = sumCostItems(yearItems);
    const monthlyTotal = sumCostItems(monthlyItems);
    const distanceForSelection = costDistanceKm();
    const perKm = distanceForSelection > 0 ? yearlyTotal / distanceForSelection : 0;
    const currentYear = Number(todayISO().slice(0, 4));
    const elapsedMonths = costViewYear === currentYear ? month : 12;
    const monthlyAverage = yearlyTotal ? yearlyTotal / Math.max(1, elapsedMonths) : 0;
    const categoryRows = aggregateCostMap(yearItems, (item) => item.category).map(([category, amount]) => {
      const [, label, icon] = costCategoryMeta(category);
      return [label, amount, icon];
    });
    const partRows = aggregateCostMap(yearItems, (item) => item.relatedPart || item.part || "未分類").map(([part, amount]) => [costPartLabel(part), amount, "settings-2"]);
    const bikeRows = aggregateCostMap(allYearItems, (item) => item.bikeId).map(([bikeId, amount]) => [displayBikeName(bikeId, bikes[bikeId]?.name), amount, "bike"]);
    const monthValues = monthlyCostTotals(yearItems);
    const activeName = activeCostBikeName();
    const searchQuery = String(screen.querySelector(".cost-search input")?.value || "").trim().toLocaleLowerCase("ja");
    const recordItems = filteredCostRecordItems(yearItems).filter((item) => costItemMatchesSearch(item, searchQuery));
    screen.querySelector(".app-header h1").textContent = costViewFilter === "all" ? "維持費" : `${activeName} の維持費`;
    screen.querySelector(".cost-lead").textContent = `${costViewYear}年・${costViewFilter === "all" ? "全バイク" : activeName}`;
    const yearLabel = screen.querySelector("[data-cost-year-label]");
    if (yearLabel) yearLabel.textContent = `${costViewYear}年`;
    screen.querySelectorAll("[data-cost-year]").forEach((button) => {
      button.disabled = Number(button.dataset.costYear) > 0 && costViewYear >= currentYear;
    });
    screen.querySelectorAll("[data-cost-section]").forEach((button) => {
      const active = button.dataset.costSection === costSection;
      button.classList.toggle("active", active);
      if (button.getAttribute("role") === "tab") button.setAttribute("aria-selected", String(active));
    });
    screen.querySelectorAll("[data-cost-pane]").forEach((pane) => {
      const active = pane.dataset.costPane === costSection;
      pane.classList.toggle("active", active);
      pane.hidden = !active;
    });
    const categoryDashboardRows = aggregateCostMap(yearItems, (item) => item.category).map(([category, amount]) => ({
      id: category, label: costCategoryMeta(category)[1], amount,
      count: yearItems.filter((item) => item.category === category).length,
    }));
    const bikeDashboardRows = aggregateCostMap(allYearItems, (item) => item.bikeId).map(([bikeId, amount]) => ({
      id: bikeId,
      name: costBikeLabel(bikeId),
      amount,
    }));
    const partDashboardRows = aggregateCostMap(yearItems.filter((item) => item.relatedPart || item.part), (item) => item.relatedPart || item.part).map(([part, amount]) => ({
      id: part, label: costPartLabel(part), amount,
      count: yearItems.filter((item) => (item.relatedPart || item.part) === part).length,
    }));
    const periodEndMonth = costViewYear === currentYear ? month : 12;
    const overviewDashboard = {
      total: yearlyTotal,
      recordCount: yearItems.length,
      periodLabel: `${costViewYear}年 1月〜${periodEndMonth}月`,
      monthlyAverage,
      selectedMonth: month,
      bikeRows: bikeDashboardRows,
      categoryRows: categoryDashboardRows,
    };
    const overviewGraph = costOverviewGraphModel(yearItems);
    const summaryCard = screen.querySelector(".cost-summary-card");
    if (summaryCard) {
      const averageNote = summaryCard.querySelector('[data-cost-summary="average-note"]');
      if (averageNote) averageNote.textContent = costViewYear === currentYear
        ? `経過${elapsedMonths}か月平均`
        : "12か月平均";
      const perKmRange = summaryCard.querySelector('[data-cost-summary="per-km-range"]');
      if (perKmRange) perKmRange.textContent = distanceForSelection > 0
        ? `${costViewYear}年の走行距離 ${formatDistance(distanceForSelection, unitSettings, 0)} を使用`
        : "走行記録がないため計算できません";
      summaryCard.querySelector(".cost-summary-head span").textContent = overviewDashboard.periodLabel;
      summaryCard.querySelector('[data-cost-summary="yearly"]').textContent = formatCurrency(overviewDashboard.total, unitSettings);
      summaryCard.querySelector('[data-cost-summary="records"]').textContent = `記録 ${overviewDashboard.recordCount}件`;
      summaryCard.querySelector('[data-cost-summary="average"]').textContent = formatCurrency(overviewDashboard.monthlyAverage, unitSettings);
      const previousTotal = sumCostItems(filteredCostItems(false).filter((item) => costDateYear(item) === costViewYear - 1 && costDateMonth(item) <= periodEndMonth));
      const yoy = previousTotal ? ((yearlyTotal - previousTotal) / previousTotal) * 100 : null;
      summaryCard.querySelector(".cost-summary-primary article:nth-child(2)").hidden = !previousTotal;
      summaryCard.querySelector('[data-cost-summary="year-over-year"]').textContent = yoy === null ? "—" : `${yoy > 0 ? "+" : ""}${Math.round(yoy)}%`;
      summaryCard.querySelector('[data-cost-summary="year-over-year-label"]').textContent = previousTotal ? `前年 ${formatCurrency(previousTotal, unitSettings)}` : "前年の記録なし";
      summaryCard.querySelector('[data-cost-summary="per-km"]').textContent = yearlyTotal && distanceForSelection > 0 ? formatCostPerDistance(perKm, unitSettings) : "距離未登録";
    }
    const monthlyCard = screen.querySelector(".cost-monthly-card");
    if (monthlyCard) {
      monthlyCard.querySelector(".cost-monthly-head h2").textContent = overviewGraph.title;
      let modeToggle = monthlyCard.querySelector(".cost-chart-mode-toggle");
      if (!modeToggle) {
        monthlyCard.querySelector(".cost-monthly-head h2").insertAdjacentHTML("afterend", renderCostChartModeToggle());
      } else {
        modeToggle.outerHTML = renderCostChartModeToggle();
      }
      monthlyCard.querySelector(".cost-chart-mode-switch")?.remove();
      if (costChartModeMenuOpen) {
        monthlyCard.querySelector(".cost-chart-mode-toggle").insertAdjacentHTML("afterend", renderCostChartModeSwitch());
      }
      monthlyCard.querySelector(".cost-sparkline").style.setProperty("--cols", overviewGraph.values.length);
      monthlyCard.querySelector(".cost-sparkline-labels").style.setProperty("--cols", overviewGraph.labels.length);
      monthlyCard.querySelector(".cost-sparkline").innerHTML = renderCostSparkline(overviewGraph.values, overviewGraph.labels, {
        mode: costViewMode,
        selectedMonth: selectedCostOverviewMonth,
        counts: costViewMode === "monthly"
          ? Array.from({ length: 12 }, (_, index) => yearItems.filter((item) => costDateMonth(item) === index + 1).length)
          : overviewGraph.values.map(() => 0),
      });
      monthlyCard.querySelector(".cost-sparkline-labels").innerHTML = renderCostSparklineLabels(overviewGraph.labels);
      const focusMonth = overviewDashboard.selectedMonth;
      const focusItems = yearItems.filter((item) => costDateMonth(item) === focusMonth);
      const focusLabel = costViewYear === currentYear ? "今月" : `${costViewYear}年${focusMonth}月`;
      monthlyCard.querySelector("[data-cost-month-focus]").textContent = `${focusLabel} ${formatCurrency(sumCostItems(focusItems), unitSettings)} ・ ${focusItems.length}件`;
    }
    const overviewPane = screen.querySelector('[data-cost-pane="overview"]');
    const emptyOverview = overviewPane?.querySelector(".cost-empty-overview");
    if (!yearItems.length) {
      overviewPane?.querySelectorAll(":scope > section").forEach((section) => { section.hidden = true; });
      if (!emptyOverview) overviewPane?.insertAdjacentHTML("afterbegin", `<div class="cost-empty-overview"><i data-lucide="receipt-japanese-yen"></i><h2>まだ費用記録がありません</h2><p>パーツ代や整備費を追加すると、ここで年間の維持費を確認できます。</p><button class="primary-action js-cost-add" type="button"><i data-lucide="plus"></i>最初の費用を追加</button></div>`);
    } else {
      overviewPane?.querySelectorAll(":scope > section").forEach((section) => { section.hidden = false; });
      emptyOverview?.remove();
    }
    overviewPane?.querySelector(".cost-overview-month-records")?.remove();
    if (overviewPane && monthlyCard && selectedCostOverviewMonth) {
      const selectedOverviewItems = yearItems.filter((item) => costDateMonth(item) === selectedCostOverviewMonth);
      monthlyCard.insertAdjacentHTML("afterend", `
        <section class="cost-overview-month-records cost-month-records">
          <header><h3>${selectedCostOverviewMonth}月の記録</h3><strong>${formatCurrency(sumCostItems(selectedOverviewItems), unitSettings)} ・ ${selectedOverviewItems.length}件</strong></header>
          <div class="cost-record-list">${renderCostRecordList(selectedOverviewItems, 0)}</div>
        </section>
      `);
    }
    const breakdown = screen.querySelector(".cost-breakdown");
    const breakdownList = screen.querySelector(".cost-breakdown-list");
    const breakdownMarkup = {
      bike: renderCostBikeBreakdown(overviewDashboard.bikeRows, yearlyTotal, yearItems),
      category: renderCostCategoryBreakdown(overviewDashboard.categoryRows, yearlyTotal),
      part: renderCostPartBreakdown(partDashboardRows, yearlyTotal),
    };
    if (breakdown) breakdown.hidden = !Object.values(breakdownMarkup).some((markup) => !markup.includes("cost-inline-empty"));
    if (breakdownList) breakdownList.innerHTML = breakdownMarkup[costBreakdownMode];
    screen.querySelectorAll("[data-cost-breakdown]").forEach((button) => button.classList.toggle("active", button.dataset.costBreakdown === costBreakdownMode));
    const overviewRecordList = [...screen.querySelectorAll('[data-cost-pane="overview"] .cost-record-list')]
      .find((list) => !list.closest(".cost-overview-month-records"));
    if (overviewRecordList) overviewRecordList.innerHTML = renderCostRecordList(yearItems.slice(0, 3));
    const recordGroupList = screen.querySelector(".cost-record-group-list");
    const activeFilterEntries = costActiveFilterEntries();
    const hasActiveRecordQuery = Boolean(activeFilterEntries.length || searchQuery);
    if (recordGroupList) recordGroupList.innerHTML = renderCostRecordGroups(recordItems, hasActiveRecordQuery);
    const recordResult = screen.querySelector(".cost-record-result");
    if (recordResult) recordResult.textContent = `${recordItems.length}件 ・ 合計 ${formatCurrency(sumCostItems(recordItems), unitSettings)}`;
    screen.querySelectorAll("[data-cost-filter]").forEach((button) => {
      const active = button.dataset.costFilter === costViewFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    screen.querySelectorAll("[data-cost-record-category]").forEach((button) => button.classList.toggle("active", button.dataset.costRecordCategory === costRecordCategoryFilter));
    const activeFilters = screen.querySelector(".cost-active-filters");
    if (activeFilters) {
      activeFilters.innerHTML = activeFilterEntries.length
        ? `${activeFilterEntries.map(([key, label]) => `<button type="button" data-cost-filter-remove="${key}" aria-label="${escapeHtml(label)}を解除"><span>${escapeHtml(label)}</span><i data-lucide="x"></i></button>`).join("")}<button class="cost-filter-clear-all js-cost-filters-clear" type="button">すべて解除</button>`
        : "";
    }
    const sortLabel = { "date-desc": "新しい順", "date-asc": "古い順", "amount-desc": "金額が高い順", "amount-asc": "金額が低い順" }[costRecordSort];
    screen.querySelector("[data-cost-sort-label]")?.replaceChildren(sortLabel);
    const sortButton = screen.querySelector(".js-cost-sort");
    if (sortButton) sortButton.setAttribute("aria-label", `並び替え：${sortLabel}`);
    const filterCount = screen.querySelector("[data-cost-filter-count]");
    if (filterCount) {
      filterCount.textContent = String(activeFilterEntries.length);
      filterCount.hidden = !activeFilterEntries.length;
      filterCount.closest("button")?.classList.toggle("active", activeFilterEntries.length > 0);
    }
    const searchClear = screen.querySelector(".cost-search-clear");
    if (searchClear) searchClear.hidden = !searchQuery;
    const analysisGrid = screen.querySelector(".cost-analysis-grid");
    if (analysisGrid) analysisGrid.innerHTML = renderCostAnalysisMenu();
    const analysisMenu = screen.querySelector(".cost-analysis-menu");
    const analysisDetail = screen.querySelector(".cost-analysis-detail");
    if (analysisMenu && analysisDetail) {
      const showingDetail = costAnalysisView !== "menu";
      analysisMenu.hidden = showingDetail;
      analysisDetail.hidden = !showingDetail;
      if (showingDetail) analysisDetail.innerHTML = renderCostAnalysisDetail(costAnalysisView, { yearItems, allYearItems, yearlyTotal, monthValues, partRows, categoryRows, bikeRows, perKm });
    }
    window.lucide?.createIcons();
  };

  const COST_SECTION_ORDER = ["overview", "records"];

  const setCostSection = (section) => {
    if (!COST_SECTION_ORDER.includes(section)) return;
    costSection = section;
    costAnalysisView = "menu";
    setCostView(costViewFilter);
  };

  const startCostSwipe = (event) => {
    const costScreen = event.target.closest('[data-screen="costs"].active');
    if (!costScreen || !event.isPrimary || event.button > 0) return false;
    if (event.target.closest('.cost-section-tabs, button, a, input, select, textarea, [contenteditable="true"], .bottom-sheet, .modal-backdrop, .cost-sparkline, .bar-chart')) return false;
    costSwipe = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      target: event.target instanceof Element ? event.target : costScreen,
      moved: false,
      captured: false,
    };
    return true;
  };

  const updateCostSwipe = (event) => {
    if (!costSwipe || costSwipe.pointerId !== event.pointerId) return;
    const dx = event.clientX - costSwipe.startX;
    const dy = event.clientY - costSwipe.startY;
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    if (Math.abs(dy) > Math.abs(dx) * 1.1) {
      costSwipe = null;
      return;
    }
    if (!costSwipe.captured) {
      phone.setPointerCapture?.(event.pointerId);
      costSwipe.captured = true;
    }
    costSwipe.moved = true;
    event.preventDefault();
  };

  const finishCostSwipe = (event, cancelled = false) => {
    if (!costSwipe || costSwipe.pointerId !== event.pointerId) return;
    const swipe = costSwipe;
    costSwipe = null;
    if (phone.hasPointerCapture?.(event.pointerId)) phone.releasePointerCapture(event.pointerId);
    if (cancelled || !swipe.moved) return;
    const dx = event.clientX - swipe.startX;
    const dy = event.clientY - swipe.startY;
    suppressMainTabClickUntil = performance.now() + 450;
    suppressMainTabClickTarget = swipe.target;
    // A deliberately short 30px gesture keeps the two maintenance-cost views quick to reach.
    if (Math.abs(dx) < 30 || Math.abs(dx) <= Math.abs(dy) * 1.1) return;
    const currentIndex = COST_SECTION_ORDER.indexOf(costSection);
    const nextIndex = Math.max(0, Math.min(COST_SECTION_ORDER.length - 1, currentIndex + (dx < 0 ? 1 : -1)));
    if (nextIndex !== currentIndex) setCostSection(COST_SECTION_ORDER[nextIndex]);
  };

  const findCostItem = (costId) => collectCostData().find((item) => item.id === costId);
  const persistCosts = () => {
    costsData = collectCostData();
    saveStoredList(COSTS_STORAGE_KEY, costsData);
    saveStoredList(MAINTENANCE_HISTORY_KEY, maintenanceHistory);
    renderHomeDashboard();
    renderDetailHistory(currentBikeId);
    setCostView(costViewFilter);
  };
  const costPartOptionsForForm = () => [...new Set([
    ...COST_PART_OPTIONS.map(([, label]) => label),
    ...bikeComponents.map((part) => String(part?.name || "").trim()).filter(Boolean),
  ])];
  const costFormHtml = (item = null, duplicate = false, bikeId = "") => {
    const selectedBike = item?.bikeId || (bikeId && bikes[bikeId] ? bikeId : (costViewFilter !== "all" ? costViewFilter : preferredBikeId));
    const category = item?.category || "parts";
    return `
      <div class="form-grid cost-form-sheet" data-cost-id="${duplicate ? "" : escapeHtml(item?.id || "")}">
        <label class="form-field"><span>日付 <small>必須</small></span><input name="date" type="date" required value="${escapeHtml(item?.date || todayISO())}"></label>
        <label class="form-field"><span>対象バイク <small>必須</small></span><select name="bikeId" required><option value="common" ${selectedBike === "common" ? "selected" : ""}>共通費</option>${orderedBikeEntries().map(([key, bike]) => `<option value="${escapeHtml(key)}" ${key === selectedBike ? "selected" : ""}>${escapeHtml(displayBikeName(key, bike.name))}</option>`).join("")}</select></label>
        <label class="form-field"><span>カテゴリ <small>必須</small></span><select name="category" required>${COST_CATEGORIES.map(([value, label]) => `<option value="${value}" ${value === category ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        <label class="form-field"><span>対象パーツ</span><select name="relatedPart"><option value="">未指定</option>${costPartOptionsForForm().map((label) => `<option value="${escapeHtml(label)}" ${label === (item?.relatedPart || item?.part) ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}</select></label>
        <label class="form-field full"><span>内容 <small>必須</small></span><input name="title" required value="${escapeHtml(duplicate ? `${item?.title || ""} コピー`.trim() : item?.title || "")}" placeholder="例：チェーン交換"></label>
        <label class="form-field"><span>金額 <small>必須</small></span><input name="amount" required type="number" min="1" step="1" inputmode="numeric" value="${item ? costAmount(item) : ""}" placeholder="3200"></label>
        <label class="form-field"><span>店舗 <small>任意</small></span><input name="store" value="${escapeHtml(item?.store || "")}" placeholder="例：サイクルショップ"></label>
        <label class="form-field full"><span>メモ</span><textarea name="memo" placeholder="購入店、型番、作業内容など">${escapeHtml(item?.memo || "")}</textarea></label>
        <label class="form-field full receipt-field"><span>レシート画像</span><input class="js-cost-receipt-file" type="file" accept="image/*"><small data-cost-receipt-name>${item?.receiptName ? escapeHtml(item.receiptName) : "任意・画像はこの端末に保存されます"}</small></label>
        <div class="sheet-actions full">
          <button class="primary-action js-save-cost" type="button">保存する</button>
          <button class="danger-action js-close-sheet" type="button">キャンセル</button>
        </div>
      </div>
    `;
  };
  const openCostRecordSheet = (costId = "", duplicate = false, bikeId = "") => {
    const item = costId ? findCostItem(costId) : null;
    openDynamicSheet("cost-record", item && !duplicate ? "費用を編集" : "費用を追加", costFormHtml(item, duplicate, bikeId), "cost-form-sheet");
  };
  const saveCostRecord = () => {
    const form = phone.querySelector(".cost-form-sheet");
    if (!form) return;
    const data = Object.fromEntries([...form.querySelectorAll("input, select, textarea")].map((field) => [field.name, field.value.trim()]));
    const amount = parseNumber(data.amount);
    if (!data.date || !data.bikeId || !data.category || !data.title || amount <= 0) {
      showToast("日付・バイク・カテゴリ・タイトル・金額を入力してください");
      return;
    }
    const [, categoryLabel] = costCategoryMeta(data.category);
    const existingId = form.dataset.costId;
    const existing = findCostItem(existingId);
    const record = {
      ...(existing || {}),
      id: existing?.id || `cost-${Date.now()}`,
      bikeId: data.bikeId,
      category: data.category,
      categoryLabel,
      relatedPart: data.relatedPart || "",
      part: data.relatedPart || categoryLabel,
      title: data.title,
      date: data.date,
      baseAmountJPY: amount,
      originalAmount: amount,
      originalCurrency: "JPY",
      store: data.store || "",
      memo: data.memo || "",
      receiptImage: form.dataset.receiptImage || existing?.receiptImage || "",
      receiptName: form.dataset.receiptName || existing?.receiptName || "",
      source: existing?.source || "cost",
    };
    costsData = existing
      ? collectCostData().map((item) => item.id === existing.id ? record : item)
      : [record, ...collectCostData()];
    maintenanceHistory.unshift({
      id: `hist-cost-${record.id}-${Date.now()}`,
      bikeId: record.bikeId,
      bikeName: bikes[record.bikeId]?.name || "BIKE",
      part: record.relatedPart || record.categoryLabel,
      title: existing ? `費用編集：${record.title}` : `費用記録：${record.title}`,
      date: record.date,
      note: record.memo || record.categoryLabel,
      workType: "費用",
      icon: "receipt-japanese-yen",
      cost: costRecord(amount, "JPY", record.date),
    });
    closeAllSheets();
    persistCosts();
    if (existing) return showToast("費用記録を更新しました");
    recentlyDeletedCost = record;
    lastCostUndoAction = "create";
    const toast = phone.querySelector(".toast");
    if (toast) {
      toast.innerHTML = `費用を記録しました <button class="js-cost-undo" type="button">元に戻す</button>`;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.classList.remove("show"); recentlyDeletedCost = null; }, 6000);
    }
  };
  const openCostDetailSheet = (costId) => {
    const item = findCostItem(costId);
    if (!item) return;
    const [, categoryLabel] = costCategoryMeta(item.category);
    openDynamicSheet("cost-detail", item.title, `
      <div class="cost-detail-sheet" data-cost-id="${escapeHtml(item.id)}">
        <div class="cost-detail-amount">${formatCurrency(costAmount(item), unitSettings)}</div>
        <div class="bike-info-list">
          <article><span>日付</span><strong>${formatDisplayDate(item.date, unitSettings.dateFormat)}</strong></article>
          <article><span>対象バイク</span><strong>${item.bikeId === "common" ? "共通費" : escapeHtml(displayBikeName(item.bikeId, bikes[item.bikeId]?.name))}</strong></article>
          <article><span>カテゴリ</span><strong>${escapeHtml(categoryLabel)}</strong></article>
          <article><span>関連パーツ</span><strong>${escapeHtml(item.relatedPart || item.part || "未指定")}</strong></article>
          ${item.store ? `<article><span>店舗</span><strong>${escapeHtml(item.store)}</strong></article>` : ""}
        </div>
        ${item.memo ? `<div class="simple-copy"><p>${escapeHtml(item.memo)}</p></div>` : ""}
        ${item.receiptImage ? `<img class="cost-receipt-preview" src="${escapeHtml(item.receiptImage)}" alt="${escapeHtml(item.receiptName || "レシート")}">` : ""}
        <div class="sheet-actions detail-primary-actions">
          <button class="primary-action compact js-cost-edit" data-cost-id="${escapeHtml(item.id)}" type="button"><i data-lucide="pencil"></i>編集</button>
          <button class="icon-button subtle-icon js-cost-menu" data-cost-id="${escapeHtml(item.id)}" type="button" aria-label="費用のその他操作"><i data-lucide="more-horizontal"></i></button>
        </div>
      </div>
    `, "simple-info-sheet");
  };
  const openCostMenuSheet = (costId) => {
    const item = findCostItem(costId);
    if (!item) return;
    openActionMenu([
      { label: "編集", description: item.title, icon: "pencil", onSelect: () => { closeSheet(); openCostRecordSheet(costId); } },
      { label: "複製", description: "同じ内容から新しい費用記録を作成", icon: "copy", onSelect: () => { closeSheet(); openCostRecordSheet(costId, true); } },
      { label: "削除", description: "確認してから削除します", icon: "trash-2", danger: true, onSelect: () => confirmDeleteCost(costId) },
    ], "費用の操作");
  };
  const confirmDeleteCost = (costId) => {
    const item = findCostItem(costId);
    if (!item) return;
    confirmDangerAction("費用を削除", `${item.title} を削除します。この操作は元に戻せません。`, "削除する", () => deleteCostRecord(costId));
  };
  const deleteCostRecord = (costId) => {
    recentlyDeletedCost = findCostItem(costId);
    lastCostUndoAction = "delete";
    costsData = collectCostData().filter((item) => item.id !== costId);
    closeAllSheets();
    persistCosts();
    const toast = phone.querySelector(".toast");
    if (toast && recentlyDeletedCost) {
      toast.innerHTML = `費用記録を削除しました <button class="js-cost-undo" type="button">元に戻す</button>`;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.classList.remove("show"); recentlyDeletedCost = null; }, 6000);
    }
  };
  const undoDeleteCost = () => {
    if (!recentlyDeletedCost) return;
    const exists = collectCostData().some((item) => item.id === recentlyDeletedCost.id);
    costsData = exists
      ? collectCostData().filter((item) => item.id !== recentlyDeletedCost.id)
      : [recentlyDeletedCost, ...collectCostData()];
    recentlyDeletedCost = null;
    persistCosts();
    showToast(lastCostUndoAction === "create" ? "費用追加を元に戻しました" : "費用記録を復元しました");
    lastCostUndoAction = "";
  };

  const renderComponents = (bikeId = currentBikeId) => {
    const list = phone.querySelector(".component-list");
    if (!list) return;
    const components = ensureBikeComponents(bikeId);
    components.forEach(syncComponentToMaintenance);
    if (!components.length) {
      list.innerHTML = `
        <div class="empty-state compact-empty">
          <i data-lucide="settings-2"></i>
          <h3>まだパーツ情報がありません</h3>
          <p>このバイクのパーツ情報はまだ登録されていません。</p>
        </div>
      `;
      window.lucide?.createIcons();
      return;
    }
    list.innerHTML = components.map((component) => {
      const status = statusLabel(component.status);
      const next = component.nextCheckKm
        ? formatDistance(Math.max(0, component.nextCheckKm - component.currentKm), unitSettings, 0)
        : formatDistance(Math.max(0, component.installedDistanceKm + component.recommendedKm - component.currentKm), unitSettings, 0);
      return `
        <button class="component-row js-component-detail ${componentStatusClass(component.status)}" data-component-id="${component.id}" type="button">
          <i data-lucide="${component.icon}"></i>
          <div>
            <h3>${component.name}</h3>
            <p>使用距離：${formatDistance(component.usageKm, unitSettings, 0)} / ${formatDistance(component.recommendedKm, unitSettings, 0)}</p>
            <small>最終確認：${component.checkedAt ? formatDisplayDate(component.checkedAt, unitSettings.dateFormat) : "未確認"} ・ 次回目安：${next}</small>
          </div>
          <strong>${status}</strong>
        </button>
      `;
    }).join("");
    window.lucide?.createIcons();
  };

  const renderBikeInfo = (bikeId = currentBikeId) => {
    const list = phone.querySelector(".bike-info-list");
    if (!list) return;
    const bike = bikes[bikeId] || {};
    const storedInfo = bikeInfoStore[bikeId] || {};
    const info = {
      ...DEFAULT_BIKE_INFO[bikeId],
      ...storedInfo,
      id: bikeId,
      name: storedInfo.name ?? bike.name,
      totalDistanceKm: hasDisplayValue(bike.distance) ? parseNumber(bike.distance) : "",
      totalHours: hasDisplayValue(bike.hours) ? parseNumber(bike.hours) : "",
    };
    const bikeNameRow = `<article><span>バイク名</span><strong>${info.name || "名称未設定のバイク"}</strong></article>`;
    const optionalRows = [
      optionalInfoRow("メーカー", info.brand),
      optionalInfoRow("モデル", info.model),
      optionalInfoRow("年式", info.year),
      optionalInfoRow("カテゴリ", info.category, formatBikeInfoValue("category", info.category)),
      optionalInfoRow("カラー", info.color),
      optionalInfoRow("購入日", info.purchaseDate, formatBikeInfoValue("purchaseDate", info.purchaseDate)),
      optionalInfoRow("購入価格", info.purchasePriceJPY, formatBikeInfoValue("purchasePriceJPY", info.purchasePriceJPY)),
      optionalInfoRow("フレーム素材", info.frameMaterial, formatBikeInfoValue("frameMaterial", info.frameMaterial)),
      optionalInfoRow("メイン用途", info.mainUse, formatBikeInfoValue("mainUse", info.mainUse)),
      optionalInfoRow("メモ", info.memo),
    ].filter(Boolean);
    const metricRows = [
      `<article><span>総走行距離</span><strong>${optionalDistanceDisplay(bike.distance)}</strong></article>`,
      `<article><span>使用時間</span><strong>${hasDisplayValue(bike.hours) ? `${formatNumber(parseNumber(bike.hours), 0)} h` : "未設定"}</strong></article>`,
    ];
    const emptyState = optionalRows.length ? "" : `
      <div class="empty-state compact-empty">
        <i data-lucide="clipboard-plus"></i>
        <h3>まだ基本情報がありません</h3>
        <p>メーカー・モデル・購入日などをあとから追加できます。</p>
        <button class="primary-action js-edit-bike" type="button">基本情報を追加</button>
      </div>
    `;
    list.innerHTML = `${bikeNameRow}${emptyState}${optionalRows.join("")}${metricRows.join("")}`;
    window.lucide?.createIcons();
  };


  const overviewPartLabel = (type) => ({
    chain: "\u30c1\u30a7\u30fc\u30f3",
    tire: "\u30bf\u30a4\u30e4",
    brake: "\u30d6\u30ec\u30fc\u30ad",
    wheel: "\u30db\u30a4\u30fc\u30eb",
    component: "\u30d1\u30fc\u30c4",
    drivetrain: "\u99c6\u52d5\u7cfb\u30d1\u30fc\u30c4",
  }[type] || type || "\u30d1\u30fc\u30c4");

  const overviewStatusFromParts = (parts, bikeItems) => {
    const serviceParts = parts.filter((part) => part.status === "needs_service");
    const replacementParts = parts.filter((part) => part.status === "replacement_candidate");
    const cautionParts = parts.filter((part) => part.status === "caution");
    const checkParts = parts.filter((part) => part.status === "needs_check");
    const serviceItems = bikeItems.filter((item) => item.status === "needs_service");
    const checkItems = bikeItems.filter((item) => item.status === "pending_check");
    const urgentCount = serviceParts.length + serviceItems.length;
    const replacementCount = replacementParts.length;
    const cautionCount = cautionParts.length;
    const checkCount = checkParts.length + checkItems.length;
    const target = serviceParts[0] || serviceItems[0] || replacementParts[0] || cautionParts[0] || checkParts[0] || checkItems[0];
    const targetLabel = target?.name || overviewPartLabel(target?.type || target?.part);
    if (urgentCount > 0) return { tone: "red", label: "\u8981\u6574\u5099\u3042\u308a", sub: `${targetLabel}\u306e\u6574\u5099\u3092\u512a\u5148\u3057\u307e\u3057\u3087\u3046` };
    if (replacementCount > 0) return { tone: "orange", label: "\u4ea4\u63db\u76ee\u5b89\u8d85\u904e", sub: `${targetLabel}\u306e\u72b6\u614b\u3092\u78ba\u8a8d\u3057\u307e\u3057\u3087\u3046` };
    if (cautionCount > 0) return { tone: "amber", label: "\u6ce8\u610f", sub: `${targetLabel}\u3092\u78ba\u8a8d\u3059\u308b\u3068\u5b89\u5fc3\u3067\u3059` };
    if (checkCount > 0) return { tone: "blue", label: `${checkCount}\u4ef6\u78ba\u8a8d\u63a8\u5968`, sub: `${targetLabel}\u3092\u78ba\u8a8d\u3059\u308b\u3068\u5b89\u5fc3\u3067\u3059` };
    return { tone: "green", label: "\u826f\u597d", sub: "\u4e3b\u8981\u30d1\u30fc\u30c4\u306f\u843d\u3061\u7740\u3044\u305f\u72b6\u614b\u3067\u3059" };
  };

  const overviewPartStatusSummary = (bikeId) => {
    const parts = partsForBike(bikeId);
    return {
      good: parts.filter((part) => part.status === "good").length,
      needs_check: parts.filter((part) => ["needs_check", "caution"].includes(part.status)).length,
      replacement_candidate: parts.filter((part) => part.status === "replacement_candidate").length,
      needs_service: parts.filter((part) => part.status === "needs_service").length,
      total: parts.length,
    };
  };

  const overviewNextMaintenance = (bikeId) => {
    const items = maintenanceItems
      .filter((item) => item.bikeId === bikeId)
      .map((item) => ({
        ...item,
        remainingKm: Number(item.nextCheckKm || item.dueKm || 0) - Number(item.currentKm || parseNumber(bikes[bikeId]?.distance) || 0),
      }))
      .sort((a, b) => {
        const priority = { needs_service: 0, pending_check: 1, snoozed: 2, checked_ok: 3, completed: 4 };
        return (priority[a.status] ?? 9) - (priority[b.status] ?? 9) || a.remainingKm - b.remainingKm;
      });
    return items[0] || null;
  };

  const overviewCostSummary = (bikeId) => {
    const year = Number(todayISO().slice(0, 4));
    const items = collectCostData().filter((item) => item.bikeId === bikeId);
    const yearItems = items.filter((item) => costDateYear(item) === year);
    const latest = [...items].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    const total = sumCostItems(yearItems);
    const distance = Math.max(1, parseNumber(bikes[bikeId]?.distance));
    return { year, total, perKm: total / distance, latest: latest ? formatCurrency(costAmount(latest), unitSettings) : "\u8a18\u9332\u306a\u3057" };
  };

  const renderDetailOverview = (bikeId = currentBikeId) => {
    const list = phone.querySelector(".detail-overview-list");
    if (!list) return;
    const bike = bikes[bikeId] || {};
    const storedInfo = bikeInfoStore[bikeId] || {};
    const info = {
      ...DEFAULT_BIKE_INFO[bikeId],
      ...storedInfo,
      id: bikeId,
      name: storedInfo.name ?? bike.name,
      totalDistanceKm: hasDisplayValue(bike.distance) ? parseNumber(bike.distance) : "",
      totalHours: hasDisplayValue(bike.hours) ? parseNumber(bike.hours) : "",
    };
    const bikeParts = partsForBike(bikeId);
    const costSummary = overviewCostSummary(bikeId);
    const statusFor = (statusKey) => ({
      good: { label: "良好", className: "good" },
      checked_ok: { label: "問題なし", className: "good" },
      needs_check: { label: "確認", className: "check" },
      caution: { label: "確認推奨", className: "check" },
      replacement_candidate: { label: "交換近い", className: "warn" },
      needs_service: { label: "要整備", className: "warn" },
    }[statusKey] || { label: "確認", className: "check" });
    const namedPart = (name) => bikeParts.find((part) => String(part.name || "").includes(name)) || {};
    const serviceRows = [
      { icon: "link-2", name: "チェーン", fallback: "注油まであと154km", part: namedPart("チェーン") },
      { icon: "disc-3", name: "ブレーキ", fallback: "問題なし", part: namedPart("ブレーキ") },
      { icon: "circle", name: "タイヤ", fallback: "確認推奨", part: namedPart("タイヤ") },
      { icon: "settings-2", name: "スプロケット", fallback: "良好", part: namedPart("スプロケット") },
    ].map((row) => {
      const part = row.part || {};
      const meta = statusFor(part.status || (row.name === "タイヤ" ? "caution" : "good"));
      const detail = hasDisplayValue(part.remainingLabel) ? part.remainingLabel : hasDisplayValue(part.nextAction) ? part.nextAction : row.fallback;
      return `
        <article class="detail-service-row">
          <i data-lucide="${row.icon}"></i>
          <div>
            <strong>${row.name}</strong>
            <span>${escapeHtml(detail)}</span>
            <span class="detail-row-progress"><span style="width:${partProgress(part)}%"></span></span>
          </div>
          <em class="${meta.className}">${meta.label}</em>
        </article>
      `;
    }).join("");
    const summaryRows = [
      ["総走行距離", optionalDistanceDisplay(bike.distance), "primary"],
      ["今月走行", formatDistance(parseNumber(bike.monthlyDistance), unitSettings, 0), ""],
      ["使用時間", hasDisplayValue(bike.hours) ? `${formatNumber(parseNumber(bike.hours), 0)} h` : "未設定", ""],
      ["年間維持費", formatCurrency(costSummary.total, unitSettings), ""],
    ].map(([label, value, className]) => `<article class="${className}"><span>${label}</span><strong>${value}</strong></article>`).join("");
    const memo = hasDisplayValue(info.memo) ? escapeHtml(String(info.memo)) : "異音・ブレーキ感・変速違和感なし。次回点検時にタイヤ摩耗を確認。";
    list.innerHTML = `
      <section class="detail-section">
        <h2>走行サマリー</h2>
        <div class="detail-summary-grid">${summaryRows}</div>
      </section>
      <section class="detail-section">
        <h2>整備状態</h2>
        <div class="detail-service-list">${serviceRows}</div>
      </section>
      <section class="detail-section">
        <h2>メモ</h2>
        <article class="detail-memo-card"><p>${memo}</p></article>
      </section>
      <section class="detail-section detail-album-entry">
        <div class="detail-section-heading"><h2>アルバム</h2><button class="text-action js-open-bike-album" data-bike-id="${escapeHtml(bikeId)}" type="button">写真を見る</button></div>
        <p class="detail-album-entry-copy">${albumPhotos.filter((photo) => photo.bikeId === bikeId).length}枚の記録写真</p>
      </section>
    `;
    window.lucide?.createIcons();
  };
  const renderDetailHistoryLegacy = (bikeId = currentBikeId) => {
    const panel = phone.querySelector('[data-detail-panel="history"]');
    if (!panel) return;
    const costRecords = collectCostData()
      .filter((item) => item.bikeId === bikeId)
      .map((item) => ({
        icon: "receipt-japanese-yen",
        date: item.date,
        title: item.title,
        detail: `${formatCurrency(costAmount(item), unitSettings)} ・ ${costCategoryMeta(item.category)[1]}`,
      }));
    const maintenanceRecords = maintenanceHistory
      .filter((item) => !item.bikeId || item.bikeId === bikeId)
      .filter((item) => item.workType !== "費用")
      .map((item) => {
        const value = typeof item.cost === "object" ? item.cost?.baseAmountJPY : item.cost;
        return {
          icon: item.icon || "wrench",
          date: item.date || item.completedAt || todayISO(),
          title: item.title || item.work || "整備記録",
          detail: value > 0 ? formatCurrency(parseNumber(value), unitSettings) : item.note || "整備",
        };
      });
    const records = [...costRecords, ...maintenanceRecords]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 30);
    panel.innerHTML = `
      <div class="maintenance-history">
        ${records.map((item) => `<article><i data-lucide="${item.icon}"></i><div><h3>${escapeHtml(item.title)}</h3><p>${formatDisplayDate(item.date, unitSettings.dateFormat)} ・ ${escapeHtml(item.detail)}</p></div></article>`).join("") || `<div class="detail-placeholder"><i data-lucide="history"></i><h3>履歴</h3><p>このバイクの履歴はまだありません。</p></div>`}
      </div>
    `;
    window.lucide?.createIcons();
  };

  const DETAIL_HISTORY_FILTERS = [
    ["all", "すべて"],
    ["ride", "ライド"],
    ["maintenance", "整備"],
    ["part", "パーツ"],
    ["cost", "費用"],
    ["memo", "メモ"],
  ];
  const DETAIL_HISTORY_META = {
    ride: { label: "ライド", icon: "route", className: "ride" },
    maintenance: { label: "整備", icon: "wrench", className: "maintenance" },
    part: { label: "パーツ", icon: "settings-2", className: "part" },
    cost: { label: "費用", icon: "receipt-japanese-yen", className: "cost" },
    memo: { label: "メモ", icon: "message-square-text", className: "memo" },
  };
  const detailHistoryDate = (value) => value || todayISO();
  const detailHistoryAmount = (value) => {
    if (value && typeof value === "object") return parseNumber(value.baseAmountJPY ?? value.originalAmount);
    return parseNumber(value);
  };
  const detailHistoryMonthLabel = (key) => {
    const [year, month] = String(key || "").split("-");
    return year && month ? `${year}年${Number(month)}月` : "日付未設定";
  };
  const detailHistoryDayLabel = (date) => {
    const [, , day] = String(date || "").split("-");
    return day ? `${Number(day)}` : "--";
  };
  const detailHistorySnippet = (text, limit = 54) => {
    const value = String(text || "").replace(/\s+/g, " ").trim();
    return value.length > limit ? `${value.slice(0, limit)}...` : value;
  };
  const detailHistoryTagsHtml = (tags = []) => tags.filter(Boolean).slice(0, 4).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
  const collectDetailHistory = (bikeId = currentBikeId) => {
    const rideItems = collectRideData().map(normalizeRide).filter((item) => item.bikeId === bikeId).map((ride) => {
      const tags = rideConditionTags(ride);
      return {
        id: `ride:${ride.id}`,
        sourceId: ride.id,
        type: "ride",
        date: detailHistoryDate(ride.date),
        title: ride.title || "ライド",
        description: `${formatDistance(ride.distanceKm || 0, unitSettings, 1)} / ${ride.duration || "時間未設定"}${ride.location ? ` / ${ride.location}` : ""}`,
        detail: ride.memo || ride.maintenanceImpact || "",
        tags,
        relatedRideId: ride.id,
        raw: ride,
      };
    });
    const maintenanceItemsForHistory = maintenanceHistory.filter((item) => item.bikeId === bikeId).map((item) => {
      const amount = detailHistoryAmount(item.cost);
      const isCost = item.workType === "費用" || item.source === "cost";
      const isPart = String(item.workType || item.title || "").includes("交換");
      const type = isCost ? "cost" : isPart ? "part" : "maintenance";
      const partLabel = item.part && maintenancePartLabelSafe(item.part) !== item.part ? maintenancePartLabelSafe(item.part) : item.part;
      return {
        id: `maintenance:${item.id || `${item.title}-${item.date}`}`,
        sourceId: item.id || "",
        type,
        date: detailHistoryDate(item.date || item.completedAt),
        title: item.title || item.work || (type === "part" ? "パーツ交換" : "整備記録"),
        description: [type === "part" ? "交換記録" : item.workType || "整備", partLabel, item.distanceKm ? formatDistance(item.distanceKm, unitSettings, 0) : ""].filter(Boolean).join(" / "),
        detail: item.note || "",
        amount,
        tags: [partLabel, item.workType].filter(Boolean),
        relatedPartName: partLabel || "",
        raw: item,
      };
    });
    const costItems = collectCostData().filter((item) => item.bikeId === bikeId).map((item) => {
      const [, categoryLabel] = costCategoryMeta(item.category);
      return {
        id: `cost:${item.id}`,
        sourceId: item.id,
        type: "cost",
        date: detailHistoryDate(item.date),
        title: item.title || item.part || "費用記録",
        description: `${formatCurrency(costAmount(item), unitSettings)} / ${categoryLabel}`,
        detail: item.memo || item.relatedPart || "",
        amount: costAmount(item),
        tags: [categoryLabel, item.relatedPart].filter(Boolean),
        relatedPartName: item.relatedPart || item.part || "",
        raw: item,
      };
    });
    const partItems = partsForBike(bikeId).filter((part) => part.installDate).map((part) => ({
      id: `part:${part.id}:${part.installDate}`,
      sourceId: part.id,
      type: "part",
      date: detailHistoryDate(part.installDate),
      title: `${part.name || "パーツ"} 交換`,
      description: [part.name, partSpecText(part)].filter(Boolean).join(" / ") || "パーツ交換",
      detail: part.memo || "",
      amount: parseNumber(part.priceJPY),
      tags: [partCategoryMeta(part.category).label, part.status ? partStatusMeta(part.status).label : ""].filter(Boolean),
      relatedPartId: part.id,
      raw: part,
    }));
    const info = bikeInfoStore[bikeId] || {};
    const bikeMemo = hasDisplayValue(info.memo) ? [{
      id: `memo:bike:${bikeId}`,
      sourceId: bikeId,
      type: "memo",
      date: detailHistoryDate(info.purchaseDate),
      title: "バイクメモ",
      description: detailHistorySnippet(info.memo),
      detail: info.memo,
      tags: ["基本情報"],
      raw: info,
    }] : [];
    const partMemos = partsForBike(bikeId).filter((part) => hasDisplayValue(part.memo)).map((part) => ({
      id: `memo:part:${part.id}`,
      sourceId: part.id,
      type: "memo",
      date: detailHistoryDate(part.installDate),
      title: `${part.name || "パーツ"} メモ`,
      description: detailHistorySnippet(part.memo),
      detail: part.memo,
      tags: ["パーツ", part.name].filter(Boolean),
      relatedPartId: part.id,
      raw: part,
    }));
    return [...rideItems, ...maintenanceItemsForHistory, ...costItems, ...partItems, ...bikeMemo, ...partMemos]
      .filter((item) => item.date)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
  };
  const detailHistoryCardHtml = (item) => {
    const meta = DETAIL_HISTORY_META[item.type] || DETAIL_HISTORY_META.memo;
    return `
      <button class="detail-history-card ${meta.className}" data-history-id="${escapeHtml(item.id)}" type="button">
        <time datetime="${escapeHtml(item.date)}"><b>${detailHistoryDayLabel(item.date)}</b><span>${formatDisplayDate(item.date, unitSettings.dateFormat)}</span></time>
        <span class="detail-history-body">
          <span class="detail-history-title-row">
            <strong>${escapeHtml(item.title)}</strong>
            <span class="detail-history-side">
              <span class="detail-history-kicker">${meta.label}</span>
              ${item.amount > 0 ? `<span class="detail-history-amount">${formatCurrency(item.amount, unitSettings)}</span>` : ""}
            </span>
          </span>
          <em>${escapeHtml(detailHistorySnippet(item.description || item.detail || ""))}</em>
          ${item.tags?.length ? `<span class="detail-history-tags">${detailHistoryTagsHtml(item.tags)}</span>` : ""}
        </span>
      </button>
    `;
  };
  const renderDetailHistory = (bikeId = currentBikeId) => {
    const panel = phone.querySelector('[data-detail-panel="history"]');
    if (!panel) return;
    if (!DETAIL_HISTORY_FILTERS.some(([key]) => key === detailHistoryFilter)) detailHistoryFilter = "all";
    const allRecords = collectDetailHistory(bikeId);
    const records = detailHistoryFilter === "all" ? allRecords : allRecords.filter((item) => item.type === detailHistoryFilter);
    const groups = records.reduce((map, item) => {
      const key = item.date?.slice(0, 7) || "unknown";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
      return map;
    }, new Map());
    panel.classList.add("detail-history-panel");
    panel.innerHTML = `
      ${records.length ? `<div class="detail-history-timeline">
        <div class="detail-history-head">
          <h2>履歴</h2>
          <span>全${records.length}件</span>
        </div>
        ${[...groups.entries()].map(([key, items]) => `
          <section class="detail-history-month">
            <div class="detail-history-month-heading">
              <h3>${detailHistoryMonthLabel(key)}</h3>
              <strong>${items.length}件</strong>
            </div>
            <div class="detail-history-list">${items.map(detailHistoryCardHtml).join("")}</div>
          </section>
        `).join("")}
      </div>` : `<div class="empty-state compact-empty detail-history-empty"><i data-lucide="history"></i><h3>まだ履歴がありません</h3><p>ライド・整備・費用を記録するとここに表示されます</p></div>`}
    `;
    window.lucide?.createIcons();
  };

  const SALE_STATUS_META = {
    not_considered: { label: "未検討", icon: "leaf", className: "neutral", copy: "今は記録だけを静かに置いておけます。" },
    considering: { label: "検討中", icon: "messages-square", className: "blue", copy: "必要な情報を少しずつ整理できます。" },
    preparing: { label: "出品準備中", icon: "clipboard-check", className: "amber", copy: "写真や状態説明の抜けを確認しやすくします。" },
    sold: { label: "売却済み", icon: "archive", className: "green", copy: "手放した記録として保存されています。" },
  };
  const SALE_CHECKLIST_ITEMS = [
    ["frame", "フレーム傷の確認"],
    ["components", "パーツ構成の確認"],
    ["wheels", "ホイール/タイヤ状態"],
    ["brakes", "ブレーキ状態"],
    ["accessories", "付属品"],
    ["registration", "防犯登録/譲渡関連メモ"],
    ["photos", "写真撮影"],
    ["test", "動作確認"],
  ];
  const SALE_DEFAULT_ACCESSORIES = [
    ["charger", "充電器"],
    ["light", "ライト"],
    ["bottleCage", "ボトルケージ"],
    ["pedals", "ペダル"],
    ["spares", "予備パーツ"],
    ["warranty", "保証書"],
    ["manual", "説明書"],
  ];
  const SALE_SEVERITY_META = {
    scratch: { label: "小傷", className: "low" },
    note: { label: "要説明", className: "medium" },
    repair: { label: "要修理", className: "high" },
  };

  const defaultSaleData = () => ({
    status: "not_considered",
    askingPriceJPY: "",
    marketMemo: "",
    checklist: Object.fromEntries(SALE_CHECKLIST_ITEMS.map(([key]) => [key, false])),
    accessories: Object.fromEntries(SALE_DEFAULT_ACCESSORIES.map(([key]) => [key, false])),
    customAccessories: [],
    issues: [],
    sold: { priceJPY: "", date: "", memo: "" },
  });

  const saleDataForBike = (bikeId = currentBikeId) => {
    const defaults = defaultSaleData();
    const stored = bikeInfoStore[bikeId]?.sale || {};
    const data = {
      ...defaults,
      ...stored,
      checklist: { ...defaults.checklist, ...(stored.checklist || {}) },
      accessories: { ...defaults.accessories, ...(stored.accessories || {}) },
      customAccessories: Array.isArray(stored.customAccessories) ? stored.customAccessories : [],
      issues: Array.isArray(stored.issues) ? stored.issues : [],
      sold: { ...defaults.sold, ...(stored.sold || {}) },
    };
    bikeInfoStore[bikeId] = { ...(bikeInfoStore[bikeId] || DEFAULT_BIKE_INFO[bikeId] || {}), sale: data };
    return data;
  };

  const saveSaleData = (bikeId = currentBikeId, options = {}) => {
    saveBikeInfoStore();
    if (options.refreshHome) refreshBikeCards();
  };

  const saleRecentMaintenanceDate = (bikeId) => {
    const dates = maintenanceHistory
      .filter((item) => item.bikeId === bikeId)
      .map((item) => item.date || item.completedAt)
      .filter(Boolean)
      .sort((a, b) => String(b).localeCompare(String(a)));
    return dates[0] || "";
  };

  const salePartReplacementCount = (bikeId) => {
    const installedParts = partsForBike(bikeId).filter((part) => part.installDate).length;
    const historyParts = maintenanceHistory.filter((item) => item.bikeId === bikeId && String(item.workType || item.title || "").includes("交換")).length;
    return installedParts + historyParts;
  };

  const saleAccessoriesText = (sale) => {
    const base = SALE_DEFAULT_ACCESSORIES
      .filter(([key]) => sale.accessories[key])
      .map(([, label]) => label);
    const custom = sale.customAccessories.filter((item) => item.checked !== false).map((item) => item.label);
    return [...base, ...custom].filter(Boolean);
  };

  const saleListingText = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    const info = bikeInfoStore[bikeId] || {};
    const sale = saleDataForBike(bikeId);
    const parts = overviewMainParts(bikeId, ensureBikeComponents(bikeId))
      .map((item) => `${item.label}: ${item.detail}`)
      .filter((line) => !line.includes("登録なし"));
    const recentMaintenance = collectDetailHistory(bikeId)
      .filter((item) => ["maintenance", "part"].includes(item.type))
      .slice(0, 4)
      .map((item) => `・${formatDisplayDate(item.date, unitSettings.dateFormat)} ${item.title}`);
    const issues = sale.issues.map((item) => {
      const meta = SALE_SEVERITY_META[item.severity] || SALE_SEVERITY_META.note;
      return `・${meta.label}: ${item.text}`;
    });
    const accessories = saleAccessoriesText(sale);
    const lines = [
      `${displayBikeName(bikeId, bike.name)} の出品説明メモ`,
      "",
      `車体: ${[info.brand, info.model, info.year].filter(hasDisplayValue).join(" ") || displayBikeName(bikeId, bike.name)}`,
      `走行距離: ${optionalDistanceDisplay(bike.distance)}`,
      info.purchaseDate ? `購入日: ${formatDisplayDate(info.purchaseDate, unitSettings.dateFormat)}` : "",
      sale.askingPriceJPY ? `希望売却価格: ${formatCurrency(parseNumber(sale.askingPriceJPY), unitSettings)}` : "",
      "",
      "主なパーツ",
      parts.length ? parts.map((line) => `・${line}`).join("\n") : "・未登録",
      "",
      "整備履歴",
      recentMaintenance.length ? recentMaintenance.join("\n") : "・必要に応じて追記してください",
      "",
      "傷や注意点",
      issues.length ? issues.join("\n") : "・目立つ傷や不具合は確認中です",
      "",
      "付属品",
      accessories.length ? accessories.map((item) => `・${item}`).join("\n") : "・付属品は確認中です",
      sale.marketMemo ? `\n相場メモ\n${sale.marketMemo}` : "",
    ].filter((line) => line !== "");
    return lines.join("\n");
  };

  const saleValueRows = (bikeId, sale) => {
    const bike = bikes[bikeId] || {};
    const info = bikeInfoStore[bikeId] || {};
    const costSummary = overviewCostSummary(bikeId);
    return [
      ["購入価格", hasDisplayValue(info.purchasePriceJPY) ? formatCurrency(parseNumber(info.purchasePriceJPY), unitSettings) : "未設定"],
      ["購入日", info.purchaseDate ? formatDisplayDate(info.purchaseDate, unitSettings.dateFormat) : "未設定"],
      ["総走行距離", optionalDistanceDisplay(bike.distance)],
      ["今年の維持費", formatCurrency(costSummary.total, unitSettings)],
      ["パーツ交換履歴数", `${salePartReplacementCount(bikeId)}件`],
      ["直近整備日", saleRecentMaintenanceDate(bikeId) ? formatDisplayDate(saleRecentMaintenanceDate(bikeId), unitSettings.dateFormat) : "未記録"],
      ["希望売却価格", `<input class="sale-inline-input" data-sale-field="askingPriceJPY" inputmode="numeric" value="${escapeHtml(String(sale.askingPriceJPY || ""))}" placeholder="未設定">`],
      ["相場メモ", `<textarea class="sale-inline-textarea" data-sale-field="marketMemo" rows="3" placeholder="相場や比較した出品をメモ">${escapeHtml(sale.marketMemo || "")}</textarea>`],
    ];
  };

  const salePanelMarkup = (bikeId = currentBikeId) => {
    const sale = saleDataForBike(bikeId);
    const status = SALE_STATUS_META[sale.status] || SALE_STATUS_META.not_considered;
    const checkedCount = SALE_CHECKLIST_ITEMS.filter(([key]) => sale.checklist[key]).length;
    const listing = saleListingText(bikeId);
    return `
      <div class="sale-tab">
        <article class="sale-status-card ${status.className}">
          <div class="sale-status-main">
            <span><i data-lucide="${status.icon}"></i></span>
            <div><p>売却準備ステータス</p><h2>${status.label}</h2><small>${status.copy}</small></div>
          </div>
          <div class="sale-status-actions">
            ${Object.entries(SALE_STATUS_META).map(([key, meta]) => `<button class="${sale.status === key ? "active" : ""}" data-sale-status="${key}" type="button">${meta.label}</button>`).join("")}
          </div>
        </article>

        <article class="sale-card">
          <div class="section-head compact"><h2>価値サマリー</h2><span>記録整理</span></div>
          <div class="sale-value-grid">
            ${saleValueRows(bikeId, sale).map(([label, value]) => `<label class="sale-value-row"><span>${label}</span><strong>${value}</strong></label>`).join("")}
          </div>
        </article>

        <article class="sale-card">
          <div class="section-head compact"><h2>出品前チェックリスト</h2><span>${checkedCount}/${SALE_CHECKLIST_ITEMS.length}</span></div>
          <div class="sale-checklist">
            ${SALE_CHECKLIST_ITEMS.map(([key, label]) => `<button class="${sale.checklist[key] ? "checked" : ""}" data-sale-check="${key}" type="button"><i data-lucide="${sale.checklist[key] ? "check-circle-2" : "circle"}"></i><span>${label}</span></button>`).join("")}
          </div>
        </article>

        <article class="sale-card">
          <div class="section-head compact"><h2>付属品リスト</h2><span>必要なものだけ</span></div>
          <div class="sale-accessory-grid">
            ${SALE_DEFAULT_ACCESSORIES.map(([key, label]) => `<button class="${sale.accessories[key] ? "checked" : ""}" data-sale-accessory="${key}" type="button"><i data-lucide="${sale.accessories[key] ? "check" : "plus"}"></i>${label}</button>`).join("")}
            ${sale.customAccessories.map((item) => `<button class="${item.checked !== false ? "checked" : ""}" data-sale-custom-accessory="${escapeHtml(item.id)}" type="button"><i data-lucide="${item.checked !== false ? "check" : "plus"}"></i>${escapeHtml(item.label)}<em data-sale-delete-accessory="${escapeHtml(item.id)}">×</em></button>`).join("")}
          </div>
          <div class="sale-add-row"><input class="js-sale-accessory-label" placeholder="自由追加"><button class="mini-action js-sale-add-accessory" type="button">追加</button></div>
        </article>

        <article class="sale-card">
          <div class="section-head compact"><h2>傷・不具合メモ</h2><span>説明用</span></div>
          <div class="sale-issue-list">
            ${sale.issues.map((item) => { const meta = SALE_SEVERITY_META[item.severity] || SALE_SEVERITY_META.note; return `<article><em class="${meta.className}">${meta.label}</em><p>${escapeHtml(item.text)}</p><button data-sale-delete-issue="${escapeHtml(item.id)}" type="button" aria-label="削除"><i data-lucide="x"></i></button></article>`; }).join("") || `<p class="quiet-copy">気になる点を見つけたら、短く残しておけます。</p>`}
          </div>
          <div class="sale-issue-form">
            <select class="js-sale-issue-severity">${Object.entries(SALE_SEVERITY_META).map(([key, meta]) => `<option value="${key}">${meta.label}</option>`).join("")}</select>
            <input class="js-sale-issue-text" placeholder="例: 左チェーンステーに小傷">
            <button class="mini-action js-sale-add-issue" type="button">追加</button>
          </div>
          <button class="sale-photo-button" type="button"><i data-lucide="image-plus"></i>写真添付</button>
        </article>

        <article class="sale-card sale-preview-card">
          <div class="section-head compact"><h2>出品文プレビュー</h2><span>テンプレート生成</span></div>
          <textarea class="sale-listing-preview" readonly>${escapeHtml(listing)}</textarea>
          <div class="sheet-actions"><button class="primary-action js-sale-copy-listing" type="button"><i data-lucide="copy"></i>コピー</button><button class="mini-action js-sale-open-sold" type="button">売却済みにする</button></div>
        </article>
      </div>
    `;
  };

  const renderSaleTab = (bikeId = currentBikeId) => {
    const panel = phone.querySelector("[data-sale-panel]");
    if (!panel) return;
    panel.innerHTML = salePanelMarkup(bikeId);
    window.lucide?.createIcons();
  };

  const openSaleSheet = (bikeId = currentBikeId) => {
    openDynamicSheet("sale-prep", "売却準備", `<div class="detail-sale-panel" data-sale-panel>${salePanelMarkup(bikeId)}</div>`, "sale-prep-bottom-sheet");
  };

  const refreshSalePreview = () => {
    const preview = phone.querySelector(".sale-listing-preview");
    if (preview) preview.value = saleListingText(currentBikeId);
  };

  const openSoldSheet = () => {
    const sale = saleDataForBike(currentBikeId);
    openDynamicSheet("sale-sold", "売却済みとして記録", `
      <div class="form-grid sale-sold-form">
        <label class="form-field"><span>売却価格</span><input name="priceJPY" inputmode="numeric" value="${escapeHtml(String(sale.sold.priceJPY || sale.askingPriceJPY || ""))}" placeholder="例: 180000"></label>
        <label class="form-field"><span>売却日</span><input name="date" type="date" value="${escapeHtml(sale.sold.date || todayISO())}"></label>
        <label class="form-field full"><span>メモ</span><textarea name="memo" rows="4" placeholder="受け渡しや譲渡関連の記録">${escapeHtml(sale.sold.memo || "")}</textarea></label>
        <div class="simple-copy full"><p>このバイクを売却済みとして保存します。ホームでは通常のバイク情報としては目立たない位置に回します。</p></div>
        <div class="sheet-actions full"><button class="mini-action js-close-sheet" type="button">キャンセル</button><button class="primary-action js-sale-save-sold" type="button">記録する</button></div>
      </div>
    `, "simple-info-sheet");
  };
  const openDetailHistorySheet = (historyId) => {
    const item = collectDetailHistory(currentBikeId).find((record) => record.id === historyId);
    if (!item) return;
    const meta = DETAIL_HISTORY_META[item.type] || DETAIL_HISTORY_META.memo;
    const rows = [
      ["日付", formatDisplayDate(item.date, unitSettings.dateFormat)],
      ["種類", meta.label],
      item.amount > 0 ? ["金額", formatCurrency(item.amount, unitSettings)] : null,
      item.description ? ["内容", item.description] : null,
    ].filter(Boolean).map(([label, value]) => `<article class="detail-history-info-row${label === "内容" ? " full" : ""}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`);
    const rideButton = item.relatedRideId ? `<button class="mini-action js-history-open-ride" data-ride-id="${escapeHtml(item.relatedRideId)}" type="button"><span>関連ライドを見る</span><i data-lucide="chevron-right"></i></button>` : "";
    const partButton = item.relatedPartId ? `<button class="mini-action js-history-open-part" data-part-id="${escapeHtml(item.relatedPartId)}" type="button"><span>関連パーツを見る</span><i data-lucide="chevron-right"></i></button>` : "";
    const namedPart = !item.relatedPartId && item.relatedPartName ? partsForBike(currentBikeId).find((part) => part.name === item.relatedPartName || part.id === item.relatedPartName) : null;
    const namedPartButton = namedPart ? `<button class="mini-action js-history-open-part" data-part-id="${escapeHtml(namedPart.id)}" type="button"><span>関連パーツを見る</span><i data-lucide="chevron-right"></i></button>` : "";
    openDynamicSheet("detail-history", "履歴の詳細", `
      <section class="detail-history-sheet ${meta.className}">
        <div class="detail-history-sheet-head"><span><i data-lucide="${meta.icon}"></i></span><div><p>${meta.label}</p><h3>${escapeHtml(item.title)}</h3></div></div>
        <div class="detail-history-info-grid">${rows.join("")}</div>
        ${item.detail ? `<div class="detail-history-note"><p>${escapeHtml(item.detail)}</p></div>` : ""}
        ${item.tags?.length ? `<div class="detail-history-tags sheet-tags">${detailHistoryTagsHtml(item.tags)}</div>` : ""}
        ${rideButton || partButton || namedPartButton ? `<div class="sheet-actions">${rideButton}${partButton || namedPartButton}</div>` : ""}
      </section>
    `, "detail-history-bottom-sheet");
  };

  const partStatusMeta = (status) => ({
    ...(PART_STATUS_META[status] || PART_STATUS_META.good),
    label: {
      good: "\u826f\u597d",
      needs_check: "\u8981\u78ba\u8a8d",
      caution: "\u8981\u78ba\u8a8d",
      replacement_candidate: "\u4ea4\u63db\u8fd1\u3044",
      needs_service: "\u671f\u9650\u8d85\u904e",
    }[status] || "\u8981\u78ba\u8a8d",
  });

  const PART_CATEGORY_ORDER_DETAIL = ["drivetrain", "brake", "wheel", "cockpit", "frame", "electronic", "other"];
  const PART_CATEGORY_DETAIL_META = {
    drivetrain: { label: "\u99c6\u52d5\u7cfb", icon: "settings-2" },
    brake: { label: "\u30d6\u30ec\u30fc\u30ad", icon: "disc-3" },
    wheel: { label: "\u30db\u30a4\u30fc\u30eb / \u30bf\u30a4\u30e4", icon: "circle-dot" },
    cockpit: { label: "\u64cd\u4f5c\u7cfb", icon: "sliders-horizontal" },
    frame: { label: "\u30d5\u30ec\u30fc\u30e0\u5468\u308a", icon: "frame" },
    electronic: { label: "\u96fb\u5b50\u7cfb", icon: "zap" },
    other: { label: "\u305d\u306e\u4ed6", icon: "boxes" },
  };
  const PART_VIEW_MODES = [
    ["status", "\u72b6\u614b\u9806"],
    ["category", "\u30ab\u30c6\u30b4\u30ea\u9806"],
    ["distance", "\u4f7f\u7528\u8ddd\u96e2\u9806"],
  ];
  const PART_MORE_VIEW_MODES = [
    ["target", "\u4ea4\u63db\u76ee\u5b89\u9806"],
  ];
  const PART_STATUS_RANK = { needs_service: 0, replacement_candidate: 1, needs_check: 2, caution: 3, good: 4 };

  const partCategoryMeta = (category) => PART_CATEGORY_DETAIL_META[category] || PART_CATEGORY_DETAIL_META.other;
  const partSpecText = (part) => [part.brand, part.grade, part.model].filter(hasDisplayValue).join(" / ") || "\u672a\u8a2d\u5b9a";
  const partUsageKm = (part) => Number(part.usageDistanceKm ?? part.usageKm ?? Math.max(0, parseNumber(bikes[part.bikeId || currentBikeId]?.distance) - parseNumber(part.installedDistanceKm || 0))) || 0;
  const partTargetKm = (part) => Number(part.replacementTargetKm ?? part.recommendedKm ?? parseNumber(part.replacementTarget)) || 0;
  const partCostTotal = (part, bikeId = currentBikeId) => sumCostItems(collectCostData().filter((item) => item.bikeId === bikeId && [item.relatedPart, item.part, item.title].some((value) => String(value || "").includes(part.name || part.id))));
  const partProgress = (part) => {
    const target = partTargetKm(part);
    if (!target) return 0;
    return Math.min(100, Math.max(0, Math.round((partUsageKm(part) / target) * 100)));
  };
  const partDecisionText = (part) => {
    const usage = partUsageKm(part);
    const target = partTargetKm(part);
    if (part.status === "needs_service") {
      if (target) return `\u4ea4\u63db\u76ee\u5b89\u3092 ${formatDistance(Math.max(0, usage - target), unitSettings, 0)} \u8d85\u904e`;
      return "\u4ea4\u63db\u30fb\u6574\u5099\u76ee\u5b89\u3092\u78ba\u8a8d";
    }
    if (hasDisplayValue(part.nextAction)) return part.nextAction;
    if (hasDisplayValue(part.remainingLabel)) return part.remainingLabel;
    if (target) {
      const remaining = target - usage;
      return remaining > 0 ? `\u6b8b\u308a ${formatDistance(remaining, unitSettings, 0)}` : `\u4ea4\u63db\u76ee\u5b89\u3092 ${formatDistance(Math.abs(remaining), unitSettings, 0)} \u8d85\u904e`;
    }
    return "\u6b21\u56de\u70b9\u691c\u6642\u306b\u78ba\u8a8d";
  };

  const partsForBike = (bikeId = currentBikeId, includeHidden = false) => {
    const seedBikeId = "new-road";
    if (!isPresetBike(bikeId) && !DETAIL_PARTS.some((part) => part.bikeId === bikeId)) return [];
    return DETAIL_PARTS
      .filter((part) => part.bikeId === bikeId || (!part.bikeId && bikeId === seedBikeId))
      .filter((part) => includeHidden || !part.hidden)
      .map((part) => ({ ...part, bikeId: part.bikeId || seedBikeId }));
  };

  const sortedPartsForView = (parts) => [...parts].sort((a, b) => {
    if (partsEditMode) return (a.order ?? 0) - (b.order ?? 0);
    if (partViewMode === "category") return PART_CATEGORY_ORDER_DETAIL.indexOf(a.category || "other") - PART_CATEGORY_ORDER_DETAIL.indexOf(b.category || "other") || a.name.localeCompare(b.name);
    if (partViewMode === "distance") return partUsageKm(b) - partUsageKm(a);
    if (partViewMode === "target") return (partTargetKm(a) || Number.MAX_SAFE_INTEGER) - (partTargetKm(b) || Number.MAX_SAFE_INTEGER);
    return (PART_STATUS_RANK[a.status] ?? 9) - (PART_STATUS_RANK[b.status] ?? 9) || partUsageKm(b) - partUsageKm(a);
  });

  const renderPartCard = (part, bikeId = currentBikeId) => {
    const status = partStatusMeta(part.status);
    const usage = partUsageKm(part);
    return `
      <article class="part-card ${status.className} ${partsEditMode ? "is-editing" : ""}" data-part-id="${escapeHtml(part.id)}">
        ${partsEditMode ? `<button class="part-drag-handle js-part-move" data-part-id="${escapeHtml(part.id)}" data-direction="up" type="button" aria-label="\u4e0a\u3078"><i data-lucide="grip-vertical"></i></button>` : ""}
        <button class="part-card-main js-part-detail" data-part-id="${escapeHtml(part.id)}" type="button">
          <span class="part-icon"><i data-lucide="${part.icon || partCategoryMeta(part.category).icon}"></i></span>
          <span class="part-copy">
            <span class="part-title-row"><strong>${escapeHtml(part.name || "\u540d\u79f0\u672a\u8a2d\u5b9a")}</strong><em class="part-status ${status.className}">${status.label}</em></span>
            <span class="part-spec">${escapeHtml(partSpecText(part))}</span>
            <span class="part-meta-line decision"><span>\u4f7f\u7528 ${formatDistance(usage, unitSettings, 0)}</span><strong>${escapeHtml(partDecisionText(part))}</strong></span>
            <span class="part-progress-line"><span style="width:${partProgress(part)}%"></span></span>
          </span>
          <i class="part-chevron" data-lucide="chevron-right"></i>
        </button>
      </article>
    `;
  };

  const renderPartsTab = (bikeId = currentBikeId) => {
    const list = phone.querySelector(".detail-parts-list");
    if (!list) return;
    const parts = partsForBike(bikeId);
    const ordered = sortedPartsForView(parts);
    const groupHtml = (groupParts, title = "") => `
      <section class="parts-card-list">
        ${title ? `<h3 class="parts-group-title">${title}</h3>` : ""}
        ${groupParts.map((part) => renderPartCard(part, bikeId)).join("")}
      </section>
    `;
    const body = partViewMode === "category"
      ? PART_CATEGORY_ORDER_DETAIL.map((category) => {
          const categoryParts = ordered.filter((part) => (part.category || "other") === category);
          if (!categoryParts.length) return "";
          const meta = partCategoryMeta(category);
          return groupHtml(categoryParts, `<i data-lucide="${meta.icon}"></i>${meta.label}<span>${categoryParts.length}</span>`);
        }).join("")
      : groupHtml(ordered);
    list.innerHTML = `
      <section class="detail-section detail-parts-section">
        <h2>パーツ一覧</h2>
        ${partsEditMode ? `<div class="parts-edit-strip"><i data-lucide="grip-vertical"></i><span>編集モード中</span><button class="js-parts-edit-toggle" type="button">完了</button></div>` : ""}
      </section>
      ${parts.length ? body : `<div class="empty-state compact-empty parts-empty"><i data-lucide="settings-2"></i><h3>\u30d1\u30fc\u30c4\u304c\u767b\u9332\u3055\u308c\u3066\u3044\u307e\u305b\u3093</h3><p>\u30c1\u30a7\u30fc\u30f3\u3084\u30bf\u30a4\u30e4\u3092\u767b\u9332\u3059\u308b\u3068\u72b6\u614b\u7ba1\u7406\u3067\u304d\u307e\u3059</p><button class="primary-action js-part-add" type="button">\u30d1\u30fc\u30c4\u3092\u8ffd\u52a0</button></div>`}
    `;
    window.lucide?.createIcons();
  };

  const findDetailPart = (partId, includeHidden = true) => partsForBike(currentBikeId, includeHidden).find((item) => item.id === partId) || DETAIL_PARTS.find((item) => item.id === partId);
  const partHistoryItems = (part, bikeId = currentBikeId) => maintenanceHistory.filter((item) => (!item.bikeId || item.bikeId === bikeId) && [item.part, item.title, item.note].some((value) => String(value || "").includes(part.name || part.id))).slice(0, 5);
  const partCostItems = (part, bikeId = currentBikeId) => collectCostData().filter((item) => item.bikeId === bikeId && [item.relatedPart, item.part, item.title].some((value) => String(value || "").includes(part.name || part.id))).slice(0, 5);

  const openPartDetailSheet = (partId) => {
    const part = findDetailPart(partId);
    if (!part) return;
    const status = partStatusMeta(part.status);
    const history = partHistoryItems(part);
    const costs = partCostItems(part);
    openDynamicSheet("part-detail", part.name || "\u30d1\u30fc\u30c4\u8a73\u7d30", `
      <div class="part-detail-sheet" data-part-id="${escapeHtml(part.id)}">
        <div class="part-detail-hero ${status.className}"><span class="part-icon"><i data-lucide="${part.icon || partCategoryMeta(part.category).icon}"></i></span><div><strong>${escapeHtml(part.name || "\u540d\u79f0\u672a\u8a2d\u5b9a")}</strong><p>${escapeHtml(partSpecText(part))}</p></div><em class="part-status ${status.className}">${status.label}</em></div>
        <div class="bike-info-list compact">
          ${optionalInfoRow("\u30ab\u30c6\u30b4\u30ea", part.category, partCategoryMeta(part.category).label)}
          ${optionalInfoRow("\u4f7f\u7528\u8ddd\u96e2", partUsageKm(part), formatDistance(partUsageKm(part), unitSettings, 0))}
          ${optionalInfoRow("\u4ea4\u63db\u76ee\u5b89", partTargetKm(part), formatDistance(partTargetKm(part), unitSettings, 0))}
          ${optionalInfoRow("\u524d\u56de\u4ea4\u63db\u65e5", part.installDate, formatDisplayDate(part.installDate, unitSettings.dateFormat))}
          ${optionalInfoRow("\u53d6\u4ed8\u6642\u8ddd\u96e2", part.installedDistanceKm, formatDistance(parseNumber(part.installedDistanceKm), unitSettings, 0))}
          ${optionalInfoRow("\u4fa1\u683c", part.priceJPY, formatCurrency(parseNumber(part.priceJPY), unitSettings))}
        </div>
        <section class="part-detail-block"><h3>\u6574\u5099\u5c65\u6b74</h3>${history.map((item) => `<article><span>${formatDisplayDate(item.date || item.completedAt || todayISO(), unitSettings.dateFormat)}</span><strong>${escapeHtml(item.title || item.work || "\u6574\u5099")}</strong><p>${escapeHtml(item.note || "")}</p></article>`).join("") || `<p>\u5c65\u6b74\u306f\u307e\u3060\u3042\u308a\u307e\u305b\u3093\u3002</p>`}</section>
        <section class="part-detail-block"><h3>\u8cbb\u7528</h3>${costs.map((item) => `<article><span>${formatDisplayDate(item.date, unitSettings.dateFormat)}</span><strong>${escapeHtml(item.title)}</strong><p>${formatCurrency(costAmount(item), unitSettings)}</p></article>`).join("") || `<p>\u95a2\u9023\u8cbb\u7528\u306f\u307e\u3060\u3042\u308a\u307e\u305b\u3093\u3002</p>`}</section>
        ${part.memo ? `<div class="simple-copy"><p><i data-lucide="message-square-text"></i> ${escapeHtml(part.memo)}</p></div>` : ""}
        <div class="sheet-actions part-detail-actions detail-primary-actions"><button class="primary-action compact js-part-edit" data-part-id="${escapeHtml(part.id)}" type="button"><i data-lucide="pencil"></i>\u7de8\u96c6</button><button class="mini-action primary js-part-replace" data-part-id="${escapeHtml(part.id)}" type="button">\u4ea4\u63db\u8a18\u9332</button><button class="icon-button subtle-icon js-part-menu" data-part-id="${escapeHtml(part.id)}" type="button" aria-label="\u30d1\u30fc\u30c4\u306e\u305d\u306e\u4ed6\u64cd\u4f5c"><i data-lucide="more-horizontal"></i></button></div>
      </div>
    `, "part-detail-bottom-sheet");
    window.lucide?.createIcons();
  };

  const partFormHtml = (part = null) => {
    const selectedCategory = part?.category || "drivetrain";
    const selectedStatus = part?.status || "good";
    return `
      <div class="form-grid part-edit-sheet" data-part-id="${escapeHtml(part?.id || "")}">
        <label class="form-field"><span>\u30ab\u30c6\u30b4\u30ea</span><select name="category">${PART_CATEGORY_ORDER_DETAIL.map((value) => `<option value="${value}" ${selectedCategory === value ? "selected" : ""}>${partCategoryMeta(value).label}</option>`).join("")}</select></label>
        <label class="form-field"><span>\u72b6\u614b</span><select name="status">${Object.entries(PART_STATUS_META).map(([value, meta]) => `<option value="${value}" ${selectedStatus === value ? "selected" : ""}>${meta.label}</option>`).join("")}</select></label>
        <label class="form-field full"><span>\u30d1\u30fc\u30c4\u540d</span><input name="name" value="${escapeHtml(part?.name || "")}" placeholder="\u30c1\u30a7\u30fc\u30f3"></label>
        <label class="form-field"><span>\u30d6\u30e9\u30f3\u30c9</span><input name="brand" value="${escapeHtml(part?.brand || "")}"></label>
        <label class="form-field"><span>\u30b0\u30ec\u30fc\u30c9</span><input name="grade" value="${escapeHtml(part?.grade || "")}"></label>
        <label class="form-field full"><span>\u30e2\u30c7\u30eb\u540d</span><input name="model" value="${escapeHtml(part?.model || "")}"></label>
        <label class="form-field"><span>\u53d6\u4ed8\u65e5</span><input name="installDate" type="date" value="${escapeHtml(part?.installDate || todayISO())}"></label>
        <label class="form-field"><span>\u53d6\u4ed8\u6642\u8ddd\u96e2</span><input name="installedDistanceKm" inputmode="numeric" value="${escapeHtml(part?.installedDistanceKm ?? "")}" placeholder="0"></label>
        <label class="form-field"><span>\u4ea4\u63db\u76ee\u5b89\u8ddd\u96e2</span><input name="replacementTargetKm" inputmode="numeric" value="${escapeHtml(partTargetKm(part || {}) || "")}" placeholder="3000"></label>
        <label class="form-field"><span>\u4fa1\u683c</span><input name="priceJPY" inputmode="numeric" value="${escapeHtml(part?.priceJPY || "")}" placeholder="8500"></label>
        <label class="form-field full"><span>\u30e1\u30e2</span><textarea name="memo" rows="3">${escapeHtml(part?.memo || "")}</textarea></label>
        <label class="form-field full checkbox-field"><input name="visible" type="checkbox" ${part?.hidden ? "" : "checked"}> <span>\u8868\u793a\u3059\u308b</span></label>
        <div class="sheet-actions full"><button class="primary-action js-save-part-edit" type="button">\u4fdd\u5b58\u3059\u308b</button><button class="danger-action js-close-sheet" type="button">\u30ad\u30e3\u30f3\u30bb\u30eb</button></div>
      </div>
    `;
  };

  const openPartEditSheet = (partId = "") => {
    const part = partId ? findDetailPart(partId) : null;
    openDynamicSheet("part-edit", part ? "\u30d1\u30fc\u30c4\u7de8\u96c6" : "\u30d1\u30fc\u30c4\u8ffd\u52a0", partFormHtml(part), "part-edit-bottom-sheet");
    window.lucide?.createIcons();
  };

  const savePartEdit = () => {
    const sheet = phone.querySelector(".part-edit-sheet");
    if (!sheet) return;
    const data = Object.fromEntries([...sheet.querySelectorAll("input:not([type='checkbox']), select, textarea")].map((field) => [field.name, field.value.trim()]));
    const visible = Boolean(sheet.querySelector("[name='visible']")?.checked);
    if (!data.name) return showToast("\u30d1\u30fc\u30c4\u540d\u3092\u5165\u529b\u3057\u3066\u304f\u3060\u3055\u3044");
    const id = sheet.dataset.partId || `part-${Date.now()}`;
    const existingIndex = DETAIL_PARTS.findIndex((item) => item.id === id);
    const existing = DETAIL_PARTS[existingIndex] || {};
    const record = {
      ...existing,
      id,
      bikeId: existing.bikeId || currentBikeId,
      category: data.category || "other",
      name: data.name,
      brand: data.brand,
      grade: data.grade,
      model: data.model,
      status: data.status || "good",
      installDate: data.installDate,
      installedDistanceKm: data.installedDistanceKm === "" ? "" : Number(data.installedDistanceKm),
      replacementTargetKm: data.replacementTargetKm === "" ? "" : Number(data.replacementTargetKm),
      replacementTarget: data.replacementTargetKm ? `${data.replacementTargetKm} km` : existing.replacementTarget || "",
      priceJPY: data.priceJPY === "" ? "" : Number(data.priceJPY),
      memo: data.memo,
      hidden: !visible,
      icon: existing.icon || partCategoryMeta(data.category).icon,
      order: existing.order ?? DETAIL_PARTS.length,
    };
    if (existingIndex >= 0) DETAIL_PARTS.splice(existingIndex, 1, record);
    else DETAIL_PARTS.push(record);
    saveDetailParts();
    closeAllSheets();
    renderPartsTab(currentBikeId);
    renderDetailOverview(currentBikeId);
    renderDetailHistory(currentBikeId);
    showToast(existingIndex >= 0 ? "\u30d1\u30fc\u30c4\u3092\u66f4\u65b0\u3057\u307e\u3057\u305f" : "\u30d1\u30fc\u30c4\u3092\u8ffd\u52a0\u3057\u307e\u3057\u305f");
  };

  const openPartReplacementSheet = (partId) => {
    const part = findDetailPart(partId);
    if (!part) return;
    openDynamicSheet("part-replace", "\u4ea4\u63db\u8a18\u9332", `
      <div class="form-grid part-replace-sheet" data-part-id="${escapeHtml(part.id)}">
        <label class="form-field"><span>\u4ea4\u63db\u65e5</span><input name="date" type="date" value="${todayISO()}"></label>
        <label class="form-field"><span>\u4ea4\u63db\u6642\u8ddd\u96e2</span><input name="distanceKm" inputmode="numeric" value="${parseNumber(bikes[currentBikeId]?.distance)}"></label>
        <label class="form-field"><span>\u65b0\u3057\u3044\u30d6\u30e9\u30f3\u30c9</span><input name="brand" value="${escapeHtml(part.brand || "")}"></label>
        <label class="form-field"><span>\u65b0\u3057\u3044\u30e2\u30c7\u30eb</span><input name="model" value="${escapeHtml(part.model || "")}"></label>
        <label class="form-field"><span>\u91d1\u984d</span><input name="amount" inputmode="numeric" placeholder="0"></label>
        <label class="form-field full"><span>\u30e1\u30e2</span><textarea name="memo" rows="3"></textarea></label>
        <div class="sheet-actions full"><button class="primary-action js-save-part-replace" type="button">\u4ea4\u63db\u3092\u8a18\u9332</button><button class="danger-action js-close-sheet" type="button">\u30ad\u30e3\u30f3\u30bb\u30eb</button></div>
      </div>
    `, "part-edit-bottom-sheet");
  };

  const savePartReplacement = () => {
    const sheet = phone.querySelector(".part-replace-sheet");
    if (!sheet) return;
    const part = DETAIL_PARTS.find((item) => item.id === sheet.dataset.partId);
    if (!part) return;
    const data = Object.fromEntries([...sheet.querySelectorAll("input, textarea")].map((field) => [field.name, field.value.trim()]));
    const amount = parseNumber(data.amount);
    Object.assign(part, {
      brand: data.brand || part.brand,
      model: data.model || part.model,
      installDate: data.date || todayISO(),
      installedDistanceKm: data.distanceKm === "" ? parseNumber(bikes[currentBikeId]?.distance) : Number(data.distanceKm),
      usageDistanceKm: 0,
      status: "good",
      memo: data.memo || part.memo,
    });
    const historyRecord = { id: `hist-part-${part.id}-${Date.now()}`, bikeId: currentBikeId, bikeName: bikes[currentBikeId]?.name || "BIKE", part: part.name, title: `${part.name} \u4ea4\u63db`, date: part.installDate, note: data.memo || partSpecText(part), workType: "\u4ea4\u63db", icon: part.icon || "settings-2", cost: costRecord(amount, "JPY", part.installDate) };
    maintenanceHistory.unshift(historyRecord);
    const existingMaintenance = maintenanceItems.find((item) => item.id === `part-${part.id}`);
    const maintenanceRecord = { id: `part-${part.id}`, bikeId: currentBikeId, part: part.id, title: `${part.name} \u78ba\u8a8d`, triggerType: "distance", dueKm: Number(part.installedDistanceKm || 0) + Math.max(100, partTargetKm(part) || 1000), currentKm: parseNumber(bikes[currentBikeId]?.distance), status: "checked_ok", checkedAt: todayISO(), nextCheckKm: Number(part.installedDistanceKm || 0) + Math.max(100, partTargetKm(part) || 1000), nextCheckDate: null, snoozedUntil: null, snoozedUntilKm: null, completedAt: part.installDate, note: data.memo || "", intervalKm: partTargetKm(part) || 1000, lastNotifiedAt: null };
    if (existingMaintenance) Object.assign(existingMaintenance, maintenanceRecord);
    else maintenanceItems.unshift(maintenanceRecord);
    if (amount > 0) costsData = [{ id: `cost-part-${part.id}-${Date.now()}`, bikeId: currentBikeId, category: "parts", categoryLabel: "\u30d1\u30fc\u30c4", relatedPart: part.name, part: part.name, title: `${part.name} \u4ea4\u63db`, date: part.installDate, baseAmountJPY: amount, originalAmount: amount, originalCurrency: "JPY", memo: data.memo || "", source: "part-replacement" }, ...collectCostData()];
    saveDetailParts();
    saveMaintenanceState();
    saveStoredList(COSTS_STORAGE_KEY, costsData);
    closeAllSheets();
    renderPartsTab(currentBikeId);
    renderDetailOverview(currentBikeId);
    renderDetailHistory(currentBikeId);
    showToast("\u4ea4\u63db\u3092\u8a18\u9332\u3057\u307e\u3057\u305f");
  };

  const openPartMaintenanceRecord = (partId) => {
    const part = findDetailPart(partId);
    openMaintenanceRecordSheet();
    const form = phone.querySelector(".maintenance-form-sheet");
    if (!part || !form) return;
    const partSelect = form.querySelector('[name="part"]');
    if (partSelect && [...partSelect.options].some((option) => option.value === part.id)) partSelect.value = part.id;
  };

  const hidePart = (partId) => {
    const part = DETAIL_PARTS.find((item) => item.id === partId);
    if (!part) return;
    part.hidden = true;
    saveDetailParts();
    closeAllSheets();
    renderPartsTab(currentBikeId);
    renderDetailOverview(currentBikeId);
    showToast("\u30d1\u30fc\u30c4\u3092\u975e\u8868\u793a\u306b\u3057\u307e\u3057\u305f");
  };

  const confirmDeletePart = (partId) => {
    const part = findDetailPart(partId);
    if (!part) return;
    confirmDangerAction("\u30d1\u30fc\u30c4\u3092\u524a\u9664", `${part.name} \u3092\u524a\u9664\u3057\u307e\u3059\u3002\u3053\u306e\u64cd\u4f5c\u306f\u623b\u305b\u307e\u305b\u3093\u3002`, "\u524a\u9664\u3059\u308b", () => deletePart(part.id));
  };

  const deletePart = (partId) => {
    const index = DETAIL_PARTS.findIndex((item) => item.id === partId);
    if (index < 0) return;
    DETAIL_PARTS.splice(index, 1);
    saveDetailParts();
    closeAllSheets();
    renderPartsTab(currentBikeId);
    renderDetailOverview(currentBikeId);
    showToast("\u30d1\u30fc\u30c4\u3092\u524a\u9664\u3057\u307e\u3057\u305f");
  };

  const movePart = (partId, direction) => {
    const visible = partsForBike(currentBikeId, true);
    const current = visible.findIndex((part) => part.id === partId);
    const next = current + direction;
    if (current < 0 || next < 0 || next >= visible.length) return;
    const orderedIds = visible.map((part) => part.id);
    [orderedIds[current], orderedIds[next]] = [orderedIds[next], orderedIds[current]];
    orderedIds.forEach((id, index) => {
      const part = DETAIL_PARTS.find((item) => item.id === id);
      if (part) part.order = index;
    });
    saveDetailParts();
    renderPartsTab(currentBikeId);
  };

  const DETAIL_TAB_ORDER = ["overview", "parts", "history"];

  const setDetailTab = (tabName = "overview") => {
    if (!DETAIL_TAB_ORDER.includes(tabName)) tabName = "overview";
    const tabIndex = Math.max(0, DETAIL_TAB_ORDER.indexOf(tabName));
    phone.querySelectorAll(".detail-tabs").forEach((tabs) => {
      tabs.classList.remove("is-swiping", "has-preview");
      tabs.style.setProperty("--detail-tab-index", tabIndex);
      tabs.style.setProperty("--detail-tab-position", tabIndex);
    });
    phone.querySelectorAll(".detail-tabs button").forEach((button) => button.classList.toggle("active", button.dataset.detailTab === tabName));
    phone.querySelectorAll(".detail-tabs button").forEach((button) => button.classList.remove("preview"));
    phone.querySelectorAll("[data-detail-panel]").forEach((panel) => { panel.hidden = panel.dataset.detailPanel !== tabName; });
  };

  const shiftDetailTab = (direction) => {
    const currentTab = phone.querySelector(".detail-tabs .active")?.dataset.detailTab || "overview";
    const currentIndex = DETAIL_TAB_ORDER.indexOf(currentTab);
    const nextIndex = Math.min(DETAIL_TAB_ORDER.length - 1, Math.max(0, currentIndex + direction));
    if (nextIndex !== currentIndex) setDetailTab(DETAIL_TAB_ORDER[nextIndex]);
  };

  const resetDetailSwipePreview = () => {
    phone.querySelectorAll(".detail-tabs").forEach((tabs) => {
      tabs.classList.remove("is-swiping", "has-preview");
      const activeIndex = Math.max(0, DETAIL_TAB_ORDER.indexOf(tabs.querySelector(".active")?.dataset.detailTab || "overview"));
      tabs.style.setProperty("--detail-tab-position", activeIndex);
    });
    phone.querySelectorAll(".detail-tabs button").forEach((button) => button.classList.remove("preview"));
  };

  const updateDetailSwipePreview = (event) => {
    if (!detailSwipe || detailSwipe.pointerId !== event.pointerId) return;
    const dx = event.clientX - detailSwipe.x;
    const dy = event.clientY - detailSwipe.y;
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    if (Math.abs(dy) > Math.abs(dx) * 1.15) return;
    if (!detailSwipe.captured) {
      phone.setPointerCapture?.(event.pointerId);
      detailSwipe.captured = true;
    }
    event.preventDefault();
    detailSwipe.moved = true;
    const tabs = phone.querySelector(".detail-tabs");
    if (!tabs) return;
    const width = Math.max(1, tabs.getBoundingClientRect().width);
    const rawProgress = -dx / width;
    const targetPosition = Math.min(DETAIL_TAB_ORDER.length - 1, Math.max(0, detailSwipe.startIndex + rawProgress));
    const candidateDirection = targetPosition > detailSwipe.startIndex ? 1 : targetPosition < detailSwipe.startIndex ? -1 : 0;
    const candidateIndex = Math.min(DETAIL_TAB_ORDER.length - 1, Math.max(0, detailSwipe.startIndex + candidateDirection));
    const crossedHalf = Math.abs(targetPosition - detailSwipe.startIndex) >= 0.32 && candidateIndex !== detailSwipe.startIndex;
    tabs.classList.add("is-swiping");
    tabs.classList.toggle("has-preview", crossedHalf);
    tabs.style.setProperty("--detail-tab-position", targetPosition.toFixed(3));
    tabs.querySelectorAll("button").forEach((button) => button.classList.toggle("preview", crossedHalf && button.dataset.detailTab === DETAIL_TAB_ORDER[candidateIndex]));
  };

  const setDetailBike = (key = currentBikeId) => {
    const bike = bikes[key] || bikes[Object.keys(bikes)[0]];
    if (!bike) return;
    currentBikeId = key;
    const screen = phone.querySelector('[data-screen="detail"]');
    screen.dataset.currentBike = key;
    const bikeName = displayBikeName(key, bike.name);
    screen.querySelector(".detail-bike-image").src = bike.image || EMPTY_BIKE_IMAGE;
    screen.querySelector(".detail-bike-image").alt = bikeName;
    screen.querySelector(".detail-bike-name").textContent = bikeName;
    screen.querySelector(".detail-bike-role").textContent = optionalFallback(bike.role, "メインバイク");
    screen.querySelector(".detail-bike-type").textContent = optionalFallback(bike.type, "Road");
    phone.querySelectorAll(".bike-showcase").forEach((card) => card.classList.toggle("selected", card.dataset.bike === key));
    renderComponents(key);
    renderBikeInfo(key);
    renderDetailOverview(key);
    renderDetailHistory(key);
    renderPartsTab(key);
    setDetailTab(phone.querySelector(".detail-tabs .active")?.dataset.detailTab || "overview");
  };

  const bikeMaintenanceUi = (key, bike) => {
    const rawSub = String(bike.nextSub || "").trim();
    const hasDistance = /\d/.test(rawSub);
    const remainingKm = hasDistance ? Math.max(0, parseNumber(rawSub)) : 0;
    const scheduledWindowKm = 500;
    const defaults = {
      "new-road": { tone: "blue", progress: 69, label: "154 km left", state: "ON TRACK" },
      "aero-rs": { tone: "blue", progress: 36, label: "320 km left", state: "PLANNED" },
      "climb-sl": { tone: "orange", progress: 82, label: "CHECK SOON", state: "SOON" },
    };
    let tone = defaults[key]?.tone || "blue";
    let progress = defaults[key]?.progress || 34;
    let label = defaults[key]?.label || (hasDisplayValue(rawSub) ? rawSub : "CHECK SOON");
    let state = defaults[key]?.state || "PLANNED";

    if (hasDistance) {
      progress = Math.max(6, Math.min(96, Math.round(100 - (remainingKm / scheduledWindowKm) * 100)));
      label = `${formatDistance(remainingKm, unitSettings, 0)} left`;
      if (remainingKm <= 0) {
        tone = "red";
        state = "URGENT";
        label = "SERVICE NOW";
        progress = 100;
      } else if (remainingKm <= 50) {
        tone = "orange";
        state = "OVERDUE";
      } else if (remainingKm <= 150) {
        tone = "amber";
        state = "NEAR";
      } else {
        tone = "blue";
        state = remainingKm >= 300 ? "PLANNED" : "ON TRACK";
      }
    }

    const title = hasDisplayValue(bike.next) ? bike.next : "Maintenance";
    const aria = `${title}: ${label}, ${state}`;
    return {
      tone,
      progress,
      label,
      state,
      html: `
        <div class="maintenance-progress status-${tone}">
          <span class="maintenance-distance-label"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(state)}</span></span>
          <div class="maintenance-progress-bar" role="progressbar" aria-label="${escapeHtml(aria)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
            <span class="maintenance-progress-fill" style="width: ${progress}%"></span>
          </div>
        </div>
      `,
    };
  };

  const bikeCardMaintenanceItem = (bikeId) => {
    const rank = { needs_service: 0, pending_check: 1, snoozed: 2, checked_ok: 3, completed: 4 };
    return maintenanceItems
      .filter((item) => item.bikeId === bikeId && !["completed", "checked_ok"].includes(item.status))
      .sort((a, b) => (rank[a.status] ?? 4) - (rank[b.status] ?? 4) || Math.abs((a.currentKm || 0) - (a.dueKm || 0)) - Math.abs((b.currentKm || 0) - (b.dueKm || 0)))[0];
  };

  const compactMaintenanceTitle = (title) => {
    const text = String(title || "").trim();
    if (!text) return "整備";
    if (text.includes("チェーン")) return "チェーン";
    if (text.includes("ブレーキ")) return "ブレーキ";
    if (text.includes("タイヤ")) return "タイヤ";
    return text.replace(/点検|交換|整備/g, "").slice(0, 4) || text.slice(0, 4);
  };

  const compactMaintenanceLabel = (label) => String(label || "")
    .replace(/\s*left$/i, "")
    .replace(/^あと\s*/i, "")
    .replace(/\s+/g, "")
    .replace(/CHECKSOON/i, "確認")
    .replace(/SERVICENOW/i, "至急")
    .replace(/OVERDUE/i, "超過");

  const maintenanceDueCopy = (label) => /\d/.test(label) ? `整備まで${label}` : label;

  const maintenanceChipLabelMarkup = (label) => {
    const text = String(label || "");
    const match = text.match(/^(整備まで)(.+)$/);
    if (!match) return escapeHtml(text);
    return `<span class="maintenance-chip-prefix">${escapeHtml(match[1])}</span>${escapeHtml(match[2])}`;
  };

  const maintenanceChipStatusCopy = (ui) => {
    if (ui.tone === "red") return "今すぐ整備";
    if (ui.tone === "orange") return "確認";
    if (ui.tone === "amber") return "まもなく整備";
    return maintenanceDueCopy(compactMaintenanceLabel(ui.label));
  };

  const bikeSpecLine = (bikeId) => {
    const info = { ...(DEFAULT_BIKE_INFO[bikeId] || {}), ...(bikeInfoStore[bikeId] || {}) };
    return [info.brand, info.model, info.year].filter(hasDisplayValue).join(" ");
  };

  const renderBikeCard = (key, bike, index = 0) => {
    const maintenanceUi = bikeMaintenanceUi(key, bike);
    const chipTitle = compactMaintenanceTitle(bike.next);
    const chipLabel = maintenanceChipStatusCopy(maintenanceUi);
    const specLine = bikeSpecLine(key);
    const maintenanceItem = bikeCardMaintenanceItem(key);
    return `
      <article class="bike-showcase nav-target" data-target="detail" data-bike="${key}">
        <img src="${bike.image || EMPTY_BIKE_IMAGE}" alt="${displayBikeName(key, bike.name)}" decoding="async" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy" fetchpriority="low"'} />
        <div class="bike-showcase-body">
          <div class="bike-card-title">
            <div class="bike-card-title-copy">
              <h3>${displayBikeName(key, bike.name)}</h3>
              ${specLine ? `<small>${escapeHtml(specLine)}</small>` : ""}
            </div>
            <button class="maintenance-chip status-${maintenanceUi.tone} js-bike-maintenance-chip" data-bike-id="${escapeHtml(key)}" data-item-id="${escapeHtml(maintenanceItem?.id || "")}" type="button" aria-label="${escapeHtml(`${displayBikeName(key, bike.name)} ${chipTitle} ${chipLabel}`)}">
              <i data-lucide="wrench"></i>
              <span><small>${escapeHtml(chipTitle)}</small><b>${maintenanceChipLabelMarkup(chipLabel)}</b></span>
            </button>
          </div>
          <div class="bike-support-stats">
            <div><small>総走行</small><strong>${optionalDistanceDisplay(bike.distance)}</strong></div>
            <div><small>今月走行</small><strong>${formatDistance(parseNumber(bike.monthlyDistance || "0"), unitSettings, 0)}</strong></div>
            <div><small>年間維持費</small><strong>${formatCurrency(parseNumber(bike.yearlyCost || "¥0"), unitSettings)}</strong></div>
            <div><small>1kmあたり</small><strong>${formatCompactCostPerDistance(parseNumber(bike.yearlyCost || "¥0") / Math.max(1, parseNumber(bike.distance)), unitSettings)}</strong></div>
          </div>
          <div class="bike-card-actions">
            <button class="mini-action bike-card-inline-add js-bike-card-add" data-bike-id="${escapeHtml(key)}" type="button" aria-label="${escapeHtml(displayBikeName(key, bike.name))} の記録を追加">
              <span class="bike-card-action-icon"><i data-lucide="plus"></i></span><span class="bike-card-action-copy"><b>記録を追加</b><small>維持費・整備</small></span><i class="bike-card-action-chevron" data-lucide="chevron-right"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  };

  const parseRideDurationSeconds = (duration) => String(duration || "0:00:00")
    .split(":")
    .reduce((total, part) => (total * 60) + Number(part || 0), 0);

  const formatRideDurationShort = (seconds) => {
    const safeSeconds = Math.max(0, Math.round(seconds || 0));
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    if (!hours) return `${minutes}分`;
    return `${hours}時間${minutes ? `${minutes}分` : ""}`;
  };

  const maintenancePartLabel = (part) => COMPONENT_TYPES.find(([key]) => key === part)?.[1] || part || "パーツ";

  function maintenanceItemBody(item) {
    if (item?.note) return item.note;
    if (item?.status === "needs_service") return "整備が必要な状態として保存されています。記録を残すと次の目安に進みます。";
    if (item?.status === "pending_check") return "確認待ちです。";
    if (item?.status === "snoozed") return "指定したタイミングまで確認項目を控えめに表示しています。";
    if (item?.status === "checked_ok") return "状態確認OKです。次の確認距離まで通知を控えます。";
    return "整備記録として保存されています。";
  }

  const dashboardStatusRank = (item) => {
    if (item.status === "needs_service") return 0;
    if (item.status === "pending_check") return 1;
    if (item.status === "snoozed") return 2;
    if (item.status === "checked_ok") return 3;
    return 4;
  };

  const dashboardAccent = (item) => {
    if (item.status === "needs_service") return "red";
    if ((item.currentKm || 0) > (item.dueKm || Infinity)) return "orange";
    if (item.status === "pending_check") return "amber";
    if (item.status === "snoozed") return "amber";
    if (item.status === "checked_ok") return "green";
    return "green";
  };

  const dashboardCheckItems = () => maintenanceItems
    .filter((item) => ["pending_check", "needs_service", "snoozed"].includes(item.status))
    .sort((a, b) => dashboardStatusRank(a) - dashboardStatusRank(b) || (b.currentKm || 0) - (a.currentKm || 0));

  const maintenanceDistanceText = (item) => {
    if (item.status === "snoozed") {
      if (item.snoozedUntilKm) return `${formatDistance(Math.max(0, item.snoozedUntilKm - item.currentKm), unitSettings, 0)} 後`;
      if (item.snoozedUntil) return `${formatDisplayDate(item.snoozedUntil, unitSettings.dateFormat)} まで`;
      return "あとで";
    }
    const delta = (item.currentKm || 0) - (item.dueKm || 0);
    if (delta >= 0) return `超過 ${formatDistance(delta, unitSettings, 0)}`;
    return `あと ${formatDistance(Math.abs(delta), unitSettings, 0)}`;
  };

  const buildTodayState = (checkItems) => {
    const serviceCount = checkItems.filter((item) => item.status === "needs_service").length;
    const checkCount = checkItems.filter((item) => item.status === "pending_check").length;
    const snoozedCount = checkItems.filter((item) => item.status === "snoozed").length;
    const overdueCount = checkItems.filter((item) => item.status !== "needs_service" && (item.currentKm || 0) > (item.dueKm || Infinity)).length;
    if (serviceCount) return { accent: "red", icon: "circle-alert", text: `要整備が ${serviceCount}件あります`, sub: "まず1件だけ確認すれば大丈夫です" };
    if (overdueCount) return { accent: "orange", icon: "circle-alert", text: `確認推奨が ${overdueCount}件あります`, sub: "交換目安を超えた項目から見ておきましょう" };
    if (checkCount) return { accent: "amber", icon: "eye", text: `おおむね良好。${checkCount}件だけ確認推奨`, sub: "走る前に軽く見ておくと安心です" };
    if (snoozedCount) return { accent: "amber", icon: "calendar-clock", text: "あとで確認があります", sub: `${snoozedCount}件は延期中です` };
    return { accent: "green", icon: "check-check", text: "全体的に良好です", sub: "今日は気持ちよく走り出せます" };
  };

  const renderCheckCard = (item) => {
    const bike = bikes[item.bikeId];
    const meta = MAINTENANCE_STATUS_META[item.status] || MAINTENANCE_STATUS_META.pending_check;
    return `
      <article class="check-card ${dashboardAccent(item)} nav-target" data-target="maintenance" data-item-id="${item.id}">
        <div class="check-card-head">
          <i data-lucide="${meta.icon}"></i>
          <div>
            <h3>${maintenancePartLabel(item.part)}</h3>
            <p>${bike?.name || "BIKE"}</p>
          </div>
          <strong>${maintenanceDistanceText(item)}</strong>
        </div>
        <p class="check-reason">${maintenanceItemBody(item)}</p>
        <div class="check-actions">
          <button class="mini-action js-home-check" type="button">確認する</button>
          <button class="mini-action subtle js-home-snooze" type="button" data-item-id="${item.id}">あとで</button>
        </div>
      </article>
    `;
  };

  const buildMonthlyRideSummary = () => {
    const rides = collectRideData();
    const latestMonth = [...rides].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]?.date?.slice(0, 7) || todayISO().slice(0, 7);
    const monthRides = rides.filter((ride) => String(ride.date || "").startsWith(latestMonth));
    const distance = monthRides.reduce((sum, ride) => sum + Number(ride.distanceKm || 0), 0);
    const seconds = monthRides.reduce((sum, ride) => sum + parseRideDurationSeconds(ride.duration), 0);
    const elevation = monthRides.reduce((sum, ride) => sum + Number(ride.elevationM || 0), 0);
    const averageSpeed = seconds > 0 ? distance / (seconds / 3600) : 0;
    return { latestMonth, distance, count: monthRides.length, seconds, elevation, averageSpeed };
  };

  const renderMonthlyRideSummary = () => {
    const month = buildMonthlyRideSummary();
    const [year, monthNumber] = String(month.latestMonth || "").split("-");
    const period = year && monthNumber ? `${year}\u5e74${Number(monthNumber)}\u6708` : "";
    return `
      <div class="summary-head">
        <h2>\u4eca\u6708\u306e\u30e9\u30a4\u30c9</h2>
        <span class="period-pill">${period}</span>
      </div>
      <div class="summary-grid">
        <div class="summary-item primary"><span>\u8d70\u884c\u8ddd\u96e2</span><strong>${formatDistance(month.distance, unitSettings, 1)}</strong></div>
        <div class="summary-item"><span>\u30e9\u30a4\u30c9</span><strong>${month.count}\u56de</strong></div>
        <div class="summary-item"><span>\u7dcf\u6642\u9593</span><strong>${formatRideDurationShort(month.seconds)}</strong></div>
      </div>
      <div class="summary-subgrid">
        <div class="sub-metric"><span>\u5e73\u5747\u901f\u5ea6</span><strong>${formatSpeed(month.averageSpeed, unitSettings, 1)}</strong></div>
        <div class="sub-metric"><span>\u7372\u5f97\u6a19\u9ad8</span><strong>${formatNumber(month.elevation, 0)} m</strong></div>
      </div>
    `;
  };
  const upcomingMaintenanceItems = () => maintenanceItems
    .filter((item) => !["completed", "checked_ok"].includes(item.status))
    .sort((a, b) => dashboardStatusRank(a) - dashboardStatusRank(b) || Math.abs((a.currentKm || 0) - (a.dueKm || 0)) - Math.abs((b.currentKm || 0) - (b.dueKm || 0)))
    .slice(0, 2);

  const renderUpcomingMaintenance = () => `
    <section class="dashboard-card">
      <div class="dashboard-card-head">
        <div><h3>次回整備</h3><p>急ぎすぎず、近いものから</p></div>
        <i data-lucide="calendar-check"></i>
      </div>
      <div class="next-maintenance-list">
        ${upcomingMaintenanceItems().map((item, index) => {
          const bike = bikes[item.bikeId];
          const tone = item.status === "needs_service" ? "そろそろ確認" : index === 0 ? "次回おすすめ" : "その次でOK";
          const meta = MAINTENANCE_STATUS_META[item.status] || MAINTENANCE_STATUS_META.pending_check;
          return `<article class="next-maintenance-row ${dashboardAccent(item)} nav-target" data-target="maintenance" role="button" tabindex="0"><i data-lucide="${meta.icon}"></i><div><h3>${tone}</h3><p>${item.title} / ${bike?.name || "BIKE"}</p></div><strong>${maintenanceDistanceText(item)}</strong><i class="row-chevron" data-lucide="chevron-right"></i></article>`;
        }).join("") || `<p class="quiet-copy">近い予定はありません</p>`}
      </div>
    </section>
  `;

  const recentRecords = () => {
    const latestRide = [...collectRideData()].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    const latestMaintenance = [...maintenanceHistory].sort((a, b) => String(b.date || b.completedAt).localeCompare(String(a.date || a.completedAt)))[0];
    const latestCost = [...collectCostData()].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    return [
      latestRide && { icon: "bike", label: "ライド", date: latestRide.date, title: latestRide.title, detail: `${formatDistance(latestRide.distanceKm, unitSettings, 1)} / ${bikes[latestRide.bikeId]?.name || "BIKE"}` },
      latestMaintenance && { icon: "wrench", label: "整備", date: latestMaintenance.date || latestMaintenance.completedAt, title: latestMaintenance.title, detail: latestMaintenance.note || "整備記録" },
      latestCost && { icon: "wallet", label: "費用", date: latestCost.date, title: latestCost.part || "整備費用", detail: formatCurrency(latestCost.baseAmountJPY, unitSettings) },
    ].filter(Boolean);
  };

  const renderRecentRecords = () => `
    <section class="dashboard-card recent-record-card">
      <div class="dashboard-card-head">
        <div><h3>最近の記録</h3><p>走行・整備・費用をまとめて確認</p></div>
        <i data-lucide="history"></i>
      </div>
      <div class="mini-timeline">
        ${recentRecords().map((item) => `<article class="timeline-row"><i data-lucide="${item.icon}"></i><div><span>${item.label} / ${formatDisplayDate(item.date, unitSettings.dateFormat)}</span><h3>${item.title}</h3><p>${item.detail}</p></div></article>`).join("")}
      </div>
    </section>
  `;

  const priorityAlertPartLabels = {
    chain: "チェーン",
    brake: "ブレーキ",
    tire: "タイヤ",
    cable: "ワイヤー",
    sprocket: "スプロケット",
    lube: "チェーン",
  };

  const priorityAlertItem = () => maintenanceItems
    .filter((item) => bikes[item.bikeId] && ["needs_service", "pending_check"].includes(item.status))
    .sort((a, b) => Number(b.bikeId === "climb-sl") - Number(a.bikeId === "climb-sl") || dashboardStatusRank(a) - dashboardStatusRank(b) || ((b.currentKm || 0) - (b.dueKm || 0)) - ((a.currentKm || 0) - (a.dueKm || 0)))[0];

  const priorityAlertModel = () => {
    const climbTestItem = maintenanceItems.find((entry) => entry.bikeId === "climb-sl");
    const item = climbTestItem ? { ...climbTestItem, status: "pending_check", dueKm: Math.max(0, (climbTestItem.currentKm || 1128) - 246) } : priorityAlertItem() || {
      bikeId: "climb-sl",
      part: "tire",
      status: "pending_check",
      currentKm: 1128,
      dueKm: 882,
    };
    const bike = bikes[item.bikeId];
    const part = priorityAlertPartLabels[item.part] || maintenancePartLabel(item.part);
    const isService = item.status === "needs_service";
    const overKm = Math.max(0, Math.round((item.currentKm || 0) - (item.dueKm || 0)));
    return {
      bikeId: item.bikeId,
      tone: isService ? "service" : "check",
      label: isService ? "整備が必要" : "点検時期",
      bikeName: displayBikeName(item.bikeId, bike.name),
      detail: isService ? `${part}点検` : (overKm > 0 ? `${part} ${formatNumber(overKm, 0)}km超過` : `${part}点検`),
    };
  };

  const renderPriorityAlertBar = () => {
    const garage = phone.querySelector('[data-screen="garage"]');
    const header = garage?.querySelector(".app-header");
    if (!garage || !header) return;
    garage.querySelectorAll(".priority-alert-bar").forEach((bar) => bar.remove());
    const alert = priorityAlertModel();
    if (!alert) return;
    header.insertAdjacentHTML("afterend", `
      <button class="priority-alert-bar is-${alert.tone}" type="button" data-bike="${escapeHtml(alert.bikeId)}" data-alert-tone="${escapeHtml(alert.tone)}" aria-label="${escapeHtml(`${alert.label} ${alert.bikeName} ${alert.detail}`)}">
        <span class="priority-alert-copy">
          <strong><span class="priority-alert-label">${escapeHtml(alert.label)}</span><span class="priority-alert-bike">${escapeHtml(alert.bikeName)}</span></strong>
          <small>${escapeHtml(alert.detail)}</small>
        </span>
        <span class="priority-alert-chevron" aria-hidden="true">›</span>
      </button>
    `);
  };

  const scrollToPriorityAlertBike = (bar) => {
    const bikeId = bar?.dataset.bike;
    const escapedBikeId = window.CSS?.escape ? CSS.escape(bikeId) : String(bikeId || "").replaceAll('"', '\\"');
    const garage = phone.querySelector('[data-screen="garage"]');
    const card = bikeId ? garage?.querySelector(`.garage-section .bike-showcase[data-bike="${escapedBikeId}"]`) : null;
    if (!garage || !card) return;
    const tone = bar.dataset.alertTone === "service" ? "service" : "check";
    const screenRect = garage.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const targetTop = garage.scrollTop + (cardRect.top - screenRect.top) - ((garage.clientHeight - cardRect.height) / 2);
    const maxTop = Math.max(0, garage.scrollHeight - garage.clientHeight);
    const scrollTop = targetTop > garage.scrollTop ? maxTop : Math.min(maxTop, Math.max(0, targetTop));
    garage.scrollTo({ top: scrollTop, behavior: "smooth" });
    card.classList.remove("bike-card-highlight", "is-check-highlight", "is-service-highlight");
    void card.offsetWidth;
    card.classList.add("bike-card-highlight", tone === "service" ? "is-service-highlight" : "is-check-highlight");
    window.setTimeout(() => card.classList.remove("bike-card-highlight", "is-check-highlight", "is-service-highlight"), 2100);
  };

  const renderHomeDashboard = () => {
    renderPriorityAlertBar();
    phone.querySelectorAll('[data-screen="garage"] .summary-panel, [data-screen="garage"] .garage-alerts').forEach((section) => section.remove());
    return;
    const summary = phone.querySelector(".summary-panel");
    const alerts = phone.querySelector(".garage-alerts");
    const checkItems = dashboardCheckItems();
    const state = buildTodayState(checkItems);
    if (summary) {
      summary.innerHTML = `
        <article class="today-state-card ${state.accent} nav-target" data-target="maintenance">
          <i data-lucide="${state.icon}"></i>
          <div><span>今日の状態</span><strong>${state.text}</strong><p>${state.sub}</p></div>
        </article>
        <section class="dashboard-card check-list-card">
          <div class="dashboard-card-head">
            <div><h3>確認が必要な項目</h3><p>${checkItems.length ? "気になる順に最大3件" : "今日の追加確認はありません"}</p></div>
            <strong>${checkItems.length}件</strong>
          </div>
          <div class="check-card-list">${checkItems.slice(0, 3).map(renderCheckCard).join("") || `<p class="quiet-copy">全バイクとも落ち着いた状態です。</p>`}</div>
        </section>
        ${renderMonthlyRideSummary()}
      `;
    }
    if (alerts) alerts.innerHTML = `${renderUpcomingMaintenance()}${renderRecentRecords()}`;
  };

  const refreshBikeCards = () => {
    const garage = phone.querySelector(".garage-section");
    if (!garage) return;
    phone.querySelectorAll(".garage-section .bike-showcase").forEach((card) => card.remove());
    garage.insertAdjacentHTML("afterbegin", orderedBikeEntries().map(([key, bike], index) => renderBikeCard(key, bike, index)).join(""));
    renderHomeDashboard();
    setDetailBike(currentBikeId in bikes ? currentBikeId : bikeOrder.find((key) => bikes[key]));
    refreshBikeOptions();
    window.lucide?.createIcons();
  };

  const refreshBikeOptions = () => {
    phone.querySelectorAll(".js-bike-select").forEach((select) => {
      const current = select.value;
      select.innerHTML = orderedBikeEntries().map(([key, bike]) => `<option value="${key}">${displayBikeName(key, bike.name)}</option>`).join("");
      if (current in bikes) select.value = current;
    });
  };

  const bikeFormHtml = (mode, bikeId = "") => {
    const bike = bikes[bikeId] || { name: "", type: "ロード", role: "サブバイク", distance: "", hours: "", image: "" };
    return `
      <div class="form-grid bike-add-form" data-bike-form="${mode}" data-bike-id="${bikeId}">
        <p class="bike-add-intro">まず名前と種類を登録します。写真やメモは追加後に編集できます。</p>
        <label class="form-field full"><span>バイク名</span><input name="name" value="${escapeHtml(bike.name || "")}" placeholder="例：Tarmac SL7" autocomplete="off" required></label>
        <label class="form-field full"><span>種類</span><select name="type">${["ロード","グラベル","MTB","クロス","その他"].map((v) => `<option ${bike.type === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        <input name="role" type="hidden" value="サブバイク">
        <div class="sheet-actions full">
          <button class="primary-action js-save-bike" type="button">バイクを追加</button>
          <button class="danger-action js-close-sheet" type="button">キャンセル</button>
        </div>
      </div>
    `;
  };

  const openBikeForm = (mode, bikeId = currentBikeId) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    openDynamicSheet("bike-form", mode === "add" ? "バイクを追加" : "バイク編集", bikeFormHtml(mode, bikeId), "bike-form-sheet");
  };

  const saveBike = () => {
    const form = phone.querySelector("[data-bike-form]");
    if (!form) return;
    const data = Object.fromEntries([...form.querySelectorAll("input, select")].map((field) => [field.name, field.value.trim()]));
    const mode = form.dataset.bikeForm;
    const bikeId = mode === "add" ? `bike-${Date.now()}` : form.dataset.bikeId;
    if (!data.name) {
      form.querySelector('[name="name"]')?.focus();
      showToast("バイク名を入力してください");
      return;
    }
    if (mode === "add") bikeOrder.push(bikeId);
    const role = data.role || "サブバイク";
    if (role === "メインバイク") Object.values(bikes).forEach((bike) => { bike.role = "サブバイク"; bike.roleClass = "green"; });
    bikes[bikeId] = {
      ...(bikes[bikeId] || {}),
      name: data.name,
      type: data.type || bikes[bikeId]?.type || "ロード",
      role,
      roleClass: bikeRoleClass(role),
      image: data.image || bikes[bikeId]?.image || EMPTY_BIKE_IMAGE,
      distance: data.distance ? numberText(data.distance) : (bikes[bikeId]?.distance || ""),
      hours: data.hours ? numberText(data.hours) : (bikes[bikeId]?.hours || ""),
      status: bikes[bikeId]?.status || "",
      statusClass: bikes[bikeId]?.statusClass || "muted",
      monthlyDistance: bikes[bikeId]?.monthlyDistance || "",
      next: bikes[bikeId]?.next || "",
      nextSub: bikes[bikeId]?.nextSub || "",
      yearlyCost: bikes[bikeId]?.yearlyCost || "¥0",
      costPerKm: bikes[bikeId]?.costPerKm || "¥0.00",
      recentCost: bikes[bikeId]?.recentCost || "¥0",
      topParts: bikes[bikeId]?.topParts || [],
    };
    currentBikeId = bikeId;
    refreshBikeCards();
    if (activeScreenTarget === "settings-bike-management") renderSettingsBikeManagementScreen();
    setDetailBike(bikeId);
    saveAppData();
    if (!bikes[preferredBikeId]) {
      preferredBikeId = "new-road";
      localStorage.setItem(PREFERRED_BIKE_KEY, preferredBikeId);
      updateEntryBikeChoice();
    }
    closeAllSheets();
    showToast(mode === "add" ? "バイクを追加しました" : "バイク情報を更新しました");
  };

  const setMainBike = (bikeId = currentBikeId, message = "メインバイクに設定しました") => {
    Object.entries(bikes).forEach(([key, bike]) => {
      bike.role = key === bikeId ? "メインバイク" : "サブバイク";
      bike.roleClass = key === bikeId ? "blue" : "green";
    });
    preferredBikeId = bikeId;
    localStorage.setItem(PREFERRED_BIKE_KEY, preferredBikeId);
    updateEntryBikeChoice();
    currentBikeId = bikeId;
    refreshBikeCards();
    setDetailBike(bikeId);
    saveAppData();
    closeAllSheets();
    showToast(message);
  };

  const deleteBike = (bikeId = currentBikeId) => {
    if (Object.keys(bikes).length <= 1) {
      showToast("最後の1台は削除できません");
      return;
    }
    const returnToManagement = activeScreenTarget === "settings-bike-edit";
    delete bikes[bikeId];
    bikeOrder = bikeOrder.filter((key) => key !== bikeId);
    currentBikeId = bikeOrder.find((key) => bikes[key]);
    if (preferredBikeId === bikeId) {
      preferredBikeId = currentBikeId;
      localStorage.setItem(PREFERRED_BIKE_KEY, preferredBikeId);
      updateEntryBikeChoice();
    }
    Object.entries(bikes).forEach(([key, bike]) => {
      bike.role = key === preferredBikeId ? "メインバイク" : "サブバイク";
      bike.roleClass = key === preferredBikeId ? "blue" : "green";
    });
    refreshBikeCards();
    renderSettingsBikeManagementScreen();
    saveAppData();
    closeAllSheets();
    setActiveScreen(returnToManagement ? "settings-bike-management" : "garage");
    showToast("バイクを削除しました");
  };

  const openBikeEditSection = (section, bikeId = currentBikeId) => {
    if (section === "home-card") return openHomeCardEditSheet(bikeId);
    if (section === "basic-info") return openBikeInfoEditSheet(bikeId);
    if (section === "ride-data") return openBikeRideDataEditSheet(bikeId);
    if (section === "maintenance") return openBikeMaintenanceEditSheet(bikeId);
  };

  const openBikeActionMenu = (bikeId = currentBikeId) => openActionMenu([
    { label: "基本情報", description: "名前・役割・写真を編集", icon: "badge-info", onSelect: () => { closeSheet(); openBikeEditSection("basic-info", bikeId); } },
    { label: "走行データ", description: "総走行距離・使用時間を編集", icon: "route", onSelect: () => { closeSheet(); openBikeEditSection("ride-data", bikeId); } },
    { label: "メンテナンス", description: "次回整備・あと何km表示・パーツ周期", icon: "wrench", onSelect: () => { closeSheet(); openBikeEditSection("maintenance", bikeId); } },
    { label: "ホーム表示", description: "カード表示・優先バイク・並び順を編集", icon: "layout-dashboard", onSelect: () => { closeSheet(); openBikeHomeDisplayMenu(bikeId); } },
    { label: "売却準備", description: "出品前の情報を整理します", icon: "clipboard-list", onSelect: () => { closeSheet(); openSaleSheet(bikeId); } },
    { label: "削除", description: "確認してから削除します", icon: "trash-2", danger: true, separatorBefore: true, onSelect: () => openDeleteConfirm() },
  ], "バイク操作");

  const openBikeCardRecordMenu = (bikeId) => {
    const bike = bikes[bikeId];
    if (!bike) return;
    const bikeName = displayBikeName(bikeId, bike.name);
    openActionMenu([
      { label: "維持費を記録", description: `${bikeName} のパーツ代や工賃を追加`, icon: "receipt-japanese-yen", onSelect: () => { closeSheet(); openCostRecordSheet("", false, bikeId); } },
      { label: "整備を記録", description: `${bikeName} の点検・交換・調整を追加`, icon: "wrench", onSelect: () => { closeSheet(); openMaintenanceRecordSheet("", bikeId); } },
    ], `${bikeName} の記録`);
  };

  const openBikeMaintenanceQuickSheet = (bikeId, itemId = "") => {
    const bike = bikes[bikeId];
    if (!bike) return;
    const item = findMaintenanceItem(itemId) || bikeCardMaintenanceItem(bikeId);
    const bikeName = displayBikeName(bikeId, bike.name);
    const partLabel = item ? maintenancePartLabelSafe(item.part) : compactMaintenanceTitle(bike.next);
    const dueText = item ? maintenanceDistanceText(item) : formatDistanceText(bike.nextSub || "");
    openActionMenu([
      { label: "整備した", description: `${partLabel} を記録`, icon: "clipboard-check", onSelect: () => { closeSheet(); openMaintenanceRecordSheet(item?.id || "", bikeId); } },
      { label: "確認した", description: item ? `${dueText} の状態を確認` : `${bikeName} の状態を確認`, icon: "eye", onSelect: () => { closeSheet(); item ? openMaintenanceCheckSheet(item.id) : openMaintenanceRecordSheet("", bikeId); } },
      { label: "整備画面で見る", description: `${bikeName} の整備項目を表示`, icon: "wrench", onSelect: () => { closeSheet(); setActiveScreen("maintenance"); applyMaintenanceFilter("all", bikeId); } },
    ], `${bikeName} / ${partLabel}`);
  };

  const openDeleteConfirm = () => confirmDangerAction(
    "バイクを削除",
    `${bikes[currentBikeId]?.name || "このバイク"} をホーム一覧から削除します。この操作は元に戻せません。`,
    "削除する",
    () => deleteBike(currentBikeId),
    { actionFirst: true },
  );

  const syncCycleWheelSelection = (picker, value, scroll = true) => {
    const input = picker?.querySelector(".js-maintenance-cycle-value");
    const option = picker?.querySelector(`.cycle-wheel-option[data-value="${CSS.escape(String(value))}"]`);
    if (!picker || !input || !option) return;
    input.value = String(value);
    picker.querySelectorAll(".cycle-wheel-option").forEach((button) => {
      const selected = button === option;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-selected", selected ? "true" : "false");
    });
    if (scroll) {
      const column = option.closest(".js-cycle-wheel-column");
      if (column) {
        column.scrollTo({
          top: option.offsetTop + (option.offsetHeight / 2) - (column.clientHeight / 2),
        });
      }
    }
  };

  const syncCycleWheelFromScroll = (picker) => {
    const column = picker?.querySelector(".js-cycle-wheel-column");
    if (!column) return;
    const center = column.scrollTop + (column.clientHeight / 2);
    let closest = null;
    let closestDistance = Infinity;
    picker.querySelectorAll(".cycle-wheel-option").forEach((option) => {
      const distance = Math.abs((option.offsetTop + (option.offsetHeight / 2)) - center);
      if (distance < closestDistance) {
        closest = option;
        closestDistance = distance;
      }
    });
    if (closest) syncCycleWheelSelection(picker, closest.dataset.value, false);
  };

  const setupCycleWheels = (root = phone) => {
    root?.querySelectorAll(".js-cycle-wheel-picker").forEach((picker) => {
      syncCycleWheelSelection(picker, picker.querySelector(".js-maintenance-cycle-value")?.value, true);
    });
  };

  const settingsPartCyclesHtml = () => `
    <div class="settings-list settings-preview-list settings-fullscreen-sheet maintenance-cycle-sheet">
      ${[
        ["wrench", "チェーン", "交換目安と警告距離", "500km"],
        ["wrench", "ブレーキ", "交換目安と警告距離", "1,500km"],
        ["wrench", "タイヤ", "交換目安と警告距離", "3,000km"],
        ["wrench", "スプロケット", "交換目安と警告距離", "6,000km"],
      ].map(([icon, label, copy, value]) => `
        <button class="settings-row" type="button">
          <i data-lucide="${icon}"></i>
          <div><h3>${label}</h3><p>${copy}</p></div>
          <strong class="settings-value">${value}</strong>
        </button>
      `).join("")}
    </div>
  `;
  const renderSettingsPartCyclesScreen = () => {
    const container = phone.querySelector("[data-settings-part-cycles]");
    if (!container) return;
    container.innerHTML = settingsPartCyclesHtml();
    window.lucide?.createIcons();
  };
  const openMaintenanceCycleSheet = () => setActiveScreen("settings-part-cycles");

  const saveMaintenanceCycles = () => {
    const fields = [...phone.querySelectorAll(".maintenance-cycle-sheet .js-maintenance-cycle-value")];
    if (fields.some((field) => !field.value.trim())) {
      showToast("必須項目を入力してください");
      return;
    }
    fields.forEach((field) => { maintenanceCycles[field.name] = Number(field.value); });
    closeAllSheets();
    showToast("整備周期を更新しました");
  };

  const legacyMaintenanceRecordHtml = () => `
    <div class="form-grid maintenance-form-sheet">
      <label class="form-field"><span>対象バイク</span><select class="js-bike-select" name="bike">${orderedBikeEntries().map(([key, bike]) => `<option value="${key}">${bike.name}</option>`).join("")}</select></label>
      <label class="form-field"><span>作業内容</span><select name="work">${["チェーン洗浄・注油","チェーン交換","ブレーキ調整","タイヤ交換","ワイヤー交換","その他"].map((v) => `<option>${v}</option>`).join("")}</select></label>
      <label class="form-field"><span>実施日</span><input name="date" type="date" value="2024-05-20"></label>
      <label class="form-field"><span>費用</span><input name="cost" inputmode="numeric" placeholder="3200"></label>
      <label class="form-field"><span>状態</span><select name="status"><option>良好</option><option>注意</option><option>確認</option></select></label>
      <label class="form-field full"><span>メモ</span><textarea name="memo" placeholder="作業メモ"></textarea></label>
      <div class="sheet-actions full"><button class="primary-action js-save-maintenance" type="button">保存する</button><button class="danger-action js-close-sheet" type="button">キャンセル</button></div>
    </div>
  `;

  const legacyAddMaintenanceRecord = () => {
    const form = phone.querySelector(".maintenance-form-sheet");
    if (!form) return;
    const data = Object.fromEntries([...form.querySelectorAll("input, select, textarea")].map((field) => [field.name, field.value.trim()]));
    if (!data.bike || !data.work || !data.date || !data.cost) {
      showToast("必須項目を入力してください");
      return;
    }
    const cost = costRecord(Number(data.cost), "JPY", data.date);
    const done = phone.querySelector(".maintenance-block.done");
    done.insertAdjacentHTML("beforeend", `
      <article class="maintenance-item" data-cost-record='${JSON.stringify(cost)}'><i data-lucide="clipboard-check"></i><div><h3>${data.work}</h3><p>${bikes[data.bike].name} ・ ${formatDisplayDate(data.date, unitSettings.dateFormat)} ・ ${formatCurrency(cost.baseAmountJPY, unitSettings)}</p><small>状態：${data.status}${data.memo ? ` ・ ${data.memo}` : ""}</small></div><strong>完了</strong><i data-lucide="chevron-right"></i></article>
    `);
    const count = done.querySelectorAll(".maintenance-item").length;
    done.querySelector("h2 span").textContent = count;
    closeAllSheets();
    window.lucide?.createIcons();
    showToast("整備を記録しました");
  };

  const findMaintenanceItem = (itemId) => maintenanceItems.find((item) => item.id === itemId);

  const openMaintenanceCheckSheet = (itemId) => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    openDynamicSheet("maintenance-check", "確認結果", `
      <div class="simple-copy">
        <p>${item.title} の状態を確認した結果を選んでください。</p>
      </div>
      <div class="form-grid maintenance-result-sheet" data-item-id="${item.id}">
        <label class="form-field full"><span>メモ</span><textarea name="note" placeholder="必要なら確認メモを残せます">${item.note || ""}</textarea></label>
        <div class="sheet-actions full">
          <button class="primary-action js-maintenance-ok" type="button">問題なし</button>
          <button class="danger-action js-maintenance-needs-service" type="button">要整備</button>
          <button class="primary-action js-maintenance-note" type="button">メモを残す</button>
        </div>
      </div>
    `, "simple-info-sheet");
  };

  const legacyUpdateMaintenanceItemStatus = (itemId, status, updates = {}) => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    Object.assign(item, updates, { status });
    renderMaintenance();
    renderNotifications();
  };

  const legacyMarkMaintenanceCheckedOk = (itemId, note = "") => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    updateMaintenanceItemStatus(itemId, "checked_ok", {
      checkedAt: todayISO(),
      nextCheckKm: item.currentKm + (item.intervalKm || maintenanceCycles[item.part] || 500),
      nextCheckDate: null,
      snoozedUntil: null,
      snoozedUntilKm: null,
      note: note || "問題なし",
      lastNotifiedAt: null,
    });
    closeAllSheets();
    showToast("確認OKにしました");
  };

  const legacyMarkMaintenanceNeedsService = (itemId, note = "") => {
    updateMaintenanceItemStatus(itemId, "needs_service", { note, snoozedUntil: null, snoozedUntilKm: null, lastNotifiedAt: null });
    closeAllSheets();
    showToast("要整備に移動しました");
  };

  const legacyOpenSnoozeSheet = (itemId) => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    openDynamicSheet("maintenance-snooze", "あとで通知", `
      <div class="simple-copy"><p>${item.title} の通知を一時停止します。</p></div>
      <div class="sheet-actions action-stack" data-item-id="${item.id}">
        <button class="settings-row js-maintenance-snooze-option" data-days="1" type="button"><i data-lucide="calendar"></i><div><h3>明日</h3><p>明日まで通知しません</p></div></button>
        <button class="settings-row js-maintenance-snooze-option" data-days="3" type="button"><i data-lucide="calendar-days"></i><div><h3>3日後</h3><p>3日後まで通知しません</p></div></button>
        <button class="settings-row js-maintenance-snooze-option" data-days="7" type="button"><i data-lucide="calendar-range"></i><div><h3>1週間後</h3><p>1週間後まで通知しません</p></div></button>
        <button class="settings-row js-maintenance-snooze-option" data-km="100" type="button"><i data-lucide="route"></i><div><h3>100km後</h3><p>${formatDistance(100, unitSettings, 0)} 走るまで通知しません</p></div></button>
        <button class="settings-row js-maintenance-snooze-option" data-km="300" type="button"><i data-lucide="route"></i><div><h3>300km後</h3><p>${formatDistance(300, unitSettings, 0)} 走るまで通知しません</p></div></button>
      </div>
    `, "action-menu-sheet");
  };

  const legacySnoozeMaintenanceItem = (button) => {
    const sheet = button.closest("[data-item-id]");
    const item = findMaintenanceItem(sheet?.dataset.itemId);
    if (!item) return;
    const km = Number(button.dataset.km || 0);
    updateMaintenanceItemStatus(item.id, "snoozed", {
      snoozedUntil: button.dataset.days ? todayISO(Number(button.dataset.days)) : null,
      snoozedUntilKm: km ? item.currentKm + km : null,
      note: button.querySelector("h3")?.textContent || "延期中",
    });
    closeAllSheets();
    showToast("通知を延期しました");
  };

  const legacyCompleteMaintenanceItem = (itemId) => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    const completedAt = todayISO();
    const bike = bikes[item.bikeId];
    const history = {
      id: `hist-${item.id}-${Date.now()}`,
      bikeId: item.bikeId,
      bikeName: bike?.name || "BIKE",
      part: item.part,
      title: item.title,
      date: completedAt,
      note: item.note || "",
      cost: costRecord(0, "JPY", completedAt),
    };
    maintenanceHistory.unshift(history);
    updateMaintenanceItemStatus(itemId, "completed", {
      completedAt,
      dueKm: item.currentKm + (item.intervalKm || maintenanceCycles[item.part] || 500),
      nextCheckKm: item.currentKm + (item.intervalKm || maintenanceCycles[item.part] || 500),
      snoozedUntil: null,
      snoozedUntilKm: null,
      lastNotifiedAt: null,
    });
    showToast("整備を記録しました");
  };

  const findComponent = (componentId) => bikeComponents.find((component) => component.id === componentId);

  const openComponentSheet = (componentId) => {
    const component = findComponent(componentId);
    if (!component) return;
    const dueKm = component.installedDistanceKm + component.recommendedKm;
    const next = component.nextCheckKm || dueKm;
    const detailRows = [
      optionalInfoRow("メーカー", component.brand),
      optionalInfoRow("モデル", component.model),
      optionalInfoRow("使用開始日", component.installedAt, formatDisplayDate(component.installedAt, unitSettings.dateFormat)),
      optionalInfoRow("使用開始距離", component.installedDistanceKm, formatDistance(component.installedDistanceKm, unitSettings, 0)),
      optionalInfoRow("目安距離", component.recommendedKm, formatDistance(component.recommendedKm, unitSettings, 0)),
      optionalInfoRow("メモ", component.memo),
    ].filter(Boolean);
    const addInfoButton = detailRows.length <= 2 ? `<button class="primary-action js-component-edit" data-component-id="${component.id}" type="button">パーツ情報を追加</button>` : "";
    openDynamicSheet("component-detail", component.name, `
      <div class="simple-copy component-detail-sheet" data-component-id="${component.id}">
        <h3>${component.name}</h3>
        <p>状態：${statusLabel(component.status)}</p>
        <p>使用距離：${formatDistance(component.usageKm, unitSettings, 0)}</p>
        ${detailRows.join("")}
        ${component.checkedAt ? `<p>最終確認：${formatDisplayDate(component.checkedAt, unitSettings.dateFormat)}</p>` : ""}
        ${next ? `<p>次回確認目安：${formatDistance(Math.max(0, next - component.currentKm), unitSettings, 0)}</p>` : ""}
        ${addInfoButton}
      </div>
      <div class="sheet-actions action-stack">
        <button class="settings-row js-component-check" data-component-id="${component.id}" type="button"><i data-lucide="eye"></i><div><h3>確認した</h3><p>状態を見て判断します</p></div></button>
        <button class="settings-row js-component-service" data-component-id="${component.id}" type="button"><i data-lucide="wrench"></i><div><h3>整備する</h3><p>要整備として保存します</p></div></button>
        <button class="settings-row js-component-replace" data-component-id="${component.id}" type="button"><i data-lucide="circle-check"></i><div><h3>交換した</h3><p>使用距離をリセットして履歴に追加</p></div></button>
        <button class="settings-row js-component-snooze" data-component-id="${component.id}" type="button"><i data-lucide="calendar-clock"></i><div><h3>あとで通知</h3><p>再通知タイミングを選びます</p></div></button>
        <button class="settings-row js-component-edit" data-component-id="${component.id}" type="button"><i data-lucide="pencil"></i><div><h3>編集</h3><p>距離・目安・メモを編集</p></div></button>
      </div>
    `, "action-menu-sheet");
  };

  const openComponentCheckSheet = (componentId) => {
    const component = findComponent(componentId);
    if (!component) return;
    openDynamicSheet("component-check", "確認結果", `
      <div class="form-grid component-result-sheet" data-component-id="${component.id}">
        <label class="form-field full"><span>メモ</span><textarea name="memo" placeholder="確認メモ">${component.memo || ""}</textarea></label>
        <div class="sheet-actions full">
          <button class="primary-action js-component-ok" type="button">問題なし</button>
          <button class="danger-action js-component-needs-service" type="button">要整備</button>
          <button class="primary-action js-component-note" type="button">メモを残す</button>
        </div>
      </div>
    `, "simple-info-sheet");
  };

  const updateComponent = (componentId, updates) => {
    const component = findComponent(componentId);
    if (!component) return;
    Object.assign(component, updates);
    syncComponentToMaintenance(component);
    saveComponents();
    renderComponents(component.bikeId);
    renderMaintenance();
    renderNotifications();
  };

  const markComponentOk = (componentId, memo = "") => {
    const component = findComponent(componentId);
    if (!component) return;
    updateComponent(componentId, {
      status: "checked_ok",
      checkedAt: todayISO(),
      nextCheckKm: component.currentKm + 300,
      snoozedUntil: null,
      snoozedUntilKm: null,
      memo: memo || "問題なし",
    });
    closeAllSheets();
    showToast("確認OKにしました");
  };

  const markComponentNeedsService = (componentId, memo = "") => {
    updateComponent(componentId, { status: "needs_service", memo: memo || "整備が必要" });
    closeAllSheets();
    showToast("要整備に移動しました");
  };

  const replaceComponent = (componentId) => {
    const component = findComponent(componentId);
    if (!component) return;
    const bike = bikes[component.bikeId];
    const completedAt = todayISO();
    maintenanceHistory.unshift({
      id: `hist-${component.id}-${Date.now()}`,
      bikeId: component.bikeId,
      bikeName: bike?.name || "BIKE",
      part: component.type,
      title: `${component.name}交換`,
      date: completedAt,
      note: component.memo || "",
      cost: costRecord(0, "JPY", completedAt),
    });
    updateComponent(componentId, {
      status: "completed",
      completedAt,
      checkedAt: completedAt,
      installedDistanceKm: component.currentKm,
      usageKm: 0,
      nextCheckKm: component.currentKm + component.recommendedKm,
      memo: "交換済み",
    });
    saveMaintenanceState();
    closeAllSheets();
    showToast("交換を記録しました");
  };

  const openComponentSnoozeSheet = (componentId) => {
    const component = findComponent(componentId);
    if (!component) return;
    openDynamicSheet("component-snooze", "あとで通知", `
      <div class="sheet-actions action-stack" data-component-id="${component.id}">
        <button class="settings-row js-component-snooze-option" data-days="1" type="button"><i data-lucide="calendar"></i><div><h3>明日</h3><p>明日まで通知しません</p></div></button>
        <button class="settings-row js-component-snooze-option" data-days="3" type="button"><i data-lucide="calendar-days"></i><div><h3>3日後</h3><p>3日後まで通知しません</p></div></button>
        <button class="settings-row js-component-snooze-option" data-days="7" type="button"><i data-lucide="calendar-range"></i><div><h3>1週間後</h3><p>1週間後まで通知しません</p></div></button>
        <button class="settings-row js-component-snooze-option" data-km="100" type="button"><i data-lucide="route"></i><div><h3>100km後</h3><p>${formatDistance(100, unitSettings, 0)} 後に再通知</p></div></button>
        <button class="settings-row js-component-snooze-option" data-km="300" type="button"><i data-lucide="route"></i><div><h3>300km後</h3><p>${formatDistance(300, unitSettings, 0)} 後に再通知</p></div></button>
      </div>
    `, "action-menu-sheet");
  };

  const snoozeComponent = (button) => {
    const component = findComponent(button.closest("[data-component-id]")?.dataset.componentId);
    if (!component) return;
    const km = Number(button.dataset.km || 0);
    updateComponent(component.id, {
      status: "snoozed",
      snoozedUntil: button.dataset.days ? todayISO(Number(button.dataset.days)) : null,
      snoozedUntilKm: km ? component.currentKm + km : null,
      memo: button.querySelector("h3")?.textContent || "延期中",
    });
    closeAllSheets();
    showToast("通知を延期しました");
  };

  const openComponentEditSheet = (componentId) => {
    const component = findComponent(componentId);
    if (!component) return;
    openDynamicSheet("component-edit", "パーツ編集", `
      <div class="form-grid component-edit-sheet" data-component-id="${component.id}">
        <p class="form-field full optional-input-note">入力はすべて任意です。必要な項目だけ入力できます。</p>
        <label class="form-field"><span>メーカー</span><input name="brand" value="${component.brand || ""}"></label>
        <label class="form-field"><span>モデル</span><input name="model" value="${component.model || ""}"></label>
        <label class="form-field"><span>使用開始日</span><input name="installedAt" type="date" value="${component.installedAt || ""}"></label>
        <label class="form-field"><span>使用開始距離 km</span><input name="installedDistanceKm" inputmode="numeric" value="${component.installedDistanceKm ?? ""}"></label>
        <label class="form-field"><span>使用距離 km</span><input name="usageKm" inputmode="numeric" value="${component.usageKm}"></label>
        <div class="form-field cycle-wheel-field"><span>目安距離</span>${maintenanceCycleWheelHtml("recommendedKm", component.recommendedKm)}</div>
        <label class="form-field full"><span>メモ</span><textarea name="memo">${component.memo || ""}</textarea></label>
        <div class="sheet-actions full"><button class="primary-action js-component-save-edit" type="button">保存する</button><button class="danger-action js-close-sheet" type="button">キャンセル</button></div>
      </div>
    `, "simple-info-sheet");
    requestAnimationFrame(() => setupCycleWheels(phone.querySelector(".component-edit-sheet")));
  };

  const saveComponentEdit = () => {
    const sheet = phone.querySelector(".component-edit-sheet");
    const component = findComponent(sheet?.dataset.componentId);
    if (!sheet || !component) return;
    const data = Object.fromEntries([...sheet.querySelectorAll("input, select, textarea")].map((field) => [field.name, field.value.trim()]));
    updateComponent(component.id, {
      brand: data.brand,
      model: data.model,
      installedAt: data.installedAt,
      installedDistanceKm: data.installedDistanceKm === "" ? "" : Number(data.installedDistanceKm),
      usageKm: data.usageKm === "" ? component.usageKm : Number(data.usageKm),
      recommendedKm: data.recommendedKm === "" ? "" : Number(data.recommendedKm),
      memo: data.memo,
    });
    closeAllSheets();
    showToast("パーツを保存しました");
  };

  const openBikeInfoEditSheet = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    const storedInfo = bikeInfoStore[bikeId] || {};
    const info = { ...DEFAULT_BIKE_INFO[bikeId], ...storedInfo, name: storedInfo.name !== undefined ? storedInfo.name : bike.name };
    openDynamicSheet("bike-info-edit", "\u57fa\u672c\u60c5\u5831\u7de8\u96c6", `
      <div class="form-grid bike-info-edit-sheet overview-edit-sheet" data-bike-id="${bikeId}">
        <button class="overview-photo-button" type="button"><i data-lucide="image-plus"></i><span>\u5199\u771f\u3092\u5909\u66f4</span></button>
        <label class="form-field full"><span>\u30d0\u30a4\u30af\u540d</span><input name="name" value="${escapeHtml(info.name || "")}"></label>
        <label class="form-field"><span>\u7528\u9014</span><select name="mainUse">${blankOption()}${["long_ride","race","hill_climb","commute","training"].map((value) => `<option value="${value}" ${info.mainUse === value ? "selected" : ""}>${formatBikeInfoValue("mainUse", value)}</option>`).join("")}</select></label>
        <label class="form-field"><span>\u5e74\u5f0f</span><input name="year" inputmode="numeric" value="${info.year || ""}"></label>
        <label class="form-field"><span>\u30d5\u30ec\u30fc\u30e0</span><select name="frameMaterial">${blankOption()}${["carbon","aluminum","steel","titanium"].map((value) => `<option value="${value}" ${info.frameMaterial === value ? "selected" : ""}>${formatBikeInfoValue("frameMaterial", value)}</option>`).join("")}</select></label>
        <label class="form-field"><span>\u8cfc\u5165\u65e5</span><input name="purchaseDate" type="date" value="${info.purchaseDate || ""}"></label>
        <label class="form-field"><span>\u8cfc\u5165\u4fa1\u683c</span><input name="purchasePriceJPY" inputmode="numeric" value="${info.purchasePriceJPY || ""}"></label>
        <label class="form-field full"><span>\u30e1\u30e2</span><textarea name="memo" rows="3">${escapeHtml(info.memo || "")}</textarea></label>
        <input name="brand" type="hidden" value="${escapeHtml(info.brand || "")}">
        <input name="model" type="hidden" value="${escapeHtml(info.model || "")}">
        <input name="category" type="hidden" value="${escapeHtml(info.category || "")}">
        <input name="color" type="hidden" value="${escapeHtml(info.color || "")}">
        <div class="sheet-actions full"><button class="primary-action js-save-bike-info" type="button">\u4fdd\u5b58\u3059\u308b</button><button class="danger-action js-close-sheet" type="button">\u30ad\u30e3\u30f3\u30bb\u30eb</button></div>
      </div>
    `, "bike-form-sheet");
    window.lucide?.createIcons();
  };

  const openBikeEditMenu = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    const bikeName = displayBikeName(bikeId, bike.name);
    const distance = hasDisplayValue(bike.distance) ? formatDistance(parseNumber(bike.distance), unitSettings, 0) : "未設定";
    openDynamicSheet("bike-edit-menu", `${escapeHtml(bikeName)}を編集`, `
      <section class="bike-edit-menu-sheet" data-bike-id="${escapeHtml(bikeId)}">
        <article class="bike-edit-menu-hero">
          <div>
            <h3>${escapeHtml(bikeName)}</h3>
            <p>${escapeHtml(distance)}</p>
          </div>
        </article>
        <h3 class="bike-edit-menu-title">編集メニュー</h3>
        <div class="bike-edit-menu-list">
          <button class="settings-row js-bike-edit-menu" data-edit-section="home-card" type="button"><i data-lucide="credit-card"></i><div><h3>カード編集</h3><p>ホームカードの表示名・項目を編集</p></div><i data-lucide="chevron-right"></i></button>
          <button class="settings-row js-bike-edit-menu" data-edit-section="basic-info" type="button"><i data-lucide="badge-info"></i><div><h3>基本情報</h3><p>名前・役割・写真</p></div><i data-lucide="chevron-right"></i></button>
          <button class="settings-row js-bike-edit-menu" data-edit-section="ride-data" type="button"><i data-lucide="route"></i><div><h3>走行データ</h3><p>総走行距離・使用時間</p></div><i data-lucide="chevron-right"></i></button>
          <button class="settings-row js-bike-edit-menu" data-edit-section="maintenance" type="button"><i data-lucide="wrench"></i><div><h3>メンテナンス</h3><p>次回整備・あと何km表示・パーツ周期</p></div><i data-lucide="chevron-right"></i></button>
        </div>
      </section>
    `, "bike-edit-menu-bottom-sheet");
  };

  const openBikeHomeDisplayMenu = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    const bikeName = displayBikeName(bikeId, bike.name);
    const orderIndex = Math.max(0, bikeOrder.indexOf(bikeId)) + 1;
    const distance = hasDisplayValue(bike.distance) ? formatDistance(parseNumber(bike.distance), unitSettings, 0) : "未設定";
    openDynamicSheet("bike-home-display-menu", `${escapeHtml(bikeName)}のホーム表示`, `
      <section class="bike-home-display-sheet" data-bike-id="${escapeHtml(bikeId)}">
        <article class="home-display-summary">
          <span>HOME CARD</span>
          <h3>${escapeHtml(bikeName)}</h3>
          <div>
            <p><b>${escapeHtml(String(orderIndex))}</b><small>表示順</small></p>
            <p><b>${escapeHtml(distance)}</b><small>総走行距離</small></p>
          </div>
        </article>
        <div class="home-display-actions">
          <button class="settings-row js-home-card-edit" type="button"><i data-lucide="credit-card"></i><div><h3>カード編集</h3><p>ホームカードの表示名・項目を編集</p></div><i data-lucide="chevron-right"></i></button>
          <button class="settings-row js-home-display-main-bike" type="button"><i data-lucide="badge-check"></i><div><h3>メインバイクに設定</h3><p>ホームの優先バイクにします</p></div><i data-lucide="chevron-right"></i></button>
          <button class="settings-row js-home-display-reorder" type="button"><i data-lucide="arrow-up-down"></i><div><h3>ホームの並び替え</h3><p>ホームに出るバイクの順番</p></div><i data-lucide="chevron-right"></i></button>
        </div>
      </section>
    `, "bike-home-display-bottom-sheet");
  };

  const openHomeCardEditSheet = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    openDynamicSheet("bike-home-card-edit", "カード編集", `
      <div class="form-grid bike-home-card-sheet" data-bike-id="${escapeHtml(bikeId)}">
        <p class="form-field full optional-input-note">ホームに出す情報と見え方を調整します。現在のカード内容をベースに表示します。</p>
        <label class="form-field full"><span>カード名</span><input name="cardName" value="${escapeHtml(displayBikeName(bikeId, bike.name))}"></label>
        <label class="form-field"><span>主表示</span><select name="primary"><option>総走行距離</option><option>次回整備</option><option>今月走行</option></select></label>
        <label class="form-field"><span>カード表示</span><select name="panel"><option>写真を大きく表示</option><option>情報を多めに表示</option><option>コンパクト表示</option></select></label>
        <div class="sheet-actions full"><button class="primary-action js-save-home-card" type="button">保存する</button><button class="danger-action js-close-sheet" type="button">キャンセル</button></div>
      </div>
    `, "bike-form-sheet");
  };

  const openBikeRideDataEditSheet = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    openDynamicSheet("bike-ride-data-edit", "走行データ", `
      <div class="form-grid bike-ride-data-sheet" data-bike-id="${escapeHtml(bikeId)}">
        <label class="form-field"><span>総走行距離 km</span><input name="distance" inputmode="decimal" value="${escapeHtml(optionalNumberText(bike.distance))}" placeholder="5246"></label>
        <label class="form-field"><span>使用時間 h</span><input name="hours" inputmode="decimal" value="${escapeHtml(optionalNumberText(bike.hours))}" placeholder="265"></label>
        <label class="form-field full"><span>今月走行 km</span><input name="monthlyDistance" inputmode="decimal" value="${escapeHtml(optionalNumberText(bike.monthlyDistance))}" placeholder="未入力でもOK"></label>
        <div class="sheet-actions full"><button class="primary-action js-save-bike-ride-data" type="button">保存する</button><button class="danger-action js-close-sheet" type="button">キャンセル</button></div>
      </div>
    `, "bike-form-sheet");
  };

  const saveBikeRideData = () => {
    const sheet = phone.querySelector(".bike-ride-data-sheet");
    const bikeId = sheet?.dataset.bikeId;
    if (!sheet || !bikes[bikeId]) return;
    const data = Object.fromEntries([...sheet.querySelectorAll("input")].map((field) => [field.name, field.value.trim()]));
    bikes[bikeId].distance = data.distance ? numberText(data.distance) : "";
    bikes[bikeId].hours = data.hours ? numberText(data.hours) : "";
    bikes[bikeId].monthlyDistance = data.monthlyDistance ? numberText(data.monthlyDistance) : "";
    refreshBikeCards();
    setDetailBike(bikeId);
    saveAppData();
    closeAllSheets();
    showToast("走行データを保存しました");
  };

  const openBikeMaintenanceEditSheet = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    openDynamicSheet("bike-maintenance-edit", "メンテナンス", `
      <div class="form-grid bike-maintenance-edit-sheet" data-bike-id="${escapeHtml(bikeId)}">
        <label class="form-field"><span>次回整備</span><input name="next" value="${escapeHtml(bike.next || "")}" placeholder="チェーン注油"></label>
        <label class="form-field"><span>あと何km表示</span><input name="nextSub" value="${escapeHtml(bike.nextSub || "")}" placeholder="あと 154 km"></label>
        <button class="settings-row full js-open-cycles" type="button"><i data-lucide="settings-2"></i><div><h3>パーツ周期</h3><p>交換目安と警告距離をまとめて編集</p></div><i data-lucide="chevron-right"></i></button>
        <div class="sheet-actions full"><button class="primary-action js-save-bike-maintenance" type="button">保存する</button><button class="danger-action js-close-sheet" type="button">キャンセル</button></div>
      </div>
    `, "bike-form-sheet");
  };

  const saveBikeMaintenanceEdit = () => {
    const sheet = phone.querySelector(".bike-maintenance-edit-sheet");
    const bikeId = sheet?.dataset.bikeId;
    if (!sheet || !bikes[bikeId]) return;
    const data = Object.fromEntries([...sheet.querySelectorAll("input")].map((field) => [field.name, field.value.trim()]));
    bikes[bikeId].next = data.next;
    bikes[bikeId].nextSub = data.nextSub;
    refreshBikeCards();
    setDetailBike(bikeId);
    saveAppData();
    closeAllSheets();
    showToast("メンテナンス設定を保存しました");
  };

  const saveBikeInfo = () => {
    const sheet = phone.querySelector(".bike-info-edit-sheet");
    if (!sheet) return;
    const bikeId = sheet.dataset.bikeId;
    const data = Object.fromEntries([...sheet.querySelectorAll("input, select, textarea")].map((field) => [field.name, field.value.trim()]));
    bikeInfoStore[bikeId] = {
      ...(bikeInfoStore[bikeId] || {}),
      id: bikeId,
      name: data.name,
      brand: data.brand,
      model: data.model,
      year: Number(data.year) || "",
      category: data.category,
      color: data.color,
      purchaseDate: data.purchaseDate,
      purchasePriceJPY: data.purchasePriceJPY === "" ? "" : Number(data.purchasePriceJPY),
      frameMaterial: data.frameMaterial,
      mainUse: data.mainUse,
      memo: data.memo,
    };
    if (bikes[bikeId] && data.name) bikes[bikeId].name = data.name;
    saveBikeInfoStore();
    refreshBikeCards();
    setDetailBike(bikeId);
    closeAllSheets();
    showToast("バイク情報を保存しました");
  };

  const rideCheckWeatherLabel = (weather) => ({
    rain: "雨",
    wind: "強風",
    sun: "晴れ",
  }[weather] || "ライド");

  const rideCheckRecommendationsByCriteria = (weather, selectedTags) => {
    const scored = [];
    const add = (label, score) => scored.push({ label, score });
    if (weather === "rain") {
      add("洗車", 3);
      add("チェーン洗浄・注油", 3);
      add("ブレーキ確認", 2);
      add("タイヤ確認", 2);
    }
    if (weather === "wind") {
      add("ホイール確認", 3);
      add("ボルト緩み確認", 2);
      add("ブレーキ確認", 2);
    }
    if (selectedTags.includes("泥")) {
      add("洗車", 3);
      add("駆動系洗浄", 3);
      add("ブレーキ確認", 2);
      add("異音確認", 2);
    }
    if (selectedTags.includes("砂利")) {
      add("タイヤ傷確認", 3);
      add("ブレーキ確認", 2);
      add("異音確認", 2);
    }
    return [...scored.reduce((map, item) => {
      const current = map.get(item.label);
      if (!current || item.score > current.score) map.set(item.label, item);
      return map;
    }, new Map()).values()]
      .filter((item) => item.score >= 2)
      .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label))
      .map((item) => item.label);
  };

  const createRideCheckNotification = () => {
    const selectedTags = [...phone.querySelectorAll('[data-screen="entry"] .condition.active')].map((button) => button.textContent.trim());
    const recommendations = rideCheckRecommendationsByCriteria(entryState.weather, selectedTags);
    if (!recommendations.length) {
      showToast("ライドを保存しました");
      return;
    }
    notificationQueue.push({
      id: `ride-check-${Date.now()}`,
      type: "post_ride_check",
      target: "maintenance",
      title: `${rideCheckWeatherLabel(entryState.weather)}の日のライド後チェック`,
      body: `おすすめのケア：${recommendations.join("、")}`,
      time: "今",
      color: "blue",
      icon: "clipboard-check",
      unread: true,
    });
    saveMaintenanceState();
    renderNotifications();
    showToast("ライド後チェックを通知に追加しました");
  };

  const buildRideMaintenanceImpact = (ride) => {
    const tags = new Set(ride.tags || []);
    const reasons = [];
    if (ride.weather === "rain" || tags.has("雨")) reasons.push("雨天走行");
    if (ride.road === "mud" || tags.has("泥")) reasons.push("泥汚れ");
    if (ride.road === "gravel" || tags.has("砂利")) reasons.push("砂利走行");
    if (ride.intensity === "hard" || tags.has("高強度")) reasons.push("高強度");
    if (!reasons.length) return { text: "", score: 0 };
    const checks = [];
    if (reasons.some((reason) => ["雨天走行", "泥汚れ"].includes(reason))) checks.push("洗車", "チェーン洗浄・注油");
    if (reasons.includes("砂利走行")) checks.push("タイヤ傷", "ブレーキ");
    if (reasons.includes("高強度")) checks.push("ボルト緩み", "変速");
    return {
      text: `${reasons.join(" / ")}。${[...new Set(checks)].join("、")}を確認。`,
      score: Math.min(5, reasons.length + checks.length),
    };
  };

  const addRideDeltaToBike = (bikeId, distanceDelta, hoursDelta) => {
    const bike = bikes[bikeId];
    if (!bike) return;
    const nextDistance = Math.max(0, parseNumber(bike.distance) + distanceDelta);
    const nextHours = Math.max(0, parseNumber(bike.hours) + hoursDelta);
    bike.distance = numberText(nextDistance.toFixed(1));
    bike.hours = numberText(nextHours.toFixed(1));
    bikeInfoStore[bikeId] = {
      ...(bikeInfoStore[bikeId] || {}),
      id: bikeId,
      name: bikeInfoStore[bikeId]?.name ?? bike.name,
      totalDistanceKm: nextDistance,
      totalHours: nextHours,
    };
    bikeComponents.filter((component) => component.bikeId === bikeId).forEach((component) => {
      component.currentKm = Math.max(0, Number(component.currentKm || 0) + distanceDelta);
      component.usageKm = Math.max(0, Number(component.usageKm || 0) + distanceDelta);
      syncComponentToMaintenance(component);
    });
    maintenanceItems.filter((item) => item.bikeId === bikeId).forEach((item) => {
      item.currentKm = Math.max(0, Number(item.currentKm || 0) + distanceDelta);
    });
  };

  const saveRideEntry = () => {
    const values = entryRideValues();
    if (!values.distanceKm && !values.duration && !values.title.trim()) {
      showToast("距離か時間だけでも入力してください");
      return;
    }
    const impact = buildRideMaintenanceImpact(values);
    const previousRide = entryState.rideId ? collectRideData().map(normalizeRide).find((ride) => ride.id === entryState.rideId) : null;
    const ride = normalizeRide({
      ...previousRide,
      ...values,
      id: previousRide?.id || `ride-${Date.now()}`,
      bikeMappingOverride: previousRide?.source === "strava" && previousRide.bikeId !== values.bikeId ? true : previousRide?.bikeMappingOverride,
      maintenanceImpact: impact.text,
      maintenanceImpactScore: impact.score,
    });
    const oldHours = previousRide ? durationToSeconds(previousRide.duration) / 3600 : 0;
    const newHours = durationToSeconds(ride.duration) / 3600;
    if (previousRide) {
      addRideDeltaToBike(previousRide.bikeId, -Number(previousRide.distanceKm || 0), -oldHours);
      addRideDeltaToBike(ride.bikeId, Number(ride.distanceKm || 0), newHours);
      ridesData = collectRideData().map(normalizeRide).map((item) => item.id === ride.id ? ride : item);
    } else {
      addRideDeltaToBike(ride.bikeId, Number(ride.distanceKm || 0), newHours);
      ridesData = [ride, ...collectRideData().map(normalizeRide)];
    }
    saveStoredList(RIDES_STORAGE_KEY, ridesData);
    saveBikeInfoStore();
    saveMaintenanceState();
    saveComponents();
    renderRideList();
    refreshBikeCards();
    setDetailBike(currentBikeId in bikes ? currentBikeId : ride.bikeId);
    renderMaintenance();
    renderNotifications();
    entryState.initialSignature = "";
    setActiveScreen("rides", { skipEntryConfirm: true });
    showToast(previousRide ? "ライドを更新しました" : "ライドを保存しました");
  };

  const injectRideBikePills = () => {
    phone.querySelectorAll(".history-card").forEach((card) => {
      if (card.querySelector(".bike-pill")) return;
      const bike = bikes[card.dataset.bike];
      card.querySelector("h3")?.insertAdjacentHTML("afterend", `<span class="mini-pill bike-pill">${bike?.name || "BIKE"}</span>`);
      const tags = card.querySelector(".ride-tags");
      const addTag = (klass, text) => {
        if (!tags || [...tags.children].some((tag) => tag.textContent === text)) return;
        tags.insertAdjacentHTML("beforeend", `<span class="${klass}">${text}</span>`);
      };
      if (card.dataset.weather === "wind") addTag("gravel", "強風");
      if (card.dataset.road === "gravel") addTag("gravel", "砂利");
      if (card.dataset.road === "mud") addTag("mud", "泥");
    });
  };

  const updateRideFooter = () => {
    const visibleCards = [...phone.querySelectorAll(".history-card")].filter((card) => !card.classList.contains("is-hidden"));
    const totalKm = visibleCards.reduce((sum, card) => {
      const distance = card.querySelector("p strong");
      return sum + parseNumber(distance?.dataset.baseKm || distance?.textContent || 0);
    }, 0);
    const footer = phone.querySelector(".ride-total");
    if (footer) footer.innerHTML = `<i data-lucide="bar-chart-3"></i>総ライド数: ${visibleCards.length}回　|　総距離: ${formatDistance(totalKm, unitSettings, 1)}`;
    window.lucide?.createIcons();
  };

  const selectedFilter = (name) => phone.querySelector(`[data-filter-group="${name}"] .filter-chip.active`)?.dataset.value || "all";
  const periodMatches = (date, period) => period === "all" || (period === "this-month" && date.startsWith("2025-05")) || (period === "last-month" && date.startsWith("2025-04")) || (period === "last-30" && date >= "2025-04-19");

  const applyRideFilters = (feedback = true) => {
    const filters = { bike: selectedFilter("bike"), weather: selectedFilter("weather"), road: selectedFilter("road"), period: selectedFilter("period") };
    let visibleCount = 0;
    phone.querySelectorAll(".history-card").forEach((card) => {
      const visible = (filters.bike === "all" || card.dataset.bike === filters.bike) &&
        (filters.weather === "all" || card.dataset.weather === filters.weather) &&
        (filters.road === "all" || card.dataset.road === filters.road) &&
        periodMatches(card.dataset.date || "", filters.period);
      card.classList.toggle("is-hidden", !visible);
      if (visible) visibleCount += 1;
    });
    phone.querySelectorAll(".ride-timeline h2").forEach((heading) => {
      let node = heading.nextElementSibling;
      let hasVisible = false;
      while (node && !node.matches("h2")) {
        if (node.matches(".history-card") && !node.classList.contains("is-hidden")) hasVisible = true;
        node = node.nextElementSibling;
      }
      heading.classList.toggle("is-hidden", !hasVisible);
    });
    phone.querySelector(".filter-count").textContent = `表示件数：${visibleCount}件`;
    if (feedback) showToast("フィルターを適用しました");
  };

  const resetRideFilters = () => {
    phone.querySelectorAll(".filter-chip-group").forEach((group) => {
      group.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.value === "all"));
    });
    applyRideFilters(false);
  };

  const RIDE_LABELS = {
    weather: { all: "すべて", sun: "晴れ", rain: "雨", wind: "強風" },
    road: { all: "すべて", dry: "ドライ", gravel: "砂利", mud: "泥" },
    period: { all: "すべて", "this-month": "今月", "last-month": "先月", "last-30": "直近30日", custom: "任意" },
    sort: { newest: "新しい順", oldest: "古い順", distance: "距離が長い順", elevation: "獲得標高が多い順", maintenance: "メンテ影響が大きい順" },
  };
  const ENTRY_CHOICE_META = {
    weather: {
      title: "天候",
      options: [
        ["sun", "晴れ", "いつものドライコンディション"],
        ["rain", "雨", "洗車や注油の目安に反映"],
        ["wind", "強風", "風の強い日の記録"],
      ],
    },
    road: {
      title: "路面",
      options: [
        ["gravel", "砂利", "タイヤとブレーキ確認の目安"],
        ["mud", "泥", "洗車と駆動系確認の目安"],
      ],
    },
  };

  const rideLabel = (group, value) => group === "bike"
    ? (value === "all" ? "すべて" : bikes[value]?.name || value)
    : RIDE_LABELS[group]?.[value] || value || "";

  const VISIBLE_RIDE_CONDITION_TAGS = new Set(["晴れ", "雨", "強風", "砂利", "泥"]);
  const rideConditionTags = (ride) => [...new Set([
    rideLabel("weather", ride.weather),
    rideLabel("road", ride.road),
    ...(ride.tags || []),
  ].filter((tag) => tag && VISIBLE_RIDE_CONDITION_TAGS.has(tag)))];

  const durationToSeconds = (duration) => {
    const parts = String(duration || "").split(":").map(Number);
    if (parts.some((part) => Number.isNaN(part))) return 0;
    return parts.reduce((sum, part) => sum * 60 + part, 0);
  };

  const secondsToDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const rideDurationCompact = (duration) => {
    const seconds = durationToSeconds(duration);
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h ? `${h}:${String(m).padStart(2, "0")}` : `${m}\u5206`;
  };

  const rideImpactScore = (ride) => {
    if (Number.isFinite(Number(ride.maintenanceImpactScore))) return Number(ride.maintenanceImpactScore);
    return (ride.weather === "rain" ? 2 : 0) + (ride.road === "mud" ? 3 : 0) + (ride.road === "gravel" ? 2 : 0) + (ride.intensity === "hard" ? 2 : 0) + (ride.intensity === "long" || Number(ride.distanceKm) >= 80 ? 1 : 0);
  };

  const rideImpactText = (ride) => {
    if (ride.maintenanceImpact) return ride.maintenanceImpact;
    const items = [];
    if (ride.weather === "rain") items.push("雨天走行");
    if (ride.road === "mud") items.push("泥汚れ");
    if (ride.road === "gravel") items.push("砂利走行");
    if (ride.intensity === "hard") items.push("高強度");
    if (ride.intensity === "long") items.push("長距離");
    return items.length ? `${items.join(" / ")}。走行後チェック推奨。` : "";
  };

  const normalizeRide = (ride, index = 0) => ({
    id: ride.id || `ride-${index + 1}`,
    bikeId: ride.bikeId || "new-road",
    date: ride.date || todayISO(),
    title: ride.title || "ライド",
    distanceKm: Number(ride.distanceKm) || 0,
    duration: ride.duration || "",
    averageSpeedKmh: Number(ride.averageSpeedKmh) || 0,
    elevationM: Number(ride.elevationM) || 0,
    weather: ride.weather || "sun",
    road: ride.road || "dry",
    intensity: ride.intensity || "easy",
    location: ride.location || "",
    tags: Array.isArray(ride.tags) ? ride.tags : [],
    memo: ride.memo || "",
    maintenanceImpact: ride.maintenanceImpact || "",
    maintenanceImpactScore: Number.isFinite(Number(ride.maintenanceImpactScore)) ? Number(ride.maintenanceImpactScore) : undefined,
    source: ride.source || "",
    stravaActivityId: ride.stravaActivityId ? String(ride.stravaActivityId) : "",
    stravaGearId: ride.stravaGearId || "",
    stravaGearName: ride.stravaGearName || "",
    stravaGearMatched: Boolean(ride.stravaGearMatched),
    stravaSportType: ride.stravaSportType || "",
    bikeMappingOverride: Boolean(ride.bikeMappingOverride),
  });

  const MULTI_RIDE_FILTER_GROUPS = new Set(["bike", "weather", "road", "period"]);
  const selectedRideFilter = (name) => name === "sort"
    ? rideSortMode
    : phone.querySelector(`[data-filter-group="${name}"] .filter-chip.active`)?.dataset.value || "all";
  const selectedRideFilterValues = (name) => {
    if (name === "sort") return [selectedRideFilter(name)];
    const values = [...phone.querySelectorAll(`[data-filter-group="${name}"] .filter-chip.active`)].map((chip) => chip.dataset.value || "all");
    const selected = values.filter((value) => value !== "all");
    return selected.length ? selected : ["all"];
  };
  const filterValueMatches = (selected, value) => selected.includes("all") || selected.includes(value);

  const parseISODateParts = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
    return match ? { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) } : null;
  };

  const daysInMonth = (year, month) => new Date(year, month, 0).getDate();

  const toISODate = (year, month, day) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const rideDateBounds = () => {
    const dates = collectRideData().map((ride) => normalizeRide(ride).date).filter((date) => parseISODateParts(date)).sort();
    const today = todayISO();
    return { min: dates[0] || today, max: dates[dates.length - 1] || today };
  };

  const customPeriodDateInput = (bound) => phone.querySelector(`.js-custom-period-date[data-bound="${bound}"]`);

  const customPeriodWheels = (bound) => ({
    year: phone.querySelector(`.js-custom-period-wheel[data-bound="${bound}"][data-unit="year"]`),
    month: phone.querySelector(`.js-custom-period-wheel[data-bound="${bound}"][data-unit="month"]`),
    day: phone.querySelector(`.js-custom-period-wheel[data-bound="${bound}"][data-unit="day"]`),
  });

  const setSelectOptions = (select, values, suffix = "") => {
    if (!select) return;
    const current = select.value;
    select.innerHTML = values.map((value) => `<option value="${value}">${value}${suffix}</option>`).join("");
    if (values.map(String).includes(current)) select.value = current;
  };

  const updateCustomPeriodSummary = () => {
    const summary = phone.querySelector("[data-custom-period-summary]");
    if (!summary) return;
    const { from, to } = customPeriodRange();
    summary.textContent = `${formatDisplayDate(from, unitSettings.dateFormat)} 〜 ${formatDisplayDate(to, unitSettings.dateFormat)}`;
  };

  const setCustomPeriodDate = (bound, value) => {
    const parts = parseISODateParts(value) || parseISODateParts(todayISO());
    const wheels = customPeriodWheels(bound);
    const year = parts.year;
    const month = Math.min(Math.max(parts.month, 1), 12);
    const day = Math.min(parts.day, daysInMonth(year, month));
    const normalized = toISODate(year, month, day);
    const input = customPeriodDateInput(bound);
    if (input) input.value = normalized;
    if (wheels.year) wheels.year.value = String(year);
    if (wheels.month) wheels.month.value = String(month);
    setSelectOptions(wheels.day, Array.from({ length: daysInMonth(year, month) }, (_, index) => index + 1), "日");
    if (wheels.day) wheels.day.value = String(day);
    updateCustomPeriodSummary();
  };

  const syncCustomPeriodFromWheel = (bound) => {
    const wheels = customPeriodWheels(bound);
    const year = Number(wheels.year?.value) || new Date().getFullYear();
    const month = Number(wheels.month?.value) || 1;
    const day = Math.min(Number(wheels.day?.value) || 1, daysInMonth(year, month));
    setCustomPeriodDate(bound, toISODate(year, month, day));
  };

  const initializeCustomPeriodFilters = () => {
    const panel = phone.querySelector("[data-custom-period-panel]");
    if (!panel) return;
    const { min, max } = rideDateBounds();
    const minYear = (parseISODateParts(min)?.year || new Date().getFullYear()) - 5;
    const maxYear = (parseISODateParts(max)?.year || new Date().getFullYear()) + 1;
    const years = Array.from({ length: maxYear - minYear + 1 }, (_, index) => minYear + index);
    ["from", "to"].forEach((bound) => {
      const wheels = customPeriodWheels(bound);
      setSelectOptions(wheels.year, years, "年");
      setSelectOptions(wheels.month, Array.from({ length: 12 }, (_, index) => index + 1), "月");
    });
    if (!customPeriodDateInput("from")?.value) setCustomPeriodDate("from", min);
    if (!customPeriodDateInput("to")?.value) setCustomPeriodDate("to", max);
    updateCustomPeriodVisibility();
  };

  const customPeriodRange = () => {
    const from = customPeriodDateInput("from")?.value || rideDateBounds().min;
    const to = customPeriodDateInput("to")?.value || rideDateBounds().max;
    return from <= to ? { from, to } : { from: to, to: from };
  };

  const updateCustomPeriodVisibility = () => {
    const panel = phone.querySelector("[data-custom-period-panel]");
    if (!panel) return;
    const active = selectedRideFilterValues("period").includes("custom");
    panel.hidden = !active;
    panel.classList.toggle("is-active", active);
    panel.querySelectorAll("input, select").forEach((control) => { control.disabled = !active; });
    updateCustomPeriodSummary();
  };

  const normalizeRideSearchText = (value) => String(value || "").normalize("NFKC").toLowerCase();

  const currentRideFilters = () => ({
    bike: selectedRideFilterValues("bike"),
    weather: selectedRideFilterValues("weather"),
    road: selectedRideFilterValues("road"),
    period: selectedRideFilterValues("period"),
    ...customPeriodRange(),
    sort: selectedRideFilter("sort"),
    query: normalizeRideSearchText(phone.querySelector(".js-ride-search")?.value.trim()),
  });

  const periodRange = () => {
    const latest = collectRideData().map(normalizeRide).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]?.date || todayISO();
    const latestDate = new Date(`${latest}T00:00:00`);
    const lastMonthDate = new Date(latestDate);
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
    const last30Date = new Date(latestDate);
    last30Date.setDate(last30Date.getDate() - 30);
    return { thisMonth: latest.slice(0, 7), lastMonth: lastMonthDate.toISOString().slice(0, 7), last30: last30Date.toISOString().slice(0, 10) };
  };

  const ridePeriodMatches = (date, filters) => {
    const periods = Array.isArray(filters?.period) ? filters.period : [typeof filters === "string" ? filters : filters.period];
    if (periods.includes("all")) return true;
    const range = periodRange();
    return periods.some((period) => {
      if (period === "this-month") return String(date).startsWith(range.thisMonth);
      if (period === "last-month") return String(date).startsWith(range.lastMonth);
      if (period === "last-30") return String(date) >= range.last30;
      if (period === "custom") return String(date) >= filters.from && String(date) <= filters.to;
      return true;
    });
  };

  const visibleRideData = () => {
    ridesData = collectRideData().map(normalizeRide);
    const filters = currentRideFilters();
    const matched = ridesData.filter((ride) => {
      const haystack = normalizeRideSearchText([
        ride.title,
        ride.memo,
        ride.location,
        bikes[ride.bikeId]?.name,
        rideLabel("weather", ride.weather),
        rideLabel("road", ride.road),
        ...(ride.tags || []),
      ].join(" "));
      return filterValueMatches(filters.bike, ride.bikeId) &&
        filterValueMatches(filters.weather, ride.weather) &&
        filterValueMatches(filters.road, ride.road) &&
        ridePeriodMatches(ride.date, filters) &&
        (!filters.query || haystack.includes(filters.query));
    });
    const sorted = matched.slice().sort((a, b) => {
      if (filters.sort === "oldest") return String(a.date).localeCompare(String(b.date));
      if (filters.sort === "distance") return b.distanceKm - a.distanceKm;
      if (filters.sort === "elevation") return b.elevationM - a.elevationM;
      if (filters.sort === "maintenance") return rideImpactScore(b) - rideImpactScore(a) || String(b.date).localeCompare(String(a.date));
      return String(b.date).localeCompare(String(a.date));
    });
    return { rides: sorted, filters };
  };

  const rideMonthLabel = (date) => {
    const [year, month] = String(date || "").split("-");
    return year && month ? `${year}年${Number(month)}月` : "日付未設定";
  };

  const rideDayLabel = (date) => {
    const [, month, day] = String(date || "").split("-");
    if (!month || !day) return "--";
    return unitSettings.dateFormat === "DD/MM/YYYY" ? `${Number(day)}/${Number(month)}` : `${Number(month)}/${Number(day)}`;
  };

  const rideDayParts = (date) => {
    const parsed = new Date(`${date}T00:00:00`);
    const [, , day] = String(date || "").split("-");
    const weekdays = ["\u65e5", "\u6708", "\u706b", "\u6c34", "\u6728", "\u91d1", "\u571f"];
    return {
      day: day ? String(Number(day)).padStart(2, "0") : "--",
      week: Number.isNaN(parsed.getTime()) ? "" : weekdays[parsed.getDay()],
    };
  };

  const rideTagClass = (ride, label) => {
    if (label === "\u78ba\u8a8d\u63a8\u5968") return "check-tag";
    if (label === "\u96e8" || ride.weather === "rain") return "rain";
    if (label === "\u7802\u5229" || ride.road === "gravel") return "gravel";
    if (label === "\u6ce5" || ride.road === "mud") return "mud";
    return ride.weather === "sun" ? "sun" : "";
  };

  const rideCardHtml = (ride) => {
    const tags = rideConditionTags(ride).slice(0, 4);
    const impact = rideImpactText(ride);
    if (impact && !tags.includes("\u78ba\u8a8d\u63a8\u5968")) tags.push("\u78ba\u8a8d\u63a8\u5968");
    const dateParts = rideDayParts(ride.date);
    return `
      <article class="history-card ride-card" data-ride-id="${escapeHtml(ride.id)}" data-bike="${escapeHtml(ride.bikeId)}" data-weather="${escapeHtml(ride.weather)}" data-road="${escapeHtml(ride.road)}" data-intensity="${escapeHtml(ride.intensity)}" data-date="${escapeHtml(ride.date)}" role="button" tabindex="0">
        <time class="ride-date" datetime="${escapeHtml(ride.date)}"><b>${dateParts.day}</b><span>${escapeHtml(dateParts.week)}</span></time>
        <div class="ride-card-body">
          <div class="ride-title-row"><h3>${escapeHtml(ride.title)}</h3><span class="mini-pill bike-pill">${escapeHtml(bikes[ride.bikeId]?.name || "BIKE")}</span></div>
          <div class="ride-metrics">
            <div><span>走行距離</span><strong>${formatDistance(ride.distanceKm, unitSettings, 1)}</strong></div>
            <div><span>走行時間</span><strong>${escapeHtml(rideDurationCompact(ride.duration))}</strong></div>
            <div><span>獲得標高</span><strong>${formatNumber(ride.elevationM, 0)} m</strong></div>
          </div>
          <div class="ride-tags">${tags.map((tag) => `<span class="${rideTagClass(ride, tag)}">${escapeHtml(tag)}</span>`).join("")}</div>
        </div>
      </article>
    `;
  };
  const updateRideFilterChips = (filters) => {
    const container = phone.querySelector(".active-filter-chips");
    if (!container) return;
    const chips = [];
    ["bike", "weather", "road", "period"].forEach((key) => {
      filters[key].filter((value) => value !== "all").forEach((value) => {
        const label = key === "period" && value === "custom"
          ? `期間: ${formatDisplayDate(filters.from, unitSettings.dateFormat)} 〜 ${formatDisplayDate(filters.to, unitSettings.dateFormat)}`
          : rideLabel(key, value);
        chips.push({ key, value, label });
      });
    });
    if (filters.sort !== "newest") chips.push({ key: "sort", label: rideLabel("sort", filters.sort) });
    if (filters.query) chips.push({ key: "query", label: `検索: ${filters.query}` });
    container.innerHTML = chips.map((chip) => `<button class="active-filter-chip" data-clear-filter="${chip.key}" ${chip.value ? `data-clear-filter-value="${escapeHtml(chip.value)}"` : ""} type="button">${escapeHtml(chip.label)}<i data-lucide="x"></i></button>`).join("");
  };

  const updateRideViewFooter = (rides) => {
    const totalKm = rides.reduce((sum, ride) => sum + ride.distanceKm, 0);
    const totalDuration = rides.reduce((sum, ride) => sum + durationToSeconds(ride.duration), 0);
    const footer = phone.querySelector(".ride-total");
    if (footer) footer.innerHTML = `<i data-lucide="bar-chart-3"></i>総ライド数: ${rides.length}回　|　総距離: ${formatDistance(totalKm, unitSettings, 1)}${totalDuration ? `　|　総時間: ${secondsToDuration(totalDuration)}` : ""}`;
  };

  const renderRideList = () => {
    const { rides, filters } = visibleRideData();
    const summary = phone.querySelector(".ride-summary-card");
    if (summary) summary.innerHTML = renderMonthlyRideSummary();
    const timeline = phone.querySelector(".ride-timeline");
    if (timeline) {
      const groups = rides.reduce((map, ride) => {
        const key = ride.date?.slice(0, 7) || "unknown";
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(ride);
        return map;
      }, new Map());
      const alertCount = rides.filter((ride) => rideImpactText(ride)).length;
      timeline.innerHTML = `
        <div class="ride-list-head">
          <h2>\u30e9\u30a4\u30c9\u5c65\u6b74</h2>
          <div class="ride-list-meta">
            <span class="count-pill">\u5168${rides.length}\u4ef6</span>
            ${alertCount ? `<span class="alert-pill">\u78ba\u8a8d\u63a8\u5968${alertCount}\u4ef6</span>` : ""}
          </div>
        </div>
        ${[...groups.values()].map((group) => `
          <div class="ride-month-heading">
            <span>${rideMonthLabel(group[0]?.date)}</span>
            <strong>${group.length}\u4ef6</strong>
          </div>
          ${group.map(rideCardHtml).join("")}
        `).join("")}
      `;
    }
    phone.querySelector(".ride-empty")?.toggleAttribute("hidden", rides.length > 0);
    const count = phone.querySelector(".filter-count");
    if (count) count.textContent = `表示件数：${rides.length}件`;
    updateRideFilterChips(filters);
    window.lucide?.createIcons();
  };

  const applyRideViewFilters = (feedback = true) => {
    renderRideList();
    if (feedback) showToast("フィルターを適用しました");
  };

  const openRideSortSheet = () => {
    openDynamicSheet("ride-sort", "並び替え", `
      <div class="filter-chip-group single-choice" data-ride-sort-group>
        ${Object.entries(RIDE_LABELS.sort).map(([value, label]) => `
          <button class="filter-chip ${value === rideSortMode ? "active" : ""}" data-ride-sort-option="${value}" type="button">${label}<i data-lucide="check"></i></button>
        `).join("")}
      </div>
    `, "ride-sort-bottom-sheet");
  };

  const renderRideSortFilterOptions = () => {
    phone.querySelectorAll("[data-ride-sort-group]").forEach((group) => {
      const heading = group.querySelector("h3")?.outerHTML || "";
      group.innerHTML = `${heading}${Object.entries(RIDE_LABELS.sort).map(([value, label]) => `
        <button class="filter-chip ${value === rideSortMode ? "active" : ""}" data-ride-sort-option="${value}" type="button">${label}<i data-lucide="check"></i></button>
      `).join("")}`;
    });
  };

  const updateRideSortFilterOptions = () => {
    phone.querySelectorAll("[data-ride-sort-group] [data-ride-sort-option]").forEach((button) => {
      button.classList.toggle("active", button.dataset.rideSortOption === rideSortMode);
    });
  };

  const resetRideViewFilters = () => {
    phone.querySelectorAll(".filter-chip-group").forEach((group) => {
      if (!group.dataset.filterGroup) return;
      group.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.value === "all"));
    });
    rideSortMode = "newest";
    updateRideSortFilterOptions();
    const search = phone.querySelector(".js-ride-search");
    if (search) search.value = "";
    const { min, max } = rideDateBounds();
    setCustomPeriodDate("from", min);
    setCustomPeriodDate("to", max);
    updateCustomPeriodVisibility();
    renderRideList();
  };

  const openRideDetailSheet = (rideId) => {
    const ride = collectRideData().map(normalizeRide).find((item) => item.id === rideId);
    if (!ride) return;
    const impact = rideImpactText(ride) || "メンテ影響は小さめです。";
    const tags = rideConditionTags(ride);
    openDynamicSheet("ride-detail", ride.title, `
      <section class="ride-detail-sheet" data-ride-id="${escapeHtml(ride.id)}">
        <div class="ride-detail-meta">
          <span>${formatDisplayDate(ride.date, unitSettings.dateFormat)}</span>
          <strong>${escapeHtml(bikes[ride.bikeId]?.name || "BIKE")}</strong>
        </div>
        <div class="ride-detail-stats">
          <article><span>距離</span><strong>${formatDistance(ride.distanceKm, unitSettings, 1)}</strong></article>
          <article><span>時間</span><strong>${escapeHtml(ride.duration)}</strong></article>
          <article><span>平均速度</span><strong>${formatSpeed(ride.averageSpeedKmh, unitSettings, 1)}</strong></article>
          <article><span>獲得標高</span><strong>${formatNumber(ride.elevationM, 0)} m</strong></article>
        </div>
        <div class="ride-tags detail-tags">${tags.map((tag) => `<span class="${rideTagClass(ride, tag)}">${escapeHtml(tag)}</span>`).join("")}</div>
        <div class="simple-copy">
          <p>${escapeHtml(ride.memo || "メモはありません。")}</p>
          <p><strong>メンテ影響</strong><br>${escapeHtml(impact)}</p>
        </div>
        <div class="ride-detail-actions detail-primary-actions">
          <button class="primary-action compact js-ride-edit" type="button"><i data-lucide="pencil"></i>編集</button>
          <button class="icon-button subtle-icon js-ride-menu" type="button" aria-label="ライドのその他操作"><i data-lucide="more-horizontal"></i></button>
        </div>
      </section>
    `, "ride-detail-bottom-sheet");
  };

  const deleteRide = (rideId) => {
    ridesData = collectRideData().filter((ride) => ride.id !== rideId);
    saveStoredList(RIDES_STORAGE_KEY, ridesData);
    closeAllSheets();
    renderRideList();
    showToast("ライドを削除しました");
  };

  const duplicateRide = (rideId) => {
    const ride = collectRideData().map(normalizeRide).find((item) => item.id === rideId);
    if (!ride) return;
    ridesData = [{ ...ride, id: `ride-${Date.now()}`, title: `${ride.title} コピー` }, ...collectRideData()];
    saveStoredList(RIDES_STORAGE_KEY, ridesData);
    closeAllSheets();
    renderRideList();
    showToast("ライドを複製しました");
  };

  const legacyMaintenanceItemSummary = (item) => {
    if (item.status === "checked_ok") {
      return `確認日：${item.checkedAt ? formatDisplayDate(item.checkedAt, unitSettings.dateFormat) : "未記録"}`;
    }
    if (item.status === "completed") {
      return `整備日：${item.completedAt ? formatDisplayDate(item.completedAt, unitSettings.dateFormat) : "未記録"}`;
    }
    if (item.status === "snoozed") {
      if (item.snoozedUntilKm) return `${formatDistance(item.snoozedUntilKm - item.currentKm, unitSettings, 0)} 後に再通知`;
      if (item.snoozedUntil) return `${formatDisplayDate(item.snoozedUntil, unitSettings.dateFormat)} まで延期`;
      return "指定タイミングまで通知を停止中";
    }
    const delta = (item.currentKm || 0) - (item.dueKm || 0);
    if (delta >= 0) return `交換目安を ${formatDistance(delta, unitSettings, 0)} 超えています`;
    return `目安まで ${formatDistance(Math.abs(delta), unitSettings, 0)}`;
  };

  const legacyMaintenanceItemBody = (item) => {
    if (item.status === "needs_service") return "整備が必要な項目です。整備が済んだら記録してください。";
    if (item.status === "pending_check") return "状態を点検し、問題なければ「確認OK」にしてください。";
    if (item.status === "checked_ok") return item.note || "問題なしとして確認OKです。次回目安まで通知しません。";
    if (item.status === "snoozed") return item.note || "指定したタイミングまで通知しません。";
    return item.note || "整備記録に保存されています。";
  };

  const legacyMaintenanceActionsHtml = (item) => {
    if (item.status === "pending_check") {
      return `
        <div class="maintenance-actions">
          <button class="mini-action js-maintenance-check" data-item-id="${item.id}" type="button">確認した</button>
          <button class="mini-action js-maintenance-snooze" data-item-id="${item.id}" type="button">あとで通知</button>
          <button class="mini-action danger js-maintenance-service" data-item-id="${item.id}" type="button">整備する</button>
        </div>
      `;
    }
    if (item.status === "needs_service") {
      return `<div class="maintenance-actions"><button class="mini-action danger js-maintenance-complete" data-item-id="${item.id}" type="button">整備を記録</button><button class="mini-action js-maintenance-snooze" data-item-id="${item.id}" type="button">あとで通知</button></div>`;
    }
    return "";
  };

  const legacyRenderMaintenanceItem = (item) => {
    const meta = MAINTENANCE_STATUS_META[item.status] || MAINTENANCE_STATUS_META.pending_check;
    const bike = bikes[item.bikeId];
    return `
      <article class="maintenance-item maintenance-card" data-item-id="${item.id}" data-status="${item.status}">
        <i data-lucide="${meta.icon}"></i>
        <div>
          <h3>${item.title}</h3>
          <p>${bike?.name || "BIKE"} ・ ${maintenanceItemSummary(item)}</p>
          <small>${maintenanceItemBody(item)}</small>
          ${maintenanceActionsHtml(item)}
        </div>
        <strong>${meta.label}</strong>
      </article>
    `;
  };

  const legacyRenderMaintenance = () => {
    normalizeMaintenanceStatuses();
    const screen = phone.querySelector('[data-screen="maintenance"]');
    if (!screen) return;
    screen.querySelector(".filter-tabs")?.remove();
    screen.querySelectorAll(".maintenance-block").forEach((block) => block.remove());
    const empty = screen.querySelector(".maintenance-empty");
    MAINTENANCE_STATUS_ORDER.forEach((status) => {
      const meta = MAINTENANCE_STATUS_META[status];
      const items = maintenanceItems.filter((item) => item.status === status);
      empty?.insertAdjacentHTML("beforebegin", `
        <section class="maintenance-block ${meta.className}" data-maintenance-status="${status}">
          <h2><i data-lucide="${meta.icon}"></i>${meta.label} <span>${items.length}</span></h2>
          ${items.map(renderMaintenanceItem).join("")}
        </section>
      `);
    });
    saveMaintenanceState();
    applyMaintenanceFilter("all");
    window.lucide?.createIcons();
  };

  const legacyApplyMaintenanceFilter = (filter = "all") => {
    const screen = phone.querySelector('[data-screen="maintenance"]');
    if (!screen) return;
    let visibleCount = 0;
    screen.querySelectorAll(".maintenance-block").forEach((block) => {
      const visible = filter === "all" || block.dataset.maintenanceStatus === filter;
      block.hidden = !visible;
      if (visible && block.querySelector(".maintenance-item")) visibleCount += 1;
    });
    const empty = screen.querySelector(".maintenance-empty");
    if (empty) empty.hidden = visibleCount > 0;
  };

  const legacySetupMaintenanceFilter = () => {
    phone.querySelector('[data-screen="maintenance"] .filter-tabs')?.remove();
  };

  const maintenancePartOptions = () => [
    ["chain", "チェーン"],
    ["lube", "注油"],
    ["brake", "ブレーキ"],
    ["tire", "タイヤ"],
    ["cable", "ワイヤー"],
    ["sprocket", "スプロケット"],
    ["other", "その他"],
  ];
  const maintenanceWorkTypes = ["清掃", "注油", "調整", "交換", "点検", "その他"];
  const maintenanceGoodStatuses = [];

  const maintenanceStatusLabel = (status) => ({
    needs_service: "要整備",
    pending_check: "確認",
    snoozed: "延期中",
    checked_ok: "OK",
    completed: "完了",
  }[status] || statusLabel(status));

  const maintenanceSummaryBuckets = () => ({
    needs_service: maintenanceItems.filter((item) => item.status === "needs_service").length,
    pending_check: maintenanceItems.filter((item) => item.status === "pending_check").length,
    snoozed: maintenanceItems.filter((item) => item.status === "snoozed").length,
  });

  const maintenanceStatusMatchesFilter = (item, filter) => {
    if (!filter || filter === "all") return MAINTENANCE_STATUS_ORDER.includes(item.status);
    return item.status === filter;
  };

  const createInitialMaintenanceCollapsedBlocks = () => {
    const collapsed = createDefaultMaintenanceCollapsedBlocks();
    const hasNeedsService = maintenanceItems.some((item) => (
      item.status === "needs_service"
      && maintenanceStatusMatchesFilter(item, maintenanceStatusFilter)
      && (maintenanceBikeFilter === "all" || item.bikeId === maintenanceBikeFilter)
    ));
    if (hasNeedsService) collapsed.delete("needs_service");
    return collapsed;
  };

  const scrollToMaintenanceStatus = (filter) => {
    const screen = phone.querySelector('[data-screen="maintenance"]');
    if (!screen) return;
    const statuses = filter === "good" ? maintenanceGoodStatuses : [filter];
    const target = [...screen.querySelectorAll(".maintenance-block")]
      .find((block) => statuses.includes(block.dataset.maintenanceStatus)) || screen.querySelector(".maintenance-empty");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const jumpToMaintenanceStatus = (filter) => {
    applyMaintenanceFilter(filter, maintenanceBikeFilter);
    const screen = phone.querySelector('[data-screen="maintenance"]');
    if (screen) screen.scrollTop = 0;
  };

  const maintenancePartLabelSafe = (part) => {
    const match = maintenancePartOptions().find(([key]) => key === part);
    return match?.[1] || maintenancePartLabel(part);
  };

  const maintenanceLastDate = (item) => item.completedAt || item.checkedAt || item.lastDate || "";

  const maintenanceSinceDistance = (item) => {
    const fromDue = Number(item.dueKm || 0) - Number(item.intervalKm || maintenanceCycles[item.part] || 0);
    const fallback = Math.max(0, Number(item.currentKm || 0) - fromDue);
    return Math.max(0, Number(item.sinceKm ?? item.usageKm ?? fallback));
  };

  const maintenanceRemainingText = (item) => {
    if (item.status === "snoozed") {
      if (item.snoozedUntilKm) return `${formatDistance(Math.max(0, item.snoozedUntilKm - item.currentKm), unitSettings, 0)}後に再表示`;
      if (item.snoozedUntil) return `${formatDisplayDate(item.snoozedUntil, unitSettings.dateFormat)}まで延期`;
      return "延期中";
    }
    const base = item.nextCheckKm || item.dueKm;
    if (!base) return "距離目安なし";
    const delta = Number(base) - Number(item.currentKm || 0);
    if (delta < 0) return `${formatDistance(Math.abs(delta), unitSettings, 0)}超過`;
    return `残り${formatDistance(delta, unitSettings, 0)}`;
  };

  const maintenanceReasonText = (item) => {
    if (item.note) return item.note;
    if (item.status === "needs_service") return "整備が必要な状態として保存されています。記録を残すと次の目安に進みます。";
    if (item.status === "pending_check") return "";
    if (item.status === "snoozed") return "指定したタイミングまで確認項目を控えめに表示しています。";
    if (item.status === "checked_ok") return "状態確認OKです。次の確認距離まで通知を控えます。";
    return "整備記録として保存されています。";
  };

  const syncMaintenanceItemToComponent = (item) => {
    const component = bikeComponents.find((part) => part.id === item.id || (part.bikeId === item.bikeId && part.type === item.part));
    if (!component) return;
    component.status = item.status;
    component.currentKm = item.currentKm;
    component.checkedAt = item.checkedAt || component.checkedAt;
    component.completedAt = item.completedAt || component.completedAt;
    component.nextCheckKm = item.nextCheckKm || component.nextCheckKm;
    component.snoozedUntil = item.snoozedUntil || null;
    component.snoozedUntilKm = item.snoozedUntilKm || null;
    component.memo = item.note || component.memo;
    if (item.completedAt && item.lastWorkType === "交換") {
      component.installedDistanceKm = item.currentKm;
      component.usageKm = 0;
    }
    saveComponents();
  };

  const persistMaintenanceSideEffects = () => {
    saveMaintenanceState();
    saveStoredList(COSTS_STORAGE_KEY, costsData);
    saveComponents();
    renderHomeDashboard();
    renderDetailOverview(currentBikeId);
    renderDetailHistory(currentBikeId);
    renderNotifications();
  };

  const openMaintenanceRecordSheet = (itemId = "", bikeId = "") => {
    const item = findMaintenanceItem(itemId);
    const selectedBike = item?.bikeId || (bikeId && bikes[bikeId] ? bikeId : (maintenanceBikeFilter !== "all" && bikes[maintenanceBikeFilter] ? maintenanceBikeFilter : preferredBikeId));
    const selectedPart = item?.part || "chain";
    const distance = item?.currentKm ?? parseNumber(bikes[selectedBike]?.distance);
    openDynamicSheet("maintenance-record", "整備記録", `
      <div class="form-grid maintenance-form-sheet" data-item-id="${escapeHtml(item?.id || "")}">
        <label class="form-field"><span>対象バイク</span><select class="js-bike-select" name="bike">${orderedBikeEntries().map(([key, bike]) => `<option value="${escapeHtml(key)}" ${key === selectedBike ? "selected" : ""}>${escapeHtml(bike.name)}</option>`).join("")}</select></label>
        <label class="form-field"><span>パーツ</span><select name="part">${maintenancePartOptions().map(([value, label]) => `<option value="${value}" ${value === selectedPart ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        <label class="form-field"><span>種類</span><select name="type">${maintenanceWorkTypes.map((type) => `<option ${type === (item?.status === "needs_service" ? "交換" : "点検") ? "selected" : ""}>${type}</option>`).join("")}</select></label>
        <label class="form-field"><span>日付</span><input name="date" type="date" value="${todayISO()}"></label>
        <label class="form-field"><span>距離 km</span><input name="distance" type="number" min="0" step="0.1" inputmode="decimal" value="${Number(distance || 0).toFixed(0)}"></label>
        <label class="form-field"><span>費用</span><input name="cost" inputmode="numeric" placeholder="未入力なら0"></label>
        <label class="form-field full"><span>メモ</span><textarea name="memo" placeholder="作業内容、気になった音、次に見るところ">${escapeHtml(item?.note || "")}</textarea></label>
        <div class="sheet-actions full"><button class="primary-action js-save-maintenance" type="button">保存する</button><button class="danger-action js-close-sheet" type="button">キャンセル</button></div>
      </div>
    `, "maintenance-form-sheet");
  };

  const maintenanceRecordHtml = () => "";

  const addMaintenanceRecord = () => {
    const form = phone.querySelector(".maintenance-form-sheet");
    if (!form) return;
    const data = Object.fromEntries([...form.querySelectorAll("input, select, textarea")].map((field) => [field.name, field.value.trim()]));
    if (!data.bike || !data.part || !data.type || !data.date) {
      showToast("必要な項目を入力してください");
      return;
    }
    const bike = bikes[data.bike];
    const partLabel = maintenancePartLabelSafe(data.part);
    const distance = parseNumber(data.distance || bike?.distance);
    const costAmount = parseNumber(data.cost);
    const cost = costRecord(costAmount, "JPY", data.date);
    const intervalKm = maintenanceCycles[data.part] || 500;
    const existing = findMaintenanceItem(form.dataset.itemId);
    const title = `${partLabel} ${data.type}`;
    maintenanceHistory.unshift({
      id: `hist-${existing?.id || data.part}-${Date.now()}`,
      bikeId: data.bike,
      bikeName: bike?.name || "BIKE",
      part: data.part,
      title,
      date: data.date,
      distanceKm: distance,
      note: data.memo || "",
      workType: data.type,
      cost,
    });
    if (costAmount > 0) {
      costsData = [{
        id: `cost-maintenance-${Date.now()}`,
        bikeId: data.bike,
        category: "labor",
        categoryLabel: "工賃",
        relatedPart: partLabel,
        part: partLabel,
        title,
        date: data.date,
        baseAmountJPY: cost.baseAmountJPY,
        originalAmount: costAmount,
        originalCurrency: "JPY",
        memo: data.memo || "",
        source: "maintenance",
      }, ...collectCostData()];
    }
    const item = existing || {
      id: `maint-${data.bike}-${data.part}-${Date.now()}`,
      triggerType: "distance",
      nextCheckDate: null,
      lastNotifiedAt: null,
    };
    Object.assign(item, {
      bikeId: data.bike,
      part: data.part,
      title,
      currentKm: distance,
      dueKm: distance + intervalKm,
      intervalKm,
      nextCheckKm: distance + intervalKm,
      status: "completed",
      completedAt: data.date,
      checkedAt: data.date,
      snoozedUntil: null,
      snoozedUntilKm: null,
      note: data.memo || `${data.type}を記録済み`,
      lastWorkType: data.type,
      lastNotifiedAt: null,
    });
    if (!existing) maintenanceItems.unshift(item);
    syncMaintenanceItemToComponent(item);
    closeAllSheets();
    renderMaintenance();
    persistMaintenanceSideEffects();
    showToast("整備を記録しました");
  };

  const updateMaintenanceItemStatus = (itemId, status, updates = {}) => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    Object.assign(item, updates, { status });
    syncMaintenanceItemToComponent(item);
    renderMaintenance();
    persistMaintenanceSideEffects();
  };

  const markMaintenanceCheckedOk = (itemId, note = "") => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    const nextKm = item.currentKm + Math.max(100, Math.round((item.intervalKm || maintenanceCycles[item.part] || 500) * 0.25));
    const bike = bikes[item.bikeId];
    maintenanceHistory.unshift({
      id: `hist-check-${item.id}-${Date.now()}`,
      bikeId: item.bikeId,
      bikeName: bike?.name || "BIKE",
      part: item.part,
      title: `${maintenancePartLabelSafe(item.part)} 確認OK`,
      date: todayISO(),
      distanceKm: item.currentKm,
      note: note || "状態確認OK",
      workType: "点検",
      cost: costRecord(0, "JPY", todayISO()),
    });
    updateMaintenanceItemStatus(itemId, "checked_ok", {
      checkedAt: todayISO(),
      nextCheckKm: nextKm,
      nextCheckDate: null,
      snoozedUntil: null,
      snoozedUntilKm: null,
      note: note || "問題なし。次の確認タイミングまで見守ります。",
      lastNotifiedAt: null,
    });
    closeAllSheets();
    showToast("確認OKとして記録しました");
  };

  const markMaintenanceNeedsService = (itemId, note = "") => {
    updateMaintenanceItemStatus(itemId, "needs_service", { note: note || "整備が必要な状態です", snoozedUntil: null, snoozedUntilKm: null, lastNotifiedAt: null });
    closeAllSheets();
    showToast("要整備にしました");
  };

  const openSnoozeSheet = (itemId) => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    openDynamicSheet("maintenance-snooze", "延期", `
      <div class="simple-copy"><p>${escapeHtml(item.title)} は、指定したタイミングまで確認項目から少し下げておきます。</p></div>
      <div class="sheet-actions action-stack" data-item-id="${escapeHtml(item.id)}">
        <button class="settings-row js-maintenance-snooze-option" data-km="100" type="button"><i data-lucide="route"></i><div><h3>100km後</h3><p>${formatDistance(100, unitSettings, 0)} 走ったら再表示</p></div></button>
        <button class="settings-row js-maintenance-snooze-option" data-km="300" type="button"><i data-lucide="route"></i><div><h3>300km後</h3><p>${formatDistance(300, unitSettings, 0)} 走ったら再表示</p></div></button>
        <button class="settings-row js-maintenance-snooze-option" data-days="7" type="button"><i data-lucide="calendar-range"></i><div><h3>1週間後</h3><p>${formatDisplayDate(todayISO(7), unitSettings.dateFormat)} に再表示</p></div></button>
        <button class="settings-row js-maintenance-snooze-option" data-days="30" type="button"><i data-lucide="calendar-days"></i><div><h3>1か月後</h3><p>${formatDisplayDate(todayISO(30), unitSettings.dateFormat)} に再表示</p></div></button>
        <button class="settings-row js-maintenance-snooze-custom" type="button"><i data-lucide="sliders-horizontal"></i><div><h3>カスタム</h3><p>距離か日付を指定</p></div></button>
      </div>
    `, "action-menu-sheet");
  };

  const openCustomSnoozeSheet = (itemId) => {
    const item = findMaintenanceItem(itemId);
    if (!item) return;
    openDynamicSheet("maintenance-snooze-custom", "延期をカスタム", `
      <div class="form-grid maintenance-custom-snooze" data-item-id="${escapeHtml(item.id)}">
        <label class="form-field"><span>距離 km</span><input name="km" type="number" min="0" step="1" inputmode="numeric" placeholder="例: 180"></label>
        <label class="form-field"><span>日付</span><input name="date" type="date"></label>
        <p class="form-field full optional-input-note">どちらか一方で大丈夫です。距離を入れると、その距離を走ったあとに戻します。</p>
        <div class="sheet-actions full"><button class="primary-action js-maintenance-snooze-custom-save" type="button">延期する</button><button class="danger-action js-close-sheet" type="button">キャンセル</button></div>
      </div>
    `, "simple-info-sheet");
  };

  const snoozeMaintenanceItem = (button) => {
    const item = findMaintenanceItem(button.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;
    const km = Number(button.dataset.km || 0);
    updateMaintenanceItemStatus(item.id, "snoozed", {
      snoozedUntil: button.dataset.days ? todayISO(Number(button.dataset.days)) : null,
      snoozedUntilKm: km ? item.currentKm + km : null,
      note: button.querySelector("h3")?.textContent || "延期中",
    });
    closeAllSheets();
    showToast("延期しました");
  };

  const saveCustomSnooze = () => {
    const sheet = phone.querySelector(".maintenance-custom-snooze");
    const item = findMaintenanceItem(sheet?.dataset.itemId);
    if (!sheet || !item) return;
    const km = parseNumber(sheet.querySelector('[name="km"]')?.value);
    const date = sheet.querySelector('[name="date"]')?.value;
    if (!km && !date) {
      showToast("距離か日付を入力してください");
      return;
    }
    updateMaintenanceItemStatus(item.id, "snoozed", {
      snoozedUntil: date || null,
      snoozedUntilKm: km ? item.currentKm + km : null,
      note: km ? `${formatDistance(km, unitSettings, 0)}後に確認` : `${formatDisplayDate(date, unitSettings.dateFormat)}に確認`,
    });
    closeAllSheets();
    showToast("延期しました");
  };

  const unsnoozeMaintenanceItem = (itemId) => {
    updateMaintenanceItemStatus(itemId, "pending_check", {
      snoozedUntil: null,
      snoozedUntilKm: null,
      note: "延期を解除しました。都合のよいタイミングで確認できます。",
      lastNotifiedAt: null,
    });
    showToast("延期を解除しました");
  };

  const completeMaintenanceItem = (itemId) => openMaintenanceRecordSheet(itemId);

  const maintenanceActionsHtml = (item) => `<div class="maintenance-actions"><button class="mini-action primary js-maintenance-ok-direct" data-item-id="${escapeHtml(item.id)}" type="button">問題なし</button><button class="mini-action js-maintenance-record-item" data-item-id="${escapeHtml(item.id)}" type="button">整備する</button><button class="mini-action js-maintenance-snooze" data-item-id="${escapeHtml(item.id)}" type="button">後で見る</button></div>`;

  const renderMaintenanceItem = (item) => {
    const bike = bikes[item.bikeId];
    const lastDate = maintenanceLastDate(item);
    const interval = item.intervalKm || maintenanceCycles[item.part] || 0;
    const reason = maintenanceReasonText(item);
    return `
      <article class="maintenance-item maintenance-card" data-item-id="${escapeHtml(item.id)}" data-status="${escapeHtml(item.status)}" data-bike-id="${escapeHtml(item.bikeId)}">
        <div class="maintenance-card-top">
          <div class="maintenance-card-title">
            <span>${escapeHtml(maintenancePartLabelSafe(item.part))}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(bike?.name || "BIKE")}</p>
          </div>
        </div>
        ${maintenanceActionsHtml(item)}
        <div class="maintenance-metrics">
          <article><span>最終確認</span><strong>${lastDate ? formatDisplayDate(lastDate, unitSettings.dateFormat) : "未記録"}</strong></article>
          <article><span>確認後の走行</span><strong>${formatDistance(maintenanceSinceDistance(item), unitSettings, 0)}</strong></article>
          <article><span>確認目安</span><strong>${interval ? formatDistance(interval, unitSettings, 0) : "なし"}</strong></article>
          <article><span>次の目安まで</span><strong>${maintenanceRemainingText(item)}</strong></article>
        </div>
        ${reason ? `<p class="maintenance-reason">${escapeHtml(reason)}</p>` : ""}
      </article>
    `;
  };

  const maintenanceClearCardHtml = () => `
    <article class="maintenance-clear-card">
      <div class="maintenance-clear-icon"><i data-lucide="check"></i></div>
      <div>
        <h3>要整備なし</h3>
        <p>緊急性の高い整備項目はありません。</p>
      </div>
    </article>
  `;

  const renderMaintenanceSummary = (screen) => {
    const summary = maintenanceSummaryBuckets();
    let panel = screen.querySelector(".maintenance-summary-card");
    if (!panel) {
      screen.querySelector(".maintenance-empty")?.insertAdjacentHTML("beforebegin", `<section class="maintenance-summary-card"></section>`);
      panel = screen.querySelector(".maintenance-summary-card");
    }
    panel.innerHTML = [
      ["needs_service", "要整備", summary.needs_service, "circle-alert"],
      ["pending_check", "確認", summary.pending_check, "eye"],
      ["snoozed", "延期中", summary.snoozed, "calendar-clock"],
    ].map(([key, label, count, icon]) => `<article class="${key} ${key === maintenanceStatusFilter ? "active" : ""} ${count ? "" : "quiet"}" data-maintenance-jump="${key}" role="button" tabindex="0" aria-label="${label} ${count}件で絞り込み"><i data-lucide="${icon}"></i><span>${label}</span><strong>${count}</strong></article>`).join("");
  };

  const ensureMaintenanceBikeFilter = (screen) => {
    let bar = screen.querySelector(".maintenance-bike-tabs");
    if (!bar) {
      screen.querySelector(".maintenance-empty")?.insertAdjacentHTML("beforebegin", `<div class="maintenance-bike-tabs"></div>`);
      bar = screen.querySelector(".maintenance-bike-tabs");
    }
    if (!bikes[maintenanceBikeFilter]) maintenanceBikeFilter = "all";
    bar.innerHTML = renderBikeFilterTabs({
      activeKey: maintenanceBikeFilter,
      allAttribute: "data-maintenance-bike",
      bikeAttribute: "data-maintenance-bike",
    });
    scheduleBikeFilterLayout();
  };

  const renderMaintenance = () => {
    normalizeMaintenanceStatuses();
    const screen = phone.querySelector('[data-screen="maintenance"]');
    if (!screen) return;
    screen.querySelector(".filter-tabs")?.remove();
    screen.querySelector(".maintenance-summary-card")?.remove();
    ensureMaintenanceBikeFilter(screen);
    screen.querySelectorAll(".maintenance-block").forEach((block) => block.remove());
    screen.querySelector(".maintenance-focus-card")?.remove();
    if (maintenanceStatusFilter !== "all" && !MAINTENANCE_STATUS_ORDER.includes(maintenanceStatusFilter)) {
      maintenanceStatusFilter = "all";
    }
    const empty = screen.querySelector(".maintenance-empty");
    const visibleItems = maintenanceItems.filter((item) => maintenanceStatusMatchesFilter(item, maintenanceStatusFilter) && (maintenanceBikeFilter === "all" || item.bikeId === maintenanceBikeFilter));
    MAINTENANCE_STATUS_ORDER.forEach((status) => {
      const meta = MAINTENANCE_STATUS_META[status];
      const items = visibleItems.filter((item) => item.status === status);
      if (!items.length && maintenanceStatusFilter !== status && status !== "needs_service") return;
      const isCollapsed = collapsedMaintenanceBlocks.has(status);
      const blockId = `maintenance-block-items-${status}`;
      empty?.insertAdjacentHTML("beforebegin", `
        <section class="maintenance-block ${meta.className} ${!items.length && status === "needs_service" ? "is-clear" : ""} ${isCollapsed ? "is-collapsed" : ""}" data-maintenance-status="${status}">
          <h2>
            <button class="maintenance-block-toggle" type="button" data-maintenance-collapse="${status}" aria-expanded="${isCollapsed ? "false" : "true"}" aria-controls="${blockId}">
              <i data-lucide="${meta.icon}"></i>
              <span class="maintenance-block-title">${status === "pending_check" ? "確認する" : maintenanceStatusLabel(status)}</span>
              <span class="maintenance-block-count">${items.length}件</span>
              <i class="maintenance-block-chevron" data-lucide="chevron-up"></i>
            </button>
          </h2>
          <div class="maintenance-block-items" id="${blockId}">
            ${isCollapsed ? "" : (items.length ? items.map(renderMaintenanceItem).join("") : (status === "needs_service" ? maintenanceClearCardHtml() : ""))}
          </div>
        </section>
      `);
    });
    if (empty) empty.hidden = visibleItems.length > 0 || Boolean(screen.querySelector(".maintenance-clear-card"));
    saveMaintenanceState();
    window.lucide?.createIcons();
  };

  const applyMaintenanceFilter = (filter = maintenanceStatusFilter, bike = maintenanceBikeFilter) => {
    maintenanceStatusFilter = filter || "all";
    maintenanceBikeFilter = bike || "all";
    renderMaintenance();
  };

  const setupMaintenanceFilter = () => {
    const screen = phone.querySelector('[data-screen="maintenance"]');
    screen?.addEventListener("click", (event) => {
      const jump = event.target.closest("[data-maintenance-jump]");
      if (jump) return jumpToMaintenanceStatus(jump.dataset.maintenanceJump);
      const tab = event.target.closest("[data-maintenance-filter]");
      if (tab) return applyMaintenanceFilter(tab.dataset.maintenanceFilter, maintenanceBikeFilter);
      const bike = event.target.closest("[data-maintenance-bike]");
      if (bike) return applyMaintenanceFilter(maintenanceStatusFilter, bike.dataset.maintenanceBike);
      const collapse = event.target.closest("[data-maintenance-collapse]");
      if (collapse) {
        const status = collapse.dataset.maintenanceCollapse;
        if (collapsedMaintenanceBlocks.has(status)) collapsedMaintenanceBlocks.delete(status);
        else collapsedMaintenanceBlocks.add(status);
        saveMaintenanceCollapsedState();
        return renderMaintenance();
      }
    });
    screen?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const jump = event.target.closest("[data-maintenance-jump]");
      const collapse = event.target.closest("[data-maintenance-collapse]");
      if (!jump && !collapse) return;
      event.preventDefault();
      if (collapse) return collapse.click();
      jumpToMaintenanceStatus(jump.dataset.maintenanceJump);
    });
  };

  const settingsThemeRows = () => [
    ["calm-white", "sun", "ライト", "白基調の表示"],
    ["garage-dark", "moon", "ダーク", "黒基調の表示"],
    ["system", "smartphone", "端末設定に合わせる", "OSの表示設定に連動"],
  ];
  const settingsThemeHtml = () => `
    <div class="settings-list settings-preview-list settings-fullscreen-sheet" data-choice="theme" data-value="${themeMode}">
      ${settingsThemeRows().map(([value, icon, label, copy]) => `
        <button class="settings-row js-theme-option" data-value="${value}" type="button">
          <i data-lucide="${icon}"></i>
          <div><h3>${label}</h3><p>${copy}</p></div>
          <span class="settings-radio ${normalizeThemeMode(themeMode) === value ? "active" : ""}"></span>
        </button>
      `).join("")}
    </div>
  `;
  const renderSettingsThemeScreen = () => {
    const container = phone.querySelector("[data-settings-theme]");
    if (!container) return;
    container.innerHTML = settingsThemeHtml();
    window.lucide?.createIcons();
  };

  const choiceSheet = (name, title, fieldName, options, message) => {
    if (fieldName === "theme") {
      return setActiveScreen("settings-theme");
    }
    return openDynamicSheet(name, title, `
    <div class="form-grid">
      <div class="filter-chip-group single-choice" data-choice="${fieldName}" data-value="${fieldName === "theme" ? themeMode : ""}">
        ${options.map((option) => {
          const value = typeof option === "object" ? option.value : option;
          const label = typeof option === "object" ? option.label : option;
          return `<button class="filter-chip ${value === themeMode ? "active" : ""}" data-value="${value}" type="button">${label}<i data-lucide="check"></i></button>`;
        }).join("")}
      </div>
      <button class="primary-action full js-choice-save" data-message="${message}" type="button">保存する</button>
    </div>
  `, "simple-info-sheet");
  };

  const unitCurrencySymbol = () => CURRENCY_SYMBOLS[unitSettings.currency] || unitSettings.currency;
  const unitRideValue = () => unitSettings.distance === "mile" || unitSettings.speed === "mph" ? "mi / mph" : "km / km/h";
  const unitWeightValue = () => unitSettings.weight === "lb" ? "lb" : "kg";
  const unitDateValue = () => formatDisplayDate("2025-05-18", unitSettings.dateFormat);
  const unitApplyHistory = () => unitSettings.applyHistory !== false;
  const unitPanelValue = (panel) => ({
    ride: unitRideValue(),
    weight: unitWeightValue(),
    money: unitCurrencySymbol(),
    date: unitDateValue(),
  }[panel] || "");
  const unitPanelTitle = (panel) => ({
    ride: "距離・速度",
    weight: "重量",
    money: "通貨",
    date: "日付",
  }[panel] || "単位");
  const unitPanelOptions = (panel) => ({
    ride: [
      { value: "metric", label: "km / km/h", desc: "日本で使いやすい標準表示", patch: { distance: "km", speed: "km/h" } },
      { value: "imperial", label: "mile / mph", desc: "海外式の距離・速度表示", patch: { distance: "mile", speed: "mph" } },
    ],
    weight: [
      { value: "kg", label: "kg", desc: "バイク・パーツ重量の標準表示", patch: { weight: "kg" } },
      { value: "lb", label: "lb", desc: "ポンド表示", patch: { weight: "lb" } },
    ],
    money: [
      { value: "JPY", label: "¥", desc: "日本円で表示", patch: { currency: "JPY" } },
      { value: "USD", label: "$", desc: "米ドルで表示", patch: { currency: "USD" } },
    ],
    date: [
      { value: "YYYY/MM/DD", label: "2025/05/18", desc: "数字だけで揃える表示", patch: { dateFormat: "YYYY/MM/DD" } },
      { value: "M月D日", label: "5月18日", desc: "短い日本語で表示", patch: { dateFormat: "M月D日" } },
      { value: "YYYY-MM-DD", label: "2025-05-18", desc: "システム寄りの表示", patch: { dateFormat: "YYYY-MM-DD" } },
    ],
  }[panel] || []);
  const unitActiveOptionValue = (panel) => ({
    ride: unitSettings.distance === "mile" || unitSettings.speed === "mph" ? "imperial" : "metric",
    weight: unitSettings.weight,
    money: unitSettings.currency,
    date: unitSettings.dateFormat,
  }[panel] || "");
  const unitCompactRow = (panel, icon, label, copy) => `
    <button class="settings-row unit-compact-row js-unit-open" type="button" data-unit-panel="${panel}">
      <i data-lucide="${icon}"></i>
      <div><h3>${label}</h3><p>${copy}</p></div>
      <span class="settings-row-action unit-row-value"><b data-unit-value="${panel}">${unitPanelValue(panel)}</b><i data-lucide="chevron-right"></i></span>
    </button>
  `;
  const settingsUnitsHtml = () => `
    <div class="unit-settings-sheet settings-fullscreen-sheet">
      <section class="unit-settings-section">
        <h2 class="settings-preview-title">変更する項目</h2>
        <div class="settings-list settings-preview-list unit-settings-list">
          ${unitCompactRow("ride", "ruler", "距離・速度", "ホーム / ライド / 整備距離")}
          ${unitCompactRow("weight", "weight", "重量", "バイク・パーツ重量")}
          ${unitCompactRow("money", "receipt-japanese-yen", "通貨", "維持費・パーツ費用")}
          ${unitCompactRow("date", "calendar-days", "日付", "ライド履歴・費用記録")}
        </div>
      </section>
      <button class="settings-row unit-history-toggle js-units-history-toggle" type="button" aria-pressed="${unitApplyHistory() ? "true" : "false"}">
        <i data-lucide="history"></i>
        <div><h3>過去の記録にも反映</h3><p>履歴・整備・維持費の表示を同じ単位で更新</p></div>
        <span class="toggle-switch ${unitApplyHistory() ? "active" : ""}" aria-hidden="true"></span>
      </button>
      <p class="unit-inline-note">数値は保存済みの基準値から表示換算します。選択を変えるとすぐ反映されます。</p>
    </div>
  `;
  const renderSettingsUnitsScreen = () => {
    const container = phone.querySelector("[data-settings-units]");
    if (!container) return;
    container.innerHTML = settingsUnitsHtml();
    window.lucide?.createIcons();
  };
  const openUnitSettingsSheet = () => setActiveScreen("settings-units");

  const openUnitPickerSheet = (panel) => {
    const options = unitPanelOptions(panel);
    const activeValue = unitActiveOptionValue(panel);
    openDynamicSheet("unit-picker", unitPanelTitle(panel), `
      <div class="unit-sheet-list" data-unit-panel="${panel}">
        ${options.map((option) => `
          <button class="unit-sheet-option ${option.value === activeValue ? "active" : ""}" type="button" data-unit-option="${option.value}">
            <span><strong>${escapeHtml(option.label)}</strong><span>${escapeHtml(option.desc)}</span></span>
            <span class="settings-radio ${option.value === activeValue ? "active" : ""}" aria-hidden="true"></span>
          </button>
        `).join("")}
      </div>
    `, "settings-modal settings-preview-bottom-sheet unit-picker-bottom-sheet");
  };

  const persistUnitSettings = (nextSettings = unitSettings) => {
    unitSettings = { ...DEFAULT_UNIT_SETTINGS, ...unitSettings, ...nextSettings };
    saveUnitSettings(unitSettings);
    updateUnitSummary();
    renderRideEntry();
    if (unitSettings.applyHistory) {
      refreshBikeCards();
      setDetailBike(currentBikeId);
      setCostView(phone.querySelector(".cost-bike-tabs .active")?.dataset.costFilter || "all");
      applyUnitDisplays();
    }
    renderSettingsUnitsScreen();
    closeAllSheets();
    showToast("単位設定を更新しました");
  };

  const applyUnitOption = (panel, value) => {
    const option = unitPanelOptions(panel).find((item) => item.value === value);
    if (!option) return;
    persistUnitSettings(option.patch);
  };

  const backupStats = () => ({
    bikes: orderedBikeEntries().length,
    rides: collectRideData().length,
    maintenanceHistory: maintenanceHistory.length,
    costs: collectCostData().length,
    albumPhotos: albumPhotos.length,
    automaticBackups: loadStoredList(AUTO_BACKUPS_KEY, []).length,
  });

  const renderBackupSheet = () => {
    const sheet = phone.querySelector(".backup-sheet");
    if (!sheet) return;
    const stats = backupStats();
    const lastBackup = localStorage.getItem(LAST_BACKUP_KEY);
    const lastText = lastBackup ? new Date(lastBackup).toLocaleString("ja-JP") : "未実行";
    sheet.querySelector("[data-backup-last]").textContent = lastText;
    sheet.querySelector("[data-backup-stats]").innerHTML = `
      <p>登録バイク：${stats.bikes}件</p>
      <p>ライド履歴：${stats.rides}件</p>
      <p>整備履歴：${stats.maintenanceHistory}件</p>
      <p>維持費：${stats.costs}件</p>
      <p>アルバム：${stats.albumPhotos}枚</p>
      <p>端末内の自動バックアップ：${stats.automaticBackups}/${MAX_AUTO_BACKUPS}世代</p>
    `;
    const backups = loadStoredList(AUTO_BACKUPS_KEY, []).slice().reverse();
    const backupList = sheet.querySelector("[data-auto-backup-list]");
    if (backupList) backupList.innerHTML = backups.length ? `
      <h3 class="settings-preview-title">端末内バックアップ</h3>
      <div class="settings-list settings-preview-list">
        ${backups.map((backup) => {
          const createdAt = new Date(backup.exportedAt);
          const reason = backup.reason === "before-reset" ? "初期化前" : backup.reason === "before-restore" ? "復元前" : "日次保存";
          return `<button class="settings-row js-restore-auto-backup" data-backup-at="${escapeHtml(backup.exportedAt)}" type="button"><i data-lucide="history"></i><div><h3>${createdAt.toLocaleString("ja-JP")}</h3><p>${reason}</p></div><i data-lucide="chevron-right"></i></button>`;
        }).join("")}
      </div>
    ` : "";
    window.lucide?.createIcons();
  };

  const restoreAutomaticBackup = (exportedAt) => {
    const backup = loadStoredList(AUTO_BACKUPS_KEY, []).find((item) => item?.exportedAt === exportedAt);
    if (!backup?.data) return showToast("バックアップを読み込めません");
    if (!confirm(`${new Date(exportedAt).toLocaleString("ja-JP")} の状態へ戻します。よろしいですか？`)) return;
    if (!saveAutomaticBackup("before-restore")) return showToast("現在のデータを保全できなかったため、復元を中止しました");
    applyImportedData(backup.data);
    closeAllSheets();
    showToast("端末内バックアップを復元しました");
  };

  const openBackupSheet = () => {
    openDynamicSheet("backup", "データバックアップ", `
      <div class="backup-sheet">
        <div class="simple-copy">
          <p>登録バイク、整備履歴、ライド履歴、維持費、アルバム、設定をバックアップできます。端末内には1日1回、最大7世代を自動保存します。</p>
          <p>最終バックアップ：<strong data-backup-last>未実行</strong></p>
          <div data-backup-stats></div>
        </div>
        <div data-auto-backup-list></div>
        <div class="sheet-actions action-stack">
          <button class="primary-action js-export-backup" type="button">バックアップを書き出す</button>
          <button class="primary-action caution-action js-import-backup" type="button">バックアップを読み込む</button>
          <button class="danger-action js-reset-data" type="button">データを初期化する</button>
        </div>
        <input class="js-backup-file" type="file" accept="application/json,.json" hidden>
      </div>
    `, "settings-modal simple-info-sheet");
    renderBackupSheet();
  };

  const openSimpleInfoSheet = (type) => {
    const sheets = {
      version: ["バージョン情報", `<div class="simple-copy"><h3>Bike Garage 1.0.0</h3><p>自転車の状態、整備、維持費をガレージ感のあるUIで管理するプロトタイプです。</p></div>`],
      integration: ["Strava連携", `<div class="simple-copy"><h3>未連携</h3><p>Stravaとはまだ連携していません。</p></div>`],
      help: ["ヘルプ", `<div class="simple-copy"><p>ホームでバイク状態を確認</p><p>ライド履歴で走行記録を管理</p><p>整備で交換・点検を記録</p><p>維持費で費用を確認</p></div>`],
      rideInfo: ["ライドについて", `<div class="simple-copy"><p>距離・時間・天候・路面を記録して、バイクごとの走行状況を管理できます。</p><p>検索やフィルターで過去のライドを絞り込めます。記録は整備目安や走行距離の集計にも反映されます。</p></div>`],
      costInfo: ["維持費について", `<div class="simple-copy"><p>1kmあたりの維持費は、表示対象の年間維持費を、そのバイクの総走行距離で割って計算します。全体表示では、対象バイクの費用合計を総走行距離合計で割ります。</p><p>現在の集計にはパーツ代、工賃、消耗品、工具、アクセサリーなどの維持費を含めます。購入価格は含めません。</p><p>将来の設定で「購入価格を含める / 含めない」を切り替えられるよう、購入価格は維持費とは別の扱いにしています。</p><p>必要な機能：購入価格を維持費に含めるかどうかを切り替える設定。</p></div>`],
      maintenanceHelp: ["整備ステータス", `<div class="simple-copy maintenance-help-list"><p><strong class="maintenance-help-pill needs-service">要整備</strong><span>作業が必要そうな項目です。整備記録で次の目安に進みます。</span></p><p><strong class="maintenance-help-pill pending-check">確認</strong><span>まず状態を見る項目です。問題なければ確認OKで大丈夫です。</span></p><p><strong class="maintenance-help-pill snoozed">延期中</strong><span>指定した距離や日付まで、確認項目を控えめにします。</span></p></div>`],
    };
    const data = sheets[type];
    if (data) openDynamicSheet(type, data[0], data[1], "settings-modal simple-info-sheet");
  };

  const bikeManagementNote = (key) => bikes[key]?.status || ({
    "new-road": "確認推奨あり",
    "aero-rs": "ブレーキ 320km",
    "climb-sl": "タイヤ確認",
  }[key] || "状態確認");
  const bikeManagementMemo = (key) => (bikeInfoStore[key]?.memo || DEFAULT_BIKE_INFO[key]?.memo || ({
    "new-road": "チェーン確認。週末ライド後に早めに清掃。",
    "aero-rs": "ブレーキまわりを次回確認。",
    "climb-sl": "タイヤ摩耗と空気圧を確認。",
  }[key] || ""));
  const settingsBikeManagementHtml = () => `
    <div class="bike-management-shell settings-fullscreen-sheet">
      <div class="bike-management-intro">
        <h2>登録バイク</h2>
        <p>左のハンドルをドラッグして、ホームの表示順を変更できます。</p>
      </div>
      <div class="bike-management-list reorder-list" aria-label="登録バイクの並び順">
        ${orderedBikeEntries().map(([key, bike]) => {
          const name = displayBikeName(key, bike.name);
          const imageSrc = bike.image || EMPTY_BIKE_IMAGE;
          return `
            <article class="bike-management-row reorder-item" data-bike-id="${escapeHtml(key)}">
              <button class="bike-management-handle reorder-handle js-reorder-handle" type="button" aria-label="${escapeHtml(name)}を並び替え">
                <i data-lucide="grip-vertical"></i>
              </button>
              <button class="bike-management-open js-edit-listed-bike" data-bike-id="${escapeHtml(key)}" type="button" aria-label="${escapeHtml(name)}を編集">
                <span class="bike-management-photo" aria-hidden="true"><img src="${escapeHtml(imageSrc)}" alt=""></span>
                <span class="bike-management-name"><strong>${escapeHtml(name)}</strong>${key === preferredBikeId ? `<span class="main-pill"><i data-lucide="check"></i>メイン</span>` : ""}</span>
                <i class="bike-management-chevron" data-lucide="chevron-right" aria-hidden="true"></i>
              </button>
            </article>
          `;
        }).join("")}
        <span class="reorder-drop-end" aria-hidden="true"></span>
      </div>
    </div>
  `;

  const updateBikeEditPhotoPreview = (panel, imageSrc) => {
    if (!panel) return;
    const normalizedSrc = imageSrc || EMPTY_BIKE_IMAGE;
    const preview = panel.querySelector("[data-bike-edit-photo]");
    const imageInput = panel.querySelector('[name="image"]');
    if (preview) preview.src = normalizedSrc;
    if (imageInput) imageInput.value = normalizedSrc;
  };

  const constrainBikePhotoCrop = () => {
    if (!bikePhotoCrop) return;
    const scaledWidth = bikePhotoCrop.image.naturalWidth * bikePhotoCrop.scale;
    const scaledHeight = bikePhotoCrop.image.naturalHeight * bikePhotoCrop.scale;
    bikePhotoCrop.x = scaledWidth <= bikePhotoCrop.frameWidth
      ? (bikePhotoCrop.frameWidth - scaledWidth) / 2
      : Math.min(0, Math.max(bikePhotoCrop.frameWidth - scaledWidth, bikePhotoCrop.x));
    bikePhotoCrop.y = scaledHeight <= bikePhotoCrop.frameHeight
      ? (bikePhotoCrop.frameHeight - scaledHeight) / 2
      : Math.min(0, Math.max(bikePhotoCrop.frameHeight - scaledHeight, bikePhotoCrop.y));
  };

  const renderBikePhotoCrop = () => {
    if (!bikePhotoCrop) return;
    const cropImage = phone.querySelector(".js-bike-photo-crop-image");
    const zoomInput = phone.querySelector(".js-bike-photo-zoom");
    if (!cropImage) return;
    cropImage.style.width = `${bikePhotoCrop.image.naturalWidth}px`;
    cropImage.style.height = `${bikePhotoCrop.image.naturalHeight}px`;
    cropImage.style.transform = `translate3d(${bikePhotoCrop.x}px, ${bikePhotoCrop.y}px, 0) scale(${bikePhotoCrop.scale})`;
    if (zoomInput) zoomInput.value = String(bikePhotoCrop.zoom);
  };

  const setBikePhotoCropZoom = (value) => {
    if (!bikePhotoCrop) return;
    const zoom = Math.min(3, Math.max(1, parseNumber(value) || 1));
    const centerX = (bikePhotoCrop.frameWidth / 2 - bikePhotoCrop.x) / bikePhotoCrop.scale;
    const centerY = (bikePhotoCrop.frameHeight / 2 - bikePhotoCrop.y) / bikePhotoCrop.scale;
    bikePhotoCrop.zoom = zoom;
    bikePhotoCrop.scale = bikePhotoCrop.minScale * zoom;
    bikePhotoCrop.x = bikePhotoCrop.frameWidth / 2 - centerX * bikePhotoCrop.scale;
    bikePhotoCrop.y = bikePhotoCrop.frameHeight / 2 - centerY * bikePhotoCrop.scale;
    constrainBikePhotoCrop();
    renderBikePhotoCrop();
  };

  const initializeBikePhotoCrop = (bikeId, imageSrc, image) => {
    const frame = phone.querySelector(".js-bike-photo-crop-frame");
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const frameWidth = Math.max(1, rect.width);
    const frameHeight = Math.max(1, rect.height);
    const minScale = Math.max(frameWidth / image.naturalWidth, frameHeight / image.naturalHeight);
    bikePhotoCrop = {
      bikeId,
      imageSrc,
      image,
      frameWidth,
      frameHeight,
      minScale,
      scale: minScale,
      zoom: 1,
      x: (frameWidth - image.naturalWidth * minScale) / 2,
      y: (frameHeight - image.naturalHeight * minScale) / 2,
      drag: null,
    };
    constrainBikePhotoCrop();
    renderBikePhotoCrop();
  };

  const openBikePhotoCropper = (bikeId, imageSrc) => {
    const image = new Image();
    image.onload = () => {
      openDynamicSheet("bike-photo-crop", "写真を切り取り", `
        <section class="bike-photo-crop-sheet" data-bike-id="${escapeHtml(bikeId)}">
          <div class="bike-photo-crop-frame js-bike-photo-crop-frame" style="--bike-photo-aspect: ${BIKE_DETAIL_PHOTO_ASPECT}">
            <img class="js-bike-photo-crop-image" src="${escapeHtml(imageSrc)}" alt="">
          </div>
          <label class="bike-photo-zoom-field">
            <span>ズーム</span>
            <input class="js-bike-photo-zoom" type="range" min="1" max="3" step="0.01" value="1">
          </label>
          <div class="sheet-actions full">
            <button class="primary-action js-bike-photo-crop-save" type="button">反映する</button>
            <button class="danger-action js-bike-photo-crop-cancel" type="button">キャンセル</button>
          </div>
        </section>
      `, "settings-modal bike-photo-crop-bottom-sheet");
      requestAnimationFrame(() => initializeBikePhotoCrop(bikeId, imageSrc, image));
    };
    image.onerror = () => showToast("写真を読み込めませんでした");
    image.src = imageSrc;
  };

  const readBikePhotoFile = (input) => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("画像ファイルを選択してください");
      return;
    }
    const panel = input.closest("[data-bike-edit-panel]");
    const bikeId = panel?.dataset.bikeId || currentBikeId;
    const reader = new FileReader();
    reader.onload = () => openBikePhotoCropper(bikeId, String(reader.result || ""));
    reader.onerror = () => showToast("写真を読み込めませんでした");
    reader.readAsDataURL(file);
  };

  const startBikePhotoCropDrag = (event) => {
    if (!bikePhotoCrop) return;
    const frame = event.target.closest(".js-bike-photo-crop-frame");
    if (!frame) return;
    event.preventDefault();
    frame.setPointerCapture?.(event.pointerId);
    bikePhotoCrop.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initialX: bikePhotoCrop.x,
      initialY: bikePhotoCrop.y,
    };
  };

  const moveBikePhotoCrop = (event) => {
    if (!bikePhotoCrop?.drag || bikePhotoCrop.drag.pointerId !== event.pointerId) return;
    bikePhotoCrop.x = bikePhotoCrop.drag.initialX + event.clientX - bikePhotoCrop.drag.startX;
    bikePhotoCrop.y = bikePhotoCrop.drag.initialY + event.clientY - bikePhotoCrop.drag.startY;
    constrainBikePhotoCrop();
    renderBikePhotoCrop();
  };

  const finishBikePhotoCropDrag = (event) => {
    if (bikePhotoCrop?.drag?.pointerId === event.pointerId) bikePhotoCrop.drag = null;
  };

  const saveCroppedBikePhoto = () => {
    if (!bikePhotoCrop) return;
    const canvas = document.createElement("canvas");
    canvas.width = BIKE_DETAIL_PHOTO_WIDTH;
    canvas.height = BIKE_DETAIL_PHOTO_HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) return;
    const sourceX = Math.max(0, -bikePhotoCrop.x / bikePhotoCrop.scale);
    const sourceY = Math.max(0, -bikePhotoCrop.y / bikePhotoCrop.scale);
    const sourceWidth = Math.min(bikePhotoCrop.image.naturalWidth - sourceX, bikePhotoCrop.frameWidth / bikePhotoCrop.scale);
    const sourceHeight = Math.min(bikePhotoCrop.image.naturalHeight - sourceY, bikePhotoCrop.frameHeight / bikePhotoCrop.scale);
    try {
      context.drawImage(bikePhotoCrop.image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
      const croppedImage = canvas.toDataURL("image/jpeg", 0.9);
      const panel = [...phone.querySelectorAll("[data-bike-edit-panel]")].find((item) => item.dataset.bikeId === bikePhotoCrop.bikeId);
      updateBikeEditPhotoPreview(panel, croppedImage);
      closeTopSheet();
      bikePhotoCrop = null;
      showToast("写真を反映しました");
    } catch {
      showToast("この写真は切り取りできませんでした");
    }
  };

  const settingsBikeEditHtml = (bikeId = currentBikeId) => {
    const bike = bikes[bikeId] || {};
    const name = displayBikeName(bikeId, bike.name);
    const memo = bikeManagementMemo(bikeId);
    const imageSrc = bike.image || EMPTY_BIKE_IMAGE;
    const isMain = bikeId === preferredBikeId;
    return `
      <section class="bike-edit-panel" data-bike-edit-panel data-bike-id="${escapeHtml(bikeId)}">
        <section class="bike-edit-section bike-edit-photo-section" aria-labelledby="bike-edit-photo-title">
          <h2 id="bike-edit-photo-title">写真</h2>
          <div class="bike-edit-photo">
            <div class="bike-edit-photo-frame" style="--bike-photo-aspect: ${BIKE_DETAIL_PHOTO_ASPECT}">
              <img data-bike-edit-photo src="${escapeHtml(imageSrc)}" alt="${escapeHtml(name)}">
            </div>
            <div class="bike-edit-photo-actions">
              <button class="bike-edit-photo-button js-bike-photo-pick" type="button"><i data-lucide="image-plus"></i><span>写真を変更</span></button>
              <button class="bike-edit-photo-button js-bike-photo-crop-current" type="button"><i data-lucide="crop"></i><span>位置を調整</span></button>
            </div>
            <input class="js-bike-photo-file" name="imageFile" type="file" accept="image/*" hidden>
            <input name="image" type="hidden" value="${escapeHtml(imageSrc)}">
          </div>
        </section>

        <section class="bike-edit-section" aria-labelledby="bike-edit-basic-title">
          <h2 id="bike-edit-basic-title">基本情報</h2>
          <label class="bike-edit-field bike-edit-name-field">
            <span>バイク名</span>
            <input name="name" value="${escapeHtml(name)}" autocomplete="off" required>
          </label>
          <label class="bike-edit-main-setting">
            <span class="bike-edit-main-copy"><strong>メインバイク</strong><small>新しいライドで最初に選択します</small></span>
            <input class="bike-edit-main-radio" name="preferred" type="radio" value="${escapeHtml(bikeId)}" ${isMain ? "checked" : ""}>
          </label>
        </section>

        <section class="bike-edit-section" aria-labelledby="bike-edit-memo-title">
          <h2 id="bike-edit-memo-title">メモ</h2>
          <label class="bike-edit-field bike-edit-memo-field">
            <span class="visually-hidden">メモ</span>
            <textarea name="memo" placeholder="用途や特徴を自由に記録">${escapeHtml(memo)}</textarea>
          </label>
        </section>

        <button class="bike-edit-delete js-confirm-delete" type="button"><i data-lucide="trash-2"></i><span>このバイクを削除</span></button>
      </section>
    `;
  };
  const readCostReceiptFile = (input) => {
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return showToast("画像ファイルを選択してください");
    const form = input.closest(".cost-form-sheet");
    const reader = new FileReader();
    reader.onload = () => {
      form.dataset.receiptImage = String(reader.result || "");
      form.dataset.receiptName = file.name;
      const name = form.querySelector("[data-cost-receipt-name]");
      if (name) name.textContent = `${file.name} を添付しました`;
    };
    reader.onerror = () => showToast("レシート画像を読み込めませんでした");
    reader.readAsDataURL(file);
  };
  const renderSettingsBikeManagementScreen = () => {
    const container = phone.querySelector("[data-settings-bike-management]");
    if (!container) return;
    container.innerHTML = settingsBikeManagementHtml();
    window.lucide?.createIcons();
  };
  const renderSettingsBikeEditScreen = (bikeId = currentBikeId) => {
    const container = phone.querySelector("[data-settings-bike-edit]");
    if (!container) return;
    container.innerHTML = settingsBikeEditHtml(bikeId);
    window.lucide?.createIcons();
  };
  const openBikeList = () => setActiveScreen("settings-bike-management");
  const openBikeManagementEdit = (bikeId = currentBikeId) => {
    currentBikeId = bikes[bikeId] ? bikeId : currentBikeId;
    renderSettingsBikeEditScreen(currentBikeId);
    setActiveScreen("settings-bike-edit");
  };
  const saveBikeManagementEdit = () => {
    const panel = phone.querySelector("[data-bike-edit-panel]");
    const bikeId = panel?.dataset.bikeId;
    if (!panel || !bikes[bikeId]) return;
    const nameField = panel.querySelector('[name="name"]');
    const imageField = panel.querySelector('[name="image"]');
    const memoField = panel.querySelector('[name="memo"]');
    const preferredField = panel.querySelector('[name="preferred"]');
    const name = nameField?.value.trim() || "";
    if (!name) {
      nameField?.focus();
      showToast("バイク名を入力してください");
      return;
    }
    bikes[bikeId].name = name;
    bikes[bikeId].statusClass = bikes[bikeId].statusClass || "muted";
    bikes[bikeId].image = imageField?.value || bikes[bikeId].image || EMPTY_BIKE_IMAGE;
    if (preferredField?.checked) {
      preferredBikeId = bikeId;
      localStorage.setItem(PREFERRED_BIKE_KEY, preferredBikeId);
      Object.entries(bikes).forEach(([key, bike]) => {
        bike.role = key === bikeId ? "メインバイク" : "サブバイク";
        bike.roleClass = key === bikeId ? "blue" : "green";
      });
      updateEntryBikeChoice();
    }
    bikeInfoStore[bikeId] = {
      ...(bikeInfoStore[bikeId] || DEFAULT_BIKE_INFO[bikeId] || {}),
      id: bikeId,
      name: bikes[bikeId].name,
      image: bikes[bikeId].image,
      memo: memoField?.value.trim() || "",
    };
    currentBikeId = bikeId;
    refreshBikeCards();
    setDetailBike(bikeId);
    renderSettingsBikeManagementScreen();
    renderSettingsBikeEditScreen(bikeId);
    saveAppData();
    showToast("変更を保存しました");
  };
  const openMainBikePicker = () => openDynamicSheet("main-bike", "メインバイク設定", `<div class="bike-list-sheet">${orderedBikeEntries().map(([key, bike]) => `<button class="settings-row js-pick-main-bike" data-bike-id="${key}" type="button"><i data-lucide="bike"></i><div><h3>${bike.name}</h3><p>新しいライドで最初に選択</p></div><i data-lucide="chevron-right"></i></button>`).join("")}</div>`, "bike-list-sheet");

  const entryScreen = () => phone.querySelector('[data-screen="entry"]');

  const normalizeDurationInput = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return "";
    if (/^\d+:\d{1,2}(:\d{1,2})?$/.test(raw)) {
      const parts = raw.split(":").map((part) => Number(part));
      const h = parts.length === 3 ? parts[0] : 0;
      const m = parts.length === 3 ? parts[1] : parts[0];
      const s = parts.length === 3 ? parts[2] : parts[1];
      return `${h}:${String(m || 0).padStart(2, "0")}:${String(s || 0).padStart(2, "0")}`;
    }
    const hours = parseNumber(raw);
    return hours ? secondsToDuration(Math.round(hours * 3600)) : "";
  };

  const defaultRideTitle = () => {
    const date = entryScreen()?.querySelector('[name="rideDate"]')?.value || todayISO();
    const [, month, day] = date.split("-");
    return month && day ? `${Number(month)}/${Number(day)} ライド` : "ライド";
  };

  const prepareRideEntry = (rideId = null) => {
    const ride = rideId ? collectRideData().map(normalizeRide).find((item) => item.id === rideId) : null;
    entryState = ride
      ? { mode: "edit", rideId: ride.id, bikeId: ride.bikeId, weather: ride.weather, road: ride.road, intensity: ride.intensity }
      : { mode: "new", rideId: null, bikeId: preferredBikeId || "new-road", weather: "sun", road: "dry", intensity: "easy" };
  };

  const setEntryFieldValue = (name, value = "") => {
    const field = entryScreen()?.querySelector(`[name="${name}"]`);
    if (field) field.value = value;
  };

  const calculatedAverageSpeed = (distanceKm, duration) => {
    const durationSeconds = durationToSeconds(duration);
    return durationSeconds && distanceKm ? distanceKm / (durationSeconds / 3600) : 0;
  };

  const entryRideValues = () => {
    const screen = entryScreen();
    const distanceKm = parseNumber(screen?.querySelector('[name="distanceKm"]')?.value);
    const duration = normalizeDurationInput(screen?.querySelector('[name="duration"]')?.value);
    const averageSpeedKmh = calculatedAverageSpeed(distanceKm, duration);
    return {
      bikeId: entryState.bikeId,
      date: screen?.querySelector('[name="rideDate"]')?.value || todayISO(),
      title: screen?.querySelector('[name="rideTitle"]')?.value.trim() || defaultRideTitle(),
      distanceKm,
      duration,
      averageSpeedKmh,
      elevationM: parseNumber(screen?.querySelector('[name="elevationM"]')?.value),
      weather: entryState.weather,
      road: entryState.road,
      intensity: entryState.intensity,
      tags: [...screen.querySelectorAll(".condition.active")].map((button) => button.textContent.trim()),
      memo: screen?.querySelector('[name="memo"]')?.value.trim() || "",
    };
  };

  const entryDirtySignature = () => {
    const screen = entryScreen();
    if (!screen) return "";
    const fields = ["rideDate", "rideTitle", "distanceKm", "duration", "elevationM", "memo"]
      .map((name) => `${name}:${screen.querySelector(`[name="${name}"]`)?.value || ""}`);
    const tags = [...screen.querySelectorAll(".condition.active")].map((button) => button.textContent.trim()).sort().join(",");
    return [...fields, `bike:${entryState.bikeId}`, `weather:${entryState.weather}`, `road:${entryState.road}`, `intensity:${entryState.intensity}`, `tags:${tags}`].join("|");
  };

  const isEntryDirty = () => {
    const screen = entryScreen();
    if (!screen?.classList.contains("active")) return false;
    return Boolean(entryState.initialSignature) && entryDirtySignature() !== entryState.initialSignature;
  };

  const updateEntrySummary = () => {
    const values = entryRideValues();
    const screen = entryScreen();
    screen?.querySelector('[data-entry-summary="distance"]')?.replaceChildren(document.createTextNode(formatDistance(values.distanceKm, unitSettings, 1)));
    screen?.querySelector('[data-entry-summary="duration"]')?.replaceChildren(document.createTextNode(values.duration || "0:00:00"));
    screen?.querySelector('[data-entry-summary="speed"]')?.replaceChildren(document.createTextNode(formatSpeed(values.averageSpeedKmh, unitSettings, 1)));
    const speedInput = screen?.querySelector('[name="averageSpeedKmh"]');
    if (speedInput) speedInput.value = values.averageSpeedKmh ? values.averageSpeedKmh.toFixed(1) : "";
    const memo = screen?.querySelector('[name="memo"]');
    const counter = screen?.querySelector("[data-entry-memo-count]");
    if (counter && memo) counter.textContent = `${memo.value.length}/300`;
  };

  const renderRideEntry = () => {
    const screen = entryScreen();
    if (!screen) return;
    if (!bikes[entryState.bikeId]) entryState.bikeId = bikeOrder.find((key) => bikes[key]) || "new-road";
    const ride = entryState.rideId ? collectRideData().map(normalizeRide).find((item) => item.id === entryState.rideId) : null;
    const title = screen.querySelector("[data-entry-title]");
    if (!title) return;
    title.textContent = entryState.mode === "edit" ? "" : "ライド登録";
    setEntryFieldValue("rideDate", ride?.date || todayISO());
    setEntryFieldValue("rideTitle", ride?.title || "");
    setEntryFieldValue("distanceKm", ride?.distanceKm || "");
    setEntryFieldValue("duration", ride?.duration || "");
    setEntryFieldValue("averageSpeedKmh", ride?.averageSpeedKmh || "");
    entryScreen()?.querySelector('[name="averageSpeedKmh"]')?.setAttribute("readonly", "readonly");
    setEntryFieldValue("elevationM", ride?.elevationM || "");
    setEntryFieldValue("memo", ride?.memo || "");
    entryState.weather = ride?.weather || entryState.weather || "sun";
    entryState.road = ride?.road || entryState.road || "dry";
    entryState.intensity = ride?.intensity || entryState.intensity || "easy";
    screen.querySelector('[data-entry-display="bikeId"]').textContent = bikes[entryState.bikeId]?.name || "BIKE";
    screen.querySelector('[data-entry-display="weather"]').textContent = rideLabel("weather", entryState.weather);
    screen.querySelector('[data-entry-display="road"]').textContent = rideLabel("road", entryState.road);
    screen.querySelector('[data-entry-display="intensity"]')?.replaceChildren(document.createTextNode(rideLabel("intensity", entryState.intensity)));
    const tags = new Set(ride?.tags || []);
    screen.querySelectorAll(".condition").forEach((button) => button.classList.toggle("active", tags.has(button.textContent.trim())));
    updateEntrySummary();
    entryState.initialSignature = entryDirtySignature();
    window.lucide?.createIcons();
  };

  const updateEntryBikeChoice = () => {
    preferredBikeId = bikes[preferredBikeId] ? preferredBikeId : (bikeOrder.find((key) => bikes[key]) || "new-road");
    entryState.bikeId = entryState.bikeId && bikes[entryState.bikeId] ? entryState.bikeId : preferredBikeId;
    const label = phone.querySelector('[data-entry-display="bikeId"]');
    if (label) label.textContent = bikes[entryState.bikeId]?.name || "Termac SL7";
  };

  const updateEntryChoiceDisplays = () => {
    const screen = entryScreen();
    if (!screen) return;
    screen.querySelector('[data-entry-display="bikeId"]')?.replaceChildren(document.createTextNode(bikes[entryState.bikeId]?.name || "BIKE"));
    screen.querySelector('[data-entry-display="weather"]')?.replaceChildren(document.createTextNode(rideLabel("weather", entryState.weather)));
    screen.querySelector('[data-entry-display="road"]')?.replaceChildren(document.createTextNode(rideLabel("road", entryState.road)));
    screen.querySelector('[data-entry-display="intensity"]')?.replaceChildren(document.createTextNode(rideLabel("intensity", entryState.intensity)));
  };

  const openRideEntry = (rideId = null) => {
    prepareRideEntry(rideId);
    renderRideEntry();
    setActiveScreen("entry", { keepEntryState: true });
  };

  const openEntryChoiceSheet = (field) => {
    const options = field === "bikeId"
      ? orderedBikeEntries().map(([key, bike]) => [key, bike.name, `${formatDistance(parseNumber(bike.distance), unitSettings, 0)} / ${optionalHoursDisplay(bike.hours).replace(/<[^>]+>/g, "")}`])
      : ENTRY_CHOICE_META[field]?.options;
    if (!options) return;
    const title = field === "bikeId" ? "使用バイク" : ENTRY_CHOICE_META[field].title;
    openDynamicSheet("entry-choice", title, `
      <div class="entry-option-list" data-entry-choice-sheet="${escapeHtml(field)}">
        ${options.map(([value, label, sub]) => {
          const selected = entryState[field] === value;
          return `<button class="settings-row js-entry-option ${selected ? "selected" : ""}" data-entry-field="${escapeHtml(field)}" data-entry-value="${escapeHtml(value)}" type="button"><i data-lucide="${selected ? "check" : "chevron-right"}"></i><div><h3>${escapeHtml(label)}</h3><p>${escapeHtml(sub || "")}</p></div></button>`;
        }).join("")}
      </div>
    `, "simple-info-sheet");
  };

  const selectEntryOption = (button) => {
    const field = button.dataset.entryField;
    const value = button.dataset.entryValue;
    if (!field || value === undefined) return;
    entryState[field] = value;
    if (field === "bikeId") preferredBikeId = value;
    closeAllSheets();
    updateEntryChoiceDisplays();
    updateEntrySummary();
  };

  const openPreferredBikeSheet = () => openDynamicSheet("preferred-bike", "よく使うバイク", `
    <div class="bike-list-sheet preferred-bike-sheet">
      ${orderedBikeEntries().map(([key, bike]) => `
        <button class="settings-row preferred-bike-option js-preferred-bike-option ${key === preferredBikeId ? "selected" : ""}" data-bike-id="${key}" type="button">
          <i data-lucide="bike"></i>
          <div><h3>${bike.name}</h3><p>ライド登録時の初期選択に使います</p></div>
          <span class="preferred-bike-check" aria-hidden="true"><i data-lucide="${key === preferredBikeId ? "check" : "chevron-right"}"></i></span>
        </button>
      `).join("")}
      <button class="primary-action js-save-preferred-bike" type="button">保存する</button>
    </div>
  `, "bike-list-sheet");

  const selectPreferredBike = (bikeId) => {
    preferredBikeId = bikeId;
    phone.querySelectorAll(".js-preferred-bike-option").forEach((button) => {
      const selected = button.dataset.bikeId === preferredBikeId;
      button.classList.toggle("selected", selected);
      const iconSlot = button.querySelector(".preferred-bike-check");
      if (iconSlot) iconSlot.innerHTML = `<i data-lucide="${selected ? "check" : "chevron-right"}"></i>`;
    });
    window.lucide?.createIcons();
  };

  const savePreferredBike = () => {
    localStorage.setItem(PREFERRED_BIKE_KEY, preferredBikeId || "new-road");
    updateEntryBikeChoice();
    closeAllSheets();
    showToast("よく使うバイクを保存しました");
  };

  const openMyBikeMenu = () => openDynamicSheet("my-bike-menu", "バイク管理", `
    <div class="sheet-actions action-stack">
      <button class="settings-row js-reorder-bikes" type="button"><i data-lucide="arrow-up-down"></i><div><h3>並び替え</h3><p>ホームの表示順を変更します</p></div><i data-lucide="chevron-right"></i></button>
      <button class="settings-row js-add-bike" type="button"><i data-lucide="plus-circle"></i><div><h3>バイクを追加</h3><p>新しいバイクを登録します</p></div><i data-lucide="chevron-right"></i></button>
    </div>
  `, "action-menu-sheet");

  const reorderListHtml = () => `
    <div class="bike-list-sheet reorder-list">
      ${orderedBikeEntries().map(([key, bike], index, entries) => `
        <article class="settings-row reorder-item" data-bike-id="${key}">
          <button class="reorder-handle js-reorder-handle" type="button" aria-label="${bike.name}を並び替え"><i data-lucide="grip-vertical"></i></button>
          <div><h3>${bike.name}</h3><p data-order-label>${index + 1}番目</p></div>
        </article>
      `).join("")}
      <button class="primary-action js-close-sheet" type="button">完了</button>
    </div>
  `;

  const openReorderBikes = () => openDynamicSheet("reorder-bikes", "所有バイクの並び替え", reorderListHtml(), "bike-list-sheet");

  const updateReorderLabels = (list) => {
    list.querySelectorAll("[data-order-label]").forEach((label, index) => {
      label.textContent = `${index + 1}番目`;
    });
  };

  const getReorderOrder = (list) => [...list.querySelectorAll(".reorder-item")]
      .map((item) => item.dataset.bikeId)
      .filter((key) => bikes[key]);

  const commitReorderList = (list) => {
    const nextOrder = getReorderOrder(list);
    if (!nextOrder.length || nextOrder.join("|") === bikeOrder.join("|")) return false;
    bikeOrder = nextOrder;
    updateReorderLabels(list);
    refreshBikeCards();
    saveAppData();
    return true;
  };

  const getReorderDropTarget = (list, y) => {
    const doneButton = list.querySelector(".js-close-sheet");
    const target = [...list.querySelectorAll(".reorder-item:not(.dragging)")].find((item) => {
      const rect = item.getBoundingClientRect();
      return y < rect.top + rect.height / 2;
    });
    return target || list.querySelector(".reorder-drop-end") || doneButton;
  };

  const placeReorderPlaceholder = (list, placeholder, nextSibling) => {
    if (!nextSibling || placeholder.nextElementSibling === nextSibling) return false;
    list.insertBefore(placeholder, nextSibling);
    return true;
  };

  const moveDraggedBike = (event) => {
    if (!reorderDrag || event.pointerId !== reorderDrag.pointerId) return;
    const { row, list, placeholder, ghost } = reorderDrag;
    const targetTop = event.clientY - reorderDrag.grabOffsetY;
    const clampedTop = Math.min(reorderDrag.maxTop, Math.max(reorderDrag.minTop, targetTop));
    ghost.style.transform = `translate3d(0, ${clampedTop - reorderDrag.initialTop}px, 0)`;
    const sortY = Math.min(reorderDrag.maxY, Math.max(reorderDrag.minY, event.clientY));
    const siblings = [...list.querySelectorAll(".reorder-item:not(.dragging)")];
    const nextSibling = getReorderDropTarget(list, sortY);
    if (placeholder.nextElementSibling !== nextSibling) {
      const beforeRects = new Map(siblings.map((item) => [item, item.getBoundingClientRect()]));
      reorderDrag.moved = placeReorderPlaceholder(list, placeholder, nextSibling) || reorderDrag.moved;
      [...list.querySelectorAll(".reorder-item:not(.dragging)")].forEach((item) => {
        const before = beforeRects.get(item);
        const after = item.getBoundingClientRect();
        if (!before) return;
        const dy = before.top - after.top;
        if (!dy) return;
        item.style.transition = "none";
        item.style.transform = `translateY(${dy}px)`;
        requestAnimationFrame(() => {
          item.style.transition = "";
          item.style.transform = "";
        });
      });
    }
  };

  const finishReorderDrag = (event) => {
    if (!reorderDrag || event.pointerId !== reorderDrag.pointerId) return;
    const { row, list, moved, placeholder, ghost } = reorderDrag;
    const finalY = Math.min(reorderDrag.maxY, Math.max(reorderDrag.minY, event.clientY));
    const finalTarget = getReorderDropTarget(list, finalY);
    const finalizedMove = placeReorderPlaceholder(list, placeholder, finalTarget);
    ghost.remove();
    list.insertBefore(row, placeholder);
    placeholder.remove();
    row.classList.remove("dragging");
    row.style.cssText = reorderDrag.originalStyle || "";
    list.classList.remove("is-dragging");
    reorderDrag = null;
    updateReorderLabels(list);
    const changed = moved || finalizedMove || getReorderOrder(list).join("|") !== bikeOrder.join("|");
    if (changed && list.classList.contains("bike-management-list")) {
      commitReorderList(list);
      showToast("並び順を更新しました");
      return;
    }
    if (changed) {
      list.dataset.reorderChanged = "true";
    }
  };

  const moveBikeOrder = (bikeId, direction) => {
    const index = bikeOrder.indexOf(bikeId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= bikeOrder.length) return;
    [bikeOrder[index], bikeOrder[nextIndex]] = [bikeOrder[nextIndex], bikeOrder[index]];
    refreshBikeCards();
    openReorderBikes();
    showToast("並び順を更新しました");
  };

  phone.addEventListener("click", (event) => {
    if (performance.now() > suppressMainTabClickUntil) {
      suppressMainTabClickTarget = null;
      return;
    }
    const clickTarget = event.target instanceof Element ? event.target : null;
    const matchesSwipeTarget = clickTarget && suppressMainTabClickTarget && (
      suppressMainTabClickTarget === clickTarget
      || suppressMainTabClickTarget.contains(clickTarget)
      || clickTarget.contains(suppressMainTabClickTarget)
    );
    if (!matchesSwipeTarget) {
      suppressMainTabClickUntil = 0;
      suppressMainTabClickTarget = null;
      return;
    }
    suppressMainTabClickUntil = 0;
    suppressMainTabClickTarget = null;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  navButtons.forEach((button) => button.addEventListener("click", () => {
    if (button.dataset.target === "costs" && costViewFilter !== "all") setCostView("all");
    setActiveScreen(button.dataset.target);
  }));

  phone.addEventListener("click", (event) => {
    if (event.target.closest(".js-detail-bike-photo")) return openBikePhotoViewer();
    const albumEdit = event.target.closest(".js-album-edit");
    if (albumEdit) {
      event.preventDefault();
      event.stopPropagation();
      return openAlbumEditSheet(albumPhotos.find((photo) => photo.id === albumEdit.closest("[data-album-id]")?.dataset.albumId));
    }
    if (event.target.closest(".js-album-add, .js-album-empty-add")) return phone.querySelector(".js-album-file")?.click();
    const albumFilter = event.target.closest("[data-album-bike]");
    if (albumFilter) {
      albumBikeFilter = albumFilter.dataset.albumBike || "all";
      return renderAlbum();
    }
    const albumDetail = event.target.closest(".js-album-detail");
    if (albumDetail) return openAlbumDetailSheet(albumPhotos.find((photo) => photo.id === albumDetail.closest("[data-album-id]")?.dataset.albumId));
    if (event.target.closest(".js-album-edit-sheet")) {
      const photo = albumPhotos.find((item) => item.id === event.target.closest(".js-album-edit-sheet").dataset.albumId);
      return openAlbumEditSheet(photo);
    }
    if (event.target.closest(".js-album-save-edit")) return saveAlbumEdit();
    if (event.target.closest(".js-album-delete")) return deleteAlbumPhoto();
    if (event.target.closest(".js-open-bike-album")) {
      albumBikeFilter = event.target.closest(".js-open-bike-album").dataset.bikeId || "all";
      setActiveScreen("album");
      return renderAlbum();
    }
    const bikeFilterMore = event.target.closest(".bike-filter-more");
    if (bikeFilterMore) {
      const overflow = bikeFilterMore.closest(".bike-filter-overflow");
      const shouldOpen = !overflow?.classList.contains("is-open");
      phone.querySelectorAll(".bike-filter-overflow.is-open").forEach((item) => item.classList.remove("is-open"));
      if (shouldOpen) overflow?.classList.add("is-open");
      return;
    }
    if (event.target.closest(".bike-filter-menu [data-cost-filter], .bike-filter-menu [data-maintenance-bike]")) {
      phone.querySelectorAll(".bike-filter-overflow.is-open").forEach((item) => item.classList.remove("is-open"));
    } else if (!event.target.closest(".bike-filter-overflow")) {
      phone.querySelectorAll(".bike-filter-overflow.is-open").forEach((item) => item.classList.remove("is-open"));
    }
    const rideSearch = event.target.closest(".ride-search");
    if (rideSearch) {
      rideSearch.querySelector(".js-ride-search")?.focus({ preventScroll: true });
      return;
    }
    const actionMenuItem = event.target.closest("[data-action-menu-index]");
    if (actionMenuItem) {
      const handler = actionMenuHandlers[Number(actionMenuItem.dataset.actionMenuIndex)];
      if (handler) handler();
      return;
    }
    if (event.target.closest(".js-confirm-danger-action")) {
      const handler = pendingDangerConfirm;
      pendingDangerConfirm = null;
      if (handler) handler();
      return;
    }
    if (event.target.closest(".priority-alert-bar")) return scrollToPriorityAlertBike(event.target.closest(".priority-alert-bar"));
    if (event.target.closest(".js-my-bike-menu")) return openMyBikeMenu();
    const bikeMaintenanceChip = event.target.closest(".js-bike-maintenance-chip");
    if (bikeMaintenanceChip) return openBikeMaintenanceQuickSheet(bikeMaintenanceChip.dataset.bikeId, bikeMaintenanceChip.dataset.itemId);
    const bikeCardAdd = event.target.closest(".js-bike-card-add");
    if (bikeCardAdd) return openBikeCardRecordMenu(bikeCardAdd.dataset.bikeId);
    if (event.target.closest(".js-add-bike")) {
      closeAllSheets();
      return openBikeForm("add", "");
    }
    if (event.target.closest(".js-reorder-bikes")) return openReorderBikes();
    if (event.target.closest(".js-bike-order-up")) return moveBikeOrder(event.target.closest(".js-bike-order-up").dataset.bikeId, -1);
    if (event.target.closest(".js-bike-order-down")) return moveBikeOrder(event.target.closest(".js-bike-order-down").dataset.bikeId, 1);
    if (event.target.closest(".js-edit-bike")) return openBikeActionMenu(currentBikeId);
    if (event.target.closest(".js-bike-actions")) return openBikeActionMenu(currentBikeId);
    if (event.target.closest(".js-maintenance-record")) return openMaintenanceRecordSheet();
    if (event.target.closest(".js-maintenance-help")) return openSimpleInfoSheet("maintenanceHelp");
    if (event.target.closest(".js-cost-info")) return openSimpleInfoSheet("costInfo");
    if (event.target.closest(".js-ride-info")) return openSimpleInfoSheet("rideInfo");
    if (event.target.closest(".js-cost-add")) return openCostRecordSheet();
    if (event.target.closest(".js-cost-undo")) return undoDeleteCost();
    if (event.target.closest(".js-save-cost")) return saveCostRecord();
    if (event.target.closest(".js-cost-edit")) { const id = event.target.closest(".js-cost-edit").dataset.costId; closeAllSheets(); return openCostRecordSheet(id); }
    if (event.target.closest(".js-cost-duplicate")) { const id = event.target.closest(".js-cost-duplicate").dataset.costId; closeAllSheets(); return openCostRecordSheet(id, true); }
    if (event.target.closest(".js-cost-delete-confirm")) return confirmDeleteCost(event.target.closest(".js-cost-delete-confirm").dataset.costId);
    if (event.target.closest(".js-cost-delete")) return deleteCostRecord(event.target.closest(".js-cost-delete").dataset.costId);
    if (event.target.closest(".js-cost-menu")) return openCostMenuSheet(event.target.closest(".js-cost-menu").dataset.costId);
    if (event.target.closest(".js-cost-detail")) return openCostDetailSheet(event.target.closest(".js-cost-detail").dataset.costId);
    if (event.target.closest(".js-save-bike")) return saveBike();
    if (event.target.closest(".js-set-main-bike")) return setMainBike(currentBikeId);
    if (event.target.closest(".js-confirm-delete")) return openDeleteConfirm();
    if (event.target.closest(".js-delete-bike")) return deleteBike(currentBikeId);
    if (event.target.closest(".js-open-cycles")) return openMaintenanceCycleSheet();
    if (event.target.closest(".js-save-cycles")) return saveMaintenanceCycles();
    const cycleWheelOption = event.target.closest(".cycle-wheel-option");
    if (cycleWheelOption) return syncCycleWheelSelection(cycleWheelOption.closest(".js-cycle-wheel-picker"), cycleWheelOption.dataset.value, true);
    if (event.target.closest(".js-save-maintenance")) return addMaintenanceRecord();
    const unitOpen = event.target.closest(".js-unit-open");
    if (unitOpen) return openUnitPickerSheet(unitOpen.dataset.unitPanel);
    const unitOption = event.target.closest(".unit-sheet-option[data-unit-option]");
    if (unitOption) {
      const panel = unitOption.closest("[data-unit-panel]")?.dataset.unitPanel;
      return applyUnitOption(panel, unitOption.dataset.unitOption);
    }
    if (event.target.closest(".js-units-history-toggle")) {
      return persistUnitSettings({ applyHistory: !unitApplyHistory() });
    }
    if (event.target.closest(".js-save-units")) return persistUnitSettings();
    if (event.target.closest(".js-export-backup")) return exportBackup();
    if (event.target.closest(".js-import-backup")) return phone.querySelector(".js-backup-file")?.click();
    const automaticBackup = event.target.closest(".js-restore-auto-backup");
    if (automaticBackup) return restoreAutomaticBackup(automaticBackup.dataset.backupAt);
    if (event.target.closest(".js-strava-connect")) return connectStrava();
    if (event.target.closest(".js-strava-sync-now")) return syncStravaActivities();
    if (event.target.closest(".js-strava-disconnect")) return disconnectStrava();
    if (event.target.closest(".js-save-strava-gear-map")) return saveStravaGearMapSelections();
    if (event.target.closest(".js-reset-data")) {
      if (!confirm("すべてのデータを削除します。この操作は元に戻せません。よろしいですか？")) return;
      if (!resetAppData()) return showToast("現在のデータを保全できなかったため、初期化を中止しました");
      closeAllSheets();
      return showToast("データを初期化しました");
    }
    if (event.target.closest(".js-bike-photo-pick")) {
      const panel = event.target.closest("[data-bike-edit-panel]");
      return panel?.querySelector(".js-bike-photo-file")?.click();
    }
    if (event.target.closest(".js-bike-photo-crop-current")) {
      const panel = event.target.closest("[data-bike-edit-panel]");
      const bikeId = panel?.dataset.bikeId || currentBikeId;
      const imageSrc = panel?.querySelector('[name="image"]')?.value || bikes[bikeId]?.image || EMPTY_BIKE_IMAGE;
      return openBikePhotoCropper(bikeId, imageSrc);
    }
    if (event.target.closest(".js-bike-photo-crop-save")) return saveCroppedBikePhoto();
    if (event.target.closest(".js-bike-photo-crop-cancel")) {
      bikePhotoCrop = null;
      return closeTopSheet();
    }
    if (event.target.closest(".js-save-bike-info")) return saveBikeInfo();
    if (event.target.closest(".js-save-bike-management-edit")) return saveBikeManagementEdit();
    if (event.target.closest(".js-bike-edit-menu")) {
      const button = event.target.closest(".js-bike-edit-menu");
      const bikeId = button.closest("[data-bike-id]")?.dataset.bikeId || currentBikeId;
      closeAllSheets();
      return openBikeEditSection(button.dataset.editSection, bikeId);
    }
    if (event.target.closest(".js-save-home-card")) {
      const sheet = event.target.closest(".bike-home-card-sheet");
      const bikeId = sheet?.dataset.bikeId;
      const name = sheet?.querySelector('[name="cardName"]')?.value.trim();
      if (bikeId && bikes[bikeId] && name) bikes[bikeId].name = name;
      refreshBikeCards();
      setDetailBike(bikeId || currentBikeId);
      saveAppData();
      closeAllSheets();
      return showToast("ホームカードを保存しました");
    }
    if (event.target.closest(".js-save-bike-ride-data")) return saveBikeRideData();
    if (event.target.closest(".js-save-bike-maintenance")) return saveBikeMaintenanceEdit();
    if (event.target.closest(".js-home-display-reorder")) {
      closeAllSheets();
      return openReorderBikes();
    }
    if (event.target.closest(".js-home-display-main-bike")) {
      const bikeId = event.target.closest("[data-bike-id]")?.dataset.bikeId || currentBikeId;
      return setMainBike(bikeId);
    }
    if (event.target.closest(".js-home-card-edit")) {
      const bikeId = event.target.closest("[data-bike-id]")?.dataset.bikeId || currentBikeId;
      closeAllSheets();
      return openHomeCardEditSheet(bikeId);
    }
    if (event.target.closest(".js-component-detail")) return openComponentSheet(event.target.closest(".js-component-detail").dataset.componentId);
    if (event.target.closest(".js-component-check")) return openComponentCheckSheet(event.target.closest(".js-component-check").dataset.componentId);
    if (event.target.closest(".js-component-service")) return markComponentNeedsService(event.target.closest(".js-component-service").dataset.componentId);
    if (event.target.closest(".js-component-replace")) return replaceComponent(event.target.closest(".js-component-replace").dataset.componentId);
    if (event.target.closest(".js-component-snooze")) return openComponentSnoozeSheet(event.target.closest(".js-component-snooze").dataset.componentId);
    if (event.target.closest(".js-component-edit")) return openComponentEditSheet(event.target.closest(".js-component-edit").dataset.componentId);
    if (event.target.closest(".js-component-ok")) {
      const sheet = event.target.closest("[data-component-id]");
      return markComponentOk(sheet?.dataset.componentId, sheet?.querySelector("[name='memo']")?.value.trim());
    }
    if (event.target.closest(".js-component-needs-service")) {
      const sheet = event.target.closest("[data-component-id]");
      return markComponentNeedsService(sheet?.dataset.componentId, sheet?.querySelector("[name='memo']")?.value.trim());
    }
    if (event.target.closest(".js-component-note")) {
      const sheet = event.target.closest("[data-component-id]");
      const component = findComponent(sheet?.dataset.componentId);
      if (component) updateComponent(component.id, { memo: sheet?.querySelector("[name='memo']")?.value.trim() || component.memo });
      closeAllSheets();
      return showToast("メモを保存しました");
    }
    if (event.target.closest(".js-component-snooze-option")) return snoozeComponent(event.target.closest(".js-component-snooze-option"));
    if (event.target.closest(".js-component-save-edit")) return saveComponentEdit();
    if (event.target.closest(".js-preferred-bike-option")) return selectPreferredBike(event.target.closest(".js-preferred-bike-option").dataset.bikeId);
    if (event.target.closest(".js-save-preferred-bike")) return savePreferredBike();
    if (event.target.closest(".js-entry-choice")) return openEntryChoiceSheet(event.target.closest(".js-entry-choice").dataset.entryChoice);
    if (event.target.closest(".js-entry-option")) return selectEntryOption(event.target.closest(".js-entry-option"));
    if (event.target.closest('[data-screen="entry"] .condition')) {
      event.target.closest(".condition").classList.toggle("active");
      updateEntrySummary();
      return;
    }
    if (event.target.closest(".js-save-ride")) return saveRideEntry();
    if (event.target.closest(".js-maintenance-ok-direct")) return markMaintenanceCheckedOk(event.target.closest(".js-maintenance-ok-direct").dataset.itemId);
    if (event.target.closest(".js-maintenance-record-item")) return openMaintenanceRecordSheet(event.target.closest(".js-maintenance-record-item").dataset.itemId);
    if (event.target.closest(".js-maintenance-unsnooze")) return unsnoozeMaintenanceItem(event.target.closest(".js-maintenance-unsnooze").dataset.itemId);
    if (event.target.closest(".js-maintenance-detail")) return openMaintenanceCheckSheet(event.target.closest(".js-maintenance-detail").dataset.itemId);
    if (event.target.closest(".js-maintenance-check")) return openMaintenanceCheckSheet(event.target.closest(".js-maintenance-check").dataset.itemId);
    if (event.target.closest(".js-maintenance-snooze")) return openSnoozeSheet(event.target.closest(".js-maintenance-snooze").dataset.itemId);
    if (event.target.closest(".js-maintenance-service")) return markMaintenanceNeedsService(event.target.closest(".js-maintenance-service").dataset.itemId, "整備が必要");
    if (event.target.closest(".js-maintenance-complete")) return completeMaintenanceItem(event.target.closest(".js-maintenance-complete").dataset.itemId);
    if (event.target.closest(".js-home-check")) return setActiveScreen("maintenance");
    if (event.target.closest(".js-home-snooze")) {
      const item = findMaintenanceItem(event.target.closest(".js-home-snooze").dataset.itemId);
      if (item) {
        item.status = "snoozed";
        item.snoozedUntil = todayISO(7);
        item.snoozedUntilKm = null;
        item.note = item.note || "ホームからあとで確認";
        saveMaintenanceState();
        renderMaintenance();
        renderHomeDashboard();
      }
      return showToast("あとで確認にしました");
    }
    if (event.target.closest(".js-maintenance-ok")) {
      const sheet = event.target.closest("[data-item-id]");
      return markMaintenanceCheckedOk(sheet?.dataset.itemId, sheet?.querySelector("[name='note']")?.value.trim());
    }
    if (event.target.closest(".js-maintenance-needs-service")) {
      const sheet = event.target.closest("[data-item-id]");
      return markMaintenanceNeedsService(sheet?.dataset.itemId, sheet?.querySelector("[name='note']")?.value.trim());
    }
    if (event.target.closest(".js-maintenance-note")) {
      const sheet = event.target.closest("[data-item-id]");
      const item = findMaintenanceItem(sheet?.dataset.itemId);
      if (item) {
        item.note = sheet?.querySelector("[name='note']")?.value.trim() || item.note;
        saveMaintenanceState();
        renderMaintenance();
      }
      closeAllSheets();
      return showToast("メモを保存しました");
    }
    if (event.target.closest(".js-maintenance-snooze-option")) return snoozeMaintenanceItem(event.target.closest(".js-maintenance-snooze-option"));
    if (event.target.closest(".js-maintenance-snooze-custom")) return openCustomSnoozeSheet(event.target.closest("[data-item-id]")?.dataset.itemId);
    if (event.target.closest(".js-maintenance-snooze-custom-save")) return saveCustomSnooze();
    const maintenanceCard = event.target.closest(".maintenance-card");
    if (maintenanceCard && !event.target.closest("button, a, input, select, textarea")) return openMaintenanceCheckSheet(maintenanceCard.dataset.itemId);
    if (event.target.closest(".js-edit-listed-bike")) {
      const bikeId = event.target.closest(".js-edit-listed-bike").dataset.bikeId;
      currentBikeId = bikeId;
      closeAllSheets();
      return openBikeManagementEdit(bikeId);
    }
    if (event.target.closest(".js-pick-main-bike")) return setMainBike(event.target.closest(".js-pick-main-bike").dataset.bikeId, "メインバイクを更新しました");
    if (event.target.closest(".js-simple-save")) { const msg = event.target.closest(".js-simple-save").dataset.message; closeAllSheets(); return showToast(msg); }
    const themeOption = event.target.closest(".js-theme-option");
    if (themeOption) {
      applyTheme(themeOption.dataset.value || "garage-dark");
      renderSettingsThemeScreen();
      closeAllSheets();
      return showToast("表示テーマを更新しました");
    }
    if (event.target.closest(".js-choice-save")) {
      const button = event.target.closest(".js-choice-save");
      const choice = button.closest(".bottom-sheet")?.querySelector("[data-choice]");
      if (choice?.dataset.choice === "theme") {
        applyTheme(choice.dataset.value || choice.querySelector(".filter-chip.active")?.dataset.value || "garage-dark");
      }
      closeAllSheets();
      return showToast(button.dataset.message);
    }

    const notificationSettingRow = event.target.closest("[data-notification-setting]");
    if (notificationSettingRow) {
      const key = notificationSettingRow.dataset.notificationSetting;
      notificationSettings[key] = notificationSettings[key] === false;
      saveNotificationSettings();
      updateNotificationSettingsUi();
      renderNotifications();
      const stateText = notificationSettings[key] ? "オン" : "オフ";
      return showToast(`${NOTIFICATION_SETTING_LABELS[key] || "通知"}を${stateText}にしました`);
    }

    const notificationTimingRow = event.target.closest("[data-notification-timing]");
    if (notificationTimingRow) {
      notificationSettings.deliveryTiming = notificationTimingRow.dataset.notificationTiming === "immediate" ? "immediate" : "scheduled";
      saveNotificationSettings();
      updateNotificationSettingsUi();
      renderNotifications();
      return showToast(notificationSettings.deliveryTiming === "immediate" ? "確定したタイミングで通知します" : "指定時刻に通知します");
    }

    if (event.target.closest(".js-notify-time-save")) {
      const input = event.target.closest(".bottom-sheet")?.querySelector("[name='notifyTime']");
      notificationSettings.notifyTime = input?.value || DEFAULT_NOTIFICATION_SETTINGS.notifyTime;
      saveNotificationSettings();
      updateNotificationSettingsUi();
      renderNotifications();
      closeAllSheets();
      return showToast("通知時刻を更新しました");
    }

    const setting = event.target.closest("[data-setting]");
    if (setting && !event.target.closest(".toggle-switch")) {
      const type = setting.dataset.setting;
      if (type === "integration") return openStravaIntegrationSheet();
      if (type === "strava-sync") return openStravaSyncSheet();
      if (type === "bike-list") return openBikeList();
      if (type === "main-bike") return openMainBikePicker();
      if (type === "cycles") return openMaintenanceCycleSheet();
      if (type === "preferred-bike") return openPreferredBikeSheet();
      if (type === "units") return openUnitSettingsSheet();
      if (type === "backup") return openBackupSheet();
      if (type === "theme") return choiceSheet("theme", "表示テーマ", "theme", THEME_OPTIONS, "表示テーマを更新しました");
      if (type === "notify-time") return openDynamicSheet("notify-time", "通知を受け取る時刻", `<div class="form-grid notification-time-sheet"><p class="notification-time-help">オンにした通知は、必要なお知らせがある日にこの時刻ごろ届きます。</p><label class="form-field"><span>時刻</span><input name="notifyTime" type="time" value="${escapeHtml(notificationSettings.notifyTime || DEFAULT_NOTIFICATION_SETTINGS.notifyTime)}"></label><button class="primary-action js-notify-time-save" type="button">この時刻に設定</button></div>`, "settings-modal simple-info-sheet");
      return openSimpleInfoSheet(type);
    }

    if (event.target.closest(".toggle-switch")) {
      const toggle = event.target.closest(".toggle-switch");
      const row = toggle.closest("[data-setting]");
      const notificationRow = toggle.closest("[data-notification-setting]");
      if (notificationRow) return;
      if (row?.dataset.setting === "integration") return openStravaIntegrationSheet();
      toggle.classList.toggle("active");
      toggle.setAttribute("aria-checked", toggle.classList.contains("active") ? "true" : "false");
      return showToast("設定を更新しました");
    }

    if (event.target.closest(".js-notification-trigger")) return openSheet("notifications");
    if (event.target.closest(".js-ride-sort-trigger")) return openRideSortSheet();
    if (event.target.closest(".js-ride-filter-trigger")) {
      renderRideSortFilterOptions();
      initializeCustomPeriodFilters();
      updateCustomPeriodVisibility();
      return openSheet("ride-filter");
    }
    const closeButton = event.target.closest(".js-close-sheet");
    if (closeButton) {
      const reorderList = closeButton.closest(".reorder-list");
      const changed = reorderList ? commitReorderList(reorderList) : false;
      closeAllSheets();
      if (changed) showToast("並び順を更新しました");
      return;
    }
    if (event.target.closest(".js-close-sheet") || event.target.classList.contains("modal-backdrop")) return closeAllSheets();
    if (event.target.closest(".js-mark-read")) {
      phone.querySelectorAll(".notification-card.unread").forEach((card) => card.classList.remove("unread"));
      phone.querySelector(".js-notification-trigger")?.classList.remove("has-unread");
      notificationQueue = notificationQueue.map((notice) => ({ ...notice, unread: false }));
      saveMaintenanceState();
      queueDeviceNotificationSync();
      return showToast("通知をすべて既読にしました");
    }
    const notificationCard = event.target.closest(".notification-card");
    if (notificationCard) {
      notificationCard.classList.remove("unread");
      notificationQueue = notificationQueue.map((notice) => notice.id === notificationCard.dataset.notificationId ? { ...notice, unread: false } : notice);
      saveMaintenanceState();
      if (!phone.querySelector(".notification-card.unread")) phone.querySelector(".js-notification-trigger")?.classList.remove("has-unread");
      queueDeviceNotificationSync();
      return setActiveScreen(notificationCard.dataset.target);
    }
    const sortOption = event.target.closest("[data-ride-sort-option]");
    if (sortOption) {
      rideSortMode = sortOption.dataset.rideSortOption || "newest";
      updateRideSortFilterOptions();
      if (sortOption.closest('[data-sheet="ride-filter"]')) return;
      renderRideList();
      closeAllSheets();
      return showToast("並び替えを更新しました");
    }
    const filterChip = event.target.closest(".filter-chip");
    if (filterChip) {
      const group = filterChip.closest(".filter-chip-group");
      const groupName = group?.dataset.filterGroup;
      const value = filterChip.dataset.value || "";
      if (MULTI_RIDE_FILTER_GROUPS.has(groupName)) {
        if (value === "all") {
          group.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.value === "all"));
        } else {
          filterChip.classList.toggle("active");
          group.querySelector('.filter-chip[data-value="all"]')?.classList.remove("active");
          const hasSelected = group.querySelector('.filter-chip.active:not([data-value="all"])');
          if (!hasSelected) group.querySelector('.filter-chip[data-value="all"]')?.classList.add("active");
        }
      } else {
        group.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip === filterChip));
      }
      group.dataset.value = [...group.querySelectorAll(".filter-chip.active")].map((chip) => chip.dataset.value || "").join(",");
      if (group.dataset.filterGroup === "period") updateCustomPeriodVisibility();
      return;
    }
    if (event.target.closest(".js-filter-apply")) { applyRideViewFilters(true); return closeAllSheets(); }
    if (event.target.closest(".js-filter-reset")) { resetRideViewFilters(); closeAllSheets(); return showToast("フィルターをリセットしました"); }
    const activeRideChip = event.target.closest("[data-clear-filter]");
    if (activeRideChip) {
      const key = activeRideChip.dataset.clearFilter;
      if (key === "query") {
        const search = phone.querySelector(".js-ride-search");
        if (search) search.value = "";
      } else {
        const defaultValue = key === "sort" ? "newest" : "all";
        const clearValue = activeRideChip.dataset.clearFilterValue;
        if (key === "sort") {
          rideSortMode = defaultValue;
        } else if (clearValue && MULTI_RIDE_FILTER_GROUPS.has(key)) {
          const group = phone.querySelector(`[data-filter-group="${key}"]`);
          group?.querySelector(`.filter-chip[data-value="${CSS.escape(clearValue)}"]`)?.classList.remove("active");
          if (!group?.querySelector('.filter-chip.active:not([data-value="all"])')) group?.querySelector('.filter-chip[data-value="all"]')?.classList.add("active");
        } else {
          phone.querySelectorAll(`[data-filter-group="${key}"] .filter-chip`).forEach((chip) => chip.classList.toggle("active", chip.dataset.value === defaultValue));
        }
        if (key === "period") updateCustomPeriodVisibility();
      }
      renderRideList();
      return;
    }
    const rideCard = event.target.closest(".ride-card");
    if (rideCard) return openRideEntry(rideCard.dataset.rideId);
    const rideDetail = event.target.closest(".ride-detail-sheet");
    if (event.target.closest(".js-ride-edit")) { closeAllSheets(); return openRideEntry(rideDetail?.dataset.rideId); }
    const rideMenu = event.target.closest(".js-ride-menu");
    if (rideMenu) {
      const rideId = rideMenu.dataset.rideId || rideDetail?.dataset.rideId;
      const ride = collectRideData().map(normalizeRide).find((item) => item.id === rideId);
      return openActionMenu([
        { label: "複製", description: ride?.title || "このライド", icon: "copy", onSelect: () => duplicateRide(rideId) },
        { label: "削除", description: "確認してから削除します", icon: "trash-2", danger: true, onSelect: () => confirmDangerAction("ライドを削除", `${ride?.title || "このライド"} を削除します。この操作は元に戻せません。`, "削除する", () => deleteRide(rideId)) },
      ], "ライドの操作");
    }
    if (event.target.closest(".js-ride-duplicate")) return duplicateRide(rideDetail?.dataset.rideId);
    if (event.target.closest(".js-ride-delete-confirm")) {
      const rideId = rideDetail?.dataset.rideId;
      const ride = collectRideData().find((item) => item.id === rideId);
      return confirmDangerAction("ライドを削除", `${ride?.title || "このライド"} を削除します。この操作は元に戻せません。`, "削除する", () => deleteRide(rideId));
    }
    const rideDelete = event.target.closest(".js-ride-delete");
    if (rideDelete) return deleteRide(rideDelete.dataset.rideId);

    if (event.target.closest(".js-cost-search-clear")) {
      const searchInput = phone.querySelector('.screen[data-screen="costs"] .cost-search input');
      if (searchInput) searchInput.value = "";
      return setCostView(costViewFilter);
    }
    if (event.target.closest(".js-cost-filters-clear")) {
      const searchInput = phone.querySelector('.screen[data-screen="costs"] .cost-search input');
      if (searchInput) searchInput.value = "";
      resetCostRecordFilters();
      return setCostView("all");
    }
    const costFilterRemove = event.target.closest("[data-cost-filter-remove]");
    if (costFilterRemove) {
      const filter = costFilterRemove.dataset.costFilterRemove;
      if (filter === "bike") costViewFilter = "all";
      if (filter === "category") costRecordCategoryFilter = "all";
      if (filter === "part") costRecordFilters.part = "all";
      if (filter === "month") {
        costRecordFilters.month = 0;
        selectedCostOverviewMonth = null;
      }
      if (filter === "amount") {
        costRecordFilters.min = "";
        costRecordFilters.max = "";
      }
      return setCostView(costViewFilter);
    }
    if (event.target.closest(".js-cost-filter-trigger")) return openCostRecordFilterSheet();
    if (event.target.closest(".js-cost-sort")) {
      const order = ["date-desc", "date-asc", "amount-desc", "amount-asc"];
      costRecordSort = order[(order.indexOf(costRecordSort) + 1) % order.length];
      const button = event.target.closest(".js-cost-sort");
      button.setAttribute("aria-label", `並び替え：${costRecordSort === "date-desc" ? "新しい順" : "金額が高い順"}`);
      return setCostView(costViewFilter);
    }
    const costFilterChoice = event.target.closest("[data-cost-filter-choice]");
    if (costFilterChoice) {
      const group = costFilterChoice.dataset.costFilterChoice;
      costFilterChoice.closest(".cost-filter-options")?.querySelectorAll("[data-cost-filter-choice]").forEach((button) => {
        button.classList.toggle("active", button === costFilterChoice);
        button.setAttribute("aria-pressed", String(button === costFilterChoice));
      });
      costFilterChoice.closest(".cost-filter-sheet-body")?.setAttribute(`data-${group}`, costFilterChoice.dataset.value || "all");
      updateCostFilterPreview(costFilterChoice.closest(".cost-filter-sheet-body"));
      return;
    }
    if (event.target.closest(".js-cost-filter-reset")) {
      const sheet = event.target.closest(".cost-filter-sheet-body");
      sheet?.querySelectorAll('[data-cost-filter-choice="category"]').forEach((button) => button.classList.toggle("active", button.dataset.value === "all"));
      sheet?.querySelectorAll('[data-cost-filter-choice="bike"]').forEach((button) => button.classList.toggle("active", button.dataset.value === "all"));
      sheet?.setAttribute("data-category", "all");
      sheet?.setAttribute("data-bike", "all");
      sheet?.setAttribute("data-part", "all");
      sheet?.setAttribute("data-month", "0");
      sheet?.querySelectorAll('[data-cost-filter-choice="part"]').forEach((button) => button.classList.toggle("active", button.dataset.value === "all"));
      sheet?.querySelectorAll('[data-cost-filter-choice="month"]').forEach((button) => button.classList.toggle("active", button.dataset.value === "0"));
      sheet?.querySelectorAll("[data-cost-filter-choice]").forEach((button) => button.setAttribute("aria-pressed", String(button.classList.contains("active"))));
      sheet?.querySelectorAll('[name="costMin"], [name="costMax"]').forEach((input) => { input.value = ""; });
      updateCostFilterPreview(sheet);
      return;
    }
    if (event.target.closest(".js-cost-filter-apply")) {
      const sheet = event.target.closest(".cost-filter-sheet-body");
      const filters = costFilterStateFromSheet(sheet);
      if (filters.min && filters.max && Number(filters.min) > Number(filters.max)) return updateCostFilterPreview(sheet);
      costRecordCategoryFilter = filters.category;
      costViewFilter = filters.bike;
      costRecordFilters.part = filters.part;
      costRecordFilters.month = filters.month;
      costRecordFilters.min = filters.min;
      costRecordFilters.max = filters.max;
      closeAllSheets();
      return setCostView(costViewFilter);
    }
    const costFilter = event.target.closest("[data-cost-filter]");
    if (costFilter) return setCostView(costFilter.dataset.costFilter);
    const costRecordCategory = event.target.closest("[data-cost-record-category]");
    if (costRecordCategory) {
      costRecordCategoryFilter = costRecordCategory.dataset.costRecordCategory || "all";
      costRecordFilters = { part: "all", min: "", max: "", month: 0 };
      costSection = "records";
      return setCostView(costViewFilter);
    }
    const costRecordBike = event.target.closest("[data-cost-record-bike]");
    if (costRecordBike) {
      costViewFilter = costRecordBike.dataset.costRecordBike || "all";
      costRecordCategoryFilter = "all";
      costRecordFilters = { part: "all", min: "", max: "", month: 0 };
      costSection = "records";
      return setCostView(costViewFilter);
    }
    const costRecordPart = event.target.closest("[data-cost-record-part]");
    if (costRecordPart) {
      costRecordCategoryFilter = "all";
      costRecordFilters = { part: "all", min: "", max: "", month: 0 };
      costRecordFilters.part = costRecordPart.dataset.costRecordPart || "all";
      costSection = "records";
      return setCostView(costViewFilter);
    }
    const breakdownTab = event.target.closest("[data-cost-breakdown]");
    if (breakdownTab) {
      costBreakdownMode = breakdownTab.dataset.costBreakdown || "bike";
      return setCostView(costViewFilter);
    }
    const costSectionTab = event.target.closest("[data-cost-section]");
    if (costSectionTab) {
      return setCostSection(costSectionTab.dataset.costSection || "overview");
    }
    const costAnalysisButton = event.target.closest("[data-cost-analysis]");
    if (costAnalysisButton) {
      costSection = "analysis";
      costAnalysisView = costAnalysisButton.dataset.costAnalysis || "menu";
      if (costAnalysisView === "monthly" && !selectedCostMonth) selectedCostMonth = Number(todayISO().slice(5, 7));
      return setCostView(costViewFilter);
    }
    const costMonthButton = event.target.closest("[data-cost-month]");
    if (costMonthButton) {
      const clickedMonth = Math.max(1, Math.min(12, Number(costMonthButton.dataset.costMonth) || Number(todayISO().slice(5, 7))));
      selectedCostMonth = costAnalysisView === "monthly" && selectedCostMonth === clickedMonth ? null : clickedMonth;
      costSection = phone.querySelector('[data-cost-pane="analysis"]') ? "analysis" : "overview";
      costAnalysisView = "monthly";
      return setCostView(costViewFilter);
    }
    if (event.target.closest("[data-cost-analysis-back]")) {
      costAnalysisView = "menu";
      return setCostView(costViewFilter);
    }
    const costOverviewMonthButton = event.target.closest("[data-cost-overview-month]");
    if (costOverviewMonthButton) {
      const clickedMonth = Math.max(1, Math.min(12, Number(costOverviewMonthButton.dataset.costOverviewMonth) || Number(todayISO().slice(5, 7))));
      costRecordFilters.month = clickedMonth;
      selectedCostOverviewMonth = clickedMonth;
      costSection = "records";
      return setCostView(costViewFilter);
    }
    if (event.target.closest("[data-cost-mode-menu]")) {
      costChartModeMenuOpen = !costChartModeMenuOpen;
      costSection = "overview";
      costAnalysisView = "menu";
      return setCostView(costViewFilter);
    }
    const costMode = event.target.closest("[data-cost-mode]");
    if (costMode) {
      costViewMode = costMode.dataset.costMode || "monthly";
      costChartModeMenuOpen = false;
      return setCostView(costViewFilter);
    }
    const costYear = event.target.closest("[data-cost-year]");
    if (costYear) {
      const currentYear = Number(todayISO().slice(0, 4));
      costViewYear = Math.min(currentYear, costViewYear + Number(costYear.dataset.costYear || 0));
      const latestMonth = costViewYear === currentYear ? Number(todayISO().slice(5, 7)) : 12;
      if (Number(costRecordFilters.month) > latestMonth) costRecordFilters.month = 0;
      selectedCostOverviewMonth = null;
      return setCostView(costViewFilter);
    }
    const historyFilter = event.target.closest("[data-history-filter]");
    if (historyFilter) {
      detailHistoryFilter = historyFilter.dataset.historyFilter || "all";
      return renderDetailHistory(currentBikeId);
    }
    const historyCard = event.target.closest("[data-history-id]");
    if (historyCard) return openDetailHistorySheet(historyCard.dataset.historyId);
    const historyRide = event.target.closest(".js-history-open-ride");
    if (historyRide) {
      closeAllSheets();
      return openRideDetailSheet(historyRide.dataset.rideId);
    }
    const historyPart = event.target.closest(".js-history-open-part");
    if (historyPart) {
      closeAllSheets();
      return openPartDetailSheet(historyPart.dataset.partId);
    }
    const saleStatus = event.target.closest("[data-sale-status]");
    if (saleStatus) {
      const nextStatus = saleStatus.dataset.saleStatus;
      if (nextStatus === "sold") return openSoldSheet();
      const sale = saleDataForBike(currentBikeId);
      sale.status = nextStatus || "not_considered";
      if (bikes[currentBikeId]?.status === "sold") {
        bikes[currentBikeId].status = sale.previousBikeStatus?.status || "";
        bikes[currentBikeId].statusClass = sale.previousBikeStatus?.statusClass || "muted";
      }
      saveSaleData(currentBikeId, { refreshHome: true });
      renderSaleTab(currentBikeId);
      return showToast("売却準備ステータスを更新しました");
    }
    const saleCheck = event.target.closest("[data-sale-check]");
    if (saleCheck) {
      const sale = saleDataForBike(currentBikeId);
      const key = saleCheck.dataset.saleCheck;
      sale.checklist[key] = !sale.checklist[key];
      saveSaleData();
      renderSaleTab(currentBikeId);
      return;
    }
    const saleAccessory = event.target.closest("[data-sale-accessory]");
    if (saleAccessory) {
      const sale = saleDataForBike(currentBikeId);
      const key = saleAccessory.dataset.saleAccessory;
      sale.accessories[key] = !sale.accessories[key];
      saveSaleData();
      renderSaleTab(currentBikeId);
      return;
    }
    const saleCustomAccessory = event.target.closest("[data-sale-custom-accessory]");
    if (saleCustomAccessory) {
      const deleteTarget = event.target.closest("[data-sale-delete-accessory]");
      const sale = saleDataForBike(currentBikeId);
      const id = saleCustomAccessory.dataset.saleCustomAccessory;
      if (deleteTarget) sale.customAccessories = sale.customAccessories.filter((item) => item.id !== id);
      else {
        const item = sale.customAccessories.find((entry) => entry.id === id);
        if (item) item.checked = item.checked === false;
      }
      saveSaleData();
      renderSaleTab(currentBikeId);
      return;
    }
    if (event.target.closest(".js-sale-add-accessory")) {
      const input = phone.querySelector(".js-sale-accessory-label");
      const label = input?.value.trim();
      if (!label) return;
      const sale = saleDataForBike(currentBikeId);
      sale.customAccessories.push({ id: `acc-${Date.now()}`, label, checked: true });
      saveSaleData();
      renderSaleTab(currentBikeId);
      return;
    }
    if (event.target.closest(".js-sale-add-issue")) {
      const text = phone.querySelector(".js-sale-issue-text")?.value.trim();
      const severity = phone.querySelector(".js-sale-issue-severity")?.value || "note";
      if (!text) return;
      const sale = saleDataForBike(currentBikeId);
      sale.issues.push({ id: `issue-${Date.now()}`, severity, text });
      saveSaleData();
      renderSaleTab(currentBikeId);
      return;
    }
    const saleDeleteIssue = event.target.closest("[data-sale-delete-issue]");
    if (saleDeleteIssue) {
      const sale = saleDataForBike(currentBikeId);
      sale.issues = sale.issues.filter((item) => item.id !== saleDeleteIssue.dataset.saleDeleteIssue);
      saveSaleData();
      renderSaleTab(currentBikeId);
      return;
    }
    if (event.target.closest(".js-sale-open-sold")) return openSoldSheet();
    if (event.target.closest(".js-sale-save-sold")) {
      const sheet = event.target.closest(".bottom-sheet");
      const data = Object.fromEntries([...sheet.querySelectorAll("input, textarea")].map((field) => [field.name, field.value.trim()]));
      const sale = saleDataForBike(currentBikeId);
      if (bikes[currentBikeId]?.status !== "sold") {
        sale.previousBikeStatus = {
          status: bikes[currentBikeId]?.status || "",
          statusClass: bikes[currentBikeId]?.statusClass || "muted",
        };
      }
      sale.status = "sold";
      sale.sold = { priceJPY: data.priceJPY || "", date: data.date || todayISO(), memo: data.memo || "" };
      if (bikes[currentBikeId]) {
        bikes[currentBikeId].status = "sold";
        bikes[currentBikeId].statusClass = "muted";
      }
      saveSaleData(currentBikeId, { refreshHome: true });
      closeAllSheets();
      renderSaleTab(currentBikeId);
      return showToast("売却済みとして記録しました");
    }
    if (event.target.closest(".js-sale-copy-listing")) {
      const text = saleListingText(currentBikeId);
      navigator.clipboard?.writeText(text).then(() => showToast("出品文をコピーしました")).catch(() => showToast("コピーできませんでした"));
      return;
    }
    const detailTabLink = event.target.closest(".js-detail-tab-link");
    if (detailTabLink) return setDetailTab(detailTabLink.dataset.detailTabTarget);
    const detailTab = event.target.closest("[data-detail-tab]");
    if (detailTab) return setDetailTab(detailTab.dataset.detailTab);
    if (event.target.closest(".js-parts-manage")) return openDynamicSheet("parts-manage", "\u30d1\u30fc\u30c4\u7ba1\u7406", `
      <div class="sheet-actions action-stack">
        <button class="settings-row js-part-add" type="button"><i data-lucide="plus-circle"></i><div><h3>\u30d1\u30fc\u30c4\u3092\u8ffd\u52a0</h3><p>\u3053\u306e\u30d0\u30a4\u30af\u306b\u65b0\u3057\u3044\u30d1\u30fc\u30c4\u3092\u767b\u9332\u3057\u307e\u3059</p></div><i data-lucide="chevron-right"></i></button>
        ${PART_MORE_VIEW_MODES.map(([value, label]) => `<button class="settings-row" data-part-view="${value}" type="button"><i data-lucide="arrow-up-down"></i><div><h3>${label}</h3><p>\u8a73\u7d30\u306a\u4e26\u3073\u66ff\u3048</p></div><i data-lucide="chevron-right"></i></button>`).join("")}
        <button class="settings-row js-parts-edit-toggle" type="button"><i data-lucide="grip-vertical"></i><div><h3>${partsEditMode ? "\u7de8\u96c6\u30e2\u30fc\u30c9\u3092\u7d42\u4e86" : "\u4e26\u3073\u66ff\u3048\u7de8\u96c6"}</h3><p>\u7de8\u96c6\u30e2\u30fc\u30c9\u3067\u30cf\u30f3\u30c9\u30eb\u3092\u8868\u793a\u3057\u307e\u3059</p></div><i data-lucide="chevron-right"></i></button>
      </div>
    `, "action-menu-sheet");
    const partView = event.target.closest("[data-part-view]");
    if (partView) {
      partViewMode = partView.dataset.partView || "status";
      saveDetailParts();
      if (partView.closest(".bottom-sheet")) closeAllSheets();
      return renderPartsTab(currentBikeId);
    }
    if (event.target.closest(".js-parts-edit-toggle")) {
      partsEditMode = !partsEditMode;
      closeAllSheets();
      return renderPartsTab(currentBikeId);
    }
    if (event.target.closest(".js-part-add")) { closeAllSheets(); return openPartEditSheet(""); }
    const partEdit = event.target.closest(".js-part-edit");
    if (partEdit) { closeAllSheets(); return openPartEditSheet(partEdit.dataset.partId); }
    const partMenu = event.target.closest(".js-part-menu");
    if (partMenu) {
      const partId = partMenu.dataset.partId;
      const part = findDetailPart(partId);
      return openActionMenu([
        { label: "整備記録", description: part?.name || "このパーツ", icon: "wrench", onSelect: () => { closeSheet(); openPartMaintenanceRecord(partId); } },
        { label: "非表示", description: "一覧から隠します", icon: "eye-off", onSelect: () => hidePart(partId) },
        { label: "削除", description: "確認してから削除します", icon: "trash-2", danger: true, onSelect: () => confirmDeletePart(partId) },
      ], "パーツの操作");
    }
    const savePart = event.target.closest(".js-save-part-edit");
    if (savePart) return savePartEdit();
    const partReplace = event.target.closest(".js-part-replace");
    if (partReplace) { closeAllSheets(); return openPartReplacementSheet(partReplace.dataset.partId); }
    if (event.target.closest(".js-save-part-replace")) return savePartReplacement();
    const partMaintenance = event.target.closest(".js-part-maintenance-record");
    if (partMaintenance) { closeAllSheets(); return openPartMaintenanceRecord(partMaintenance.dataset.partId); }
    const partHide = event.target.closest(".js-part-hide");
    if (partHide) return hidePart(partHide.dataset.partId);
    const partDeleteConfirm = event.target.closest(".js-part-delete-confirm");
    if (partDeleteConfirm) return confirmDeletePart(partDeleteConfirm.dataset.partId);
    const deletePartButton = event.target.closest(".js-delete-part");
    if (deletePartButton) return deletePart(deletePartButton.dataset.partId);
    const partMove = event.target.closest(".js-part-move");
    if (partMove) return movePart(partMove.dataset.partId, Number(partMove.dataset.direction || -1));
    const partDetail = event.target.closest(".js-part-detail");
    if (partDetail) return openPartDetailSheet(partDetail.dataset.partId);
    const target = event.target.closest(".nav-target");
    if (!target) return;
    if (target.dataset.bike) setDetailBike(target.dataset.bike);
    if (target.dataset.target === "costs") setCostView(target.dataset.costBike || "all");
    if (target.dataset.target === "entry") return openRideEntry(null);
    setActiveScreen(target.dataset.target);
  });

  phone.addEventListener("change", (event) => {
    const customDate = event.target.closest(".js-custom-period-date");
    if (customDate) return setCustomPeriodDate(customDate.dataset.bound, customDate.value);
    const customWheel = event.target.closest(".js-custom-period-wheel");
    if (customWheel) return syncCustomPeriodFromWheel(customWheel.dataset.bound);
    const bikePhotoFile = event.target.closest(".js-bike-photo-file");
    if (bikePhotoFile) return readBikePhotoFile(bikePhotoFile);
    const albumFile = event.target.closest(".js-album-file");
    if (albumFile) {
      addAlbumPhotos(albumFile.files);
      albumFile.value = "";
      return;
    }
    const costReceiptFile = event.target.closest(".js-cost-receipt-file");
    if (costReceiptFile) return readCostReceiptFile(costReceiptFile);
    const input = event.target.closest(".js-backup-file");
    if (!input) return;
    importBackup(input.files?.[0]);
    input.value = "";
  });

  phone.addEventListener("scroll", (event) => {
    const column = event.target.closest?.(".js-cycle-wheel-column");
    if (!column) return;
    const picker = column.closest(".js-cycle-wheel-picker");
    syncCycleWheelFromScroll(picker);
    clearTimeout(picker._cycleWheelSnapTimer);
    picker._cycleWheelSnapTimer = setTimeout(() => {
      syncCycleWheelSelection(picker, picker.querySelector(".js-maintenance-cycle-value")?.value, true);
    }, 120);
  }, true);

  phone.addEventListener("input", (event) => {
    const bikePhotoZoom = event.target.closest(".js-bike-photo-zoom");
    if (bikePhotoZoom) return setBikePhotoCropZoom(bikePhotoZoom.value);
    if (event.target.closest(".js-ride-search")) renderRideList();
    if (event.target.closest(".cost-search input")) setCostView(costViewFilter);
    const costFilterAmount = event.target.closest('.cost-filter-sheet [name="costMin"], .cost-filter-sheet [name="costMax"]');
    if (costFilterAmount) updateCostFilterPreview(costFilterAmount.closest(".cost-filter-sheet-body"));
    if (event.target.closest('[data-screen="entry"] input, [data-screen="entry"] textarea')) updateEntrySummary();
    const saleField = event.target.closest("[data-sale-field]");
    if (saleField) {
      const sale = saleDataForBike(currentBikeId);
      sale[saleField.dataset.saleField] = saleField.value;
      saveSaleData();
      refreshSalePreview();
    }
  });

  phone.addEventListener("search", (event) => {
    if (event.target.closest(".js-ride-search")) renderRideList();
    if (event.target.closest(".cost-search input")) setCostView(costViewFilter);
  });

  phone.addEventListener("input", (event) => {
    const search = event.target.closest(".js-album-search");
    if (!search) return;
    albumSearch = search.value.trim();
    renderAlbum();
  });

  phone.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".js-bike-photo-crop-frame")) return startBikePhotoCropDrag(event);
    if (startMainTabSwipe(event)) return;
    if (startCostSwipe(event)) return;
    const detailScreen = event.target.closest('[data-screen="detail"].active');
    const startedOnDetailTabs = Boolean(event.target.closest(".detail-tabs"));
    const isInteractive = event.target.closest("button, a, input, select, textarea, .bottom-sheet, .modal-backdrop") && !startedOnDetailTabs;
    if (detailScreen && !isInteractive) {
      const currentTab = phone.querySelector(".detail-tabs .active")?.dataset.detailTab || "overview";
      detailSwipe = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        startIndex: Math.max(0, DETAIL_TAB_ORDER.indexOf(currentTab)),
        target: event.target instanceof Element ? event.target : detailScreen,
        moved: false,
        captured: false,
      };
    }
    const handle = event.target.closest(".js-reorder-handle");
    if (!handle) return;
    const row = handle.closest(".reorder-item");
    const list = handle.closest(".reorder-list");
    if (!row || !list) return;
    event.preventDefault();
    handle.setPointerCapture?.(event.pointerId);
    const rowRect = row.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const doneButton = list.querySelector(".js-close-sheet");
    const doneRect = doneButton?.getBoundingClientRect();
    const maxBottom = doneRect ? Math.min(doneRect.top - 8, listRect.bottom) : listRect.bottom;
    const ghost = row.cloneNode(true);
    ghost.classList.add("reorder-drag-ghost");
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${rowRect.left}px`,
      top: `${rowRect.top}px`,
      width: `${rowRect.width}px`,
      height: `${rowRect.height}px`,
      zIndex: "2000",
      pointerEvents: "none",
      transition: "none",
      transform: "translate3d(0, 0, 0)",
      willChange: "transform",
    });
    document.body.appendChild(ghost);
    const placeholder = document.createElement("article");
    placeholder.className = "reorder-placeholder";
    placeholder.style.height = `${rowRect.height}px`;
    list.insertBefore(placeholder, row);
    row.classList.add("dragging");
    list.classList.add("is-dragging");
    const originalStyle = row.getAttribute("style") || "";
    Object.assign(row.style, {
      display: "none",
    });
    reorderDrag = {
      pointerId: event.pointerId,
      row,
      list,
      placeholder,
      ghost,
      moved: false,
      originalStyle,
      initialTop: rowRect.top,
      grabOffsetY: event.clientY - rowRect.top,
      minTop: listRect.top,
      maxTop: Math.max(listRect.top, maxBottom - rowRect.height),
      minY: listRect.top,
      maxY: maxBottom,
    };
  });
  phone.addEventListener("pointermove", (event) => {
    moveBikePhotoCrop(event);
    updateMainTabSwipe(event);
    updateCostSwipe(event);
    updateDetailSwipePreview(event);
    moveDraggedBike(event);
  });
  phone.addEventListener("pointerrawupdate", (event) => {
    if (!mainTabSwipe || mainTabSwipe.pointerId !== event.pointerId) return;
    const coalescedEvents = event.getCoalescedEvents?.();
    const latestEvent = coalescedEvents?.length ? coalescedEvents[coalescedEvents.length - 1] : event;
    if (!Number.isFinite(latestEvent.clientX) || !Number.isFinite(latestEvent.clientY)) return;
    mainTabSwipe.lastX = latestEvent.clientX;
    mainTabSwipe.lastY = latestEvent.clientY;
  }, { passive: true });
  phone.addEventListener("pointerup", (event) => {
    finishBikePhotoCropDrag(event);
    finishMainTabSwipe(event);
    finishCostSwipe(event);
    if (detailSwipe?.pointerId === event.pointerId) {
      const dx = event.clientX - detailSwipe.x;
      const dy = event.clientY - detailSwipe.y;
      const tabs = phone.querySelector(".detail-tabs");
      const width = Math.max(1, tabs?.getBoundingClientRect().width || phone.clientWidth || 1);
      const swipeThreshold = Math.min(110, Math.max(56, width * 0.18));
      if (detailSwipe.moved) {
        suppressMainTabClickUntil = performance.now() + 450;
        suppressMainTabClickTarget = detailSwipe.target;
      }
      if (Math.abs(dx) >= swipeThreshold && Math.abs(dx) > Math.abs(dy) * 1.15) {
        shiftDetailTab(dx < 0 ? 1 : -1);
      } else {
        resetDetailSwipePreview();
      }
      if (phone.hasPointerCapture?.(event.pointerId)) phone.releasePointerCapture(event.pointerId);
      detailSwipe = null;
    }
    finishReorderDrag(event);
  });
  phone.addEventListener("pointercancel", (event) => {
    finishBikePhotoCropDrag(event);
    finishMainTabSwipe(event);
    finishCostSwipe(event, true);
    if (detailSwipe?.pointerId === event.pointerId) {
      resetDetailSwipePreview();
      if (phone.hasPointerCapture?.(event.pointerId)) phone.releasePointerCapture(event.pointerId);
      detailSwipe = null;
    }
    finishReorderDrag(event);
  });

  [...phone.querySelectorAll(".condition")]
    .filter((button) => !button.closest('[data-screen="entry"]'))
    .forEach((button) => button.addEventListener("click", () => button.classList.toggle("active")));
  setupMaintenanceFilter();
  window.matchMedia?.("(prefers-color-scheme: light)").addEventListener?.("change", () => {
    if (themeMode === "system") applyTheme("system");
  });
  window.addEventListener("resize", () => requestAnimationFrame(updateFilterChipRows));
  window.addEventListener("resize", scheduleBikeFilterLayout);
  loadAppData();
  saveAppData();
  if (!phone.classList.contains("story-phone")) {
    saveAutomaticBackup("daily");
    window.addEventListener("storage", (event) => {
      if (event.key !== DATA_SAVED_AT_KEY || !event.newValue) return;
      loadAppData();
      if (!bikes[currentBikeId]) currentBikeId = preferredBikeId;
      redrawAppData();
    });
    window.addEventListener("pagehide", () => {
      saveAppData();
      saveAutomaticBackup("daily");
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        saveAppData();
        saveAutomaticBackup("daily");
      }
    });
  }
  attachDeviceNotificationListener();
  applyTheme(themeMode);
  updateGarageNameDisplay();
  updateNotificationSettingsUi();
  refreshBikeCards();
  updateEntryBikeChoice();
  initializeCustomPeriodFilters();
  resetRideViewFilters();
  setCostView("all");
  applyUnitDisplays();
  refreshStravaSettingsRows();
  [...phone.querySelectorAll(".screen")].forEach((screen) => screen.classList.remove("active"));
  setActiveScreen(initialTarget, { track: false, replaceHistory: true });
  window.lucide?.createIcons();
}

function buildStoryboard() {
  const appShell = document.querySelector(".app-shell");
  const prototype = document.querySelector(".phone");
  if (!appShell || !prototype || window.innerWidth < 1120) {
    const initialTarget = location.hash.replace("#", "") || "garage";
    if (prototype) setupPhone(prototype, initialTarget);
    return;
  }
  const storyboard = document.createElement("div");
  storyboard.className = "storyboard six-up";
  storyboardScreens.forEach(({ target, label }) => {
    const panel = document.createElement("article");
    panel.className = "story-panel";
    const title = document.createElement("h2");
    title.className = "story-title";
    title.textContent = label;
    const clone = prototype.cloneNode(true);
    clone.classList.add("story-phone");
    panel.append(title, clone);
    storyboard.append(panel);
    setupPhone(clone, target);
  });
  prototype.remove();
  appShell.append(storyboard);
}

window.addEventListener("DOMContentLoaded", () => {
  buildStoryboard();
  window.lucide?.createIcons();
});
