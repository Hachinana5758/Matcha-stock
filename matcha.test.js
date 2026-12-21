const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let E;
const enginePath = path.join(__dirname, 'src', 'engine.js');
const I18N = require(path.join(__dirname, 'src', 'i18n.js'));
if (fs.existsSync(enginePath)) {
  E = require(enginePath);
} else {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const match = html.match(/<script id="eve-matcha-engine">([\s\S]*?)<\/script>/);
  assert.ok(match && match[1], 'Missing src/engine.js or <script id="eve-matcha-engine">');
  const sandbox = { window: {}, globalThis: {} };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(match[1], sandbox);
  E = sandbox.EVE_MATCHA_ENGINE;
}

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
function test(name, fn) { fn(); console.log('  ✅ PASS:', name); passed++; }

console.log('\n🍵 Running EVE Matcha Master Unit Tests (matcha.test.js)\n');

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
  const earlyMorningLocal = new Date(2026, 11, 13, 1, 30, 0); // 01:30 local time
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
  assert.equal(E.calcStockRunwayMonths(177.5, 0).months, 23.7); // clamped to 0.25, zero NaN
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
  assert.equal(recap.savedThb, 335); // (155-40)*2 + (155-50) = 230 + 105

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

console.log(`\n📊 Summary: ${passed} passed, 0 failed\n`);
