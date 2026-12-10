# CLAUDE.md — EVE Matcha Master

## Project Overview
- **App:** EVE Matcha Master (Personal Matcha Portfolio, Brew Tracker & Deal Checker, Deployed on Vercel)
- **Core Modules:** Overview KPI & 3-Tier Mix, Inventory & BBF Queue (12+ brands), 9 Brew Recipes + Chasen Timer, Deal & Coupon Checker, 5-Axis Tasting Radar & Value Scatter Plot, JSON Backup/Restore
- **Targets:** Responsive Web (Desktop + iPhone PWA)

## Strict Engineering Rules
1. **Plan First:** Outline state/UI changes and risks before editing.
2. **Protect JSON Schema:** Keep `inventory`, `recipes`, `settings`, `brewLogs`, `notes`, `favorites` backward-compatible when updating backup format.
3. **Zero NaN:** Always guard zero-gram or empty numeric inputs via `safeNum`.
4. **Math Accuracy:** Run `node matcha.test.js` after any edit touching cost-per-gram, per-cup cost, brew deduction, or deal evaluation.
5. **Mobile Safety:** Keep Topbar uncluttered (Backup/Restore stays in Sidebar Footer).
