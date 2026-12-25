(function (root) {
  let _normalizeIdSeq = 0;

  function safeNum(v, fb = 0) {
    if (v === null || v === undefined || typeof v === 'boolean' || typeof v === 'symbol' || typeof v === 'object') return fb;
    if (typeof v === 'string' && v.trim() === '') return fb;
    const n = Number(v);
    return Number.isFinite(n) ? n : fb;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    const raw = String(url ?? '').trim();
    if (!raw) return '';
    if (typeof URL !== 'undefined') {
      try {
        const parsed = new URL(raw);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          return parsed.href;
        }
        return '';
      } catch (e) {
        return '';
      }
    }
    return /^https?:\/\/[^\s"'<>]+$/i.test(raw) ? raw : '';
  }

  function formatLocalIsoDate(dateObj) {
    let d;
    if (dateObj instanceof Date) {
      d = dateObj;
    } else if (typeof dateObj === 'string') {
      d = parseLocalDate(dateObj);
      if (!d) return '';
    } else if (dateObj === null || dateObj === undefined) {
      d = new Date();
    } else {
      d = new Date(dateObj);
    }
    if (!d || Number.isNaN(d.getTime())) return '';
    const y = String(d.getFullYear()).padStart(4, '0');
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseLocalDate(dateStr) {
    if (!dateStr) return null;
    if (dateStr instanceof Date) {
      return Number.isNaN(dateStr.getTime()) ? null : new Date(dateStr.getTime());
    }
    const s = String(dateStr).trim();
    if (!s) return null;
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]);
      const da = Number(m[3]);
      const d = new Date(y, mo - 1, da);
      if (d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== da) return null;
      return d;
    }
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function toValidDate(val) {
    if (val instanceof Date) {
      return Number.isNaN(val.getTime()) ? new Date() : new Date(val.getTime());
    }
    if (typeof val === 'string' && val.trim()) {
      const parsed = parseLocalDate(val);
      if (parsed) return parsed;
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      const d = new Date(val);
      if (!Number.isNaN(d.getTime())) return d;
    }
    return new Date();
  }

  function addMonthsLocalIsoDate(months = 6, baseDate = new Date()) {
    const base = toValidDate(baseDate);
    const mDelta = Math.trunc(safeNum(months, 6));
    const targetFirst = new Date(base.getFullYear(), base.getMonth() + mDelta, 1);
    const lastDayOfTargetMonth = new Date(targetFirst.getFullYear(), targetFirst.getMonth() + 1, 0).getDate();
    const d = new Date(targetFirst.getFullYear(), targetFirst.getMonth(), Math.min(base.getDate(), lastDayOfTargetMonth));
    return formatLocalIsoDate(d);
  }

  function inferDrinkType(drinkName, category) {
    if (category === 'pure') return 'pure';
    if (category === 'refresh') {
      const lower = String(drinkName || '').toLowerCase();
      if (lower.includes('coconut') || lower.includes('มะพร้าว')) return 'coconut';
      return 'pure';
    }
    const lower = String(drinkName || '').toLowerCase();
    if (lower.includes('coconut') || lower.includes('มะพร้าว')) return 'coconut';
    if (
      lower.includes('usucha') ||
      lower.includes('koicha') ||
      lower.includes('ชงใส') ||
      lower.includes('ชงข้น') ||
      lower.includes('pure') ||
      lower.includes('tonic') ||
      lower.includes('yuzu')
    ) {
      return 'pure';
    }
    return 'latte';
  }

  function calcBrewCupCost(perGram, usedGrams, drinkType, settings) {
    const cfg = settings || {};
    const pg = Math.max(0, safeNum(perGram, 0));
    const used = Math.max(0, safeNum(usedGrams, 0));
    const powderCost = pg * used;
    const type = String(drinkType || 'latte').toLowerCase();
    let addon = 0;
    if (type === 'coconut') {
      addon = Math.max(0, safeNum(cfg.coconutCostThb, 15.50));
    } else if (type === 'pure' || type === 'usucha' || type === 'koicha') {
      addon = 0;
    } else {
      addon = Math.max(0, safeNum(cfg.milkCostThb, 12.06));
    }
    return Number((powderCost + addon).toFixed(2));
  }

  function calcPortfolioMetrics(items, settings) {
    const list = (Array.isArray(items) ? items : []).filter((m) => m && typeof m === 'object');
    const cfg = settings || {};
    const gramsPerCup = Math.max(0.5, safeNum(cfg.gramsPerCup, 4));
    const milkCost = Math.max(0, safeNum(cfg.milkCostThb, 12.06));
    const coconutCost = Math.max(0, safeNum(cfg.coconutCostThb, 15.50));
    const cafeMin = Math.max(0, safeNum(cfg.cafeMinThb, 130));
    const cafeMax = Math.max(cafeMin, safeNum(cfg.cafeMaxThb, 180));

    let totalGrams = 0;
    let totalInitialGrams = 0;
    let totalPaid = 0;
    let openCount = 0;
    const tiers = {
      'Daily Driver': { grams: 0, brands: [] },
      'Mid-Premium': { grams: 0, brands: [] },
      'Tasting / Special': { grams: 0, brands: [] }
    };

    list.forEach((m) => {
      const g = Math.max(0, safeNum(m.grams, 0));
      const initG = Math.max(g, safeNum(m.initialGrams, g));
      const paid = Math.max(0, safeNum(m.paidThb, 0));
      totalGrams += g;
      totalInitialGrams += initG;
      totalPaid += paid;
      if (m.status === 'opened' && g > 0) openCount++;
      const tierKey = tiers[m.tier] ? m.tier : 'Daily Driver';
      tiers[tierKey].grams += g;
      tiers[tierKey].brands.push(m.name);
    });

    const avgPerGram = totalInitialGrams > 0 ? totalPaid / totalInitialGrams : 0;
    const usuchaCost = avgPerGram * gramsPerCup;
    const latteCost = usuchaCost + milkCost;
    const coconutCostCup = usuchaCost + coconutCost;
    const estCups = totalGrams / gramsPerCup;
    const saveMin = Math.max(0, cafeMin - coconutCostCup);
    const saveMax = Math.max(0, cafeMax - latteCost);

    const totalBrewedGrams = Math.max(0, totalInitialGrams - totalGrams);
    return {
      brandCount: list.length,
      totalInitialGrams: Number(totalInitialGrams.toFixed(2)),
      totalBrewedGrams: Number(totalBrewedGrams.toFixed(2)),
      totalGrams: Number(totalGrams.toFixed(2)),
      totalPaid: Number(totalPaid.toFixed(2)),
      avgPerGram: Number(avgPerGram.toFixed(4)),
      estCups: Number(estCups.toFixed(1)),
      usuchaCost: Number(usuchaCost.toFixed(2)),
      latteCost: Number(latteCost.toFixed(2)),
      coconutCost: Number(coconutCostCup.toFixed(2)),
      saveMin: Math.round(saveMin),
      saveMax: Math.round(saveMax),
      openCount,
      tiers
    };
  }

  function calcDealEvaluation(input, portfolioAvgPerGram, settings) {
    const inp = input || {};
    const listPrice = Math.max(0, safeNum(inp.listPrice, 0));
    const discount = Math.max(0, safeNum(inp.discountThb, 0));
    const cashback = Math.max(0, safeNum(inp.cashbackThb, 0));
    const shipping = Math.max(0, safeNum(inp.shippingThb, 0));
    const grams = Math.max(0, safeNum(inp.grams, 0)) + Math.max(0, safeNum(inp.freeGrams, 0));
    const netPrice = Math.max(0, listPrice - discount - cashback + shipping);
    const perGram = grams > 0 ? netPrice / grams : 0;
    const rawAvg = safeNum(portfolioAvgPerGram, 0);
    const avg = rawAvg > 0 ? rawAvg : 10.10;
    const diff = perGram - avg;
    const gCup = Math.max(0.5, safeNum(settings?.gramsPerCup, 4));
    const usucha = perGram * gCup;
    const latte = usucha + Math.max(0, safeNum(settings?.milkCostThb, 12.06));
    const coconut = usucha + Math.max(0, safeNum(settings?.coconutCostThb, 15.50));
    let verdict = 'ราคาปกติ';
    if (grams <= 0) verdict = 'กรอกน้ำหนัก';
    else if (perGram <= avg * 0.9) verdict = 'คุ้มมาก! น่ากด';
    else if (perGram <= avg * 1.05) verdict = 'คุ้มค่า';
    else verdict = 'สูงกว่าค่าเฉลี่ยพอร์ต';
    return {
      netPrice: Number(netPrice.toFixed(2)),
      totalGrams: Number(grams.toFixed(2)),
      perGram: Number(perGram.toFixed(2)),
      diffVsAvg: Number(diff.toFixed(2)),
      usucha: Number(usucha.toFixed(2)),
      latte: Number(latte.toFixed(2)),
      coconut: Number(coconut.toFixed(2)),
      verdict
    };
  }

  function deductBrewGrams(currentGrams, usedGrams) {
    const rem = Math.max(0, safeNum(currentGrams, 0) - Math.max(0, safeNum(usedGrams, 0)));
    return Number(rem.toFixed(2));
  }

  function restoreBrewGrams(currentGrams, initialGrams, restoredGrams) {
    const cur = Math.max(0, safeNum(currentGrams, 0));
    const add = Math.max(0, safeNum(restoredGrams, 0));
    const initG = Math.max(0, safeNum(initialGrams, 0));
    const next = initG > 0 ? Math.min(initG, cur + add) : (cur + add);
    return Number(next.toFixed(2));
  }

  function calcTastingOverallScore(tasting) {
    if (!tasting || typeof tasting !== 'object') return null;
    const aroma = Math.max(0, Math.min(5, safeNum(tasting.aroma, 0)));
    const umami = Math.max(0, Math.min(5, safeNum(tasting.umami, 0)));
    const sweetness = Math.max(0, Math.min(5, safeNum(tasting.sweetness, 0)));
    const bitterness = Math.max(0, Math.min(5, safeNum(tasting.bitterness, 0)));
    const aftertaste = Math.max(0, Math.min(5, safeNum(tasting.aftertaste, 0)));
    if (aroma === 0 && umami === 0 && sweetness === 0 && bitterness === 0 && aftertaste === 0) {
      return null;
    }
    const smoothness = Math.max(0, 5 - bitterness);
    const avg = (aroma + umami + sweetness + smoothness + aftertaste) / 5;
    return Number(avg.toFixed(2));
  }

  const MATCHA_PRESET_TAGS = [
    { id: 'daily-latte', labelTh: 'ลาเต้ประจำวัน', labelEn: 'Daily Latte', emoji: '🥛' },
    { id: 'ceremonial', labelTh: 'เกรดพิธีการ', labelEn: 'Ceremonial', emoji: '🏯' },
    { id: 'nutty', labelTh: 'โทนถั่ว', labelEn: 'Nutty', emoji: '🥜' },
    { id: 'umami', labelTh: 'อูมามิ', labelEn: 'Umami', emoji: '🌿' },
    { id: 'first-flush', labelTh: 'เก็บเกี่ยวแรก', labelEn: 'First Flush', emoji: '🌱' },
    { id: 'gift', labelTh: 'ของฝาก/พิเศษ', labelEn: 'Gift / Special', emoji: '🎁' },
    { id: 'single-cultivar', labelTh: 'สายพันธุ์เดี่ยว', labelEn: 'Single Cultivar', emoji: '✨' },
    { id: 'reorder', labelTh: 'ซื้อซ้ำแน่นอน', labelEn: 'Must Reorder', emoji: '🔁' }
  ];

  const PRESET_TAG_ID_SET = new Set(MATCHA_PRESET_TAGS.map((t) => t.id));

  const MATCHA_THEMES = [
    { id: 'kyoto', nameTh: 'เกียวโต (Kyoto)', nameEn: 'Kyoto Emerald', swatchPrimary: '#1A3628', swatchAccent: '#C59B5F' },
    { id: 'sakura', nameTh: 'ซากุระอุจิ (Sakura)', nameEn: 'Uji Sakura', swatchPrimary: '#7A3B52', swatchAccent: '#D48A9B' },
    { id: 'hojicha', nameTh: 'โฮจิฉะคั่ว (Hojicha)', nameEn: 'Roasted Hojicha', swatchPrimary: '#5C3A21', swatchAccent: '#D29B52' },
    { id: 'midnight', nameTh: 'มิดไนท์ (Midnight)', nameEn: 'Kyoto Midnight', swatchPrimary: '#1B3B4B', swatchAccent: '#5EEAD4' }
  ];

  function normalizeTags(raw) {
    let parts = [];
    if (Array.isArray(raw)) {
      parts = raw;
    } else if (typeof raw === 'string') {
      parts = raw.split(/[,،、\n]+/);
    } else {
      return [];
    }
    const out = [];
    const seen = new Set();
    for (let i = 0; i < parts.length; i++) {
      const entry = parts[i];
      if (entry === null || entry === undefined || typeof entry === 'object' || typeof entry === 'boolean') continue;
      let cleaned = String(entry)
        .replace(/<[^>]*>/g, '')
        .replace(/[<>"'`;\\{}\[\]\u0000-\u001F\u007F]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!cleaned) continue;
      cleaned = Array.from(cleaned).slice(0, 24).join('').trim();
      if (!cleaned) continue;
      const lower = cleaned.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      out.push(PRESET_TAG_ID_SET.has(lower) ? lower : cleaned);
      if (out.length >= 8) break;
    }
    return out;
  }

  function filterInventoryByTag(items, tag) {
    const list = (Array.isArray(items) ? items : []).filter((m) => m && typeof m === 'object');
    if (tag === null || tag === undefined) return list.slice();
    const rawTag = String(tag).trim();
    if (!rawTag || rawTag.toUpperCase() === 'ALL') return list.slice();
    const normalized = normalizeTags([rawTag])[0];
    if (!normalized) return [];
    const targetLower = normalized.toLowerCase();
    return list.filter((m) => normalizeTags(m.tags).some((t) => t.toLowerCase() === targetLower));
  }

  function calcTagCounts(items) {
    const list = (Array.isArray(items) ? items : []).filter((m) => m && typeof m === 'object');
    const countsByKey = new Map();
    const displayByKey = new Map();
    list.forEach((m) => {
      const tags = normalizeTags(m.tags);
      tags.forEach((t) => {
        const key = t.toLowerCase();
        if (!displayByKey.has(key)) displayByKey.set(key, t);
        countsByKey.set(key, (countsByKey.get(key) || 0) + 1);
      });
    });
    const sorted = Array.from(countsByKey.entries()).sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return displayByKey.get(a[0]).localeCompare(displayByKey.get(b[0]));
    });
    const result = {};
    sorted.forEach(([key, count]) => {
      result[displayByKey.get(key)] = count;
    });
    return result;
  }

  const UNSAFE_OBJ_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  function stripUnsafeValue(val, seen) {
    if (!val || typeof val !== 'object') return val;
    if (Array.isArray(val)) {
      if (seen.has(val)) return [];
      seen.add(val);
      return val.map((v) => stripUnsafeValue(v, seen));
    }
    const proto = Object.getPrototypeOf(val);
    if (proto !== Object.prototype && proto !== null) return val;
    if (seen.has(val)) return {};
    seen.add(val);
    const out = {};
    const keys = Object.keys(val);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (UNSAFE_OBJ_KEYS.has(k)) continue;
      out[k] = stripUnsafeValue(val[k], seen);
    }
    return out;
  }

  function stripUnsafeKeys(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const seen = new WeakSet();
    seen.add(raw);
    const out = {};
    const keys = Object.keys(raw);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (UNSAFE_OBJ_KEYS.has(k)) continue;
      out[k] = stripUnsafeValue(raw[k], seen);
    }
    return out;
  }

  function normalizeInventoryItem(item) {
    const raw = stripUnsafeKeys(item);
    const grams = Math.max(0, safeNum(raw.grams, 0));
    const initialGrams = Math.max(grams, safeNum(raw.initialGrams, grams));
    const paidThb = Math.max(0, safeNum(raw.paidThb, 0));
    const t = raw.tasting && typeof raw.tasting === 'object' ? raw.tasting : {};
    const clampAxis = (v) => Math.max(0, Math.min(5, safeNum(v, 0)));
    const cleanName = String(raw.name ?? '').trim() || 'Matcha';
    return {
      ...raw,
      id: raw.id || `m_${Date.now()}_${++_normalizeIdSeq}`,
      name: cleanName,
      tier: ['Daily Driver', 'Mid-Premium', 'Tasting / Special'].includes(raw.tier) ? raw.tier : 'Daily Driver',
      origin: raw.origin || 'Blend/Other',
      channel: raw.channel || 'Shopee',
      grams: Number(grams.toFixed(2)),
      initialGrams: Number(initialGrams.toFixed(2)),
      paidThb: Number(paidThb.toFixed(2)),
      bbf: raw.bbf || '',
      status: grams <= 0 ? 'empty' : (['freezer', 'sealed', 'opened', 'empty'].includes(raw.status) ? raw.status : 'sealed'),
      openedAt: raw.openedAt || null,
      note: String(raw.note || ''),
      tags: normalizeTags(raw.tags),
      tasting: {
        aroma: clampAxis(t.aroma),
        umami: clampAxis(t.umami),
        sweetness: clampAxis(t.sweetness),
        bitterness: clampAxis(t.bitterness),
        aftertaste: clampAxis(t.aftertaste),
        bestDrink: t.bestDrink || 'Matcha Latte',
        note: String(t.note || '')
      }
    };
  }

  function migrateMatchaBackup(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !Array.isArray(parsed.inventory)) {
      throw new Error('Invalid Matcha backup format: missing inventory array');
    }
    const isPlainObj = (v) => Boolean(v && typeof v === 'object' && !Array.isArray(v));
    const filterObjArray = (arr) => arr.filter(isPlainObj);
    const normalizeBrewLog = (raw) => {
      const out = stripUnsafeKeys(raw);
      if (Object.prototype.hasOwnProperty.call(raw, 'rating')) {
        if (raw.rating === null || raw.rating === undefined || raw.rating === '') {
          out.rating = null;
        } else {
          const r = safeNum(raw.rating, NaN);
          out.rating = Number.isFinite(r) && r > 0 ? Math.max(1, Math.min(5, Math.round(r))) : null;
        }
      }
      if (Object.prototype.hasOwnProperty.call(raw, 'note')) {
        out.note = (typeof raw.note === 'string' || typeof raw.note === 'number')
          ? String(raw.note).trim().slice(0, 200)
          : '';
      }
      return out;
    };
    const normalizeWishlistItem = (raw) => {
      const out = stripUnsafeKeys(raw);
      if (Object.prototype.hasOwnProperty.call(raw, 'tier')) {
        out.tier = typeof raw.tier === 'string' ? raw.tier.trim() : '';
      }
      if (Object.prototype.hasOwnProperty.call(raw, 'origin')) {
        out.origin = typeof raw.origin === 'string' ? raw.origin.trim() : '';
      }
      return out;
    };
    const rawVer = parsed._meta && typeof parsed._meta === 'object' ? parsed._meta.schemaVersion : parsed.schemaVersion;
    return {
      schemaVersion: Math.max(1, Math.trunc(safeNum(rawVer, 1))),
      inventory: filterObjArray(parsed.inventory).map(normalizeInventoryItem),
      recipes: Array.isArray(parsed.recipes) ? filterObjArray(parsed.recipes).map(stripUnsafeKeys) : null,
      settings: isPlainObj(parsed.settings) ? stripUnsafeKeys(parsed.settings) : null,
      brewLogs: Array.isArray(parsed.brewLogs) ? filterObjArray(parsed.brewLogs).map(normalizeBrewLog) : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes.filter((n) => typeof n === 'string' && n.trim() !== '') : null,
      favorites: isPlainObj(parsed.favorites) ? stripUnsafeKeys(parsed.favorites) : null,
      wishlist: Array.isArray(parsed.wishlist) ? filterObjArray(parsed.wishlist).map(normalizeWishlistItem) : null,
      photos: Array.isArray(parsed.photos) ? filterObjArray(parsed.photos).map(stripUnsafeKeys) : null
    };
  }

  function calcDailyCaffeine(todayGrams, capMg = 300, cutoffHour = 15, currentHour = 12) {
    const g = Math.max(0, safeNum(todayGrams, 0));
    const cap = Math.max(50, safeNum(capMg, 300));
    const hour = safeNum(currentHour, 12);
    const cutoff = safeNum(cutoffHour, 15);
    const caffeineMg = Math.round(g * 32);
    const theanineMg = Math.round(g * 20);
    const pct = Math.min(100, Math.round((caffeineMg / cap) * 100));
    let status = 'safe';
    let label = '🟢 ชงได้สบาย';
    if (caffeineMg >= cap) {
      status = 'over';
      label = '🔴 ถึงเพดานคาเฟอีนวันนี้แล้ว';
    } else if (hour >= cutoff) {
      status = 'late';
      label = '🟡 เลยเวลาแนะนำ (ระวังนอนหลับยาก)';
    } else if (caffeineMg >= cap * 0.75) {
      status = 'near';
      label = '🟡 ใกล้เพดานวันนี้';
    }
    return { caffeineMg, theanineMg, capMg: cap, pct, status, label };
  }

  const MATCHA_BRAND_CATALOG = {
    'Marukyu Koyamaen': {
      origin: 'Uji',
      models: [
        { name: 'Wakatake', tier: 'Daily Driver', grams: 100, flavorTags: ['bold', 'latte'], profile: 'เข้มข้น คุ้มสุด เหมาะชงลาเต้ประจำวัน & ทำขนม' },
        { name: 'Aoarashi', tier: 'Daily Driver', grams: 40, flavorTags: ['refreshing', 'latte'], profile: 'สดชื่น ดื่มง่าย รุ่นฮิตสำหรับลาเต้ & Usucha' },
        { name: 'Isuzu', tier: 'Mid-Premium', grams: 40, flavorTags: ['creamy', 'sweet'], profile: 'นุ่มนวล โปร่ง ชงใสหรือลาเต้เบาสบาย' },
        { name: 'Chigi no Shiro', tier: 'Mid-Premium', grams: 40, flavorTags: ['creamy', 'sweet'], profile: 'หอมละมุน ขมน้อยกว่า Aoarashi/Isuzu ฟองเนียน' },
        { name: 'Yugen', tier: 'Mid-Premium', grams: 40, flavorTags: ['umami', 'refreshing'], profile: 'สมดุล อูมามิโปร่ง หอมใบชาชัด' },
        { name: 'Wako', tier: 'Tasting / Special', grams: 40, flavorTags: ['sweet', 'creamy'], profile: 'นุ่มนวล หวานปลายลิ้น มีโน้ตโกโก้เบาๆ' },
        { name: 'Kinrin', tier: 'Tasting / Special', grams: 20, flavorTags: ['creamy', 'umami'], profile: 'ครีมมี่ เข้มข้น Earthy ชงได้ทั้ง Usucha & Koicha' },
        { name: 'Unkaku', tier: 'Tasting / Special', grams: 40, flavorTags: ['umami', 'sweet'], profile: 'เนียนนุ่ม อูมามิลึก เกรดพิธีการสำหรับ Koicha & Usucha' }
      ]
    },
    'Yamamasa Koyamaen': {
      origin: 'Uji',
      models: [
        { name: 'Matsukaze', tier: 'Daily Driver', grams: 30, flavorTags: ['bold', 'latte'], profile: 'สะอาด สมดุล บอดี้ชัด สู้รสนมในลาเต้เย็นได้ดี' },
        { name: 'Samidori', tier: 'Daily Driver', grams: 30, flavorTags: ['creamy', 'sweet'], profile: 'สดชื่น ครีมมี่ หวานปลาย ดื่มง่ายทั้งน้ำและนม' },
        { name: 'Yomo no Kaori', tier: 'Mid-Premium', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'กลิ่นหอมฟุ้ง หวานละมุน อูมามินุ่ม เด่นมากเมื่อชงใส' },
        { name: 'Ogurayama', tier: 'Mid-Premium', grams: 30, flavorTags: ['umami', 'bold'], profile: 'เข้มข้น ละเมียดละไม ชงใส Usucha ระดับพรีเมียม' },
        { name: 'Shikibu no Mukashi', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'creamy'], profile: 'ลึกซึ้ง สง่างาม เกรดพิธีการสำหรับสายจริงจัง' },
        { name: 'Senjin no Mukashi', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'ซับซ้อน นุ่มลึก สำหรับโอกาสพิเศษ' },
        { name: 'Tennouzan', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'เกรดพิธีการชั้นสูงของ Yamamasa' }
      ]
    },
    'Ippodo Tea': {
      origin: 'Uji',
      models: [
        { name: 'Wakaki', tier: 'Daily Driver', grams: 20, flavorTags: ['refreshing', 'latte'], profile: 'เบา สดชื่น ติดขมสะอาด ตัดความมันของนมได้ดี' },
        { name: 'Hatsu', tier: 'Daily Driver', grams: 20, flavorTags: ['refreshing', 'latte'], profile: 'ดื่มง่าย สบายๆ ประจำวัน' },
        { name: 'Ikuyo', tier: 'Daily Driver', grams: 30, flavorTags: ['umami', 'latte'], profile: 'สมดุล หอมอูมามิ รุ่นแนะนำอันดับหนึ่งสำหรับลาเต้' },
        { name: 'Sayaka', tier: 'Mid-Premium', grams: 40, flavorTags: ['umami', 'sweet', 'creamy'], profile: 'นุ่ม เข้ม อูมามิหวาน ขมน้อยมาก เหมาะทั้งชงใสและลาเต้' },
        { name: 'Shoin', tier: 'Tasting / Special', grams: 20, flavorTags: ['umami', 'sweet'], profile: 'นุ่มละเมียด กลิ่นหอมลึก อาฟเตอร์เทสต์สะอาด' },
        { name: 'Ummon', tier: 'Tasting / Special', grams: 20, flavorTags: ['umami', 'creamy'], profile: 'อูมามิเข้มข้นที่สุดของ Ippodo นุ่มลึกยาวนาน' }
      ]
    },
    'Hoshino Seichaen': {
      origin: 'Yame',
      models: [
        { name: 'Yame no Hana', tier: 'Daily Driver', grams: 40, flavorTags: ['nutty', 'latte'], profile: 'หอมนัตตี้สไตล์ Yame ชงลาเต้หรือ Usucha ง่าย' },
        { name: 'Yame no Tsuyu', tier: 'Mid-Premium', grams: 40, flavorTags: ['nutty', 'sweet'], profile: 'หวานมันโทนถั่ว อูมามินุ่มละมุน' },
        { name: 'Hoshi no Tsuyu', tier: 'Mid-Premium', grams: 40, flavorTags: ['nutty', 'umami'], profile: 'หอมลึก อูมามิชัด เอกลักษณ์ Yame แท้' },
        { name: 'Ike no Shiro', tier: 'Tasting / Special', grams: 40, flavorTags: ['nutty', 'creamy'], profile: 'หอมละมุน เข้มข้น ซับซ้อน' },
        { name: 'Seiju', tier: 'Tasting / Special', grams: 20, flavorTags: ['umami', 'nutty'], profile: 'เกรดพิธีการระดับสูงของ Hoshino' }
      ]
    },
    'Kanbayashi Shunsho': {
      origin: 'Uji',
      models: [
        { name: 'Ayano', tier: 'Mid-Premium', grams: 40, flavorTags: ['sweet', 'creamy'], profile: 'หอมนุ่ม กลมกล่อม ดื่มง่าย' },
        { name: 'Hatsumukashi', tier: 'Mid-Premium', grams: 40, flavorTags: ['umami', 'refreshing'], profile: 'สมดุล ชงใส Usucha สะอาด' },
        { name: 'Biwa no Shiro', tier: 'Tasting / Special', grams: 40, flavorTags: ['umami', 'sweet'], profile: 'อูมามิหวาน นุ่มลึก' },
        { name: 'Zuiho', tier: 'Tasting / Special', grams: 40, flavorTags: ['umami', 'creamy'], profile: 'เกรดพิธีการชั้นสูง' }
      ]
    },
    'Horii Shichimeien': {
      origin: 'Uji',
      models: [
        { name: 'Uji Mukashi', tier: 'Daily Driver', grams: 30, flavorTags: ['bold', 'latte'], profile: 'หอมสดชื่น บอดี้แน่น คุ้มค่ามากสำหรับลาเต้และ Usucha' },
        { name: 'Agata no Shiro', tier: 'Mid-Premium', grams: 30, flavorTags: ['sweet', 'creamy'], profile: 'หวานละมุน กลิ่นดอกไม้อ่อนๆ ขมน้อยมาก ตีโฟมขึ้นเนียน' },
        { name: 'Todou Mukashi', tier: 'Mid-Premium', grams: 30, flavorTags: ['umami', 'nutty'], profile: 'โทนถั่วคั่วอ่อนผสมอูมามิ นุ่มนวลชงได้ทั้งใสและนม' },
        { name: 'Okunoyama', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'สายพันธุ์จากไร่เก่าแก่ Okunoyama อูมามิชัด หวานปลายยาว' },
        { name: 'Narino', tier: 'Tasting / Special', grams: 20, flavorTags: ['umami', 'creamy'], profile: 'Single Cultivar หายากของ Horii ครีมมี่หอมละมุนระดับแชมป์' },
        { name: 'Chouan', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'เกรดพิธีการสูงสุด เนียนข้น หวานอูมามิลึก' }
      ]
    },
    'Nakamura Tokichi': {
      origin: 'Uji',
      models: [
        { name: 'Fuji no Shiro', tier: 'Daily Driver', grams: 30, flavorTags: ['refreshing', 'latte'], profile: 'รุ่นเริ่มต้นยอดนิยมของร้านดัง Uji สดชื่น ดื่มง่ายทุกวัน' },
        { name: 'Hatsu Mukashi', tier: 'Mid-Premium', grams: 30, flavorTags: ['sweet', 'creamy'], profile: 'บาลานซ์ดีมาก นุ่มละมุน มีกลิ่นหอมเขียวสดใส' },
        { name: 'Seikan no Shiro', tier: 'Mid-Premium', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'กลิ่นหอมโปร่ง หวานสะอาด ปลายลิ้นนุ่ม เหมาะชงใส' },
        { name: 'Sho no Mukashi', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'creamy'], profile: 'ครีมมี่นุ่มลึก อูมามิเข้มข้น เกรดพิธีการ' },
        { name: 'Sennin no Mukashi', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'รสสัมผัสซับซ้อน หอมสง่า ชง Koicha ได้ยอดเยี่ยม' },
        { name: 'Uji no Hikari', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'creamy'], profile: 'ซิกเนเจอร์ระดับท็อปของ Nakamura Tokichi นุ่มละลายในปาก' }
      ]
    },
    'Tsujiri / Tsujirihei': {
      origin: 'Uji',
      models: [
        { name: 'Satsuki', tier: 'Daily Driver', grams: 30, flavorTags: ['bold', 'latte'], profile: 'เข้มชัด สู้รสนมวัวและนมโอ๊ตได้ดีมาก' },
        { name: 'Uji Hikari', tier: 'Mid-Premium', grams: 30, flavorTags: ['sweet', 'refreshing'], profile: 'หอมสดชื่น หวานปลายลิ้น ชงเย็นหรือลาเต้ลงตัว' },
        { name: 'Tsuji no Shiro', tier: 'Mid-Premium', grams: 30, flavorTags: ['creamy', 'umami'], profile: 'เนื้อชาเนียน โฟมละเอียด อูมามินุ่ม' },
        { name: 'Meicho', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'หอมลึก สะอาด หวานธรรมชาติสูง' },
        { name: 'Kyonohana', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'creamy'], profile: 'เกรดพิธีการพรีเมียม กลมกล่อมละมุน' }
      ]
    },
    'Yame & Artisan Picks': {
      origin: 'Yame',
      models: [
        { name: 'Fukuo Y8 Shinju Yame', tier: 'Mid-Premium', grams: 60, flavorTags: ['nutty', 'creamy'], profile: 'หอมถั่วมันสไตล์ Yame บอดี้แน่น คุ้มมากสำหรับสายลาเต้' },
        { name: 'Renana Yame Ceremonial', tier: 'Daily Driver', grams: 80, flavorTags: ['nutty', 'latte'], profile: 'โทนถั่วคั่วชัดเจน ชงนมหรือมะพร้าวอร่อยดื่มง่ายทุกวัน' },
        { name: 'KCI Kiwami Yame', tier: 'Daily Driver', grams: 160, flavorTags: ['nutty', 'bold', 'latte'], profile: 'บอดี้เข้ม นัตตี้ชัด ซองใหญ่คุ้มค่าที่สุดสายชงทุกวัน' },
        { name: 'Peace First Flush Purist', tier: 'Tasting / Special', grams: 30, flavorTags: ['umami', 'sweet'], profile: 'เก็บเกี่ยวแรก หอมสดใส อูมามิสะอาด ชง Usucha โดดเด่น' },
        { name: 'Kagoshima Okumidori', tier: 'Mid-Premium', grams: 40, flavorTags: ['sweet', 'refreshing'], profile: 'Single Cultivar สีเขียวมรกตสด หวานนุ่ม ขมน้อยมาก' }
      ]
    }
  };

  function searchMatchaCatalog(filters = {}) {
    const q = String(filters.query || '').trim().toLowerCase();
    const brandF = filters.brand || 'ALL';
    const originF = filters.origin || 'ALL';
    const tierF = filters.tier || 'ALL';
    const flavorF = filters.flavor || 'ALL';
    const results = [];
    Object.entries(MATCHA_BRAND_CATALOG).forEach(([brand, info]) => {
      if (brandF !== 'ALL' && brand !== brandF) return;
      if (originF !== 'ALL' && info.origin !== originF) return;
      (info.models || []).forEach((mod) => {
        if (tierF !== 'ALL' && mod.tier !== tierF) return;
        const tags = Array.isArray(mod.flavorTags) ? mod.flavorTags : [];
        if (flavorF !== 'ALL' && !tags.includes(flavorF)) return;
        if (q && !`${brand} ${mod.name} ${info.origin} ${mod.tier} ${mod.profile} ${tags.join(' ')}`.toLowerCase().includes(q)) {
          return;
        }
        results.push({
          brand,
          origin: info.origin,
          ...mod,
          flavorTags: tags
        });
      });
    });
    return results;
  }

  function calcBrewRatio(input = {}) {
    const size = ['S', 'M', 'L'].includes(input.size) ? input.size : 'M';
    const strength = ['light', 'standard', 'rich'].includes(input.strength) ? input.strength : 'standard';
    const base = ['milk', 'oat', 'coconut', 'usucha', 'yuzu'].includes(input.base) ? input.base : 'milk';

    const sizeMult = size === 'S' ? 0.78 : (size === 'L' ? 1.28 : 1);
    const strMult = strength === 'light' ? 0.78 : (strength === 'rich' ? 1.25 : 1);

    if (base === 'usucha') {
      const grams = Number(Math.max(1.5, Math.round(2 * sizeMult * strMult * 2) / 2).toFixed(1));
      const whiskWaterMl = Math.round(70 * sizeMult);
      return {
        size, strength, base,
        drinkName: `Usucha (${size} • ${strength})`,
        drinkType: 'pure',
        grams,
        whiskWaterMl,
        baseMl: 0,
        iceGrams: 0,
        temp: '80°C',
        whiskSec: 25,
        caffeineMg: Math.round(grams * 32),
        theanineMg: Math.round(grams * 20),
        tip: 'ร่อนผงก่อนตีเสมอ ใช้น้ำ 80°C เพื่อดึงความหวานอูมามิโดยไม่ขม'
      };
    }

    const baseGrams = base === 'yuzu' ? 3 : 4;
    const grams = Number(Math.max(2, Math.round(baseGrams * sizeMult * strMult * 2) / 2).toFixed(1));
    const whiskWaterMl = Math.round((base === 'oat' ? 35 : 35) * sizeMult);
    const baseMlMap = { milk: 135, oat: 140, coconut: 150, yuzu: 130 };
    const baseMl = Math.round((baseMlMap[base] || 135) * sizeMult);
    const iceGrams = Math.round(110 * sizeMult);
    const tempMap = { milk: '80°C', oat: '78°C', coconut: '80°C', yuzu: '78°C' };
    const tipMap = {
      milk: 'เทนมสดเย็นจัดบนน้ำแข็งก่อน แล้วรินช็อตมัทฉะช้าๆ ด้านบนเพื่อแยกชั้นสวย',
      oat: 'นมโอ๊ตมีความหวานธรรมชาติ แนะนำใช้ชาโทนถั่ว (Yame) หรือตีเย็นด้วยนมโอ๊ต 40ml',
      coconut: 'ใช้น้ำมะพร้าวน้ำหอมแช่เย็นจัด รินช็อตมัทฉะบนก้อนน้ำแข็งจะแยกชั้นสีเขียว-ใสชัด',
      yuzu: 'ใส่ไซรัปยูซุ 20–25ml ก้นแก้ว + น้ำแข็ง + โซดา/โทนิค แล้วค่อยท็อปมัทฉะเบาๆ'
    };
    const labelMap = {
      milk: 'Iced Matcha Latte',
      oat: 'Oat Milk Matcha Latte',
      coconut: 'Coconut Matcha',
      yuzu: 'Yuzu Matcha Soda'
    };

    return {
      size, strength, base,
      drinkName: `${labelMap[base]} (${size})`,
      drinkType: base === 'coconut' ? 'coconut' : (base === 'yuzu' ? 'pure' : 'latte'),
      grams,
      whiskWaterMl,
      baseMl,
      iceGrams,
      temp: tempMap[base] || '80°C',
      whiskSec: base === 'oat' ? 35 : 30,
      caffeineMg: Math.round(grams * 32),
      theanineMg: Math.round(grams * 20),
      tip: tipMap[base]
    };
  }

  function applyRestockLot(item, lot = {}) {
    const base = normalizeInventoryItem(item);
    const l = lot && typeof lot === 'object' ? lot : {};
    const addGrams = Math.max(0, safeNum(l.addGrams, 0));
    const addPaid = Math.max(0, safeNum(l.addPaidThb, 0));
    if (addGrams <= 0) {
      throw new Error('Restock grams must be greater than 0');
    }
    const prevPerGram = base.initialGrams > 0 ? base.paidThb / base.initialGrams : 0;
    const lotPerGram = addPaid / addGrams;
    const existingHistory = Array.isArray(base.purchaseHistory)
      ? base.purchaseHistory.filter((h) => h && typeof h === 'object')
      : [];
    const history = existingHistory.length
      ? [...existingHistory]
      : (base.initialGrams > 0 || base.paidThb > 0
          ? [{
              date: base.createdAt || formatLocalIsoDate(new Date()),
              grams: base.initialGrams,
              paidThb: base.paidThb,
              perGram: Number(prevPerGram.toFixed(2)),
              channel: base.channel || 'Shopee',
              note: 'ล็อตแรก'
            }]
          : []);

    const lotDate = String(l.date || '').trim() || formatLocalIsoDate(new Date());
    const lotChannel = String(l.channel || '').trim() || base.channel || 'Shopee';
    const lotBbf = String(l.bbf || '').trim() || base.bbf;

    history.unshift({
      date: lotDate,
      grams: Number(addGrams.toFixed(2)),
      paidThb: Number(addPaid.toFixed(2)),
      perGram: Number(lotPerGram.toFixed(2)),
      channel: lotChannel,
      note: String(l.note || '').trim()
    });

    const nextGrams = Number((base.grams + addGrams).toFixed(2));
    const nextInitialGrams = Number((base.initialGrams + addGrams).toFixed(2));
    const nextPaid = Number((base.paidThb + addPaid).toFixed(2));
    const newPerGram = nextInitialGrams > 0 ? nextPaid / nextInitialGrams : 0;
    const wasEmpty = base.status === 'empty';

    const updatedItem = {
      ...base,
      grams: nextGrams,
      initialGrams: nextInitialGrams,
      paidThb: nextPaid,
      channel: lotChannel,
      bbf: lotBbf,
      status: wasEmpty ? 'freezer' : base.status,
      openedAt: wasEmpty ? null : base.openedAt,
      purchaseHistory: history
    };

    return {
      updatedItem,
      lotPerGram: Number(lotPerGram.toFixed(2)),
      prevPerGram: Number(prevPerGram.toFixed(2)),
      newPerGram: Number(newPerGram.toFixed(2)),
      diffPerGram: Number((lotPerGram - prevPerGram).toFixed(2))
    };
  }

  function calcTinFreshness(item, nowMs = Date.now()) {
    if (!item || typeof item !== 'object') return { code: 'unknown', label: '—', daysLeft: 0 };
    const now = nowMs instanceof Date
      ? (Number.isNaN(nowMs.getTime()) ? Date.now() : nowMs.getTime())
      : safeNum(nowMs, Date.now());
    if (safeNum(item.grams, 0) <= 0 || item.status === 'empty') {
      return { code: 'empty', label: '⚪ หมดแล้ว', daysLeft: 0 };
    }
    if (item.status === 'freezer') {
      const baseDate = item.bbf ? parseLocalDate(item.bbf) : new Date(now);
      const extMs = !baseDate || Number.isNaN(baseDate.getTime()) ? now + 365 * 86400000 : baseDate.getTime() + 365 * 86400000;
      const daysLeft = Math.max(0, Math.ceil((extMs - now) / 86400000));
      return { code: 'freezer', label: `🧊 ช่องฟรีซ (เก็บได้ 1 ปี • เหลือ ~${daysLeft} วัน)`, daysLeft };
    }
    if (item.status === 'opened') {
      const parsedOpened = item.openedAt ? parseLocalDate(item.openedAt) : null;
      const openedMs = parsedOpened ? parsedOpened.getTime() : now;
      const elapsed = Number.isNaN(openedMs) ? 0 : Math.max(0, Math.floor((now - openedMs) / 86400000));
      const daysLeft = Math.max(0, 60 - elapsed);
      if (elapsed <= 30) return { code: 'fresh', label: `🟢 เปิดแล้ว ${elapsed} วัน (สดมาก • แช่ตู้เย็นได้ 1–2 ด.)`, daysLeft };
      if (elapsed <= 60) return { code: 'drink_soon', label: `🟡 เปิดแล้ว ${elapsed} วัน (เหลือ ${daysLeft} วันครบ 2 ด.)`, daysLeft };
      return { code: 'past_peak', label: `🔴 เปิดเกิน 2 เดือนแล้ว (${elapsed} วัน)`, daysLeft: 0 };
    }
    const sealedBbf = item.bbf ? parseLocalDate(item.bbf) : null;
    const sealedDaysLeft = sealedBbf ? Math.max(0, Math.ceil((sealedBbf.getTime() - now) / 86400000)) : 0;
    return { code: 'sealed', label: '❄️ ยังไม่เปิด (ตู้เย็นธรรมดา)', daysLeft: sealedDaysLeft };
  }

  function buildLast30DaysHeatmap(brewLogs, todayDate = new Date()) {
    const logs = Array.isArray(brewLogs) ? brewLogs : [];
    const byDate = {};
    logs.forEach((l) => {
      if (!l || !l.date) return;
      const key = String(l.date).trim().slice(0, 10);
      if (!byDate[key]) byDate[key] = { count: 0, grams: 0 };
      byDate[key].count += 1;
      byDate[key].grams += Math.max(0, safeNum(l.gramsUsed, 0));
    });
    const safeToday = toValidDate(todayDate);
    const base = new Date(safeToday.getFullYear(), safeToday.getMonth(), safeToday.getDate());
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      const iso = formatLocalIsoDate(d);
      const info = byDate[iso] || { count: 0, grams: 0 };
      const level = info.count === 0 ? 0 : (info.count === 1 ? 1 : (info.count === 2 ? 2 : 3));
      days.push({
        date: iso,
        dayNum: d.getDate(),
        count: info.count,
        grams: Number(info.grams.toFixed(1)),
        level
      });
    }
    return days;
  }

  function calcBrewStreak(brewLogs, todayDate = new Date()) {
    const logs = Array.isArray(brewLogs) ? brewLogs : [];
    const dateSet = new Set();
    logs.forEach((l) => {
      if (!l || !l.date) return;
      const raw = String(l.date).trim().slice(0, 10);
      const parsed = parseLocalDate(raw);
      if (parsed) dateSet.add(formatLocalIsoDate(parsed));
    });
    const safeToday = toValidDate(todayDate);
    const base = new Date(safeToday.getFullYear(), safeToday.getMonth(), safeToday.getDate());
    const todayIso = formatLocalIsoDate(base);
    const brewedToday = dateSet.has(todayIso);

    let currentStreak = 0;
    const startOffset = brewedToday ? 0 : 1;
    for (let i = startOffset; i < 3650; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      if (dateSet.has(formatLocalIsoDate(d))) {
        currentStreak++;
      } else {
        break;
      }
    }

    const sortedDates = Array.from(dateSet).sort();
    let longestStreak = 0;
    let run = 0;
    let prevDayNum = null;
    sortedDates.forEach((iso) => {
      const d = parseLocalDate(iso);
      if (!d) return;
      const dayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
      if (prevDayNum !== null && (dayNum - prevDayNum) === 1) {
        run++;
      } else {
        run = 1;
      }
      if (run > longestStreak) longestStreak = run;
      prevDayNum = dayNum;
    });

    return {
      currentStreak,
      longestStreak,
      totalDaysBrewed: dateSet.size,
      brewedToday
    };
  }

  function calcStockRunwayMonths(estCups, cupsPerDay = 1) {
    const cups = Math.max(0, safeNum(estCups, 0));
    const rate = Math.max(0.25, safeNum(cupsPerDay, 1));
    const days = cups / rate;
    return {
      cupsPerDay: rate,
      days: Math.round(days),
      months: Number((days / 30).toFixed(1))
    };
  }

  function calcMatchaPersona(items, settings) {
    const list = (Array.isArray(items) ? items : []).filter((m) => m && typeof m === 'object');
    if (!list.length) {
      return {
        titleEn: 'THE MATCHA EXPLORER',
        titleTh: 'นักสำรวจโลกมัทฉะมือใหม่',
        subtitleTh: 'กำลังเริ่มต้นคลังมัทฉะส่วนตัวสไตล์ Kyoto Tea Salon',
        badge: '✨ NEW COLLECTOR',
        yamePct: 0,
        ujiPct: 0,
        otherPct: 0,
        topLineup: []
      };
    }
    let yameG = 0;
    let ujiG = 0;
    let otherG = 0;
    let specialG = 0;
    let totalG = 0;
    list.forEach((m) => {
      const g = Math.max(0, safeNum(m.initialGrams, safeNum(m.grams, 0)));
      totalG += g;
      if (m.origin === 'Yame') yameG += g;
      else if (m.origin === 'Uji') ujiG += g;
      else otherG += g;
      if (m.tier === 'Tasting / Special') specialG += g;
    });
    let yamePct = 0;
    let ujiPct = 0;
    let otherPct = 0;
    let specialPct = 0;
    if (totalG > 0) {
      yamePct = Math.round((yameG / totalG) * 100);
      ujiPct = Math.round((ujiG / totalG) * 100);
      if (yamePct + ujiPct > 100) {
        if (yamePct >= ujiPct) yamePct = 100 - ujiPct;
        else ujiPct = 100 - yamePct;
      }
      otherPct = Math.max(0, 100 - yamePct - ujiPct);
      specialPct = Math.round((specialG / totalG) * 100);
    }

    let persona = {
      titleEn: 'THE DAILY RITUALIST',
      titleTh: 'สายชงมัทฉะประจำวันตัวจริง',
      subtitleTh: 'บาลานซ์ความอร่อยกับความคุ้มค่า ชงเองอร่อยกว่าคาเฟ่ทุกเช้า',
      badge: '🍵 DAILY CONNOISSEUR'
    };
    if (specialPct >= 30 || list.length >= 10 && specialG >= 90) {
      persona = {
        titleEn: 'THE CEREMONIAL COLLECTOR',
        titleTh: 'นักสะสมมัทฉะระดับ Kyoto Salon',
        subtitleTh: 'คลังชาครบทุกเฉด ตั้งแต่ Daily Latte จนถึงเกรดพิธีการหายาก',
        badge: '👑 GRAND COLLECTOR'
      };
    } else if (yamePct >= 45) {
      persona = {
        titleEn: 'THE YAME NUTTY MUSE',
        titleTh: 'สาย Yame โทนถั่วคั่วครีมมี่',
        subtitleTh: 'หลงใหลกลิ่นนัตตี้หอมมัน ที่เข้ากับนมสดและน้ำมะพร้าวที่สุด',
        badge: '🥜 YAME LOVER'
      };
    } else if (ujiPct >= 45) {
      persona = {
        titleEn: 'THE UJI UMAMI PURIST',
        titleTh: 'สาย Uji อูมามิละมุนลึก',
        subtitleTh: 'พิถีพิถันทุกองศาน้ำอุ่น หลงรักความหวานปลายและโฟมเนียนละเอียด',
        badge: '🌿 UJI PURIST'
      };
    }

    const topLineup = [...list]
      .sort((a, b) => {
        const scoreA = calcTastingOverallScore(a.tasting) || 0;
        const scoreB = calcTastingOverallScore(b.tasting) || 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        const initA = Math.max(0, safeNum(a.initialGrams, safeNum(a.grams, 0)));
        const initB = Math.max(0, safeNum(b.initialGrams, safeNum(b.grams, 0)));
        const pgA = initA > 0 ? Math.max(0, safeNum(a.paidThb, 0)) / initA : 0;
        const pgB = initB > 0 ? Math.max(0, safeNum(b.paidThb, 0)) / initB : 0;
        return pgB - pgA;
      })
      .slice(0, 3)
      .map((m) => ({ name: m.name, origin: m.origin || 'Japan', tier: m.tier }));

    return { ...persona, yamePct, ujiPct, otherPct, topLineup };
  }

  function pickDailyMatcha(items, mood = 'auto', rng = Math.random) {
    const active = (Array.isArray(items) ? items : []).filter((m) => m && typeof m === 'object' && safeNum(m.grams, 0) > 0 && m.status !== 'empty');
    if (!active.length) return null;

    const nowMs = Date.now();
    const parseBbfMs = (bbf) => {
      const d = parseLocalDate(bbf);
      return d ? d.getTime() : nowMs + 365 * 86400000;
    };
    const perGram = (m) => {
      const initG = Math.max(safeNum(m.grams, 0), safeNum(m.initialGrams, 0));
      return initG > 0 ? Math.max(0, safeNum(m.paidThb, 0)) / initG : 999;
    };
    const getBestDrink = (m) => m.bestDrink || m.tasting?.bestDrink || 'Matcha Latte';

    let candidates = [...active];
    let reason = 'สุ่มจากคลังพร้อมชงของคุณวันนี้ ✨';
    let suggestedDrink = 'Matcha Latte';
    let suggestedGrams = 4;

    if (mood === 'bbf') {
      candidates.sort((a, b) => {
        const aOpen = a.status === 'opened' ? 0 : 1;
        const bOpen = b.status === 'opened' ? 0 : 1;
        if (aOpen !== bOpen) return aOpen - bOpen;
        return parseBbfMs(a.bbf) - parseBbfMs(b.bbf);
      });
      const picked = candidates[0];
      const fresh = calcTinFreshness(picked, nowMs);
      reason = picked.status === 'opened'
        ? `กระปุกนี้เปิดอยู่ (${fresh.label}) แนะนำชงเคลียร์ความสดก่อน!`
        : `วันหมดอายุ BBF (${picked.bbf || '—'}) ใกล้ที่สุดในคลัง`;
      return { item: picked, mood, reason, suggestedDrink: getBestDrink(picked), suggestedGrams: 4 };
    }

    if (mood === 'nutty') {
      const filtered = active.filter((m) => {
        const tags = normalizeTags(m.tags);
        return m.origin === 'Yame'
          || tags.includes('nutty')
          || /ถั่ว|นัตตี้|nutty|yame|latte|ครีม/i.test(`${m.name || ''} ${m.note || ''} ${tags.join(' ')}`);
      });
      candidates = filtered.length ? filtered : active;
      reason = 'โทนถั่วคั่วครีมมี่ หอมมัน ชงกับนมสดหรือนมโอ๊ตละมุนสุดๆ 🥜';
      suggestedDrink = 'Oat Milk Matcha Latte';
      suggestedGrams = 4;
    } else if (mood === 'umami') {
      const filtered = active.filter((m) => {
        const tags = normalizeTags(m.tags);
        return m.origin === 'Uji'
          || m.tier === 'Tasting / Special'
          || tags.includes('umami')
          || tags.includes('ceremonial')
          || /อูมามิ|umami|uji|ใส|usucha|พิธี/i.test(`${m.name || ''} ${m.note || ''} ${tags.join(' ')}`);
      });
      candidates = filtered.length ? filtered : active;
      reason = 'สายอูมามิละมุนลึก หอมสดใส เหมาะชง Usucha 80°C ดึงรสแท้ 🌿';
      suggestedDrink = 'Usucha (ชงใส)';
      suggestedGrams = 2;
    } else if (mood === 'coconut') {
      const filtered = active.filter((m) => {
        const tags = normalizeTags(m.tags);
        return m.tier === 'Daily Driver'
          || tags.includes('daily-latte')
          || /coconut|มะพร้าว|latte/i.test(`${m.name || ''} ${m.note || ''} ${m.bestDrink || ''} ${tags.join(' ')}`);
      });
      const openedMatches = filtered.filter((m) => m.status === 'opened');
      candidates = openedMatches.length ? openedMatches : (filtered.length ? filtered : active);
      reason = 'บอดี้ชัดคุ้มค่า เข้ากับน้ำมะพร้าวน้ำหอมสด สดชื่นไม่กลบกลิ่นชา 🥥';
      suggestedDrink = 'Coconut Matcha';
      suggestedGrams = 4;
    } else if (mood === 'opened') {
      const openedPool = active.filter((m) => m.status === 'opened');
      candidates = openedPool.length ? openedPool : active;
      reason = openedPool.length
        ? 'กำลังเปิดชิมอยู่ แนะนำชงเคลียร์ให้ทันความสด 🍵'
        : 'ยังไม่มีกระปุกเปิด เลือกตัวที่พร้อมชงที่สุดในคลัง ✨';
      suggestedDrink = 'Matcha Latte';
      suggestedGrams = 4;
    } else if (mood === 'budget') {
      candidates.sort((a, b) => perGram(a) - perGram(b));
      const picked = candidates[0];
      reason = `คุ้มค่าที่สุดในคลัง (฿${perGram(picked).toFixed(2)}/g) ชงดื่มทุกวันสบายกระเป๋า 💸`;
      return { item: picked, mood, reason, suggestedDrink: getBestDrink(picked), suggestedGrams: 4 };
    } else {
      // 'auto': prefer opened tins 2x weight so user finishes open tins naturally
      const pool = [];
      active.forEach((m) => {
        pool.push(m);
        if (m.status === 'opened') pool.push(m);
      });
      candidates = pool;
      reason = 'เลือกให้ลงตัวกับสต็อกวันนี้ (เน้นกระปุกที่เปิดชิมอยู่ก่อน) 🎲';
    }

    const r = Math.max(0, Math.min(0.999999, safeNum(typeof rng === 'function' ? rng() : Math.random(), 0)));
    const picked = candidates[Math.floor(r * candidates.length)] || active[0];
    if (mood !== 'coconut') {
      const preferredDrink = picked.bestDrink || picked.tasting?.bestDrink;
      if (preferredDrink) {
        suggestedDrink = preferredDrink;
        suggestedGrams = inferDrinkType(preferredDrink) === 'pure' ? 2 : 4;
      }
    }
    return { item: picked, mood, reason, suggestedDrink, suggestedGrams };
  }

  function compareTwoMatchas(itemA, itemB, settings) {
    if (!itemA || !itemB || typeof itemA !== 'object' || typeof itemB !== 'object') return null;
    const s = settings && typeof settings === 'object' ? settings : {};
    const grams = Math.max(0.5, safeNum(s.gramsPerCup, 4));
    const hasMilkCost = s.milkCostThb !== undefined && s.milkCostThb !== null && s.milkCostThb !== '';
    const milkCost = hasMilkCost
      ? Math.max(0, safeNum(s.milkCostThb, 12.06))
      : Math.max(0, (Math.max(0, safeNum(s.milkBottleThb, 96.5)) / Math.max(1, safeNum(s.milkBottleMl, 1000))) * Math.max(0, safeNum(s.milkMlPerCup, 125)));

    const clampAxis = (v) => Math.max(0, Math.min(5, safeNum(v, 0)));

    const summarize = (m) => {
      const initG = Math.max(safeNum(m.grams, 0), safeNum(m.initialGrams, 0));
      const paid = Math.max(0, safeNum(m.paidThb, 0));
      const pg = initG > 0 ? paid / initG : 0;
      const latteCost = pg * grams + milkCost;
      const score = calcTastingOverallScore(m.tasting);
      const t = m.tasting && typeof m.tasting === 'object' ? m.tasting : {};
      const bitterness = clampAxis(t.bitterness);
      const smoothness = score === null ? 0 : Number(Math.max(0, Math.min(5, 5 - bitterness)).toFixed(1));
      const valueIndex = score && pg > 0 ? Number(((score / pg) * 10).toFixed(2)) : null;
      return {
        id: m.id,
        name: m.name,
        origin: m.origin || '—',
        tier: m.tier || '—',
        bestDrink: m.bestDrink || t.bestDrink || 'Matcha Latte',
        perGram: Number(pg.toFixed(2)),
        latteCost: Number(latteCost.toFixed(2)),
        score,
        valueIndex,
        axes: {
          aroma: clampAxis(t.aroma),
          umami: clampAxis(t.umami),
          sweetness: clampAxis(t.sweetness),
          smoothness,
          aftertaste: clampAxis(t.aftertaste)
        }
      };
    };

    const a = summarize(itemA);
    const b = summarize(itemB);
    const cheaperWinner = a.perGram === b.perGram ? 'tie' : (a.perGram < b.perGram ? 'A' : 'B');
    const priceDiffPct = Math.max(a.perGram, b.perGram) > 0
      ? Math.round((Math.abs(a.perGram - b.perGram) / Math.max(a.perGram, b.perGram)) * 100)
      : 0;
    const tasteWinner = (a.score === null && b.score === null)
      ? 'unrated'
      : (safeNum(a.score, 0) === safeNum(b.score, 0) ? 'tie' : (safeNum(a.score, 0) > safeNum(b.score, 0) ? 'A' : 'B'));

    let overallVerdict = 'สูสีกันมาก! ลองให้คะแนนชิมครบทั้ง 2 ตัวเพื่อดูความคุ้มต่อดาว';
    if (a.valueIndex !== null && b.valueIndex !== null) {
      if (a.valueIndex > b.valueIndex) overallVerdict = `🏆 ${a.name} คุ้มค่าต่อรสชาติกว่า (ดัชนี ${a.valueIndex} vs ${b.valueIndex})`;
      else if (b.valueIndex > a.valueIndex) overallVerdict = `🏆 ${b.name} คุ้มค่าต่อรสชาติกว่า (ดัชนี ${b.valueIndex} vs ${a.valueIndex})`;
      else overallVerdict = '⚖️ คะแนนความคุ้มค่าต่อรสชาติเท่ากันเป๊ะ!';
    } else if (cheaperWinner !== 'tie') {
      const w = cheaperWinner === 'A' ? a : b;
      overallVerdict = `💸 ${w.name} ประหยัดกว่า ${priceDiffPct}% (฿${w.perGram.toFixed(2)}/g • ลาเต้ ฿${w.latteCost.toFixed(2)})`;
    }

    return { a, b, cheaperWinner, priceDiffPct, tasteWinner, overallVerdict };
  }

  function generateMatchaIcs(items, nowDate = new Date()) {
    const list = (Array.isArray(items) ? items : []).filter((m) => m && typeof m === 'object' && safeNum(m.grams, 0) > 0 && m.status !== 'empty');
    const safeNow = toValidDate(nowDate);
    const pad2 = (n) => String(n).padStart(2, '0');
    const toIcsDate = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
    const toIcsUtcStamp = (d) => `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
    const escIcs = (str) => String(str || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

    const dtStamp = toIcsUtcStamp(safeNow);
    const events = [];

    list.forEach((m, idx) => {
      const safeId = String(m.id || idx).replace(/[^A-Za-z0-9_-]/g, '') || `tin${idx}`;
      if (m.status === 'opened') {
        const openedBase = m.openedAt ? parseLocalDate(m.openedAt) : safeNow;
        const base = openedBase || safeNow;
        const day30 = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 30);
        const day60 = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 60);
        events.push({
          uid: `matcha-open30-${safeId}-${toIcsDate(day30)}@evematchastock`,
          date: day30,
          summary: `🍵 ครบ 30 วันหลังเปิด: ${m.name}`,
          desc: `เปิดชิมครบ 1 เดือนแล้ว (เหลือ ${safeNum(m.grams, 0)}g) แนะนำรีบชงภายใน 30 วันถัดไปเพื่อให้กลิ่นหอมยังพีคอยู่`
        });
        events.push({
          uid: `matcha-open60-${safeId}-${toIcsDate(day60)}@evematchastock`,
          date: day60,
          summary: `⚠️ ครบ 60 วันหลังเปิด: ${m.name}`,
          desc: `เปิดชิมครบ 2 เดือนแล้ว ควรชงให้หมดหรือนำไปทำเมนูลาเต้/ขนม`
        });
      } else if (m.bbf) {
        const bbfDate = parseLocalDate(m.bbf);
        if (bbfDate) {
          const target = m.status === 'freezer'
            ? new Date(bbfDate.getFullYear() + 1, bbfDate.getMonth(), bbfDate.getDate() - 14)
            : new Date(bbfDate.getFullYear(), bbfDate.getMonth(), bbfDate.getDate() - 14);
          events.push({
            uid: `matcha-bbf-${safeId}-${toIcsDate(target)}@evematchastock`,
            date: target,
            summary: `🧊 เตรียมเปิดชิมก่อน BBF: ${m.name}`,
            desc: `${m.status === 'freezer' ? 'เก็บช่องฟรีซ (+1 ปีจาก BBF)' : 'ตู้เย็นธรรมดา'} • BBF เดิม ${m.bbf} • เหลือ ${safeNum(m.grams, 0)}g`
          });
        }
      }
    });

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EVE Matcha Master Studio//BBF & Freshness Alerts//TH',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Matcha BBF & Freshness'
    ];

    events.forEach((ev) => {
      const startStr = toIcsDate(ev.date);
      const nextDay = new Date(ev.date.getFullYear(), ev.date.getMonth(), ev.date.getDate() + 1);
      const endStr = toIcsDate(nextDay);
      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.uid}`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;VALUE=DATE:${startStr}`,
        `DTEND;VALUE=DATE:${endStr}`,
        `SUMMARY:${escIcs(ev.summary)}`,
        `DESCRIPTION:${escIcs(ev.desc)}`,
        'BEGIN:VALARM',
        'TRIGGER:PT9H',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escIcs(ev.summary)}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    return {
      icsText: lines.join('\r\n') + '\r\n',
      eventCount: events.length
    };
  }

  function calcMonthlyRecap(brewLogs, inventory, settings, nowDate = new Date()) {
    const logs = (Array.isArray(brewLogs) ? brewLogs : []).filter((l) => l && typeof l === 'object');
    const safeNow = toValidDate(nowDate);
    const cafeAvg = Math.max(0, safeNum(settings?.cafeAvgThb, 155));
    const curPrefix = `${safeNow.getFullYear()}-${String(safeNow.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(safeNow.getFullYear(), safeNow.getMonth() - 1, 1);
    const prevPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const monthLogs = logs.filter((l) => String(l.date || '').trim().startsWith(curPrefix));
    const prevLogs = logs.filter((l) => String(l.date || '').trim().startsWith(prevPrefix));

    let totalGrams = 0;
    let totalHomeCost = 0;
    let totalSaved = 0;
    const brandCounts = new Map();

    monthLogs.forEach((l) => {
      totalGrams += Math.max(0, safeNum(l.gramsUsed, 0));
      const cost = Math.max(0, safeNum(l.costThb, 0));
      totalHomeCost += cost;
      totalSaved += Math.max(0, cafeAvg - cost);
      const name = String(l.matchaName || 'Matcha').trim() || 'Matcha';
      brandCounts.set(name, (brandCounts.get(name) || 0) + 1);
    });

    let topBrand = null;
    let topBrandCups = 0;
    brandCounts.forEach((count, name) => {
      if (count > topBrandCups) {
        topBrand = name;
        topBrandCups = count;
      }
    });

    return {
      monthKey: curPrefix,
      cups: monthLogs.length,
      prevCups: prevLogs.length,
      cupDelta: monthLogs.length - prevLogs.length,
      grams: Number(totalGrams.toFixed(1)),
      homeCostThb: Number(totalHomeCost.toFixed(2)),
      savedThb: Number(totalSaved.toFixed(2)),
      topBrand,
      topBrandCups
    };
  }

  function calcMatchaAchievements(inventory, brewLogs, settings, streakInfo) {
    const inv = (Array.isArray(inventory) ? inventory : []).filter((m) => m && typeof m === 'object');
    const logs = (Array.isArray(brewLogs) ? brewLogs : []).filter((l) => l && typeof l === 'object');
    const cafeAvg = Math.max(0, safeNum(settings?.cafeAvgThb, 155));
    const streak = streakInfo || calcBrewStreak(logs);

    const totalSaved = logs.reduce((s, l) => s + Math.max(0, cafeAvg - Math.max(0, safeNum(l.costThb, 0))), 0);
    const ratedCount = inv.filter((m) => calcTastingOverallScore(m.tasting) !== null).length;
    const hasUji = inv.some((m) => m.origin === 'Uji');
    const hasYame = inv.some((m) => m.origin === 'Yame');
    const originsCount = (hasUji ? 1 : 0) + (hasYame ? 1 : 0);
    const openedCount = inv.filter((m) => m.status === 'opened' && safeNum(m.grams, 0) > 0).length;
    const freezerCount = inv.filter((m) => m.status === 'freezer' && safeNum(m.grams, 0) > 0).length;

    const badges = [
      {
        id: 'first_whisk',
        icon: '🍵',
        title: 'First Whisk',
        desc: 'บันทึกชงมัทฉะแก้วแรก',
        unlocked: logs.length >= 1,
        progress: `${Math.min(1, logs.length)}/1 แก้ว`
      },
      {
        id: 'streak_7',
        icon: '🔥',
        title: '7-Day Ritual',
        desc: 'ชงต่อเนื่อง 7 วันติด',
        unlocked: streak.longestStreak >= 7,
        progress: `${Math.min(7, streak.longestStreak)}/7 วัน`
      },
      {
        id: 'save_1k',
        icon: '💰',
        title: 'Cafe Saver ฿1K',
        desc: 'ประหยัดกว่าคาเฟ่สะสม ฿1,000',
        unlocked: totalSaved >= 1000,
        progress: `฿${Math.min(1000, Math.round(totalSaved)).toLocaleString()}/1,000`
      },
      {
        id: 'save_5k',
        icon: '👑',
        title: 'Cafe Master ฿5K',
        desc: 'ประหยัดกว่าคาเฟ่สะสม ฿5,000',
        unlocked: totalSaved >= 5000,
        progress: `฿${Math.min(5000, Math.round(totalSaved)).toLocaleString()}/5,000`
      },
      {
        id: 'terroir_duo',
        icon: '🗺️',
        title: 'Uji × Yame Terroir',
        desc: 'สะสมครบทั้งแหล่ง Uji & Yame',
        unlocked: hasUji && hasYame,
        progress: `${originsCount}/2 แหล่ง`
      },
      {
        id: 'critic_3',
        icon: '⭐',
        title: 'Matcha Critic',
        desc: 'ให้คะแนนชิม 5 ด้านครบ 3 แบรนด์',
        unlocked: ratedCount >= 3,
        progress: `${Math.min(3, ratedCount)}/3 แบรนด์`
      },
      {
        id: 'collector_5',
        icon: '🏯',
        title: 'Kyoto Collector',
        desc: 'สะสมมัทฉะในคลัง 5 แบรนด์ขึ้นไป',
        unlocked: inv.length >= 5,
        progress: `${Math.min(5, inv.length)}/5 แบรนด์`
      },
      {
        id: 'cold_chain',
        icon: '🧊',
        title: 'Freshness Guard',
        desc: 'คุมเปิดไม่เกิน 2 กระปุก & แช่ฟรีซ',
        unlocked: freezerCount >= 1 && openedCount <= 2,
        progress: freezerCount >= 1 ? `เปิด ${openedCount}/2` : 'ยังไม่มีฟรีซ'
      }
    ];

    const unlockedCount = badges.filter((b) => b.unlocked).length;
    return {
      badges,
      unlockedCount,
      totalCount: badges.length,
      totalSavedThb: Number(totalSaved.toFixed(2))
    };
  }

  const DEFAULT_FX = {
    thbPer100Jpy: 22.5, // ¥100 ≈ ฿22.50
    thbPerUsd: 34.5     // $1 ≈ ฿34.50
  };

  function getCurrencyMeta(code = 'THB') {
    const c = String(code || 'THB').toUpperCase();
    if (c === 'JPY') return { code: 'JPY', symbol: '¥', defaultDecimals: 0 };
    if (c === 'USD') return { code: 'USD', symbol: '$', defaultDecimals: 2 };
    return { code: 'THB', symbol: '฿', defaultDecimals: 2 };
  }

  function convertThbToCurrency(thbAmount, code = 'THB', settings = {}) {
    const val = safeNum(thbAmount, 0);
    const c = String(code || 'THB').toUpperCase();
    if (c === 'JPY') {
      const rawRate = safeNum(settings?.thbPer100Jpy, 0);
      const thbPer100 = rawRate > 0 ? rawRate : DEFAULT_FX.thbPer100Jpy;
      return (val / thbPer100) * 100;
    }
    if (c === 'USD') {
      const rawRate = safeNum(settings?.thbPerUsd, 0);
      const thbPerUsd = rawRate > 0 ? rawRate : DEFAULT_FX.thbPerUsd;
      return val / thbPerUsd;
    }
    return val;
  }

  function convertCurrencyToThb(amount, fromCode = 'THB', settings = {}) {
    const val = safeNum(amount, 0);
    const c = String(fromCode || 'THB').toUpperCase();
    if (c === 'JPY') {
      const rawRate = safeNum(settings?.thbPer100Jpy, 0);
      const thbPer100 = rawRate > 0 ? rawRate : DEFAULT_FX.thbPer100Jpy;
      return Number(((val / 100) * thbPer100).toFixed(2));
    }
    if (c === 'USD') {
      const rawRate = safeNum(settings?.thbPerUsd, 0);
      const thbPerUsd = rawRate > 0 ? rawRate : DEFAULT_FX.thbPerUsd;
      return Number((val * thbPerUsd).toFixed(2));
    }
    return Number(val.toFixed(2));
  }

  function formatMoney(thbAmount, settings = {}, decimals = null) {
    const meta = getCurrencyMeta(settings?.currency || 'THB');
    const converted = convertThbToCurrency(thbAmount, meta.code, settings);
    const d = decimals === null || decimals === undefined
      ? meta.defaultDecimals
      : (meta.code === 'JPY' ? 0 : Math.max(0, Math.min(20, Math.trunc(safeNum(decimals, meta.defaultDecimals)))));
    const roundedZero = Math.abs(Number(converted.toFixed(d))) === 0;
    const sign = !roundedZero && converted < 0 ? '-' : '';
    const absStr = (roundedZero ? 0 : Math.abs(converted)).toLocaleString('en-US', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
    return `${sign}${meta.symbol}${absStr}`;
  }

  function buildStockStatsSummary(items, brewLogs, settings, streakInfo, maxRows = 8) {
    const list = (Array.isArray(items) ? items : []).filter((t) => t && typeof t === 'object');
    const logs = (Array.isArray(brewLogs) ? brewLogs : []).filter((l) => l && typeof l === 'object');
    const s = settings && typeof settings === 'object' ? settings : {};
    const capRows = Math.max(0, Math.trunc(safeNum(maxRows, 8)));
    const m = calcPortfolioMetrics(list, s);
    const streak = streakInfo || calcBrewStreak(logs);
    const runway = calcStockRunwayMonths(m.estCups, s.cupsPerDay || 1);
    const cafeAvg = Math.max(0, safeNum(s.cafeAvgThb, 155));
    const totalSavedThb = logs.reduce((acc, l) => acc + Math.max(0, cafeAvg - Math.max(0, safeNum(l.costThb, m.latteCost))), 0);
    const usedPct = m.totalInitialGrams > 0
      ? Math.round((m.totalBrewedGrams / m.totalInitialGrams) * 100)
      : 0;

    const activeTins = list
      .filter((t) => safeNum(t.grams, 0) > 0 && t.status !== 'empty')
      .map((t) => {
        const g = Math.max(0, safeNum(t.grams, 0));
        const initG = Math.max(g, safeNum(t.initialGrams, g));
        const pctLeft = initG > 0 ? Math.round((g / initG) * 100) : 0;
        const perGram = initG > 0 ? Math.max(0, safeNum(t.paidThb, 0)) / initG : 0;
        return {
          id: t.id,
          name: String(t.name || 'Matcha'),
          tier: t.tier || 'Daily Driver',
          origin: t.origin || 'Japan',
          status: t.status || 'sealed',
          grams: Number(g.toFixed(1)),
          initialGrams: Number(initG.toFixed(1)),
          pctLeft,
          perGram: Number(perGram.toFixed(2)),
          bbf: t.bbf || '',
          tags: normalizeTags(t.tags)
        };
      })
      .sort((a, b) => {
        const aOpen = a.status === 'opened' ? 0 : 1;
        const bOpen = b.status === 'opened' ? 0 : 1;
        if (aOpen !== bOpen) return aOpen - bOpen;
        return b.grams - a.grams;
      });

    const visibleTins = activeTins.slice(0, capRows);
    const overflowTins = activeTins.slice(capRows);
    const overflowGrams = Number(overflowTins.reduce((sum, t) => sum + t.grams, 0).toFixed(1));
    const emptyCount = list.filter((t) => safeNum(t.grams, 0) <= 0 || t.status === 'empty').length;

    return {
      metrics: m,
      streak,
      runway,
      totalCupsBrewed: logs.length,
      usedPct,
      totalSavedThb: Number(totalSavedThb.toFixed(2)),
      activeCount: activeTins.length,
      emptyCount,
      visibleTins,
      overflowCount: overflowTins.length,
      overflowGrams
    };
  }

  function csvCell(val, isText = true) {
    let s = val === null || val === undefined ? '' : String(val);
    if (isText && (/^[\s]*[=+\-@]/.test(s) || /^[\t\r]/.test(s))) s = `'${s}`;
    if (/[",\r\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  function buildInventoryCsv(items, settings = {}) {
    const list = (Array.isArray(items) ? items : []).filter((it) => it && typeof it === 'object');
    const gPerCup = Math.max(0.5, safeNum(settings?.gramsPerCup, 4));
    const milkCost = Math.max(0, safeNum(settings?.milkCostThb, 12.06));
    const headers = [
      'Brand / Model', 'Tier', 'Origin', 'Channel', 'Status',
      'Initial (g)', 'Remaining (g)', 'Brewed (g)', 'Net Paid (THB)',
      'Cost/g (THB)', `Latte Cost ${gPerCup}g (THB)`, 'BBF', 'Overall Score', 'Notes', 'Tags'
    ];
    const rows = [headers.map((h) => csvCell(h, true)).join(',')];
    list.forEach((raw) => {
      const m = normalizeInventoryItem(raw);
      const pg = m.initialGrams > 0 ? m.paidThb / m.initialGrams : 0;
      const latte = pg * gPerCup + milkCost;
      const brewed = Math.max(0, m.initialGrams - m.grams);
      const score = calcTastingOverallScore(m.tasting);
      rows.push([
        csvCell(m.name, true),
        csvCell(m.tier, true),
        csvCell(m.origin, true),
        csvCell(m.channel, true),
        csvCell(m.status, true),
        csvCell(m.initialGrams, false),
        csvCell(m.grams, false),
        csvCell(Number(brewed.toFixed(2)), false),
        csvCell(m.paidThb, false),
        csvCell(Number(pg.toFixed(2)), false),
        csvCell(Number(latte.toFixed(2)), false),
        csvCell(m.bbf || '', true),
        csvCell(score !== null ? score : '', false),
        csvCell(m.note || '', true),
        csvCell((m.tags || []).join(', '), true)
      ].join(','));
    });
    return '\uFEFF' + rows.join('\r\n') + '\r\n';
  }

  function buildBrewLogsCsv(brewLogs) {
    const logs = (Array.isArray(brewLogs) ? brewLogs : []).filter((l) => l && typeof l === 'object');
    const headers = ['Date', 'Matcha Brand', 'Drink', 'Grams Used (g)', 'Cup Cost (THB)', 'Stock Deducted'];
    const rows = [headers.map((h) => csvCell(h, true)).join(',')];
    logs.forEach((l) => {
      rows.push([
        csvCell(l.date || '', true),
        csvCell(l.matchaName || '', true),
        csvCell(l.drinkName || 'Matcha Latte', true),
        csvCell(Math.max(0, safeNum(l.gramsUsed, 0)), false),
        csvCell(Math.max(0, safeNum(l.costThb, 0)), false),
        csvCell(l.noStockDeduct ? 'No' : 'Yes', true)
      ].join(','));
    });
    return '\uFEFF' + rows.join('\r\n') + '\r\n';
  }

  function normalizeSyncCode(raw) {
    return String(raw || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '');
  }

  function isValidSyncCode(raw) {
    const c = normalizeSyncCode(raw);
    return c.length >= 10 && c.length <= 64;
  }

  function generateSyncCode(prefix = 'MATCHA', rng = Math.random) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // unambiguous chars (no O/0/I/1)
    const randFn = typeof rng === 'function' ? rng : Math.random;
    const seg = () => {
      let out = '';
      for (let i = 0; i < 4; i++) {
        const r = safeNum(randFn(), 0);
        const idx = Math.floor(Math.max(0, Math.min(0.999999, r)) * alphabet.length);
        out += alphabet[idx];
      }
      return out;
    };
    const cleanPrefix = normalizeSyncCode(prefix).replace(/-/g, '').slice(0, 6) || 'MATCHA';
    return `${cleanPrefix}-${seg()}-${seg()}-${seg()}`;
  }

  function calcTinConsumptionPacing(item, gramsPerCup = 4, nowMs = Date.now()) {
    const emptyRes = {
      cupsLeft: 0,
      elapsedDays: 0,
      recommendedFinishDays: null,
      cupsPerWeekNeeded: 0,
      isOverdue: false
    };
    if (!item || typeof item !== 'object' || Array.isArray(item)) return emptyRes;
    const gCup = Math.max(0.5, safeNum(gramsPerCup, 4));
    const grams = Math.max(0, safeNum(item.grams, 0));
    if (grams <= 0 || item.status === 'empty') return emptyRes;
    const finiteRound1 = (v) => {
      if (!Number.isFinite(v)) return Number.MAX_SAFE_INTEGER;
      const rounded = Number(v.toFixed(1));
      return Number.isFinite(rounded) ? rounded : Number.MAX_SAFE_INTEGER;
    };
    const cupsLeft = finiteRound1(grams / gCup);
    if (item.status !== 'opened') {
      return {
        cupsLeft,
        elapsedDays: 0,
        recommendedFinishDays: null,
        cupsPerWeekNeeded: 0,
        isOverdue: false
      };
    }
    const now = nowMs instanceof Date
      ? (Number.isNaN(nowMs.getTime()) ? Date.now() : nowMs.getTime())
      : safeNum(nowMs, Date.now());
    const parsedOpened = item.openedAt ? parseLocalDate(item.openedAt) : null;
    const openedMs = parsedOpened ? parsedOpened.getTime() : now;
    const elapsedDays = Number.isNaN(openedMs) ? 0 : Math.max(0, Math.floor((now - openedMs) / 86400000));
    const recommendedFinishDays = Math.max(0, 60 - elapsedDays);
    const isOverdue = recommendedFinishDays === 0 && cupsLeft > 0;
    const cupsPerWeekNeeded = cupsLeft <= 0
      ? 0
      : (recommendedFinishDays > 0
          ? finiteRound1((cupsLeft / recommendedFinishDays) * 7)
          : cupsLeft);
    return {
      cupsLeft,
      elapsedDays,
      recommendedFinishDays,
      cupsPerWeekNeeded,
      isOverdue
    };
  }

  function calcBrewMixStats(brewLogs) {
    const zero = {
      totalCups: 0,
      latteCups: 0,
      pureCups: 0,
      coconutCups: 0,
      avgCostThb: 0,
      avgGramsPerCup: 0,
      topDrink: null
    };
    if (!Array.isArray(brewLogs)) return zero;
    const logs = brewLogs.filter((l) => Boolean(l && typeof l === 'object' && !Array.isArray(l)));
    if (!logs.length) return zero;

    let latteCups = 0;
    let pureCups = 0;
    let coconutCups = 0;
    let totalCost = 0;
    let totalGrams = 0;
    const drinkCounts = new Map();

    for (let i = 0; i < logs.length; i++) {
      const log = logs[i];
      const dtype = String(log.drinkType || inferDrinkType(log.drinkName)).toLowerCase();
      if (dtype === 'coconut') coconutCups++;
      else if (dtype === 'pure' || dtype === 'usucha' || dtype === 'koicha') pureCups++;
      else latteCups++;

      totalCost += Math.max(0, safeNum(log.costThb, 0));
      totalGrams += Math.max(0, safeNum(log.gramsUsed, 0));

      const fallbackDrink = dtype === 'coconut'
        ? 'Coconut Matcha'
        : ((dtype === 'pure' || dtype === 'usucha' || dtype === 'koicha') ? 'Usucha' : 'Matcha Latte');
      const label = String(log.drinkName || '').trim() || fallbackDrink;
      drinkCounts.set(label, (drinkCounts.get(label) || 0) + 1);
    }

    let topDrink = null;
    let topCount = 0;
    drinkCounts.forEach((count, name) => {
      if (count > topCount) {
        topDrink = name;
        topCount = count;
      }
    });

    const totalCups = logs.length;
    return {
      totalCups,
      latteCups,
      pureCups,
      coconutCups,
      avgCostThb: Number((totalCost / totalCups).toFixed(2)),
      avgGramsPerCup: Number((totalGrams / totalCups).toFixed(2)),
      topDrink
    };
  }

  function getRepeatLastBrewPreset(brewLogs, inventory) {
    if (!Array.isArray(brewLogs) || !Array.isArray(inventory)) return null;
    const tinById = new Map();
    for (let i = 0; i < inventory.length; i++) {
      const m = inventory[i];
      if (!m || typeof m !== 'object' || Array.isArray(m)) continue;
      if (m.id === undefined || m.id === null || m.id === '') continue;
      const g = Math.max(0, safeNum(m.grams, 0));
      if (g > 0 && m.status !== 'empty') {
        tinById.set(String(m.id), m);
      }
    }
    if (!tinById.size) return null;

    for (let i = brewLogs.length - 1; i >= 0; i--) {
      const log = brewLogs[i];
      if (!log || typeof log !== 'object' || Array.isArray(log)) continue;
      if (log.noStockDeduct === true || !log.matchaId) continue;
      const item = tinById.get(String(log.matchaId));
      if (!item) continue;
      const itemGrams = Math.max(0, safeNum(item.grams, 0));
      if (itemGrams <= 0 || item.status === 'empty') continue;
      const gramsUsed = Number(Math.min(itemGrams, Math.max(0.5, safeNum(log.gramsUsed, 4))).toFixed(2));
      const drinkName = String(log.drinkName || item.bestDrink || (item.tasting && item.tasting.bestDrink) || 'Matcha Latte').trim() || 'Matcha Latte';
      const drinkType = String(log.drinkType || inferDrinkType(drinkName)).toLowerCase();
      return {
        matchaId: item.id,
        matchaName: String(item.name || log.matchaName || 'Matcha'),
        drinkName,
        drinkType,
        gramsUsed
      };
    }
    return null;
  }

  const engine = {
    safeNum,
    escapeHtml,
    sanitizeUrl,
    formatLocalIsoDate,
    parseLocalDate,
    addMonthsLocalIsoDate,
    inferDrinkType,
    calcBrewCupCost,
    calcStockRunwayMonths,
    calcBrewRatio,
    applyRestockLot,
    calcMatchaPersona,
    pickDailyMatcha,
    calcTinConsumptionPacing,
    calcBrewMixStats,
    getRepeatLastBrewPreset,
    compareTwoMatchas,
    generateMatchaIcs,
    calcMonthlyRecap,
    calcMatchaAchievements,
    buildStockStatsSummary,
    buildInventoryCsv,
    buildBrewLogsCsv,
    normalizeSyncCode,
    isValidSyncCode,
    generateSyncCode,
    DEFAULT_FX,
    getCurrencyMeta,
    convertThbToCurrency,
    convertCurrencyToThb,
    formatMoney,
    MATCHA_BRAND_CATALOG,
    searchMatchaCatalog,
    MATCHA_PRESET_TAGS,
    MATCHA_THEMES,
    normalizeTags,
    filterInventoryByTag,
    calcTagCounts,
    calcPortfolioMetrics,
    calcDealEvaluation,
    deductBrewGrams,
    restoreBrewGrams,
    calcTastingOverallScore,
    normalizeInventoryItem,
    calcDailyCaffeine,
    calcTinFreshness,
    buildLast30DaysHeatmap,
    calcBrewStreak,
    migrateMatchaBackup
  };

  root.EVE_MATCHA_ENGINE = engine;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = engine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
