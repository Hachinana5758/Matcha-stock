/* EVE Matcha Master — Unit & Contract Test Suite (JSC + Node compatible) */
(function () {
  const isNode = typeof require === 'function' && typeof module !== 'undefined' && Boolean(module.exports);

  if (typeof console === 'undefined') {
    globalThis.console = {
      log: (...args) => print(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')),
      error: (...args) => print('[ERR]', args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')),
      warn: (...args) => print('[WARN]', args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '))
    };
  }

  let assert;
  let readTextFile;
  let fileExists;
  let E;
  let I18N;
  let S;

  if (isNode) {
    assert = require('node:assert/strict');
    const fs = require('node:fs');
    const path = require('node:path');
    const vm = require('node:vm');
    readTextFile = (rel) => fs.readFileSync(path.join(__dirname, rel), 'utf8');
    fileExists = (rel) => fs.existsSync(path.join(__dirname, rel));
    I18N = require(path.join(__dirname, 'src', 'i18n.js'));
    S = require(path.join(__dirname, 'src', 'storage.js'));
    if (fileExists('src/engine.js')) {
      E = require(path.join(__dirname, 'src', 'engine.js'));
    } else {
      const html = readTextFile('index.html');
      const match = html.match(/<script id="eve-matcha-engine">([\s\S]*?)<\/script>/);
      assert.ok(match && match[1], 'Missing src/engine.js or <script id="eve-matcha-engine">');
      const sandbox = { window: {}, globalThis: {} };
      sandbox.window = sandbox;
      sandbox.globalThis = sandbox;
      vm.runInNewContext(match[1], sandbox);
      E = sandbox.EVE_MATCHA_ENGINE;
    }
  } else {
    // JavaScriptCore (/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc)
    readTextFile = (rel) => readFile(rel);
    fileExists = (rel) => {
      try { readFile(rel); return true; } catch (e) { return false; }
    };

    const deepEqualImpl = (a, b) => {
      if (Object.is(a, b)) return true;
      if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      if (Array.isArray(a)) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
          if (!deepEqualImpl(a[i], b[i])) return false;
        }
        return true;
      }
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      for (let i = 0; i < keysA.length; i++) {
        const k = keysA[i];
        if (!Object.prototype.hasOwnProperty.call(b, k) || !deepEqualImpl(a[k], b[k])) return false;
      }
      return true;
    };

    assert = {
      ok(cond, msg) {
        if (!cond) throw new Error(msg || 'Assertion failed: expected truthy value');
      },
      equal(actual, expected, msg) {
        if (!Object.is(actual, expected)) {
          throw new Error(msg || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
        }
      },
      deepEqual(actual, expected, msg) {
        if (!deepEqualImpl(actual, expected)) {
          throw new Error(msg || `DeepEqual failed.\nExpected: ${JSON.stringify(expected)}\nActual:   ${JSON.stringify(actual)}`);
        }
      },
      throws(fn, pattern, msg) {
        let threw = false;
        let caught = null;
        try {
          fn();
        } catch (err) {
          threw = true;
          caught = err;
        }
        if (!threw) throw new Error(msg || 'Expected function to throw');
        if (pattern instanceof RegExp && !pattern.test(String(caught && caught.message ? caught.message : caught))) {
          throw new Error(msg || `Thrown error "${caught && caught.message}" did not match ${pattern}`);
        }
      }
    };

    load('src/engine.js');
    load('src/i18n.js');
    load('src/storage.js');
    E = globalThis.EVE_MATCHA_ENGINE;
    I18N = globalThis.EVE_MATCHA_I18N;
    S = globalThis.EVE_MATCHA_STORAGE;
  }

  assert.ok(E, 'EVE_MATCHA_ENGINE failed to load');
  assert.ok(I18N, 'EVE_MATCHA_I18N failed to load');
  assert.ok(S, 'EVE_MATCHA_STORAGE failed to load');

  const ITEMS = [
    { name: 'Peace Matcha Plus', tier: 'Daily Driver', grams: 100, initialGrams: 100, paidThb: 565.59, status: 'sealed' },
    { name: 'Renana Yame', tier: 'Daily Driver', grams: 80, initialGrams: 80, paidThb: 557.00, status: 'sealed' },
    { name: 'Peace Matcha Prime', tier: 'Daily Driver', grams: 80, initialGrams: 80, paidThb: 662.50, status: 'sealed' },
    { name: 'KCI Kiwami', tier: 'Daily Driver', grams: 160, initialGrams: 160, paidThb: 1342.41, status: 'sealed' },
    { name: 'Morihan Matsunosono', tier: 'Mid-Premium', grams: 40, initialGrams: 40, paidThb: 371.00, status: 'sealed' },
    { name: 'Morikawa Maromi', tier: 'Mid-Premium', grams: 30, initialGrams: 30, paidThb: 367.47, status: 'sealed' },
    { name: 'GOOD CHA YUA', tier: 'Mid-Premium', grams: 30, initialGrams: 30, paidThb: 381.27, status: 'sealed' },
    { name: 'Vismores MIYABI', tier: 'Mid-Premium', grams: 30, initialGrams: 30, paidThb: 384.00, status: 'sealed' },
    { name: 'Fukuo Y8 Shinju Yame', tier: 'Mid-Premium', grams: 60, initialGrams: 60, paidThb: 835.73, status: 'sealed' },
    { name: 'Kanbayashi Ayano', tier: 'Tasting / Special', grams: 40, initialGrams: 40, paidThb: 578.00, status: 'sealed' },
    { name: 'Midocha MOMO', tier: 'Tasting / Special', grams: 30, initialGrams: 30, paidThb: 513.00, status: 'sealed' },
    { name: 'Peace First Flush Purist', tier: 'Tasting / Special', grams: 30, initialGrams: 30, paidThb: 610.00, status: 'sealed' }
  ];
  const CFG = { gramsPerCup: 4, milkCostThb: 12.06, coconutCostThb: 15.50, cafeMinThb: 130, cafeMaxThb: 180 };

  let passed = 0;
  let failed = 0;
  const asyncQueue = [];

  function test(name, fn) {
    try {
      fn();
      console.log('  ✅ PASS:', name);
      passed++;
    } catch (err) {
      failed++;
      console.log('  ❌ FAIL:', name, '->', err && err.stack ? err.stack : err);
    }
  }

  function testAsync(name, fn) {
    asyncQueue.push({ name, fn });
  }

  console.log('\n🍵 Running EVE Matcha Master Unit Tests (matcha.test.js)\n');

  // ==================== 38 EXISTING v19 TESTS (EXACT ASSERTIONS) ====================

  test('Portfolio Totals: 12 brands = 710g, ฿7,167.97, 177.5 cups, ฿10.10/g', () => {
    const m = E.calcPortfolioMetrics(ITEMS, CFG);
    assert.equal(m.brandCount, 12);
    assert.equal(m.totalGrams, 710);
    assert.equal(m.totalPaid, 7167.97);
    assert.equal(m.estCups, 177.5);
    assert.equal(Number(m.avgPerGram.toFixed(2)), 10.10);
    assert.equal(m.usuchaCost, 40.38);
    assert.equal(m.latteCost, 52.44);
    assert.equal(m.coconutCost, 55.88);
  });

  test('3-Tier Distribution: Daily 420g, Mid 190g, Special 100g', () => {
    const m = E.calcPortfolioMetrics(ITEMS, CFG);
    assert.equal(m.tiers['Daily Driver'].grams, 420);
    assert.equal(m.tiers['Mid-Premium'].grams, 190);
    assert.equal(m.tiers['Tasting / Special'].grams, 100);
  });

  test('Deal Checker: ฿550 - ฿100 - ฿30 = ฿420 for 40g + 10g free → ฿8.40/g (คุ้มมาก)', () => {
    const res = E.calcDealEvaluation({ listPrice: 550, discountThb: 100, cashbackThb: 30, shippingThb: 0, grams: 40, freeGrams: 10 }, 10.10, CFG);
    assert.equal(res.netPrice, 420);
    assert.equal(res.totalGrams, 50);
    assert.equal(res.perGram, 8.40);
    assert.equal(res.verdict, 'คุ้มมาก! น่ากด');
  });

  test('Brew Deduction: never goes below 0g and handles NaN cleanly', () => {
    assert.equal(E.deductBrewGrams(10, 4), 6);
    assert.equal(E.deductBrewGrams(2, 4), 0);
    assert.equal(E.deductBrewGrams(NaN, 4), 0);
  });

  test('Brew Undo / Restore Grams: restores accurately without exceeding initialGrams', () => {
    assert.equal(E.restoreBrewGrams(36, 40, 4), 40);
    assert.equal(E.restoreBrewGrams(38, 40, 4), 40);
    assert.equal(E.restoreBrewGrams(0, 30, 3.5), 3.5);
    assert.equal(E.restoreBrewGrams(NaN, 40, 4), 4);
  });

  test('Brew Cup Cost by Drink Type: Usucha (no milk), Latte (+milk), Coconut (+coconut)', () => {
    assert.equal(E.calcBrewCupCost(10, 2, 'pure', CFG), 20);
    assert.equal(E.calcBrewCupCost(10, 4, 'latte', CFG), 52.06);
    assert.equal(E.calcBrewCupCost(10, 4, 'coconut', CFG), 55.50);
    assert.equal(E.inferDrinkType('Usucha (ชงใส)', 'pure'), 'pure');
    assert.equal(E.inferDrinkType('Coconut Matcha', 'refresh'), 'coconut');
    assert.equal(E.inferDrinkType('Iced Matcha Latte', 'latte'), 'latte');
  });

  test('JSON Backup Migration: restores valid backup and rejects invalid JSON', () => {
    const ok = E.migrateMatchaBackup({ inventory: ITEMS, _meta: { schemaVersion: 2 } });
    assert.equal(ok.schemaVersion, 2);
    assert.equal(ok.inventory.length, 12);
    assert.throws(() => E.migrateMatchaBackup({ bad: true }), /Invalid Matcha backup/);
  });

  test('Daily Caffeine & L-Theanine: 4g matcha = 128mg caffeine, 80mg L-Theanine (safe before 15:00)', () => {
    const c = E.calcDailyCaffeine(4, 300, 15, 11);
    assert.equal(c.caffeineMg, 128);
    assert.equal(c.theanineMg, 80);
    assert.equal(c.status, 'safe');
    const late = E.calcDailyCaffeine(4, 300, 15, 17);
    assert.equal(late.status, 'late');
    const over = E.calcDailyCaffeine(10, 300, 15, 11);
    assert.equal(over.status, 'over');
  });

  test('Brand Sub-Model Catalog: 9 Japanese & artisan matcha houses with 52 verified models loaded', () => {
    const cat = E.MATCHA_BRAND_CATALOG;
    assert.equal(Object.keys(cat).length, 9);
    const all = E.searchMatchaCatalog({});
    assert.equal(all.length, 52);
    assert.ok(cat['Marukyu Koyamaen'].models.some(m => m.name === 'Wako'));
    assert.ok(cat['Yamamasa Koyamaen'].models.some(m => m.name === 'Samidori'));
    assert.ok(cat['Ippodo Tea'].models.some(m => m.name === 'Sayaka'));
    assert.ok(cat['Hoshino Seichaen'].models.some(m => m.name === 'Hoshi no Tsuyu'));
    assert.ok(cat['Horii Shichimeien'].models.some(m => m.name === 'Narino'));
    assert.ok(cat['Nakamura Tokichi'].models.some(m => m.name === 'Fuji no Shiro'));
    const nutty = E.searchMatchaCatalog({ flavor: 'nutty' });
    assert.ok(nutty.length >= 6);
  });

  test('BBF & Freshness Rules: Freezer extends 1 year; Opened in fridge = fresh <=30d, drink_soon 31-60d, past_peak >60d', () => {
    const now = new Date('2026-12-10T12:00:00Z').getTime();
    const frozen = E.calcTinFreshness({ status: 'freezer', grams: 40, bbf: '2027-01-10' }, now);
    assert.equal(frozen.code, 'freezer');
    assert.ok(frozen.daysLeft >= 390);
    const fresh = E.calcTinFreshness({ status: 'opened', grams: 30, openedAt: '2026-11-25T12:00:00Z' }, now);
    assert.equal(fresh.code, 'fresh');
    const soon = E.calcTinFreshness({ status: 'opened', grams: 20, openedAt: '2026-10-25T12:00:00Z' }, now);
    assert.equal(soon.code, 'drink_soon');
    const past = E.calcTinFreshness({ status: 'opened', grams: 10, openedAt: '2026-10-01T12:00:00Z' }, now);
    assert.equal(past.code, 'past_peak');
  });

  test('Inventory Stock-In & Brewed-Out Stats: 100g in, 12g brewed → 88g remaining', () => {
    const m = E.calcPortfolioMetrics([{ name: 'Test', tier: 'Daily Driver', initialGrams: 100, grams: 88, paidThb: 500, status: 'opened' }], CFG);
    assert.equal(m.totalInitialGrams, 100);
    assert.equal(m.totalBrewedGrams, 12);
    assert.equal(m.totalGrams, 88);
  });

  test('Local ISO Date & Dynamic BBF (+6 months): never shifts to UTC previous day', () => {
    const earlyMorningLocal = new Date(2026, 11, 13, 1, 30, 0);
    assert.equal(E.formatLocalIsoDate(earlyMorningLocal), '2026-12-13');
    assert.equal(E.addMonthsLocalIsoDate(6, earlyMorningLocal), '2027-06-13');
  });

  test('Tasting Overall Score: unrated returns null; lower bitterness yields higher smoothness score', () => {
    assert.equal(E.calcTastingOverallScore({ aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0 }), null);
    const smooth = E.calcTastingOverallScore({ aroma: 4, umami: 4, sweetness: 4, bitterness: 1, aftertaste: 4 });
    const bitter = E.calcTastingOverallScore({ aroma: 4, umami: 4, sweetness: 4, bitterness: 5, aftertaste: 4 });
    assert.equal(smooth, 4);
    assert.equal(bitter, 3.2);
    assert.ok(smooth > bitter);
  });

  test('XSS Safety: escapeHtml escapes tags/quotes & sanitizeUrl blocks javascript: URLs', () => {
    assert.equal(E.escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    assert.equal(E.sanitizeUrl('javascript:alert(1)'), '');
    assert.equal(E.sanitizeUrl('https://shopee.co.th/matcha'), 'https://shopee.co.th/matcha');
  });

  test('safeNum handles empty string and null/undefined without returning 0 instead of fallback', () => {
    assert.equal(E.safeNum('', 4), 4);
    assert.equal(E.safeNum(null, 4), 4);
    assert.equal(E.safeNum(undefined, 4), 4);
    assert.equal(E.safeNum(0, 4), 0);
  });

  test('30-Day Heatmap & Brew Streak: tracks consecutive days accurately', () => {
    const today = new Date(2026, 11, 13, 10, 0, 0);
    const logs = [
      { date: '2026-12-11', gramsUsed: 4 },
      { date: '2026-12-12', gramsUsed: 4 },
      { date: '2026-12-13', gramsUsed: 4 },
      { date: '2026-12-13', gramsUsed: 2 }
    ];
    const hm = E.buildLast30DaysHeatmap(logs, today);
    assert.equal(hm.length, 30);
    assert.equal(hm[29].date, '2026-12-13');
    assert.equal(hm[29].count, 2);
    assert.equal(hm[29].level, 2);
    const streak = E.calcBrewStreak(logs, today);
    assert.equal(streak.currentStreak, 3);
    assert.equal(streak.longestStreak, 3);
    assert.equal(streak.brewedToday, true);
  });

  test('Empty Inventory (New Friend Start): returns zero metrics with zero NaN', () => {
    const m = E.calcPortfolioMetrics([], CFG);
    assert.equal(m.brandCount, 0);
    assert.equal(m.totalGrams, 0);
    assert.equal(m.totalPaid, 0);
    assert.equal(m.avgPerGram, 0);
    assert.equal(m.estCups, 0);
    assert.equal(Number.isNaN(m.latteCost), false);
  });

  test('Stock Runway by Cups/Day: 177.5 cups = 5.9 mo (1/day), 3.9 mo (1.5/day), 3.0 mo (2/day)', () => {
    assert.equal(E.calcStockRunwayMonths(177.5, 1).months, 5.9);
    assert.equal(E.calcStockRunwayMonths(177.5, 1.5).months, 3.9);
    assert.equal(E.calcStockRunwayMonths(177.5, 2).months, 3.0);
    assert.equal(E.calcStockRunwayMonths(177.5, 0).months, 23.7);
  });

  test('Brew Ratio Calculator: S/M/L + Strength + Oat/Coconut/Usucha scales grams and liquid cleanly', () => {
    const mLatte = E.calcBrewRatio({ size: 'M', strength: 'standard', base: 'milk' });
    assert.equal(mLatte.grams, 4);
    assert.equal(mLatte.baseMl, 135);
    const lRichOat = E.calcBrewRatio({ size: 'L', strength: 'rich', base: 'oat' });
    assert.ok(lRichOat.grams > mLatte.grams);
    assert.ok(lRichOat.baseMl > mLatte.baseMl);
    const sUsucha = E.calcBrewRatio({ size: 'S', strength: 'standard', base: 'usucha' });
    assert.equal(sUsucha.baseMl, 0);
    assert.equal(sUsucha.drinkType, 'pure');
  });

  test('Restock Lot: updates grams, weighted avg cost & records purchaseHistory', () => {
    const tin = { name: 'Aoarashi', tier: 'Daily Driver', grams: 10, initialGrams: 40, paidThb: 400, status: 'opened', channel: 'Shopee' };
    const res = E.applyRestockLot(tin, { addGrams: 40, addPaidThb: 320, channel: 'Shopee', date: '2026-12-13' });
    assert.equal(res.updatedItem.grams, 50);
    assert.equal(res.updatedItem.initialGrams, 80);
    assert.equal(res.updatedItem.paidThb, 720);
    assert.equal(res.prevPerGram, 10);
    assert.equal(res.lotPerGram, 8);
    assert.equal(res.newPerGram, 9);
    assert.equal(res.diffPerGram, -2);
    assert.equal(res.updatedItem.purchaseHistory.length, 2);
  });

  test('Matcha Persona Engine: classifies portfolio DNA & returns Top 3 lineup cleanly', () => {
    const p = E.calcMatchaPersona(ITEMS, CFG);
    assert.ok(p.titleEn && p.titleTh);
    assert.equal(p.topLineup.length, 3);
    assert.ok(p.yamePct + p.ujiPct + p.otherPct === 100);
    const emptyP = E.calcMatchaPersona([], CFG);
    assert.equal(emptyP.titleEn, 'THE MATCHA EXPLORER');
  });

  test('Daily Matcha Mood Picker: handles BBF, nutty, umami, budget & empty cleanly', () => {
    const inv = [
      { id: 'a', name: 'Yame Nutty', origin: 'Yame', tier: 'Daily Driver', grams: 40, initialGrams: 40, paidThb: 240, bbf: '2027-08-01', status: 'freezer' },
      { id: 'b', name: 'Uji Ceremonial', origin: 'Uji', tier: 'Tasting / Special', grams: 20, initialGrams: 30, paidThb: 900, bbf: '2026-12-20', status: 'opened', openedAt: '2026-12-01T00:00:00Z' }
    ];
    assert.equal(E.pickDailyMatcha(inv, 'bbf').item.id, 'b');
    assert.equal(E.pickDailyMatcha(inv, 'budget').item.id, 'a');
    assert.equal(E.pickDailyMatcha(inv, 'nutty', () => 0).item.id, 'a');
    assert.equal(E.pickDailyMatcha(inv, 'umami', () => 0).item.id, 'b');
    assert.equal(E.pickDailyMatcha([], 'auto'), null);
  });

  test('Matcha Head-to-Head Compare: computes price winner, value index & taste winner', () => {
    const a = { id: 'a', name: 'Tin A', origin: 'Yame', tier: 'Daily Driver', initialGrams: 100, paidThb: 600, tasting: { aroma: 4, umami: 4, sweetness: 4, bitterness: 2, aftertaste: 4 } };
    const b = { id: 'b', name: 'Tin B', origin: 'Uji', tier: 'Tasting / Special', initialGrams: 30, paidThb: 900, tasting: { aroma: 5, umami: 5, sweetness: 5, bitterness: 1, aftertaste: 5 } };
    const cmp = E.compareTwoMatchas(a, b, CFG);
    assert.equal(cmp.cheaperWinner, 'A');
    assert.equal(cmp.tasteWinner, 'B');
    assert.equal(cmp.a.perGram, 6);
    assert.equal(cmp.b.perGram, 30);
    assert.ok(cmp.a.valueIndex > cmp.b.valueIndex);
  });

  test('Apple Calendar (.ics) Generator: creates valid VCALENDAR events for opened & BBF tins', () => {
    const inv = [
      { id: 'm1', name: 'Opened Uji', grams: 25, status: 'opened', openedAt: '2026-12-01T00:00:00Z' },
      { id: 'm2', name: 'Freezer Yame', grams: 80, status: 'freezer', bbf: '2027-06-01' }
    ];
    const { icsText, eventCount } = E.generateMatchaIcs(inv, new Date(2026, 11, 14));
    assert.equal(eventCount, 3);
    assert.ok(icsText.startsWith('BEGIN:VCALENDAR'));
    assert.ok(icsText.includes('END:VCALENDAR'));
    assert.ok(icsText.includes('VALARM'));
    assert.ok(icsText.includes('Opened Uji'));
  });

  test('Monthly Matcha Recap & Achievements: summarizes current month & unlocks stamps accurately', () => {
    const now = new Date(2026, 11, 14);
    const logs = [
      { date: '2026-12-12', matchaName: 'Peace Matcha', gramsUsed: 4, costThb: 40 },
      { date: '2026-12-13', matchaName: 'Peace Matcha', gramsUsed: 4, costThb: 40 },
      { date: '2026-12-14', matchaName: 'Fukuo Y8', gramsUsed: 4, costThb: 50 },
      { date: '2026-11-20', matchaName: 'Old Month', gramsUsed: 4, costThb: 40 }
    ];
    const recap = E.calcMonthlyRecap(logs, ITEMS, CFG, now);
    assert.equal(recap.monthKey, '2026-12');
    assert.equal(recap.cups, 3);
    assert.equal(recap.prevCups, 1);
    assert.equal(recap.cupDelta, 2);
    assert.equal(recap.topBrand, 'Peace Matcha');
    assert.equal(recap.topBrandCups, 2);
    assert.equal(recap.savedThb, 335);

    const ach = E.calcMatchaAchievements(ITEMS, logs, CFG);
    assert.equal(ach.totalCount, 8);
    assert.ok(ach.badges.find((b) => b.id === 'first_whisk').unlocked);
    assert.ok(ach.badges.find((b) => b.id === 'collector_5').unlocked);
  });

  test('Bilingual i18n (TH / EN): translates static labels, dynamic units & restores Thai cleanly', () => {
    assert.equal(I18N.translateText('ภาพรวมพอร์ต', 'en'), 'Portfolio Overview');
    assert.equal(I18N.translateText('ภาพรวมพอร์ต', 'th'), 'ภาพรวมพอร์ต');
    assert.equal(I18N.translateText('จาก 12 แบรนด์', 'en'), 'from 12 brands');
    assert.equal(I18N.translateText('177.5 แก้ว', 'en'), '177.5 cups');
    assert.equal(I18N.translateText('เดือน ธ.ค. 2569', 'en'), 'Dec 2026');
    assert.equal(I18N.translateText('เปิด 1/2', 'en'), 'Open 1/2');
  });

  test('Multi-Currency Engine: converts THB <-> JPY/USD & formats symbols cleanly', () => {
    const fx = { currency: 'THB', thbPer100Jpy: 22.5, thbPerUsd: 34.5 };
    assert.equal(E.formatMoney(52.44, fx, 2), '฿52.44');
    assert.equal(E.convertCurrencyToThb(2000, 'JPY', fx), 450);
    assert.equal(E.convertCurrencyToThb(10, 'USD', fx), 345);
    assert.equal(E.formatMoney(450, { ...fx, currency: 'JPY' }, 2), '¥2,000');
    assert.equal(E.formatMoney(345, { ...fx, currency: 'USD' }, 2), '$10.00');
  });

  test('Stock & Stats Summary Card Engine: prioritizes opened tins, caps rows & tracks overflow cleanly', () => {
    const sample = ITEMS.map((it, i) => ({
      ...it,
      status: i === 5 ? 'opened' : 'freezer',
      grams: i === 0 ? 0 : it.grams
    }));
    const logs = [
      { date: '2026-12-18', gramsUsed: 4, costThb: 45 },
      { date: '2026-12-19', gramsUsed: 4, costThb: 45 }
    ];
    const sum = E.buildStockStatsSummary(sample, logs, CFG, null, 8);
    assert.equal(sum.activeCount, 11);
    assert.equal(sum.emptyCount, 1);
    assert.equal(sum.visibleTins.length, 8);
    assert.equal(sum.overflowCount, 3);
    assert.equal(sum.visibleTins[0].status, 'opened');
    assert.equal(sum.totalCupsBrewed, 2);
    assert.equal(sum.totalSavedThb, 220);
  });

  test('CSV / Excel Export: includes UTF-8 BOM, RFC 4180 quoting & formula-injection safety', () => {
    const tin = { name: 'Marukyu, "Wako"', tier: 'Tasting / Special', origin: 'Uji', channel: 'Japan', grams: 20, initialGrams: 40, paidThb: 800, status: 'opened', note: '=SUM(A1)' };
    const invCsv = E.buildInventoryCsv([tin], CFG);
    assert.ok(invCsv.startsWith('\uFEFF'), 'Must start with UTF-8 BOM for Thai Excel/Numbers');
    assert.ok(invCsv.includes('"Marukyu, ""Wako"""'));
    assert.ok(invCsv.includes("'=SUM(A1)"));
    const brewCsv = E.buildBrewLogsCsv([{ date: '2026-12-20', matchaName: 'Wako', drinkName: 'Usucha', gramsUsed: 2, costThb: 40 }]);
    assert.ok(brewCsv.startsWith('\uFEFF'));
    assert.ok(brewCsv.includes('2026-12-20,Wako,Usucha,2,40,Yes'));
  });

  test('Built-in Auto-Sync Code: generates valid unambiguous codes & normalizes user input', () => {
    const code = E.generateSyncCode('EVE');
    assert.ok(code.startsWith('EVE-'));
    assert.ok(E.isValidSyncCode(code));
    assert.equal(E.normalizeSyncCode('  eve-ab12-cd34! '), 'EVE-AB12-CD34');
    assert.equal(E.isValidSyncCode('short'), false);
    const badRngCode = E.generateSyncCode('TEST', () => NaN);
    assert.ok(E.isValidSyncCode(badRngCode));
  });

  test('Matcha Preset Tags & Theme Registry: exports curated bilingual tags & 4 themes', () => {
    assert.ok(Array.isArray(E.MATCHA_PRESET_TAGS));
    assert.ok(E.MATCHA_PRESET_TAGS.length >= 8);
    const presetIds = E.MATCHA_PRESET_TAGS.map((t) => t.id);
    ['daily-latte', 'ceremonial', 'nutty', 'umami', 'first-flush', 'gift', 'single-cultivar', 'reorder'].forEach((id) => {
      assert.ok(presetIds.includes(id), `Missing preset tag: ${id}`);
    });
    E.MATCHA_PRESET_TAGS.forEach((t) => {
      assert.ok(t.id && t.labelTh && t.labelEn && t.emoji);
    });

    assert.ok(Array.isArray(E.MATCHA_THEMES));
    assert.equal(E.MATCHA_THEMES.length, 4);
    assert.equal(JSON.stringify(E.MATCHA_THEMES.map((t) => t.id)), JSON.stringify(['kyoto', 'sakura', 'hojicha', 'midnight']));
    E.MATCHA_THEMES.forEach((th) => {
      assert.ok(th.id && th.nameTh && th.nameEn && th.swatchPrimary && th.swatchAccent);
    });
  });

  test('normalizeTags: handles string/array, dedups, strips XSS/unsafe chars, caps 8 tags & 24 chars', () => {
    assert.equal(
      JSON.stringify(E.normalizeTags('  Daily-Latte , nutty, daily-latte, <script>alert(1)</script>umami ')),
      JSON.stringify(['daily-latte', 'nutty', 'alert(1)umami'])
    );
    assert.equal(
      JSON.stringify(E.normalizeTags(['  ลาเต้ประจำวัน ', 'ลาเต้ประจำวัน', '<b>ceremonial</b>', 'bad"quote\'semi;'])),
      JSON.stringify(['ลาเต้ประจำวัน', 'ceremonial', 'badquotesemi'])
    );
    const longTag = 'abcdefghijklmnopqrstuvwxyz123456';
    assert.equal(E.normalizeTags([longTag])[0].length, 24);
    const many = E.normalizeTags(['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10']);
    assert.equal(many.length, 8);
    assert.equal(many[7], 't8');
    assert.equal(JSON.stringify(E.normalizeTags(null)), '[]');
    assert.equal(JSON.stringify(E.normalizeTags(undefined)), '[]');
    assert.equal(JSON.stringify(E.normalizeTags(12345)), '[]');
  });

  test('normalizeInventoryItem: preserves tags, backward-compatible without tags, clamps tasting & unique IDs', () => {
    const legacy = E.normalizeInventoryItem({ name: 'Legacy Uji', grams: 30, paidThb: 450 });
    assert.equal(JSON.stringify(legacy.tags), '[]');
    const tagged = E.normalizeInventoryItem({
      name: '   ',
      grams: 40,
      paidThb: 600,
      tags: 'daily-latte, nutty, daily-latte',
      tasting: { aroma: 9, umami: -2, sweetness: 4, bitterness: 1, aftertaste: 5 }
    });
    assert.equal(tagged.name, 'Matcha');
    assert.equal(JSON.stringify(tagged.tags), JSON.stringify(['daily-latte', 'nutty']));
    assert.equal(tagged.tasting.aroma, 5);
    assert.equal(tagged.tasting.umami, 0);
    const a = E.normalizeInventoryItem({ name: 'A' });
    const b = E.normalizeInventoryItem({ name: 'B' });
    assert.ok(a.id !== b.id, 'Batch-normalized items without ID must get unique IDs');
  });

  test('filterInventoryByTag & calcTagCounts: filters ALL/tag & computes sorted frequency map', () => {
    const inv = [
      { id: '1', name: 'Tin 1', tags: ['daily-latte', 'nutty'] },
      { id: '2', name: 'Tin 2', tags: 'ceremonial, umami, daily-latte' },
      { id: '3', name: 'Tin 3', tags: ['daily-latte', 'daily-latte', 'umami'] },
      { id: '4', name: 'Tin 4' }
    ];
    assert.equal(E.filterInventoryByTag(inv, 'ALL').length, 4);
    assert.equal(E.filterInventoryByTag(inv, 'daily-latte').length, 3);
    assert.equal(E.filterInventoryByTag(inv, 'UMAMI').length, 2);
    assert.equal(E.filterInventoryByTag(inv, 'nonexistent').length, 0);
    assert.equal(E.filterInventoryByTag(null, 'nutty').length, 0);

    const counts = E.calcTagCounts(inv);
    assert.equal(JSON.stringify(Object.entries(counts)), JSON.stringify([
      ['daily-latte', 3],
      ['umami', 2],
      ['ceremonial', 1],
      ['nutty', 1]
    ]));
    assert.equal(JSON.stringify(E.calcTagCounts([])), '{}');
  });

  test('Edge Cases: safeNum rejects whitespace/booleans/objects & Date helpers prevent rollover/UTC shift', () => {
    assert.equal(E.safeNum('   ', 4), 4);
    assert.equal(E.safeNum(true, 4), 4);
    assert.equal(E.safeNum(false, 4), 4);
    assert.equal(E.safeNum([], 4), 4);
    assert.equal(E.safeNum({}, 4), 4);
    assert.equal(E.safeNum(' 12.5 ', 4), 12.5);

    assert.equal(E.parseLocalDate('2026-02-31'), null);
    assert.equal(E.parseLocalDate('2026-13-01'), null);
    assert.equal(E.formatLocalIsoDate('2026-12-13'), '2026-12-13');
    assert.equal(E.addMonthsLocalIsoDate(6, new Date(2026, 7, 31)), '2027-02-28');
    assert.equal(E.addMonthsLocalIsoDate(6, new Date(2027, 7, 31)), '2028-02-29');
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(E.addMonthsLocalIsoDate(6, null)));
  });

  test('Edge Cases: Deal checker with empty portfolio, Restock empty tin, & Freshness local date', () => {
    const deal = E.calcDealEvaluation({ listPrice: 320, grams: 40 }, 0, CFG);
    assert.equal(deal.perGram, 8);
    assert.equal(deal.verdict, 'คุ้มมาก! น่ากด');

    const emptyTin = { name: 'Wako', grams: 0, initialGrams: 40, paidThb: 800, status: 'empty', openedAt: '2026-01-01' };
    const restocked = E.applyRestockLot(emptyTin, { addGrams: 40, addPaidThb: 760, date: '2026-12-20' });
    assert.equal(restocked.updatedItem.status, 'freezer');
    assert.equal(restocked.updatedItem.openedAt, null);
    assert.equal(restocked.updatedItem.grams, 40);
    assert.throws(() => E.applyRestockLot(emptyTin, null), /greater than 0/);

    const freshTin = { status: 'opened', grams: 20, openedAt: '2026-12-01' };
    const f = E.calcTinFreshness(freshTin, new Date(2026, 11, 11, 12, 0, 0));
    assert.equal(f.code, 'fresh');
    const sealedWithBbf = E.calcTinFreshness({ status: 'sealed', grams: 30, bbf: '2027-01-10' }, new Date(2026, 11, 11, 12, 0, 0));
    assert.equal(sealedWithBbf.code, 'sealed');
    assert.ok(sealedWithBbf.daysLeft >= 29);
  });

  test('Edge Cases: Currency FX <= 0, invalid decimals, negative zero & OWASP CSV escaping', () => {
    assert.equal(E.convertThbToCurrency(225, 'JPY', { thbPer100Jpy: 0 }), 1000);
    assert.equal(E.convertCurrencyToThb(1000, 'JPY', { thbPer100Jpy: -10 }), 225);
    assert.equal(E.formatMoney(-0.001, { currency: 'THB' }, 2), '฿0.00');
    assert.equal(E.formatMoney(50, { currency: 'THB' }, -5), '฿50');
    assert.equal(E.formatMoney(50, { currency: 'THB' }, 99).startsWith('฿50.'), true);

    const csv = E.buildInventoryCsv([
      null,
      { name: 'Wako', grams: 20, initialGrams: 40, paidThb: 800, note: ' =CMD()', tags: ['ceremonial', 'umami'] }
    ], { gramsPerCup: 4, milkCostThb: -5 });
    assert.ok(csv.includes("' =CMD()"));
    assert.ok(csv.includes('"ceremonial, umami"'));
    assert.equal(csv.trim().split('\r\n').length, 2);
  });

  test('Edge Cases: Persona rounding, Compare smoothness/milkCost, Streak bad dates & Backup resilience', () => {
    const split = [
      { name: 'Y', origin: 'Yame', initialGrams: 50.5, grams: 50.5, paidThb: 500 },
      { name: 'U', origin: 'Uji', initialGrams: 49.5, grams: 49.5, paidThb: 500 },
      null
    ];
    const p = E.calcMatchaPersona(split, CFG);
    assert.equal(p.yamePct + p.ujiPct + p.otherPct, 100);

    const cmp = E.compareTwoMatchas(
      { id: 'a', name: 'A', initialGrams: 40, paidThb: 400, tasting: { aroma: 4, umami: 4, sweetness: 4, bitterness: 0.5, aftertaste: 4 } },
      { id: 'b', name: 'B', initialGrams: 40, paidThb: 400, tasting: { aroma: 0, umami: 0, sweetness: 0, bitterness: 0, aftertaste: 0 } },
      { gramsPerCup: 4, milkCostThb: 15 }
    );
    assert.equal(cmp.a.latteCost, 55);
    assert.equal(cmp.a.axes.smoothness, 4.5);
    assert.equal(cmp.b.axes.smoothness, 0);

    const streak = E.calcBrewStreak([{ date: 'not-a-date' }, { date: '2026-12-13' }], new Date(2026, 11, 13));
    assert.equal(streak.totalDaysBrewed, 1);
    assert.equal(streak.currentStreak, 1);

    const caf = E.calcDailyCaffeine(4, 300, 'bad', NaN);
    assert.equal(caf.status, 'safe');

    const migrated = E.migrateMatchaBackup({
      schemaVersion: 3,
      inventory: [null, { name: 'Old Tin', grams: 30, paidThb: 300 }],
      settings: ['corrupted-array'],
      favorites: ['corrupted-array'],
      brewLogs: [null, { date: '2026-12-13', gramsUsed: 4, costThb: 45 }],
      notes: ['', null, 'Keep in freezer']
    });
    assert.equal(migrated.schemaVersion, 3);
    assert.equal(migrated.inventory.length, 1);
    assert.equal(JSON.stringify(migrated.inventory[0].tags), '[]');
    assert.equal(migrated.settings, null);
    assert.equal(migrated.favorites, null);
    assert.equal(migrated.brewLogs.length, 1);
    assert.equal(migrated.notes.length, 1);
  });

  // ==================== v20 ENGINE UNIT & COMPATIBILITY TESTS ====================

  test('v20 calcTinConsumptionPacing: opened, overdue (0d), freezer, sealed, empty & NaN edge cases', () => {
    const now = new Date(2026, 11, 20, 12, 0, 0).getTime();

    const openedFresh = E.calcTinConsumptionPacing({ status: 'opened', grams: 28, openedAt: '2026-12-10' }, 4, now);
    assert.equal(openedFresh.cupsLeft, 7);
    assert.equal(openedFresh.elapsedDays, 10);
    assert.equal(openedFresh.recommendedFinishDays, 50);
    assert.equal(openedFresh.isOverdue, false);
    assert.equal(openedFresh.cupsPerWeekNeeded, 1);

    const overdue = E.calcTinConsumptionPacing({ status: 'opened', grams: 16, openedAt: '2026-09-01' }, 4, now);
    assert.equal(overdue.cupsLeft, 4);
    assert.equal(overdue.recommendedFinishDays, 0);
    assert.equal(overdue.isOverdue, true);
    assert.equal(overdue.cupsPerWeekNeeded, 4);

    const freezer = E.calcTinConsumptionPacing({ status: 'freezer', grams: 40, bbf: '2027-06-01' }, 4, now);
    assert.equal(freezer.cupsLeft, 10);
    assert.equal(freezer.recommendedFinishDays, null);
    assert.equal(freezer.isOverdue, false);
    assert.equal(freezer.cupsPerWeekNeeded, 0);

    const sealed = E.calcTinConsumptionPacing({ status: 'sealed', grams: 30 }, 4, now);
    assert.equal(sealed.cupsLeft, 7.5);
    assert.equal(sealed.recommendedFinishDays, null);
    assert.equal(sealed.isOverdue, false);

    const empty = E.calcTinConsumptionPacing({ status: 'empty', grams: 10 }, 4, now);
    assert.equal(empty.cupsLeft, 0);
    assert.equal(empty.recommendedFinishDays, null);
    assert.equal(empty.isOverdue, false);

    const zeroNaN = E.calcTinConsumptionPacing({ status: 'opened', grams: NaN }, NaN, now);
    assert.equal(zeroNaN.cupsLeft, 0);
    assert.equal(zeroNaN.cupsPerWeekNeeded, 0);
    assert.equal(Number.isFinite(zeroNaN.cupsPerWeekNeeded), true);

    const invalid = E.calcTinConsumptionPacing(null, 4, now);
    assert.equal(invalid.cupsLeft, 0);
    assert.equal(invalid.recommendedFinishDays, null);
  });

  test('v20 calcBrewMixStats: zero-state, legacy logs missing drinkType, averages & topDrink', () => {
    const empty = E.calcBrewMixStats([]);
    assert.deepEqual(empty, {
      totalCups: 0,
      latteCups: 0,
      pureCups: 0,
      coconutCups: 0,
      avgCostThb: 0,
      avgGramsPerCup: 0,
      topDrink: null
    });
    assert.equal(E.calcBrewMixStats(null).totalCups, 0);

    const mixedLogs = [
      null,
      { date: '2026-12-18', drinkName: 'Usucha (ชงใส)', gramsUsed: 2, costThb: 20 }, // legacy missing drinkType
      { date: '2026-12-19', drinkName: 'Coconut Matcha', gramsUsed: 4, costThb: 55.5 }, // legacy missing drinkType
      { date: '2026-12-20', drinkName: 'Iced Matcha Latte', drinkType: 'latte', gramsUsed: 4, costThb: 52.06 },
      { date: '2026-12-20', drinkName: 'Iced Matcha Latte', drinkType: 'latte', gramsUsed: 4, costThb: 52.06 }
    ];
    const stats = E.calcBrewMixStats(mixedLogs);
    assert.equal(stats.totalCups, 4);
    assert.equal(stats.pureCups, 1);
    assert.equal(stats.coconutCups, 1);
    assert.equal(stats.latteCups, 2);
    assert.equal(stats.avgCostThb, 44.91);
    assert.equal(stats.avgGramsPerCup, 3.5);
    assert.equal(stats.topDrink, 'Iced Matcha Latte');
  });

  test('v20 getRepeatLastBrewPreset: reverse-tail scan, skips invalid/empty/noStockDeduct & clamps gramsUsed', () => {
    const inv = [
      { id: 'm1', name: 'Tin One', grams: 2.5, status: 'opened' },
      { id: 'm2', name: 'Tin Empty', grams: 0, status: 'empty' },
      { id: 'm3', name: 'Tin ZeroStatus', grams: 20, status: 'empty' }
    ];
    const logs = [
      { id: 'b1', matchaId: 'm1', drinkName: 'Usucha (ชงใส)', gramsUsed: 5 },
      { id: 'b2', matchaId: 'm2', drinkName: 'Matcha Latte', gramsUsed: 4 },
      { id: 'b3', matchaId: 'deleted_tin', drinkName: 'Matcha Latte', gramsUsed: 4 },
      { id: 'b4', matchaId: 'm1', drinkName: 'Cafe Latte', gramsUsed: 4, noStockDeduct: true },
      { id: 'b5', matchaId: 'm3', drinkName: 'Matcha Latte', gramsUsed: 4 }
    ];
    const preset = E.getRepeatLastBrewPreset(logs, inv);
    assert.ok(preset !== null);
    assert.equal(preset.matchaId, 'm1');
    assert.equal(preset.matchaName, 'Tin One');
    assert.equal(preset.drinkName, 'Usucha (ชงใส)');
    assert.equal(preset.drinkType, 'pure');
    assert.equal(preset.gramsUsed, 2.5); // clamped to item.grams

    const minClamped = E.getRepeatLastBrewPreset([{ matchaId: 'm1', gramsUsed: 0.1 }], inv);
    assert.equal(minClamped.gramsUsed, 0.5); // clamped to >= 0.5

    assert.equal(E.getRepeatLastBrewPreset([], inv), null);
    assert.equal(E.getRepeatLastBrewPreset(null, inv), null);
    assert.equal(E.getRepeatLastBrewPreset(logs, []), null);
  });

  test('v20 pickDailyMatcha: coconut and opened moods + opened fallback', () => {
    const inv = [
      { id: 'd1', name: 'Renana Yame', tier: 'Daily Driver', origin: 'Yame', grams: 60, status: 'freezer' },
      { id: 'd2', name: 'Peace Matcha Coconut Pick', tier: 'Daily Driver', origin: 'Blend/Other', grams: 40, status: 'opened', bestDrink: 'Coconut Matcha' },
      { id: 's1', name: 'Wako Special', tier: 'Tasting / Special', origin: 'Uji', grams: 30, status: 'freezer' }
    ];
    const coco = E.pickDailyMatcha(inv, 'coconut', () => 0);
    assert.equal(coco.item.id, 'd2');
    assert.equal(coco.suggestedDrink, 'Coconut Matcha');
    assert.equal(coco.suggestedGrams, 4);

    const opened = E.pickDailyMatcha(inv, 'opened', () => 0);
    assert.equal(opened.item.id, 'd2');

    // Fallback when no tin is opened
    const noOpen = E.pickDailyMatcha([inv[0], inv[2]], 'opened', () => 0);
    assert.equal(noOpen.item.id, 'd1');
  });

  test('v20 migrateMatchaBackup: v1/v2/v3 payloads, v19 round-trip, optional fields & invalid settings rejection', () => {
    // v1 backup (no _meta)
    const v1 = E.migrateMatchaBackup({
      inventory: [{ id: 'm1', name: 'V1 Tin', grams: 30, paidThb: 400 }],
      brewLogs: [{ id: 'b1', date: '2026-12-01', matchaId: 'm1', matchaName: 'V1 Tin', gramsUsed: 4, costThb: 50 }],
      wishlist: [{ id: 'w1', brand: 'Ippodo Tea', grams: 30 }]
    });
    assert.equal(v1.schemaVersion, 1);
    assert.equal(v1.inventory[0].name, 'V1 Tin');
    assert.equal(v1.brewLogs.length, 1);
    assert.equal(v1.wishlist.length, 1);

    // v2/v3 with v20 additive fields
    const v3 = E.migrateMatchaBackup({
      _meta: { schemaVersion: 3 },
      inventory: [{ id: 'm1', name: 'Uji Tin', grams: 40, paidThb: 600, tags: ['umami'] }],
      brewLogs: [
        { id: 'b1', date: '2026-12-20', gramsUsed: 4, costThb: 60, rating: 9, note: '  Silky foam  ' },
        { id: 'b2', date: '2026-12-21', gramsUsed: 4, costThb: 60, rating: '', note: 12345 },
        { id: 'b3', date: '2026-12-22', gramsUsed: 4, costThb: 60 }
      ],
      wishlist: [
        { id: 'w1', brand: 'Deal Matcha', grams: 40, priceThb: 420, tier: 'Mid-Premium', origin: 'Uji' },
        { id: 'w2', brand: 'Legacy Wish', grams: 30 }
      ],
      settings: { profileName: 'EVE', hideEmptyTins: true, currency: 'JPY' }
    });
    assert.equal(v3.schemaVersion, 3);
    assert.equal(v3.brewLogs[0].rating, 5);
    assert.equal(v3.brewLogs[0].note, 'Silky foam');
    assert.equal(v3.brewLogs[1].rating, null);
    assert.equal(v3.brewLogs[1].note, '12345');
    assert.equal(Object.prototype.hasOwnProperty.call(v3.brewLogs[2], 'rating'), false);
    assert.equal(v3.wishlist[0].tier, 'Mid-Premium');
    assert.equal(v3.wishlist[0].origin, 'Uji');
    assert.equal(v3.settings.hideEmptyTins, true);

    // v19 localStorage payload round-trip
    const v19StorageState = {
      inventory: ITEMS.map((it, idx) => ({ ...it, id: `m${idx + 1}` })),
      recipes: [{ id: 'r1', name: 'Usucha', category: 'pure', grams: 2, waterMl: 75, temp: '80°C', whiskSec: 25 }],
      settings: { profileName: 'EVE MATCHA', lang: 'th', theme: 'kyoto', currency: 'THB', gramsPerCup: 4 },
      brewLogs: [{ id: 'b1', date: '2026-12-19', matchaId: 'm1', matchaName: 'Peace Matcha Plus', drinkName: 'Matcha Latte', drinkType: 'latte', gramsUsed: 4, costThb: 34.68 }],
      notes: ['Keep in freezer'],
      favorites: { daily: 'm1', mid: 'm5', special: 'm10' },
      wishlist: [{ id: 'w1', brand: 'Marukyu Koyamaen', model: 'Wako', channel: 'Shopee', priceThb: 650, grams: 40, url: '', note: '' }],
      photos: []
    };
    const roundTrip = E.migrateMatchaBackup(JSON.parse(JSON.stringify(v19StorageState)));
    assert.equal(roundTrip.inventory.length, 12);
    assert.equal(roundTrip.recipes.length, 1);
    assert.equal(roundTrip.favorites.daily, 'm1');
    assert.equal(roundTrip.settings.currency, 'THB');

    // Invalid array/primitive settings & backups rejected
    const badSettings = E.migrateMatchaBackup({ inventory: [], settings: ['bad'] });
    assert.equal(badSettings.settings, null);
    assert.throws(() => E.migrateMatchaBackup([]), /Invalid Matcha backup/);
    assert.throws(() => E.migrateMatchaBackup(null), /Invalid Matcha backup/);
  });

  // ==================== STORAGE.JS (LOCALSTORAGE + INDEXEDDB MOCK) ====================

  test('v20 EVE_MATCHA_STORAGE.normalizePhotoRecord & saveAppState (including quota error)', () => {
    const norm = S.normalizePhotoRecord({
      id: '  p_123  ',
      createdAt: '1700000000000',
      date: '2026-12-20',
      matchaId: 'm1',
      matchaName: 'Wako',
      caption: 'Vibrant green',
      dataUrl: '  data:image/jpeg;base64,AAAA  ',
      cloudSynced: 1
    });
    assert.equal(norm.id, 'p_123');
    assert.equal(norm.createdAt, 1700000000000);
    assert.equal(norm.cloudSynced, true);
    assert.equal(norm.dataUrl, 'data:image/jpeg;base64,AAAA');

    const fallbackNorm = S.normalizePhotoRecord({ createdAt: 'bad', cloudSynced: 0, caption: null });
    assert.ok(fallbackNorm.id.startsWith('photo_'));
    assert.ok(fallbackNorm.createdAt > 0);
    assert.equal(fallbackNorm.cloudSynced, false);
    assert.equal(fallbackNorm.caption, '');

    const prevLS = globalThis.localStorage;
    const store = new Map();
    try {
      globalThis.localStorage = {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => { store.set(k, String(v)); },
        removeItem: (k) => { store.delete(k); }
      };

      const resOk = S.saveAppState('eve_test_key', { inventory: [{ id: 'm1' }], photos: [{ id: 'p1', dataUrl: 'x' }] }, { includePhotosInLocalStorage: false });
      assert.equal(resOk.ok, true);
      const saved = JSON.parse(store.get('eve_test_key'));
      assert.equal(saved.photos.length, 0);

      const usage = S.getLocalStorageUsage('eve_test_key');
      assert.ok(usage.bytes > 0 && usage.kb >= 0);

      // Simulate QuotaExceededError
      globalThis.localStorage = {
        getItem: () => null,
        setItem: () => {
          const err = new Error('QuotaExceeded');
          err.name = 'QuotaExceededError';
          throw err;
        }
      };
      const resQuota = S.saveAppState('eve_test_key', { inventory: [] });
      assert.equal(resQuota.ok, false);
      assert.equal(resQuota.quotaExceeded, true);
    } finally {
      if (prevLS === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = prevLS;
    }
  });

  testAsync('v20 EVE_MATCHA_STORAGE IndexedDB photo CRUD (loadAllPhotos, savePhoto, deletePhoto, replaceAllPhotos)', async () => {
    const prevIDB = globalThis.indexedDB;
    const records = new Map();
    const fire = (cb) => {
      if (typeof cb === 'function') Promise.resolve().then(cb);
    };

    const mockStoreNames = {
      contains: () => true
    };
    const makeTx = () => {
      const tx = {
        error: null,
        oncomplete: null,
        onerror: null,
        onabort: null,
        objectStore: () => ({
          getAll: () => {
            const req = { result: null, onsuccess: null, onerror: null };
            Promise.resolve().then(() => {
              req.result = Array.from(records.values());
              if (req.onsuccess) req.onsuccess();
            });
            return req;
          },
          put: (obj) => {
            records.set(obj.id, obj);
          },
          delete: (id) => {
            records.delete(id);
          },
          clear: () => {
            records.clear();
          }
        })
      };
      Promise.resolve().then(() => Promise.resolve()).then(() => fire(tx.oncomplete));
      return tx;
    };

    globalThis.indexedDB = {
      open: () => {
        const db = {
          objectStoreNames: mockStoreNames,
          createObjectStore: () => {},
          transaction: () => makeTx(),
          onclose: null,
          onversionchange: null,
          close: () => {}
        };
        const req = { result: db, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
        Promise.resolve().then(() => {
          if (req.onsuccess) req.onsuccess();
        });
        return req;
      }
    };

    try {
      const save1 = await S.savePhoto({ id: 'p_1', createdAt: 1000, date: '2026-12-20', matchaName: 'Wako', dataUrl: 'data:image/jpeg;base64,AAAA', cloudSynced: false });
      assert.equal(save1.ok, true);
      const save2 = await S.savePhoto({ id: 'p_2', createdAt: 2000, date: '2026-12-21', matchaName: 'Sayaka', dataUrl: 'data:image/jpeg;base64,BBBB', cloudSynced: true });
      assert.equal(save2.ok, true);

      const loaded = await S.loadAllPhotos();
      assert.equal(loaded.length, 2);
      assert.equal(loaded[0].id, 'p_2'); // newest createdAt first
      assert.equal(loaded[1].id, 'p_1');

      const del1 = await S.deletePhoto('p_1');
      assert.equal(del1.ok, true);
      const afterDel = await S.loadAllPhotos();
      assert.equal(afterDel.length, 1);
      assert.equal(afterDel[0].id, 'p_2');

      const rep = await S.replaceAllPhotos([
        { id: 'p_3', createdAt: 3000, dataUrl: 'data:image/jpeg;base64,CCCC' },
        { id: 'p_bad_no_data' }
      ]);
      assert.equal(rep.ok, true);
      const afterRep = await S.loadAllPhotos();
      assert.equal(afterRep.length, 1);
      assert.equal(afterRep[0].id, 'p_3');
    } finally {
      if (prevIDB === undefined) delete globalThis.indexedDB;
      else globalThis.indexedDB = prevIDB;
    }
  });

  // ==================== API/SYNC.JS & API/PHOTOS.JS CONTRACT TESTS ====================

  function utf8BytesFromString(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        const c2 = str.charCodeAt(++i);
        const cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return out;
  }

  function sha256Hex(str) {
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const bytes = utf8BytesFromString(String(str || ''));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 0x100000000);
    const lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
    bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    const w = new Array(64);
    for (let i = 0; i < bytes.length; i += 64) {
      for (let t = 0; t < 16; t++) {
        w[t] = ((bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) | (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3]) >>> 0;
      }
      for (let t = 16; t < 64; t++) {
        const s0 = (rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3)) >>> 0;
        const s1 = (rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10)) >>> 0;
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
        const ch = ((e & f) ^ ((~e) & g)) >>> 0;
        const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
        const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map((v) => v.toString(16).padStart(8, '0')).join('');
  }

  function loadApiModuleInSandbox(relPath) {
    const raw = readTextFile(relPath);
    const transformed = raw
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '')
      .replace(/export\s+async\s+function\s+(GET|POST|DELETE)\b/g, 'async function $1')
      .replace(/export\s+function\s+/g, 'function ')
      .replace(/export\s+const\s+/g, 'const ') +
      '\nreturn { GET: typeof GET === "function" ? GET : null, POST: typeof POST === "function" ? POST : null, DELETE: typeof DELETE === "function" ? DELETE : null };';

    const blobStore = new Map();
    const metrics = [];

    const mockCrypto = {
      createHash: (alg) => {
        if (alg !== 'sha256') throw new Error(`Unsupported hash: ${alg}`);
        let buf = '';
        return {
          update(s) { buf += String(s); return this; },
          digest(enc) {
            if (enc !== 'hex') throw new Error(`Unsupported digest: ${enc}`);
            return sha256Hex(buf);
          }
        };
      }
    };

    const mockGet = async (pathname) => {
      if (!blobStore.has(pathname)) {
        const err = new Error('BlobNotFoundError');
        err.status = 404;
        throw err;
      }
      return { statusCode: 200, stream: blobStore.get(pathname) };
    };
    const mockPut = async (pathname, data) => {
      blobStore.set(pathname, String(data));
      return { pathname };
    };
    const mockDel = async (pathOrPaths) => {
      const list = Array.isArray(pathOrPaths) ? pathOrPaths : [pathOrPaths];
      list.forEach((p) => blobStore.delete(p));
    };
    const mockMetric = (name, val, tags) => { metrics.push({ name, val, tags }); };

    class MockResponse {
      constructor(body, init = {}) {
        this._body = typeof body === 'string' ? body : String(body ?? '');
        this.status = init.status || 200;
        this.headers = init.headers || {};
      }
      async text() { return this._body; }
      async json() { return JSON.parse(this._body); }
      static json(data, init = {}) {
        return new MockResponse(JSON.stringify(data), init);
      }
    }

    class MockTextDecoder {
      decode(arr) {
        if (!arr) return '';
        let s = '';
        for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
        return s;
      }
    }

    class MockURL {
      constructor(rawUrl) {
        const qIdx = String(rawUrl || '').indexOf('?');
        const params = new Map();
        if (qIdx !== -1) {
          const qs = String(rawUrl).slice(qIdx + 1).split('&');
          for (let i = 0; i < qs.length; i++) {
            const pair = qs[i];
            if (!pair) continue;
            const eq = pair.indexOf('=');
            const k = eq === -1 ? decodeURIComponent(pair) : decodeURIComponent(pair.slice(0, eq));
            const v = eq === -1 ? '' : decodeURIComponent(pair.slice(eq + 1));
            params.set(k, v);
          }
        }
        this.searchParams = { get: (k) => (params.has(k) ? params.get(k) : null) };
      }
    }

    const MockBuffer = {
      byteLength: (txt) => utf8BytesFromString(String(txt || '')).length
    };

    const fn = new Function(
      'crypto', 'get', 'put', 'del', 'metric', 'Response', 'TextDecoder', 'Buffer', 'URL', 'console', 'performance',
      transformed
    );
    const mod = fn(
      mockCrypto,
      mockGet,
      mockPut,
      mockDel,
      mockMetric,
      MockResponse,
      MockTextDecoder,
      MockBuffer,
      MockURL,
      console,
      typeof performance !== 'undefined' ? performance : { now: () => Date.now() }
    );
    return { mod, blobStore, metrics };
  }

  function makeMockRequest({ method = 'GET', url = 'https://localhost/api/sync', headers = {}, body = null, rawBody = null } = {}) {
    const map = new Map();
    Object.entries(headers).forEach(([k, v]) => map.set(k.toLowerCase(), String(v)));
    const bodyText = rawBody !== null ? String(rawBody) : (body !== null ? JSON.stringify(body) : '');
    return {
      method,
      url,
      headers: { get: (k) => (map.has(k.toLowerCase()) ? map.get(k.toLowerCase()) : null) },
      body: null,
      text: async () => bodyText
    };
  }

  testAsync('v20 /api/sync contract: GET/POST 200, 400 weak code, 409 conflict & recipes limit', async () => {
    const { mod } = loadApiModuleInSandbox('api/sync.js');
    const code = 'MATCHA-7K9P-X4M2-Q8R5';

    // Weak sync code -> 400
    const weakRes = await mod.GET(makeMockRequest({
      method: 'GET',
      headers: { 'x-sync-code': 'MATCHA1234', 'x-real-ip': '10.0.0.1' }
    }));
    assert.equal(weakRes.status, 400);

    // Initial GET -> 200 found:false
    const getEmpty = await mod.GET(makeMockRequest({
      method: 'GET',
      headers: { 'x-sync-code': code, 'x-real-ip': '10.0.0.2' }
    }));
    assert.equal(getEmpty.status, 200);
    assert.equal((await getEmpty.json()).found, false);

    // POST invalid recipes (non-array & >500 items) -> 400
    const badRecipesType = await mod.POST(makeMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.0.2' },
      body: { payload: { inventory: [], recipes: 'not-an-array' }, baseRevision: 0 }
    }));
    assert.equal(badRecipesType.status, 400);

    const tooManyRecipes = await mod.POST(makeMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.0.2' },
      body: { payload: { inventory: [], recipes: new Array(501).fill({ id: 'r' }) }, baseRevision: 0 }
    }));
    assert.equal(tooManyRecipes.status, 400);

    // Valid POST -> 200 revision 1
    const post1 = await mod.POST(makeMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.0.2' },
      body: {
        payload: { inventory: [{ id: 'm1', name: 'Wako', grams: 40 }], recipes: [{ id: 'r1', name: 'Usucha' }] },
        baseRevision: 0
      }
    }));
    assert.equal(post1.status, 200);
    const p1Body = await post1.json();
    assert.equal(p1Body.ok, true);
    assert.equal(p1Body.revision, 1);

    // GET after POST -> 200 found:true
    const getFilled = await mod.GET(makeMockRequest({
      method: 'GET',
      headers: { 'x-sync-code': code, 'x-real-ip': '10.0.0.2' }
    }));
    assert.equal(getFilled.status, 200);
    const gBody = await getFilled.json();
    assert.equal(gBody.found, true);
    assert.equal(gBody.revision, 1);
    assert.equal(gBody.payload.inventory.length, 1);

    // Stale baseRevision (0 < 1) -> 409 Conflict
    const conflictRes = await mod.POST(makeMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.0.2' },
      body: { payload: { inventory: [] }, baseRevision: 0, force: false }
    }));
    assert.equal(conflictRes.status, 409);
    const cBody = await conflictRes.json();
    assert.equal(cBody.conflict, true);
    assert.equal(cBody.revision, 1);

    // Force push overrides cleanly -> revision 2
    const forceRes = await mod.POST(makeMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.0.2' },
      body: { payload: { inventory: [{ id: 'm2', name: 'Sayaka' }] }, baseRevision: 0, force: true }
    }));
    assert.equal(forceRes.status, 200);
    assert.equal((await forceRes.json()).revision, 2);
  });

  testAsync('v20 /api/photos contract: GET/POST/DELETE, 24-photo cap pruning, 413 oversize & ID/proto guards', async () => {
    const { mod, blobStore } = loadApiModuleInSandbox('api/photos.js');
    const code = 'MATCHA-9Z3L-W5N8-P2K7';
    const validDataUrl = 'data:image/jpeg;base64,' + 'A'.repeat(32);

    // Oversize dataUrl (> 400,000 chars) -> 413
    const oversizeRes = await mod.POST(makeMockRequest({
      method: 'POST',
      url: 'https://localhost/api/photos',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.1.1' },
      body: { photo: { id: 'p_big', createdAt: 1000, dataUrl: 'data:image/jpeg;base64,' + 'A'.repeat(400001) } }
    }));
    assert.equal(oversizeRes.status, 413);

    // Invalid photo ID -> 400
    const badIdRes = await mod.POST(makeMockRequest({
      method: 'POST',
      url: 'https://localhost/api/photos',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.1.1' },
      body: { photo: { id: '../etc/passwd', createdAt: 1000, dataUrl: validDataUrl } }
    }));
    assert.equal(badIdRes.status, 400);

    // Prototype pollution key -> 400
    const protoRes = await mod.POST(makeMockRequest({
      method: 'POST',
      url: 'https://localhost/api/photos',
      headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.1.1' },
      rawBody: '{"photo":{"id":"p_proto","createdAt":1000,"dataUrl":"' + validDataUrl + '","__proto__":{"polluted":true}}}'
    }));
    assert.equal(protoRes.status, 400);

    // Upload 25 photos -> capped at 24 & oldest pruned from blobStore
    for (let i = 1; i <= 25; i++) {
      const up = await mod.POST(makeMockRequest({
        method: 'POST',
        url: 'https://localhost/api/photos',
        headers: { 'content-type': 'application/json', 'x-sync-code': code, 'x-real-ip': '10.0.1.2' },
        body: { photo: { id: `photo_${i}`, createdAt: 1000 + i, matchaName: `Tin ${i}`, dataUrl: validDataUrl } }
      }));
      assert.equal(up.status, 200);
      const upJson = await up.json();
      assert.equal(upJson.count, Math.min(24, i));
    }

    const listRes = await mod.GET(makeMockRequest({
      method: 'GET',
      url: 'https://localhost/api/photos',
      headers: { 'x-sync-code': code, 'x-real-ip': '10.0.1.2' }
    }));
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.equal(listJson.photos.length, 24);
    assert.equal(listJson.photos[0].id, 'photo_25');
    assert.equal(listJson.photos.some((p) => p.id === 'photo_1'), false);
    assert.equal(Array.from(blobStore.keys()).some((k) => k.endsWith('/photo_1.json')), false);

    // DELETE photo_25 -> remaining 23
    const delRes = await mod.DELETE(makeMockRequest({
      method: 'DELETE',
      url: 'https://localhost/api/photos?id=photo_25',
      headers: { 'x-sync-code': code, 'x-real-ip': '10.0.1.2' }
    }));
    assert.equal(delRes.status, 200);
    const afterDel = await (await mod.GET(makeMockRequest({
      method: 'GET',
      url: 'https://localhost/api/photos',
      headers: { 'x-sync-code': code, 'x-real-ip': '10.0.1.2' }
    }))).json();
    assert.equal(afterDel.photos.length, 23);
    assert.equal(afterDel.photos[0].id, 'photo_24');
  });

  // ==================== i18n.js v20 & DOM STABILITY TESTS ====================

  test('v20 EVE_MATCHA_I18N: v20 phrases, mobile nav labels, PATTERN_RULES & dynamic EN stability', () => {
    // Short mobile bottom nav labels
    assert.equal(I18N.translateText('ภาพรวม', 'en'), 'Overview');
    assert.equal(I18N.translateText('คลัง', 'en'), 'Stock');
    assert.equal(I18N.translateText('ชง', 'en'), 'Brew');
    assert.equal(I18N.translateText('ชิม', 'en'), 'Taste');
    assert.equal(I18N.translateText('อยากลอง', 'en'), 'Wishlist');
    assert.equal(I18N.translateText('ตั้งค่า', 'en'), 'Setup');

    // New v20 controls & strings
    assert.equal(I18N.translateText('ซ่อนกระปุกหมด', 'en'), 'Hide Empty');
    assert.equal(I18N.translateText('สกุลเงินดีล', 'en'), 'Deal Currency');
    assert.equal(I18N.translateText('❤️ เซฟลง Wishlist', 'en'), '❤️ Save to Wishlist');
    assert.equal(I18N.translateText('ให้คะแนนแก้วนี้ (ไม่บังคับ)', 'en'), 'Rate This Cup (Optional)');
    assert.equal(I18N.translateText('โน้ตสั้นๆ (ไม่บังคับ)', 'en'), 'Short Note (Optional)');
    assert.equal(I18N.translateText('ครบ 60 วันแล้ว', 'en'), '60d+ opened');
    assert.equal(I18N.translateText('✨ มีอัปเดตเวอร์ชันใหม่พร้อมใช้งาน!', 'en'), '✨ A new version is ready!');
    assert.equal(I18N.translateText('อัปเดตเลย', 'en'), 'Update Now');

    // v20 PATTERN_RULES
    assert.equal(I18N.translateText('⚡ ซ้ำแก้วล่าสุด: Wako (4g)', 'en'), '⚡ Repeat: Wako (4g)');
    assert.equal(I18N.translateText('3.5 แก้ว/สัปดาห์', 'en'), '3.5 cups/wk');
    assert.equal(I18N.translateText('ต้นทุนเฉลี่ยจริง ฿52.44/แก้ว (4.0g)', 'en'), 'Avg ฿52.44/cup (4.0g)');

    // applyI18nToDom dynamic non-Thai text stability (no overwrite with stale cached Thai!)
    const prevDoc = globalThis.document;
    try {
      const textNode = { nodeValue: 'ปิดอยู่', parentNode: { tagName: 'SPAN' } };
      const rootEl = {
        querySelectorAll: () => []
      };
      globalThis.document = {
        createTreeWalker: () => {
          let idx = 0;
          return { nextNode: () => (idx++ === 0 ? textNode : null) };
        }
      };

      // 1) Translate initial Thai -> EN
      I18N.applyI18nToDom(rootEl, 'en');
      assert.equal(textNode.nodeValue, 'Off');

      // 2) App dynamically updates textNode in EN mode to 'Syncing'
      textNode.nodeValue = 'Syncing';
      I18N.applyI18nToDom(rootEl, 'en');
      assert.equal(textNode.nodeValue, 'Syncing');

      // 3) Switching back to TH preserves 'Syncing' instead of reverting to stale 'ปิดอยู่'
      I18N.applyI18nToDom(rootEl, 'th');
      assert.equal(textNode.nodeValue, 'Syncing');
    } finally {
      if (prevDoc === undefined) delete globalThis.document;
      else globalThis.document = prevDoc;
    }
  });

  // ==================== GATE 2 REGRESSION TESTS ====================

  test('Regression: calcBrewMixStats & calcMonthlyRecap handle prototype-key names & unnamed usucha/koicha', () => {
    const protoLogs = [
      { date: '2026-12-20', matchaName: '__proto__', drinkName: '__proto__', gramsUsed: 4, costThb: 40 },
      { date: '2026-12-20', matchaName: '__proto__', drinkName: '__proto__', gramsUsed: 4, costThb: 40 },
      { date: '2026-12-20', matchaName: 'constructor', drinkName: 'constructor', gramsUsed: 4, costThb: 40 },
      { date: '2026-12-20', matchaName: 'toString', drinkName: 'toString', gramsUsed: 4, costThb: 40 }
    ];
    const mix = E.calcBrewMixStats(protoLogs);
    assert.equal(mix.totalCups, 4);
    assert.equal(mix.topDrink, '__proto__');

    const unnamedPure = E.calcBrewMixStats([
      { drinkType: 'usucha', gramsUsed: 2, costThb: 20 },
      { drinkType: 'koicha', gramsUsed: 4, costThb: 40 }
    ]);
    assert.equal(unnamedPure.pureCups, 2);
    assert.equal(unnamedPure.topDrink, 'Usucha');

    const recap = E.calcMonthlyRecap(protoLogs, ITEMS, CFG, new Date(2026, 11, 25));
    assert.equal(recap.topBrand, '__proto__');
    assert.equal(recap.topBrandCups, 2);
  });

  test('Regression: normalizeInventoryItem & migrateMatchaBackup strip __proto__, constructor & prototype keys', () => {
    const rawItem = JSON.parse(
      '{"id":"m_safe","name":"Safe Uji","grams":30,"__proto__":{"polluted":true},"constructor":{"bad":1},"prototype":{"bad":2},"tasting":{"aroma":4,"__proto__":{"tbad":1},"constructor":{"c":2}}}'
    );
    const norm = E.normalizeInventoryItem(rawItem);
    assert.equal(Object.prototype.hasOwnProperty.call(norm, '__proto__'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(norm, 'constructor'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(norm, 'prototype'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(norm.tasting, '__proto__'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(norm.tasting, 'constructor'), false);
    assert.equal(({}).polluted, undefined);

    const rawBackup = JSON.parse(
      '{"_meta":{"schemaVersion":2},"inventory":[{"id":"m1","name":"Tin","grams":20,"__proto__":{"p":1},"constructor":1,"prototype":2}],"settings":{"profileName":"EVE","__proto__":{"s":1},"constructor":1},"favorites":{"daily":"m1","__proto__":{"f":1}},"brewLogs":[{"id":"b1","gramsUsed":4,"__proto__":{"b":1},"prototype":1}],"wishlist":[{"id":"w1","brand":"Ippodo","__proto__":{"w":1}}],"recipes":[{"id":"r1","name":"Usucha","constructor":1}],"photos":[{"id":"p1","dataUrl":"data:image/png;base64,AAAA","__proto__":{"ph":1}}]}'
    );
    const migrated = E.migrateMatchaBackup(rawBackup);
    [
      migrated.inventory[0],
      migrated.settings,
      migrated.favorites,
      migrated.brewLogs[0],
      migrated.wishlist[0],
      migrated.recipes[0],
      migrated.photos[0]
    ].forEach((obj) => {
      assert.equal(Object.prototype.hasOwnProperty.call(obj, '__proto__'), false);
      assert.equal(Object.prototype.hasOwnProperty.call(obj, 'constructor'), false);
      assert.equal(Object.prototype.hasOwnProperty.call(obj, 'prototype'), false);
    });
  });

  test('Regression: calcTinConsumptionPacing keeps cupsLeft & cupsPerWeekNeeded finite at 1e308 grams', () => {
    const now = new Date(2026, 11, 20).getTime();
    const resFresh = E.calcTinConsumptionPacing({ status: 'opened', grams: 1e308, openedAt: '2026-12-01' }, 0.5, now);
    assert.equal(Number.isFinite(resFresh.cupsLeft), true);
    assert.equal(Number.isFinite(resFresh.cupsPerWeekNeeded), true);
    assert.ok(resFresh.cupsLeft > 0);
    assert.ok(resFresh.cupsPerWeekNeeded > 0);

    const resOverdue = E.calcTinConsumptionPacing({ status: 'opened', grams: 1e308, openedAt: '2026-09-01' }, 0.5, now);
    assert.equal(resOverdue.isOverdue, true);
    assert.equal(Number.isFinite(resOverdue.cupsLeft), true);
    assert.equal(Number.isFinite(resOverdue.cupsPerWeekNeeded), true);
  });

  testAsync('Regression: replaceAllPhotos rejects createdAt: true and sets valid epoch timestamp', async () => {
    const prevIDB = globalThis.indexedDB;
    const records = new Map();
    const makeTx = () => {
      const tx = {
        error: null,
        oncomplete: null,
        onerror: null,
        onabort: null,
        objectStore: () => ({
          getAll: () => {
            const req = { result: null, onsuccess: null, onerror: null };
            Promise.resolve().then(() => {
              req.result = Array.from(records.values());
              if (req.onsuccess) req.onsuccess();
            });
            return req;
          },
          put: (obj) => { records.set(obj.id, obj); },
          clear: () => { records.clear(); }
        })
      };
      Promise.resolve().then(() => Promise.resolve()).then(() => {
        if (typeof tx.oncomplete === 'function') tx.oncomplete();
      });
      return tx;
    };

    globalThis.indexedDB = {
      open: () => {
        const db = {
          objectStoreNames: { contains: () => true },
          createObjectStore: () => {},
          transaction: () => makeTx(),
          onclose: null,
          onversionchange: null,
          close: () => {}
        };
        const req = { result: db, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
        Promise.resolve().then(() => {
          if (req.onsuccess) req.onsuccess();
        });
        return req;
      }
    };

    try {
      const before = Date.now();
      const res = await S.replaceAllPhotos([
        { id: 'p_bool_ts', createdAt: true, dataUrl: 'data:image/jpeg;base64,AAAA' }
      ]);
      assert.equal(res.ok, true);
      const loaded = await S.loadAllPhotos();
      assert.equal(loaded.length, 1);
      assert.equal(typeof loaded[0].createdAt, 'number');
      assert.ok(loaded[0].createdAt >= before - 1000 && loaded[0].createdAt !== 1);
    } finally {
      if (prevIDB === undefined) delete globalThis.indexedDB;
      else globalThis.indexedDB = prevIDB;
    }
  });

  testAsync('Regression: sw.js invokes event.waitUntil synchronously on fetch dispatch (same-origin & CDN)', async () => {
    const swSrc = readTextFile('sw.js');
    const listeners = {};
    const cacheMap = new Map();
    let cachePuts = 0;

    class SwMockResponse {
      constructor(body, init = {}) {
        this._body = body;
        this.status = init.status || 200;
        this.type = init.type || 'basic';
      }
      clone() {
        return new SwMockResponse(this._body, { status: this.status, type: this.type });
      }
    }

    class SwMockURL {
      constructor(raw) {
        const m = String(raw || '').match(/^(https?:)\/\/([^\/?#]+)([^?#]*)/i);
        if (!m) throw new Error('Invalid URL: ' + raw);
        this.origin = `${m[1]}//${m[2]}`;
        this.hostname = m[2].split(':')[0];
        this.pathname = m[3] || '/';
      }
    }

    const mockSelf = {
      location: { origin: 'https://evematchastock.vercel.app' },
      addEventListener: (type, fn) => { listeners[type] = fn; },
      skipWaiting: () => Promise.resolve(),
      clients: { claim: () => Promise.resolve() }
    };

    const mockCaches = {
      open: async () => ({
        addAll: async () => {},
        put: async (req, res) => {
          cachePuts++;
          cacheMap.set(req.url, res);
        }
      }),
      match: async (req) => {
        const key = typeof req === 'string' ? req : req.url;
        return cacheMap.get(key) || null;
      },
      keys: async () => [],
      delete: async () => true
    };

    const mockFetch = async (req) => {
      const u = new SwMockURL(req.url);
      const isSameOrigin = u.origin === mockSelf.location.origin;
      return new SwMockResponse('fresh-body', { status: 200, type: isSameOrigin ? 'basic' : 'opaque' });
    };

    const swFn = new Function('self', 'caches', 'fetch', 'Response', 'URL', 'setTimeout', 'clearTimeout', swSrc);
    swFn(
      mockSelf,
      mockCaches,
      mockFetch,
      SwMockResponse,
      SwMockURL,
      () => 1,
      () => {}
    );

    assert.equal(typeof listeners.fetch, 'function');

    const dispatchFetch = async (reqUrl) => {
      const cachedHit = new SwMockResponse('cached-body', { status: 200, type: 'basic' });
      cacheMap.set(reqUrl, cachedHit);

      let dispatching = true;
      let syncWaitUntilCalled = false;
      const waitPromises = [];
      let respondPromise = null;

      const event = {
        request: { method: 'GET', url: reqUrl, mode: 'no-cors' },
        waitUntil: (p) => {
          assert.equal(dispatching, true, `event.waitUntil must be called synchronously during fetch dispatch for ${reqUrl}`);
          syncWaitUntilCalled = true;
          waitPromises.push(Promise.resolve(p));
        },
        respondWith: (p) => {
          assert.equal(dispatching, true, `event.respondWith must be called synchronously during fetch dispatch for ${reqUrl}`);
          respondPromise = Promise.resolve(p);
        }
      };

      listeners.fetch(event);
      dispatching = false;

      assert.equal(syncWaitUntilCalled, true, `Expected synchronous waitUntil for ${reqUrl}`);
      assert.ok(respondPromise !== null, `Expected respondWith for ${reqUrl}`);
      const res = await respondPromise;
      await Promise.all(waitPromises);
      return res;
    };

    const putsBeforeSame = cachePuts;
    const sameRes = await dispatchFetch('https://evematchastock.vercel.app/styles.css');
    assert.equal(sameRes.status, 200);
    assert.ok(cachePuts > putsBeforeSame);

    const putsBeforeCdn = cachePuts;
    const cdnRes = await dispatchFetch('https://cdn.tailwindcss.com/3.4.17');
    assert.equal(cdnRes.status, 200);
    assert.ok(cachePuts > putsBeforeCdn);
  });

  // ==================== RUNNER FINALIZATION (JSC + NODE) ====================

  async function runAsyncSuite() {
    for (let i = 0; i < asyncQueue.length; i++) {
      const item = asyncQueue[i];
      try {
        await item.fn();
        console.log('  ✅ PASS:', item.name);
        passed++;
      } catch (err) {
        failed++;
        console.log('  ❌ FAIL:', item.name, '->', err && err.stack ? err.stack : err);
      }
    }
  }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    console.log(`\n📊 Summary: ${passed} passed, ${failed} failed\n`);
    if (failed > 0) {
      if (isNode) process.exitCode = 1;
      else if (typeof quit === 'function') quit(1);
    }
  };

  if (isNode) {
    runAsyncSuite().then(finish);
  } else {
    runAsyncSuite().then(finish, (err) => {
      failed++;
      console.log('  ❌ FAIL: Async suite runner ->', err && err.stack ? err.stack : err);
      finish();
    });
    if (typeof drainMicrotasks === 'function') {
      let guard = 0;
      while (!finished && guard < 100) {
        drainMicrotasks();
        guard++;
      }
    }
    if (!finished) {
      failed++;
      console.log('  ❌ FAIL: Async tests did not settle under JSC');
      finish();
    }
  }
})();
