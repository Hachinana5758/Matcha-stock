(function (root) {
  function safeNum(v, fb = 0) {
    if (v === '' || v === null || v === undefined) return fb;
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
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj ?? Date.now());
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseLocalDate(dateStr) {
    if (!dateStr) return null;
    const s = String(dateStr).trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    }
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function addMonthsLocalIsoDate(months = 6, baseDate = new Date()) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + safeNum(months, 6), baseDate.getDate());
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
    const list = Array.isArray(items) ? items : [];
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
    const avg = Math.max(0, safeNum(portfolioAvgPerGram, 10.10));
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
      totalGrams: grams,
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

  function normalizeInventoryItem(item) {
    const raw = item && typeof item === 'object' ? item : {};
    const grams = Math.max(0, safeNum(raw.grams, 0));
    const initialGrams = Math.max(grams, safeNum(raw.initialGrams, grams));
    const paidThb = Math.max(0, safeNum(raw.paidThb, 0));
    const t = raw.tasting && typeof raw.tasting === 'object' ? raw.tasting : {};
    return {
      ...raw,
      id: raw.id || 'm_' + Date.now(),
      name: String(raw.name || 'Matcha').trim(),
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
      tasting: {
        aroma: safeNum(t.aroma, 0),
        umami: safeNum(t.umami, 0),
        sweetness: safeNum(t.sweetness, 0),
        bitterness: safeNum(t.bitterness, 0),
        aftertaste: safeNum(t.aftertaste, 0),
        bestDrink: t.bestDrink || 'Matcha Latte',
        note: String(t.note || '')
      }
    };
  }

  function migrateMatchaBackup(parsed) {
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.inventory)) {
      throw new Error('Invalid Matcha backup format: missing inventory array');
    }
    return {
      schemaVersion: safeNum(parsed._meta?.schemaVersion, 1),
      inventory: parsed.inventory.map(normalizeInventoryItem),
      recipes: Array.isArray(parsed.recipes) ? parsed.recipes : null,
      settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : null,
      brewLogs: Array.isArray(parsed.brewLogs) ? parsed.brewLogs : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : null,
      favorites: parsed.favorites && typeof parsed.favorites === 'object' ? parsed.favorites : null,
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : null,
      photos: Array.isArray(parsed.photos) ? parsed.photos : null
    };
  }

  function calcDailyCaffeine(todayGrams, capMg = 300, cutoffHour = 15, currentHour = 12) {
    const g = Math.max(0, safeNum(todayGrams, 0));
    const cap = Math.max(50, safeNum(capMg, 300));
    const caffeineMg = Math.round(g * 32);
    const theanineMg = Math.round(g * 20);
    const pct = Math.min(100, Math.round((caffeineMg / cap) * 100));
    let status = 'safe';
    let label = '🟢 ชงได้สบาย';
    if (caffeineMg >= cap) {
      status = 'over';
      label = '🔴 ถึงเพดานคาเฟอีนวันนี้แล้ว';
    } else if (currentHour >= safeNum(cutoffHour, 15)) {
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
    const addGrams = Math.max(0, safeNum(lot.addGrams, 0));
    const addPaid = Math.max(0, safeNum(lot.addPaidThb, 0));
    if (addGrams <= 0) {
      throw new Error('Restock grams must be greater than 0');
    }
    const prevPerGram = base.initialGrams > 0 ? base.paidThb / base.initialGrams : 0;
    const lotPerGram = addPaid / addGrams;
    const history = Array.isArray(base.purchaseHistory) && base.purchaseHistory.length
      ? [...base.purchaseHistory]
      : [{
          date: base.createdAt || formatLocalIsoDate(new Date()),
          grams: base.initialGrams,
          paidThb: base.paidThb,
          perGram: Number(prevPerGram.toFixed(2)),
          channel: base.channel || 'Shopee',
          note: 'ล็อตแรก'
        }];

    history.unshift({
      date: lot.date || formatLocalIsoDate(new Date()),
      grams: Number(addGrams.toFixed(2)),
      paidThb: Number(addPaid.toFixed(2)),
      perGram: Number(lotPerGram.toFixed(2)),
      channel: lot.channel || base.channel || 'Shopee',
      note: String(lot.note || '').trim()
    });

    const nextGrams = Number((base.grams + addGrams).toFixed(2));
    const nextInitialGrams = Number((base.initialGrams + addGrams).toFixed(2));
    const nextPaid = Number((base.paidThb + addPaid).toFixed(2));
    const newPerGram = nextInitialGrams > 0 ? nextPaid / nextInitialGrams : 0;

    const updatedItem = {
      ...base,
      grams: nextGrams,
      initialGrams: nextInitialGrams,
      paidThb: nextPaid,
      channel: lot.channel || base.channel,
      bbf: lot.bbf || base.bbf,
      status: base.status === 'empty' ? 'freezer' : base.status,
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
    if (!item) return { code: 'unknown', label: '—', daysLeft: 0 };
    if (safeNum(item.grams, 0) <= 0 || item.status === 'empty') {
      return { code: 'empty', label: '⚪ หมดแล้ว', daysLeft: 0 };
    }
    if (item.status === 'freezer') {
      const baseDate = item.bbf ? parseLocalDate(item.bbf) : new Date(nowMs);
      const extMs = !baseDate || Number.isNaN(baseDate.getTime()) ? nowMs + 365 * 86400000 : baseDate.getTime() + 365 * 86400000;
      const daysLeft = Math.max(0, Math.ceil((extMs - nowMs) / 86400000));
      return { code: 'freezer', label: `🧊 ช่องฟรีซ (เก็บได้ 1 ปี • เหลือ ~${daysLeft} วัน)`, daysLeft };
    }
    if (item.status === 'opened') {
      const openedMs = item.openedAt ? new Date(item.openedAt).getTime() : nowMs;
      const elapsed = Number.isNaN(openedMs) ? 0 : Math.max(0, Math.floor((nowMs - openedMs) / 86400000));
      const daysLeft = Math.max(0, 60 - elapsed);
      if (elapsed <= 30) return { code: 'fresh', label: `🟢 เปิดแล้ว ${elapsed} วัน (สดมาก • แช่ตู้เย็นได้ 1–2 ด.)`, daysLeft };
      if (elapsed <= 60) return { code: 'drink_soon', label: `🟡 เปิดแล้ว ${elapsed} วัน (เหลือ ${daysLeft} วันครบ 2 ด.)`, daysLeft };
      return { code: 'past_peak', label: `🔴 เปิดเกิน 2 เดือนแล้ว (${elapsed} วัน)`, daysLeft: 0 };
    }
    return { code: 'sealed', label: '❄️ ยังไม่เปิด (ตู้เย็นธรรมดา)', daysLeft: 0 };
  }

  function buildLast30DaysHeatmap(brewLogs, todayDate = new Date()) {
    const logs = Array.isArray(brewLogs) ? brewLogs : [];
    const byDate = {};
    logs.forEach((l) => {
      if (!l || !l.date) return;
      const key = String(l.date).slice(0, 10);
      if (!byDate[key]) byDate[key] = { count: 0, grams: 0 };
      byDate[key].count += 1;
      byDate[key].grams += Math.max(0, safeNum(l.gramsUsed, 0));
    });
    const base = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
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
      if (l && l.date) dateSet.add(String(l.date).slice(0, 10));
    });
    const base = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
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
    let prevMs = null;
    sortedDates.forEach((iso) => {
      const d = parseLocalDate(iso);
      if (!d) return;
      const ms = d.getTime();
      if (prevMs !== null && Math.round((ms - prevMs) / 86400000) === 1) {
        run++;
      } else {
        run = 1;
      }
      if (run > longestStreak) longestStreak = run;
      prevMs = ms;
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
    const list = Array.isArray(items) ? items : [];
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
    const denom = Math.max(1, totalG);
    const yamePct = Math.round((yameG / denom) * 100);
    const ujiPct = Math.round((ujiG / denom) * 100);
    const otherPct = Math.max(0, 100 - yamePct - ujiPct);
    const specialPct = Math.round((specialG / denom) * 100);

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
        const pgA = a.initialGrams > 0 ? a.paidThb / a.initialGrams : 0;
        const pgB = b.initialGrams > 0 ? b.paidThb / b.initialGrams : 0;
        return pgB - pgA;
      })
      .slice(0, 3)
      .map((m) => ({ name: m.name, origin: m.origin || 'Japan', tier: m.tier }));

    return { ...persona, yamePct, ujiPct, otherPct, topLineup };
  }

  function pickDailyMatcha(items, mood = 'auto', rng = Math.random) {
    const active = (Array.isArray(items) ? items : []).filter((m) => m && safeNum(m.grams, 0) > 0 && m.status !== 'empty');
    if (!active.length) return null;

    const nowMs = Date.now();
    const parseBbfMs = (bbf) => {
      const d = parseLocalDate(bbf);
      return d ? d.getTime() : nowMs + 365 * 86400000;
    };
    const perGram = (m) => (safeNum(m.initialGrams, 0) > 0 ? safeNum(m.paidThb, 0) / safeNum(m.initialGrams, 1) : 999);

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
      return { item: picked, mood, reason, suggestedDrink: picked.bestDrink || 'Matcha Latte', suggestedGrams: 4 };
    }

    if (mood === 'nutty') {
      const filtered = active.filter((m) => m.origin === 'Yame' || /ถั่ว|นัตตี้|nutty|yame|latte|ครีม/i.test(`${m.name} ${m.note || ''}`));
      candidates = filtered.length ? filtered : active;
      reason = 'โทนถั่วคั่วครีมมี่ หอมมัน ชงกับนมสดหรือนมโอ๊ตละมุนสุดๆ 🥜';
      suggestedDrink = 'Oat Milk Matcha Latte';
      suggestedGrams = 4;
    } else if (mood === 'umami') {
      const filtered = active.filter((m) => m.origin === 'Uji' || m.tier === 'Tasting / Special' || /อูมามิ|umami|uji|ใส|usucha|พิธี/i.test(`${m.name} ${m.note || ''}`));
      candidates = filtered.length ? filtered : active;
      reason = 'สายอูมามิละมุนลึก หอมสดใส เหมาะชง Usucha 80°C ดึงรสแท้ 🌿';
      suggestedDrink = 'Usucha (ชงใส)';
      suggestedGrams = 2;
    } else if (mood === 'budget') {
      candidates.sort((a, b) => perGram(a) - perGram(b));
      const picked = candidates[0];
      reason = `คุ้มค่าที่สุดในคลัง (฿${perGram(picked).toFixed(2)}/g) ชงดื่มทุกวันสบายกระเป๋า 💸`;
      return { item: picked, mood, reason, suggestedDrink: picked.bestDrink || 'Matcha Latte', suggestedGrams: 4 };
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
    if (picked.bestDrink) {
      suggestedDrink = picked.bestDrink;
      suggestedGrams = inferDrinkType(picked.bestDrink) === 'pure' ? 2 : 4;
    }
    return { item: picked, mood, reason, suggestedDrink, suggestedGrams };
  }

  function compareTwoMatchas(itemA, itemB, settings) {
    if (!itemA || !itemB) return null;
    const s = settings || {};
    const grams = Math.max(0.5, safeNum(s.gramsPerCup, 4));
    const milkCost = (safeNum(s.milkBottleThb, 96.5) / Math.max(1, safeNum(s.milkBottleMl, 1000))) * safeNum(s.milkMlPerCup, 125);

    const summarize = (m) => {
      const pg = safeNum(m.initialGrams, 0) > 0 ? safeNum(m.paidThb, 0) / safeNum(m.initialGrams, 1) : 0;
      const latteCost = pg * grams + milkCost;
      const score = calcTastingOverallScore(m.tasting);
      const t = m.tasting || {};
      const smoothness = t.bitterness > 0 ? Number((6 - safeNum(t.bitterness, 0)).toFixed(1)) : 0;
      const valueIndex = score && pg > 0 ? Number(((score / pg) * 10).toFixed(2)) : null;
      return {
        id: m.id,
        name: m.name,
        origin: m.origin || '—',
        tier: m.tier || '—',
        bestDrink: m.bestDrink || 'Matcha Latte',
        perGram: Number(pg.toFixed(2)),
        latteCost: Number(latteCost.toFixed(2)),
        score,
        valueIndex,
        axes: {
          aroma: safeNum(t.aroma, 0),
          umami: safeNum(t.umami, 0),
          sweetness: safeNum(t.sweetness, 0),
          smoothness,
          aftertaste: safeNum(t.aftertaste, 0)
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
    const list = (Array.isArray(items) ? items : []).filter((m) => m && safeNum(m.grams, 0) > 0 && m.status !== 'empty');
    const pad2 = (n) => String(n).padStart(2, '0');
    const toIcsDate = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
    const toIcsUtcStamp = (d) => `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
    const escIcs = (str) => String(str || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

    const dtStamp = toIcsUtcStamp(nowDate);
    const events = [];

    list.forEach((m) => {
      if (m.status === 'opened') {
        const openedBase = m.openedAt ? new Date(m.openedAt) : nowDate;
        const base = Number.isNaN(openedBase.getTime()) ? nowDate : openedBase;
        const day30 = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 30);
        const day60 = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 60);
        events.push({
          uid: `matcha-open30-${m.id}-${toIcsDate(day30)}@evematchastock`,
          date: day30,
          summary: `🍵 ครบ 30 วันหลังเปิด: ${m.name}`,
          desc: `เปิดชิมครบ 1 เดือนแล้ว (เหลือ ${safeNum(m.grams, 0)}g) แนะนำรีบชงภายใน 30 วันถัดไปเพื่อให้กลิ่นหอมยังพีคอยู่`
        });
        events.push({
          uid: `matcha-open60-${m.id}-${toIcsDate(day60)}@evematchastock`,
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
            uid: `matcha-bbf-${m.id}-${toIcsDate(target)}@evematchastock`,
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
    const logs = Array.isArray(brewLogs) ? brewLogs : [];
    const cafeAvg = safeNum(settings?.cafeAvgThb, 155);
    const curPrefix = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(nowDate.getFullYear(), nowDate.getMonth() - 1, 1);
    const prevPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const monthLogs = logs.filter((l) => l && String(l.date || '').startsWith(curPrefix));
    const prevLogs = logs.filter((l) => l && String(l.date || '').startsWith(prevPrefix));

    let totalGrams = 0;
    let totalHomeCost = 0;
    let totalSaved = 0;
    const brandCounts = {};

    monthLogs.forEach((l) => {
      totalGrams += Math.max(0, safeNum(l.gramsUsed, 0));
      const cost = Math.max(0, safeNum(l.costThb, 0));
      totalHomeCost += cost;
      totalSaved += Math.max(0, cafeAvg - cost);
      const name = String(l.matchaName || 'Matcha').trim();
      brandCounts[name] = (brandCounts[name] || 0) + 1;
    });

    let topBrand = null;
    let topBrandCups = 0;
    Object.entries(brandCounts).forEach(([name, count]) => {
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
    const inv = Array.isArray(inventory) ? inventory : [];
    const logs = Array.isArray(brewLogs) ? brewLogs : [];
    const cafeAvg = safeNum(settings?.cafeAvgThb, 155);
    const streak = streakInfo || calcBrewStreak(logs);

    const totalSaved = logs.reduce((s, l) => s + Math.max(0, cafeAvg - safeNum(l?.costThb, 0)), 0);
    const ratedCount = inv.filter((m) => calcTastingOverallScore(m?.tasting) !== null).length;
    const hasUji = inv.some((m) => m?.origin === 'Uji');
    const hasYame = inv.some((m) => m?.origin === 'Yame');
    const originsCount = (hasUji ? 1 : 0) + (hasYame ? 1 : 0);
    const openedCount = inv.filter((m) => m?.status === 'opened' && safeNum(m?.grams, 0) > 0).length;
    const freezerCount = inv.filter((m) => m?.status === 'freezer' && safeNum(m?.grams, 0) > 0).length;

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
      const thbPer100 = Math.max(0.1, safeNum(settings?.thbPer100Jpy, DEFAULT_FX.thbPer100Jpy));
      return (val / thbPer100) * 100;
    }
    if (c === 'USD') {
      const thbPerUsd = Math.max(0.1, safeNum(settings?.thbPerUsd, DEFAULT_FX.thbPerUsd));
      return val / thbPerUsd;
    }
    return val;
  }

  function convertCurrencyToThb(amount, fromCode = 'THB', settings = {}) {
    const val = safeNum(amount, 0);
    const c = String(fromCode || 'THB').toUpperCase();
    if (c === 'JPY') {
      const thbPer100 = Math.max(0.1, safeNum(settings?.thbPer100Jpy, DEFAULT_FX.thbPer100Jpy));
      return Number(((val / 100) * thbPer100).toFixed(2));
    }
    if (c === 'USD') {
      const thbPerUsd = Math.max(0.1, safeNum(settings?.thbPerUsd, DEFAULT_FX.thbPerUsd));
      return Number((val * thbPerUsd).toFixed(2));
    }
    return Number(val.toFixed(2));
  }

  function formatMoney(thbAmount, settings = {}, decimals = null) {
    const meta = getCurrencyMeta(settings?.currency || 'THB');
    const converted = convertThbToCurrency(thbAmount, meta.code, settings);
    const d = decimals === null
      ? meta.defaultDecimals
      : (meta.code === 'JPY' ? 0 : decimals);
    const sign = converted < 0 ? '-' : '';
    const absStr = Math.abs(converted).toLocaleString('en-US', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
    return `${sign}${meta.symbol}${absStr}`;
  }

  function buildStockStatsSummary(items, brewLogs, settings, streakInfo, maxRows = 8) {
    const list = Array.isArray(items) ? items : [];
    const logs = Array.isArray(brewLogs) ? brewLogs : [];
    const s = settings || {};
    const m = calcPortfolioMetrics(list, s);
    const streak = streakInfo || calcBrewStreak(logs);
    const runway = calcStockRunwayMonths(m.estCups, s.cupsPerDay || 1);
    const cafeAvg = safeNum(s.cafeAvgThb, 155);
    const totalSavedThb = logs.reduce((acc, l) => acc + Math.max(0, cafeAvg - safeNum(l?.costThb, m.latteCost)), 0);
    const usedPct = m.totalInitialGrams > 0
      ? Math.round((m.totalBrewedGrams / m.totalInitialGrams) * 100)
      : 0;

    const activeTins = list
      .filter((t) => t && safeNum(t.grams, 0) > 0 && t.status !== 'empty')
      .map((t) => {
        const g = Math.max(0, safeNum(t.grams, 0));
        const initG = Math.max(g, safeNum(t.initialGrams, g));
        const pctLeft = initG > 0 ? Math.round((g / initG) * 100) : 0;
        const perGram = initG > 0 ? safeNum(t.paidThb, 0) / initG : 0;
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
          bbf: t.bbf || ''
        };
      })
      .sort((a, b) => {
        const aOpen = a.status === 'opened' ? 0 : 1;
        const bOpen = b.status === 'opened' ? 0 : 1;
        if (aOpen !== bOpen) return aOpen - bOpen;
        return b.grams - a.grams;
      });

    const visibleTins = activeTins.slice(0, maxRows);
    const overflowTins = activeTins.slice(maxRows);
    const overflowGrams = Number(overflowTins.reduce((sum, t) => sum + t.grams, 0).toFixed(1));
    const emptyCount = list.filter((t) => !t || safeNum(t.grams, 0) <= 0 || t.status === 'empty').length;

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
    if (isText && /^[=+\-@]/.test(s)) s = `'${s}`;
    if (/[",\r\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  function buildInventoryCsv(items, settings = {}) {
    const list = Array.isArray(items) ? items : [];
    const gPerCup = Math.max(0.5, safeNum(settings?.gramsPerCup, 4));
    const milkCost = safeNum(settings?.milkCostThb, 12.06);
    const headers = [
      'Brand / Model', 'Tier', 'Origin', 'Channel', 'Status',
      'Initial (g)', 'Remaining (g)', 'Brewed (g)', 'Net Paid (THB)',
      'Cost/g (THB)', `Latte Cost ${gPerCup}g (THB)`, 'BBF', 'Overall Score', 'Notes'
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
        csvCell(m.note || '', true)
      ].join(','));
    });
    return '\uFEFF' + rows.join('\r\n') + '\r\n';
  }

  function buildBrewLogsCsv(brewLogs) {
    const logs = Array.isArray(brewLogs) ? brewLogs : [];
    const headers = ['Date', 'Matcha Brand', 'Drink', 'Grams Used (g)', 'Cup Cost (THB)', 'Stock Deducted'];
    const rows = [headers.map((h) => csvCell(h, true)).join(',')];
    logs.forEach((l) => {
      if (!l) return;
      rows.push([
        csvCell(l.date || '', true),
        csvCell(l.matchaName || '', true),
        csvCell(l.drinkName || 'Matcha Latte', true),
        csvCell(safeNum(l.gramsUsed, 0), false),
        csvCell(safeNum(l.costThb, 0), false),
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
    const seg = () => {
      let out = '';
      for (let i = 0; i < 4; i++) {
        const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * alphabet.length);
        out += alphabet[idx];
      }
      return out;
    };
    const cleanPrefix = normalizeSyncCode(prefix).replace(/-/g, '').slice(0, 6) || 'MATCHA';
    return `${cleanPrefix}-${seg()}-${seg()}-${seg()}`;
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
