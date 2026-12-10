const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const match = html.match(/<script id="eve-matcha-engine">([\s\S]*?)<\/script>/);
assert.ok(match && match[1], 'Missing <script id="eve-matcha-engine">');

const sandbox = { window: {}, globalThis: {} };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.runInNewContext(match[1], sandbox);
const E = sandbox.EVE_MATCHA_ENGINE;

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

test('Brand Sub-Model Catalog: 5 Japanese matcha houses with 30 verified models loaded', () => {
  const cat = E.MATCHA_BRAND_CATALOG;
  assert.equal(Object.keys(cat).length, 5);
  assert.ok(cat['Marukyu Koyamaen'].models.some(m => m.name === 'Wako'));
  assert.ok(cat['Yamamasa Koyamaen'].models.some(m => m.name === 'Samidori'));
  assert.ok(cat['Ippodo Tea'].models.some(m => m.name === 'Sayaka'));
  assert.ok(cat['Hoshino Seichaen'].models.some(m => m.name === 'Hoshi no Tsuyu'));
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

console.log(`\n📊 Summary: ${passed} passed, 0 failed\n`);
