(function () {
  const STORAGE_KEY = 'eve_matcha_master_v2';
  const BACKUP_TS_KEY = 'eve_matcha_last_backup_at';
  const THEME_KEY = 'eve_matcha_theme';
  const PALETTE_KEY = 'eve_matcha_palette';
  const LANG_KEY = 'eve_matcha_lang';
  const CLOUD_CFG_KEY = 'eve_matcha_cloud_cfg';
  const AUTO_SYNC_KEY = 'eve_matcha_autosync_v1';

  const E = window.EVE_MATCHA_ENGINE;
  const S = window.EVE_MATCHA_STORAGE;
  const I18N = window.EVE_MATCHA_I18N || { translateText: (s) => s, applyI18nToDom: () => {} };
  const esc = E.escapeHtml;

  const SAFE_PHOTO_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i;
  function isSafePhotoDataUrl(url) {
    const s = String(url || '').trim();
    return s.length > 0 && s.length <= 500000 && SAFE_PHOTO_DATA_URL_RE.test(s);
  }

  let _uidSeq = 0;
  function makeUniqueId(prefix = 'id') {
    _uidSeq = (_uidSeq + 1) % 1000000;
    const rand = Math.random().toString(36).slice(2, 6);
    return `${prefix}_${Date.now()}_${_uidSeq.toString(36)}_${rand}`;
  }

  const DEFAULT_SETTINGS = {
    profileName: 'EVE MATCHA',
    lang: 'th',
    theme: 'kyoto',
    currency: 'THB',
    thbPer100Jpy: 22.5,
    thbPerUsd: 34.5,
    timerSound: true,
    isDemoMode: false,
    gramsPerCup: 4,
    reorderThresholdG: 200,
    milkCostThb: 12.06,
    coconutCostThb: 15.50,
    cafeMinThb: 130,
    cafeMaxThb: 180,
    cafeAvgThb: 155,
    maxOpenTins: 2,
    cupsPerDay: 1,
    freshnessDays: 60,
    caffeineCapMg: 300,
    cutoffHour: 15,
    hideEmptyTins: false
  };

  const DEFAULT_WISHLIST = [
    { id: 'w1', brand: 'Marukyu Koyamaen', model: '', channel: 'Shopee', priceThb: '', grams: 40, url: '', note: '' },
    { id: 'w2', brand: 'Yamamasa Koyamaen', model: '', channel: 'TikTok Shop', priceThb: '', grams: 30, url: '', note: '' },
    { id: 'w3', brand: 'Ippodo Tea', model: '', channel: 'Japan', priceThb: '', grams: 30, url: '', note: '' }
  ];

  const DEFAULT_INVENTORY = [
    { id: 'm1', name: 'Peace Matcha Plus', tier: 'Daily Driver', origin: 'Blend/Other', channel: 'Shopee', grams: 100, initialGrams: 100, paidThb: 565.59, bbf: '2027-01-15', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm2', name: 'Renana Yame', tier: 'Daily Driver', origin: 'Yame', channel: 'Shopee', grams: 80, initialGrams: 80, paidThb: 557.00, bbf: '2027-01-20', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm3', name: 'Peace Matcha Prime', tier: 'Daily Driver', origin: 'Blend/Other', channel: 'Shopee', grams: 80, initialGrams: 80, paidThb: 662.50, bbf: '2027-02-01', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm4', name: 'KCI Kiwami', tier: 'Daily Driver', origin: 'Yame', channel: 'Shopee', grams: 160, initialGrams: 160, paidThb: 1342.41, bbf: '2027-02-10', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm5', name: 'Morihan Matsunosono', tier: 'Mid-Premium', origin: 'Uji', channel: 'Shopee', grams: 40, initialGrams: 40, paidThb: 371.00, bbf: '2027-01-10', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm6', name: 'Morikawa Maromi', tier: 'Mid-Premium', origin: 'Yame', channel: 'Shopee', grams: 30, initialGrams: 30, paidThb: 367.47, bbf: '2027-02-15', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm7', name: 'GOOD CHA YUA', tier: 'Mid-Premium', origin: 'Yame', channel: 'TikTok Shop', grams: 30, initialGrams: 30, paidThb: 381.27, bbf: '2027-02-20', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm8', name: 'Vismores MIYABI', tier: 'Mid-Premium', origin: 'Uji', channel: 'Shopee', grams: 30, initialGrams: 30, paidThb: 384.00, bbf: '2027-02-28', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm9', name: 'Fukuo Y8 Shinju Yame', tier: 'Mid-Premium', origin: 'Yame', channel: 'Shopee', grams: 60, initialGrams: 60, paidThb: 835.73, bbf: '2027-03-15', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' } },
    { id: 'm10', name: 'Kanbayashi Ayano', tier: 'Tasting / Special', origin: 'Uji', channel: 'Shopee', grams: 40, initialGrams: 40, paidThb: 578.00, bbf: '2027-01-25', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Usucha (ชงใส)', note: '' } },
    { id: 'm11', name: 'Midocha MOMO', tier: 'Tasting / Special', origin: 'Yame', channel: 'TikTok Shop', grams: 30, initialGrams: 30, paidThb: 513.00, bbf: '2027-02-18', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Usucha (ชงใส)', note: '' } },
    { id: 'm12', name: 'Peace First Flush Purist', tier: 'Tasting / Special', origin: 'Uji', channel: 'Shopee', grams: 30, initialGrams: 30, paidThb: 610.00, bbf: '2027-01-30', status: 'sealed', openedAt: null, note: '', tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Usucha (ชงใส)', note: '' } }
  ];

  const DEFAULT_RECIPES = [
    { id: 'r1', name: 'Usucha (ชงใสดั้งเดิม)', category: 'pure', grams: 2, waterMl: 75, temp: '80°C', whiskSec: 25, tierFit: 'Tasting / Special', steps: ['ร่อนผงมัทฉะ 2g ลงชาม Chawan', 'เติมน้ำอุ่น 80°C ปริมาณ 75ml', 'ตีด้วย Chasen รูปตัว W/M เร็วๆ 25 วินาทีจนเกิดโฟมละเอียด', 'ยกดื่มทันทีเพื่อรับกลิ่นและอูมามิเต็มที่'] },
    { id: 'r2', name: 'Koicha (ชงข้นพิธีการ)', category: 'pure', grams: 4, waterMl: 30, temp: '78°C', whiskSec: 30, tierFit: 'Tasting / Special', steps: ['ร่อนผงมัทฉะเกรดพิธีการ 4g', 'เติมน้ำ 78°C เพียง 30ml', 'คนนวดช้าๆ ให้เนื้อเนียนข้นเหมือนช็อกโกแลตละลาย (ไม่ตีให้เกิดฟอง)'] },
    { id: 'r3', name: 'Iced Matcha Latte (ลาเต้เย็นมาตรฐานคาเฟ่)', category: 'latte', grams: 4, waterMl: 35, temp: '80°C', whiskSec: 30, tierFit: 'Daily Driver', steps: ['ร่อนมัทฉะ 4g ตีกับน้ำ 80°C 35ml นาน 30 วินาที', 'ใส่น้ำแข็งเต็มแก้ว เทส่วนผสมนมสด 120–140ml', 'ค่อยๆ รินช็อตมัทฉะด้านบนเพื่อแยกชั้นสวย'] },
    { id: 'r4', name: 'Cold-Whisked Matcha Latte (ตีเย็นไม่ใช้น้ำร้อน)', category: 'latte', grams: 3, waterMl: 40, temp: 'นมเย็น', whiskSec: 40, tierFit: 'Mid-Premium', steps: ['ร่อนผงมัทฉะ 3g ลงชามแห้ง', 'เติมนมเย็น 40ml แล้วตีด้วย Chasen 40 วินาที (ลดความขมและดึงความนุ่ม)', 'เทลงแก้วน้ำแข็งที่มีนมอีก 100ml'] },
    { id: 'r5', name: 'Coconut Matcha (มัทฉะน้ำมะพร้าวแยกชั้น)', category: 'refresh', grams: 4, waterMl: 35, temp: '80°C', whiskSec: 30, tierFit: 'Daily Driver', steps: ['ตีผงมัทฉะ 4g กับน้ำอุ่น 35ml ให้เข้มข้น', 'เทน้ำมะพร้าวน้ำหอมสด 150ml ลงแก้วน้ำแข็ง', 'รินช็อตมัทฉะช้าๆ บนน้ำแข็งเพื่อแยกชั้นสีเขียว-ใส'] },
    { id: 'r6', name: 'Coconut Cloud / Einspanner (ครีมคลาวด์)', category: 'refresh', grams: 4, waterMl: 20, temp: '80°C', whiskSec: 30, tierFit: 'Mid-Premium', steps: ['ตีผงมัทฉะ 4g กับน้ำอุ่น 20ml พักไว้', 'ตีวิปครีม+นมเย็นเล็กน้อยกับมัทฉะจนฟูเป็นครีม', 'เททับบนน้ำมะพร้าวสดเย็นจัด'] },
    { id: 'r7', name: 'Yuzu Matcha Tonic (ยูซุมัทฉะโทนิคซ่า)', category: 'refresh', grams: 3, waterMl: 30, temp: '78°C', whiskSec: 25, tierFit: 'Mid-Premium', steps: ['ใส่ไซรัปยูซุ 25ml ลงก้นแก้วตามด้วยน้ำแข็งและโทนิค 120ml', 'ตีมัทฉะ 3g กับน้ำ 30ml แล้วรินท็อปด้านบนเบาๆ'] },
    { id: 'r8', name: 'Strawberry Matcha Latte (สตรอว์เบอร์รีมัทฉะ)', category: 'latte', grams: 3, waterMl: 40, temp: '80°C', whiskSec: 30, tierFit: 'Daily Driver', steps: ['ใส่ซอสสตรอว์เบอร์รี 30ml ก้นแก้ว ตามด้วยน้ำแข็งและนม 120ml', 'ตีมัทฉะ 3g กับน้ำ 40ml รินปิดชั้นบนสุดเป็น 3 สี'] },
    { id: 'r9', name: 'Dirty Matcha (มัทฉะเอสเปรสโซ่)', category: 'latte', grams: 3, waterMl: 40, temp: '80°C', whiskSec: 30, tierFit: 'Daily Driver', steps: ['ชงมัทฉะ 3g + น้ำ 40ml เทผสมนม 120ml บนน้ำแข็ง', 'ท็อปด้วยเอสเปรสโซ่ 1 ช็อตด้านบน'] }
  ];

  const DEFAULT_NOTES = [
    'Shopee คุ้มกว่า TikTok Shop เฉลี่ย ~฿5/กรัม เพราะใช้โค้ดส่วนลดร่วมกับคอยน์ได้มากกว่า',
    'พอร์ตเอนเอียงไปทาง Yame (55%) โทนถั่วนัตตี้ เหมาะกับลาเต้มาก',
    'ชงเองประหยัดกว่าคาเฟ่เฉลี่ย ฿75 – ฿125 ต่อแก้ว',
    'ยังไม่เปิดเก็บช่องฟรีซได้ 1 ปี (พักให้หายเย็นก่อนเปิด) • เปิดแล้วเก็บตู้เย็นธรรมดาได้ 1–2 เดือน'
  ];

  const AXES = [
    { key: 'aroma', label: 'Aroma (กลิ่นหอม)' },
    { key: 'umami', label: 'Umami (อูมามิ)' },
    { key: 'sweetness', label: 'Sweetness (ความหวาน)' },
    { key: 'bitterness', label: 'Bitterness (ความขม — ยิ่งน้อยยิ่งนุ่ม)' },
    { key: 'aftertaste', label: 'Aftertaste (อาฟเตอร์เทสต์)' }
  ];

  const TAB_TITLES = {
    overview: 'ภาพรวมพอร์ต',
    inventory: 'คลังมัทฉะ & คิว BBF',
    brew: 'สูตรชง, จับเวลา & เช็กดีล',
    tasting: 'แผนชิม 5 ด้าน & รูปแก้ว',
    wishlist: 'ลิสต์อยากลอง (Wishlist)',
    strategy: 'กลยุทธ์ & สูตรต้นทุน'
  };

  const TAB_TITLES_EN = {
    overview: 'Portfolio Overview',
    inventory: 'Inventory & BBF Queue',
    brew: 'Brew Studio, Timer & Deals',
    tasting: '5-Axis Tasting & Photos',
    wishlist: 'Wishlist & Encyclopedia',
    strategy: 'Strategy & Cost Formula'
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getPreservedUserPrefs() {
    const curSettings = (typeof state !== 'undefined' && state && state.settings) ? state.settings : null;
    let storedLang = curSettings?.lang;
    if (!storedLang) {
      try { storedLang = localStorage.getItem(LANG_KEY); } catch (e) {}
    }
    let storedTheme = curSettings?.theme;
    if (!storedTheme) {
      try { storedTheme = localStorage.getItem(PALETTE_KEY); } catch (e) {}
    }
    const validThemes = new Set((E.MATCHA_THEMES || []).map((t) => t.id));
    return {
      lang: storedLang === 'en' ? 'en' : 'th',
      theme: validThemes.has(storedTheme) ? storedTheme : 'kyoto',
      currency: ['THB', 'JPY', 'USD'].includes(String(curSettings?.currency || '').toUpperCase())
        ? String(curSettings.currency).toUpperCase()
        : 'THB',
      thbPer100Jpy: E.safeNum(curSettings?.thbPer100Jpy, DEFAULT_SETTINGS.thbPer100Jpy) > 0
        ? E.safeNum(curSettings?.thbPer100Jpy, DEFAULT_SETTINGS.thbPer100Jpy)
        : DEFAULT_SETTINGS.thbPer100Jpy,
      thbPerUsd: E.safeNum(curSettings?.thbPerUsd, DEFAULT_SETTINGS.thbPerUsd) > 0
        ? E.safeNum(curSettings?.thbPerUsd, DEFAULT_SETTINGS.thbPerUsd)
        : DEFAULT_SETTINGS.thbPerUsd
    };
  }

  function createDefaultState(profileName = 'EVE MATCHA', isDemoMode = false) {
    const prefs = getPreservedUserPrefs();
    return {
      inventory: clone(DEFAULT_INVENTORY).map(E.normalizeInventoryItem),
      recipes: clone(DEFAULT_RECIPES),
      settings: {
        ...clone(DEFAULT_SETTINGS),
        ...prefs,
        profileName: (profileName || 'EVE MATCHA').trim(),
        isDemoMode: Boolean(isDemoMode)
      },
      brewLogs: [],
      notes: clone(DEFAULT_NOTES),
      favorites: { daily: '', mid: '', special: '' },
      wishlist: clone(DEFAULT_WISHLIST),
      photos: []
    };
  }

  function createEmptyState(profileName = 'MY MATCHA') {
    const prefs = getPreservedUserPrefs();
    return {
      inventory: [],
      recipes: clone(DEFAULT_RECIPES),
      settings: {
        ...clone(DEFAULT_SETTINGS),
        ...prefs,
        profileName: (profileName || 'MY MATCHA').trim(),
        isDemoMode: false
      },
      brewLogs: [],
      notes: ['ยังไม่เปิดเก็บช่องฟรีซได้ 1 ปี (พักให้หายเย็นก่อนเปิด) • เปิดแล้วเก็บตู้เย็นธรรมดาได้ 1–2 เดือน'],
      favorites: { daily: '', mid: '', special: '' },
      wishlist: clone(DEFAULT_WISHLIST),
      photos: []
    };
  }

  let isFirstVisit = false;
  function loadInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.inventory)) {
          return {
            inventory: parsed.inventory.map(E.normalizeInventoryItem),
            recipes: Array.isArray(parsed.recipes) && parsed.recipes.length ? parsed.recipes : clone(DEFAULT_RECIPES),
            settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
            brewLogs: Array.isArray(parsed.brewLogs) ? parsed.brewLogs : [],
            notes: Array.isArray(parsed.notes) ? parsed.notes : clone(DEFAULT_NOTES),
            favorites: { daily: '', mid: '', special: '', ...(parsed.favorites || {}) },
            wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : clone(DEFAULT_WISHLIST),
            photos: Array.isArray(parsed.photos) ? parsed.photos : []
          };
        }
      }
    } catch (e) {}
    isFirstVisit = true;
    return createDefaultState('EVE MATCHA', false);
  }

  let state = null;
  state = loadInitialState();
  let activeTab = 'overview';
  let activeInventoryTagFilter = 'ALL';
  let selectedRecipeId = state.recipes[0]?.id || 'r1';
  let selectedTastingMatchaId = '';
  let selectedMood = 'nutty';
  let showAllBrewLogs = false;
  let initialGramsManuallyEdited = false;
  let usingIndexedDbForPhotos = true;
  const openModalStack = [];

  function isAnyModalOpen() {
    return openModalStack.length > 0;
  }

  function focusIntoModal(modalEl) {
    if (!modalEl) return;
    const focusable = modalEl.querySelector(
      'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    );
    if (focusable && typeof focusable.focus === 'function') {
      try { focusable.focus({ preventScroll: true }); } catch (e) { focusable.focus(); }
      return;
    }
    if (!modalEl.hasAttribute('tabindex')) modalEl.setAttribute('tabindex', '-1');
    if (typeof modalEl.focus === 'function') {
      try { modalEl.focus({ preventScroll: true }); } catch (e) { modalEl.focus(); }
    }
  }

  function openModal(id) {
    const modalEl = document.getElementById(id);
    if (!modalEl) return false;
    const openerEl = (document.activeElement && document.activeElement !== document.body)
      ? document.activeElement
      : null;
    const existingIdx = openModalStack.findIndex((entry) => entry.id === id);
    if (existingIdx !== -1) {
      openModalStack.splice(existingIdx, 1);
    }
    if (openModalStack.length === 0 && document.body) {
      document.body.classList.add('overflow-hidden');
    }
    openModalStack.push({ id, openerEl });
    modalEl.style.zIndex = String(50 + openModalStack.length);
    modalEl.classList.remove('hidden');
    if (isEn()) {
      isApplyingLang = true;
      try { I18N.applyI18nToDom(modalEl, 'en'); } finally { isApplyingLang = false; }
    }
    focusIntoModal(modalEl);
    return true;
  }

  function closeModal(id, { restoreFocus = true } = {}) {
    const modalEl = document.getElementById(id);
    if (modalEl) {
      modalEl.classList.add('hidden');
      modalEl.style.zIndex = '';
    }
    if (id === 'exportPosterModal' && typeof cleanupPosterPreview === 'function') {
      cleanupPosterPreview();
    }
    if (id === 'confirmModal') {
      pendingConfirmAction = null;
      pendingConfirmCancelAction = null;
      conflictPromptOpen = false;
    }
    const idx = openModalStack.findIndex((entry) => entry.id === id);
    let removed = null;
    if (idx !== -1) {
      removed = openModalStack.splice(idx, 1)[0];
    }
    if (openModalStack.length === 0) {
      if (document.body) document.body.classList.remove('overflow-hidden');
      if (restoreFocus && removed && removed.openerEl && removed.openerEl.isConnected && typeof removed.openerEl.focus === 'function') {
        try { removed.openerEl.focus({ preventScroll: true }); } catch (e) { removed.openerEl.focus(); }
      }
    } else if (restoreFocus) {
      const topEntry = openModalStack[openModalStack.length - 1];
      focusIntoModal(document.getElementById(topEntry.id));
    }
  }

  // Timer state (timestamp-based for iOS accuracy)
  let timerTotalSec = 30;
  let timerRemaining = 30;
  let timerEndAt = null;
  let timerInterval = null;
  let wakeLockSentinel = null;
  let sharedAudioCtx = null;

  let pendingConfirmAction = null;
  let pendingConfirmCancelAction = null;
  let brewChart = null;
  let tierDonutChart = null;
  let brandCostChart = null;
  let radarChart = null;
  let scatterChart = null;

  let isApplyingRemoteSync = false;
  let autoSyncDebounceTimer = null;

  function saveState() {
    const res = S.saveAppState(STORAGE_KEY, state, { includePhotosInLocalStorage: !usingIndexedDbForPhotos });
    if (!res.ok) {
      if (res.quotaExceeded) {
        showToast('⚠️ พื้นที่จัดเก็บในเบราว์เซอร์เต็ม! กรุณาส่งออกไฟล์สำรอง (.json) หรือลบรูปเก่าออก', 'rose', { duration: 6000 });
      } else {
        showToast('⚠️ ไม่สามารถบันทึกข้อมูลลงเครื่องได้', 'rose');
      }
    } else if (!isApplyingRemoteSync && typeof scheduleAutoSyncPush === 'function') {
      if (typeof markAutoSyncDirty === 'function') markAutoSyncDirty(true);
      scheduleAutoSyncPush();
    }
    return res;
  }

  async function hydratePhotosFromIndexedDb() {
    const legacyPhotos = Array.isArray(state.photos) ? state.photos : [];
    const idbPhotos = await S.loadAllPhotos();
    if (idbPhotos === null) {
      usingIndexedDbForPhotos = false;
      return;
    }
    usingIndexedDbForPhotos = true;
    if (legacyPhotos.length > 0 && idbPhotos.length === 0) {
      await S.replaceAllPhotos(legacyPhotos);
      state.photos = legacyPhotos;
      saveState(); // frees legacy base64 space from localStorage
    } else if (legacyPhotos.length > 0 && idbPhotos.length > 0) {
      const seen = new Set(idbPhotos.map((p) => p.id));
      const merged = [...idbPhotos];
      legacyPhotos.forEach((p) => {
        if (p && p.id && !seen.has(p.id)) merged.push(p);
      });
      await S.replaceAllPhotos(merged);
      state.photos = merged;
      saveState();
    } else {
      state.photos = idbPhotos;
    }
    if (activeTab === 'tasting') renderPhotos();
    if (activeTab === 'strategy') renderStorageHealth();
  }

  function fmt(n, d = 2) {
    return E.safeNum(n, 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function fmtMoney(thb, d = 2) {
    return E.formatMoney(thb, state?.settings || DEFAULT_SETTINGS, d);
  }

  function syncCurrencyUI() {
    const cur = (state?.settings?.currency || 'THB').toUpperCase();
    document.querySelectorAll('[data-currency-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.currencyBtn === cur);
    });
  }

  function setCurrency(code, { announce = true } = {}) {
    const next = ['THB', 'JPY', 'USD'].includes(String(code).toUpperCase()) ? String(code).toUpperCase() : 'THB';
    state.settings.currency = next;
    saveState();
    syncCurrencyUI();
    renderTab(activeTab);
    const posterModal = document.getElementById('exportPosterModal');
    if (posterModal && !posterModal.classList.contains('hidden')) {
      renderActivePosterPreview();
    }
    if (announce) {
      const meta = E.getCurrencyMeta(next);
      showToast(tr(`เปลี่ยนสกุลเงินแสดงผลเป็น ${meta.symbol} ${meta.code} แล้ว`, `Display currency switched to ${meta.symbol} ${meta.code}`));
    }
  }

  let currentLang = (() => {
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored === 'en' || stored === 'th') return stored;
    } catch (e) {}
    return state?.settings?.lang === 'en' ? 'en' : 'th';
  })();

  function isEn() {
    return currentLang === 'en';
  }

  function tr(th, en) {
    return isEn() ? en : th;
  }

  function syncLangUI() {
    if (document.documentElement) document.documentElement.lang = currentLang;
    const lbl = document.getElementById('langToggleLabel');
    if (lbl) lbl.textContent = isEn() ? '🌐 ไทย' : '🌐 EN';
    const wTh = document.getElementById('btnWelcomeLangTh');
    const wEn = document.getElementById('btnWelcomeLangEn');
    if (wTh && wEn) {
      wTh.classList.toggle('ring-1', !isEn());
      wTh.classList.toggle('ring-[#DFC184]', !isEn());
      wEn.classList.toggle('ring-1', isEn());
      wEn.classList.toggle('ring-[#DFC184]', isEn());
    }
  }

  let isApplyingLang = false;
  function syncDynamicLang(target = null) {
    if (!isEn() || isApplyingLang) return;
    isApplyingLang = true;
    try {
      if (target && typeof target === 'string') {
        const el = document.getElementById(target);
        if (el) I18N.applyI18nToDom(el, 'en');
      } else if (target && target.nodeType === 1) {
        I18N.applyI18nToDom(target, 'en');
      } else if (document.body) {
        I18N.applyI18nToDom(document.body, 'en');
      }
    } finally {
      isApplyingLang = false;
    }
  }

  function applyPageLanguage() {
    if (isApplyingLang) return;
    isApplyingLang = true;
    try {
      syncLangUI();
      if (document.body) I18N.applyI18nToDom(document.body, currentLang);
      const topTitle = document.getElementById('topbarTitle');
      if (topTitle) {
        topTitle.textContent = isEn() ? (TAB_TITLES_EN[activeTab] || TAB_TITLES_EN.overview) : (TAB_TITLES[activeTab] || TAB_TITLES.overview);
      }
    } finally {
      isApplyingLang = false;
    }
  }

  // Auto-translate any dynamic DOM re-renders (recipe switches, filter updates, modals) when in English mode
  if (typeof MutationObserver !== 'undefined' && document.body) {
    let i18nRafId = null;
    const pendingRoots = new Set();
    const IGNORE_MUTATION_TAGS = { CANVAS: 1, SVG: 1, SCRIPT: 1, STYLE: 1 };
    const isIgnoredI18nTarget = (node) => {
      const el = node && node.nodeType === 1 ? node : node?.parentElement;
      if (!el) return true;
      if (el.id === 'timerDisplay') return true;
      if (IGNORE_MUTATION_TAGS[el.tagName]) return true;
      if (typeof el.closest === 'function' && el.closest('#timerDisplay, canvas, svg')) return true;
      return false;
    };
    const scheduleFlush = (fn) => {
      if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
      return setTimeout(fn, 16);
    };
    const langObserver = new MutationObserver((mutations) => {
      if (!isEn() || isApplyingLang) return;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        const target = m.target;
        if (isIgnoredI18nTarget(target)) continue;
        const rootEl = target.nodeType === 1 ? target : target.parentElement;
        if (rootEl && rootEl.isConnected) pendingRoots.add(rootEl);
      }
      if (!pendingRoots.size || i18nRafId !== null) return;
      i18nRafId = scheduleFlush(() => {
        i18nRafId = null;
        if (!isEn() || isApplyingLang) {
          pendingRoots.clear();
          return;
        }
        const roots = Array.from(pendingRoots);
        pendingRoots.clear();
        isApplyingLang = true;
        try {
          if (roots.includes(document.body)) {
            I18N.applyI18nToDom(document.body, 'en');
          } else {
            roots.forEach((el) => {
              if (!el || !el.isConnected) return;
              // Skip if an ancestor is also in this batch
              let anc = el.parentElement;
              while (anc) {
                if (roots.includes(anc)) return;
                anc = anc.parentElement;
              }
              I18N.applyI18nToDom(el, 'en');
            });
          }
        } finally {
          isApplyingLang = false;
        }
      });
    });
    langObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function setLanguage(lang, { announce = true } = {}) {
    currentLang = lang === 'en' ? 'en' : 'th';
    state.settings.lang = currentLang;
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    saveState();
    updateTimerUI();
    syncTimerSoundUI();
    renderAutoSyncUI();
    renderTab(activeTab);
    const posterModal = document.getElementById('exportPosterModal');
    if (posterModal && !posterModal.classList.contains('hidden')) {
      renderActivePosterPreview();
    }
    if (announce) {
      showToast(isEn() ? 'Switched to English 🇬🇧' : 'เปลี่ยนเป็นภาษาไทยแล้ว 🇹🇭');
    }
  }

  function showToast(msg, type = 'emerald', options = {}) {
    const box = document.getElementById('toastBox');
    if (!box) return;
    const el = document.createElement('div');
    const bg = type === 'rose' ? 'bg-rose-600' : (type === 'amber' ? 'bg-amber-600' : 'bg-[#1A3628]');
    el.className = `${bg} pointer-events-auto text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg transition-opacity duration-300 flex items-center justify-between gap-3`;

    const span = document.createElement('span');
    span.textContent = isEn() ? I18N.translateText(String(msg || ''), 'en') : String(msg || '');
    el.appendChild(span);

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 280);
    };

    if (options.actionLabel && typeof options.onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = isEn() ? I18N.translateText(String(options.actionLabel), 'en') : options.actionLabel;
      btn.className = 'px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-extrabold shrink-0 transition';
      btn.addEventListener('click', () => {
        dismiss();
        options.onAction();
      });
      el.appendChild(btn);
    }

    box.appendChild(el);
    setTimeout(dismiss, options.duration || (options.actionLabel ? 6000 : 2800));
  }

  function askConfirm(message, onOk, onCancel = null) {
    document.getElementById('confirmMessage').textContent = isEn() ? I18N.translateText(String(message || ''), 'en') : String(message || '');
    pendingConfirmAction = onOk;
    pendingConfirmCancelAction = onCancel;
    openModal('confirmModal');
  }

  function updateBackupDot() {
    const dot = document.getElementById('backupReminderDot');
    if (!dot) return;
    let last = null;
    try { last = localStorage.getItem(BACKUP_TS_KEY); } catch (e) {}
    if (!last) { dot.classList.remove('hidden'); return; }
    const days = Math.floor((Date.now() - new Date(last).getTime()) / 86400000);
    dot.classList.toggle('hidden', Number.isFinite(days) && days < 14);
  }

  function daysUntil(dateStr) {
    const d = E.parseLocalDate(dateStr);
    if (!d) return 9999;
    const today = E.parseLocalDate(E.formatLocalIsoDate(new Date()));
    return Math.ceil((d.getTime() - today.getTime()) / 86400000);
  }

  function formatThaiDate(dateStr) {
    if (!dateStr) return '—';
    const d = E.parseLocalDate(dateStr);
    if (!d) return String(dateStr);
    if (isEn()) {
      const enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${d.getDate()} ${enMonths[d.getMonth()]} ${d.getFullYear()}`;
    }
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const be = String(d.getFullYear() + 543).slice(-2);
    return `${d.getDate()} ${months[d.getMonth()]} ${be}`;
  }

  function tierBadgeClass(tier) {
    if (tier === 'Mid-Premium') return 'tier-badge-mid';
    if (tier === 'Tasting / Special') return 'tier-badge-special';
    return 'tier-badge-daily';
  }

  function readCssVar(name, fallback) {
    try {
      if (typeof getComputedStyle === 'function' && document.documentElement) {
        const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        if (val) return val;
      }
    } catch (e) {}
    return fallback;
  }

  function hexToRgba(hex, alpha = 0.22) {
    const clean = String(hex || '').trim().replace(/^#/, '');
    if (clean.length === 3) {
      const r = parseInt(clean[0] + clean[0], 16);
      const g = parseInt(clean[1] + clean[1], 16);
      const b = parseInt(clean[2] + clean[2], 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    if (clean.length === 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return `rgba(44, 97, 71, ${alpha})`;
  }

  function getChartTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    const text = readCssVar('--text-secondary', isDark ? '#98AFA2' : '#516359');
    const surfaceBg = readCssVar('--bg-surface', isDark ? '#131D18' : '#FFFFFF');
    const matchaDeep = readCssVar('--matcha-deep', isDark ? '#295941' : '#163325');
    const matchaMid = readCssVar('--matcha-mid', isDark ? '#3F8462' : '#2C6147');
    const matchaBright = readCssVar('--matcha-bright', isDark ? '#5DD192' : '#4EA874');
    const goldAccent = readCssVar('--gold-accent', isDark ? '#DFC080' : '#C9A663');
    const primaryLine = isDark ? matchaBright : matchaDeep;
    return {
      isDark,
      text,
      surfaceBg,
      matchaDeep,
      matchaMid,
      matchaBright,
      goldAccent,
      grid: isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(20, 34, 27, 0.08)',
      radarPrimary: primaryLine,
      radarPrimaryBg: hexToRgba(primaryLine, isDark ? 0.24 : 0.2),
      radarSecondary: goldAccent,
      radarSecondaryBg: hexToRgba(goldAccent, 0.24),
      barColor: matchaMid
    };
  }

  function renderGlobalChrome() {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const profileName = (state.settings.profileName || 'EVE MATCHA').trim() || 'EVE MATCHA';
    setT('sidebarBrandTitle', profileName.toUpperCase());
    setT('heroBrandEyebrow', `${profileName.toUpperCase()} • KYOTO TEA SALON`);
    setT('sidebarStockSummary', `${fmt(m.totalGrams, 0)} g • ${m.brandCount} แบรนด์`);
    setT('sidebarOpenCount', `เปิด ${m.openCount}/${state.settings.maxOpenTins}`);
    const demoBanner = document.getElementById('demoModeBanner');
    if (demoBanner) {
      demoBanner.classList.toggle('hidden', !state.settings.isDemoMode);
    }
    updateBackupDot();
  }

  function renderMatchaTinSvg(item, pctRem) {
    const pct = Math.max(0, Math.min(100, E.safeNum(pctRem, 0)));
    const palette =
      item.tier === 'Tasting / Special'
        ? { cap: '#5B21B6', rim: '#DFC080', fill: '#9333EA', bg: '#26173B' }
        : item.tier === 'Mid-Premium'
        ? { cap: '#8A5A0A', rim: '#F2D28B', fill: '#D4A548', bg: '#2E2312' }
        : { cap: '#163325', rim: '#DFC080', fill: '#4EA874', bg: '#13261D' };
    const fillH = Math.round((pct / 100) * 34);
    const fillY = 50 - fillH;
    const icon = item.status === 'opened' ? '🟢' : (item.status === 'freezer' ? '🧊' : (item.status === 'empty' ? '⚪' : '❄️'));
    return `
      <div class="relative w-12 h-14 shrink-0 flex items-center justify-center" title="คงเหลือ ${Math.round(pct)}%">
        <svg viewBox="0 0 48 58" class="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="7" y="13" width="34" height="40" rx="6" fill="${palette.bg}" stroke="${palette.rim}" stroke-width="1.3" />
          <rect x="10" y="${fillY}" width="28" height="${Math.max(0, fillH)}" rx="3" fill="${palette.fill}" opacity="0.92" />
          <rect x="5" y="7" width="38" height="9" rx="3.5" fill="${palette.cap}" stroke="${palette.rim}" stroke-width="1.2" />
          <line x1="11" y1="11.5" x2="37" y2="11.5" stroke="${palette.rim}" stroke-width="0.9" opacity="0.7" />
          <text x="24" y="36" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="800" font-family="JetBrains Mono, monospace">${Math.round(pct)}%</text>
        </svg>
        <span class="absolute -bottom-1 -right-1 text-[11px] leading-none">${icon}</span>
      </div>
    `;
  }

  // ==================== RENDER OVERVIEW ====================
  function renderOverview() {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const now = new Date();
    const hour = now.getHours();

    // Time-of-day Kyoto Ritual Greeting
    const greeting =
      hour < 11
        ? '🌅 เช้าสดชื่น • เวลาทองของ Usucha & Latte'
        : hour < (state.settings.cutoffHour || 15)
        ? '☀️ บ่ายสบายๆ • ชงเติมโฟกัสสงบได้อีกแก้ว'
        : '🌙 ช่วงเย็น • แนะนำระวังคาเฟอีนก่อนนอน';
    setT('heroGreetingPill', greeting);

    const repeatBtn = document.getElementById('btnRepeatLastBrew');
    if (repeatBtn) {
      const repeatPreset = E.getRepeatLastBrewPreset(state.brewLogs, state.inventory);
      if (repeatPreset) {
        repeatBtn.classList.remove('hidden');
        repeatBtn.textContent = tr(
          `⚡ ซ้ำแก้วล่าสุด: ${repeatPreset.matchaName} (${repeatPreset.gramsUsed}g)`,
          `⚡ Repeat: ${repeatPreset.matchaName} (${repeatPreset.gramsUsed}g)`
        );
        repeatBtn.title = repeatPreset.drinkName;
      } else {
        repeatBtn.classList.add('hidden');
      }
    }

    setT('kpiTotalGrams', `${fmt(m.totalGrams, 0)} g`);
    setT('kpiBrandCount', `จาก ${m.brandCount} แบรนด์`);
    setT('kpiEstCups', `${fmt(m.estCups, 1)} แก้ว`);
    setT('kpiGramsPerCupNote', `สูตร ${state.settings.gramsPerCup} g / แก้ว`);
    setT('kpiTotalValue', `${fmtMoney(m.totalPaid, 2)}`);
    setT('kpiBrewedCount', `บันทึกชงแล้ว ${state.brewLogs.length} แก้ว`);
    setT('kpiAvgPerGram', `${fmtMoney(m.avgPerGram, 2)}/g`);
    setT('kpiCost4g', `ผง ${state.settings.gramsPerCup} g = ${fmtMoney(m.usuchaCost, 2)}`);
    setT('costUsucha', `${fmtMoney(m.usuchaCost, 2)}`);
    setT('costLatte', `${fmtMoney(m.latteCost, 2)}`);
    setT('costCoconut', `${fmtMoney(m.coconutCost, 2)}`);
    setT('costCafeSavings', `${fmtMoney(m.saveMin, 0)} – ${fmtMoney(m.saveMax, 0)} / แก้ว`);
    const runway = E.calcStockRunwayMonths(m.estCups, state.settings.cupsPerDay);
    setT('runwayRateLabel', `ระยะเวลาดื่ม (${runway.cupsPerDay} แก้ว/วัน)`);
    setT('estMonths1Cup', `~${fmt(runway.months, 1)} เดือน`);
    setT('estDaysRunway', `~${fmt(runway.days, 0)} วัน`);
    setT('openTinsStat', `${m.openCount} / ${state.settings.maxOpenTins} กระปุก`);
    document.querySelectorAll('.rate-chip').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.cupsRate) === Number(runway.cupsPerDay));
    });
    setT('donutCenterGrams', `${fmt(m.totalGrams, 0)} g`);
    setT('brandCostAvgPill', `เฉลี่ย ${fmtMoney(m.avgPerGram, 2)}/g`);

    const savedTotal = state.brewLogs.reduce(
      (s, log) => s + Math.max(0, state.settings.cafeAvgThb - E.safeNum(log.costThb, m.latteCost)),
      0
    );
    setT('totalSavedMoney', `${fmtMoney(savedTotal, 0)}`);

    // Brew Streak & 30-Day Ritual Heatmap
    const streak = E.calcBrewStreak(state.brewLogs, now);
    const heatmap = E.buildLast30DaysHeatmap(state.brewLogs, now);
    setT('heroStatOpened', `${m.openCount} / ${state.settings.maxOpenTins}`);
    setT('heroStatStreak', `${streak.currentStreak} วัน`);
    setT('heroStatSaved', `${fmtMoney(savedTotal, 0)}`);
    setT('streakCurrentNum', String(streak.currentStreak));
    setT('streakLongestNum', String(streak.longestStreak));

    const monthCups = heatmap.reduce((s, d) => s + d.count, 0);
    const monthGrams = heatmap.reduce((s, d) => s + d.grams, 0);
    setT('streakMonthCups', `30 วันล่าสุด: ${monthCups} แก้ว (${fmt(monthGrams, 0)} g)`);

    const hmGrid = document.getElementById('ritualHeatmapGrid');
    if (hmGrid) {
      const todayIso = E.formatLocalIsoDate(now);
      hmGrid.innerHTML = heatmap.map((d) => {
        const isToday = d.date === todayIso;
        const tip = `${formatThaiDate(d.date)} • ${d.count > 0 ? `${d.count} แก้ว (${d.grams}g)` : 'ไม่ได้ชง'} — แตะเพื่อแก้ไข`;
        return `
          <button type="button" data-cal-date="${esc(d.date)}" class="heat-cell heat-l${d.level} ${isToday ? 'heat-today' : ''}" title="${esc(tip)}" aria-label="${esc(tip)}">
            <span class="font-mono-num leading-none">${d.dayNum}</span>
            ${d.count > 0 ? `<span class="text-[8px] opacity-90 leading-none mt-0.5">${d.count}🍵</span>` : ''}
          </button>
        `;
      }).join('');
    }

    // Priority Tin Spotlight Banner
    const spotEl = document.getElementById('overviewSpotlightCard');
    if (spotEl) {
      const openedList = state.inventory
        .filter((x) => x.status === 'opened' && x.grams > 0)
        .sort((a, b) => new Date(a.openedAt || 0).getTime() - new Date(b.openedAt || 0).getTime());
      const nextBbfList = state.inventory
        .filter((x) => (x.status === 'sealed' || x.status === 'freezer') && x.grams > 0)
        .sort((a, b) => (a.bbf || '9999').localeCompare(b.bbf || '9999'));
      const spotlight = openedList[0] || nextBbfList[0] || null;
      if (spotlight) {
        const pctRem = spotlight.initialGrams > 0 ? (spotlight.grams / spotlight.initialGrams) * 100 : 0;
        const fresh = E.calcTinFreshness(spotlight);
        const isOpened = spotlight.status === 'opened';
        const bbfDays = daysUntil(spotlight.bbf);
        spotEl.classList.remove('hidden');
        spotEl.innerHTML = `
          <div class="flex items-center gap-3.5 min-w-0">
            ${renderMatchaTinSvg(spotlight, pctRem)}
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${isOpened ? 'badge-emerald' : 'badge-amber'}">
                  ${isOpened ? '✨ กระปุกหลักที่เปิดอยู่' : '📅 คิวเปิดถัดไป (BBF ใกล้สุด)'}
                </span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${tierBadgeClass(spotlight.tier)}">${esc(spotlight.tier)}</span>
              </div>
              <div class="text-sm font-extrabold mt-1 truncate">${esc(spotlight.name)} <span class="font-mono-num font-bold text-xs opacity-75">(${fmt(spotlight.grams, 0)}g เหลือ)</span></div>
              <div class="text-[11px]" style="color: var(--text-secondary);">
                ${esc(fresh.label)} • BBF ${esc(formatThaiDate(spotlight.bbf))}${bbfDays < 9999 ? ` (อีก ${Math.max(0, bbfDays)} วัน)` : ''}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" data-spotlight-brew="${esc(spotlight.id)}" class="px-4 py-2 rounded-xl matcha-gradient text-white text-xs font-bold hover:opacity-95 transition">
              🍵 ชงตัวนี้เลย
            </button>
          </div>
        `;
      } else {
        spotEl.classList.remove('hidden');
        spotEl.innerHTML = `
          <div class="flex items-center gap-3.5 min-w-0">
            <img src="/assets/logo-matcha.jpg" alt="Matcha Crest" class="w-12 h-12 rounded-2xl ring-1 ring-[#C9A663]/50 object-cover shrink-0" />
            <div class="min-w-0">
              <div class="text-sm font-extrabold">เริ่มต้นคลังมัทฉะส่วนตัวของคุณ 🍵</div>
              <div class="text-xs" style="color: var(--text-secondary);">เพิ่มมัทฉะกระปุกแรกเพื่อเริ่มคำนวณต้นทุนต่อแก้ว ติดตามความสด BBF และดูกราฟพอร์ต</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" data-spotlight-add="1" class="px-4 py-2 rounded-xl matcha-gradient text-white text-xs font-bold hover:opacity-95 transition">+ เพิ่มมัทฉะกระปุกแรก</button>
            <button type="button" data-spotlight-demo="1" class="px-3.5 py-2 rounded-xl surface-card text-xs font-bold hover:opacity-85 transition">🍵 ลองพอร์ตตัวอย่าง</button>
          </div>
        `;
      }
    }

    // Daily Caffeine & L-Theanine + Animated SVG Chawan Bowl
    const todayIso = E.formatLocalIsoDate(now);
    const todayGrams = state.brewLogs
      .filter((l) => l.date === todayIso)
      .reduce((s, l) => s + E.safeNum(l.gramsUsed, 0), 0);
    const caf = E.calcDailyCaffeine(todayGrams, state.settings.caffeineCapMg, state.settings.cutoffHour, hour);
    setT('cafTodayMg', `${caf.caffeineMg} / ${caf.capMg} mg`);
    setT('theanineTodayMg', `${caf.theanineMg} mg`);
    setT('cafCutoffTime', `ก่อน ${String(state.settings.cutoffHour || 15).padStart(2, '0')}:00 น.`);
    setT('bowlPctText', `${caf.pct}%`);

    // Update SVG Chawan liquid height (y goes from 88 down to 40 as pct goes 0 -> 100)
    const liquidRect = document.getElementById('bowlLiquidRect');
    const foamEl = document.getElementById('bowlFoamEllipse');
    if (liquidRect && foamEl) {
      const fillHeight = Math.round(8 + (caf.pct / 100) * 48);
      const fillTopY = 96 - fillHeight;
      liquidRect.setAttribute('y', String(fillTopY));
      liquidRect.setAttribute('height', String(fillHeight));
      foamEl.setAttribute('cy', String(fillTopY));
      foamEl.setAttribute('rx', String(Math.round(30 + (caf.pct / 100) * 18)));
    }

    const cafBar = document.getElementById('caffeineBar');
    if (cafBar) {
      cafBar.style.width = `${caf.pct}%`;
      cafBar.style.backgroundColor = caf.status === 'over' ? '#E11D48' : (caf.status === 'safe' ? 'var(--matcha-mid)' : '#D97706');
    }
    const cafBadge = document.getElementById('caffeineStatusBadge');
    if (cafBadge) {
      cafBadge.textContent = caf.label;
      cafBadge.className = `text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
        caf.status === 'over' ? 'badge-rose' : (caf.status === 'safe' ? 'badge-emerald' : 'badge-amber')
      }`;
    }

    const badge = document.getElementById('stockStatusBadge');
    if (badge) {
      const needBuy = m.totalGrams <= state.settings.reorderThresholdG;
      badge.textContent = needBuy ? 'ถึงเกณฑ์ซื้อเพิ่มแล้ว' : 'ชะลอการซื้อเพิ่ม';
      badge.className = `text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${needBuy ? 'badge-emerald' : 'badge-amber'}`;
    }

    // 3-Tier Breakdown + Doughnut Chart
    const tierColors = { 'Daily Driver': '#2C6147', 'Mid-Premium': '#C9A663', 'Tasting / Special': '#7C3AED' };
    const tierEl = document.getElementById('tierBreakdownList');
    if (tierEl) {
      const totalG = Math.max(1, m.totalGrams);
      tierEl.innerHTML = Object.entries(m.tiers).map(([tierName, info]) => {
        const pct = (info.grams / totalG) * 100;
        const brandList = info.brands.map(esc).join(', ') || '—';
        return `
          <div class="space-y-1">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full inline-block" style="background-color:${tierColors[tierName]};"></span>
                ${esc(tierName)}
              </span>
              <span class="font-mono-num font-bold">${fmt(info.grams, 0)} g (${fmt(pct, 0)}%)</span>
            </div>
            <div class="text-[11px] truncate pl-4" style="color: var(--text-secondary);">${brandList}</div>
          </div>
        `;
      }).join('');
    }

    const theme = getChartTheme();
    const donutCtx = document.getElementById('tierDonutChart');
    if (donutCtx && window.Chart) {
      if (tierDonutChart) tierDonutChart.destroy();
      const tierKeys = Object.keys(m.tiers);
      tierDonutChart = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
          labels: tierKeys,
          datasets: [{
            data: tierKeys.map((k) => m.tiers[k].grams),
            backgroundColor: tierKeys.map((k) => tierColors[k]),
            borderColor: theme.surfaceBg,
            borderWidth: 3,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: { label: (ctx) => `${ctx.label}: ${fmt(ctx.raw, 0)} g` }
            }
          }
        }
      });
    }

    // Brand Cost-per-Gram Horizontal Ranking Bar Chart
    const brandCtx = document.getElementById('brandCostChart');
    if (brandCtx && window.Chart) {
      if (brandCostChart) brandCostChart.destroy();
      const curMeta = E.getCurrencyMeta(state.settings.currency || 'THB');
      const ranked = [...state.inventory]
        .filter((item) => item.initialGrams > 0)
        .map((item) => {
          const perGThb = Number((item.paidThb / item.initialGrams).toFixed(4));
          const perGDisplay = Number(E.convertThbToCurrency(perGThb, curMeta.code, state.settings).toFixed(curMeta.code === 'JPY' ? 0 : 2));
          return {
            name: item.name.length > 20 ? item.name.slice(0, 19) + '…' : item.name,
            fullName: item.name,
            perGThb,
            perG: perGDisplay,
            tier: item.tier
          };
        })
        .sort((a, b) => a.perGThb - b.perGThb)
        .slice(0, 14);

      brandCostChart = new Chart(brandCtx, {
        type: 'bar',
        data: {
          labels: ranked.map((r) => r.name),
          datasets: [{
            label: tr(`${curMeta.symbol} / กรัม`, `${curMeta.symbol} / Gram`),
            data: ranked.map((r) => r.perG),
            backgroundColor: ranked.map((r) => tierColors[r.tier] || theme.matchaMid),
            borderRadius: 6,
            barThickness: 13
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => ranked[items[0].dataIndex]?.fullName || '',
                label: (ctx) => `${fmtMoney(ranked[ctx.dataIndex]?.perGThb || 0, 2)} / g (${ranked[ctx.dataIndex]?.tier || ''})`
              }
            }
          },
          scales: {
            x: {
              beginAtZero: true,
              ticks: { color: theme.text, callback: (v) => `${curMeta.symbol}${v}` },
              grid: { color: theme.grid }
            },
            y: {
              ticks: { color: theme.text, font: { size: 11, weight: '600' } },
              grid: { display: false }
            }
          }
        }
      });
    }

    // 6-Month Brew & Savings Gradient Bar Chart
    const monthsLabels = [];
    const counts = [];
    const monthSavings = [];
    const thaiM = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const enM = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthsLabels.push(isEn()
        ? `${enM[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`
        : `${thaiM[d.getMonth()]} ${String(d.getFullYear() + 543).slice(-2)}`);
      const monthLogs = state.brewLogs.filter((l) => String(l.date || '').startsWith(ym));
      counts.push(monthLogs.length);
      const saved = monthLogs.reduce((s, l) => s + Math.max(0, state.settings.cafeAvgThb - E.safeNum(l.costThb, m.latteCost)), 0);
      monthSavings.push(Math.round(saved));
    }
    const ctx = document.getElementById('brewHistoryChart');
    if (ctx && window.Chart) {
      if (brewChart) brewChart.destroy();
      const c2d = ctx.getContext ? ctx.getContext('2d') : null;
      let fillStyle = theme.barColor;
      if (c2d && typeof c2d.createLinearGradient === 'function') {
        const grad = c2d.createLinearGradient(0, 0, 0, 220);
        grad.addColorStop(0, theme.isDark ? theme.matchaBright : theme.matchaMid);
        grad.addColorStop(1, theme.isDark ? theme.matchaDeep : hexToRgba(theme.matchaBright, 0.55));
        fillStyle = grad;
      }
      brewChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: monthsLabels,
          datasets: [{
            label: tr('จำนวนแก้วที่ชง', 'Cups Brewed'),
            data: counts,
            backgroundColor: fillStyle,
            borderRadius: 10,
            maxBarThickness: 46
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => tr(
                  `${ctx.raw} แก้ว • ประหยัด ~${fmtMoney(monthSavings[ctx.dataIndex] || 0, 0)}`,
                  `${ctx.raw} cups • Saved ~${fmtMoney(monthSavings[ctx.dataIndex] || 0, 0)}`
                )
              }
            }
          },
          scales: {
            x: { ticks: { color: theme.text, font: { weight: '600' } }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { stepSize: 1, color: theme.text }, grid: { color: theme.grid } }
          }
        }
      });
    }

    renderMonthlyRecapAndStamps(streak);
  }

  function renderMonthlyRecapAndStamps(streakInfo) {
    const THAI_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const now = new Date();
    const recap = E.calcMonthlyRecap(state.brewLogs, state.inventory, state.settings, now);
    const ach = E.calcMatchaAchievements(state.inventory, state.brewLogs, state.settings, streakInfo);
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

    setT('monthlyRecapMonthLabel', `เดือน ${THAI_MONTHS[now.getMonth()]} ${now.getFullYear() + 543}`);
    setT('monthlyRecapCups', `${recap.cups} แก้ว`);
    setT('monthlyRecapGrams', `${fmt(recap.grams, 1)} g`);
    setT('monthlyRecapSaved', `${fmtMoney(recap.savedThb, 0)}`);

    const deltaEl = document.getElementById('monthlyRecapDeltaBadge');
    if (deltaEl) {
      if (recap.prevCups === 0 && recap.cups === 0) {
        deltaEl.textContent = 'เริ่มชงเดือนนี้กัน!';
        deltaEl.className = 'text-[11px] font-bold px-2.5 py-1 rounded-full badge-neutral shrink-0';
      } else if (recap.cupDelta >= 0) {
        deltaEl.textContent = `+${recap.cupDelta} แก้วเทียบเดือนก่อน`;
        deltaEl.className = 'text-[11px] font-bold px-2.5 py-1 rounded-full badge-emerald shrink-0';
      } else {
        deltaEl.textContent = `${recap.cupDelta} แก้วเทียบเดือนก่อน`;
        deltaEl.className = 'text-[11px] font-bold px-2.5 py-1 rounded-full badge-amber shrink-0';
      }
    }

    const topEl = document.getElementById('monthlyRecapTopBrand');
    if (topEl) {
      topEl.innerHTML = recap.topBrand
        ? `<span style="color: var(--text-secondary);">ลูกรักประจำเดือน</span><span class="font-extrabold truncate">💚 ${esc(recap.topBrand)} (${recap.topBrandCups} แก้ว)</span>`
        : `<span style="color: var(--text-secondary);">ลูกรักประจำเดือน</span><span class="font-semibold">ยังไม่มีบันทึกชงในเดือนนี้</span>`;
    }

    setT('stampUnlockedCount', `${ach.unlockedCount} / ${ach.totalCount}`);
    const grid = document.getElementById('stampBookGrid');
    if (grid) {
      grid.innerHTML = ach.badges.map((b) => `
        <div class="stamp-card ${b.unlocked ? 'unlocked' : 'locked'} rounded-2xl p-2.5 flex flex-col justify-between gap-1 text-center" title="${esc(b.desc)}">
          <div class="text-xl leading-none">${b.icon}</div>
          <div class="text-[11px] font-extrabold leading-tight truncate">${esc(b.title)}</div>
          <div class="text-[9px] font-mono-num font-bold" style="color: var(--text-secondary);">${b.unlocked ? '✓ ปลดล็อกแล้ว' : esc(b.progress)}</div>
        </div>
      `).join('');
    }
  }

  function getTagDisplay(tag) {
    const clean = String(tag || '').trim();
    const lower = clean.toLowerCase();
    const preset = (E.MATCHA_PRESET_TAGS || []).find((p) => p.id === lower);
    if (preset) {
      return { id: preset.id, emoji: preset.emoji, label: isEn() ? preset.labelEn : preset.labelTh };
    }
    return { id: clean, emoji: '🏷️', label: clean };
  }

  function renderInventoryTagFilterBar() {
    const bar = document.getElementById('invTagFilterBar');
    if (!bar) return;
    const counts = E.calcTagCounts(state.inventory);
    const entries = Object.entries(counts);
    if (!entries.length) {
      activeInventoryTagFilter = 'ALL';
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    if (activeInventoryTagFilter !== 'ALL' && !entries.some(([t]) => t.toLowerCase() === activeInventoryTagFilter.toLowerCase())) {
      activeInventoryTagFilter = 'ALL';
    }
    bar.classList.remove('hidden');
    bar.innerHTML =
      `<button type="button" data-inv-tag-filter="ALL" class="tag-chip ${activeInventoryTagFilter === 'ALL' ? 'active' : ''}">✨ ${tr('ทั้งหมด', 'All')} (${state.inventory.length})</button>` +
      entries.map(([tag, cnt]) => {
        const disp = getTagDisplay(tag);
        const isActive = activeInventoryTagFilter.toLowerCase() === tag.toLowerCase();
        return `<button type="button" data-inv-tag-filter="${esc(tag)}" class="tag-chip ${isActive ? 'active' : ''}">${disp.emoji} ${esc(disp.label)} <span class="font-mono-num opacity-75">(${cnt})</span></button>`;
      }).join('');
  }

  // ==================== RENDER INVENTORY ====================
  function renderInventory() {
    const mAll = E.calcPortfolioMetrics(state.inventory, state.settings);
    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const usedPct = mAll.totalInitialGrams > 0 ? (mAll.totalBrewedGrams / mAll.totalInitialGrams) * 100 : 0;
    const sealedCnt = state.inventory.filter((x) => (x.status === 'sealed' || x.status === 'freezer') && x.grams > 0).length;
    const emptyCnt = state.inventory.filter((x) => x.grams <= 0 || x.status === 'empty').length;

    setT('invStatInGrams', `${fmt(mAll.totalInitialGrams, 0)} g`);
    setT('invStatInMeta', `${mAll.brandCount} แบรนด์ • ${fmtMoney(mAll.totalPaid, 0)}`);
    setT('invStatBrewedGrams', `${fmt(mAll.totalBrewedGrams, 0)} g`);
    setT('invStatBrewedMeta', `${state.brewLogs.length} แก้ว • ${fmt(usedPct, 1)}% ของคลัง`);
    setT('invStatRemGrams', `${fmt(mAll.totalGrams, 0)} g`);
    setT('invStatRemMeta', `ชงได้อีก ~${fmt(mAll.estCups, 1)} แก้ว`);
    setT('invStatTinSummary', `เปิด ${mAll.openCount} • เก็บ ${sealedCnt}`);
    setT('invStatEmptyMeta', `หมดแล้ว ${emptyCnt} กระปุก`);

    // BBF Queue
    const gCup = state.settings.gramsPerCup;
    const queue = state.inventory
      .filter((m) => (m.status === 'sealed' || m.status === 'freezer') && m.grams > 0)
      .sort((a, b) => (a.bbf || '9999').localeCompare(b.bbf || '9999'))
      .slice(0, 4);

    const qEl = document.getElementById('bbfQueueGrid');
    if (qEl) {
      qEl.innerHTML = queue.length
        ? queue.map((item) => {
            const d = daysUntil(item.bbf);
            const urgentCls = d <= 0 ? 'text-rose-600 dark:text-rose-400' : (d <= 45 ? 'text-amber-700 dark:text-amber-400' : '');
            const pacing = E.calcTinConsumptionPacing(item, gCup);
            const score = E.calcTastingOverallScore(item.tasting);
            return `
              <div class="rounded-2xl p-3.5 border flex flex-col justify-between gap-2.5" style="border-color: var(--border-hairline); background-color: var(--bg-subtle);">
                <div>
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${tierBadgeClass(item.tier)}">${esc(item.tier)}</span>
                    <span class="text-[10px] font-mono-num font-bold ${urgentCls}">BBF ${esc(formatThaiDate(item.bbf))}</span>
                  </div>
                  <div class="text-xs font-extrabold mt-1.5 truncate">${esc(item.name)}</div>
                  <div class="flex flex-wrap items-center justify-between gap-1 mt-0.5">
                    <span class="text-[11px] font-mono-num" style="color: var(--text-secondary);">${fmt(item.grams, 0)} g • ~${fmt(pacing.cupsLeft, 1)} แก้ว • ${esc(item.origin)}</span>
                    ${score !== null ? `<button type="button" data-action="rate-tin" data-id="${esc(item.id)}" class="text-[10px] font-mono-num font-extrabold px-1.5 py-0.5 rounded-full badge-amber hover:opacity-85 transition" title="${esc(tr('ไปหน้าให้คะแนนชิม', 'Jump to 5-Axis Tasting'))}">★ ${score.toFixed(1)}</button>` : ''}
                  </div>
                </div>
                <button type="button" data-action="toggle-open" data-id="${esc(item.id)}" class="w-full py-1.5 rounded-xl matcha-gradient text-white text-[11px] font-bold hover:opacity-95 transition">
                  เปิดชิมกระปุกนี้
                </button>
              </div>
            `;
          }).join('')
        : '<div class="text-xs col-span-full" style="color: var(--text-secondary);">ไม่มีกระปุกที่รอเปิดในตู้เย็น/ช่องฟรีซ</div>';
    }

    // Collection Tag Filter Bar
    renderInventoryTagFilterBar();

    // Filtered Inventory List
    const q = (document.getElementById('invSearchInput')?.value || '').trim().toLowerCase();
    const tf = document.getElementById('invTierFilter')?.value || 'ALL';
    const sf = document.getElementById('invStatusFilter')?.value || 'ALL';
    const sort = document.getElementById('invSortSelect')?.value || 'costAsc';
    const hideEmpty = Boolean(state.settings.hideEmptyTins);
    const hideEmptyEl = document.getElementById('invHideEmptyToggle');
    if (hideEmptyEl) hideEmptyEl.checked = hideEmpty;

    const tagScoped = E.filterInventoryByTag(state.inventory, activeInventoryTagFilter);
    const preEmptyList = tagScoped.filter((m) => {
      if (tf !== 'ALL' && m.tier !== tf) return false;
      if (sf !== 'ALL' && m.status !== sf) return false;
      const tagsTxt = Array.isArray(m.tags) ? m.tags.join(' ') : '';
      if (q && !`${m.name} ${m.origin} ${m.channel} ${m.note || ''} ${tagsTxt}`.toLowerCase().includes(q)) return false;
      return true;
    });

    let hiddenEmptyCount = 0;
    const list = (hideEmpty && sf === 'ALL')
      ? preEmptyList.filter((m) => {
          const isEmptyTin = E.safeNum(m.grams, 0) <= 0 || m.status === 'empty';
          if (isEmptyTin) {
            hiddenEmptyCount++;
            return false;
          }
          return true;
        })
      : preEmptyList;

    const hiddenEmptyEl = document.getElementById('invHiddenEmptyCount');
    if (hiddenEmptyEl) {
      hiddenEmptyEl.textContent = String(hiddenEmptyCount);
      hiddenEmptyEl.classList.toggle('hidden', hiddenEmptyCount <= 0);
    }

    const perGram = (m) => (m.initialGrams > 0 ? m.paidThb / m.initialGrams : 0);
    list.sort((a, b) => {
      if (sort === 'costDesc') return perGram(b) - perGram(a);
      if (sort === 'bbfAsc') return (a.bbf || '9999').localeCompare(b.bbf || '9999');
      if (sort === 'gramsDesc') return b.grams - a.grams;
      return perGram(a) - perGram(b);
    });

    const invEl = document.getElementById('inventoryList');
    if (invEl) {
      invEl.innerHTML = list.length
        ? list.map((m) => {
            const pg = perGram(m);
            const costCup = pg * gCup;
            const pctRem = m.initialGrams > 0 ? Math.min(100, (m.grams / m.initialGrams) * 100) : 0;
            const freshInfo = E.calcTinFreshness(m);
            const pacing = E.calcTinConsumptionPacing(m, gCup);
            const score = E.calcTastingOverallScore(m.tasting);
            const paceHint = (m.status === 'opened' && pacing.cupsLeft > 0)
              ? (pacing.isOverdue
                  ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full badge-rose">${tr('ครบ 60 วันแล้ว', '60d+ opened')}</span>`
                  : `<span class="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full badge-neutral">${fmt(pacing.cupsPerWeekNeeded, 1)} ${tr('แก้ว/สัปดาห์', 'cups/wk')}</span>`)
              : '';
            return `
              <div class="surface-card rounded-2xl p-4 space-y-3">
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-start gap-3 min-w-0">
                    ${renderMatchaTinSvg(m, pctRem)}
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${tierBadgeClass(m.tier)}">${esc(m.tier)}</span>
                        <span class="text-[10px] font-semibold" style="color: var(--text-secondary);">${esc(m.origin)} • ${esc(m.channel)}</span>
                        ${pacing.cupsLeft > 0 ? `<span class="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full badge-emerald">~${fmt(pacing.cupsLeft, 1)} แก้ว</span>` : ''}
                        ${paceHint}
                        ${score !== null ? `<button type="button" data-action="rate-tin" data-id="${esc(m.id)}" class="text-[10px] font-mono-num font-extrabold px-2 py-0.5 rounded-full badge-amber hover:opacity-85 transition" title="${esc(tr('ไปหน้าให้คะแนนชิม', 'Jump to 5-Axis Tasting'))}">★ ${score.toFixed(1)}</button>` : ''}
                      </div>
                      <h3 class="text-sm font-extrabold mt-1 truncate">${esc(m.name)}</h3>
                      <div class="text-[11px] mt-0.5" style="color: var(--text-secondary);">${esc(freshInfo.label)} • BBF ${esc(formatThaiDate(m.bbf))}</div>
                      ${m.note ? `<div class="text-[11px] mt-0.5 truncate" style="color: var(--text-secondary);">📝 ${esc(m.note)}</div>` : ''}
                      ${Array.isArray(m.tags) && m.tags.length ? `
                        <div class="flex flex-wrap gap-1 mt-1.5">
                          ${m.tags.map((t) => {
                            const d = getTagDisplay(t);
                            const isAct = activeInventoryTagFilter !== 'ALL' && activeInventoryTagFilter.toLowerCase() === t.toLowerCase();
                            return `<button type="button" data-inv-tag-filter="${esc(t)}" class="tag-chip ${isAct ? 'active' : ''}" style="font-size:10px; padding:0.15rem 0.5rem; min-height:22px;">${d.emoji} ${esc(d.label)}</button>`;
                          }).join('')}
                        </div>
                      ` : ''}
                    </div>
                  </div>
                  <div class="text-right shrink-0">
                    <div class="text-sm font-extrabold font-mono-num">${fmtMoney(pg, 2)}/g</div>
                    <div class="text-[11px] font-mono-num" style="color: var(--text-secondary);">${gCup}g = ${fmtMoney(costCup, 2)}</div>
                  </div>
                </div>

                <div class="space-y-1">
                  <div class="flex flex-wrap justify-between gap-1 text-[11px] font-mono-num">
                    <span>รับเข้า <strong>${fmt(m.initialGrams, 0)}g</strong> • ชงไป <strong class="text-amber-700 dark:text-amber-400">${fmt(Math.max(0, m.initialGrams - m.grams), 0)}g</strong> • เหลือ <strong class="text-emerald-700 dark:text-emerald-400">${fmt(m.grams, 0)}g</strong></span>
                    <span>${fmtMoney(m.paidThb, 2)}</span>
                  </div>
                  <div class="h-2 rounded-full overflow-hidden" style="background-color: var(--bg-subtle);">
                    <div class="h-full rounded-full" style="width:${pctRem}%; background-color: var(--matcha-mid);"></div>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-1.5 pt-1">
                  <button type="button" data-action="brew-cup" data-id="${esc(m.id)}" ${m.grams <= 0 ? 'disabled' : ''} class="flex-1 py-1.5 px-2.5 rounded-xl matcha-gradient text-white text-[11px] font-bold hover:opacity-95 transition disabled:opacity-40">
                    🍵 ชงแก้วนี้
                  </button>
                  <button type="button" data-action="restock" data-id="${esc(m.id)}" class="py-1.5 px-2.5 rounded-xl surface-card text-[11px] font-bold hover:opacity-80 text-emerald-700 dark:text-emerald-400" title="ซื้อเพิ่ม / ดูประวัติราคา">+ เติม</button>
                  <button type="button" data-action="export-ics" data-id="${esc(m.id)}" class="py-1.5 px-2 rounded-xl surface-card text-[11px] font-bold hover:opacity-80" title="เพิ่มเตือนความสด/BBF ลงปฏิทิน iPhone">📅</button>
                  <button type="button" data-action="toggle-open" data-id="${esc(m.id)}" class="py-1.5 px-2.5 rounded-xl surface-card text-[11px] font-bold hover:opacity-80">
                    ${m.status === 'opened' ? 'พักฟรีซ' : 'เปิด'}
                  </button>
                  <button type="button" data-action="edit" data-id="${esc(m.id)}" class="py-1.5 px-2.5 rounded-xl surface-card text-[11px] font-bold hover:opacity-80">แก้</button>
                  <button type="button" data-action="delete" data-id="${esc(m.id)}" class="py-1.5 px-2 rounded-xl btn-danger-ghost text-[11px] font-bold">ลบ</button>
                </div>
              </div>
            `;
          }).join('')
        : '<div class="surface-card rounded-2xl p-6 text-center text-xs col-span-full" style="color: var(--text-secondary);">ไม่พบรายการมัทฉะตามตัวกรอง</div>';
    }

    renderBrewActivityLog();
    syncDynamicLang('tab-inventory');
  }

  function renderBrewActivityLog() {
    const actCount = document.getElementById('invActivityCount');
    if (actCount) actCount.textContent = `ชงแล้ว ${state.brewLogs.length} แก้ว • รับเข้า ${state.inventory.length} ล็อต`;

    // Brand filter dropdown for brew logs
    const brandSel = document.getElementById('invLogBrandFilter');
    const selectedBrand = brandSel ? brandSel.value : 'ALL';
    if (brandSel) {
      const uniqueBrands = Array.from(new Set(state.brewLogs.map((l) => l.matchaName).filter(Boolean)));
      brandSel.innerHTML =
        '<option value="ALL">ทุกแบรนด์</option>' +
        uniqueBrands.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join('');
      if (uniqueBrands.includes(selectedBrand)) brandSel.value = selectedBrand;
    }

    // Top brewed stats strip + Brew Mix Breakdown
    const statsBox = document.getElementById('invBrewStatsStrip');
    if (statsBox) {
      const mix = E.calcBrewMixStats(state.brewLogs);
      if (mix.totalCups > 0) {
        const brandCounts = {};
        state.brewLogs.forEach((l) => {
          if (!l || typeof l !== 'object') return;
          const name = l.matchaName || 'Matcha';
          brandCounts[name] = (brandCounts[name] || 0) + 1;
        });
        const topBrands = Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);
        statsBox.classList.remove('hidden');
        statsBox.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="font-bold" style="color: var(--text-secondary);">ชงบ่อยสุด:</span>
              ${topBrands.map(([name, cnt]) => `<span class="px-2 py-0.5 rounded-full badge-emerald font-bold">${esc(name)} (${cnt})</span>`).join('')}
            </div>
            <div class="flex flex-wrap items-center gap-2 font-mono-num font-bold" style="color: var(--text-secondary);">
              <span>🥛 ${mix.latteCups} • 🍵 ${mix.pureCups} • 🥥 ${mix.coconutCups}</span>
              <span>${tr(`ต้นทุนเฉลี่ยจริง ${fmtMoney(mix.avgCostThb, 2)}/แก้ว (${fmt(mix.avgGramsPerCup, 1)}g)`, `Avg ${fmtMoney(mix.avgCostThb, 2)}/cup (${fmt(mix.avgGramsPerCup, 1)}g)`)}</span>
            </div>
          </div>
        `;
      } else {
        statsBox.classList.add('hidden');
        statsBox.innerHTML = '';
      }
    }

    const filterBrand = brandSel?.value || 'ALL';
    const filteredLogs = [...state.brewLogs]
      .reverse()
      .filter((l) => filterBrand === 'ALL' || l.matchaName === filterBrand);

    const visibleLogs = showAllBrewLogs ? filteredLogs : filteredLogs.slice(0, 10);
    const toggleBtn = document.getElementById('btnToggleAllBrewLogs');
    if (toggleBtn) {
      toggleBtn.classList.toggle('hidden', filteredLogs.length <= 10);
      toggleBtn.textContent = showAllBrewLogs ? 'ย่อเหลือ 10 รายการล่าสุด' : `ดูทั้งหมด (${filteredLogs.length} แก้ว)`;
    }

    const actEl = document.getElementById('invActivityList');
    if (actEl) {
      actEl.innerHTML = visibleLogs.length
        ? visibleLogs.map((log) => `
            <div class="flex items-center justify-between gap-2 rounded-xl px-3 py-2" style="background-color: var(--bg-subtle);">
              <div class="min-w-0">
                <span class="font-bold">🍵 ${esc(log.matchaName)}</span>
                <span class="text-[11px] ml-1.5" style="color: var(--text-secondary);">${esc(log.drinkName || 'Matcha')} • ${esc(formatThaiDate(log.date))} • ${fmtMoney(log.costThb, 2)}</span>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="font-mono-num font-extrabold text-rose-600 dark:text-rose-400">-${fmt(log.gramsUsed, 1)} g</span>
                <button type="button" data-del-brew="${esc(log.id)}" class="text-[10px] font-bold px-2 py-1 rounded-lg btn-danger-ghost" title="ลบรายการและคืนกรัม">คืนกรัม</button>
              </div>
            </div>
          `).join('')
        : `<div class="rounded-xl px-3.5 py-3 text-center" style="background-color: var(--bg-subtle); color: var(--text-secondary);">ยังไม่มีรายการชงออก — แตะปุ่ม "🍵 ชงแก้วนี้" บนการ์ดเพื่อเริ่มบันทึกได้เลย</div>`;
    }
    syncDynamicLang('invBrewStatsStrip');
    syncDynamicLang('invActivityList');
    syncDynamicLang('btnToggleAllBrewLogs');
  }

  // ==================== RENDER BREW, PICKER & DEALS ====================
  function renderRecipes() {
    const cat = document.getElementById('recipeCatFilter')?.value || 'ALL';
    const filtered = state.recipes.filter((r) => cat === 'ALL' || r.category === cat);
    if (!filtered.some((r) => r.id === selectedRecipeId) && filtered[0]) {
      selectedRecipeId = filtered[0].id;
    }

    const listEl = document.getElementById('recipeList');
    if (listEl) {
      listEl.innerHTML = filtered.map((r) => `
        <button type="button" data-recipe-id="${esc(r.id)}" class="w-full text-left p-3 rounded-xl border transition ${r.id === selectedRecipeId ? 'matcha-gradient text-white border-transparent' : 'surface-card hover:opacity-90'}">
          <div class="text-xs font-extrabold">${esc(r.name)}</div>
          <div class="text-[11px] mt-0.5 opacity-80 font-mono-num">${E.safeNum(r.grams, 4)}g • ${E.safeNum(r.waterMl, 35)}ml • ${esc(r.temp || '80°C')} • ${E.safeNum(r.whiskSec, 30)}s</div>
        </button>
      `).join('');
    }

    const cur = state.recipes.find((r) => r.id === selectedRecipeId) || state.recipes[0];
    const detailEl = document.getElementById('recipeDetailCard');
    if (!cur || !detailEl) return;

    const matchingTins = state.inventory.filter((m) => m.grams >= cur.grams && (m.tier === cur.tierFit || m.status === 'opened')).slice(0, 3);
    const fallbackTins = matchingTins.length ? matchingTins : state.inventory.filter((m) => m.grams >= cur.grams).slice(0, 3);
    const drinkType = E.inferDrinkType(cur.name, cur.category);

    detailEl.innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 class="text-base font-extrabold">${esc(cur.name)}</h2>
          <p class="text-xs mt-0.5" style="color: var(--text-secondary);">แนะนำใช้กับ Tier: ${esc(cur.tierFit || 'Daily Driver')}</p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" id="btnUseRecipeTimer" data-sec="${E.safeNum(cur.whiskSec, 30)}" class="px-3 py-1.5 rounded-xl surface-card text-xs font-bold">⏱ ตั้งเวลา ${E.safeNum(cur.whiskSec, 30)}s</button>
          <button type="button" data-share-recipe="${esc(cur.id)}" class="px-2.5 py-1.5 rounded-xl surface-card text-xs font-bold">แชร์สูตร</button>
          <button type="button" data-edit-recipe="${esc(cur.id)}" class="px-2.5 py-1.5 rounded-xl surface-card text-xs font-bold">แก้ไข</button>
          ${state.recipes.length > 1 ? `<button type="button" data-del-recipe="${esc(cur.id)}" class="px-2.5 py-1.5 rounded-xl btn-danger-ghost text-xs font-bold">ลบ</button>` : ''}
        </div>
      </div>
      <div class="grid grid-cols-4 gap-2 text-center">
        <div class="rounded-xl p-2.5" style="background-color: var(--bg-subtle);"><div class="text-[10px]" style="color: var(--text-secondary);">ผงชา</div><div class="text-sm font-extrabold font-mono-num">${E.safeNum(cur.grams, 4)}g</div></div>
        <div class="rounded-xl p-2.5" style="background-color: var(--bg-subtle);"><div class="text-[10px]" style="color: var(--text-secondary);">น้ำตีชา</div><div class="text-sm font-extrabold font-mono-num">${E.safeNum(cur.waterMl, 35)}ml</div></div>
        <div class="rounded-xl p-2.5" style="background-color: var(--bg-subtle);"><div class="text-[10px]" style="color: var(--text-secondary);">อุณหภูมิ</div><div class="text-sm font-extrabold font-mono-num">${esc(cur.temp || '80°C')}</div></div>
        <div class="rounded-xl p-2.5" style="background-color: var(--bg-subtle);"><div class="text-[10px]" style="color: var(--text-secondary);">เวลาตี</div><div class="text-sm font-extrabold font-mono-num">${E.safeNum(cur.whiskSec, 30)}s</div></div>
      </div>
      <div class="space-y-1.5">
        <div class="text-xs font-extrabold">ขั้นตอนการชง</div>
        <ol class="space-y-1.5 text-xs">
          ${(cur.steps || []).map((s, idx) => `<li class="flex gap-2"><span class="font-mono-num font-extrabold text-emerald-700 dark:text-emerald-400">${String(idx + 1).padStart(2, '0')}</span><span>${esc(s)}</span></li>`).join('')}
        </ol>
      </div>
      <div class="border-t pt-3 space-y-2" style="border-color: var(--border-hairline);">
        <div class="text-xs font-extrabold">จับคู่ชงกับมัทฉะในคลังของคุณ</div>
        <div class="flex flex-wrap gap-2">
          ${fallbackTins.map((t) => `<button type="button" data-recipe-brew="${esc(t.id)}" data-grams="${E.safeNum(cur.grams, 4)}" data-rname="${esc(cur.name)}" data-dtype="${esc(drinkType)}" class="px-3 py-1.5 rounded-xl matcha-gradient text-white text-[11px] font-bold">ชงด้วย ${esc(t.name)} (-${E.safeNum(cur.grams, 4)}g)</button>`).join('') || '<span class="text-xs" style="color: var(--text-secondary);">สต็อกไม่พอสำหรับสูตรนี้</span>'}
        </div>
      </div>
    `;
    syncDynamicLang('subtab-recipes');
  }

  function renderMoodPicker() {
    document.querySelectorAll('.mood-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mood === selectedMood);
    });

    const box = document.getElementById('moodRecommendationBox');
    if (!box) return;
    const picked = E.pickDailyMatcha(state.inventory, selectedMood);
    if (!picked || !picked.item) {
      box.innerHTML = '<div class="text-xs" style="color: var(--text-secondary);">ไม่มีมัทฉะคงเหลือเพียงพอในคลัง</div>';
      return;
    }
    const pick = picked.item;
    const drinkName = picked.suggestedDrink || 'Matcha Latte';
    const drinkType = E.inferDrinkType(drinkName);
    const recGrams = Math.min(E.safeNum(pick.grams, 4), Math.max(0.5, E.safeNum(picked.suggestedGrams, state.settings.gramsPerCup)));
    const pg = pick.initialGrams > 0 ? pick.paidThb / pick.initialGrams : 0;
    const costCup = E.calcBrewCupCost(pg, recGrams, drinkType, state.settings);
    box.innerHTML = `
      <div class="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">${tr('แนะนำแก้วนี้เลย', 'Suggested Cup')} • ${esc(drinkName)}</div>
      <div class="text-base font-extrabold">${esc(pick.name)}</div>
      <div class="text-[11px]" style="color: var(--text-secondary);">${esc(picked.reason)}</div>
      <div class="text-xs font-mono-num" style="color: var(--text-secondary);">${esc(pick.tier)} • ${esc(pick.origin)} • ${tr('คงเหลือ', 'Left')} ${fmt(pick.grams, 0)} g • ${tr('ต้นทุนแก้วนี้', 'Est. cup')} ~${fmtMoney(costCup, 2)}</div>
      <button type="button" id="btnBrewMoodPick" data-id="${esc(pick.id)}" data-dname="${esc(drinkName)}" data-dtype="${esc(drinkType)}" data-grams="${esc(recGrams)}" class="mt-2 px-4 py-2 rounded-xl matcha-gradient text-white text-xs font-bold">
        🍵 ${tr('บันทึกชงแก้วนี้', 'Log This Cup')} (-${fmt(recGrams, 1)} g)
      </button>
    `;
    syncDynamicLang('subtab-picker');
  }

  function evaluateDealFromInputs() {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const cur = document.getElementById('dealCurrency')?.value || 'THB';
    const toThb = (id) => E.convertCurrencyToThb(Math.max(0, E.safeNum(document.getElementById(id)?.value, 0)), cur, state.settings);
    return E.calcDealEvaluation({
      listPrice: toThb('dealListPrice'),
      discountThb: toThb('dealDiscountThb'),
      cashbackThb: toThb('dealCashback'),
      shippingThb: toThb('dealShipping'),
      grams: document.getElementById('dealGrams')?.value,
      freeGrams: document.getElementById('dealFreeGrams')?.value
    }, m.avgPerGram > 0 ? m.avgPerGram : undefined, state.settings);
  }

  function renderDealChecker() {
    const res = evaluateDealFromInputs();

    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setT('dealNetPrice', `${fmtMoney(res.netPrice, 2)}`);
    setT('dealPerGram', `${fmtMoney(res.perGram, 2)}/g`);
    setT('dealVsPortfolio', `${res.diffVsAvg > 0 ? '+' : ''}${fmtMoney(res.diffVsAvg, 2)}/g`);
    setT('dealUsucha', `${fmtMoney(res.usucha, 2)}`);
    setT('dealLatte', `${fmtMoney(res.latte, 2)}`);
    setT('dealCoconut', `${fmtMoney(res.coconut, 2)}`);
    const badge = document.getElementById('dealVerdictBadge');
    if (badge) {
      badge.textContent = res.verdict;
      const good = res.totalGrams > 0 && res.diffVsAvg <= 0.5;
      badge.className = `text-[11px] font-extrabold px-2.5 py-1 rounded-full ${good ? 'badge-emerald' : 'badge-amber'}`;
    }
    syncDynamicLang('subtab-deal');
  }

  // ==================== RENDER TASTING & CHARTS ====================
  function renderTasting() {
    const pSel = document.getElementById('tastingPrimarySelect');
    const cSel = document.getElementById('tastingCompareSelect');
    if (!pSel || !cSel) return;
    const prevP = selectedTastingMatchaId || pSel.value || state.inventory[0]?.id || '';
    const prevC = cSel.value || '';

    const hasStock = state.inventory.length > 0;
    pSel.innerHTML = hasStock
      ? state.inventory.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')
      : '<option value="">— ยังไม่มีมัทฉะในคลัง —</option>';
    cSel.innerHTML = '<option value="">— ไม่เทียบ —</option>' + state.inventory.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
    if (state.inventory.some((m) => m.id === prevP)) pSel.value = prevP;
    selectedTastingMatchaId = pSel.value || '';
    if (state.inventory.some((m) => m.id === prevC)) cSel.value = prevC;

    const saveBtn = document.getElementById('btnSaveTasting');
    const reviewBtn = document.getElementById('btnOpenReviewCardFromTasting');
    if (saveBtn) saveBtn.disabled = !hasStock;
    if (reviewBtn) reviewBtn.disabled = !hasStock;

    const cur = state.inventory.find((m) => m.id === pSel.value) || state.inventory[0] || null;
    if (cur) {
      const t = cur.tasting || { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' };
      document.getElementById('tastingSlidersBox').innerHTML = AXES.map((a) => `
        <div class="space-y-1">
          <div class="flex justify-between text-xs">
            <span class="font-semibold">${esc(a.label)}</span>
            <span id="val_${esc(a.key)}" class="font-mono-num font-extrabold">${E.safeNum(t[a.key], 0)} / 5</span>
          </div>
          <input type="range" min="0" max="5" step="0.5" value="${E.safeNum(t[a.key], 0)}" data-axis="${esc(a.key)}" class="tasting-slider w-full" style="accent-color: var(--matcha-mid);" />
        </div>
      `).join('');

      document.getElementById('tastingBestDrink').value = t.bestDrink || 'Matcha Latte';
      document.getElementById('tastingNoteInput').value = t.note || '';
    } else {
      document.getElementById('tastingSlidersBox').innerHTML = `
        <div class="rounded-xl p-4 text-center text-xs" style="background-color: var(--bg-subtle); color: var(--text-secondary);">
          ยังไม่มีมัทฉะในคลัง — กด "+ เพิ่มมัทฉะ" เพื่อเริ่มให้คะแนนชิม 5 ด้าน
        </div>
      `;
      document.getElementById('tastingBestDrink').value = 'Matcha Latte';
      document.getElementById('tastingNoteInput').value = '';
    }

    const scatterSub = document.getElementById('scatterSubtitle');
    if (scatterSub) {
      scatterSub.textContent = `แกน X = ต้นทุนผง ${state.settings.gramsPerCup} g (ยิ่งซ้ายยิ่งถูก) • แกน Y = คะแนนความพึงพอใจเฉลี่ย (นับความนุ่ม = 5 − ขม, แสดงเฉพาะตัวที่ให้คะแนนแล้ว)`;
    }

    updateRadarAndScatter();

    // Favorites dropdowns
    const fillFav = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = '<option value="">— ยังไม่เลือก —</option>' + state.inventory.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
      el.value = state.favorites[key] || '';
    };
    fillFav('favDailySelect', 'daily');
    fillFav('favMidSelect', 'mid');
    fillFav('favSpecialSelect', 'special');

    renderPhotos();
  }

  function updateRadarLiveOnly() {
    if (!radarChart || !radarChart.data || !radarChart.data.datasets || !radarChart.data.datasets[0]) {
      updateRadarAndScatter();
      return;
    }
    const livePrimary = AXES.map((a) => E.safeNum(document.querySelector(`.tasting-slider[data-axis="${a.key}"]`)?.value, 0));
    radarChart.data.datasets[0].data = livePrimary;
    radarChart.update('none');
  }

  function updateRadarAndScatter() {
    if (!window.Chart) return;
    const theme = getChartTheme();
    const curMeta = E.getCurrencyMeta(state.settings.currency || 'THB');
    const pId = document.getElementById('tastingPrimarySelect')?.value;
    const cId = document.getElementById('tastingCompareSelect')?.value;
    const pItem = state.inventory.find((m) => m.id === pId);
    const cItem = state.inventory.find((m) => m.id === cId);

    const getVals = (item) => {
      if (!item) return [0, 0, 0, 0, 0];
      const t = item.tasting || {};
      return AXES.map((a) => E.safeNum(t[a.key], 0));
    };

    const livePrimary = pItem
      ? AXES.map((a) => E.safeNum(document.querySelector(`.tasting-slider[data-axis="${a.key}"]`)?.value, 0))
      : [0, 0, 0, 0, 0];
    const datasets = pItem ? [{
      label: pItem.name,
      data: livePrimary,
      borderColor: theme.radarPrimary,
      backgroundColor: theme.radarPrimaryBg,
      borderWidth: 2
    }] : [];
    if (cItem) {
      datasets.push({
        label: cItem.name,
        data: getVals(cItem),
        borderColor: theme.radarSecondary,
        backgroundColor: theme.radarSecondaryBg,
        borderWidth: 2
      });
    }

    const rCtx = document.getElementById('tastingRadarChart');
    if (rCtx) {
      if (radarChart) radarChart.destroy();
      radarChart = new Chart(rCtx, {
        type: 'radar',
        data: { labels: AXES.map((a) => a.label.split(' ')[0]), datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: theme.text } } },
          scales: {
            r: {
              min: 0,
              max: 5,
              ticks: { stepSize: 1, color: theme.text, backdropColor: 'transparent' },
              grid: { color: theme.grid },
              angleLines: { color: theme.grid },
              pointLabels: { color: theme.text, font: { weight: '600' } }
            }
          }
        }
      });
    }

    // Group rated items by Tier for Scatter Plot
    renderHeadToHeadCompare(pItem, cItem);
    const tierPalette = {
      'Daily Driver': theme.matchaMid,
      'Mid-Premium': theme.goldAccent,
      'Tasting / Special': '#8B5CF6'
    };
    const scatterGroups = {
      'Daily Driver': [],
      'Mid-Premium': [],
      'Tasting / Special': []
    };
    let ratedCount = 0;
    state.inventory.forEach((m) => {
      const score = E.calcTastingOverallScore(m.tasting);
      if (score === null) return;
      ratedCount++;
      const pg = m.initialGrams > 0 ? m.paidThb / m.initialGrams : 0;
      const xThb = Number((pg * state.settings.gramsPerCup).toFixed(2));
      const xConverted = Number(E.convertThbToCurrency(xThb, curMeta.code, state.settings).toFixed(curMeta.code === 'JPY' ? 0 : 2));
      const key = scatterGroups[m.tier] ? m.tier : 'Daily Driver';
      scatterGroups[key].push({
        x: xConverted,
        xThb,
        y: score,
        label: m.name
      });
    });

    const emptyNotice = document.getElementById('scatterEmptyHint');
    if (emptyNotice) {
      emptyNotice.classList.toggle('hidden', ratedCount > 0);
    }

    const sCtx = document.getElementById('valueScatterChart');
    if (sCtx) {
      if (scatterChart) scatterChart.destroy();
      const scatterDatasets = Object.entries(scatterGroups)
        .filter(([, pts]) => pts.length > 0)
        .map(([tierName, pts]) => ({
          label: tierName,
          data: pts,
          backgroundColor: tierPalette[tierName],
          pointRadius: 6,
          pointHoverRadius: 8
        }));
      scatterChart = new Chart(sCtx, {
        type: 'scatter',
        data: { datasets: scatterDatasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: theme.text } },
            tooltip: {
              callbacks: {
                label: (ctx) => tr(
                  `${ctx.raw.label}: ${fmtMoney(ctx.raw.xThb, 2)}/แก้ว • คะแนน ${ctx.raw.y}/5`,
                  `${ctx.raw.label}: ${fmtMoney(ctx.raw.xThb, 2)}/cup • Score ${ctx.raw.y}/5`
                )
              }
            }
          },
          scales: {
            x: {
              title: { display: true, text: tr(`ต้นทุนผง ${state.settings.gramsPerCup}g (${curMeta.symbol})`, `Powder Cost ${state.settings.gramsPerCup}g (${curMeta.symbol})`), color: theme.text },
              ticks: { color: theme.text, callback: (v) => `${curMeta.symbol}${v}` },
              grid: { color: theme.grid }
            },
            y: {
              min: 0,
              max: 5,
              title: { display: true, text: tr('คะแนนความพึงพอใจ (0–5)', 'Tasting Score (0–5)'), color: theme.text },
              ticks: { color: theme.text },
              grid: { color: theme.grid }
            }
          }
        }
      });
    }
  }

  function renderPhotos() {
    const sel = document.getElementById('photoBrandSelect');
    if (sel) {
      const prev = sel.value;
      sel.innerHTML = state.inventory.length
        ? state.inventory.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')
        : '<option value="">— ยังไม่มีมัทฉะในคลัง —</option>';
      if (state.inventory.some((m) => m.id === prev)) sel.value = prev;
    }
    const grid = document.getElementById('photoGalleryGrid');
    if (!grid) return;
    grid.innerHTML = state.photos.length
      ? state.photos.map((p) => {
          const safeImg = isSafePhotoDataUrl(p.dataUrl) ? p.dataUrl.trim() : '';
          const isSynced = Boolean(p.cloudSynced);
          const syncBadge = `<span class="photo-sync-badge ${isSynced ? 'is-synced' : 'is-local'} absolute top-2 right-2">${isSynced ? tr('☁️ ซิงค์แล้ว', '☁️ Synced') : tr('📱 ในเครื่อง', '📱 Local')}</span>`;
          return `
            <div class="surface-card rounded-2xl overflow-hidden flex flex-col">
              <div class="relative bg-black/5">
                ${safeImg ? `<img src="${esc(safeImg)}" alt="${esc(p.matchaName)}" loading="lazy" class="w-full h-36 object-cover" />` : '<div class="w-full h-36 flex items-center justify-center text-xs opacity-60">🍵</div>'}
                ${syncBadge}
              </div>
              <div class="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                <div>
                  <div class="text-xs font-extrabold truncate">${esc(p.matchaName)}</div>
                  <div class="text-[10px]" style="color: var(--text-secondary);">${esc(formatThaiDate(p.date))}</div>
                  ${p.caption ? `<div class="text-[11px] mt-0.5 line-clamp-2">${esc(p.caption)}</div>` : ''}
                </div>
                <button type="button" data-photo-del="${esc(p.id)}" class="text-[10px] btn-danger-ghost rounded-lg px-2 py-0.5 font-bold self-end mt-1">ลบรูป</button>
              </div>
            </div>
          `;
        }).join('')
      : '<div class="col-span-full text-center py-6 text-xs rounded-xl" style="background-color: var(--bg-subtle); color: var(--text-secondary);">ยังไม่มีภาพบันทึกแก้วที่ชง — กด "📷 เพิ่มรูปแก้วนี้" เพื่อเริ่มเก็บเทียบสีชาได้เลย (เก็บบน IndexedDB แยกจากคลัง ไม่กินโควตา)</div>';
  }

  // ==================== RENDER WISHLIST ====================
  function updateWishlistCardMetrics(cardEl, w) {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const grams = Math.max(0, E.safeNum(w.grams, 40));
    const priceVal = w.priceThb !== '' && w.priceThb !== undefined && w.priceThb !== null ? E.safeNum(w.priceThb, 0) : 0;
    const perG = priceVal > 0 && grams > 0 ? priceVal / grams : 0;
    const diff = perG > 0 ? perG - m.avgPerGram : 0;

    const perGEl = cardEl.querySelector('[data-wl-perg-label]');
    if (perGEl) perGEl.textContent = perG > 0 ? `${fmtMoney(perG, 2)}/g` : 'ยังไม่ใส่ราคา';
    const diffEl = cardEl.querySelector('[data-wl-diff-label]');
    if (diffEl) {
      diffEl.textContent = `${grams} g${perG > 0 ? ` • ${diff <= 0 ? 'ถูกกว่า' : 'สูงกว่า'}พอร์ต ${diff > 0 ? '+' : ''}${fmtMoney(diff, 2)}/g` : ''}`;
    }
  }

  function renderWishlist() {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const grid = document.getElementById('wishlistGrid');
    if (!grid) return;
    const catalog = E.MATCHA_BRAND_CATALOG || {};
    grid.innerHTML = state.wishlist.length
      ? state.wishlist.map((w) => {
          const brandName = w.brand || w.name || 'Matcha';
          const brandInfo = catalog[brandName];
          const models = brandInfo ? brandInfo.models : [];
          const picked = models.find((x) => x.name === w.model) || null;
          const grams = Math.max(1, E.safeNum(w.grams, picked ? picked.grams : 40));
          const priceVal = w.priceThb !== '' && w.priceThb !== undefined && w.priceThb !== null ? E.safeNum(w.priceThb, 0) : 0;
          const perG = priceVal > 0 && grams > 0 ? priceVal / grams : 0;
          const diff = perG > 0 ? perG - m.avgPerGram : 0;
          const ch = w.channel || 'Shopee';
          const safeUrl = E.sanitizeUrl(w.url);

          return `
            <div class="surface-card rounded-2xl p-4 flex flex-col justify-between gap-3" data-wl-card="${esc(w.id)}">
              <div class="space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h3 class="text-sm font-extrabold">${esc(brandName)}</h3>
                    <div class="text-[10px] font-semibold" style="color: var(--text-secondary);">
                      ${brandInfo ? `${esc(brandInfo.origin)} • มี ${models.length} รุ่นย่อย` : 'แบรนด์กำหนดเอง'}
                    </div>
                  </div>
                  <span data-wl-perg-label class="text-xs font-mono-num font-extrabold text-emerald-700 dark:text-emerald-400 shrink-0">
                    ${perG > 0 ? `${fmtMoney(perG, 2)}/g` : 'ยังไม่ใส่ราคา'}
                  </span>
                </div>

                ${models.length ? `
                  <div>
                    <label class="block text-[10px] font-bold mb-1" style="color: var(--text-secondary);">รุ่นย่อย (เลือกทีหลังได้)</label>
                    <select data-wl-model="${esc(w.id)}" class="input-clean w-full rounded-xl px-2.5 py-1.5 text-xs font-semibold">
                      <option value="">— ยังไม่ระบุรุ่น —</option>
                      ${models.map((mod) => `<option value="${esc(mod.name)}" ${w.model === mod.name ? 'selected' : ''}>${esc(mod.name)} (${mod.grams}g • ${esc(mod.tier)})</option>`).join('')}
                    </select>
                  </div>
                ` : `
                  <input type="text" data-wl-model-text="${esc(w.id)}" value="${esc(w.model || '')}" placeholder="ระบุรุ่นย่อยทีหลัง..." class="input-clean w-full rounded-xl px-2.5 py-1.5 text-xs" />
                `}

                <div class="grid grid-cols-3 gap-2">
                  <div>
                    <label class="block text-[10px] font-bold mb-1" style="color: var(--text-secondary);">ช่องทางซื้อ</label>
                    <select data-wl-channel="${esc(w.id)}" class="input-clean w-full rounded-xl px-2 py-1.5 text-xs font-semibold">
                      <option value="Shopee" ${ch === 'Shopee' ? 'selected' : ''}>Shopee</option>
                      <option value="TikTok Shop" ${ch === 'TikTok Shop' ? 'selected' : ''}>TikTok Shop</option>
                      <option value="Japan" ${ch === 'Japan' ? 'selected' : ''}>Japan</option>
                      <option value="Other" ${ch === 'Other' ? 'selected' : ''}>Other</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-[10px] font-bold mb-1" style="color: var(--text-secondary);">น้ำหนัก (g)</label>
                    <input type="number" step="5" min="1" data-wl-grams="${esc(w.id)}" value="${grams}" class="input-clean w-full rounded-xl px-2 py-1.5 text-xs font-mono-num" />
                  </div>
                  <div>
                    <label class="block text-[10px] font-bold mb-1" style="color: var(--text-secondary);">ราคา (บาท)</label>
                    <input type="number" step="1" min="0" data-wl-price="${esc(w.id)}" value="${w.priceThb ?? ''}" placeholder="ใส่ราคา" class="input-clean w-full rounded-xl px-2 py-1.5 text-xs font-mono-num" />
                  </div>
                </div>

                <div class="rounded-xl p-2.5 text-[11px] space-y-1" style="background-color: var(--bg-subtle);">
                  <div class="flex flex-wrap items-center justify-between gap-1">
                    ${picked ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${tierBadgeClass(picked.tier)}">${esc(picked.tier)}</span>` : '<span class="text-[10px] font-bold" style="color: var(--text-secondary);">เทียบพอร์ต</span>'}
                    <span data-wl-diff-label class="font-mono-num font-bold">${grams} g${perG > 0 ? ` • ${diff <= 0 ? 'ถูกกว่า' : 'สูงกว่า'}พอร์ต ${diff > 0 ? '+' : ''}${fmtMoney(diff, 2)}/g` : ''}</span>
                  </div>
                  ${picked ? `<div style="color: var(--text-secondary);">${esc(picked.profile)}</div>` : ''}
                </div>

                ${safeUrl ? `<a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer" class="inline-block text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline">เปิดลิงก์ร้าน ↗</a>` : ''}
              </div>
              <div class="flex items-center gap-1.5 pt-1">
                <button type="button" data-wl-buy="${esc(w.id)}" class="flex-1 py-1.5 px-2.5 rounded-xl matcha-gradient text-white text-[11px] font-bold">🛒 ซื้อแล้ว ย้ายเข้าคลัง</button>
                <button type="button" data-wl-del="${esc(w.id)}" class="py-1.5 px-2.5 rounded-xl btn-danger-ghost text-[11px] font-bold">ลบ</button>
              </div>
            </div>
          `;
        }).join('')
      : '<div class="surface-card rounded-2xl p-6 text-center text-xs col-span-full" style="color: var(--text-secondary);">ยังไม่มีรายการในลิสต์อยากลอง</div>';
    syncDynamicLang('wl-subtab-my-wishlist');
  }

  // ==================== RENDER STRATEGY ====================
  function renderStorageHealth() {
    const el = document.getElementById('storageHealthInfo');
    if (!el) return;
    const usage = S.getLocalStorageUsage(STORAGE_KEY);
    el.textContent = `ข้อมูลหลัก: ${usage.kb} KB (${usage.pct}% ของโควตา) • รูปภาพใน IndexedDB: ${state.photos.length} รูป`;
  }

  function renderStrategy() {
    const profEl = document.getElementById('cfgProfileName');
    if (profEl) profEl.value = state.settings.profileName || 'EVE MATCHA';
    document.getElementById('cfgGramsPerCup').value = state.settings.gramsPerCup;
    document.getElementById('cfgReorderG').value = state.settings.reorderThresholdG;
    document.getElementById('cfgMilkCost').value = state.settings.milkCostThb;
    document.getElementById('cfgCoconutCost').value = state.settings.coconutCostThb;
    document.getElementById('cfgCafeMin').value = state.settings.cafeMinThb;
    document.getElementById('cfgCafeMax').value = state.settings.cafeMaxThb;
    document.getElementById('cfgCaffeineCap').value = state.settings.caffeineCapMg || 300;
    document.getElementById('cfgCutoffHour').value = state.settings.cutoffHour || 15;
    const maxOpenEl = document.getElementById('cfgMaxOpenTins');
    if (maxOpenEl) maxOpenEl.value = state.settings.maxOpenTins || 2;
    const cupsDayEl = document.getElementById('cfgCupsPerDay');
    if (cupsDayEl) cupsDayEl.value = state.settings.cupsPerDay || 1;
    const curEl = document.getElementById('cfgCurrency');
    if (curEl) curEl.value = state.settings.currency || 'THB';
    const jpyEl = document.getElementById('cfgThbPer100Jpy');
    if (jpyEl) jpyEl.value = state.settings.thbPer100Jpy || 22.5;
    const usdEl = document.getElementById('cfgThbPerUsd');
    if (usdEl) usdEl.value = state.settings.thbPerUsd || 34.5;

    const byChan = {};
    const byOrigin = {};
    let totalG = 0;
    state.inventory.forEach((m) => {
      const c = m.channel || 'Other';
      if (!byChan[c]) byChan[c] = { count: 0, grams: 0, paid: 0 };
      byChan[c].count++;
      byChan[c].grams += m.initialGrams;
      byChan[c].paid += m.paidThb;

      const o = m.origin || 'Blend/Other';
      byOrigin[o] = (byOrigin[o] || 0) + m.grams;
      totalG += m.grams;
    });

    const chanEntries = Object.entries(byChan);
    document.getElementById('channelAnalyticsBox').innerHTML = chanEntries.length
      ? chanEntries.map(([ch, d]) => `
          <div class="flex items-center justify-between rounded-xl px-3 py-2" style="background-color: var(--bg-subtle);">
            <span class="font-bold">${esc(ch)} (${d.count} รายการ • ${fmt(d.grams, 0)}g)</span>
            <span class="font-mono-num font-extrabold">${fmtMoney(d.grams > 0 ? d.paid / d.grams : 0, 2)}/g</span>
          </div>
        `).join('')
      : '<div class="rounded-xl px-3 py-3 text-center" style="background-color: var(--bg-subtle); color: var(--text-secondary);">ยังไม่มีข้อมูลช่องทางซื้อ — เพิ่มมัทฉะกระปุกแรกเพื่อเริ่มวิเคราะห์</div>';

    const origEntries = Object.entries(byOrigin);
    document.getElementById('originAnalyticsBox').innerHTML = origEntries.length
      ? origEntries.map(([o, g]) => {
          const pct = totalG > 0 ? (g / totalG) * 100 : 0;
          return `
            <div class="flex items-center justify-between">
              <span class="font-semibold">${esc(o)}</span>
              <span class="font-mono-num font-bold">${fmt(g, 0)} g (${fmt(pct, 0)}%)</span>
            </div>
          `;
        }).join('')
      : '<div class="text-xs" style="color: var(--text-secondary);">ยังไม่มีข้อมูลแหล่งปลูก</div>';

    document.getElementById('strategyNotesList').innerHTML = state.notes.map((n, idx) => `
      <div class="flex items-start justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs" style="background-color: var(--bg-subtle);">
        <span>• ${esc(n)}</span>
        <button type="button" data-del-note="${idx}" class="btn-danger-ghost px-2 py-0.5 rounded-lg font-bold shrink-0">ลบ</button>
      </div>
    `).join('');

    renderThemePalettePicker();
    renderCloudCfgUI();
    renderStorageHealth();
  }

  function getCloudCfg() {
    try { return JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}'); } catch (e) { return {}; }
  }

  function renderCloudCfgUI() {
    const cfg = getCloudCfg();
    if (document.getElementById('cloudUrlInput')) document.getElementById('cloudUrlInput').value = cfg.url || '';
    if (document.getElementById('cloudKeyInput')) document.getElementById('cloudKeyInput').value = cfg.key || '';
    if (document.getElementById('cloudRoomInput')) document.getElementById('cloudRoomInput').value = cfg.room || '';
    const badge = document.getElementById('cloudSyncBadge');
    if (badge) {
      const ready = Boolean(cfg.url && cfg.key && cfg.room);
      badge.textContent = ready ? '☁️ พร้อมซิงค์' : 'Local Only';
      badge.className = `text-[11px] font-bold px-2.5 py-1 rounded-full ${ready ? 'badge-emerald' : 'badge-neutral'}`;
    }
    const syncInfo = document.getElementById('cloudLastSyncText');
    if (syncInfo) {
      syncInfo.textContent = cfg.lastSyncAt ? `ซิงค์ล่าสุด: ${new Date(cfg.lastSyncAt).toLocaleString(isEn() ? 'en-US' : 'th-TH')}` : 'ยังไม่เคยซิงค์กับ Cloud';
    }
  }

  // Lazy per-tab render
  function renderTab(tab = activeTab) {
    renderGlobalChrome();
    if (tab === 'overview') renderOverview();
    else if (tab === 'inventory') renderInventory();
    else if (tab === 'brew') {
      renderRecipes();
      renderBrewRatio();
      renderMoodPicker();
      renderDealChecker();
    } else if (tab === 'tasting') renderTasting();
    else if (tab === 'wishlist') {
      renderWishlist();
      renderEncyclopedia();
    }
    else if (tab === 'strategy') renderStrategy();
    if (window.lucide) lucide.createIcons();
    applyPageLanguage();
  }

  // ==================== BREW & UNDO ACTIONS ====================
  function undoBrewLogs(logIds, { silent = false } = {}) {
    const ids = Array.isArray(logIds) ? logIds : [logIds];
    let restoredGrams = 0;
    let lastName = '';
    ids.forEach((logId) => {
      const idx = state.brewLogs.findIndex((l) => l.id === logId);
      if (idx === -1) return;
      const [removed] = state.brewLogs.splice(idx, 1);
      lastName = removed.matchaName;
      if (!removed.noStockDeduct && removed.matchaId) {
        const item = state.inventory.find((m) => m.id === removed.matchaId);
        if (item) {
          item.grams = E.restoreBrewGrams(item.grams, item.initialGrams, removed.gramsUsed);
          restoredGrams += E.safeNum(removed.gramsUsed, 0);
          if (item.grams > 0 && item.status === 'empty') {
            item.status = removed.prevStatus || 'opened';
          } else if (removed.prevStatus && removed.prevStatus !== 'opened' && item.grams >= item.initialGrams) {
            item.status = removed.prevStatus;
            item.openedAt = removed.prevOpenedAt || null;
          }
        }
      }
    });
    saveState();
    renderTab(activeTab);
    if (!silent && lastName) {
      showToast(
        restoredGrams > 0
          ? `ลบรายการและคืนสต็อก ${lastName} (+${fmt(restoredGrams, 1)}g) เรียบร้อยแล้ว`
          : `ลบรายการ ${lastName} ออกจากปฏิทินแล้ว`,
        'amber'
      );
    }
  }
  function undoBrewLog(logId) {
    undoBrewLogs([logId]);
  }

  function logBrew(matchaId, gramsUsed, drinkName, drinkType, options = {}) {
    const cups = Math.max(1, Math.min(6, Math.round(E.safeNum(options.cups, 1))));
    const dateStr = options.date || E.formatLocalIsoDate(new Date());
    const resolvedType = drinkType || E.inferDrinkType(drinkName);
    const rawRating = Math.round(E.safeNum(options.rating, 0));
    const optRating = rawRating >= 1 && rawRating <= 5 ? rawRating : null;
    const optNote = typeof options.note === 'string' ? options.note.trim().slice(0, 200) : '';

    // Calendar-only log (no stock deduction — e.g. cafe/friend's tin)
    if (options.noStockDeduct || matchaId === '__external__') {
      const gPerCup = Math.max(0.5, E.safeNum(gramsUsed, state.settings.gramsPerCup));
      const m = E.calcPortfolioMetrics(state.inventory, state.settings);
      const costThb = E.calcBrewCupCost(m.avgPerGram || 10, gPerCup, resolvedType, state.settings);
      const createdIds = [];
      for (let i = 0; i < cups; i++) {
        const logId = makeUniqueId('b');
        createdIds.push(logId);
        const entry = {
          id: logId,
          date: dateStr,
          matchaId: null,
          matchaName: options.externalName || 'มัทฉะนอกคลัง / คาเฟ่',
          drinkName: drinkName || 'Matcha Latte',
          drinkType: resolvedType,
          gramsUsed: gPerCup,
          costThb,
          noStockDeduct: true
        };
        if (optRating !== null) entry.rating = optRating;
        if (optNote) entry.note = optNote;
        state.brewLogs.push(entry);
      }
      saveState();
      renderTab(activeTab);
      if (!options.silentToast) {
        showToast(
          `บันทึกลงปฏิทิน ${cups} แก้ว (${formatThaiDate(dateStr)} • ไม่ตัดสต็อก)`,
          'emerald',
          { actionLabel: 'เลิกทำ', onAction: () => undoBrewLogs(createdIds) }
        );
      }
      return createdIds;
    }

    const item = state.inventory.find((m) => m.id === matchaId);
    if (!item) return [];
    if (item.grams <= 0) {
      showToast('กระปุกนี้หมดแล้วครับ', 'amber');
      return [];
    }

    const gPerCup = Math.max(0.5, E.safeNum(gramsUsed, state.settings.gramsPerCup));
    const pg = item.initialGrams > 0 ? item.paidThb / item.initialGrams : 0;
    const createdIds = [];
    let totalUsed = 0;
    let totalCost = 0;
    let openedNewTin = false;

    for (let i = 0; i < cups; i++) {
      if (item.grams <= 0) break;
      const used = Math.min(item.grams, gPerCup);
      const prevStatus = item.status;
      const prevOpenedAt = item.openedAt;
      item.grams = E.deductBrewGrams(item.grams, used);
      if (item.status === 'sealed' || item.status === 'freezer') {
        item.status = 'opened';
        item.openedAt = new Date().toISOString();
        openedNewTin = true;
      }
      if (item.grams <= 0) item.status = 'empty';
      const costThb = E.calcBrewCupCost(pg, used, resolvedType, state.settings);
      const logId = makeUniqueId('b');
      createdIds.push(logId);
      totalUsed += used;
      totalCost += costThb;
      const entry = {
        id: logId,
        date: dateStr,
        matchaId: item.id,
        matchaName: item.name,
        drinkName: drinkName || 'Matcha Latte',
        drinkType: resolvedType,
        gramsUsed: used,
        costThb,
        prevStatus,
        prevOpenedAt
      };
      if (optRating !== null) entry.rating = optRating;
      if (optNote) entry.note = optNote;
      state.brewLogs.push(entry);
    }

    saveState();
    renderTab(activeTab);

    if (!options.silentToast && createdIds.length) {
      const cupLabel = createdIds.length > 1 ? ` ${createdIds.length} แก้ว` : '';
      showToast(
        `บันทึกชง ${item.name}${cupLabel} (-${fmt(totalUsed, 1)}g • ${fmtMoney(totalCost, 2)}) คงเหลือ ${fmt(item.grams, 0)}g`,
        'emerald',
        { actionLabel: 'เลิกทำ', onAction: () => undoBrewLogs(createdIds) }
      );
    }

    if (openedNewTin) {
      const m = E.calcPortfolioMetrics(state.inventory, state.settings);
      if (m.openCount > state.settings.maxOpenTins) {
        showToast(`⚠️ เปิดพร้อมกัน ${m.openCount}/${state.settings.maxOpenTins} กระปุกแล้ว แนะนำดื่มให้ทันภายใน 1–2 เดือน`, 'amber', { duration: 4500 });
      }
    }
    return createdIds;
  }

  // ==================== QUICK BREW MODAL ====================
  function updateQuickBrewPreview() {
    const id = document.getElementById('qbMatchaSelect')?.value;
    const item = state.inventory.find((m) => m.id === id);
    const drinkSel = document.getElementById('qbDrinkSelect');
    const opt = drinkSel?.options[drinkSel.selectedIndex];
    const drinkType = opt?.dataset?.dtype || 'latte';
    const g = Math.max(0.5, E.safeNum(document.getElementById('qbGramsInput')?.value, state.settings.gramsPerCup));
    const cups = Math.max(1, Math.min(6, Math.round(E.safeNum(document.getElementById('qbCupCount')?.value, 1))));

    document.querySelectorAll('.gram-chip').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.g) === g);
    });
    document.querySelectorAll('[data-qb-cups]').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.qbCups) === cups);
    });

    const box = document.getElementById('qbLivePreview');
    if (!box) return;
    if (!item) {
      box.innerHTML = '<span>ไม่พบมัทฉะที่พร้อมชง</span>';
      return;
    }
    const pg = item.initialGrams > 0 ? item.paidThb / item.initialGrams : 0;
    let remSim = item.grams;
    let actualCups = 0;
    let totalUsed = 0;
    let totalCost = 0;
    for (let i = 0; i < cups; i++) {
      if (remSim <= 0) break;
      const used = Math.min(remSim, g);
      remSim = E.deductBrewGrams(remSim, used);
      totalUsed += used;
      totalCost += E.calcBrewCupCost(pg, used, drinkType, state.settings);
      actualCups++;
    }
    const saved = Math.max(0, state.settings.cafeAvgThb * actualCups - totalCost);
    box.innerHTML = `
      <span>รวม ${actualCups} แก้ว (${fmt(totalUsed, 1)}g): <strong>${fmtMoney(totalCost, 2)}</strong></span>
      <span>ประหยัด ~<strong>${fmtMoney(saved, 0)}</strong></span>
      <span>คงเหลือ: <strong>${fmt(remSim, 1)}g</strong></span>
    `;
  }

  function openQuickBrewModal(preselectMatchaId = null, preselectDate = null) {
    const avail = state.inventory.filter((m) => m.grams > 0);
    if (!avail.length) {
      showToast('ไม่มีมัทฉะคงเหลือในคลังแล้วครับ', 'amber');
      return false;
    }
    const sel = document.getElementById('qbMatchaSelect');
    sel.innerHTML = avail.map((m) => `<option value="${esc(m.id)}">${esc(m.name)} (เหลือ ${fmt(m.grams, 0)}g)</option>`).join('');
    if (preselectMatchaId && avail.some((m) => m.id === preselectMatchaId)) {
      sel.value = preselectMatchaId;
    } else {
      const opened = avail.find((m) => m.status === 'opened');
      if (opened) sel.value = opened.id;
    }

    const drinkSel = document.getElementById('qbDrinkSelect');
    const baseDrinks = [
      { label: 'Matcha Latte (นมสด)', dtype: 'latte', grams: state.settings.gramsPerCup },
      { label: 'Usucha (ชงใสดั้งเดิม)', dtype: 'pure', grams: 2 },
      { label: 'Koicha (ชงข้นพิธีการ)', dtype: 'pure', grams: 4 },
      { label: 'Coconut Matcha (น้ำมะพร้าว)', dtype: 'coconut', grams: state.settings.gramsPerCup },
      { label: 'Cold-Whisked Matcha Latte', dtype: 'latte', grams: 3 }
    ];
    drinkSel.innerHTML =
      baseDrinks.map((d) => `<option value="${esc(d.label)}" data-dtype="${d.dtype}" data-grams="${d.grams}">${esc(d.label)}</option>`).join('') +
      `<optgroup label="${esc(tr('สูตรในคลัง', 'Saved Recipes'))}">` +
      state.recipes.map((r) => `<option value="${esc(r.name)}" data-dtype="${E.inferDrinkType(r.name, r.category)}" data-grams="${E.safeNum(r.grams, 4)}">${esc(r.name)} (${E.safeNum(r.grams, 4)}g)</option>`).join('') +
      '</optgroup>';

    document.getElementById('qbGramsInput').value = state.settings.gramsPerCup;
    if (document.getElementById('qbCupCount')) document.getElementById('qbCupCount').value = '1';
    if (document.getElementById('qbDateInput')) document.getElementById('qbDateInput').value = preselectDate || E.formatLocalIsoDate(new Date());
    updateQuickBrewPreview();
    openModal('quickBrewModal');
    applyPageLanguage();
    return true;
  }

  // ==================== EDITABLE CALENDAR DAY MODAL ====================
  function renderCalendarDayModal(dateIso) {
    document.getElementById('calSelectedDate').value = dateIso;
    document.getElementById('calDayModalTitle').textContent = `📅 ปฏิทินชงวันที่ ${formatThaiDate(dateIso)}`;

    const dayLogs = state.brewLogs.filter((l) => l.date === dateIso);
    const totalG = dayLogs.reduce((s, l) => s + E.safeNum(l.gramsUsed, 0), 0);
    const cafMg = Math.round(totalG * 32);
    document.getElementById('calDaySummary').textContent = `${dayLogs.length} แก้ว • ${fmt(totalG, 1)} g • คาเฟอีน ~${cafMg} mg`;

    const listEl = document.getElementById('calDayLogList');
    if (listEl) {
      listEl.innerHTML = dayLogs.length
        ? dayLogs.map((log, idx) => {
            const ratingNum = Math.round(E.safeNum(log.rating, 0));
            const ratingBadge = (ratingNum >= 1 && ratingNum <= 5)
              ? `<span class="ml-1.5 text-[10px] font-mono-num font-bold text-amber-600 dark:text-amber-400">★ ${ratingNum}/5</span>`
              : '';
            const noteLine = log.note
              ? `<div class="text-[11px] mt-0.5 truncate" style="color: var(--text-secondary);">📝 ${esc(log.note)}</div>`
              : '';
            return `
            <div class="flex items-center justify-between gap-2 rounded-xl px-3 py-2" style="background-color: var(--bg-subtle);">
              <div class="min-w-0">
                <div class="font-bold truncate">แก้วที่ ${idx + 1}: ${esc(log.matchaName)}${ratingBadge}</div>
                <div class="text-[11px]" style="color: var(--text-secondary);">
                  ${esc(log.drinkName || 'Matcha')} • ${fmt(log.gramsUsed, 1)}g • ${fmtMoney(log.costThb, 2)}${log.noStockDeduct ? ' • ไม่ตัดสต็อก' : ''}
                </div>
                ${noteLine}
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-cal-dup="${esc(log.id)}" class="px-2 py-1 rounded-lg surface-card text-[10px] font-bold hover:opacity-80" title="เพิ่มแก้วที่ซ้ำกันอีก 1 แก้ว">+1 แก้ว</button>
                <button type="button" data-cal-del="${esc(log.id)}" class="px-2 py-1 rounded-lg btn-danger-ghost text-[10px] font-bold">ลบ</button>
              </div>
            </div>
          `;
          }).join('')
        : '<div class="rounded-xl px-3 py-3 text-center" style="background-color: var(--bg-subtle); color: var(--text-secondary);">วันนี้ยังไม่ได้บันทึกการชง — เพิ่มแก้วด้านล่างได้เลย</div>';
    }

    const sel = document.getElementById('calMatchaSelect');
    if (sel) {
      const prevVal = sel.value;
      const avail = state.inventory.filter((m) => m.grams > 0);
      sel.innerHTML =
        avail.map((m) => `<option value="${esc(m.id)}">${esc(m.name)} (เหลือ ${fmt(m.grams, 0)}g)</option>`).join('') +
        '<option value="__external__">📝 บันทึกเฉพาะปฏิทิน (ไม่ตัดสต็อก / คาเฟ่)</option>';
      if (prevVal && (prevVal === '__external__' || avail.some((m) => m.id === prevVal))) {
        sel.value = prevVal;
      } else {
        const opened = avail.find((m) => m.status === 'opened');
        if (opened) sel.value = opened.id;
      }
    }
    if (document.getElementById('calGramsInput') && !document.getElementById('calGramsInput').value) {
      document.getElementById('calGramsInput').value = state.settings.gramsPerCup;
    }
    syncDynamicLang('calendarDayModal');
  }

  function openCalendarDayModal(dateIso) {
    if (!dateIso) return;
    document.getElementById('calGramsInput').value = state.settings.gramsPerCup;
    document.getElementById('calCupsInput').value = '1';
    if (document.getElementById('calBrewRating')) document.getElementById('calBrewRating').value = '0';
    if (document.getElementById('calBrewNote')) document.getElementById('calBrewNote').value = '';
    renderCalendarDayModal(dateIso);
    openModal('calendarDayModal');
  }

  // ==================== TAB SWITCHING & NAVIGATION ====================
  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(`tab-${tab}`)?.classList.remove('hidden');
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.bottom-nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    document.getElementById('topbarTitle').textContent = (isEn() ? TAB_TITLES_EN[tab] : TAB_TITLES[tab]) || 'EVE MATCHA';
    closeMobileSidebar();
    renderTab(tab);
  }

  function closeMobileSidebar() {
    document.getElementById('appSidebar')?.classList.add('-translate-x-full');
    document.getElementById('mobileBackdrop')?.classList.add('hidden');
  }

  const ALL_DISMISSIBLE_MODALS = [
    'matchaModal',
    'quickBrewModal',
    'calendarDayModal',
    'restockModal',
    'exportPosterModal',
    'installGuideModal',
    'recipeModal',
    'confirmModal',
    'autoSyncModal',
    'moodPickerModal'
  ];

  function closeAllModals() {
    const stackIds = openModalStack.map((entry) => entry.id);
    const allIds = Array.from(new Set([...stackIds, ...ALL_DISMISSIBLE_MODALS, 'welcomeModal']));
    for (let i = allIds.length - 1; i >= 0; i--) {
      const el = document.getElementById(allIds[i]);
      if (el && (!el.classList.contains('hidden') || stackIds.includes(allIds[i]))) {
        closeModal(allIds[i], { restoreFocus: i === 0 });
      }
    }
    openModalStack.length = 0;
    if (document.body) document.body.classList.remove('overflow-hidden');
    closeMobileSidebar();
  }

  document.getElementById('btnOpenSidebar')?.addEventListener('click', () => {
    document.getElementById('appSidebar').classList.remove('-translate-x-full');
    document.getElementById('mobileBackdrop').classList.remove('hidden');
  });
  document.getElementById('btnCloseSidebar')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('mobileBackdrop')?.addEventListener('click', closeMobileSidebar);

  document.querySelectorAll('.nav-item, .bottom-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.jumpTab));
  });
  document.getElementById('btnHeroQuickBrew')?.addEventListener('click', () => openQuickBrewModal(null));
  document.getElementById('btnRepeatLastBrew')?.addEventListener('click', () => {
    const preset = E.getRepeatLastBrewPreset(state.brewLogs, state.inventory);
    if (!preset) {
      renderOverview();
      showToast(tr('ไม่พบรายการชงล่าสุดที่พร้อมชงซ้ำ', 'No repeatable recent brew available'), 'amber');
      return;
    }
    logBrew(preset.matchaId, preset.gramsUsed, preset.drinkName, preset.drinkType);
  });
  document.getElementById('overviewSpotlightCard')?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-spotlight-brew]');
    if (b) { openQuickBrewModal(b.dataset.spotlightBrew); return; }
    if (e.target.closest('button[data-spotlight-add]')) { openMatchaModal(null); return; }
    if (e.target.closest('button[data-spotlight-demo]')) {
      state = createDefaultState(state.settings.profileName || 'MY MATCHA', true);
      saveState();
      renderTab(activeTab);
      showToast('โหลดพอร์ตตัวอย่าง 12 แบรนด์แล้ว — ลองเล่นดูได้เลย!');
    }
  });

  // Keyboard navigation: Escape closes top modal / sidebar; 1-6, b, n, / on Mac & iPad hardware keyboards
  const SHORTCUT_TABS = ['overview', 'inventory', 'brew', 'tasting', 'wishlist', 'strategy'];
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isAnyModalOpen()) {
        const topModal = openModalStack[openModalStack.length - 1];
        if (topModal && topModal.id !== 'welcomeModal') {
          closeModal(topModal.id);
        }
      } else {
        closeMobileSidebar();
      }
      return;
    }
    if (isAnyModalOpen() || e.isComposing || e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;
    const ae = document.activeElement;
    const tag = ae && ae.tagName ? ae.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ae && ae.isContentEditable)) return;

    if (e.key >= '1' && e.key <= '6') {
      const targetTab = SHORTCUT_TABS[Number(e.key) - 1];
      if (targetTab) {
        e.preventDefault();
        switchTab(targetTab);
      }
      return;
    }
    const lowerKey = String(e.key || '').toLowerCase();
    if (lowerKey === 'b') {
      e.preventDefault();
      openQuickBrewModal(null);
      return;
    }
    if (lowerKey === 'n') {
      e.preventDefault();
      openMatchaModal(null);
      return;
    }
    if (e.key === '/') {
      e.preventDefault();
      const encPanel = document.getElementById('wl-subtab-encyclopedia');
      if (activeTab === 'wishlist' && encPanel && !encPanel.classList.contains('hidden')) {
        document.getElementById('encSearchInput')?.focus();
        return;
      }
      if (activeTab !== 'inventory') switchTab('inventory');
      document.getElementById('invSearchInput')?.focus();
    }
  });
  ALL_DISMISSIBLE_MODALS.forEach((id) => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      if (e.target.id === id) closeModal(id);
    });
  });

  // Variable Cups/Day Toggle Pills on Overview
  document.querySelectorAll('.rate-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.cupsPerDay = Math.max(0.5, E.safeNum(btn.dataset.cupsRate, 1));
      saveState();
      renderOverview();
      showToast(`ปรับอัตราการดื่มเป็น ${state.settings.cupsPerDay} แก้ว/วันแล้ว`);
    });
  });

  // Editable 30-Day Ritual Heatmap Click -> Calendar Day Modal
  document.getElementById('ritualHeatmapGrid')?.addEventListener('click', (e) => {
    const tile = e.target.closest('button[data-cal-date]');
    if (!tile) return;
    openCalendarDayModal(tile.dataset.calDate);
  });
  document.getElementById('btnCloseCalDayModal')?.addEventListener('click', () => {
    closeModal('calendarDayModal');
  });
  document.getElementById('calDayLogList')?.addEventListener('click', (e) => {
    const dateIso = document.getElementById('calSelectedDate')?.value;
    const delBtn = e.target.closest('button[data-cal-del]');
    if (delBtn) {
      undoBrewLogs([delBtn.dataset.calDel]);
      renderCalendarDayModal(dateIso);
      return;
    }
    const dupBtn = e.target.closest('button[data-cal-dup]');
    if (dupBtn) {
      const log = state.brewLogs.find((l) => l.id === dupBtn.dataset.calDup);
      if (!log) return;
      if (!log.noStockDeduct && !state.inventory.some((m) => m.id === log.matchaId)) {
        showToast(tr('ไม่พบกระปุกมัทฉะนี้ในคลังแล้ว (อาจถูกลบออก)', 'This matcha tin is no longer in stock (may have been deleted)'), 'amber');
        return;
      }
      logBrew(log.noStockDeduct ? '__external__' : log.matchaId, log.gramsUsed, log.drinkName, log.drinkType, {
        date: dateIso,
        cups: 1,
        noStockDeduct: Boolean(log.noStockDeduct),
        rating: log.rating,
        note: log.note || ''
      });
      renderCalendarDayModal(dateIso);
    }
  });
  document.getElementById('btnAddCalDayBrew')?.addEventListener('click', () => {
    const dateIso = document.getElementById('calSelectedDate')?.value || E.formatLocalIsoDate(new Date());
    const matchaId = document.getElementById('calMatchaSelect')?.value;
    const drinkSel = document.getElementById('calDrinkSelect');
    const opt = drinkSel?.options[drinkSel.selectedIndex];
    const drinkName = drinkSel?.value || 'Matcha Latte';
    const drinkType = opt?.dataset?.dtype || 'latte';
    const grams = Math.max(0.5, E.safeNum(document.getElementById('calGramsInput')?.value, state.settings.gramsPerCup));
    const cups = Math.max(1, Math.min(6, Math.round(E.safeNum(document.getElementById('calCupsInput')?.value, 1))));
    const ratingVal = Math.round(E.safeNum(document.getElementById('calBrewRating')?.value, 0));
    const noteVal = String(document.getElementById('calBrewNote')?.value || '').trim().slice(0, 200);
    logBrew(matchaId, grams, drinkName, drinkType, {
      date: dateIso,
      cups,
      noStockDeduct: matchaId === '__external__',
      rating: ratingVal >= 1 && ratingVal <= 5 ? ratingVal : null,
      note: noteVal
    });
    if (document.getElementById('calBrewRating')) document.getElementById('calBrewRating').value = '0';
    if (document.getElementById('calBrewNote')) document.getElementById('calBrewNote').value = '';
    renderCalendarDayModal(dateIso);
  });

  // Sub-tabs in Brew (strictly scoped to [data-subtab] so Wishlist/Poster/Mood pills never conflict)
  document.querySelectorAll('.subtab-btn[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.subtab;
      if (!target) return;
      document.querySelectorAll('.subtab-btn[data-subtab]').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.subtab-panel').forEach((p) => p.classList.add('hidden'));
      document.getElementById(`subtab-${target}`)?.classList.remove('hidden');
      syncDynamicLang(`subtab-${target}`);
    });
  });

  // 4 Curated Aesthetic Color Themes + Dark Mode Toggle (updates CSS vars, meta theme-color & charts)
  const VALID_THEME_IDS = new Set((E.MATCHA_THEMES || []).map((t) => t.id));
  function getActivePaletteTheme() {
    const fromState = state?.settings?.theme;
    if (VALID_THEME_IDS.has(fromState)) return fromState;
    try {
      const stored = localStorage.getItem(PALETTE_KEY);
      if (VALID_THEME_IDS.has(stored)) return stored;
    } catch (e) {}
    return 'kyoto';
  }

  function updateMetaThemeColor() {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) return;
    const isDark = document.documentElement.classList.contains('dark');
    const col = isDark
      ? readCssVar('--bg-canvas', '#0B120F')
      : readCssVar('--matcha-deep', '#163325');
    metaTheme.setAttribute('content', col);
  }

  function renderThemePalettePicker() {
    const box = document.getElementById('themePalettePicker');
    if (!box) return;
    const current = getActivePaletteTheme();
    const themes = Array.isArray(E.MATCHA_THEMES) ? E.MATCHA_THEMES : [];
    box.innerHTML = themes.map((t) => {
      const active = t.id === current;
      const title = isEn() ? t.nameEn : t.nameTh;
      return `
        <button type="button" data-theme-pick="${esc(t.id)}" class="theme-swatch-btn ${active ? 'active' : ''}" aria-pressed="${active ? 'true' : 'false'}">
          <div class="w-full flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full shadow-sm ring-1 ring-black/15" style="background-color:${esc(t.swatchPrimary)};"></span>
              <span class="w-3.5 h-3.5 rounded-full shadow-sm ring-1 ring-black/15 -ml-2.5" style="background-color:${esc(t.swatchAccent)};"></span>
            </span>
            ${active ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full badge-emerald">✓ ${tr('ใช้งานอยู่', 'Active')}</span>` : ''}
          </div>
          <span class="text-xs font-extrabold leading-tight">${esc(title)}</span>
        </button>
      `;
    }).join('');
  }

  function applyPaletteTheme(themeId, { save = true, rerender = true, announce = false } = {}) {
    const validId = VALID_THEME_IDS.has(themeId) ? themeId : 'kyoto';
    if (document.documentElement) {
      if (validId === 'kyoto') {
        document.documentElement.dataset.theme = 'kyoto';
      } else {
        document.documentElement.dataset.theme = validId;
      }
    }
    state.settings.theme = validId;
    try { localStorage.setItem(PALETTE_KEY, validId); } catch (e) {}
    updateMetaThemeColor();
    renderThemePalettePicker();
    if (save) saveState();
    if (rerender) renderTab(activeTab);
    if (announce) {
      const meta = (E.MATCHA_THEMES || []).find((t) => t.id === validId);
      const label = meta ? (isEn() ? meta.nameEn : meta.nameTh) : validId;
      showToast(tr(`เปลี่ยนธีมสีเป็น ${label} แล้ว 🎨`, `Switched palette to ${label} 🎨`));
    }
  }

  document.getElementById('themePalettePicker')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-theme-pick]');
    if (!btn) return;
    applyPaletteTheme(btn.dataset.themePick, { save: true, rerender: true, announce: true });
  });

  function applyTheme(mode) {
    const isDark = mode === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    updateMetaThemeColor();
    const ic = document.getElementById('darkModeIcon');
    if (ic) ic.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
    renderTab(activeTab);
  }
  try {
    const initialPalette = getActivePaletteTheme();
    document.documentElement.dataset.theme = initialPalette;
    state.settings.theme = initialPalette;
    if (localStorage.getItem(THEME_KEY) === 'dark') {
      document.documentElement.classList.add('dark');
      const ic = document.getElementById('darkModeIcon');
      if (ic) ic.setAttribute('data-lucide', 'sun');
    }
    updateMetaThemeColor();
  } catch (e) {}
  document.getElementById('btnToggleDark')?.addEventListener('click', () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    applyTheme(next);
  });

  // Quick Brew Modal Events
  ['btnCloseQuickBrew', 'btnCancelQuickBrew'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => closeModal('quickBrewModal'));
  });
  document.getElementById('qbMatchaSelect')?.addEventListener('change', updateQuickBrewPreview);
  document.getElementById('qbDrinkSelect')?.addEventListener('change', (e) => {
    const opt = e.target.options[e.target.selectedIndex];
    if (opt?.dataset?.grams) {
      document.getElementById('qbGramsInput').value = opt.dataset.grams;
    }
    updateQuickBrewPreview();
  });
  document.getElementById('qbGramsInput')?.addEventListener('input', updateQuickBrewPreview);
  document.querySelectorAll('.gram-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('qbGramsInput').value = chip.dataset.g;
      updateQuickBrewPreview();
    });
  });
  document.querySelectorAll('[data-qb-cups]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('qbCupCount').value = chip.dataset.qbCups;
      updateQuickBrewPreview();
    });
  });
  document.getElementById('btnConfirmQuickBrew')?.addEventListener('click', () => {
    const matchaId = document.getElementById('qbMatchaSelect').value;
    const drinkSel = document.getElementById('qbDrinkSelect');
    const opt = drinkSel.options[drinkSel.selectedIndex];
    const drinkName = drinkSel.value || 'Matcha Latte';
    const drinkType = opt?.dataset?.dtype || 'latte';
    const grams = Math.max(0.5, E.safeNum(document.getElementById('qbGramsInput').value, state.settings.gramsPerCup));
    const cups = Math.max(1, Math.min(6, Math.round(E.safeNum(document.getElementById('qbCupCount')?.value, 1))));
    const date = document.getElementById('qbDateInput')?.value || E.formatLocalIsoDate(new Date());
    closeModal('quickBrewModal');
    logBrew(matchaId, grams, drinkName, drinkType, { cups, date });
  });

  // Inventory Filters & Actions
  ['invSearchInput', 'invTierFilter', 'invStatusFilter', 'invSortSelect'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderInventory);
    document.getElementById(id)?.addEventListener('change', renderInventory);
  });
  document.getElementById('invHideEmptyToggle')?.addEventListener('change', (e) => {
    state.settings.hideEmptyTins = Boolean(e.target.checked);
    saveState();
    renderInventory();
    applyPageLanguage();
  });
  document.getElementById('invLogBrandFilter')?.addEventListener('change', renderBrewActivityLog);
  document.getElementById('btnToggleAllBrewLogs')?.addEventListener('click', () => {
    showAllBrewLogs = !showAllBrewLogs;
    renderBrewActivityLog();
    syncDynamicLang('tab-inventory');
  });
  document.getElementById('invActivityList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-del-brew]');
    if (!btn) return;
    const logId = btn.dataset.delBrew;
    const log = state.brewLogs.find((l) => l.id === logId);
    if (!log) return;
    askConfirm(`ลบรายการชง "${log.matchaName}" (-${log.gramsUsed}g) และคืนกรัมเข้าคลังใช่ไหม?`, () => {
      undoBrewLog(logId);
    });
  });

  document.getElementById('invTagFilterBar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-inv-tag-filter]');
    if (!btn) return;
    activeInventoryTagFilter = btn.dataset.invTagFilter || 'ALL';
    renderInventory();
    applyPageLanguage();
  });

  function handleInventoryClick(e) {
    const tagBtn = e.target.closest('button[data-inv-tag-filter]');
    if (tagBtn) {
      const nextTag = tagBtn.dataset.invTagFilter || 'ALL';
      activeInventoryTagFilter = activeInventoryTagFilter.toLowerCase() === nextTag.toLowerCase() ? 'ALL' : nextTag;
      renderInventory();
      applyPageLanguage();
      return;
    }
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const act = btn.dataset.action;
    const item = state.inventory.find((m) => m.id === id);
    if (!item) return;

    if (act === 'brew-cup') {
      openQuickBrewModal(id);
    } else if (act === 'rate-tin') {
      selectedTastingMatchaId = item.id;
      switchTab('tasting');
    } else if (act === 'restock') {
      openRestockModal(item);
    } else if (act === 'export-ics') {
      exportMatchaCalendarIcs([item], `matcha_alert_${item.id}.ics`);
    } else if (act === 'toggle-open') {
      const opening = item.status !== 'opened';
      item.status = opening ? 'opened' : 'freezer';
      if (opening && !item.openedAt) item.openedAt = new Date().toISOString();
      saveState();
      renderTab(activeTab);
      showToast(opening ? `เปิดชิม ${item.name} (นับความสดตู้เย็น 1–2 เดือน)` : `ย้าย ${item.name} เข้าช่องฟรีซ (เก็บได้ 1 ปี)`);
      if (opening) {
        const m = E.calcPortfolioMetrics(state.inventory, state.settings);
        if (m.openCount > state.settings.maxOpenTins) {
          showToast(`⚠️ เปิดพร้อมกัน ${m.openCount}/${state.settings.maxOpenTins} กระปุกแล้ว แนะนำดื่มให้ทันภายใน 1–2 เดือน`, 'amber', { duration: 4500 });
        }
      }
    } else if (act === 'edit') {
      openMatchaModal(item);
    } else if (act === 'delete') {
      askConfirm(`ต้องการลบ "${item.name}" ออกจากคลังใช่ไหม?`, () => {
        state.inventory = state.inventory.filter((m) => m.id !== id);
        if (state.favorites) {
          ['daily', 'mid', 'special'].forEach((k) => {
            if (state.favorites[k] === id) state.favorites[k] = '';
          });
        }
        saveState();
        renderTab(activeTab);
        showToast(`ลบ ${item.name} เรียบร้อยแล้ว`, 'amber');
      });
    }
  }
  document.getElementById('inventoryList')?.addEventListener('click', handleInventoryClick);
  document.getElementById('bbfQueueGrid')?.addEventListener('click', handleInventoryClick);

  // Add/Edit Matcha Modal
  function getMatchaModalPaidThb() {
    const raw = Math.max(0, E.safeNum(document.getElementById('mPaid')?.value, 0));
    const cur = document.getElementById('mPaidCurrency')?.value || 'THB';
    return E.convertCurrencyToThb(raw, cur, state.settings);
  }

  function updateMatchaPreview() {
    const initG = Math.max(0, E.safeNum(document.getElementById('mInitialGrams')?.value, 0));
    const remG = Math.max(0, E.safeNum(document.getElementById('mGrams')?.value, 0));
    const baseG = initG > 0 ? initG : remG;
    const p = getMatchaModalPaidThb();
    const cur = document.getElementById('mPaidCurrency')?.value || 'THB';
    const fxHint = document.getElementById('mPaidFxHint');
    if (fxHint) {
      if (cur === 'THB') {
        fxHint.classList.add('hidden');
      } else {
        fxHint.textContent = `≈ ฿${fmt(p, 2)} THB`;
        fxHint.classList.remove('hidden');
      }
    }
    const pg = baseG > 0 ? p / baseG : 0;
    const cup = pg * state.settings.gramsPerCup;
    document.getElementById('mLivePreview').innerHTML = `
      <span>${fmtMoney(pg, 2)}/g</span>
      <span>${state.settings.gramsPerCup}g: ${fmtMoney(cup, 2)}</span>
      <span>Latte: ${fmtMoney(cup + state.settings.milkCostThb, 2)}</span>
    `;
  }

  function renderModalPresetTagChips() {
    const box = document.getElementById('mPresetTagChips');
    if (!box) return;
    const currentTags = new Set(E.normalizeTags(document.getElementById('mTagsInput')?.value || '').map((t) => t.toLowerCase()));
    const presets = Array.isArray(E.MATCHA_PRESET_TAGS) ? E.MATCHA_PRESET_TAGS : [];
    box.innerHTML = presets.map((p) => {
      const active = currentTags.has(p.id);
      const lbl = isEn() ? p.labelEn : p.labelTh;
      return `<button type="button" data-preset-tag="${esc(p.id)}" class="tag-chip ${active ? 'active' : ''}" aria-pressed="${active ? 'true' : 'false'}">${p.emoji} ${esc(lbl)}</button>`;
    }).join('');
  }

  document.getElementById('mPresetTagChips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-preset-tag]');
    if (!btn) return;
    const inp = document.getElementById('mTagsInput');
    if (!inp) return;
    const tagId = btn.dataset.presetTag;
    const list = E.normalizeTags(inp.value);
    const idx = list.findIndex((t) => t.toLowerCase() === tagId.toLowerCase());
    if (idx >= 0) {
      list.splice(idx, 1);
    } else if (list.length < 8) {
      list.push(tagId);
    }
    inp.value = list.join(', ');
    renderModalPresetTagChips();
  });

  document.getElementById('mTagsInput')?.addEventListener('input', renderModalPresetTagChips);

  function openMatchaModal(item = null) {
    initialGramsManuallyEdited = Boolean(item);
    document.getElementById('matchaModalTitle').textContent = item ? 'แก้ไขข้อมูลมัทฉะ' : 'เพิ่มมัทฉะเข้าพอร์ต';
    document.getElementById('editMatchaId').value = item?.id || '';
    document.getElementById('mName').value = item?.name || '';
    document.getElementById('mInitialGrams').value = item ? item.initialGrams : 40;
    document.getElementById('mGrams').value = item ? item.grams : 40;
    if (document.getElementById('mPaidCurrency')) document.getElementById('mPaidCurrency').value = 'THB';
    document.getElementById('mPaid').value = item ? item.paidThb : 400;
    document.getElementById('mTier').value = item?.tier || 'Mid-Premium';
    document.getElementById('mOrigin').value = item?.origin || 'Yame';
    document.getElementById('mChannel').value = item?.channel || 'Shopee';
    document.getElementById('mBbf').value = item?.bbf || E.addMonthsLocalIsoDate(6);
    document.getElementById('mStatus').value = item?.status || 'freezer';
    document.getElementById('mNote').value = item?.note || '';
    const tagsInp = document.getElementById('mTagsInput');
    if (tagsInp) tagsInp.value = Array.isArray(item?.tags) ? item.tags.join(', ') : '';
    renderModalPresetTagChips();
    updateMatchaPreview();
    openModal('matchaModal');
  }

  document.getElementById('btnOpenAddModal')?.addEventListener('click', () => openMatchaModal(null));
  ['btnCloseMatchaModal', 'btnCancelMatchaModal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => closeModal('matchaModal'));
  });
  document.getElementById('mInitialGrams')?.addEventListener('input', () => {
    initialGramsManuallyEdited = true;
    const isAdd = !document.getElementById('editMatchaId').value;
    if (isAdd) {
      document.getElementById('mGrams').value = document.getElementById('mInitialGrams').value;
    }
    updateMatchaPreview();
  });
  document.getElementById('mGrams')?.addEventListener('input', () => {
    if (!initialGramsManuallyEdited) {
      document.getElementById('mInitialGrams').value = document.getElementById('mGrams').value;
    }
    updateMatchaPreview();
  });
  document.getElementById('mPaid')?.addEventListener('input', updateMatchaPreview);
  document.getElementById('mPaidCurrency')?.addEventListener('change', updateMatchaPreview);

  document.getElementById('btnSaveMatcha')?.addEventListener('click', () => {
    const name = document.getElementById('mName').value.trim();
    if (!name) { showToast('กรุณากรอกชื่อแบรนด์มัทฉะ', 'rose'); return; }
    const id = document.getElementById('editMatchaId').value;
    const grams = Math.max(0, E.safeNum(document.getElementById('mGrams').value, 0));
    const rawInit = Math.max(0, E.safeNum(document.getElementById('mInitialGrams').value, grams));
    const initialGrams = Math.max(grams, rawInit);
    const paidThb = getMatchaModalPaidThb();
    const prevItem = id ? state.inventory.find((m) => m.id === id) : null;
    const rawStatus = document.getElementById('mStatus').value;
    let nextStatus = grams <= 0 ? 'empty' : rawStatus;
    if (grams > 0 && nextStatus === 'empty') {
      nextStatus = prevItem?.openedAt ? 'opened' : 'freezer';
    }
    const tags = E.normalizeTags(document.getElementById('mTagsInput')?.value || '');

    const payload = {
      name,
      grams,
      initialGrams,
      paidThb,
      tier: document.getElementById('mTier').value,
      origin: document.getElementById('mOrigin').value,
      channel: document.getElementById('mChannel').value,
      bbf: document.getElementById('mBbf').value,
      status: nextStatus,
      note: document.getElementById('mNote').value.trim(),
      tags
    };

    if (id) {
      const idx = state.inventory.findIndex((m) => m.id === id);
      if (idx !== -1) {
        const prev = state.inventory[idx];
        const openedAt = nextStatus === 'opened' ? (prev.openedAt || new Date().toISOString()) : (nextStatus === 'freezer' || nextStatus === 'sealed' ? null : prev.openedAt);
        state.inventory[idx] = E.normalizeInventoryItem({ ...prev, ...payload, openedAt });
      }
      showToast(`อัปเดต ${name} เรียบร้อยแล้ว`);
    } else {
      state.inventory.push(E.normalizeInventoryItem({
        id: makeUniqueId('m'),
        ...payload,
        openedAt: nextStatus === 'opened' ? new Date().toISOString() : null,
        tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' }
      }));
      showToast(`เพิ่ม ${name} เข้าคลังเรียบร้อยแล้ว!`);
    }
    document.getElementById('matchaModal').classList.contains('hidden') || closeModal('matchaModal');
    saveState();
    renderTab(activeTab);
  });

  // Recipe Interactions & Full CRUD
  function openRecipeModal(recipe = null) {
    document.getElementById('recipeModalTitle').textContent = recipe ? 'แก้ไขสูตรชง' : 'เพิ่มสูตรชงส่วนตัว';
    document.getElementById('editRecipeId').value = recipe?.id || '';
    document.getElementById('rName').value = recipe?.name || '';
    document.getElementById('rGrams').value = recipe?.grams ?? 4;
    document.getElementById('rWater').value = recipe?.waterMl ?? 35;
    document.getElementById('rTemp').value = recipe?.temp || '80°C';
    document.getElementById('rWhiskSec').value = recipe?.whiskSec ?? 30;
    document.getElementById('rCategory').value = recipe?.category || 'latte';
    document.getElementById('rTierFit').value = recipe?.tierFit || 'Daily Driver';
    document.getElementById('rSteps').value = Array.isArray(recipe?.steps) ? recipe.steps.join('\n') : '';
    openModal('recipeModal');
  }

  document.getElementById('recipeCatFilter')?.addEventListener('change', renderRecipes);
  document.getElementById('recipeList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-recipe-id]');
    if (!btn) return;
    selectedRecipeId = btn.dataset.recipeId;
    renderRecipes();
  });
  document.getElementById('recipeDetailCard')?.addEventListener('click', (e) => {
    const brewBtn = e.target.closest('button[data-recipe-brew]');
    if (brewBtn) {
      logBrew(brewBtn.dataset.recipeBrew, brewBtn.dataset.grams, brewBtn.dataset.rname, brewBtn.dataset.dtype);
      return;
    }
    const timerBtn = e.target.closest('#btnUseRecipeTimer');
    if (timerBtn) {
      setTimerSec(E.safeNum(timerBtn.dataset.sec, 30));
      document.querySelector('.subtab-btn[data-subtab="picker"]')?.click();
      return;
    }
    const shareBtn = e.target.closest('button[data-share-recipe]');
    if (shareBtn) {
      const r = state.recipes.find((x) => x.id === shareBtn.dataset.shareRecipe);
      if (!r) return;
      const shareText = `🍵 สูตรชงมัทฉะ: ${r.name}\n• ผงชา ${r.grams}g • น้ำ ${r.waterMl}ml • ${r.temp} • ตี ${r.whiskSec}s\n${(r.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nลองใช้ Matcha Studio ฟรี: ${location.origin || 'https://evematchastock.vercel.app/'}`;
      if (navigator.share) {
        navigator.share({ title: r.name, text: shareText }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText).then(() => showToast('คัดลอกสูตรชงพร้อมส่งให้เพื่อนแล้ว! 🍵')).catch(() => showToast('คัดลอกไม่สำเร็จ', 'amber'));
      }
      return;
    }
    const editBtn = e.target.closest('button[data-edit-recipe]');
    if (editBtn) {
      const r = state.recipes.find((x) => x.id === editBtn.dataset.editRecipe);
      if (r) openRecipeModal(r);
      return;
    }
    const delBtn = e.target.closest('button[data-del-recipe]');
    if (delBtn) {
      const r = state.recipes.find((x) => x.id === delBtn.dataset.delRecipe);
      if (!r || state.recipes.length <= 1) return;
      askConfirm(`ต้องการลบสูตร "${r.name}" ใช่ไหม?`, () => {
        state.recipes = state.recipes.filter((x) => x.id !== r.id);
        selectedRecipeId = state.recipes[0]?.id || '';
        saveState();
        renderRecipes();
        showToast(`ลบสูตร "${r.name}" เรียบร้อยแล้ว`, 'amber');
      });
    }
  });

  document.getElementById('btnOpenAddRecipeModal')?.addEventListener('click', () => openRecipeModal(null));
  ['btnCloseRecipeModal', 'btnCancelRecipeModal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => closeModal('recipeModal'));
  });
  document.getElementById('btnSaveRecipe')?.addEventListener('click', () => {
    const name = document.getElementById('rName').value.trim();
    if (!name) { showToast('กรุณากรอกชื่อสูตร', 'rose'); return; }
    const steps = document.getElementById('rSteps').value.split('\n').map((s) => s.trim()).filter(Boolean);
    const editId = document.getElementById('editRecipeId').value;
    const payload = {
      name,
      category: document.getElementById('rCategory').value,
      grams: Math.max(0.5, E.safeNum(document.getElementById('rGrams').value, 4)),
      waterMl: Math.max(10, E.safeNum(document.getElementById('rWater').value, 35)),
      temp: document.getElementById('rTemp').value.trim() || '80°C',
      whiskSec: Math.max(5, Math.round(E.safeNum(document.getElementById('rWhiskSec').value, 30))),
      tierFit: document.getElementById('rTierFit').value || 'Daily Driver',
      steps: steps.length ? steps : ['ร่อนผงมัทฉะแล้วตีกับน้ำอุ่น 30 วินาที']
    };
    if (editId) {
      const idx = state.recipes.findIndex((r) => r.id === editId);
      if (idx !== -1) state.recipes[idx] = { ...state.recipes[idx], ...payload };
      selectedRecipeId = editId;
      showToast(`อัปเดตสูตร "${name}" เรียบร้อยแล้ว`);
    } else {
      const newR = { id: makeUniqueId('r'), ...payload };
      state.recipes.push(newR);
      selectedRecipeId = newR.id;
      showToast(`เพิ่มสูตร "${name}" เรียบร้อยแล้ว`);
    }
    closeModal('recipeModal');
    saveState();
    renderRecipes();
  });

  // Mood Picker & Timestamp-Accurate Chasen Timer + Wake Lock
  document.querySelectorAll('.mood-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMood = btn.dataset.mood;
      renderMoodPicker();
    });
  });
  document.getElementById('moodRecommendationBox')?.addEventListener('click', (e) => {
    const b = e.target.closest('#btnBrewMoodPick');
    if (b) logBrew(b.dataset.id, E.safeNum(b.dataset.grams, state.settings.gramsPerCup), b.dataset.dname || 'Daily Pick', b.dataset.dtype || 'latte');
  });

  const RING_CIRCUMFERENCE = 2 * Math.PI * 58;
  function updateTimerUI() {
    const rem = Math.max(0, Math.ceil(timerRemaining));
    const mm = String(Math.floor(rem / 60)).padStart(2, '0');
    const ss = String(rem % 60).padStart(2, '0');
    const nextTime = `${mm}:${ss}`;
    const disp = document.getElementById('timerDisplay');
    if (disp && disp.textContent !== nextTime) disp.textContent = nextTime;
    const nextLabel = timerInterval ? tr('หยุดชั่วคราว', 'Pause') : tr('เริ่มตีชา', 'Start');
    const btn = document.getElementById('btnTimerToggle');
    if (btn && btn.textContent !== nextLabel) btn.textContent = nextLabel;
    const ring = document.getElementById('timerRingProgress');
    if (ring) {
      const frac = timerTotalSec > 0 ? Math.max(0, Math.min(1, timerRemaining / timerTotalSec)) : 0;
      ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
      ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - frac)}`;
    }
    document.querySelectorAll('.timer-preset').forEach((presetBtn) => {
      presetBtn.classList.toggle('active', E.safeNum(presetBtn.dataset.timerSec, 0) === timerTotalSec);
    });
  }

  async function acquireWakeLock() {
    try {
      if ('wakeLock' in navigator && !wakeLockSentinel) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
      }
    } catch (e) {}
  }

  function releaseWakeLock() {
    try {
      if (wakeLockSentinel) {
        wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (e) {}
  }

  function unlockAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
      if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
    } catch (e) {}
  }

  function syncTimerSoundUI() {
    const btn = document.getElementById('btnToggleTimerSound');
    if (!btn) return;
    const on = state.settings.timerSound !== false;
    btn.textContent = on ? tr('🔔 เสียงเตือน', '🔔 Bell On') : tr('🔇 ปิดเสียง', '🔇 Muted');
    btn.classList.toggle('opacity-60', !on);
  }

  function playChime({ force = false } = {}) {
    if (!force && state.settings.timerSound === false) return;
    try {
      unlockAudio();
      const ctx = sharedAudioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = ctx.currentTime;
      // Soft Japanese Orin tea-bell chime (warm fundamental + crystalline fifth harmonic)
      const partials = [
        { freq: 587.33, delay: 0, peak: 0.14, dur: 1.35 },    // D5 warm body
        { freq: 880.00, delay: 0.02, peak: 0.09, dur: 1.15 }, // A5 gentle shimmer
        { freq: 1174.66, delay: 0.18, peak: 0.08, dur: 1.45 } // D6 resonant tail
      ];
      partials.forEach((p) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, now + p.delay);
        gain.gain.setValueAtTime(0.0001, now + p.delay);
        gain.gain.linearRampToValueAtTime(p.peak, now + p.delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + p.delay + p.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + p.delay);
        osc.stop(now + p.delay + p.dur + 0.05);
      });
    } catch (e) {}
  }

  document.getElementById('btnToggleTimerSound')?.addEventListener('click', () => {
    state.settings.timerSound = state.settings.timerSound === false;
    saveState();
    syncTimerSoundUI();
    if (state.settings.timerSound) {
      playChime({ force: true });
      showToast(tr('เปิดเสียงกระดิ่งตีชาแล้ว 🔔', 'Tea bell chime enabled 🔔'));
    } else {
      showToast(tr('ปิดเสียงแจ้งเตือนตีชาแล้ว 🔇', 'Tea bell chime muted 🔇'), 'amber');
    }
  });

  function stopTimerInterval() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerEndAt = null;
    releaseWakeLock();
  }

  function setTimerSec(sec) {
    stopTimerInterval();
    timerTotalSec = Math.max(5, E.safeNum(sec, 30));
    timerRemaining = timerTotalSec;
    updateTimerUI();
  }

  document.querySelectorAll('.timer-preset').forEach((btn) => {
    btn.addEventListener('click', () => setTimerSec(E.safeNum(btn.dataset.timerSec, 30)));
  });
  document.getElementById('btnTimerReset')?.addEventListener('click', () => setTimerSec(timerTotalSec));
  document.getElementById('btnTimerToggle')?.addEventListener('click', () => {
    unlockAudio();
    if (timerInterval) {
      if (timerEndAt) timerRemaining = Math.max(0, (timerEndAt - Date.now()) / 1000);
      stopTimerInterval();
      updateTimerUI();
      return;
    }
    if (timerRemaining <= 0) timerRemaining = timerTotalSec;
    timerEndAt = Date.now() + timerRemaining * 1000;
    acquireWakeLock();
    timerInterval = setInterval(() => {
      const leftSec = (timerEndAt - Date.now()) / 1000;
      if (leftSec <= 0) {
        timerRemaining = 0;
        stopTimerInterval();
        playChime();
        if (navigator.vibrate) navigator.vibrate([150, 80, 150]);
        showToast('ครบเวลาตีชาแล้ว! พร้อมเสิร์ฟ 🍵');
      } else {
        timerRemaining = leftSec;
      }
      updateTimerUI();
    }, 200);
    updateTimerUI();
  });

  // Deal Checker
  ['dealListPrice', 'dealDiscountThb', 'dealCashback', 'dealShipping', 'dealGrams', 'dealFreeGrams'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderDealChecker);
  });
  document.getElementById('dealCurrency')?.addEventListener('change', renderDealChecker);
  document.getElementById('btnAddDealToInventory')?.addEventListener('click', () => {
    const name = document.getElementById('dealName').value.trim() || tr('Matcha Deal ใหม่', 'New Matcha Deal');
    const res = evaluateDealFromInputs();
    if (res.totalGrams <= 0) { showToast('กรุณากรอกน้ำหนักกรัมก่อน', 'rose'); return; }
    state.inventory.push(E.normalizeInventoryItem({
      id: makeUniqueId('m'),
      name,
      tier: document.getElementById('dealTier').value,
      origin: document.getElementById('dealOrigin').value,
      channel: document.getElementById('dealChannel').value,
      grams: res.totalGrams,
      initialGrams: res.totalGrams,
      paidThb: res.netPrice,
      bbf: E.addMonthsLocalIsoDate(6),
      status: 'freezer',
      openedAt: null,
      note: 'เพิ่มจากหน้าเช็กดีล',
      tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' }
    }));
    saveState();
    renderTab(activeTab);
    showToast(`เพิ่ม "${name}" (${res.totalGrams}g • ${fmtMoney(res.netPrice, 2)}) เข้าช่องฟรีซแล้ว!`);
  });
  document.getElementById('btnAddDealToWishlist')?.addEventListener('click', () => {
    const name = document.getElementById('dealName')?.value.trim() || tr('Matcha Deal ใหม่', 'New Matcha Deal');
    const res = evaluateDealFromInputs();
    if (res.totalGrams <= 0) { showToast('กรุณากรอกน้ำหนักกรัมก่อน', 'rose'); return; }
    const tier = document.getElementById('dealTier')?.value || 'Mid-Premium';
    const origin = document.getElementById('dealOrigin')?.value || 'Uji';
    const channel = document.getElementById('dealChannel')?.value || 'Shopee';
    state.wishlist.unshift({
      id: makeUniqueId('w'),
      brand: name,
      model: '',
      channel,
      priceThb: Number(res.netPrice.toFixed(2)),
      grams: res.totalGrams,
      tier,
      origin,
      url: '',
      note: tr('เพิ่มจากหน้าเช็กดีล', 'Added from Deal Checker')
    });
    saveState();
    if (activeTab === 'wishlist') renderWishlist();
    showToast(`เพิ่ม ${name} ลง Wishlist แล้ว ❤️`);
  });

  // Tasting Interactions
  document.getElementById('tastingPrimarySelect')?.addEventListener('change', (e) => {
    selectedTastingMatchaId = e.target.value || '';
    renderTasting();
  });
  document.getElementById('tastingCompareSelect')?.addEventListener('change', updateRadarAndScatter);
  document.getElementById('tastingSlidersBox')?.addEventListener('input', (e) => {
    const sl = e.target.closest('.tasting-slider');
    if (!sl) return;
    const lbl = document.getElementById(`val_${sl.dataset.axis}`);
    if (lbl) lbl.textContent = `${sl.value} / 5`;
    updateRadarLiveOnly();
  });
  document.getElementById('btnSaveTasting')?.addEventListener('click', () => {
    const id = document.getElementById('tastingPrimarySelect').value;
    const item = state.inventory.find((m) => m.id === id);
    if (!item) return;
    const tasting = {
      bestDrink: document.getElementById('tastingBestDrink').value,
      note: document.getElementById('tastingNoteInput').value.trim()
    };
    AXES.forEach((a) => {
      tasting[a.key] = E.safeNum(document.querySelector(`.tasting-slider[data-axis="${a.key}"]`)?.value, 0);
    });
    item.tasting = tasting;
    saveState();
    updateRadarAndScatter();
    showToast(`บันทึกคะแนนชิม ${item.name} เรียบร้อยแล้ว!`);
  });

  [['favDailySelect', 'daily'], ['favMidSelect', 'mid'], ['favSpecialSelect', 'special']].forEach(([id, key]) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      state.favorites[key] = e.target.value;
      saveState();
      showToast('บันทึกตัวโปรดเรียบร้อยแล้ว');
    });
  });

  // Strategy & Settings
  document.getElementById('btnSaveSettings')?.addEventListener('click', () => {
    const profInput = document.getElementById('cfgProfileName')?.value?.trim();
    if (profInput) state.settings.profileName = profInput;
    state.settings.gramsPerCup = Math.max(0.5, E.safeNum(document.getElementById('cfgGramsPerCup').value, 4));
    state.settings.reorderThresholdG = Math.max(0, E.safeNum(document.getElementById('cfgReorderG').value, 200));
    state.settings.milkCostThb = Math.max(0, E.safeNum(document.getElementById('cfgMilkCost').value, 12.06));
    state.settings.coconutCostThb = Math.max(0, E.safeNum(document.getElementById('cfgCoconutCost').value, 15.50));
    state.settings.cafeMinThb = Math.max(0, E.safeNum(document.getElementById('cfgCafeMin').value, 130));
    state.settings.cafeMaxThb = Math.max(state.settings.cafeMinThb, E.safeNum(document.getElementById('cfgCafeMax').value, 180));
    state.settings.cafeAvgThb = (state.settings.cafeMinThb + state.settings.cafeMaxThb) / 2;
    state.settings.caffeineCapMg = Math.max(50, E.safeNum(document.getElementById('cfgCaffeineCap').value, 300));
    state.settings.cutoffHour = Math.max(8, Math.min(22, E.safeNum(document.getElementById('cfgCutoffHour').value, 15)));
    state.settings.maxOpenTins = Math.max(1, Math.min(10, Math.round(E.safeNum(document.getElementById('cfgMaxOpenTins')?.value, 2))));
    state.settings.cupsPerDay = Math.max(0.5, Math.min(6, E.safeNum(document.getElementById('cfgCupsPerDay')?.value, 1)));
    const curSel = document.getElementById('cfgCurrency')?.value;
    if (curSel) state.settings.currency = curSel;
    state.settings.thbPer100Jpy = Math.max(1, E.safeNum(document.getElementById('cfgThbPer100Jpy')?.value, 22.5));
    state.settings.thbPerUsd = Math.max(1, E.safeNum(document.getElementById('cfgThbPerUsd')?.value, 34.5));
    saveState();
    syncCurrencyUI();
    renderTab(activeTab);
    showToast('อัปเดตสูตรคำนวณต้นทุนทั้งแอปเรียบร้อยแล้ว');
  });

  document.getElementById('btnAddNote')?.addEventListener('click', () => {
    const inp = document.getElementById('newNoteInput');
    const txt = inp.value.trim();
    if (!txt) return;
    state.notes.push(txt);
    inp.value = '';
    saveState();
    renderStrategy();
  });
  document.getElementById('strategyNotesList')?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-del-note]');
    if (!b) return;
    state.notes.splice(Number(b.dataset.delNote), 1);
    saveState();
    renderStrategy();
  });

  // Backup / Restore / Reset (100% backward-compatible JSON schema!)
  document.getElementById('btnExportJson')?.addEventListener('click', () => {
    const nowIso = new Date().toISOString();
    const localDate = E.formatLocalIsoDate(new Date());
    const payload = { ...state, _meta: { app: 'EVE Matcha Master', schemaVersion: 2, exportedAt: nowIso } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `eve_matcha_backup_${localDate}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    try { localStorage.setItem(BACKUP_TS_KEY, nowIso); } catch (e) {}
    updateBackupDot();
    showToast('ดาวน์โหลดไฟล์สำรองข้อมูล (.json) เรียบร้อยแล้ว');
  });

  function deduplicateById(arr, prefix) {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    return arr.map((item) => {
      if (!item || typeof item !== 'object') return item;
      let id = String(item.id || '').trim();
      if (!id || seen.has(id)) id = makeUniqueId(prefix);
      seen.add(id);
      return id === item.id ? item : { ...item, id };
    });
  }

  async function applyMigratedState(migrated) {
    state.inventory = deduplicateById(migrated.inventory, 'm');
    if (migrated.recipes) state.recipes = deduplicateById(migrated.recipes, 'r');
    if (migrated.settings) state.settings = { ...DEFAULT_SETTINGS, ...migrated.settings };
    state.brewLogs = deduplicateById(migrated.brewLogs, 'b');
    if (migrated.notes) state.notes = migrated.notes;
    if (migrated.favorites) state.favorites = { ...state.favorites, ...migrated.favorites };
    if (migrated.wishlist) state.wishlist = deduplicateById(migrated.wishlist, 'w');
    if (migrated.photos) {
      state.photos = deduplicateById(
        migrated.photos
          .filter((p) => p && isSafePhotoDataUrl(p.dataUrl))
          .map((p) => S.normalizePhotoRecord({ ...p, cloudSynced: false })),
        'p'
      ).slice(0, 24);
      if (usingIndexedDbForPhotos) await S.replaceAllPhotos(state.photos);
    }
    if (state.settings.lang === 'en' || state.settings.lang === 'th') {
      currentLang = state.settings.lang;
      try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    }
    if (VALID_THEME_IDS.has(state.settings.theme)) {
      applyPaletteTheme(state.settings.theme, { save: false, rerender: false, announce: false });
    }
    syncCurrencyUI();
    syncTimerSoundUI();
    saveState();
    renderTab(activeTab);
  }

  document.getElementById('importJsonInput')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        const migrated = E.migrateMatchaBackup(parsed);
        await applyMigratedState(migrated);
        showToast('กู้คืนข้อมูลคลังมัทฉะเรียบร้อยแล้ว!');
      } catch (err) {
        showToast('ไฟล์สำรองไม่ถูกต้อง กรุณาเลือกไฟล์ .json ของ EVE Matcha', 'rose');
      }
    };
    reader.readAsText(f);
    e.target.value = '';
  });

  document.getElementById('btnRequestReset')?.addEventListener('click', () => {
    askConfirm('ยืนยันโหลดพอร์ตตัวอย่าง 12 แบรนด์ (ข้อมูลปัจจุบันในเครื่องจะถูกแทนที่)?', async () => {
      state = createDefaultState(state.settings.profileName || 'EVE MATCHA', true);
      if (usingIndexedDbForPhotos) await S.replaceAllPhotos([]);
      saveState();
      renderTab(activeTab);
      showToast('โหลดพอร์ตตัวอย่าง 12 แบรนด์เรียบร้อยแล้ว');
    });
  });

  function requestStartEmptyInventory() {
    askConfirm('ล้างคลังมัทฉะเป็น 0 เพื่อเริ่มจดคลังส่วนตัวของคุณเองใช่ไหม? (สูตรชง 9 เมนูจะยังอยู่ครบ)', async () => {
      state = createEmptyState(state.settings.profileName || 'MY MATCHA');
      if (usingIndexedDbForPhotos) await S.replaceAllPhotos([]);
      saveState();
      renderTab(activeTab);
      showToast('ล้างคลังเป็น 0 เรียบร้อย! กด "+ เพิ่มมัทฉะ" เพื่อใส่กระปุกแรกได้เลย 🍵');
    });
  }
  document.getElementById('btnRequestEmptyStart')?.addEventListener('click', requestStartEmptyInventory);
  document.getElementById('btnExitDemoStartFresh')?.addEventListener('click', requestStartEmptyInventory);

  // Share App with Friends
  document.getElementById('btnShareApp')?.addEventListener('click', async () => {
    const shareUrl = location.origin && location.origin.startsWith('http') ? location.origin + '/' : 'https://evematchastock.vercel.app/';
    const shareData = {
      title: 'Matcha Master Studio 🍵',
      text: 'เว็บจัดการคลังมัทฉะส่วนตัว คำนวณต้นทุนต่อแก้ว จับเวลาตีชา & เช็กดีลก่อนกดซื้อ (ข้อมูลแยกเก็บในเครื่องใครเครื่องมัน 100%)',
      url: shareUrl
    };
    if (navigator.share) {
      try { await navigator.share(shareData); return; } catch (e) {}
    }
    try {
      await navigator.clipboard.writeText(`${shareData.text}\n${shareUrl}`);
      showToast('คัดลอกลิงก์แชร์ให้เพื่อนเรียบร้อยแล้ว! ส่งทาง LINE/DM ได้เลย 🍵');
    } catch (e) {
      showToast(`แชร์ลิงก์: ${shareUrl}`);
    }
  });

  // First-Time Friend Welcome Onboarding
  document.getElementById('btnWelcomeStartEmpty')?.addEventListener('click', () => {
    const customName = document.getElementById('welcomeProfileName')?.value?.trim() || 'MY MATCHA';
    state = createEmptyState(customName);
    saveState();
    closeModal('welcomeModal');
    renderTab(activeTab);
    showToast(`ยินดีต้อนรับสู่ ${customName} 🍵 กด "+ เพิ่มมัทฉะ" เพื่อเริ่มได้เลย!`);
  });
  document.getElementById('btnWelcomeStartDemo')?.addEventListener('click', () => {
    const customName = document.getElementById('welcomeProfileName')?.value?.trim() || 'MY MATCHA';
    state = createDefaultState(customName, true);
    saveState();
    closeModal('welcomeModal');
    renderTab(activeTab);
    showToast('เปิดโหมดลองเล่นพอร์ตตัวอย่าง 12 แบรนด์แล้ว — ลองกดดูทุกแท็บได้เลย!');
  });

  document.getElementById('btnConfirmCancel')?.addEventListener('click', () => {
    const cancelFn = pendingConfirmCancelAction;
    closeModal('confirmModal');
    if (typeof cancelFn === 'function') cancelFn();
  });
  document.getElementById('btnConfirmOk')?.addEventListener('click', () => {
    const fn = pendingConfirmAction;
    closeModal('confirmModal');
    if (typeof fn === 'function') fn();
  });

  // Wishlist Handlers
  document.getElementById('wlBrandSelect')?.addEventListener('change', (e) => {
    const isCustom = e.target.value === '__custom__';
    document.getElementById('wlName')?.classList.toggle('hidden', !isCustom);
  });

  document.getElementById('btnAddWishlist')?.addEventListener('click', () => {
    const selVal = document.getElementById('wlBrandSelect').value;
    const brand = selVal === '__custom__' ? document.getElementById('wlName').value.trim() : selVal;
    if (!brand) { showToast('กรุณาเลือกหรือกรอกชื่อยี่ห้อที่อยากลอง', 'rose'); return; }
    const rawPrice = document.getElementById('wlTargetPerG').value.trim();
    const rawGrams = document.getElementById('wlGrams')?.value?.trim() || '';
    const rawUrl = document.getElementById('wlUrl').value.trim();
    if (rawUrl && !E.sanitizeUrl(rawUrl)) {
      showToast('ลิงก์ร้านต้องขึ้นต้นด้วย http:// หรือ https://', 'amber');
      return;
    }
    state.wishlist.push({
      id: makeUniqueId('w'),
      brand,
      model: '',
      channel: document.getElementById('wlChannelSelect')?.value || 'Shopee',
      priceThb: rawPrice !== '' ? Math.max(0, E.safeNum(rawPrice, 0)) : '',
      grams: rawGrams !== '' ? Math.max(1, E.safeNum(rawGrams, 40)) : 40,
      url: rawUrl,
      note: ''
    });
    document.getElementById('wlName').value = '';
    document.getElementById('wlTargetPerG').value = '';
    if (document.getElementById('wlGrams')) document.getElementById('wlGrams').value = '40';
    document.getElementById('wlUrl').value = '';
    saveState();
    renderWishlist();
    showToast(`เพิ่มยี่ห้อ "${brand}" ลงลิสต์แล้ว — เลือกรุ่นและปรับน้ำหนัก/ราคาบนการ์ดได้เลย`);
  });

  // Live update Wishlist price/grams without losing focus!
  document.getElementById('wishlistGrid')?.addEventListener('input', (e) => {
    const card = e.target.closest('[data-wl-card]');
    if (!card) return;
    const prInp = e.target.closest('input[data-wl-price]');
    if (prInp) {
      const w = state.wishlist.find((x) => x.id === prInp.dataset.wlPrice);
      if (w) {
        w.priceThb = prInp.value.trim() !== '' ? Math.max(0, E.safeNum(prInp.value, 0)) : '';
        updateWishlistCardMetrics(card, w);
        saveState();
      }
      return;
    }
    const grInp = e.target.closest('input[data-wl-grams]');
    if (grInp) {
      const w = state.wishlist.find((x) => x.id === grInp.dataset.wlGrams);
      if (w) {
        w.grams = Math.max(1, E.safeNum(grInp.value, 40));
        updateWishlistCardMetrics(card, w);
        saveState();
      }
    }
  });

  document.getElementById('wishlistGrid')?.addEventListener('change', (e) => {
    const sel = e.target.closest('select[data-wl-model]');
    if (sel) {
      const w = state.wishlist.find((x) => x.id === sel.dataset.wlModel);
      if (!w) return;
      w.model = sel.value;
      const bInfo = E.MATCHA_BRAND_CATALOG[w.brand];
      const mod = bInfo?.models?.find((x) => x.name === w.model);
      if (mod) w.grams = mod.grams;
      saveState();
      renderWishlist();
      if (w.model) showToast(`เลือกรุ่น ${w.brand} — ${w.model} แล้ว`);
      return;
    }
    const chSel = e.target.closest('select[data-wl-channel]');
    if (chSel) {
      const w = state.wishlist.find((x) => x.id === chSel.dataset.wlChannel);
      if (w) { w.channel = chSel.value; saveState(); }
      return;
    }
    const txt = e.target.closest('input[data-wl-model-text]');
    if (txt) {
      const w = state.wishlist.find((x) => x.id === txt.dataset.wlModelText);
      if (w) { w.model = txt.value.trim(); saveState(); }
    }
  });

  document.getElementById('wishlistGrid')?.addEventListener('click', (e) => {
    const delBtn = e.target.closest('button[data-wl-del]');
    if (delBtn) {
      state.wishlist = state.wishlist.filter((w) => w.id !== delBtn.dataset.wlDel);
      saveState();
      renderWishlist();
      return;
    }
    const buyBtn = e.target.closest('button[data-wl-buy]');
    if (buyBtn) {
      const w = state.wishlist.find((x) => x.id === buyBtn.dataset.wlBuy);
      if (!w) return;
      const brandName = w.brand || w.name || 'Matcha';
      const bInfo = E.MATCHA_BRAND_CATALOG[brandName];
      const mod = bInfo?.models?.find((x) => x.name === w.model);
      const fullName = w.model ? `${brandName} ${w.model}` : brandName;
      const grams = Math.max(1, E.safeNum(w.grams, mod ? mod.grams : 40));
      const paid = Math.max(0, E.safeNum(w.priceThb, 0));
      const perG = grams > 0 ? paid / grams : 0;
      state.inventory.push(E.normalizeInventoryItem({
        id: makeUniqueId('m'),
        name: fullName,
        tier: mod ? mod.tier : (w.tier || (perG > 0 && perG <= 9 ? 'Daily Driver' : (perG <= 14 ? 'Mid-Premium' : 'Tasting / Special'))),
        origin: bInfo ? bInfo.origin : (w.origin || 'Uji'),
        channel: w.channel || 'Shopee',
        grams,
        initialGrams: grams,
        paidThb: Number(paid.toFixed(2)),
        bbf: E.addMonthsLocalIsoDate(6),
        status: 'freezer',
        openedAt: null,
        note: mod ? mod.profile : `ซื้อจาก ${w.channel || 'Shopee'} (ย้ายจาก Wishlist)`,
        tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0, bestDrink: 'Matcha Latte', note: '' }
      }));
      state.wishlist = state.wishlist.filter((x) => x.id !== w.id);
      saveState();
      renderTab(activeTab);
      showToast(`ย้าย "${fullName}" (${grams}g • ${fmtMoney(paid, 0)}) เข้าช่องฟรีซเรียบร้อยแล้ว!`);
    }
  });

  // Photo Journal Upload (IndexedDB backed, max 480px JPEG with proportional downscale <= 385,000 chars)
  function encodePhotoWithinLimit(canvas) {
    const MAX_CHARS = 385000;
    const qualities = [0.72, 0.60, 0.48, 0.40];
    for (let i = 0; i < qualities.length; i++) {
      const url = canvas.toDataURL('image/jpeg', qualities[i]);
      if (url.length <= MAX_CHARS) return url;
    }
    const maxWidths = [360, 280, 220, 160];
    const scaledQualities = [0.55, 0.40, 0.30];
    let lastUrl = '';
    for (let wIdx = 0; wIdx < maxWidths.length; wIdx++) {
      const targetMax = maxWidths[wIdx];
      const srcW = Math.max(1, canvas.width);
      const srcH = Math.max(1, canvas.height);
      const scale = Math.min(1, targetMax / Math.max(srcW, srcH));
      const tmp = document.createElement('canvas');
      tmp.width = Math.max(1, Math.round(srcW * scale));
      tmp.height = Math.max(1, Math.round(srcH * scale));
      const tCtx = tmp.getContext('2d');
      if (tCtx) tCtx.drawImage(canvas, 0, 0, tmp.width, tmp.height);
      for (let qIdx = 0; qIdx < scaledQualities.length; qIdx++) {
        lastUrl = tmp.toDataURL('image/jpeg', scaledQualities[qIdx]);
        if (lastUrl.length <= MAX_CHARS) return lastUrl;
      }
    }
    return lastUrl || canvas.toDataURL('image/jpeg', 0.30);
  }

  document.getElementById('photoFileInput')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = async () => {
        const maxW = 480;
        const scale = Math.min(1, maxW / Math.max(1, img.width));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = encodePhotoWithinLimit(canvas);
        if (!isSafePhotoDataUrl(dataUrl)) {
          showToast(tr('ไม่สามารถประมวลผลรูปภาพนี้ได้', 'Could not process this image'), 'rose');
          return;
        }
        const brandId = document.getElementById('photoBrandSelect')?.value || '';
        const brand = state.inventory.find((m) => m.id === brandId);
        const photoObj = {
          id: makeUniqueId('p'),
          createdAt: Date.now(),
          date: E.formatLocalIsoDate(new Date()),
          matchaId: brandId,
          matchaName: brand?.name || 'Matcha',
          caption: (document.getElementById('photoCaptionInput')?.value || '').trim(),
          dataUrl,
          cloudSynced: false
        };
        state.photos.unshift(photoObj);
        if (state.photos.length > 24) {
          state.photos = state.photos.slice(0, 24);
        }
        if (document.getElementById('photoCaptionInput')) document.getElementById('photoCaptionInput').value = '';
        if (usingIndexedDbForPhotos) {
          const idbRes = await S.replaceAllPhotos(state.photos);
          if (!idbRes.ok) {
            usingIndexedDbForPhotos = false;
            saveState();
          }
        } else {
          saveState();
        }
        renderPhotos();
        showToast('บันทึกภาพแก้วมัทฉะเรียบร้อยแล้ว!');
        if (typeof uploadPhotoToCloud === 'function' && getAutoSyncCfg()) {
          uploadPhotoToCloud(photoObj);
        }
      };
      img.src = String(ev.target?.result || '');
    };
    reader.readAsDataURL(f);
    e.target.value = '';
  });

  document.getElementById('photoGalleryGrid')?.addEventListener('click', async (e) => {
    const del = e.target.closest('button[data-photo-del]');
    if (!del) return;
    const id = del.dataset.photoDel;
    state.photos = state.photos.filter((p) => p.id !== id);
    if (usingIndexedDbForPhotos) {
      await S.deletePhoto(id);
    } else {
      saveState();
    }
    renderPhotos();
    showToast('ลบรูปเรียบร้อยแล้ว', 'amber');
    if (typeof deletePhotoFromCloud === 'function' && getAutoSyncCfg()) {
      deletePhotoFromCloud(id);
    }
  });

  document.getElementById('btnSyncPhotosNow')?.addEventListener('click', async () => {
    if (!getAutoSyncCfg()) {
      showToast(tr('กรุณาเปิดซิงค์อัตโนมัติก่อนเพื่อซิงค์รูปภาพข้ามเครื่อง', 'Enable Auto-Sync first to sync Photo Journal across devices'), 'amber', { duration: 4000 });
      renderAutoSyncUI();
      openModal('autoSyncModal');
      applyPageLanguage();
      return;
    }
    if (typeof syncPhotosWithCloud === 'function') {
      await syncPhotosWithCloud({ silent: false });
    }
  });

  // Safe Supabase Cloud Sync (with conflict check & pull confirmation)
  document.getElementById('btnSaveCloudCfg')?.addEventListener('click', () => {
    const prev = getCloudCfg();
    const rawUrl = document.getElementById('cloudUrlInput').value.trim().replace(/\/$/, '');
    if (rawUrl && (!/^https:\/\//i.test(rawUrl) || !E.sanitizeUrl(rawUrl))) {
      showToast('Supabase URL ต้องขึ้นต้นด้วย https://', 'rose');
      return;
    }
    const cfg = {
      ...prev,
      url: rawUrl,
      key: document.getElementById('cloudKeyInput').value.trim(),
      room: document.getElementById('cloudRoomInput').value.trim()
    };
    try { localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
    renderCloudCfgUI();
    showToast('บันทึกการตั้งค่า Cloud Sync แล้ว');
  });

  async function executeCloudPush(cfg) {
    const nowIso = new Date().toISOString();
    const res = await fetch(`${cfg.url}/rest/v1/eve_matcha_sync`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify({ room_id: cfg.room, payload: state, updated_at: nowIso })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    try {
      localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify({ ...cfg, lastSyncAt: nowIso }));
    } catch (e) {}
    renderCloudCfgUI();
    showToast('☁️ ส่งข้อมูลขึ้น Cloud เรียบร้อยแล้ว!');
  }

  document.getElementById('btnCloudPush')?.addEventListener('click', async () => {
    const cfg = getCloudCfg();
    if (!cfg.url || !cfg.key || !cfg.room) {
      showToast('กรุณากรอก Supabase URL, Key และ Sync Key ก่อน', 'amber');
      return;
    }
    try {
      const checkRes = await fetch(
        `${cfg.url}/rest/v1/eve_matcha_sync?room_id=eq.${encodeURIComponent(cfg.room)}&select=updated_at`,
        { headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` } }
      );
      if (checkRes.ok) {
        const rows = await checkRes.json();
        const remoteUpdated = rows?.[0]?.updated_at;
        if (remoteUpdated && cfg.lastSyncAt && new Date(remoteUpdated).getTime() > new Date(cfg.lastSyncAt).getTime() + 1000) {
          askConfirm(
            tr(
              `ข้อมูลบน Cloud ถูกอัปเดตใหม่กว่าเครื่องนี้ (${new Date(remoteUpdated).toLocaleString('th-TH')}) ยืนยันส่งทับใช่ไหม?`,
              `Cloud data is newer (${new Date(remoteUpdated).toLocaleString('en-US')}). Overwrite Cloud with this device?`
            ),
            async () => {
              try { await executeCloudPush(cfg); } catch (err) { showToast('ส่งขึ้น Cloud ไม่สำเร็จ', 'rose'); }
            }
          );
          return;
        }
      }
      await executeCloudPush(cfg);
    } catch (err) {
      showToast('ส่งขึ้น Cloud ไม่สำเร็จ ตรวจสอบ URL/Key และตาราง eve_matcha_sync', 'rose');
    }
  });

  document.getElementById('btnCloudPull')?.addEventListener('click', () => {
    const cfg = getCloudCfg();
    if (!cfg.url || !cfg.key || !cfg.room) {
      showToast('กรุณากรอก Supabase URL, Key และ Sync Key ก่อน', 'amber');
      return;
    }
    askConfirm('ดึงข้อมูลจาก Cloud มาแทนที่ข้อมูลในเครื่องนี้ใช่ไหม? (แนะนำสำรองไฟล์ .json ก่อนหากมีการแก้ไขค้างไว้)', async () => {
      try {
        const res = await fetch(
          `${cfg.url}/rest/v1/eve_matcha_sync?room_id=eq.${encodeURIComponent(cfg.room)}&select=payload,updated_at`,
          { headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` } }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const rows = await res.json();
        if (!Array.isArray(rows) || !rows[0]?.payload) throw new Error('ไม่พบข้อมูลในห้องนี้');
        const migrated = E.migrateMatchaBackup(rows[0].payload);
        await applyMigratedState(migrated);
        try {
          localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify({ ...cfg, lastSyncAt: rows[0].updated_at || new Date().toISOString() }));
        } catch (e) {}
        renderCloudCfgUI();
        showToast('⬇️ ดึงข้อมูลล่าสุดจาก Cloud เรียบร้อยแล้ว!');
      } catch (err) {
        showToast('ดึงข้อมูลจาก Cloud ไม่สำเร็จ ตรวจสอบการตั้งค่า Supabase', 'rose');
      }
    });
  });

  document.getElementById('btnCopySupabaseSql')?.addEventListener('click', async () => {
    const sql = document.getElementById('supabaseSqlSnippet')?.textContent || '';
    try {
      await navigator.clipboard.writeText(sql);
      showToast('คัดลอกคำสั่ง SQL แล้ว!');
    } catch (e) {
      showToast('คัดลอกอัตโนมัติไม่ได้ กรุณาเลือกข้อความเพื่อคัดลอก', 'amber');
    }
  });

  // ==================== BREW RATIO STUDIO (S/M/L) ====================
  const ratioState = { size: 'M', strength: 'standard', base: 'milk' };

  function renderRatioGlassSvg(res) {
    if (res.base === 'usucha') {
      return `
        <svg viewBox="0 0 120 140" class="w-full h-full drop-shadow-sm" aria-hidden="true">
          <ellipse cx="60" cy="118" rx="38" ry="6" fill="currentColor" opacity="0.1" />
          <path d="M18 52 Q16 112 60 116 Q104 112 102 52 Z" fill="#1F2F27" stroke="#DFC080" stroke-width="1.6" />
          <ellipse cx="60" cy="54" rx="41" ry="8" fill="#4EA874" />
          <ellipse cx="60" cy="53" rx="34" ry="5" fill="#9DE3B5" opacity="0.8" />
          <text x="60" y="92" text-anchor="middle" fill="#DFC080" font-size="11" font-weight="800" font-family="JetBrains Mono, monospace">${res.grams}g • ${res.whiskWaterMl}ml</text>
        </svg>
      `;
    }
    const baseColors = {
      milk: { fill: '#F7F3E9', stroke: '#DFC080', label: 'นมสด' },
      oat: { fill: '#EADBC0', stroke: '#C9A663', label: 'นมโอ๊ต' },
      coconut: { fill: '#DCF5F0', stroke: '#7CCBBF', label: 'น้ำมะพร้าว' },
      yuzu: { fill: '#FDE68A', stroke: '#F59E0B', label: 'ยูซุโซดา' }
    };
    const bc = baseColors[res.base] || baseColors.milk;
    const matchaH = res.strength === 'rich' ? 38 : (res.strength === 'light' ? 24 : 31);
    return `
      <svg viewBox="0 0 110 150" class="w-full h-full drop-shadow-sm" aria-hidden="true">
        <defs>
          <clipPath id="tallGlassClip">
            <path d="M22 18 L88 18 L80 132 Q79 138 72 138 L38 138 Q31 138 30 132 Z" />
          </clipPath>
        </defs>
        <ellipse cx="55" cy="143" rx="30" ry="4" fill="currentColor" opacity="0.12" />
        <g clip-path="url(#tallGlassClip)">
          <rect x="20" y="${26 + matchaH}" width="70" height="${120 - matchaH}" fill="${bc.fill}" />
          <rect x="20" y="26" width="70" height="${matchaH}" fill="#2E7D54" />
          <ellipse cx="55" cy="26" rx="34" ry="4.5" fill="#8AE2B4" opacity="0.85" />
          <rect x="33" y="42" width="16" height="16" rx="3" fill="#FFFFFF" opacity="0.32" transform="rotate(-10 41 50)" />
          <rect x="57" y="54" width="16" height="16" rx="3" fill="#FFFFFF" opacity="0.28" transform="rotate(14 65 62)" />
          <rect x="42" y="76" width="16" height="16" rx="3" fill="#FFFFFF" opacity="0.24" transform="rotate(-6 50 84)" />
        </g>
        <path d="M22 18 L88 18 L80 132 Q79 138 72 138 L38 138 Q31 138 30 132 Z" fill="none" stroke="${bc.stroke}" stroke-width="2" />
        <text x="55" y="124" text-anchor="middle" fill="#16241D" font-size="9.5" font-weight="800" font-family="JetBrains Mono, monospace">${res.size} • ${res.baseMl}ml</text>
      </svg>
    `;
  }

  function renderBrewRatio() {
    const res = E.calcBrewRatio(ratioState);
    document.querySelectorAll('.ratio-size-btn').forEach((b) => b.classList.toggle('active', b.dataset.ratioSize === ratioState.size));
    document.querySelectorAll('.ratio-str-btn').forEach((b) => b.classList.toggle('active', b.dataset.ratioStr === ratioState.strength));
    document.querySelectorAll('.ratio-base-btn').forEach((b) => b.classList.toggle('active', b.dataset.ratioBase === ratioState.base));

    const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const baseLabels = { milk: 'นมวัวสด', oat: 'นมโอ๊ต', coconut: 'น้ำมะพร้าว', usucha: 'ชงใส (ไม่ผสมนม)', yuzu: 'ยูซุ + โซดา/โทนิค' };
    setT('ratioDrinkTitle', res.drinkName);
    setT('ratioCafPill', `~${res.caffeineMg} mg caf • ${res.theanineMg} mg L-Th`);
    setT('ratioOutGrams', `${res.grams} g`);
    setT('ratioOutTemp', res.temp);
    setT('ratioOutWater', `${res.whiskWaterMl} ml`);
    setT('ratioBaseLabel', baseLabels[res.base] || 'ฐานเครื่องดื่ม');
    setT('ratioOutBase', res.baseMl > 0 ? `${res.baseMl} ml` : '—');
    setT('ratioOutIce', res.iceGrams > 0 ? `${res.iceGrams}g • ${res.whiskSec}s` : `ไม่ใส่น้ำแข็ง • ${res.whiskSec}s`);
    setT('ratioOutTip', `💡 ${res.tip}`);
    const gv = document.getElementById('ratioGlassVisual');
    if (gv) gv.innerHTML = renderRatioGlassSvg(res);
    syncDynamicLang('subtab-ratio');
  }

  document.querySelectorAll('.ratio-size-btn').forEach((b) => b.addEventListener('click', () => { ratioState.size = b.dataset.ratioSize; renderBrewRatio(); }));
  document.querySelectorAll('.ratio-str-btn').forEach((b) => b.addEventListener('click', () => { ratioState.strength = b.dataset.ratioStr; renderBrewRatio(); }));
  document.querySelectorAll('.ratio-base-btn').forEach((b) => b.addEventListener('click', () => { ratioState.base = b.dataset.ratioBase; renderBrewRatio(); }));
  document.getElementById('btnBrewFromRatio')?.addEventListener('click', () => {
    const res = E.calcBrewRatio(ratioState);
    if (!openQuickBrewModal(null)) return;
    const gInp = document.getElementById('qbGramsInput');
    if (gInp) gInp.value = String(res.grams);
    const dSel = document.getElementById('qbDrinkSelect');
    if (dSel) {
      const idx = Array.from(dSel.options).findIndex((o) => o.dataset.dtype === res.drinkType);
      if (idx >= 0) dSel.selectedIndex = idx;
    }
    updateQuickBrewPreview();
  });
  document.getElementById('btnTimerFromRatio')?.addEventListener('click', () => {
    const res = E.calcBrewRatio(ratioState);
    setTimerSec(res.whiskSec);
    document.querySelector('.subtab-btn[data-subtab="picker"]')?.click();
  });

  // ==================== JAPANESE MATCHA ENCYCLOPEDIA (52 MODELS) ====================
  function renderEncyclopedia() {
    const brandSel = document.getElementById('encBrandFilter');
    if (brandSel && brandSel.options.length <= 1) {
      Object.entries(E.MATCHA_BRAND_CATALOG).forEach(([brand, info]) => {
        const opt = document.createElement('option');
        opt.value = brand;
        opt.textContent = `${brand} (${info.models.length})`;
        brandSel.appendChild(opt);
      });
    }
    const items = E.searchMatchaCatalog({
      query: document.getElementById('encSearchInput')?.value || '',
      brand: brandSel?.value || 'ALL',
      origin: document.getElementById('encOriginFilter')?.value || 'ALL',
      tier: document.getElementById('encTierFilter')?.value || 'ALL',
      flavor: document.getElementById('encFlavorFilter')?.value || 'ALL'
    });
    const badge = document.getElementById('encCountBadge');
    if (badge) badge.textContent = `${items.length} รุ่น`;

    const tagLabels = { nutty: '🥜 Nutty', umami: '🌿 Umami', sweet: '🍯 Sweet', creamy: '🥛 Creamy', bold: '🔥 Bold', latte: '🧊 Latte', refreshing: '✨ Fresh' };
    const grid = document.getElementById('encyclopediaGrid');
    if (!grid) return;
    grid.innerHTML = items.length
      ? items.map((m) => `
          <div class="surface-card rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div class="space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="text-[10px] font-bold uppercase tracking-wider" style="color: var(--text-secondary);">${esc(m.brand)} • ${esc(m.origin)}</div>
                  <h3 class="text-sm font-extrabold mt-0.5 truncate">${esc(m.name)}</h3>
                </div>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${tierBadgeClass(m.tier)}">${esc(m.tier)}</span>
              </div>
              <p class="text-xs leading-relaxed" style="color: var(--text-secondary);">${esc(m.profile)}</p>
              <div class="flex flex-wrap items-center gap-1">
                <span class="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full badge-neutral">${m.grams}g</span>
                ${(m.flavorTags || []).map((t) => `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full badge-emerald">${esc(tagLabels[t] || t)}</span>`).join('')}
              </div>
            </div>
            <div class="flex items-center gap-1.5 pt-1">
              <button type="button" data-enc-wl="1" data-brand="${esc(m.brand)}" data-model="${esc(m.name)}" data-grams="${m.grams}" class="flex-1 py-1.5 px-2.5 rounded-xl surface-card text-[11px] font-bold hover:opacity-85">❤️ ใส่ Wishlist</button>
              <button type="button" data-enc-inv="1" data-brand="${esc(m.brand)}" data-model="${esc(m.name)}" data-grams="${m.grams}" data-tier="${esc(m.tier)}" data-origin="${esc(m.origin)}" data-profile="${esc(m.profile)}" class="flex-1 py-1.5 px-2.5 rounded-xl matcha-gradient text-white text-[11px] font-bold hover:opacity-95">+ เข้าคลังเลย</button>
            </div>
          </div>
        `).join('')
      : '<div class="surface-card rounded-2xl p-6 text-center text-xs col-span-full" style="color: var(--text-secondary);">ไม่พบรุ่นมัทฉะตามตัวกรองที่เลือก</div>';
    syncDynamicLang('wl-subtab-encyclopedia');
  }

  document.querySelectorAll('.wl-subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.wlSubtab;
      document.querySelectorAll('.wl-subtab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.wl-subtab-panel').forEach((p) => p.classList.add('hidden'));
      document.getElementById(`wl-subtab-${target}`)?.classList.remove('hidden');
      if (target === 'encyclopedia') renderEncyclopedia();
      else renderWishlist();
      syncDynamicLang(`wl-subtab-${target}`);
    });
  });
  ['encSearchInput', 'encBrandFilter', 'encOriginFilter', 'encTierFilter', 'encFlavorFilter'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderEncyclopedia);
    document.getElementById(id)?.addEventListener('change', renderEncyclopedia);
  });
  document.getElementById('encyclopediaGrid')?.addEventListener('click', (e) => {
    const wlBtn = e.target.closest('button[data-enc-wl]');
    if (wlBtn) {
      const brand = wlBtn.dataset.brand;
      const model = wlBtn.dataset.model;
      const grams = Math.max(1, E.safeNum(wlBtn.dataset.grams, 40));
      state.wishlist.unshift({ id: makeUniqueId('w'), brand, model, channel: 'Shopee', priceThb: '', grams, url: '', note: '' });
      saveState();
      renderWishlist();
      showToast(`เพิ่ม ${brand} — ${model} ลง Wishlist แล้ว ❤️`);
      return;
    }
    const invBtn = e.target.closest('button[data-enc-inv]');
    if (invBtn) {
      openMatchaModal(null);
      document.getElementById('mName').value = `${invBtn.dataset.brand} ${invBtn.dataset.model}`;
      document.getElementById('mInitialGrams').value = invBtn.dataset.grams || '40';
      document.getElementById('mGrams').value = invBtn.dataset.grams || '40';
      document.getElementById('mTier').value = invBtn.dataset.tier || 'Mid-Premium';
      document.getElementById('mOrigin').value = invBtn.dataset.origin || 'Uji';
      document.getElementById('mNote').value = invBtn.dataset.profile || '';
      updateMatchaPreview();
    }
  });

  // ==================== RESTOCK LOT & PRICE HISTORY MODAL ====================
  function getRestockPaidThb() {
    const raw = Math.max(0, E.safeNum(document.getElementById('rsAddPaid')?.value, 0));
    const cur = document.getElementById('rsPaidCurrency')?.value || 'THB';
    return E.convertCurrencyToThb(raw, cur, state.settings);
  }

  function updateRestockCompare() {
    const id = document.getElementById('restockMatchaId')?.value;
    const item = state.inventory.find((m) => m.id === id);
    const box = document.getElementById('rsLiveCompare');
    if (!item || !box) return;
    const addG = Math.max(0, E.safeNum(document.getElementById('rsAddGrams')?.value, 0));
    const addP = getRestockPaidThb();
    const prevPg = item.initialGrams > 0 ? item.paidThb / item.initialGrams : 0;
    const lotPg = addG > 0 ? addP / addG : 0;
    const diff = lotPg - prevPg;
    const newPg = (item.initialGrams + addG) > 0 ? (item.paidThb + addP) / (item.initialGrams + addG) : 0;
    const verdict = addG <= 0 ? 'กรอกน้ำหนักที่ซื้อเพิ่ม' : (diff <= -0.1 ? `🟢 รอบนี้ถูกกว่าเดิม ${fmtMoney(diff, 2)}/g` : (diff >= 0.1 ? `🟡 รอบนี้แพงกว่าเดิม +${fmtMoney(diff, 2)}/g` : '⚪ ราคาเท่าเดิม'));
    box.innerHTML = `
      <div class="flex justify-between"><span>ล็อตใหม่: <strong>${fmtMoney(lotPg, 2)}/g</strong></span><span>${verdict}</span></div>
      <div class="flex justify-between" style="color: var(--text-secondary);"><span>ต้นทุนเฉลี่ยใหม่: <strong>${fmtMoney(newPg, 2)}/g</strong></span><span>คงเหลือรวม: <strong>${fmt(item.grams + addG, 0)}g</strong></span></div>
    `;
  }

  function openRestockModal(item) {
    if (!item) return;
    document.getElementById('restockMatchaId').value = item.id;
    document.getElementById('restockModalTitle').textContent = `📦 เติมสต็อก: ${item.name}`;
    const prevPg = item.initialGrams > 0 ? item.paidThb / item.initialGrams : 0;
    document.getElementById('restockSubtitle').textContent = `คงเหลือปัจจุบัน ${fmt(item.grams, 0)}g • ต้นทุนเดิม ${fmtMoney(prevPg, 2)}/g`;
    document.getElementById('rsAddGrams').value = '40';
    if (document.getElementById('rsPaidCurrency')) document.getElementById('rsPaidCurrency').value = 'THB';
    document.getElementById('rsAddPaid').value = String(Math.round(prevPg * 40) || 400);
    document.getElementById('rsChannel').value = item.channel || 'Shopee';
    document.getElementById('rsBbf').value = E.addMonthsLocalIsoDate(6);
    document.getElementById('rsNote').value = '';
    updateRestockCompare();

    const hist = Array.isArray(item.purchaseHistory) && item.purchaseHistory.length
      ? item.purchaseHistory
      : [{ date: 'ล็อตตั้งต้น', grams: item.initialGrams, paidThb: item.paidThb, perGram: Number(prevPg.toFixed(2)), channel: item.channel, note: item.note || '' }];
    document.getElementById('rsHistoryList').innerHTML = hist.map((h) => `
      <div class="flex items-center justify-between gap-2 rounded-xl px-3 py-2" style="background-color: var(--bg-subtle);">
        <div class="min-w-0">
          <div class="font-bold truncate">${esc(h.channel || 'Shopee')} • ${fmt(h.grams, 0)}g • ${fmtMoney(h.paidThb, 2)}</div>
          <div class="text-[10px]" style="color: var(--text-secondary);">${esc(formatThaiDate(h.date))}${h.note ? ` • ${esc(h.note)}` : ''}</div>
        </div>
        <span class="font-mono-num font-extrabold shrink-0">${fmtMoney(h.perGram, 2)}/g</span>
      </div>
    `).join('');

    openModal('restockModal');
  }

  ['btnCloseRestockModal', 'btnCancelRestockModal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => closeModal('restockModal'));
  });
  ['rsAddGrams', 'rsAddPaid'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', updateRestockCompare);
  });
  document.getElementById('rsPaidCurrency')?.addEventListener('change', updateRestockCompare);
  document.getElementById('btnConfirmRestock')?.addEventListener('click', () => {
    const id = document.getElementById('restockMatchaId').value;
    const idx = state.inventory.findIndex((m) => m.id === id);
    if (idx === -1) return;
    const addGrams = E.safeNum(document.getElementById('rsAddGrams').value, 0);
    const addPaidThb = getRestockPaidThb();
    if (addGrams <= 0) { showToast('กรุณากรอกน้ำหนักกรัมที่ซื้อเพิ่ม', 'rose'); return; }
    const res = E.applyRestockLot(state.inventory[idx], {
      addGrams,
      addPaidThb,
      channel: document.getElementById('rsChannel').value,
      bbf: document.getElementById('rsBbf').value,
      note: document.getElementById('rsNote').value,
      date: E.formatLocalIsoDate(new Date())
    });
    state.inventory[idx] = res.updatedItem;
    saveState();
    closeModal('restockModal');
    renderTab(activeTab);
    showToast(`เติมสต็อก ${res.updatedItem.name} +${fmt(addGrams, 0)}g (เฉลี่ยใหม่ ${fmtMoney(res.newPerGram, 2)}/g) แล้ว!`);
  });

  // ==================== PWA INSTALL GUIDE MODAL ====================
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.getElementById('btnNativePwaInstall')?.classList.remove('hidden');
  });
  document.getElementById('btnOpenInstallGuide')?.addEventListener('click', () => {
    closeMobileSidebar();
    openModal('installGuideModal');
  });
  ['btnCloseInstallGuide', 'btnCloseInstallGuideBottom'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => closeModal('installGuideModal'));
  });
  document.getElementById('btnNativePwaInstall')?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('btnNativePwaInstall')?.classList.add('hidden');
    closeModal('installGuideModal');
  });

  // ==================== EXPORT STUDIO (AESTHETIC IG STORY & EDITORIAL TEMPLATES) ====================
  let preparedPosterDataUrl = '';
  let preparedPosterFile = null;
  let preparedPosterFilename = 'matcha_receipt_story.png';
  let preparedPosterObjectUrl = '';
  let activePosterTemplate = 'receipt'; // 'receipt' | 'stock' | 'persona' | 'review' | 'magazine'
  let customPosterBgDataUrl = null;
  let posterRenderToken = 0;

  function cleanupPosterPreview() {
    posterRenderToken++;
    if (preparedPosterObjectUrl) {
      try { URL.revokeObjectURL(preparedPosterObjectUrl); } catch (e) {}
      preparedPosterObjectUrl = '';
    }
    preparedPosterDataUrl = '';
    preparedPosterFile = null;
    const imgEl = document.getElementById('posterPreviewImg');
    if (imgEl) imgEl.removeAttribute('src');
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawImageCover(ctx, img, x, y, w, h) {
    if (!img || !img.width || !img.height) return;
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function loadImageAsync(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function setPosterPreviewFromCanvas(canvas, filename, renderToken = posterRenderToken) {
    if (renderToken !== posterRenderToken) return;
    preparedPosterFilename = filename;
    preparedPosterDataUrl = canvas.toDataURL('image/png');
    preparedPosterFile = null;
    if (preparedPosterObjectUrl) {
      try { URL.revokeObjectURL(preparedPosterObjectUrl); } catch (e) {}
      preparedPosterObjectUrl = '';
    }
    const imgEl = document.getElementById('posterPreviewImg');
    if (imgEl) imgEl.src = preparedPosterDataUrl;
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => {
        if (!blob || renderToken !== posterRenderToken) return;
        if (preparedPosterObjectUrl) {
          try { URL.revokeObjectURL(preparedPosterObjectUrl); } catch (e) {}
        }
        preparedPosterObjectUrl = URL.createObjectURL(blob);
        try {
          preparedPosterFile = new File([blob], filename, { type: 'image/png' });
        } catch (e) {
          preparedPosterFile = null;
        }
      }, 'image/png');
    }
  }

  // Template 1: Viral Aesthetic Japanese Matcha Bar Receipt (9:16 IG Story)
  async function renderReceiptStoryTemplate(bgImg, crestImg) {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const now = new Date();
    const localDate = E.formatLocalIsoDate(now);
    const latestBrew = state.brewLogs.length ? state.brewLogs[state.brewLogs.length - 1] : null;
    const featuredTin = latestBrew
      ? (state.inventory.find((x) => x.id === latestBrew.matchaId) || null)
      : (state.inventory.find((x) => x.status === 'opened') || state.inventory[0] || null);

    const cupBrand = latestBrew ? latestBrew.matchaName : (featuredTin?.name || 'Ceremonial Matcha');
    const cupDrink = latestBrew ? (latestBrew.drinkName || 'Iced Matcha Latte') : 'Iced Matcha Latte';
    const cupGrams = latestBrew ? latestBrew.gramsUsed : state.settings.gramsPerCup;
    const cupCost = latestBrew ? latestBrew.costThb : m.latteCost;
    const powderOnly = featuredTin && featuredTin.initialGrams > 0
      ? Number(((featuredTin.paidThb / featuredTin.initialGrams) * cupGrams).toFixed(2))
      : Number((m.avgPerGram * cupGrams).toFixed(2));
    const addonCost = Math.max(0, Number((cupCost - powderOnly).toFixed(2)));
    const cafePrice = state.settings.cafeAvgThb || 155;
    const savedCup = Math.max(0, Number((cafePrice - cupCost).toFixed(2)));
    const brandTitle = (state.settings.profileName || 'EVE MATCHA').trim().toUpperCase();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    // Full-bleed Kyoto Photo Backdrop + warm atmospheric gradient
    if (bgImg) {
      drawImageCover(ctx, bgImg, 0, 0, 1080, 1920);
      const scrim = ctx.createLinearGradient(0, 0, 0, 1920);
      scrim.addColorStop(0, 'rgba(12, 26, 19, 0.52)');
      scrim.addColorStop(0.5, 'rgba(15, 32, 24, 0.36)');
      scrim.addColorStop(1, 'rgba(10, 22, 16, 0.72)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, 1080, 1920);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
      grad.addColorStop(0, '#13281E');
      grad.addColorStop(1, '#204231');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1920);
    }

    // Top minimal IG caption header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F6E9CC';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HOME MATCHA BAR  •  KYOTO RITUAL', 540, 130);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 700 72px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Today's Matcha Receipt", 540, 214);

    // Floating Cream Thermal Receipt Paper with Zigzag Top & Bottom Edges
    const rx = 130, ry = 290, rw = 820, rh = 1370;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 54;
    ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#FAF6ED';
    ctx.beginPath();
    ctx.moveTo(rx, ry + 18);
    const teeth = 28;
    const tw = rw / teeth;
    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(rx + i * tw + tw / 2, ry);
      ctx.lineTo(rx + (i + 1) * tw, ry + 18);
    }
    ctx.lineTo(rx + rw, ry + rh - 18);
    for (let i = teeth - 1; i >= 0; i--) {
      ctx.lineTo(rx + i * tw + tw / 2, ry + rh);
      ctx.lineTo(rx + i * tw, ry + rh - 18);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Receipt Header + Crest
    if (crestImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(540, ry + 108, 48, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(crestImg, 492, ry + 60, 96, 96);
      ctx.restore();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#16241D';
    ctx.font = '800 34px "JetBrains Mono", monospace';
    ctx.fillText(`${brandTitle} TEA BAR`, 540, ry + 206, rw - 110);
    ctx.fillStyle = '#5B6B62';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`ORDER #${String(Math.max(1, state.brewLogs.length)).padStart(3, '0')}  •  ${localDate}`, 540, ry + 248, rw - 110);

    const drawDash = (yPos) => {
      ctx.strokeStyle = 'rgba(22, 36, 29, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(rx + 54, yPos);
      ctx.lineTo(rx + rw - 54, yPos);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    drawDash(ry + 286);

    // Drink Hero Title on Receipt
    ctx.fillStyle = '#1A3628';
    ctx.font = '800 38px "Plus Jakarta Sans", "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(cupBrand.length > 26 ? cupBrand.slice(0, 25) + '…' : cupBrand, 540, ry + 356);
    ctx.fillStyle = '#526259';
    ctx.font = '600 25px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(`${cupDrink}  •  ${cupGrams}g Ceremonial Shot`, 540, ry + 402);

    drawDash(ry + 444);

    // Itemized Receipt Rows
    const drawRow = (label, val, yPos, bold = false, color = '#16241D') => {
      ctx.fillStyle = color;
      ctx.font = `${bold ? '800' : '600'} ${bold ? 28 : 24}px "JetBrains Mono", "IBM Plex Sans Thai", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(label, rx + 58, yPos);
      ctx.textAlign = 'right';
      ctx.fillText(val, rx + rw - 58, yPos);
    };

    drawRow(`MATCHA POWDER (${cupGrams}g)`, `${fmtMoney(powderOnly, 2)}`, ry + 506);
    drawRow('MILK / MIXER & ICE', `${fmtMoney(addonCost, 2)}`, ry + 562);
    drawRow('CAFFEINE / L-THEANINE', `${Math.round(cupGrams * 32)}mg / ${Math.round(cupGrams * 20)}mg`, ry + 618, false, '#2F5D46');
    drawRow('STASH REMAINING', `${fmt(m.totalGrams, 0)}g (${fmt(m.estCups, 0)} cups)`, ry + 674, false, '#526259');

    drawDash(ry + 720);

    drawRow('HOME BREW TOTAL', `${fmtMoney(cupCost, 2)}`, ry + 786, true, '#16241D');
    drawRow('AVG CAFE PRICE', `${fmtMoney(cafePrice, 2)}`, ry + 840, false, '#7A8780');

    // Green Highlight Savings Stamp Box
    drawRoundedRect(ctx, rx + 56, ry + 882, rw - 112, 118, 20);
    ctx.fillStyle = '#E4F4EB';
    ctx.fill();
    ctx.strokeStyle = '#2C6147';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#14532D';
    ctx.font = '800 34px "Plus Jakarta Sans", "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(`YOU SAVED ${fmtMoney(savedCup, 2)} THIS CUP ✨`, 540, ry + 936);
    ctx.font = '600 22px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(
      tr(`ชงเองฟินกว่า • ประหยัดกว่าคาเฟ่ ~${fmtMoney(m.saveMin, 0)}–${fmtMoney(m.saveMax, 0)}/แก้ว`, `Better than cafe • Save ~${fmtMoney(m.saveMin, 0)}–${fmtMoney(m.saveMax, 0)} per cup`),
      540, ry + 976, rw - 130
    );

    // Circular Vintage Stamp
    ctx.save();
    ctx.translate(rx + rw - 148, ry + 1105);
    ctx.rotate(-0.18);
    ctx.strokeStyle = 'rgba(44, 97, 71, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(44, 97, 71, 0.85)';
    ctx.font = '800 17px "JetBrains Mono", monospace';
    ctx.fillText('CALM FOCUS', 0, -6);
    ctx.fillText('APPROVED', 0, 18);
    ctx.restore();

    // Crisp Stylized Barcode
    const barY = ry + 1150;
    const barPattern = [4, 2, 6, 2, 3, 5, 2, 2, 7, 3, 2, 5, 4, 2, 6, 3, 2, 4, 5, 2, 3, 6, 2, 4, 3, 5, 2, 6, 2, 3, 5, 2, 4, 3];
    let bx = rx + 125;
    ctx.fillStyle = '#16241D';
    barPattern.forEach((w, idx) => {
      if (idx % 2 === 0) ctx.fillRect(bx, barY, w * 4.5, 92);
      bx += w * 4.5 + 4;
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#526259';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('* MATCHA-STUDIO-2026 *', 540, barY + 126);

    // Subtle bottom link
    ctx.fillStyle = '#F6E9CC';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('evematchastock.vercel.app', 540, 1795);
    ctx.textAlign = 'left';

    setPosterPreviewFromCanvas(canvas, `matcha_receipt_${localDate}.png`);
  }

  // Template 2: Aesthetic Matcha Personality & Lineup Story (9:16 IG Story)
  async function renderPersonaStoryTemplate(bgImg, crestImg) {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const p = E.calcMatchaPersona(state.inventory, state.settings);
    const localDate = E.formatLocalIsoDate(new Date());
    const brandTitle = (state.settings.profileName || 'EVE MATCHA').trim().toUpperCase();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    // Deep editorial dark forest background
    ctx.fillStyle = '#0F2218';
    ctx.fillRect(0, 0, 1080, 1920);

    // Top 56% Full-Bleed Matcha Photography with Smooth Editorial Fade
    if (bgImg) {
      drawImageCover(ctx, bgImg, 0, 0, 1080, 1080);
      const fade = ctx.createLinearGradient(0, 0, 0, 1090);
      fade.addColorStop(0, 'rgba(12, 26, 19, 0.45)');
      fade.addColorStop(0.55, 'rgba(15, 34, 24, 0.22)');
      fade.addColorStop(0.88, 'rgba(15, 34, 24, 0.92)');
      fade.addColorStop(1, '#0F2218');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 1080, 1090);
    }

    // Top-left Studio Badge + Top-right Persona Pill
    if (crestImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(106, 114, 34, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(crestImg, 72, 80, 68, 68);
      ctx.restore();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F6E9CC';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(brandTitle, 158, 122, 500);

    drawRoundedRect(ctx, 680, 82, 330, 62, 31);
    ctx.fillStyle = 'rgba(15, 34, 24, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 193, 132, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F2D28B';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(p.badge, 845, 121, 300);

    // Editorial Persona Title over bottom of photo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFC184';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MY MATCHA PERSONALITY', 76, 865);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 700 72px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(p.titleEn, 76, 946, 928);

    ctx.fillStyle = '#A7DFB9';
    ctx.font = '700 34px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(tr(p.titleTh, p.badge), 76, 1008, 928);

    ctx.fillStyle = '#DCE7E0';
    ctx.font = '500 25px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(tr(p.subtitleTh, `Curated home tea bar • ${m.brandCount} brands • ${fmt(m.totalGrams, 0)}g in vault`), 76, 1054, 928);

    // Origin DNA Bar (Yame vs Uji)
    drawRoundedRect(ctx, 76, 1106, 928, 138, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 193, 132, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#DFC184';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TASTE ORIGIN DNA', 112, 1152);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`YAME ${p.yamePct}%  •  UJI ${p.ujiPct}%`, 968, 1152);

    // DNA Progress Segmented Bar (clipped inside pill)
    const barX = 112, barY = 1180, barW = 856, barH = 26;
    ctx.save();
    drawRoundedRect(ctx, barX, barY, barW, barH, 13);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.clip();
    const yW = Math.round(barW * (p.yamePct / 100));
    const uW = Math.round(barW * (p.ujiPct / 100));
    if (yW > 0) {
      ctx.fillStyle = '#DFC184';
      ctx.fillRect(barX, barY, yW, barH);
    }
    if (uW > 0) {
      ctx.fillStyle = '#52B788';
      ctx.fillRect(barX + yW, barY, uW, barH);
    }
    ctx.restore();

    // Top 3 Signature Matcha Lineup
    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFC184';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MY SIGNATURE LINEUP', 76, 1312);

    const lineup = p.topLineup.length ? p.topLineup : [{ name: 'Add your favorite matcha', origin: 'Japan', tier: 'Ceremonial' }];
    lineup.forEach((item, idx) => {
      const ly = 1344 + idx * 96;
      drawRoundedRect(ctx, 76, ly, 928, 78, 20);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fill();
      ctx.fillStyle = '#DFC184';
      ctx.font = '800 26px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`0${idx + 1}`, 110, ly + 48);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 28px "Plus Jakarta Sans", "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(item.name.length > 26 ? item.name.slice(0, 25) + '…' : item.name, 174, ly + 48);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9DB8AA';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText(String(item.origin || 'Uji').toUpperCase(), 968, ly + 47);
    });

    // Bottom Flex Pill: Stash + Cafe Savings
    drawRoundedRect(ctx, 76, 1662, 928, 126, 26);
    ctx.fillStyle = '#E5C88B';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#12261C';
    ctx.font = '800 32px "JetBrains Mono", "IBM Plex Sans Thai", monospace';
    ctx.fillText(
      tr(`${fmt(m.estCups, 0)} แก้วพร้อมชง  •  ${fmtMoney(m.latteCost, 2)} / Latte`, `${fmt(m.estCups, 0)} Cups Ready  •  ${fmtMoney(m.latteCost, 2)} / Latte`),
      540, 1718, 880
    );
    ctx.font = '700 23px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(
      tr(`ประหยัดกว่าคาเฟ่ ${fmtMoney(m.saveMin, 0)}–${fmtMoney(m.saveMax, 0)}/แก้ว  •  คลัง ${m.brandCount} แบรนด์ (${fmt(m.totalGrams, 0)}g)`, `Save ${fmtMoney(m.saveMin, 0)}–${fmtMoney(m.saveMax, 0)}/cup vs cafe  •  ${m.brandCount} Brands (${fmt(m.totalGrams, 0)}g)`),
      540, 1760, 880
    );

    ctx.fillStyle = 'rgba(246, 233, 204, 0.78)';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`evematchastock.vercel.app  •  ${localDate}`, 540, 1852);
    ctx.textAlign = 'left';

    setPosterPreviewFromCanvas(canvas, `matcha_persona_${localDate}.png`);
  }

  // Template 3: Kinfolk / Kyoto Magazine Cover Portfolio (4:5)
  async function renderMagazineTemplate(bgImg, crestImg) {
    const m = E.calcPortfolioMetrics(state.inventory, state.settings);
    const localDate = E.formatLocalIsoDate(new Date());
    const brandTitle = (state.settings.profileName || 'EVE MATCHA').trim().toUpperCase();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    // Warm Cream Paper Base
    ctx.fillStyle = '#F7F3E9';
    ctx.fillRect(0, 0, 1080, 1350);

    // Top Editorial Photograph Framed Cleanly
    ctx.save();
    drawRoundedRect(ctx, 48, 48, 984, 590, 32);
    ctx.clip();
    if (bgImg) {
      drawImageCover(ctx, bgImg, 48, 48, 984, 590);
      const grad = ctx.createLinearGradient(0, 260, 0, 640);
      grad.addColorStop(0, 'rgba(15, 34, 24, 0.08)');
      grad.addColorStop(1, 'rgba(15, 34, 24, 0.78)');
      ctx.fillStyle = grad;
      ctx.fillRect(48, 48, 984, 590);
    } else {
      ctx.fillStyle = '#1A3628';
      ctx.fillRect(48, 48, 984, 590);
    }
    ctx.restore();

    // Title Over Bottom of Photo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F2D28B';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${brandTitle}  •  ISSUE ${localDate.slice(0, 4)}`, 92, 520);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 700 68px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Kyoto Matcha Archive', 92, 594);

    if (crestImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(960, 560, 42, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(crestImg, 918, 518, 84, 84);
      ctx.restore();
    }

    // 4 Clean Editorial Metric Blocks on Cream Paper
    const blocks = [
      ['TOTAL STASH', `${fmt(m.totalGrams, 0)}g`, `${m.brandCount} Brands`],
      ['READY CUPS', `${fmt(m.estCups, 0)}`, `${state.settings.gramsPerCup}g / cup`],
      ['AVG COST', `${fmtMoney(m.avgPerGram, 2)}`, 'per gram'],
      ['HOME LATTE', `${fmtMoney(m.latteCost, 0)}`, `Save ${fmtMoney(m.saveMin, 0)}–${fmtMoney(m.saveMax, 0)}`]
    ];
    blocks.forEach((b, i) => {
      const bx = 56 + i * 246;
      const by = 682;
      drawRoundedRect(ctx, bx, by, 228, 168, 22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#E2D9C8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#738279';
      ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(b[0], bx + 22, by + 44);
      ctx.fillStyle = '#163325';
      ctx.font = '800 42px "JetBrains Mono", monospace';
      ctx.fillText(b[1], bx + 22, by + 102, 184);
      ctx.fillStyle = '#2C6147';
      ctx.font = '600 19px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(b[2], bx + 22, by + 142, 184);
    });

    // 3-Tier Editorial Bars on Deep Forest Card
    drawRoundedRect(ctx, 56, 886, 968, 356, 28);
    ctx.fillStyle = '#142D21';
    ctx.fill();
    ctx.fillStyle = '#DFC184';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('3-TIER COLLECTION MIX', 98, 944);

    const totalG = Math.max(1, m.totalGrams);
    const barCols = ['#52B788', '#DFC184', '#C084FC'];
    Object.entries(m.tiers).forEach(([tName, info], i) => {
      const y = 1006 + i * 76;
      const pct = Math.round((info.grams / totalG) * 100);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tName, 98, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#F2D28B';
      ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.fillText(`${fmt(info.grams, 0)}g (${pct}%)`, 982, y);
      drawRoundedRect(ctx, 98, y + 14, 884, 16, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      if (pct > 0) {
        drawRoundedRect(ctx, 98, y + 14, Math.max(20, Math.round(884 * (pct / 100))), 16, 8);
        ctx.fillStyle = barCols[i];
        ctx.fill();
      }
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#526259';
    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.fillText(`evematchastock.vercel.app  •  ${localDate}`, 540, 1298);
    ctx.textAlign = 'left';

    setPosterPreviewFromCanvas(canvas, `matcha_magazine_${localDate}.png`);
  }

  // Template 4: Editorial Single-Tin Tasting Review Card (4:5 IG Post / Friend Rec)
  async function renderReviewCardTemplate(bgImg, crestImg, matchaItem) {
    const m = matchaItem || state.inventory[0] || {
      name: 'Ceremonial Matcha',
      origin: 'Uji',
      tier: 'Mid-Premium',
      initialGrams: 30,
      paidThb: 450,
      tasting: { aroma: 4.5, umami: 4.5, sweetness: 4, bitterness: 1.5, aftertaste: 4.5, bestDrink: 'Matcha Latte', note: 'หอมละมุน อูมามิชัด ไม่ขมติดลิ้น' }
    };
    const localDate = E.formatLocalIsoDate(new Date());
    const brandTitle = (state.settings.profileName || 'EVE MATCHA').trim().toUpperCase();
    const t = m.tasting || {};
    const overall = E.calcTastingOverallScore(t);
    const pg = m.initialGrams > 0 ? m.paidThb / m.initialGrams : 0;
    const latteCost = E.calcBrewCupCost(pg, state.settings.gramsPerCup, 'latte', state.settings);
    const cafeSave = Math.max(0, (state.settings.cafeAvgThb || 155) - latteCost);

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    // Deep Kyoto Salon Dark Emerald Base
    ctx.fillStyle = '#0F2218';
    ctx.fillRect(0, 0, 1080, 1350);

    // Top Framed Matcha Photo (520px height)
    ctx.save();
    drawRoundedRect(ctx, 44, 44, 992, 520, 32);
    ctx.clip();
    if (bgImg) {
      drawImageCover(ctx, bgImg, 44, 44, 992, 520);
      const grad = ctx.createLinearGradient(0, 180, 0, 564);
      grad.addColorStop(0, 'rgba(12, 26, 19, 0.16)');
      grad.addColorStop(0.65, 'rgba(15, 34, 24, 0.58)');
      grad.addColorStop(1, 'rgba(15, 34, 24, 0.94)');
      ctx.fillStyle = grad;
      ctx.fillRect(44, 44, 992, 520);
    } else {
      ctx.fillStyle = '#193527';
      ctx.fillRect(44, 44, 992, 520);
    }
    ctx.restore();

    // Top-left TASTING REVIEW Pill + Top-right Score Badge
    drawRoundedRect(ctx, 76, 78, 286, 54, 27);
    ctx.fillStyle = 'rgba(15, 34, 24, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 193, 132, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F2D28B';
    ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('★  MATCHA REVIEW', 219, 112);

    // Score Pill (top right)
    drawRoundedRect(ctx, 782, 74, 222, 92, 24);
    ctx.fillStyle = '#E5C88B';
    ctx.fill();
    ctx.fillStyle = '#12261C';
    ctx.font = '800 44px "JetBrains Mono", monospace';
    ctx.fillText(overall !== null ? `${overall.toFixed(1)}` : 'NEW', 893, 126);
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(overall !== null ? 'OUT OF 5.0 ★' : 'TASTING NOTE', 893, 152);

    // Brand Title & Origin Chips over Bottom of Photo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFC184';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`${String(m.origin || 'JAPAN').toUpperCase()}  •  ${String(m.tier || 'CEREMONIAL').toUpperCase()}`, 82, 434, 910);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 700 66px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(m.name.length > 26 ? m.name.slice(0, 25) + '…' : m.name, 82, 512, 916);

    // Middle Split Card: Left = Mini 5-Axis Radar Pentagon, Right = Tasting Note + Best Drink + Bars
    drawRoundedRect(ctx, 44, 594, 992, 506, 30);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 193, 132, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw 5-Axis Pentagon Radar Chart (left half)
    const cx = 290, cy = 852, maxR = 148;
    const radarLabels = ['AROMA', 'UMAMI', 'SWEET', 'SMOOTH', 'FINISH'];
    const smoothnessVal = overall !== null ? Math.max(0, 5 - E.safeNum(t.bitterness, 0)) : 0;
    const radarVals = [
      E.safeNum(t.aroma, 0),
      E.safeNum(t.umami, 0),
      E.safeNum(t.sweetness, 0),
      smoothnessVal,
      E.safeNum(t.aftertaste, 0)
    ];

    // Grid rings (1..5)
    for (let ring = 1; ring <= 5; ring++) {
      const r = (maxR * ring) / 5;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = ring === 5 ? 'rgba(223, 193, 132, 0.35)' : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = ring === 5 ? 2 : 1;
      ctx.stroke();
    }
    // Spokes + Labels
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const lx = cx + Math.cos(ang) * (maxR + 34);
      const ly = cy + Math.sin(ang) * (maxR + 26) + 6;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#DFC184';
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillText(radarLabels[i], lx, ly);
    }
    // Data Polygon
    ctx.beginPath();
    radarVals.forEach((v, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const r = (maxR * Math.max(0.4, Math.min(5, v))) / 5;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(82, 183, 136, 0.38)';
    ctx.fill();
    ctx.strokeStyle = '#69D18D';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Right Column inside Card: Best Drink + Tasting Note + 5 Numeric Scores
    const rx = 532;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFC184';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BEST SERVED AS', rx, 654);

    drawRoundedRect(ctx, rx, 670, 456, 56, 16);
    ctx.fillStyle = 'rgba(82, 183, 136, 0.2)';
    ctx.fill();
    ctx.fillStyle = '#A7DFB9';
    ctx.font = '700 24px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(`🍵 ${t.bestDrink || 'Matcha Latte'}`, rx + 20, 707, 416);

    ctx.fillStyle = '#DFC184';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TASTING IMPRESSION', rx, 774);

    const quote = String(t.note || m.note || tr('กลิ่นหอมสดชื่น ละมุนลิ้น เหมาะชงดื่มเองที่บ้าน', 'Fresh aroma, silky smooth & crafted at home')).trim();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 24px "IBM Plex Sans Thai", sans-serif';
    const line1 = quote.slice(0, 34);
    const line2 = quote.length > 34 ? quote.slice(34, 68) + (quote.length > 68 ? '…' : '') : '';
    ctx.fillText(`“${line1}${line2 ? '' : '”'}`, rx, 814, 456);
    if (line2) ctx.fillText(`${line2}”`, rx, 848, 456);

    // Compact 5-axis numeric breakdown
    const breakdown = [
      [tr('กลิ่นหอม (Aroma)', 'Aroma'), radarVals[0]],
      [tr('อูมามิ (Umami)', 'Umami'), radarVals[1]],
      [tr('ความหวาน (Sweet)', 'Sweetness'), radarVals[2]],
      [tr('ความนุ่ม (Smooth)', 'Smoothness'), radarVals[3]],
      [tr('อาฟเตอร์เทสต์', 'Aftertaste'), radarVals[4]]
    ];
    breakdown.forEach(([lbl, val], idx) => {
      const by = 894 + idx * 38;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#C9D8CF';
      ctx.font = '600 20px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(lbl, rx, by);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#F2D28B';
      ctx.font = '800 21px "JetBrains Mono", monospace';
      ctx.fillText(`${val.toFixed(1)} / 5`, rx + 456, by);
    });

    // Bottom Cost-per-Cup Gold Bar
    drawRoundedRect(ctx, 44, 1126, 992, 126, 26);
    ctx.fillStyle = '#E5C88B';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#12261C';
    ctx.font = '800 32px "JetBrains Mono", "IBM Plex Sans Thai", monospace';
    ctx.fillText(`${fmtMoney(pg, 2)} / g   •   Home Latte ${fmtMoney(latteCost, 0)}`, 540, 1180, 920);
    ctx.font = '700 23px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(
      tr(`ประหยัดกว่าคาเฟ่ ~${fmtMoney(cafeSave, 0)} / แก้ว   •   ${brandTitle}`, `Save ~${fmtMoney(cafeSave, 0)} / cup vs cafe   •   ${brandTitle}`),
      540, 1222, 920
    );

    // Footer Attribution + Crest
    if (crestImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(84, 1298, 22, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(crestImg, 62, 1276, 44, 44);
      ctx.restore();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(246, 233, 204, 0.78)';
    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.fillText(`evematchastock.vercel.app  •  ${localDate}`, 540, 1306);
    ctx.textAlign = 'left';

    setPosterPreviewFromCanvas(canvas, `matcha_review_${localDate}.png`);
  }

  // Template 5: Remaining Stock & Live Stats Vault Card (9:16 IG Story / Shareable Summary)
  async function renderStockStatsTemplate(bgImg, crestImg) {
    const streak = E.calcBrewStreak(state.brewLogs);
    const s = E.buildStockStatsSummary(state.inventory, state.brewLogs, state.settings, streak, 8);
    const m = s.metrics;
    const localDate = E.formatLocalIsoDate(new Date());
    const brandTitle = (state.settings.profileName || 'EVE MATCHA').trim().toUpperCase();

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    // Deep Kyoto Emerald Base
    ctx.fillStyle = '#0F2218';
    ctx.fillRect(0, 0, 1080, 1920);

    // Top Atmospheric Kyoto Photo Backdrop with Smooth Fade
    if (bgImg) {
      drawImageCover(ctx, bgImg, 0, 0, 1080, 420);
      const fade = ctx.createLinearGradient(0, 0, 0, 430);
      fade.addColorStop(0, 'rgba(11, 26, 19, 0.58)');
      fade.addColorStop(0.65, 'rgba(15, 34, 24, 0.84)');
      fade.addColorStop(1, '#0F2218');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, 1080, 430);
    }

    // Header Crest + Studio Name + Active Tins Pill
    if (crestImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(96, 108, 34, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(crestImg, 62, 74, 68, 68);
      ctx.restore();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#E5C88B';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${brandTitle}  •  MATCHA VAULT`, 148, 116, 520);

    drawRoundedRect(ctx, 690, 78, 328, 58, 29);
    ctx.fillStyle = 'rgba(15, 34, 24, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 193, 132, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F2D28B';
    ctx.font = '800 20px "JetBrains Mono", monospace';
    ctx.fillText(`${s.activeCount} ACTIVE  •  ${m.openCount} OPEN`, 854, 114, 300);

    // Editorial Main Heading
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 700 66px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(tr('Matcha Stock & Stats', 'Matcha Stock & Stats'), 62, 224, 956);
    ctx.fillStyle = '#A7DFB9';
    ctx.font = '600 24px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(
      tr(`สรุปสต็อกมัทฉะคงเหลือ & สถิติการชง ณ วันที่ ${formatThaiDate(localDate)}`, `Remaining Matcha Inventory & Brew Stats • ${formatThaiDate(localDate)}`),
      62, 272, 956
    );

    // 2x2 Live Stats Grid (y: 310..566)
    const statCards = [
      {
        label: tr('สต็อกคงเหลือ (REMAINING)', 'REMAINING STOCK'),
        val: `${fmt(m.totalGrams, 0)}g`,
        sub: tr(`ชงได้อีก ~${fmt(m.estCups, 0)} แก้ว • ~${s.runway.months} เดือน`, `~${fmt(m.estCups, 0)} cups left • ~${s.runway.months} mo`),
        accent: '#69D18D'
      },
      {
        label: tr('ชงไปแล้ว (BREWED STATS)', 'BREWED SO FAR'),
        val: tr(`${s.totalCupsBrewed} แก้ว`, `${s.totalCupsBrewed} cups`),
        sub: tr(`ใช้ไป ${fmt(m.totalBrewedGrams, 0)}g (${s.usedPct}%) • หมด ${s.emptyCount}`, `${fmt(m.totalBrewedGrams, 0)}g used (${s.usedPct}%) • ${s.emptyCount} empty`),
        accent: '#F2D28B'
      },
      {
        label: tr('ชงต่อเนื่อง & ประหยัดสะสม', 'STREAK & CAFE SAVED'),
        val: `${fmtMoney(s.totalSavedThb, 0)}`,
        sub: tr(`🔥 ต่อเนื่อง ${s.streak.currentStreak} วัน (สูงสุด ${s.streak.longestStreak} วัน)`, `🔥 ${s.streak.currentStreak}d streak (Best ${s.streak.longestStreak}d)`),
        accent: '#7AE6AE'
      },
      {
        label: tr('มูลค่าคลัง & ต้นทุนเฉลี่ย', 'VAULT VALUE & AVG'),
        val: `${fmtMoney(m.totalPaid, 0)}`,
        sub: tr(`เฉลี่ย ${fmtMoney(m.avgPerGram, 2)}/g • ${m.brandCount} แบรนด์`, `Avg ${fmtMoney(m.avgPerGram, 2)}/g • ${m.brandCount} brands`),
        accent: '#DFC184'
      }
    ];
    statCards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 62 + col * 488;
      const cy = 310 + row * 134;
      drawRoundedRect(ctx, cx, cy, 468, 118, 22);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(223, 193, 132, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#9DB8AA';
      ctx.font = '700 17px "Plus Jakarta Sans", "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(c.label, cx + 24, cy + 34, 420);

      ctx.fillStyle = c.accent;
      ctx.font = '800 38px "JetBrains Mono", "IBM Plex Sans Thai", monospace';
      ctx.fillText(c.val, cx + 24, cy + 78, 420);

      ctx.fillStyle = '#DCE7E0';
      ctx.font = '600 18px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(c.sub, cx + 24, cy + 105, 420);
    });

    // 3-Tier Mix Segmented Strip (y: 590..672)
    drawRoundedRect(ctx, 62, 590, 956, 86, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const tierCols = { 'Daily Driver': '#52B788', 'Mid-Premium': '#DFC184', 'Tasting / Special': '#C084FC' };
    const totalG = Math.max(1, m.totalGrams);
    const dG = m.tiers['Daily Driver']?.grams || 0;
    const midG = m.tiers['Mid-Premium']?.grams || 0;
    const spG = m.tiers['Tasting / Special']?.grams || 0;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFC184';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('3-TIER MIX', 88, 624);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#DCE7E0';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(`Daily ${fmt(dG, 0)}g  •  Mid ${fmt(midG, 0)}g  •  Special ${fmt(spG, 0)}g`, 992, 624, 720);

    // Clipped segmented 3-tier pill
    const tBarX = 88, tBarY = 642, tBarW = 904, tBarH = 16;
    ctx.save();
    drawRoundedRect(ctx, tBarX, tBarY, tBarW, tBarH, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.clip();
    let segX = tBarX;
    [
      [dG, tierCols['Daily Driver']],
      [midG, tierCols['Mid-Premium']],
      [spG, tierCols['Tasting / Special']]
    ].forEach(([gVal, col]) => {
      const segW = Math.round(tBarW * (gVal / totalG));
      if (segW > 0) {
        ctx.fillStyle = col;
        ctx.fillRect(segX, tBarY, segW, tBarH);
        segX += segW;
      }
    });
    ctx.restore();

    // Remaining Stock Tin Inventory Panel (y: 700..1632)
    drawRoundedRect(ctx, 62, 700, 956, 932, 28);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 193, 132, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFC184';
    ctx.font = '800 21px "Plus Jakarta Sans", "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(tr('📦 รายการสต็อกคงเหลือรายกระปุก', '📦 REMAINING STOCK BY TIN'), 94, 748, 600);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9DB8AA';
    ctx.font = '700 19px "JetBrains Mono", monospace';
    ctx.fillText(`${fmt(m.totalGrams, 0)}g / ${fmt(m.totalInitialGrams, 0)}g`, 986, 748, 300);

    if (!s.visibleTins.length) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#9DB8AA';
      ctx.font = '600 28px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(tr('ยังไม่มีสต็อกมัทฉะคงเหลือในคลัง 🍵', 'No remaining matcha tins in vault yet 🍵'), 540, 1140, 860);
    } else {
      s.visibleTins.forEach((tin, idx) => {
        const ry = 782 + idx * 98;
        const barCol = tierCols[tin.tier] || '#52B788';
        const statusTag = tin.status === 'opened'
          ? '🟢 OPEN'
          : (tin.status === 'freezer' ? '🧊 FREEZE' : '❄️ SEALED');

        // Row Top Line: Status + Name (left) | Remaining g / Init g (right)
        ctx.textAlign = 'left';
        ctx.fillStyle = tin.status === 'opened' ? '#69D18D' : '#9DB8AA';
        ctx.font = '800 17px "JetBrains Mono", monospace';
        ctx.fillText(statusTag, 94, ry + 22);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 24px "Plus Jakarta Sans", "IBM Plex Sans Thai", sans-serif';
        ctx.fillText(tin.name.length > 27 ? tin.name.slice(0, 26) + '…' : tin.name, 224, ry + 23, 470);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#F2D28B';
        ctx.font = '800 23px "JetBrains Mono", monospace';
        ctx.fillText(`${fmt(tin.grams, 0)}g / ${fmt(tin.initialGrams, 0)}g (${tin.pctLeft}%)`, 986, ry + 23, 280);

        // Row Sub-meta: Origin • Tier • BBF (left) | Cost/g (right)
        ctx.textAlign = 'left';
        ctx.fillStyle = '#9DB8AA';
        ctx.font = '600 16px "JetBrains Mono", "IBM Plex Sans Thai", monospace';
        const bbfTxt = tin.bbf ? ` • BBF ${formatThaiDate(tin.bbf)}` : '';
        ctx.fillText(`${tin.origin} • ${tin.tier}${bbfTxt}`, 94, ry + 50, 660);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#C9D8CF';
        ctx.font = '700 17px "JetBrains Mono", monospace';
        ctx.fillText(`${fmtMoney(tin.perGram, 2)}/g`, 986, ry + 50, 190);

        // Clipped Remaining Fill Bar
        const bx = 94, by = ry + 62, bw = 892, bh = 14;
        ctx.save();
        drawRoundedRect(ctx, bx, by, bw, bh, 7);
        ctx.fillStyle = 'rgba(255,255,255,0.11)';
        ctx.fill();
        ctx.clip();
        const fillW = Math.round(bw * (Math.max(0, Math.min(100, tin.pctLeft)) / 100));
        if (fillW > 0) {
          ctx.fillStyle = barCol;
          ctx.fillRect(bx, by, fillW, bh);
        }
        ctx.restore();
      });

      if (s.overflowCount > 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#DFC184';
        ctx.font = '700 21px "IBM Plex Sans Thai", "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          tr(`+ และอีก ${s.overflowCount} กระปุกในคลัง (${fmt(s.overflowGrams, 0)}g)`, `+ ${s.overflowCount} more tins in vault (${fmt(s.overflowGrams, 0)}g)`),
          540, 1602, 860
        );
      }
    }

    // Bottom Gold Runway & Savings Pill (y: 1662..1788)
    drawRoundedRect(ctx, 62, 1662, 956, 126, 26);
    ctx.fillStyle = '#E5C88B';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#12261C';
    ctx.font = '800 31px "JetBrains Mono", "IBM Plex Sans Thai", monospace';
    ctx.fillText(
      tr(`ดื่ม ${s.runway.cupsPerDay} แก้ว/วัน  •  อยู่ได้อีก ~${s.runway.months} เดือน (~${s.runway.days} วัน)`, `${s.runway.cupsPerDay} cup/day  •  ~${s.runway.months} Months Runway (~${s.runway.days}d)`),
      540, 1716, 900
    );
    ctx.font = '700 23px "IBM Plex Sans Thai", sans-serif';
    ctx.fillText(
      tr(`Home Latte ${fmtMoney(m.latteCost, 0)}  •  ประหยัดกว่าคาเฟ่ ${fmtMoney(m.saveMin, 0)}–${fmtMoney(m.saveMax, 0)}/แก้ว`, `Home Latte ${fmtMoney(m.latteCost, 0)}  •  Save ${fmtMoney(m.saveMin, 0)}–${fmtMoney(m.saveMax, 0)}/cup vs cafe`),
      540, 1758, 900
    );

    ctx.fillStyle = 'rgba(246, 233, 204, 0.78)';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`evematchastock.vercel.app  •  ${localDate}`, 540, 1854);
    ctx.textAlign = 'left';

    setPosterPreviewFromCanvas(canvas, `matcha_stock_stats_${localDate}.png`);
  }

  function populatePosterReviewSelect(preselectId = null) {
    const sel = document.getElementById('posterReviewMatchaSelect');
    if (!sel) return;
    const prev = preselectId || sel.value || state.inventory[0]?.id || '';
    sel.innerHTML = state.inventory.length
      ? state.inventory.map((m) => `<option value="${esc(m.id)}">${esc(m.name)} (${esc(m.origin || 'Japan')})</option>`).join('')
      : '<option value="">— ยังไม่มีมัทฉะในคลัง —</option>';
    if (prev && state.inventory.some((m) => m.id === prev)) sel.value = prev;
  }

  async function renderActivePosterPreview() {
    const myToken = ++posterRenderToken;
    document.getElementById('btnTemplateReceipt')?.classList.toggle('active', activePosterTemplate === 'receipt');
    document.getElementById('btnTemplateStock')?.classList.toggle('active', activePosterTemplate === 'stock');
    document.getElementById('btnTemplatePersona')?.classList.toggle('active', activePosterTemplate === 'persona');
    document.getElementById('btnTemplateReview')?.classList.toggle('active', activePosterTemplate === 'review');
    document.getElementById('btnTemplateMagazine')?.classList.toggle('active', activePosterTemplate === 'magazine');
    document.getElementById('posterReviewSelectRow')?.classList.toggle('hidden', activePosterTemplate !== 'review');

    let reviewItem = null;
    let journalBg = null;
    if (activePosterTemplate === 'review') {
      populatePosterReviewSelect();
      const selId = document.getElementById('posterReviewMatchaSelect')?.value;
      reviewItem = state.inventory.find((m) => m.id === selId) || state.inventory[0] || null;
      if (!customPosterBgDataUrl && reviewItem) {
        const matchedPhoto = (state.photos || []).find((p) => p.matchaId === reviewItem.id || p.matchaName === reviewItem.name);
        if (matchedPhoto && isSafePhotoDataUrl(matchedPhoto.dataUrl)) journalBg = matchedPhoto.dataUrl;
      }
    }

    const bgSrc = customPosterBgDataUrl || journalBg || '/assets/hero-matcha.jpg';
    const [bgImg, crestImg] = await Promise.all([loadImageAsync(bgSrc), loadImageAsync('/assets/logo-matcha.jpg')]);
    if (myToken !== posterRenderToken) return;
    if (activePosterTemplate === 'stock') await renderStockStatsTemplate(bgImg, crestImg);
    else if (activePosterTemplate === 'persona') await renderPersonaStoryTemplate(bgImg, crestImg);
    else if (activePosterTemplate === 'review') await renderReviewCardTemplate(bgImg, crestImg, reviewItem);
    else if (activePosterTemplate === 'magazine') await renderMagazineTemplate(bgImg, crestImg);
    else await renderReceiptStoryTemplate(bgImg, crestImg);
  }

  document.getElementById('btnExportPosterPng')?.addEventListener('click', () => {
    openModal('exportPosterModal');
    renderActivePosterPreview();
  });
  document.getElementById('btnExportStockCardFromInv')?.addEventListener('click', () => {
    activePosterTemplate = 'stock';
    openModal('exportPosterModal');
    renderActivePosterPreview();
  });
  document.getElementById('btnCloseExportModal')?.addEventListener('click', () => {
    closeModal('exportPosterModal');
  });
  document.getElementById('btnTemplateReceipt')?.addEventListener('click', () => { activePosterTemplate = 'receipt'; renderActivePosterPreview(); });
  document.getElementById('btnTemplateStock')?.addEventListener('click', () => { activePosterTemplate = 'stock'; renderActivePosterPreview(); });
  document.getElementById('btnTemplatePersona')?.addEventListener('click', () => { activePosterTemplate = 'persona'; renderActivePosterPreview(); });
  document.getElementById('btnTemplateReview')?.addEventListener('click', () => { activePosterTemplate = 'review'; renderActivePosterPreview(); });
  document.getElementById('btnTemplateMagazine')?.addEventListener('click', () => { activePosterTemplate = 'magazine'; renderActivePosterPreview(); });
  document.getElementById('posterReviewMatchaSelect')?.addEventListener('change', () => {
    if (activePosterTemplate === 'review') renderActivePosterPreview();
  });

  // ==================== FEATURE: HEAD-TO-HEAD COMPARE + REVIEW CARD SHORTCUT ====================
  function renderHeadToHeadCompare(pItem, cItem) {
    const box = document.getElementById('tastingHeadToHeadBox');
    if (!box) return;
    if (!pItem || !cItem || pItem.id === cItem.id) {
      box.innerHTML = `
        <div class="rounded-2xl p-4 text-center space-y-1.5" style="background-color: var(--bg-subtle); color: var(--text-secondary);">
          <div class="font-bold">เลือก "ตัวที่ 2" ในช่องด้านบน หรือกดปุ่ม "🔀 จับคู่เทียบให้เลย"</div>
          <div class="text-[11px]">ระบบจะเทียบต้นทุนต่อกรัม ราคาลาเต้ คะแนนชิม 5 ด้าน และสรุปตัวที่คุ้มค่าที่สุดให้ทันที</div>
        </div>
      `;
      return;
    }

    const cmp = E.compareTwoMatchas(pItem, cItem, state.settings);
    if (!cmp) return;

    const axisRows = [
      ['กลิ่นหอม (Aroma)', cmp.a.axes.aroma, cmp.b.axes.aroma],
      ['อูมามิ (Umami)', cmp.a.axes.umami, cmp.b.axes.umami],
      ['ความหวาน (Sweet)', cmp.a.axes.sweetness, cmp.b.axes.sweetness],
      ['ความนุ่ม (Smooth)', cmp.a.axes.smoothness, cmp.b.axes.smoothness],
      ['อาฟเตอร์เทสต์', cmp.a.axes.aftertaste, cmp.b.axes.aftertaste]
    ];

    box.innerHTML = `
      <div class="space-y-3">
        <div class="rounded-2xl px-4 py-2.5 font-extrabold text-xs text-center" style="background-color: var(--matcha-soft); color: var(--text-primary);">
          ${esc(cmp.overallVerdict)}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-2xl p-3.5 border space-y-1.5" style="border-color: var(--border-hairline); background-color: var(--bg-subtle);">
            <div class="flex items-center justify-between gap-1">
              <span class="font-extrabold text-sm truncate">${esc(cmp.a.name)}</span>
              ${cmp.cheaperWinner === 'A' ? '<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full badge-emerald shrink-0">ถูกกว่า ' + cmp.priceDiffPct + '%</span>' : ''}
            </div>
            <div class="text-[11px]" style="color: var(--text-secondary);">${esc(cmp.a.origin)} • ${esc(cmp.a.tier)} • ${esc(cmp.a.bestDrink)}</div>
            <div class="grid grid-cols-3 gap-1.5 pt-1 text-center font-mono-num">
              <div class="rounded-xl p-2 surface-card"><div class="text-[9px]" style="color: var(--text-secondary);">฿/กรัม</div><div class="font-extrabold">${fmtMoney(cmp.a.perGram, 2)}</div></div>
              <div class="rounded-xl p-2 surface-card"><div class="text-[9px]" style="color: var(--text-secondary);">ลาเต้</div><div class="font-extrabold">${fmtMoney(cmp.a.latteCost, 0)}</div></div>
              <div class="rounded-xl p-2 surface-card"><div class="text-[9px]" style="color: var(--text-secondary);">คะแนนชิม</div><div class="font-extrabold">${cmp.a.score !== null ? cmp.a.score.toFixed(1) + '★' : '—'}</div></div>
            </div>
          </div>
          <div class="rounded-2xl p-3.5 border space-y-1.5" style="border-color: var(--border-hairline); background-color: var(--bg-subtle);">
            <div class="flex items-center justify-between gap-1">
              <span class="font-extrabold text-sm truncate">${esc(cmp.b.name)}</span>
              ${cmp.cheaperWinner === 'B' ? '<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full badge-emerald shrink-0">ถูกกว่า ' + cmp.priceDiffPct + '%</span>' : ''}
            </div>
            <div class="text-[11px]" style="color: var(--text-secondary);">${esc(cmp.b.origin)} • ${esc(cmp.b.tier)} • ${esc(cmp.b.bestDrink)}</div>
            <div class="grid grid-cols-3 gap-1.5 pt-1 text-center font-mono-num">
              <div class="rounded-xl p-2 surface-card"><div class="text-[9px]" style="color: var(--text-secondary);">฿/กรัม</div><div class="font-extrabold">${fmtMoney(cmp.b.perGram, 2)}</div></div>
              <div class="rounded-xl p-2 surface-card"><div class="text-[9px]" style="color: var(--text-secondary);">ลาเต้</div><div class="font-extrabold">${fmtMoney(cmp.b.latteCost, 0)}</div></div>
              <div class="rounded-xl p-2 surface-card"><div class="text-[9px]" style="color: var(--text-secondary);">คะแนนชิม</div><div class="font-extrabold">${cmp.b.score !== null ? cmp.b.score.toFixed(1) + '★' : '—'}</div></div>
            </div>
          </div>
        </div>
        <div class="rounded-2xl p-3 space-y-1.5" style="background-color: var(--bg-subtle);">
          ${axisRows.map(([label, va, vb]) => `
            <div class="grid grid-cols-12 items-center gap-2 text-[11px]">
              <div class="col-span-3 text-right font-mono-num ${va > vb ? 'font-extrabold text-emerald-700 dark:text-emerald-400' : ''}">${va.toFixed(1)}</div>
              <div class="col-span-6 text-center font-semibold" style="color: var(--text-secondary);">${esc(label)}</div>
              <div class="col-span-3 text-left font-mono-num ${vb > va ? 'font-extrabold text-amber-600 dark:text-amber-400' : ''}">${vb.toFixed(1)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  document.getElementById('btnAutoPairCompare')?.addEventListener('click', () => {
    if (state.inventory.length < 2) {
      showToast('ต้องมีมัทฉะอย่างน้อย 2 กระปุกในคลังเพื่อเทียบกันครับ', 'amber');
      return;
    }
    const pSel = document.getElementById('tastingPrimarySelect');
    const cSel = document.getElementById('tastingCompareSelect');
    const curId = pSel?.value || state.inventory[0].id;
    const others = state.inventory.filter((m) => m.id !== curId);
    const pick = others[Math.floor(Math.random() * others.length)];
    if (cSel && pick) {
      cSel.value = pick.id;
      updateRadarAndScatter();
      applyPageLanguage();
      showToast(tr(`เทียบกับ ${pick.name} แล้ว! ⚖️`, `Comparing with ${pick.name}! ⚖️`));
    }
  });

  document.getElementById('btnOpenReviewCardFromTasting')?.addEventListener('click', () => {
    const pId = document.getElementById('tastingPrimarySelect')?.value || state.inventory[0]?.id;
    activePosterTemplate = 'review';
    populatePosterReviewSelect(pId);
    openModal('exportPosterModal');
    renderActivePosterPreview();
  });

  // ==================== FEATURE: APPLE CALENDAR (.ICS) BBF & FRESHNESS ALERTS ====================
  async function exportMatchaCalendarIcs(items, filename = 'matcha_bbf_alerts.ics') {
    const { icsText, eventCount } = E.generateMatchaIcs(items, new Date());
    if (!eventCount) {
      showToast('ยังไม่มีกระปุกที่เปิดชิมหรือมีวันหมดอายุ BBF ให้สร้างแจ้งเตือนครับ', 'amber');
      return;
    }
    const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
    try {
      const file = new File([blob], filename, { type: 'text/calendar' });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ files: [file], title: 'Matcha BBF & Freshness Alerts' });
        showToast(`ส่งแจ้งเตือน ${eventCount} รายการเข้าปฏิทินแล้ว! 📅`);
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(`ดาวน์โหลดปฏิทินแจ้งเตือน ${eventCount} รายการ (.ics) แล้ว — แตะไฟล์เพื่อเพิ่มลง Apple Calendar ได้เลย! 📅`, 'emerald', { duration: 4500 });
  }

  document.getElementById('btnExportAllIcs')?.addEventListener('click', () => {
    exportMatchaCalendarIcs(state.inventory, `matcha_bbf_alerts_${E.formatLocalIsoDate(new Date())}.ics`);
  });

  // ==================== FEATURE: DAILY MATCHA MOOD PICKER ====================
  let activePickerMood = 'auto';
  let lastPickedResult = null;

  function renderMoodPickerChoice(mood = activePickerMood) {
    activePickerMood = mood;
    document.querySelectorAll('.picker-mood-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.pickerMood === mood);
    });
    const box = document.getElementById('moodPickerResult');
    const brewBtn = document.getElementById('btnMoodBrewNow');
    if (!box) return;

    const picked = E.pickDailyMatcha(state.inventory, mood);
    lastPickedResult = picked;
    if (!picked) {
      box.innerHTML = '<div class="text-center text-xs py-4" style="color: var(--text-secondary);">ยังไม่มีมัทฉะคงเหลือในคลัง — กด "+ เพิ่มมัทฉะ" เพื่อเริ่มสะสมคลังก่อนนะครับ 🍵</div>';
      if (brewBtn) brewBtn.disabled = true;
      return;
    }

    if (brewBtn) brewBtn.disabled = false;
    const item = picked.item;
    const pctRem = item.initialGrams > 0 ? Math.round((item.grams / item.initialGrams) * 100) : 100;
    const pg = item.initialGrams > 0 ? item.paidThb / item.initialGrams : 0;
    const cupCost = E.calcBrewCupCost(pg, picked.suggestedGrams, E.inferDrinkType(picked.suggestedDrink), state.settings);

    box.innerHTML = `
      <div class="picker-pop flex items-center gap-3.5">
        <div class="w-16 h-20 shrink-0 flex items-center justify-center">
          ${renderMatchaTinSvg(item, pctRem)}
        </div>
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${tierBadgeClass(item.tier)}">${esc(item.tier)}</span>
            <span class="text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full badge-neutral">${esc(item.origin || 'Japan')}</span>
          </div>
          <div class="text-sm font-extrabold leading-tight truncate">${esc(item.name)}</div>
          <p class="text-[11px] leading-snug" style="color: var(--text-secondary);">${esc(picked.reason)}</p>
          <div class="text-[11px] font-mono-num font-bold text-emerald-700 dark:text-emerald-400 pt-0.5">
            แนะนำ: ${esc(picked.suggestedDrink)} (${picked.suggestedGrams}g ≈ ${fmtMoney(cupCost, 2)})
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById('btnOpenMoodPicker')?.addEventListener('click', () => {
    openModal('moodPickerModal');
    renderMoodPickerChoice('auto');
    applyPageLanguage();
  });
  document.getElementById('btnCloseMoodPicker')?.addEventListener('click', () => {
    closeModal('moodPickerModal');
  });
  document.querySelectorAll('.picker-mood-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderMoodPickerChoice(btn.dataset.pickerMood || 'auto');
      applyPageLanguage();
    });
  });
  document.getElementById('btnMoodSpinAgain')?.addEventListener('click', () => {
    renderMoodPickerChoice(activePickerMood);
    applyPageLanguage();
  });

  // Bilingual Language Switcher (TH / EN)
  document.getElementById('btnToggleLang')?.addEventListener('click', () => {
    setLanguage(isEn() ? 'th' : 'en');
  });
  document.getElementById('btnWelcomeLangTh')?.addEventListener('click', () => {
    setLanguage('th', { announce: false });
  });
  document.getElementById('btnWelcomeLangEn')?.addEventListener('click', () => {
    setLanguage('en', { announce: false });
  });

  // Multi-Currency Switcher (THB / JPY / USD)
  document.querySelectorAll('[data-currency-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setCurrency(btn.dataset.currencyBtn || 'THB'));
  });
  document.getElementById('btnMoodBrewNow')?.addEventListener('click', () => {
    if (!lastPickedResult?.item) return;
    closeModal('moodPickerModal', { restoreFocus: false });
    if (!openQuickBrewModal(lastPickedResult.item.id)) return;
    const gramsEl = document.getElementById('qbGramsInput');
    if (gramsEl && lastPickedResult.suggestedGrams) {
      gramsEl.value = String(lastPickedResult.suggestedGrams);
      updateQuickBrewPreview();
    }
  });

  document.getElementById('posterCustomBgInput')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      customPosterBgDataUrl = String(ev.target?.result || '');
      document.getElementById('btnResetPosterBg')?.classList.remove('hidden');
      renderActivePosterPreview();
      showToast('เปลี่ยนรูปพื้นหลังเป็นแก้วของคุณแล้ว! ✨');
    };
    reader.readAsDataURL(f);
    e.target.value = '';
  });
  document.getElementById('btnResetPosterBg')?.addEventListener('click', () => {
    customPosterBgDataUrl = null;
    document.getElementById('btnResetPosterBg')?.classList.add('hidden');
    renderActivePosterPreview();
  });

  // Synchronous user-gesture Share Sheet (triggers native iOS "Save Image" to Photos!)
  document.getElementById('btnSharePreviewPng')?.addEventListener('click', async () => {
    if (preparedPosterFile && navigator.share && (!navigator.canShare || navigator.canShare({ files: [preparedPosterFile] }))) {
      try {
        await navigator.share({
          files: [preparedPosterFile],
          title: 'Matcha Master Studio'
        });
        showToast('เปิดหน้าต่างแชร์/บันทึกลงรูปภาพแล้ว! 📸');
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    showToast('แตะค้างที่รูปด้านบนแล้วเลือก "บันทึกลงรูปภาพ" หรือกดปุ่มดาวน์โหลด PNG ได้เลยครับ', 'amber', { duration: 4500 });
  });

  document.getElementById('btnDownloadPreviewPng')?.addEventListener('click', () => {
    if (!preparedPosterDataUrl) return;
    const a = document.createElement('a');
    a.href = preparedPosterObjectUrl || preparedPosterDataUrl;
    a.download = preparedPosterFilename;
    a.click();
    showToast(`ดาวน์โหลด ${preparedPosterFilename} แล้ว (บน iPhone อยู่ในแอป "ไฟล์ / Downloads")`);
  });

  // ==================== EXCEL / CSV EXPORT (UTF-8 BOM) ====================
  function downloadCsvFile(csvText, filename) {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  document.getElementById('btnExportInventoryCsv')?.addEventListener('click', () => {
    if (!state.inventory.length) {
      showToast(tr('ยังไม่มีมัทฉะในคลังให้ส่งออกครับ', 'No matcha inventory to export yet'), 'amber');
      return;
    }
    const localDate = E.formatLocalIsoDate(new Date());
    const csv = E.buildInventoryCsv(state.inventory, state.settings);
    downloadCsvFile(csv, `matcha_inventory_${localDate}.csv`);
    showToast(tr('ส่งออกตารางคลังมัทฉะ (.csv) แล้ว — เปิดใน Excel / Numbers ได้เลย 📑', 'Exported stock table (.csv) — ready for Excel / Numbers 📑'));
  });

  document.getElementById('btnExportBrewCsv')?.addEventListener('click', () => {
    if (!state.brewLogs.length) {
      showToast(tr('ยังไม่มีประวัติการชงให้ส่งออกครับ', 'No brew logs to export yet'), 'amber');
      return;
    }
    const localDate = E.formatLocalIsoDate(new Date());
    const csv = E.buildBrewLogsCsv(state.brewLogs);
    downloadCsvFile(csv, `matcha_brew_logs_${localDate}.csv`);
    showToast(tr(`ส่งออกประวัติชง ${state.brewLogs.length} แก้ว (.csv) แล้ว 📑`, `Exported ${state.brewLogs.length} brew logs (.csv) 📑`));
  });

  // Register Offline Service Worker + 1-Tap PWA Auto-Update Notification
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let swUpdatePrompted = false;
    let userRequestedSwUpdate = false;
    let refreshingOnSwChange = false;
    let registeredSw = null;

    const promptSwUpdate = (waitingWorker = null) => {
      if (swUpdatePrompted) return;
      swUpdatePrompted = true;
      showToast(
        tr('✨ มีอัปเดตเวอร์ชันใหม่พร้อมใช้งาน!', '✨ A new version is ready!'),
        'emerald',
        {
          duration: 15000,
          actionLabel: tr('อัปเดตเลย', 'Update Now'),
          onAction: () => {
            userRequestedSwUpdate = true;
            const target = waitingWorker || registeredSw?.waiting;
            if (target && typeof target.postMessage === 'function') {
              target.postMessage({ type: 'SKIP_WAITING' });
            } else {
              window.location.reload();
            }
          }
        }
      );
    };

    navigator.serviceWorker.register('/sw.js').then((reg) => {
      registeredSw = reg;
      if (reg.waiting && hadController) {
        promptSwUpdate(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const nextWorker = reg.installing;
        if (!nextWorker) return;
        nextWorker.addEventListener('statechange', () => {
          if (nextWorker.state === 'installed' && navigator.serviceWorker.controller) {
            promptSwUpdate(reg.waiting || nextWorker);
          }
        });
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          reg.update().catch(() => {});
        }
      });
    }).catch(() => {});

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (userRequestedSwUpdate && !refreshingOnSwChange) {
        refreshingOnSwChange = true;
        window.location.reload();
        return;
      }
      if (hadController && !swUpdatePrompted) {
        promptSwUpdate(null);
      }
    });
  }

  // ==================== BUILT-IN AUTO CLOUD SYNC (MAC • IPAD • IPHONE) + PHOTO JOURNAL SYNC ====================
  let autoSyncInFlight = false;
  let autoSyncPendingPush = false;
  let conflictPromptOpen = false;
  let lastAutoPullCheckMs = 0;
  let photoSyncInFlight = false;
  const SAFE_PHOTO_ID_RE = /^[a-zA-Z0-9_-]{3,64}$/;
  const DEFAULT_PERSONAL_SYNC_CODE = 'EVE-MATCHA-PERSONAL-STUDIO';

  function getAutoSyncCfg() {
    try {
      const raw = localStorage.getItem(AUTO_SYNC_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.disabled === true) return null;
        if (parsed && E.normalizeSyncCode(parsed.code) === DEFAULT_PERSONAL_SYNC_CODE) {
          return {
            code: DEFAULT_PERSONAL_SYNC_CODE,
            revision: E.safeNum(parsed.revision, 0),
            lastSyncAt: parsed.lastSyncAt || null,
            dirty: Boolean(parsed.dirty)
          };
        }
      }
    } catch (e) {}
    // Zero-config single personal auto-sync across Mac / iPad / iPhone (no copy-paste needed!)
    const defCfg = { code: DEFAULT_PERSONAL_SYNC_CODE, revision: 0, lastSyncAt: null, dirty: false };
    saveAutoSyncCfg(defCfg);
    return defCfg;
  }

  function saveAutoSyncCfg(cfg) {
    try {
      if (!cfg) localStorage.removeItem(AUTO_SYNC_KEY);
      else localStorage.setItem(AUTO_SYNC_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function markAutoSyncDirty(isDirty) {
    const cfg = getAutoSyncCfg();
    if (!cfg) return;
    if (Boolean(cfg.dirty) === Boolean(isDirty)) return;
    saveAutoSyncCfg({ ...cfg, dirty: Boolean(isDirty) });
  }

  function buildSyncPayload() {
    // Strip local IndexedDB photos to keep cross-device state sync ultra-fast (photos sync via /api/photos)
    const { photos, ...rest } = state;
    return { ...rest, photos: [] };
  }

  async function uploadPhotoToCloud(photoObj) {
    const cfg = getAutoSyncCfg();
    if (!cfg || !photoObj || typeof fetch !== 'function') return { ok: false };
    if (!SAFE_PHOTO_ID_RE.test(String(photoObj.id || '')) || !isSafePhotoDataUrl(photoObj.dataUrl)) {
      return { ok: false };
    }
    try {
      const res = await fetch('/api/photos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Sync-Code': cfg.code
        },
        body: JSON.stringify({
          photo: {
            id: photoObj.id,
            createdAt: Number(photoObj.createdAt) || Date.now(),
            date: String(photoObj.date || E.formatLocalIsoDate(new Date())),
            matchaId: String(photoObj.matchaId || ''),
            matchaName: String(photoObj.matchaName || 'Matcha'),
            caption: String(photoObj.caption || ''),
            dataUrl: photoObj.dataUrl
          }
        })
      });
      if (!res.ok) return { ok: false, status: res.status };
      const target = state.photos.find((p) => p.id === photoObj.id);
      if (target) {
        target.cloudSynced = true;
        if (usingIndexedDbForPhotos) await S.savePhoto(target);
        else S.saveAppState(STORAGE_KEY, state, { includePhotosInLocalStorage: true });
        if (activeTab === 'tasting') renderPhotos();
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  async function deletePhotoFromCloud(photoId) {
    const cfg = getAutoSyncCfg();
    if (!cfg || !SAFE_PHOTO_ID_RE.test(String(photoId || '')) || typeof fetch !== 'function') return { ok: false };
    try {
      const res = await fetch(`/api/photos?id=${encodeURIComponent(photoId)}`, {
        method: 'DELETE',
        headers: { 'X-Sync-Code': cfg.code }
      });
      return { ok: res.ok };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  async function syncPhotosWithCloud({ silent = true } = {}) {
    const cfg = getAutoSyncCfg();
    if (!cfg || photoSyncInFlight || typeof fetch !== 'function') return { ok: false };
    photoSyncInFlight = true;
    const syncBtn = document.getElementById('btnSyncPhotosNow');
    if (syncBtn) syncBtn.disabled = true;
    try {
      const res = await fetch('/api/photos', {
        method: 'GET',
        headers: { 'X-Sync-Code': cfg.code },
        cache: 'no-store'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const remoteList = Array.isArray(data.photos) ? data.photos : [];

      const byId = new Map();
      const remoteIds = new Set();
      remoteList.forEach((rp) => {
        if (!rp || !SAFE_PHOTO_ID_RE.test(String(rp.id || '')) || !isSafePhotoDataUrl(rp.dataUrl)) return;
        remoteIds.add(rp.id);
        byId.set(rp.id, {
          id: rp.id,
          createdAt: Number(rp.createdAt) || Date.now(),
          date: String(rp.date || ''),
          matchaId: String(rp.matchaId || ''),
          matchaName: String(rp.matchaName || 'Matcha'),
          caption: String(rp.caption || ''),
          dataUrl: rp.dataUrl.trim(),
          cloudSynced: true
        });
      });

      const localToUpload = [];
      (state.photos || []).forEach((lp) => {
        if (!lp || !lp.id || !isSafePhotoDataUrl(lp.dataUrl)) return;
        if (byId.has(lp.id)) {
          return;
        }
        // Tombstone guard: if this photo was previously synced and is now absent from remoteIds, it was deleted remotely — do not re-upload
        if (lp.cloudSynced === true && !remoteIds.has(lp.id)) {
          return;
        }
        const safeId = SAFE_PHOTO_ID_RE.test(String(lp.id)) ? String(lp.id) : makeUniqueId('p');
        const normalized = { ...lp, id: safeId, cloudSynced: false };
        byId.set(safeId, normalized);
        localToUpload.push(normalized);
      });

      const merged = Array.from(byId.values())
        .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0) || String(b.id).localeCompare(String(a.id)))
        .slice(0, 24);

      state.photos = merged;
      const mergedIds = new Set(merged.map((p) => p.id));

      // Upload local-only photos that survived the 24-photo cap
      let uploadedCount = 0;
      for (let i = 0; i < localToUpload.length; i++) {
        const candidate = localToUpload[i];
        if (!mergedIds.has(candidate.id)) continue;
        const upRes = await uploadPhotoToCloud(candidate);
        if (upRes.ok) {
          candidate.cloudSynced = true;
          uploadedCount++;
        }
      }

      if (usingIndexedDbForPhotos) {
        await S.replaceAllPhotos(state.photos);
      } else {
        S.saveAppState(STORAGE_KEY, state, { includePhotosInLocalStorage: true });
      }
      if (activeTab === 'tasting') renderPhotos();
      if (activeTab === 'strategy') renderStorageHealth();

      if (!silent) {
        showToast(tr(
          `☁️ ซิงค์รูป Photo Journal แล้ว (${state.photos.length} รูป${uploadedCount ? ` • อัปโหลดเพิ่ม ${uploadedCount}` : ''})`,
          `☁️ Photo Journal synced (${state.photos.length} photos${uploadedCount ? ` • ${uploadedCount} uploaded` : ''})`
        ));
      }
      return { ok: true, count: state.photos.length, uploadedCount };
    } catch (err) {
      if (!silent) {
        showToast(tr('ซิงค์รูปภาพไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต', 'Photo sync failed — please check connection'), 'rose');
      }
      return { ok: false, error: err };
    } finally {
      photoSyncInFlight = false;
      if (syncBtn) syncBtn.disabled = false;
    }
  }

  function renderAutoSyncUI(statusMode = null) {
    const cfg = getAutoSyncCfg();
    const dot = document.getElementById('sidebarSyncDot');
    const mini = document.getElementById('sidebarSyncMini');
    const badge = document.getElementById('autoSyncStatusBadge');
    const lastEl = document.getElementById('autoSyncLastTime');
    const setupPane = document.getElementById('autoSyncSetupPane');
    const activePane = document.getElementById('autoSyncActivePane');
    const codeDisp = document.getElementById('autoSyncCodeDisplay');

    const formatTime = (iso) => {
      if (!iso) return tr('ยังไม่ซิงค์', 'Pending');
      try {
        return new Date(iso).toLocaleTimeString(isEn() ? 'en-US' : 'th-TH', { hour: '2-digit', minute: '2-digit' });
      } catch (e) {
        return '—';
      }
    };

    if (!cfg) {
      if (dot) dot.className = 'w-2 h-2 rounded-full bg-slate-400 shrink-0';
      if (mini) mini.textContent = tr('ปิดอยู่', 'Off');
      if (badge) badge.textContent = tr('⚪ ยังไม่ได้เปิดซิงค์', '⚪ Sync Not Connected');
      if (lastEl) lastEl.textContent = tr('เฉพาะเครื่องนี้', 'This device only');
      setupPane?.classList.remove('hidden');
      activePane?.classList.add('hidden');
      return;
    }

    setupPane?.classList.add('hidden');
    activePane?.classList.remove('hidden');
    if (codeDisp) codeDisp.textContent = cfg.code;

    if (statusMode === 'syncing') {
      if (dot) dot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0';
      if (mini) mini.textContent = tr('กำลังซิงค์', 'Syncing');
      if (badge) badge.textContent = tr('🟡 กำลังซิงค์กับ Cloud...', '🟡 Syncing with Cloud...');
    } else if (statusMode === 'error' || cfg.dirty) {
      if (dot) dot.className = 'w-2 h-2 rounded-full bg-rose-500 shrink-0';
      if (mini) mini.textContent = statusMode === 'error' ? 'Offline' : tr('รอซิงค์', 'Pending');
      if (badge) badge.textContent = tr('🟠 ออฟไลน์ — จะซิงค์เมื่อต่อเน็ต', '🟠 Offline — will sync when online');
    } else {
      if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-500 shrink-0';
      if (mini) mini.textContent = cfg.lastSyncAt ? `✓ ${formatTime(cfg.lastSyncAt)}` : tr('อัตโนมัติ', 'Auto');
      if (badge) badge.textContent = tr('🟢 ซิงค์อัตโนมัติทำงานอยู่', '🟢 Auto-Sync Active');
    }
    if (lastEl) {
      lastEl.textContent = cfg.lastSyncAt
        ? `${tr('ล่าสุด', 'Last')} ${formatTime(cfg.lastSyncAt)} (v${cfg.revision})`
        : `v${cfg.revision}`;
    }
  }

  async function applyRemoteCloudPayload(remotePayload, cfg, remoteRev, remoteUpdatedAt, { silent = false } = {}) {
    const migrated = E.migrateMatchaBackup(remotePayload);
    const localPhotos = Array.isArray(state.photos) ? state.photos : [];
    isApplyingRemoteSync = true;
    try {
      const mergedSettings = { ...DEFAULT_SETTINGS, ...(migrated.settings || {}) };
      state = {
        ...migrated,
        inventory: deduplicateById(migrated.inventory, 'm'),
        recipes: migrated.recipes ? deduplicateById(migrated.recipes, 'r') : state.recipes,
        brewLogs: deduplicateById(migrated.brewLogs, 'b'),
        notes: migrated.notes || state.notes,
        favorites: migrated.favorites ? { daily: '', mid: '', special: '', ...migrated.favorites } : state.favorites,
        wishlist: migrated.wishlist ? deduplicateById(migrated.wishlist, 'w') : state.wishlist,
        settings: mergedSettings,
        photos: localPhotos
      };
      if (mergedSettings.lang === 'en' || mergedSettings.lang === 'th') {
        currentLang = mergedSettings.lang;
        try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
      }
      if (VALID_THEME_IDS.has(mergedSettings.theme)) {
        applyPaletteTheme(mergedSettings.theme, { save: false, rerender: false, announce: false });
      }
      S.saveAppState(STORAGE_KEY, state, { includePhotosInLocalStorage: !usingIndexedDbForPhotos });
      saveAutoSyncCfg({ ...cfg, revision: remoteRev, lastSyncAt: remoteUpdatedAt || new Date().toISOString(), dirty: false });
      syncCurrencyUI();
      syncTimerSoundUI();
      renderTab(activeTab);
    } finally {
      isApplyingRemoteSync = false;
    }
    renderAutoSyncUI('synced');
    if (!silent) {
      showToast(tr('☁️ อัปเดตข้อมูลล่าสุดจากอีกเครื่องแล้ว!', '☁️ Synced latest data from your other device!'));
    }
  }

  function flushPendingAutoSync() {
    if (autoSyncPendingPush && !autoSyncInFlight && getAutoSyncCfg()) {
      autoSyncPendingPush = false;
      pushAutoSync({ force: false, silent: true });
    }
  }

  async function pullAutoSync({ silent = true, forceApply = false, syncPhotos = true } = {}) {
    const cfg = getAutoSyncCfg();
    if (!cfg || autoSyncInFlight || typeof fetch !== 'function') return { ok: false };
    autoSyncInFlight = true;
    lastAutoPullCheckMs = Date.now();
    renderAutoSyncUI('syncing');
    try {
      const res = await fetch('/api/sync', {
        method: 'GET',
        headers: { 'X-Sync-Code': cfg.code },
        cache: 'no-store'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      let pulled = false;
      if (data.found && data.payload && (forceApply || Number(data.revision) > Number(cfg.revision))) {
        await applyRemoteCloudPayload(data.payload, cfg, Number(data.revision) || 1, data.updatedAt, { silent });
        pulled = true;
      } else {
        renderAutoSyncUI('synced');
      }
      if (syncPhotos && data.found) {
        syncPhotosWithCloud({ silent: true });
      }
      return { ok: true, pulled, found: Boolean(data.found), revision: Number(data.revision) || 0 };
    } catch (err) {
      renderAutoSyncUI('error');
      return { ok: false, error: err };
    } finally {
      autoSyncInFlight = false;
      flushPendingAutoSync();
    }
  }

  async function pushAutoSync({ force = false, silent = true, keepalive = false } = {}) {
    const cfg = getAutoSyncCfg();
    if (!cfg || typeof fetch !== 'function') return { ok: false };
    if (autoSyncInFlight) {
      autoSyncPendingPush = true;
      return { ok: false, queued: true };
    }
    autoSyncInFlight = true;
    renderAutoSyncUI('syncing');
    try {
      const bodyStr = JSON.stringify({
        payload: buildSyncPayload(),
        baseRevision: cfg.revision,
        force
      });
      const bodyBytes = typeof TextEncoder !== 'undefined'
        ? new TextEncoder().encode(bodyStr).length
        : (typeof Blob !== 'undefined' ? new Blob([bodyStr]).size : bodyStr.length * 2);
      const fetchOpts = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Sync-Code': cfg.code
        },
        body: bodyStr
      };
      if (keepalive && bodyBytes < 60000) {
        fetchOpts.keepalive = true;
      }
      const res = await fetch('/api/sync', fetchOpts);
      if (res.status === 409) {
        const conflictData = await res.json().catch(() => ({}));
        markAutoSyncDirty(true);
        renderAutoSyncUI('error');
        if (!force && conflictData.payload && !conflictPromptOpen) {
          conflictPromptOpen = true;
          const onCancelKeepLocal = () => {
            conflictPromptOpen = false;
            showToast(tr(
              'เก็บข้อมูลในเครื่องไว้แล้ว — หากต้องการทับ Cloud กด "⬆️ ส่งเครื่องนี้ขึ้น Cloud" ในหน้าซิงค์ได้เลย',
              'Kept local edits — tap "⬆️ Push This Device" in Auto-Sync modal if you want to overwrite Cloud'
            ), 'amber', { duration: 5000 });
          };

          const localTins = state.inventory.length;
          const localBrews = state.brewLogs.length;
          const remotePayload = conflictData.payload || {};
          const remoteTins = Array.isArray(remotePayload.inventory) ? remotePayload.inventory.length : 0;
          const remoteBrews = Array.isArray(remotePayload.brewLogs) ? remotePayload.brewLogs.length : 0;
          const remoteTimeStr = conflictData.updatedAt
            ? new Date(conflictData.updatedAt).toLocaleString(isEn() ? 'en-US' : 'th-TH')
            : '—';
          const conflictMsg = tr(
            `⚠️ ข้อมูลบน Cloud ถูกแก้ไขจากอีกเครื่องระหว่างที่เครื่องนี้แก้ไขค้างไว้ (Cloud อัปเดต ${remoteTimeStr}: ${remoteTins} กระปุก, ${remoteBrews} แก้ว • เครื่องนี้: ${localTins} กระปุก, ${localBrews} แก้ว) — กด "ยืนยัน" เพื่อดึงข้อมูลล่าสุดจาก Cloud หรือ "ยกเลิก" เพื่อเก็บข้อมูลในเครื่องนี้ไว้ก่อน`,
            `⚠️ Cloud vault was updated on another device while you had unsynced edits (Cloud updated ${remoteTimeStr}: ${remoteTins} tins, ${remoteBrews} brews • This device: ${localTins} tins, ${localBrews} brews) — tap "Confirm" to pull Cloud version, or "Cancel" to keep local changes`
          );

          askConfirm(
            conflictMsg,
            async () => {
              conflictPromptOpen = false;
              await applyRemoteCloudPayload(
                conflictData.payload,
                cfg,
                Number(conflictData.revision) || cfg.revision + 1,
                conflictData.updatedAt,
                { silent: false }
              );
              syncPhotosWithCloud({ silent: true });
            },
            onCancelKeepLocal
          );
          return { ok: false, conflict: true };
        }
        return { ok: false, conflict: true };
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      saveAutoSyncCfg({
        ...cfg,
        revision: Number(data.revision) || cfg.revision + 1,
        lastSyncAt: data.updatedAt || new Date().toISOString(),
        dirty: false
      });
      renderAutoSyncUI('synced');
      if (!silent) {
        showToast(tr('☁️ บันทึกขึ้น Cloud เรียบร้อยแล้ว!', '☁️ Synced to Cloud!'));
      }
      return { ok: true, revision: Number(data.revision) };
    } catch (err) {
      markAutoSyncDirty(true);
      renderAutoSyncUI('error');
      if (!silent) {
        showToast(tr('ซิงค์ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต', 'Cloud sync failed — please check connection'), 'rose');
      }
      return { ok: false, error: err };
    } finally {
      autoSyncInFlight = false;
      flushPendingAutoSync();
    }
  }

  function scheduleAutoSyncPush() {
    if (!getAutoSyncCfg()) return;
    if (autoSyncDebounceTimer) clearTimeout(autoSyncDebounceTimer);
    autoSyncDebounceTimer = setTimeout(() => {
      autoSyncDebounceTimer = null;
      pushAutoSync({ force: false, silent: true });
    }, 1500);
  }

  async function connectSyncCode(rawCode, { fromMagicLink = false } = {}) {
    const code = E.normalizeSyncCode(rawCode);
    if (!E.isValidSyncCode(code)) {
      showToast(tr('รหัสซิงค์ต้องยาวอย่างน้อย 10 ตัวอักษร (ตัวอักษรอังกฤษ/ตัวเลข)', 'Sync Code must be at least 10 characters'), 'rose');
      return;
    }
    const prevCfg = getAutoSyncCfg();
    const nextCfg = { code, revision: 0, lastSyncAt: null, dirty: false };
    saveAutoSyncCfg(nextCfg);
    renderAutoSyncUI('syncing');

    const pullRes = await pullAutoSync({ silent: true, forceApply: true, syncPhotos: false });
    if (pullRes.ok && pullRes.pulled) {
      closeModal('welcomeModal');
      syncPhotosWithCloud({ silent: true });
      showToast(tr(
        fromMagicLink ? '☁️ เชื่อมต่อเครื่องนี้และดึงคลังมัทฉะเรียบร้อยแล้ว! ✨' : '☁️ เชื่อมต่อและดึงข้อมูลจากอีกเครื่องเรียบร้อยแล้ว!',
        fromMagicLink ? '☁️ Device linked & matcha vault synced! ✨' : '☁️ Connected & pulled your matcha vault!'
      ));
      return;
    }
    if (pullRes.ok && !pullRes.found) {
      const pushRes = await pushAutoSync({ force: true, silent: true });
      if (pushRes.ok) {
        syncPhotosWithCloud({ silent: true });
        showToast(tr('☁️ สร้างห้องซิงค์และอัปโหลดคลังขึ้น Cloud แล้ว!', '☁️ Vault created & uploaded to Cloud!'));
        return;
      }
    }
    // Roll back config cleanly if initial connection failed
    saveAutoSyncCfg(prevCfg);
    renderAutoSyncUI();
    showToast(tr('ไม่สามารถเชื่อมต่อ Cloud ได้ กรุณาลองใหม่', 'Could not reach Cloud Sync — please retry'), 'rose');
  }

  document.getElementById('btnOpenAutoSync')?.addEventListener('click', () => {
    renderAutoSyncUI();
    openModal('autoSyncModal');
    applyPageLanguage();
  });
  document.getElementById('btnCloseAutoSync')?.addEventListener('click', () => {
    closeModal('autoSyncModal');
  });

  document.getElementById('btnAutoSyncCreate')?.addEventListener('click', async () => {
    const prefix = (state.settings.profileName || 'MATCHA').replace(/[^A-Za-z0-9]/g, '').slice(0, 6) || 'MATCHA';
    const newCode = E.generateSyncCode(prefix);
    const prevCfg = getAutoSyncCfg();
    saveAutoSyncCfg({ code: newCode, revision: 0, lastSyncAt: null, dirty: true });
    renderAutoSyncUI('syncing');
    const res = await pushAutoSync({ force: true, silent: true });
    if (res.ok) {
      syncPhotosWithCloud({ silent: true });
      showToast(tr('☁️ เปิดซิงค์อัตโนมัติแล้ว! คัดลอกลิงก์ไปเปิดบน iPad/iPhone ได้เลย ✨', '☁️ Auto-Sync enabled! Copy Magic Link to pair iPad/iPhone ✨'), 'emerald', { duration: 4500 });
    } else {
      saveAutoSyncCfg(prevCfg);
      renderAutoSyncUI();
      showToast(tr('เชื่อมต่อ Cloud ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'Could not enable Cloud Sync — please retry'), 'rose');
    }
  });

  document.getElementById('btnAutoSyncJoin')?.addEventListener('click', async () => {
    const inp = document.getElementById('autoSyncCodeInput');
    await connectSyncCode(inp?.value || '', { fromMagicLink: false });
  });

  document.getElementById('btnAutoSyncCopyCode')?.addEventListener('click', async () => {
    const cfg = getAutoSyncCfg();
    if (!cfg) return;
    try {
      await navigator.clipboard.writeText(cfg.code);
      showToast(tr('คัดลอกรหัสซิงค์แล้ว 📋', 'Sync Code copied 📋'));
    } catch (e) {
      showToast(cfg.code, 'amber', { duration: 5000 });
    }
  });

  document.getElementById('btnAutoSyncCopyMagicLink')?.addEventListener('click', async () => {
    const cfg = getAutoSyncCfg();
    if (!cfg) return;
    const base = (location.origin && location.origin !== 'null') ? location.origin : 'https://evematchastock.vercel.app';
    const magicUrl = `${base}/#sync=${encodeURIComponent(cfg.code)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Matcha Studio — Device Sync Link',
          text: tr('แตะลิงก์นี้บน iPad / iPhone เพื่อเชื่อมซิงค์คลังมัทฉะอัตโนมัติ:', 'Open this link on your iPad / iPhone to auto-sync your matcha vault:'),
          url: magicUrl
        });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(magicUrl);
      showToast(tr('คัดลอกลิงก์เชื่อมเครื่องแล้ว! ส่งผ่าน AirDrop / LINE ไปเปิดบน iPad/iPhone ได้เลย 📲', 'Magic Link copied! Open it on iPad/iPhone to link automatically 📲'), 'emerald', { duration: 4500 });
    } catch (e) {
      showToast(magicUrl, 'amber', { duration: 6000 });
    }
  });

  document.getElementById('btnAutoSyncNow')?.addEventListener('click', async () => {
    const cfg = getAutoSyncCfg();
    if (!cfg) return;
    if (cfg.dirty) {
      const pushRes = await pushAutoSync({ force: false, silent: false });
      if (pushRes.ok) await syncPhotosWithCloud({ silent: true });
      return;
    }
    const pullRes = await pullAutoSync({ silent: false, forceApply: false, syncPhotos: false });
    if (pullRes.ok && !pullRes.pulled) {
      await pushAutoSync({ force: false, silent: false });
    }
    if (pullRes.ok) {
      await syncPhotosWithCloud({ silent: true });
    }
  });

  document.getElementById('btnAutoSyncForcePush')?.addEventListener('click', () => {
    askConfirm(
      tr('ยืนยันส่งข้อมูลเครื่องนี้ขึ้นไปแทนที่บน Cloud ใช่ไหม?', 'Overwrite Cloud vault with this device’s current data?'),
      async () => {
        const res = await pushAutoSync({ force: true, silent: false });
        if (res.ok) await syncPhotosWithCloud({ silent: true });
      }
    );
  });

  document.getElementById('btnAutoSyncDisconnect')?.addEventListener('click', () => {
    askConfirm(
      tr('หยุดซิงค์เครื่องนี้ใช่ไหม? (ข้อมูลทั้งหมดในเครื่องจะยังอยู่ครบ)', 'Disconnect Auto-Sync on this device? (All local data stays safe)'),
      () => {
        if (autoSyncDebounceTimer) { clearTimeout(autoSyncDebounceTimer); autoSyncDebounceTimer = null; }
        autoSyncPendingPush = false;
        saveAutoSyncCfg({ disabled: true });
        renderAutoSyncUI();
        showToast(tr('หยุดซิงค์เครื่องนี้แล้ว (ข้อมูลในเครื่องยังอยู่ครบ)', 'Auto-Sync disconnected (local data kept)'), 'amber');
      }
    );
  });

  // Flush pending/dirty auto-sync on background/pagehide, and sync on foreground/online
  function flushAutoSyncOnBackground() {
    const cfg = getAutoSyncCfg();
    if (!cfg) return;
    if (autoSyncDebounceTimer || cfg.dirty || autoSyncPendingPush) {
      if (autoSyncDebounceTimer) {
        clearTimeout(autoSyncDebounceTimer);
        autoSyncDebounceTimer = null;
      }
      pushAutoSync({ force: false, silent: true, keepalive: true });
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushAutoSyncOnBackground();
      return;
    }
    const cfg = getAutoSyncCfg();
    if (document.visibilityState === 'visible' && cfg && Date.now() - lastAutoPullCheckMs > 10000) {
      if (cfg.dirty) {
        pushAutoSync({ force: false, silent: true });
      } else {
        pullAutoSync({ silent: false });
      }
    }
  });
  window.addEventListener('pagehide', flushAutoSyncOnBackground);
  window.addEventListener('online', () => {
    const cfg = getAutoSyncCfg();
    if (!cfg) return;
    if (cfg.dirty) {
      pushAutoSync({ force: false, silent: true }).then((r) => {
        if (r && r.ok) syncPhotosWithCloud({ silent: true });
      });
    } else {
      pullAutoSync({ silent: true });
    }
  });

  // Boot
  const bootHash = String(location.hash || '');
  const magicMatch = bootHash.match(/^#sync=([A-Za-z0-9%-]{10,80})$/);
  const bootHashMatchActive = Boolean(magicMatch);

  updateTimerUI();
  syncTimerSoundUI();
  syncCurrencyUI();
  renderAutoSyncUI();
  renderTab(activeTab);
  hydratePhotosFromIndexedDb().then(() => {
    if (getAutoSyncCfg() && !bootHashMatchActive) {
      syncPhotosWithCloud({ silent: true });
    }
  });

  // Check for Magic Sync Link (#sync=CODE) or silent foreground sync on boot
  if (magicMatch) {
    const magicCode = decodeURIComponent(magicMatch[1]);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    connectSyncCode(magicCode, { fromMagicLink: true });
  } else {
    const bootCfg = getAutoSyncCfg();
    if (bootCfg) {
      if (bootCfg.dirty) {
        pushAutoSync({ force: false, silent: true });
      } else {
        pullAutoSync({ silent: true, syncPhotos: false }).then((res) => {
          const hasUserData = !isFirstVisit || state.brewLogs.length > 0 || state.photos.length > 0;
          if (res && res.ok && !res.found && hasUserData) {
            pushAutoSync({ force: false, silent: true });
          }
        });
      }
    }
  }
})();
