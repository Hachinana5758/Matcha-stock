/* EVE Matcha Master — Bilingual (TH / EN) i18n Engine */
(function (root) {
  'use strict';

  const PHRASE_MAP = {
    // Sidebar & Bottom Nav
    'เมนูหลัก': 'Main Menu',
    'ภาพรวมพอร์ต': 'Portfolio Overview',
    'คลังมัทฉะ & คิว BBF': 'Inventory & BBF Queue',
    'สูตรชง, จับเวลา & ดีล': 'Brew Studio, Timer & Deals',
    'แผนชิม 5 ด้าน': '5-Axis Tasting',
    'ลิสต์อยากลอง (Wishlist)': 'Wishlist & Encyclopedia',
    'กลยุทธ์ & สูตรต้นทุน': 'Strategy & Cost Formula',
    'สำรองข้อมูล': 'Backup',
    'กู้คืนข้อมูล': 'Restore',
    'แชร์ให้เพื่อน': 'Share App',
    'ลงจอมือถือ': 'Install App',
    '☁️ ซิงค์ Mac • iPad • iPhone': '☁️ Sync Mac • iPad • iPhone',
    'ปิดอยู่': 'Off',
    'อัตโนมัติ': 'Auto',
    'กำลังซิงค์': 'Syncing',
    '☁️ ซิงค์ข้ามเครื่องอัตโนมัติ': '☁️ Automatic Cloud Sync',
    'เชื่อม Mac • iPad • iPhone ตรงกันอัตโนมัติ ไม่ต้องสมัครบัญชี': 'Auto-sync across Mac, iPad & iPhone — zero account setup needed',
    '⚪ ยังไม่ได้เปิดซิงค์': '⚪ Sync Not Connected',
    'เฉพาะเครื่องนี้': 'This device only',
    '🟢 ซิงค์อัตโนมัติทำงานอยู่': '🟢 Auto-Sync Active',
    '1. เครื่องแรก (เช่น Mac หรือ iPhone หลัก)': '1. First Device (e.g. Mac or primary iPhone)',
    'กดปุ่มเดียวเพื่อสร้างรหัสซิงค์ส่วนตัวและเก็บคลังขึ้น Cloud ส่วนตัว (ข้อมูลแยกห้อง 100%)': 'Tap once to create a private Sync Code and back up your vault to private Cloud',
    '✨ เปิดซิงค์อัตโนมัติทันที (สร้างรหัสให้เลย)': '✨ Enable Auto-Sync Now (Generate Code)',
    '2. เครื่องที่ 2 / 3 (iPad • iPhone • Mac)': '2. Second / Third Device (iPad • iPhone • Mac)',
    'วางรหัสซิงค์ที่ได้จากเครื่องแรก เพื่อดึงคลังและซิงค์ตรงกันทุกเครื่อง': 'Paste your Sync Code from your first device to sync instantly',
    'เช่น MATCHA-7K9P-X4M2-Q8R5': 'e.g. MATCHA-7K9P-X4M2-Q8R5',
    '🔗 เชื่อมเลย': '🔗 Connect',
    'รหัสซิงค์ส่วนตัวของคุณ (เก็บไว้เป็นความลับ)': 'Your Private Sync Code (Keep Secret)',
    '📋 คัดลอก': '📋 Copy',
    '📲 คัดลอกลิงก์เชื่อม iPad / iPhone (ส่ง AirDrop / LINE)': '📲 Copy Magic Link for iPad / iPhone',
    'ทำงานอัตโนมัติ:': 'Works Automatically:',
    'ทุกครั้งที่ชงมัทฉะหรือแก้ไขคลัง ระบบจะส่งขึ้น Cloud ภายใน 1.5 วิ และดึงข้อมูลล่าสุดให้อัตโนมัติเมื่อเปิดอีกเครื่อง (รูป Photo Journal เก็บในเครื่องแต่ละเครื่องเพื่อความเร็ว)': 'Every brew or edit auto-syncs within 1.5s and pulls automatically when opening another device (Photo Journal images stay local for speed).',
    'ทุกครั้งที่ชงมัทฉะหรือแก้ไขคลัง ระบบจะส่งขึ้น Cloud ภายใน 1.5 วิ และดึงข้อมูลล่าสุดให้อัตโนมัติเมื่อเปิดอีกเครื่อง (รวมถึงซิงค์รูป Photo Journal ข้ามเครื่องอัตโนมัติสูงสุด 24 รูป)': 'Every brew or edit auto-syncs within 1.5s and pulls automatically on your other devices (including up to 24 Photo Journal photos).',
    'อัปโหลดรูปสีผงชา ฟองมัทฉะ หรือแก้วที่ชงเอง (เก็บใน IndexedDB & ซิงค์ขึ้น Cloud อัตโนมัติเมื่อเชื่อมต่อ)': 'Upload powder color, microfoam or cup photos (stored in IndexedDB & auto-synced to Cloud when connected)',
    '☁️ ซิงค์รูปภาพ': '☁️ Sync Photos',
    '☁️ ซิงค์แล้ว': '☁️ Synced',
    '📱 ในเครื่อง': '📱 Local',
    '🎨 ธีมสีสตูดิโอ (Aesthetic Color Themes)': '🎨 Studio Color Themes',
    'เลือกโทนสีที่ชอบ รองรับทั้งโหมดสว่างและโหมดมืด ซิงค์ข้ามเครื่องอัตโนมัติ': 'Choose your palette — supports Light & Dark mode and auto-syncs across devices',
    '🏷️ แท็ก & คอลเลกชัน (เลือกหรือพิมพ์เพิ่ม คั่นด้วย ,)': '🏷️ Tags & Collections (tap presets or type comma-separated)',
    'เช่น daily-latte, nutty, ซื้อซ้ำ...': 'e.g. daily-latte, nutty, reorder...',
    'ใช้งานอยู่': 'Active',
    'ยังไม่มีข้อมูลช่องทางซื้อ — เพิ่มมัทฉะกระปุกแรกเพื่อเริ่มวิเคราะห์': 'No channel data yet — add your first matcha tin to see analytics',
    'ยังไม่มีข้อมูลแหล่งปลูก': 'No origin data yet',
    'ยังไม่มีมัทฉะในคลัง — กด "+ เพิ่มมัทฉะ" เพื่อเริ่มให้คะแนนชิม 5 ด้าน': 'No matcha in stock yet — tap "+ Add Matcha" to start 5-axis tasting',
    'ยังไม่มีมัทฉะในคลังให้ส่งออกครับ': 'No matcha inventory to export yet',
    'ไม่พบกระปุกมัทฉะนี้ในคลังแล้ว (อาจถูกลบออก)': 'This matcha tin is no longer in stock (may have been deleted)',
    'กรุณาเปิดซิงค์อัตโนมัติก่อนเพื่อซิงค์รูปภาพข้ามเครื่อง': 'Enable Auto-Sync first to sync Photo Journal across devices',
    '⚠️ ข้อมูลบน Cloud ถูกแก้ไขจากอีกเครื่องระหว่างที่เครื่องนี้แก้ไขค้างไว้ — กด "ยืนยัน" เพื่อดึงข้อมูลล่าสุดจาก Cloud หรือ "ยกเลิก" เพื่อเก็บข้อมูลในเครื่องนี้ไว้ก่อน': '⚠️ Cloud vault was updated on another device while you had unsynced edits — tap "Confirm" to pull Cloud version, or "Cancel" to keep local changes',
    'เก็บข้อมูลในเครื่องไว้แล้ว — หากต้องการทับ Cloud กด "⬆️ ส่งเครื่องนี้ขึ้น Cloud" ในหน้าซิงค์ได้เลย': 'Kept local edits — tap "⬆️ Push This Device" in Auto-Sync modal if you want to overwrite Cloud',
    '🔄 ซิงค์ตอนนี้': '🔄 Sync Now',
    '⬆️ ส่งเครื่องนี้ขึ้น Cloud': '⬆️ Push This Device',
    '⏸ หยุดซิงค์เครื่องนี้ (ไม่ลบข้อมูลในเครื่อง)': '⏸ Disconnect This Device (Keeps Local Data)',
    'ภาพรวม': 'Overview',
    'คลัง': 'Stock',
    'ชง': 'Brew',
    'ชิม': 'Taste',
    'ชง & ดีล': 'Brew',
    'ชิม 5 ด้าน': 'Tasting',
    'อยากลอง': 'Wishlist',
    'ตั้งค่า': 'Setup',
    'เพิ่มมัทฉะ': 'Add Matcha',
    'ซ่อนกระปุกหมด': 'Hide Empty',
    'สกุลเงินดีล': 'Deal Currency',
    '❤️ เซฟลง Wishlist': '❤️ Save to Wishlist',
    'ให้คะแนนแก้วนี้ (ไม่บังคับ)': 'Rate This Cup (Optional)',
    '— ไม่ระบุคะแนน —': '— No Rating —',
    'โน้ตสั้นๆ (ไม่บังคับ)': 'Short Note (Optional)',
    'เช่น หอมถั่ว ฟองเนียน': 'e.g. Nutty aroma, silky foam',
    '⚡ ซ้ำแก้วล่าสุด': '⚡ Repeat Last Cup',
    'ไม่พบรายการชงล่าสุดที่พร้อมชงซ้ำ': 'No repeatable recent brew available',
    'ไปหน้าให้คะแนนชิม': 'Jump to 5-Axis Tasting',
    'เพิ่มจากหน้าเช็กดีล': 'Added from Deal Checker',
    'ครบ 60 วันแล้ว': '60d+ opened',
    '✨ มีอัปเดตเวอร์ชันใหม่พร้อมใช้งาน!': '✨ A new version is ready!',
    'อัปเดตเลย': 'Update Now',

    // Demo Banner & Hero
    '🧪 โหมดลองเล่นด้วยพอร์ตตัวอย่าง (12 แบรนด์)': '🧪 Demo Mode (12 Sample Brands)',
    'พร้อมเริ่มจดคลังมัทฉะของตัวเองเมื่อไหร่ กดล้างข้อมูลตัวอย่างได้เลย': 'Ready to track your own stash? Clear demo data anytime.',
    '✨ เริ่มคลังเปล่าของฉัน': '✨ Start My Empty Stash',
    '🍵 พร้อมชงแก้วโปรด': '🍵 Ready to Whisk',
    'คลังมัทฉะส่วนตัว • บริหารความสดช่องฟรีซ/ตู้เย็น • กราฟต้นทุนและสถิติการชงแบบมือโปร': 'Personal Matcha Portfolio • Freezer/Fridge Freshness • Cost & Brew Analytics',
    '🍵 ชงแก้ววันนี้': '🍵 Log Brew',
    '🎲 วันนี้ชงตัวไหนดี?': '🎲 What to Brew?',
    '📸 การ์ดลง IG': '📸 IG Story Card',
    'เปิดชิมอยู่': 'Opened Tins',
    'ชงต่อเนื่อง': 'Brew Streak',
    'ประหยัดสะสม': 'Total Saved',

    // Overview KPIs & Cards
    'ปริมาณสต็อกรวม': 'Total Stock',
    'ชงได้โดยประมาณ': 'Est. Cups Left',
    'มูลค่าพอร์ตรวม': 'Portfolio Value',
    'ต้นทุนเฉลี่ย': 'Avg Cost',
    'Chawan คาเฟอีน & L-Theanine วันนี้': "Today's Chawan Caffeine & L-Theanine",
    'ระดับน้ำชาในถ้วยขึ้นตามยอดชงวันนี้ (~32 mg คาเฟอีน / 20 mg L-Theanine ต่อ 1g)': 'Bowl fill tracks today’s brews (~32mg caffeine / 20mg L-Theanine per gram)',
    '🟢 ชงได้สบาย': '🟢 Safe to Brew',
    'คาเฟอีนวันนี้': "Today's Caffeine",
    'L-Theanine (โฟกัสสงบ)': 'L-Theanine (Calm Focus)',
    'สมดุลพลังงาน Calm Focus (1.6 : 1)': 'Calm Focus Ratio (1.6 : 1)',
    'ปฏิทินชงมัทฉะ 30 วันล่าสุด (แตะแต่ละวันเพื่อแก้ไขได้)': '30-Day Matcha Ritual Calendar (Tap any day to edit)',
    'แตะวันไหนก็ได้เพื่อเพิ่มแก้วที่ 2, บันทึกย้อนหลัง หรือลบรายการ • ยิ่งสีเข้มยิ่งชงหลายแก้ว': 'Tap any date to log a 2nd cup, backfill, or remove • Darker = more cups',
    'วันติด': 'd streak',
    'สูงสุด': 'Best',
    'น้อย': 'Less',
    'มาก': 'More',
    'ต้นทุนเฉลี่ยต่อแก้ว (ทั้งพอร์ต)': 'Avg Cost per Cup (Portfolio)',
    'คำนวณจากผงมัทฉะ + ค่านม/น้ำมะพร้าว': 'Includes matcha powder + milk / coconut water',
    'ปรับสูตร': 'Edit Formula',
    'ประหยัดกว่าคาเฟ่ต่อแก้ว': 'Savings vs. Cafe per Cup',
    'แผนบริหารสต็อก & ความสด': 'Stock & Freshness Guardrails',
    'ยังไม่เปิดแช่ฟรีซเก็บได้ 1 ปี • เปิดแล้วตู้เย็นธรรมดาเก็บได้ 1–2 เดือน': 'Sealed in freezer: 1 yr • Opened in fridge: 1–2 months peak freshness',
    'ชะลอซื้อเพิ่ม': 'Hold Reorder',
    'ชะลอการซื้อเพิ่ม': 'Hold Reorder',
    'ถึงเกณฑ์ซื้อเพิ่มแล้ว': 'Ready to Restock',
    'กระปุกที่กำลังเปิดชิม': 'Currently Opened Tins',
    'สัดส่วนพอร์ต 3 Tier': '3-Tier Portfolio Mix',
    'แผนภูมิโดนัทน้ำหนักคงเหลือแยกตามระดับชา': 'Remaining grams breakdown by grade tier',
    'สต็อกรวม': 'Total Stock',
    'กราฟเทียบต้นทุนต่อกรัม (฿/g) รายแบรนด์': 'Cost per Gram (฿/g) by Brand',
    'เรียงจากคุ้มสุดไปพรีเมียม แยกสีตาม Tier (เขียว=Daily • ทอง=Mid • ม่วง=Special)': 'Sorted best value to luxury (Green=Daily • Gold=Mid • Purple=Special)',
    'ดูคลัง →': 'View Stock →',
    '🗓️ สรุปประจำเดือนนี้ (Monthly Recap)': '🗓️ Monthly Matcha Recap',
    'เดือนปัจจุบัน': 'Current Month',
    'เดือนแรก': 'First Month',
    'เริ่มชงเดือนนี้กัน!': 'Start brewing this month!',
    'ชงเดือนนี้': 'Cups This Month',
    'ใช้ผงชาไป': 'Powder Used',
    'ประหยัดได้': 'Cafe Saved',
    'ลูกรักประจำเดือน': 'Top Favorite',
    'ยังไม่มีบันทึกชงในเดือนนี้': 'No brews logged this month yet',
    '🏆 บัตรสะสมแสตมป์ & เหรียญสายมัทฉะ': '🏆 Matcha Stamp Book & Badges',
    'ปลดล็อกแสตมป์อัตโนมัติจากการชง รีวิว และบริหารคลัง': 'Unlock stamps automatically by brewing, tasting & managing your stash',
    '✓ ปลดล็อกแล้ว': '✓ Unlocked',
    'สถิติการชง & เงินประหยัดรายเดือน (6 เดือนล่าสุด)': '6-Month Brew & Savings History',
    'ชี้ที่แท่งกราฟเพื่อดูจำนวนแก้วและยอดประหยัดเทียบคาเฟ่ในแต่ละเดือน': 'Hover bars to see monthly cup counts & cafe savings',
    'ดูประวัติทั้งหมด →': 'View All Logs →',

    // Inventory & BBF
    '📦 รับเข้าทั้งหมด (Stock-In)': '📦 Total Stock-In',
    '🍵 ชงไปแล้วทั้งหมด': '🍵 Total Brewed',
    '🍃 คงเหลือในคลัง': '🍃 Remaining Stock',
    '🧊 สถานะกระปุก': '🧊 Tin Status',
    'คิวเปิดกระปุกถัดไป (เรียงตามวันหมดอายุ BBF ใกล้สุด)': 'Next-to-Open Queue (Earliest BBF First)',
    'แช่ช่องฟรีซเก็บได้ 1 ปี (พักให้หายเย็นก่อนเปิด) • เปิดแล้วแช่ตู้เย็นธรรมดานับความสด 1–2 เดือน': 'Freezer keeps sealed matcha fresh 1 yr (thaw before opening) • Opened fridge: 1–2 mo',
    '📅 เตือนเข้าปฏิทิน iPhone (.ics)': '📅 Add to Apple Calendar (.ics)',
    'เปิดชิมกระปุกนี้': 'Open This Tin',
    'ทุก Tier': 'All Tiers',
    'ทุกสถานะ': 'All Status',
    'กำลังเปิดชิม (ตู้เย็น 1–2 ด.)': 'Opened (Fridge 1–2 mo)',
    'ยังไม่เปิด (ช่องฟรีซ 1 ปี)': 'Sealed (Freezer 1 yr)',
    'ยังไม่เปิด (ตู้เย็นธรรมดา)': 'Sealed (Fridge)',
    'หมดแล้ว': 'Empty',
    '฿/กรัม ถูก → แพง': '฿/g Low → High',
    '฿/กรัม แพง → ถูก': '฿/g High → Low',
    'BBF ใกล้หมดอายุก่อน': 'Earliest BBF First',
    'คงเหลือมากสุด': 'Most Grams Left',
    'ประวัติการชงออก & สถิติรายแบรนด์': 'Brew Activity Log & History',
    'ลบรายการชงย้อนหลังพร้อมคืนกรัมเข้าคลังได้ทันที': 'Delete any brew entry to automatically restore grams back to stock',
    'ทุกแบรนด์': 'All Brands',
    '🍵 ชงแก้วนี้': '🍵 Brew Cup',
    '+ เติม': '+ Restock',
    'พักฟรีซ': 'Freeze',
    'เปิด': 'Open',
    'แก้': 'Edit',
    'ลบ': 'Del',

    // Brew Studio, Ratio, Timer & Deal Checker
    'เลือกชง & จับเวลาตีชา': 'Mood & Chasen Timer',
    'คำนวณสัดส่วน S/M/L': 'S/M/L Ratio Studio',
    'คลังสูตรชง (9+)': 'Recipes (9+)',
    'เช็กดีลก่อนซื้อ': 'Deal Checker',
    'วันนี้ดื่มสไตล์ไหนดี?': "What's your matcha mood?",
    'เลือกอารมณ์ ระบบจะหยิบมัทฉะที่เข้ากันที่สุดในคลังให้ทันที': 'Pick a mood and we will recommend the best tin in your stash',
    '🥛 ลาเต้นัตตี้ (Yame)': '🥛 Nutty Latte (Yame)',
    '🍵 ชงใสอูมามิ (Uji)': '🍵 Pure Umami (Uji)',
    '🥥 มะพร้าวสดชื่น': '🥥 Coconut Refresh',
    '⏰ เร่งดื่มกระปุกที่เปิดอยู่': '⏰ Finish Opened First',
    'นาฬิกาจับเวลาตีชา (Chasen Timer)': 'Chasen Whisk Timer',
    'ตีรูปตัว W / M เร็วๆ จนขึ้นโฟมเนียนละเอียด (แม่นยำแม้หน้าจอพัก)': 'Whisk briskly in W/M motion until microfoam forms (stays accurate in background)',
    'เริ่มตีชา': 'Start',
    'หยุดชั่วคราว': 'Pause',
    'รีเซ็ต': 'Reset',
    '🔔 เสียงเตือน': '🔔 Bell On',
    '🔇 ปิดเสียง': '🔇 Muted',
    'เปิด/ปิดเสียงกระดิ่งตีชาเมื่อครบเวลา': 'Toggle tea bell chime on timer completion',
    'สกุลเงินที่แสดง': 'Display Currency',
    'เรต ¥100 เยน (฿)': 'Rate ¥100 JPY (฿)',
    'เรต $1 ดอลลาร์ (฿)': 'Rate $1 USD (฿)',
    'ยอดจ่ายจริงสุทธิ *': 'Net Paid *',
    'ยอดจ่ายสุทธิรอบนี้ *': 'Lot Net Paid *',
    'เครื่องคำนวณสัดส่วนชง (Matcha Ratio Studio)': 'Matcha Ratio Studio (S / M / L)',
    'เลือกไซส์แก้ว ระดับความเข้ม และฐานเครื่องดื่ม ระบบคำนวณกรัม น้ำอุ่น นม และน้ำแข็งให้เป๊ะ': 'Choose glass size, strength & base — exact grams, water, milk & ice calculated',
    '1. ไซส์แก้ว': '1. Cup Size',
    '2. ระดับความเข้ม': '2. Strength',
    '🌿 ดื่มง่าย': '🌿 Light',
    '🍵 มาตรฐาน': '🍵 Standard',
    '🔥 เข้มข้น': '🔥 Rich',
    '3. ฐานเครื่องดื่ม': '3. Drink Base',
    '🥛 นมวัวสด': '🥛 Fresh Milk',
    '🌾 นมโอ๊ต': '🌾 Oat Milk',
    '🥥 น้ำมะพร้าว': '🥥 Coconut',
    '🍵 ชงใส Usucha': '🍵 Usucha',
    '🍋 ยูซุโซดา': '🍋 Yuzu Soda',
    'ผงมัทฉะ': 'Matcha Powder',
    'น้ำตีชา (ml)': 'Whisk Water',
    'นมสด': 'Milk / Base',
    'น้ำแข็ง / เวลาตี': 'Ice / Whisk',
    '🍵 บันทึกชงตามสัดส่วนนี้เลย': '🍵 Log This Brew Ratio',
    '⏱ ตั้งเวลาตีชา': '⏱ Send to Timer',
    'ทุกหมวดหมู่': 'All Categories',
    'นม & ลาเต้': 'Milk & Latte',
    'สดชื่น & มะพร้าว': 'Refreshing & Coconut',
    'ชงใส / ชงข้น': 'Usucha / Koicha',
    '+ เพิ่มสูตร': '+ New Recipe',
    'เช็กดีล & โค้ดส่วนลดก่อนกดซื้อ': 'Matcha Deal & Coupon Checker',
    'ราคาป้ายก่อนลด (บาท)': 'List Price (THB)',
    'ส่วนลดโค้ด (บาท)': 'Coupon Discount (THB)',
    'คอยน์ / Cashback (บาท)': 'Coins / Cashback (THB)',
    'ค่าจัดส่ง (บาท)': 'Shipping (THB)',
    'น้ำหนักสุทธิ (กรัม)': 'Net Weight (g)',
    'น้ำหนักของแถม (กรัม)': 'Free Bonus (g)',
    'ชื่อแบรนด์ / รุ่นที่เล็งไว้': 'Target Brand / Model',
    'Tier ที่แนะนำ': 'Tier',
    'แหล่งปลูก': 'Origin',
    'ช่องทางซื้อ': 'Channel',
    'ผลประเมินดีลนี้': 'Deal Evaluation',
    'คุ้มค่า': 'Good Deal',
    'คุ้มมาก': 'Great Deal',
    'ราคาสูงกว่าเฉลี่ย': 'Above Average',
    'ยอดจ่ายสุทธิ': 'Net Paid',
    'ต้นทุนสุทธิต่อกรัม': 'Net Cost / Gram',
    'เทียบค่าเฉลี่ยพอร์ต': 'vs. Portfolio Avg',
    '+ กดซื้อแล้ว — เพิ่มลงคลังมัทฉะเลย': '+ Bought It — Add to Stock',

    // Tasting Tab
    'ให้คะแนนชิม 5 ด้าน': '5-Axis Tasting Score',
    'เลือกมัทฉะแล้วเลื่อนคะแนน 0–5 เพื่อพล็อตกราฟเรดาร์': 'Select a matcha and score 0–5 to plot its flavor radar',
    'ตัวหลักที่กำลังชิม': 'Primary Matcha',
    'เทียบกับตัวที่ 2 (ไม่บังคับ)': 'Compare with #2 (Optional)',
    '— ไม่เทียบ —': '— None —',
    'เมนูที่ชงแล้วอร่อยสุด': 'Best Drink Pairing',
    'โน้ตชิมส่วนตัว': 'Personal Tasting Note',
    'บันทึกคะแนนชิม': 'Save Tasting Score',
    '📸 ทำการ์ดรีวิวตัวนี้ (ลง IG)': '📸 Make Review Card (IG)',
    'กราฟเรดาร์รสชาติ 5 มิติ': '5-Axis Flavor Radar',
    '⚖️ เทียบมัทฉะ 2 กระปุกแบบหมัดต่อหมัด (Head-to-Head)': '⚖️ Head-to-Head Matcha Compare',
    'เลือก "ตัวที่ 2" ด้านบนเพื่อเทียบต้นทุน ความคุ้มค่า และรสชาติ 5 ด้านแบบข้างกัน': 'Pick a 2nd matcha above to compare cost, value & 5-axis flavors side-by-side',
    '🔀 จับคู่เทียบให้เลย': '🔀 Auto-Pair Compare',
    'เมทริกซ์ความคุ้มค่า vs คะแนนชิม': 'Value vs. Tasting Score Matrix',
    'แกน X = ต้นทุนผงต่อแก้ว • แกน Y = คะแนนความพึงพอใจเฉลี่ย': 'X = Powder Cost/Cup • Y = Overall Tasting Score',
    'ยังไม่มีมัทฉะที่ให้คะแนนชิม — ลองเลื่อนคะแนนด้านบนแล้วกด "บันทึกคะแนนชิม" เพื่อให้กราฟแสดงจุดความคุ้มค่าครับ': 'No rated matchas yet — adjust sliders above and save to plot the value matrix.',
    'สรุป 3 ตัวโปรดหลัก (รอบซื้อซ้ำ)': 'Top 3 Reorder Favorites',
    '1. ตัวหลักประจำวัน (Daily Driver)': '1. Daily Driver Pick',
    '2. ตัวหลักระดับกลาง (Mid-Premium)': '2. Mid-Premium Pick',
    '3. ตัวพิเศษวันชิลล์ (Tasting / Special)': '3. Special / Tasting Pick',
    '— ยังไม่เลือก —': '— Not Selected —',
    'บันทึกภาพแก้วที่ชง (Matcha Photo Journal)': 'Matcha Photo Journal',
    'อัปโหลดรูปสีผงชา ฟองมัทฉะ หรือแก้วที่ชงเอง (ย่อขนาดอัตโนมัติและเก็บใน IndexedDB)': 'Upload powder color, microfoam or cup photos (auto-compressed in IndexedDB)',
    'เลือกแบรนด์': 'Select Brand',
    'โน้ตสีชา / ฟอง / สูตร': 'Color / Foam / Recipe Note',
    '📷 เพิ่มรูปแก้วนี้': '📷 Add Cup Photo',

    // Wishlist & Encyclopedia
    '❤️ ลิสต์อยากลองของฉัน': '❤️ My Wishlist',
    '📚 สารานุกรมมัทฉะญี่ปุ่น (52 รุ่น)': '📚 Japanese Matcha Encyclopedia (52)',
    'ลิสต์อยากลอง & เลือกรุ่นย่อยทีหลัง (Matcha Wishlist)': 'Matcha Wishlist (Pick Sub-models Anytime)',
    'แค่ระบุยี่ห้อที่เล็งไว้ก่อน — ปรับรุ่นย่อย น้ำหนักกรัม และราคาเทียบค่าเฉลี่ยพอร์ตบนการ์ดได้ทันที': 'Save target brands now — adjust sub-models, grams & price vs. avg right on each card',
    'อื่นๆ (พิมพ์ชื่อยี่ห้อเอง)': 'Other (Custom Brand)',
    '+ เพิ่มยี่ห้อ': '+ Add Brand',
    'สารานุกรมมัทฉะญี่ปุ่น & รุ่นยอดนิยม (9 แบรนด์ • 52 รุ่น)': 'Japanese Matcha Encyclopedia (9 Houses • 52 Models)',
    'ค้นหาตามชื่อรุ่น แหล่งปลูก ระดับชา หรือโทนรสชาติ — กดใส่ Wishlist หรือเพิ่มเข้าคลังได้ทันที': 'Filter by house, origin, grade or flavor profile — add straight to Wishlist or Stock',
    'ทุกแบรนด์ (9 แบรนด์)': 'All Houses (9)',
    'ทุกแหล่ง': 'All Origins',
    'ทุกโทนรส': 'All Flavors',
    '🌿 อูมามิ': '🌿 Umami',
    '🥜 ถั่ว / นัตตี้': '🥜 Nutty',
    '🥛 ครีมมี่นุ่ม': '🥛 Creamy',
    '🍯 หวานละมุน': '🍯 Sweet',
    '🧊 เหมาะลาเต้': '🧊 Latte-Ready',
    '✨ สดชื่น': '✨ Refreshing',

    // Strategy & Cost Settings
    'โปรไฟล์สตูดิโอ & สูตรคำนวณต้นทุน': 'Studio Profile & Cost Formula',
    'ชื่อสตูดิโอ / เจ้าของพอร์ต (แสดงบนแถบข้างและภาพ PNG)': 'Studio / Owner Name (Shown on Sidebar & PNG Cards)',
    'ผงมัทฉะต่อแก้ว (g)': 'Matcha per Cup (g)',
    'ดื่มเฉลี่ยกี่แก้ว/วัน (1, 1.5, 2)': 'Avg Cups / Day (1, 1.5, 2)',
    'ค่านม & น้ำแข็ง Latte (฿)': 'Latte Milk & Ice Cost (฿)',
    'ค่าน้ำมะพร้าว (฿)': 'Coconut Water Cost (฿)',
    'ราคาคาเฟ่ต่ำสุด (฿)': 'Cafe Min Price (฿)',
    'ราคาคาเฟ่สูงสุด (฿)': 'Cafe Max Price (฿)',
    'เพดานคาเฟอีน/วัน (mg)': 'Daily Caffeine Limit (mg)',
    'เวลาชงแก้วสุดท้าย (น.)': 'Last Brew Cutoff Hour',
    'เกณฑ์เตือนซื้อเพิ่ม (g)': 'Low-Stock Alert (g)',
    'โควตากระปุกที่เปิดพร้อมกันสูงสุด': 'Max Simultaneous Open Tins',
    'บันทึกสูตรคำนวณ': 'Save Settings',
    'วิเคราะห์ช่องทางซื้อ & แหล่งปลูก': 'Channel & Origin Analytics',
    'สัดส่วนแหล่งปลูก (Origin Profile)': 'Origin Profile Mix',
    'โน้ตกลยุทธ์ & ข้อค้นพบส่วนตัว': 'Strategy Notes & Takeaways',
    '+ เพิ่มโน้ต': '+ Add Note',
    'ซิงค์ข้อมูลข้ามมือถือ–คอม (Cloud Sync — Supabase)': 'Cross-Device Cloud Sync (Supabase)',
    'ค่าเริ่มต้นเก็บข้อมูลส่วนตัวในเครื่อง 100% — มีระบบตรวจเวลาชนกันก่อน Push และยืนยันก่อน Pull ทับเครื่อง': '100% private local storage by default — optional conflict-safe Supabase sync',
    'ยังไม่เคยซิงค์กับ Cloud': 'Never synced to cloud',
    'ยังไม่มีประวัติการชงให้ส่งออกครับ': 'No brew logs to export yet',
    'คัดลอกอัตโนมัติไม่ได้ กรุณาเลือกข้อความเพื่อคัดลอก': 'Auto-copy unavailable — please select text to copy',
    'ส่งขึ้น Cloud ไม่สำเร็จ': 'Cloud push failed',
    'Matcha Deal ใหม่': 'New Matcha Deal',
    'บันทึกการเชื่อมต่อ': 'Save Connection',
    '☁️ ส่งข้อมูลขึ้น Cloud': '☁️ Push to Cloud',
    '⬇️ ดึงข้อมูลจาก Cloud': '⬇️ Pull from Cloud',
    'ดูคำสั่ง SQL สร้างตารางบน Supabase & คำแนะนำความปลอดภัย': 'View Supabase SQL Table Setup & Security Notes',
    'คัดลอก SQL': 'Copy SQL',
    'จัดการข้อมูลคลัง (เริ่มใหม่เปล่า / ชุดตัวอย่าง)': 'Workspace Data (Reset / Sample Portfolio)',
    'ข้อมูลของแต่ละคนเก็บแยกในเครื่องตัวเอง 100% — เลือกล้างเป็นคลังเปล่า หรือโหลดชุดตัวอย่าง 12 แบรนด์ได้ตลอดเวลา': 'All data stays 100% private on each device — reset to empty or load 12 sample brands anytime',
    '✨ ล้างคลังเป็น 0 (เริ่มใหม่)': '✨ Reset to Empty (0 Tins)',
    'โหลดชุดตัวอย่าง 12 แบรนด์': 'Load 12-Brand Sample',
    '📑 ส่งออกตารางคลัง (Excel/CSV)': '📑 Export Stock (Excel/CSV)',
    'ส่งออกประวัติชงเป็นไฟล์ Excel / CSV': 'Export Brew History to Excel / CSV',

    // Modals (Quick Brew, Add/Edit Matcha, Recipe, Restock, Calendar, Export Studio, Install, Welcome, Mood Picker)
    '🍵 บันทึกชงแก้วนี้': '🍵 Log This Brew',
    'เลือกกระปุกมัทฉะ': 'Select Matcha Tin',
    'เมนูที่ชง (คำนวณต้นทุนตามเมนูจริง)': 'Drink Menu (Exact Cost Calculated)',
    'ปริมาณผงต่อแก้ว (กรัม)': 'Powder per Cup (g)',
    'จำนวนแก้ว': 'Cups',
    'วันที่ชง (ลงย้อนหลังได้)': 'Brew Date (Backdate OK)',
    'ยกเลิก': 'Cancel',
    'ยืนยันตัดสต็อก': 'Confirm & Deduct',
    'เพิ่มมัทฉะเข้าพอร์ต': 'Add Matcha to Stock',
    'ชื่อแบรนด์ / รุ่น *': 'Brand / Model Name *',
    'ปริมาณรับเข้าเริ่มต้น (กรัม) *': 'Initial Grams *',
    'ปริมาณคงเหลือ (กรัม) *': 'Remaining Grams *',
    'ยอดจ่ายจริงสุทธิ (บาท) *': 'Net Paid (THB) *',
    'แหล่งปลูก / ช่องทาง': 'Origin / Channel',
    'วันหมดอายุ (BBF)': 'Best Before Date (BBF)',
    'สถานะกระปุก': 'Tin Status',
    '🧊 ยังไม่เปิด (ช่องฟรีซ • เก็บได้ 1 ปี)': '🧊 Sealed (Freezer • 1 yr)',
    '❄️ ยังไม่เปิด (ตู้เย็นธรรมดา)': '❄️ Sealed (Fridge)',
    '🟢 กำลังเปิดชิม (ตู้เย็นธรรมดา • 1–2 เดือน)': '🟢 Opened (Fridge • 1–2 mo)',
    '⚪ หมดแล้ว': '⚪ Empty',
    'หมายเหตุ': 'Notes',
    'บันทึกข้อมูล': 'Save',
    'เลิกทำ': 'Undo',
    'เพิ่มสูตรชงส่วนตัว': 'Add Custom Recipe',
    'ชื่อสูตร *': 'Recipe Name *',
    'หมวดหมู่': 'Category',
    'ผงมัทฉะ (g)': 'Matcha (g)',
    'อุณหภูมิ': 'Temp',
    'เวลาตีชา (วินาที)': 'Whisk Time (sec)',
    'ขั้นตอนการชง (แยกบรรทัดละ 1 ขั้น)': 'Brew Steps (1 step per line)',
    'บันทึกสูตร': 'Save Recipe',
    'ยืนยัน': 'Confirm',
    '📦 เติมสต็อก (Restock ล็อตใหม่)': '📦 Restock New Lot',
    'น้ำหนักที่ซื้อเพิ่ม (กรัม) *': 'Added Grams *',
    'ยอดจ่ายสุทธิรอบนี้ (บาท) *': 'Lot Net Paid (THB) *',
    'BBF ล็อตใหม่': 'New Lot BBF',
    'หมายเหตุ (เช่น โค้ดลด / ร้านที่ซื้อ)': 'Note (e.g. Coupon / Shop)',
    'ยืนยันเติมสต็อก': 'Confirm Restock',
    'ประวัติราคาซื้อแต่ละรอบ': 'Purchase Price History',
    '📸 การ์ดลง IG Story & แชร์เพื่อน': '📸 IG Story & Share Cards',
    '🧾 ใบเสร็จ': '🧾 Receipt',
    '📦 คลัง & สถิติ': '📦 Stock',
    '✨ Persona': '✨ Persona',
    '⭐ รีวิว': '⭐ Review',
    '⭐ รีวิวกระปุก': '⭐ Review',
    '📖 นิตยสาร': '📖 Magazine',
    '📸 การ์ดสรุปคลัง & สถิติ': '📸 Stock & Stats Card',
    'เลือกกระปุกที่จะรีวิว:': 'Tin to Review:',
    '📷 ใช้รูปแก้วที่ชงเองเป็นพื้นหลัง': '📷 Use My Cup Photo as Backdrop',
    'ใช้รูปเดิม': 'Reset Photo',
    '📤 บันทึก / แชร์ลง IG': '📤 Save / Share to IG',
    '⬇️ ดาวน์โหลด PNG': '⬇️ Download PNG',
    '📲 เพิ่มเป็นแอปบนหน้าจอมือถือ': '📲 Install as Mobile App',
    '🍎 สำหรับ iPhone / iPad (Safari)': '🍎 For iPhone / iPad (Safari)',
    '🤖 สำหรับ Android (Chrome)': '🤖 For Android (Chrome)',
    '⬇️ ติดตั้งแอปทันที': '⬇️ Install App Now',
    'เข้าใจแล้ว': 'Got It',
    '📅 บันทึกการชงวันที่': '📅 Brew Log for Date',
    'รายการที่ชงในวันนี้': 'Brews on This Day',
    '+ เพิ่มแก้วในวันนี้ (บันทึกแก้วที่ 2 หรือย้อนหลัง)': '+ Add Cup on This Day (2nd Cup or Backfill)',
    'มัทฉะที่ใช้': 'Matcha Tin',
    'เมนู': 'Drink',
    'กรัม/แก้ว': 'g / Cup',
    'กี่แก้ว': 'Cups',
    '+ บันทึกลงปฏิทินวันนี้': '+ Save to This Date',
    'จัดการคลังมัทฉะส่วนตัว คำนวณต้นทุนต่อแก้ว จับเวลาตีชา & เช็กดีลก่อนกดซื้อ': 'Personal matcha inventory, cup cost calculator, Chasen timer & deal checker',
    '🔒 ข้อมูลเก็บแยกในเครื่องคุณ 100% ไม่ปนกับเพื่อน': '🔒 100% private local storage on your device',
    'ตั้งชื่อสตูดิโอของคุณ (แก้ไขทีหลังได้)': 'Name your Matcha Studio (editable anytime)',
    '✨ เริ่มคลังเปล่าของฉัน (แนะนำ)': '✨ Start My Empty Stash (Recommended)',
    'เริ่มจาก 0 กระปุก พร้อมสูตรชง 9 เมนูและแคตตาล็อกแบรนด์ญี่ปุ่น 52 รุ่น': 'Start with 0 tins + 9 recipes & 52 Japanese matcha models',
    '🍵 ลองเล่นด้วยพอร์ตตัวอย่าง (12 แบรนด์)': '🍵 Explore Demo Portfolio (12 Brands)',
    'ดูตัวอย่างกราฟ ต้นทุน และคิว BBF ก่อน — กดล้างเริ่มคลังจริงทีหลังได้ในคลิกเดียว': 'Preview charts, costs & BBF queue — reset to your own stash in 1 tap',
    'เลือกอารมณ์ตอนนี้ แล้วให้ระบบสุ่มกระปุกที่ลงตัวที่สุดจากคลังคุณ': 'Pick your vibe and we will draw the best match from your stash',
    '🎲 สุ่มให้เลย': '🎲 Surprise Me',
    '⏰ เคลียร์คิว BBF': '⏰ Clear BBF Queue',
    '🥜 นัตตี้ละมุน': '🥜 Nutty Creamy',
    '🌿 อูมามิสดใส': '🌿 Pure Umami',
    '💸 ประหยัดสุดประจำวัน': '💸 Best Daily Value',
    '🔄 สุ่มตัวอื่น': '🔄 Spin Again',
    '🍵 ชงแก้วนี้เลย!': '🍵 Brew This Now!',

    // Placeholders
    'ค้นหาแบรนด์ แหล่งปลูก หรือหมายเหตุ...': 'Search brand, origin or notes...',
    'ค้นหา เช่น Wako, Sayaka, Narino, ถั่ว, ลาเต้...': 'Search Wako, Sayaka, Narino, nutty, latte...',
    'เช่น หอมถั่วคั่ว ไม่ขมติดลิ้น': 'e.g. Toasted hazelnut aroma, zero bitterness',
    'เช่น สีเขียวสด ฟองละเอียด ตีเย็น 40 วิ': 'e.g. Vibrant emerald, fine microfoam, cold-whisked 40s',
    'พิมพ์ชื่อยี่ห้อเอง...': 'Enter brand name...',
    'กรัม (g)': 'Grams (g)',
    'ราคา (บาท)': 'Price (THB)',
    'ลิงก์ร้าน https://...': 'Shop link https://...',
    'โค้ดส่วนลด / ของแถม': 'Coupon / bonus notes',
    'เพิ่มโน้ตส่วนตัว...': 'Add personal strategy note...',
    'Sync Key ส่วนตัว (ควรตั้งให้เดายาก)': 'Private Sync Key (use a random secret)',
    'เช่น MY MATCHA หรือ MINT TEA BAR': 'e.g. MY MATCHA or MINT TEA BAR',
    'เช่น EVE MATCHA หรือ MINT TEA BAR': 'e.g. EVE MATCHA or MINT TEA BAR',
    'เช่น Peace Matcha Plus': 'e.g. Marukyu Aoarashi',
    'เช่น Marukyu Aoarashi 40g': 'e.g. Marukyu Aoarashi 40g',
    'เช่น Oat Milk Matcha': 'e.g. Oat Milk Matcha',
    'เช่น 80°C หรือ นมเย็น': 'e.g. 80°C or Cold Milk',
    'เช่น Shopee 12.12 ลดเพิ่ม 25%': 'e.g. Shopee 12.12 25% off',
    'ร่อนผงมัทฉะ 4g\nเติมน้ำ 80°C แล้วตี 30 วิ': 'Sift 4g matcha\nAdd 80°C water & whisk 30s',

    // Dynamic Spotlight, Greeting & Caffeine
    '🌅 เช้าสดชื่น • เวลาทองของ Usucha & Latte': '🌅 Fresh Morning • Prime Time for Usucha & Latte',
    '☀️ บ่ายสบายๆ • ชงเติมโฟกัสสงบได้อีกแก้ว': '☀️ Calm Afternoon • Perfect for a Focus Cup',
    '🌙 ช่วงเย็น • แนะนำระวังคาเฟอีนก่อนนอน': '🌙 Evening • Watch Caffeine Before Bed',
    '✨ กระปุกหลักที่เปิดอยู่': '✨ Active Opened Tin',
    '🍵 ชงตัวนี้เลย': '🍵 Brew This',
    '📅 คิวเปิดถัดไป (BBF ใกล้สุด)': '📅 Next to Open (Earliest BBF)',
    'กำลังเปิดชิมอยู่ ควรดื่มให้ทันความสด': 'Currently open — enjoy while peak fresh',
    'ยังไม่มีกระปุกเปิด เลือกตัวที่พร้อมชงที่สุด': 'No opened tin yet — best tin ready to brew',
    '🟡 ใกล้เพดานวันนี้': '🟡 Near Daily Limit',
    '🟡 เลยเวลาแนะนำ (ระวังนอนหลับยาก)': '🟡 Past Cutoff Hour',
    '🔴 ถึงเพดานคาเฟอีนวันนี้แล้ว': '🔴 Daily Caffeine Cap Reached',

    // Inventory Inline Labels & Dynamic Fragments
    'รับเข้า': 'In',
    '• ชงไป': '• Used',
    '• เหลือ': '• Left',
    'ชงไป': 'Used',
    'เหลือ': 'Left',
    'ซื้อเพิ่ม / ดูประวัติราคา': 'Restock / Price History',
    'เพิ่มเตือนความสด/BBF ลงปฏิทิน iPhone': 'Add BBF/Freshness Alert to Apple Calendar',
    'แก้ไขข้อมูลมัทฉะ': 'Edit Matcha Tin',
    'แก้ไขสูตรชง': 'Edit Recipe',
    'ล็อตตั้งต้น': 'Initial Lot',
    '⚪ ราคาเท่าเดิม': '⚪ Same Price',
    'ลบรายการชง': 'Delete Brew Log',
    'ลบรายการและคืนกรัม': 'Delete & Restore Grams',
    'ย่อเหลือ 10 รายการล่าสุด': 'Show Latest 10',

    // Recipe Detail & 9 Default Recipes + Steps
    'ผงชา': 'Matcha',
    'น้ำตีชา': 'Water',
    'เวลาตี': 'Whisk',
    'แชร์สูตร': 'Share',
    'แก้ไข': 'Edit',
    'ขั้นตอนการชง': 'Brewing Steps',
    'จับคู่ชงกับมัทฉะในคลังของคุณ': 'Pair with Matcha in Your Stock',
    'สต็อกไม่พอสำหรับสูตรนี้': 'Not enough stock for this recipe',
    'ไม่พบมัทฉะที่พร้อมชง': 'No matcha available to brew',
    'สูตรในคลัง': 'Saved Recipes',
    'นมเย็น': 'Cold Milk',
    'ชงใส (ไม่ผสมนม)': 'Pure Usucha (No Milk)',
    'ฐานเครื่องดื่ม': 'Drink Base',
    'ยูซุ + โซดา/โทนิค': 'Yuzu + Soda / Tonic',
    'Usucha (ชงใสดั้งเดิม)': 'Usucha (Classic Thin Tea)',
    'Koicha (ชงข้นพิธีการ)': 'Koicha (Ceremonial Thick Tea)',
    'Iced Matcha Latte (ลาเต้เย็นมาตรฐานคาเฟ่)': 'Iced Matcha Latte (Cafe Standard)',
    'Cold-Whisked Matcha Latte (ตีเย็นไม่ใช้น้ำร้อน)': 'Cold-Whisked Matcha Latte',
    'Coconut Matcha (มัทฉะน้ำมะพร้าวแยกชั้น)': 'Layered Coconut Matcha',
    'Coconut Cloud / Einspanner (ครีมคลาวด์)': 'Coconut Cloud / Einspanner',
    'Yuzu Matcha Tonic (ยูซุมัทฉะโทนิคซ่า)': 'Yuzu Matcha Tonic',
    'Strawberry Matcha Latte (สตรอว์เบอร์รีมัทฉะ)': 'Strawberry Matcha Latte',
    'Dirty Matcha (มัทฉะเอสเปรสโซ่)': 'Dirty Matcha (Espresso Shot)',
    'Matcha Latte (นมสด)': 'Matcha Latte (Fresh Milk)',
    'Coconut Matcha (น้ำมะพร้าว)': 'Coconut Matcha',
    'ร่อนผงมัทฉะ 2g ลงชาม Chawan': 'Sift 2g matcha into your Chawan bowl',
    'เติมน้ำอุ่น 80°C ปริมาณ 75ml': 'Pour 75ml of 80°C warm water',
    'ตีด้วย Chasen รูปตัว W/M เร็วๆ 25 วินาทีจนเกิดโฟมละเอียด': 'Whisk briskly in W/M motion for 25s until fine microfoam forms',
    'ยกดื่มทันทีเพื่อรับกลิ่นและอูมามิเต็มที่': 'Drink immediately to enjoy peak aroma & umami',
    'ร่อนผงมัทฉะเกรดพิธีการ 4g': 'Sift 4g ceremonial-grade matcha',
    'เติมน้ำ 78°C เพียง 30ml': 'Add just 30ml of 78°C water',
    'คนนวดช้าๆ ให้เนื้อเนียนข้นเหมือนช็อกโกแลตละลาย (ไม่ตีให้เกิดฟอง)': 'Knead slowly until glossy like melted chocolate (no foam)',
    'ร่อนมัทฉะ 4g ตีกับน้ำ 80°C 35ml นาน 30 วินาที': 'Sift 4g matcha & whisk with 35ml 80°C water for 30s',
    'ใส่น้ำแข็งเต็มแก้ว เทส่วนผสมนมสด 120–140ml': 'Fill glass with ice & pour 120–140ml fresh milk',
    'ค่อยๆ รินช็อตมัทฉะด้านบนเพื่อแยกชั้นสวย': 'Slowly pour matcha shot on top for clean layering',
    'ร่อนผงมัทฉะ 3g ลงชามแห้ง': 'Sift 3g matcha into a dry bowl',
    'เติมนมเย็น 40ml แล้วตีด้วย Chasen 40 วินาที (ลดความขมและดึงความนุ่ม)': 'Add 40ml cold milk & whisk 40s (reduces bitterness, boosts creaminess)',
    'เทลงแก้วน้ำแข็งที่มีนมอีก 100ml': 'Pour over ice with another 100ml cold milk',
    'ตีผงมัทฉะ 4g กับน้ำอุ่น 35ml ให้เข้มข้น': 'Whisk 4g matcha with 35ml warm water until rich',
    'เทน้ำมะพร้าวน้ำหอมสด 150ml ลงแก้วน้ำแข็ง': 'Pour 150ml chilled fresh coconut water over ice',
    'รินช็อตมัทฉะช้าๆ บนน้ำแข็งเพื่อแยกชั้นสีเขียว-ใส': 'Pour matcha slowly over ice cubes for emerald layering',
    'ตีผงมัทฉะ 4g กับน้ำอุ่น 20ml พักไว้': 'Whisk 4g matcha with 20ml warm water and set aside',
    'ตีวิปครีม+นมเย็นเล็กน้อยกับมัทฉะจนฟูเป็นครีม': 'Whip heavy cream + cold milk with matcha into a soft cloud',
    'เททับบนน้ำมะพร้าวสดเย็นจัด': 'Spoon gently over ice-cold fresh coconut water',
    'ใส่ไซรัปยูซุ 25ml ลงก้นแก้วตามด้วยน้ำแข็งและโทนิค 120ml': 'Add 25ml yuzu syrup, ice & 120ml tonic water',
    'ตีมัทฉะ 3g กับน้ำ 30ml แล้วรินท็อปด้านบนเบาๆ': 'Whisk 3g matcha with 30ml water and float gently on top',
    'ใส่ซอสสตรอว์เบอร์รี 30ml ก้นแก้ว ตามด้วยน้ำแข็งและนม 120ml': 'Layer 30ml strawberry puree, ice & 120ml milk',
    'ตีมัทฉะ 3g กับน้ำ 40ml รินปิดชั้นบนสุดเป็น 3 สี': 'Whisk 3g matcha with 40ml water and top for 3-color layers',
    'ชงมัทฉะ 3g + น้ำ 40ml เทผสมนม 120ml บนน้ำแข็ง': 'Whisk 3g matcha + 40ml water and pour with 120ml milk over ice',
    'ท็อปด้วยเอสเปรสโซ่ 1 ช็อตด้านบน': 'Top with 1 freshly pulled espresso shot',
    'ร่อนผงมัทฉะแล้วตีกับน้ำอุ่น 30 วินาที': 'Sift matcha and whisk with warm water for 30s',

    // Brew Ratio Tips & Brew Mood Picker
    'ร่อนผงก่อนตีเสมอ ใช้น้ำ 80°C เพื่อดึงความหวานอูมามิโดยไม่ขม': 'Always sift first; use 80°C water to unlock umami sweetness without bitterness.',
    'เทนมสดเย็นจัดบนน้ำแข็งก่อน แล้วรินช็อตมัทฉะช้าๆ ด้านบนเพื่อแยกชั้นสวย': 'Pour chilled milk over ice first, then slowly float matcha on top for clean layers.',
    'นมโอ๊ตมีความหวานธรรมชาติ แนะนำใช้ชาโทนถั่ว (Yame) หรือตีเย็นด้วยนมโอ๊ต 40ml': 'Oat milk adds natural sweetness — pairs best with nutty Yame or cold-whisked in 40ml oat milk.',
    'ใช้น้ำมะพร้าวน้ำหอมแช่เย็นจัด รินช็อตมัทฉะบนก้อนน้ำแข็งจะแยกชั้นสีเขียว-ใสชัด': 'Use ice-cold aromatic coconut water; pour shot onto an ice cube for crisp emerald separation.',
    'ใส่ไซรัปยูซุ 20–25ml ก้นแก้ว + น้ำแข็ง + โซดา/โทนิค แล้วค่อยท็อปมัทฉะเบาๆ': 'Add 20–25ml yuzu syrup + ice + soda/tonic, then float whisked matcha gently on top.',
    'โทนถั่วนัตตี้จาก Yame ตัดกับนมสดได้นุ่มละมุน': 'Toasted nutty Yame notes blend seamlessly with fresh milk',
    'โทน Uji เด่นอูมามิ เหมาะชงใสรับกลิ่นเต็มที่': 'Uji umami profile — shines when whisked pure as Usucha',
    'บอดี้ชัดคุ้มค่า เข้ากับน้ำมะพร้าวน้ำหอมสด': 'Bold daily value — pairs refreshingly with chilled coconut water',

    // Tasting Axes, Wishlist, Photo Journal, Calendar Day & Strategy Default Notes
    'Aroma (กลิ่นหอม)': 'Aroma',
    'Umami (อูมามิ)': 'Umami',
    'Sweetness (ความหวาน)': 'Sweetness',
    'Bitterness (ความขม — ยิ่งน้อยยิ่งนุ่ม)': 'Bitterness (Lower = Smoother)',
    'Aftertaste (อาฟเตอร์เทสต์)': 'Aftertaste',
    'ระบุรุ่นย่อยทีหลัง...': 'Pick sub-model later...',
    'เทียบพอร์ต': 'vs. Avg',
    'เปิดลิงก์ร้าน ↗': 'Open Shop ↗',
    'ยังไม่ใส่ราคา': 'No price yet',
    'แบรนด์กำหนดเอง': 'Custom Brand',
    'ยังไม่มีรายการในลิสต์อยากลอง': 'No items in your wishlist yet',
    'ไม่พบรุ่นมัทฉะตามตัวกรองที่เลือก': 'No matcha models match your filters',
    '📝 บันทึกเฉพาะปฏิทิน (ไม่ตัดสต็อก / คาเฟ่)': '📝 Calendar Only (No Stock Deduct / Cafe)',
    'วันนี้ยังไม่ได้บันทึกการชง — เพิ่มแก้วด้านล่างได้เลย': 'No brews logged on this date — add a cup below',
    'มัทฉะนอกคลัง / คาเฟ่': 'External / Cafe Matcha',
    'ยังไม่มีรายการชงออก — แตะปุ่ม': 'No brew logs yet — tap',
    'บนการ์ดเพื่อเริ่มบันทึกได้เลย': 'on any card to start logging',
    'ยังไม่มีภาพบันทึกแก้วที่ชง — กด': 'No cup photos yet — tap',
    'เพื่อเริ่มเก็บเทียบสีชาได้เลย (เก็บบน IndexedDB แยกจากคลัง ไม่กินโควตา)': 'to start your Matcha Photo Journal (stored in IndexedDB)',
    '☁️ พร้อมซิงค์': '☁️ Ready to Sync',
    'Shopee คุ้มกว่า TikTok Shop เฉลี่ย ~฿5/กรัม เพราะใช้โค้ดส่วนลดร่วมกับคอยน์ได้มากกว่า': 'Shopee averages ~฿5/g cheaper than TikTok Shop when stacking coupons & coins',
    'พอร์ตเอนเอียงไปทาง Yame (55%) โทนถั่วนัตตี้ เหมาะกับลาเต้มาก': 'Portfolio leans Yame (55%) — toasted nutty profile ideal for daily lattes',
    'ชงเองประหยัดกว่าคาเฟ่เฉลี่ย ฿75 – ฿125 ต่อแก้ว': 'Home-whisked matcha saves ฿75 – ฿125 per cup compared to cafes',
    'ยังไม่เปิดเก็บช่องฟรีซได้ 1 ปี (พักให้หายเย็นก่อนเปิด) • เปิดแล้วเก็บตู้เย็นธรรมดาได้ 1–2 เดือน': 'Sealed in freezer lasts 1 yr (thaw before opening) • Opened in fridge stays fresh 1–2 mo',
    'เลือก "ตัวที่ 2" ในช่องด้านบน หรือกดปุ่ม "🔀 จับคู่เทียบให้เลย"': 'Pick Matcha #2 above or tap "🔀 Auto-Pair Compare"',
    'ระบบจะเทียบต้นทุนต่อกรัม ราคาลาเต้ คะแนนชิม 5 ด้าน และสรุปตัวที่คุ้มค่าที่สุดให้ทันที': 'Instantly compares cost/g, latte cost, 5-axis scores & flavor-per-baht value',
    'เงินประหยัดสะสมจากการชงเอง': 'Total Home-Brew Cafe Savings',
    'ดูทั้งหมด': 'Show All',
    'น้ำตีชา (': 'Whisk Water (',
    'ตั้ง Sync Key ให้สุ่มยาวๆ (เช่น UUID) และรัน SQL นี้ใน Supabase SQL Editor:': 'Use a long random Sync Key (e.g. UUID) and run this SQL in Supabase SQL Editor:',
    'บน iPhone:': 'On iPhone:',
    'กด': 'Tap',
    '"บันทึก / แชร์ลง IG"': '"Save / Share to IG"',
    'แล้วเลือก': 'then pick',
    'หรือ': 'or',
    'แตะค้างที่รูปด้านบน': 'long-press the image above',
    'บันทึกลงรูปภาพ': 'Save to Photos',
    'เปิดเว็บนี้ด้วยเบราว์เซอร์': 'Open this site in',
    'แตะปุ่ม': 'Tap the',
    'แชร์ (Share ⬆️)': 'Share (⬆️)',
    'ด้านล่างหน้าจอ': 'button at the bottom',
    'เลื่อนลงแล้วเลือก': 'Scroll down and choose',
    'เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)': 'Add to Home Screen',
    'แตะ': 'Tap',
    'เพิ่ม (Add)': 'Add',
    '— ไอคอน Matcha จะขึ้นเหมือนแอปจริงและเปิดใช้แบบ Offline ได้!': '— the Matcha icon will launch like a native app & work offline!',
    'แตะเมนูจุด 3 จุดมุมขวาบน แล้วเลือก': 'Tap the 3-dot menu at the top right and select',
    'ติดตั้งแอป (Install app)': 'Install app',
    'หรือกดปุ่มด้านล่างถ้าเบราว์เซอร์รองรับ': 'or tap the button below if supported',

    // Deal Checker Verdicts, Engine Labels, Stamp Descriptions & Modals
    'ราคาปกติ': 'Fair Price',
    'กรอกน้ำหนัก': 'Enter Weight',
    'คุ้มมาก! น่ากด': 'Great Deal! Buy Now',
    'สูงกว่าค่าเฉลี่ยพอร์ต': 'Above Portfolio Avg',
    'ล็อตแรก': 'First Lot',
    'สุ่มจากคลังพร้อมชงของคุณวันนี้ ✨': 'Random pick from your ready stash ✨',
    '⚖️ คะแนนความคุ้มค่าต่อรสชาติเท่ากันเป๊ะ!': '⚖️ Exact tie on flavor-per-baht value!',
    'บันทึกชงมัทฉะแก้วแรก': 'Log your very first matcha cup',
    'ชงต่อเนื่อง 7 วันติด': 'Brew 7 consecutive days',
    'ประหยัดกว่าคาเฟ่สะสม ฿1,000': 'Save ฿1,000 total vs cafes',
    'ประหยัดกว่าคาเฟ่สะสม ฿5,000': 'Save ฿5,000 total vs cafes',
    'สะสมครบทั้งแหล่ง Uji & Yame': 'Collect both Uji & Yame origins',
    'ให้คะแนนชิม 5 ด้านครบ 3 แบรนด์': 'Rate 5-axis tasting for 3 brands',
    'สะสมมัทฉะในคลัง 5 แบรนด์ขึ้นไป': 'Collect 5+ matcha brands in vault',
    'คุมเปิดไม่เกิน 2 กระปุก & แช่ฟรีซ': 'Keep ≤2 open tins & store in freezer',

    // Empty State Spotlight, Brew Activity, Mood Picker, Wishlist, Encyclopedia & Modals
    'เริ่มต้นคลังมัทฉะส่วนตัวของคุณ 🍵': 'Start Your Personal Matcha Vault 🍵',
    'เพิ่มมัทฉะกระปุกแรกเพื่อเริ่มคำนวณต้นทุนต่อแก้ว ติดตามความสด BBF และดูกราฟพอร์ต': 'Add your first matcha tin to track cup cost, BBF freshness & portfolio charts',
    '+ เพิ่มมัทฉะกระปุกแรก': '+ Add Your First Tin',
    '🍵 ลองพอร์ตตัวอย่าง': '🍵 Try Demo Portfolio',
    'ไม่ได้ชง': 'No brew',
    'ชงบ่อยสุด:': 'Top brewed:',
    'คืนกรัม': 'Restore g',
    'ไม่มีมัทฉะคงเหลือเพียงพอในคลัง': 'No matcha with enough grams in stock',
    'ลบรูป': 'Delete Photo',
    'รุ่นย่อย (เลือกทีหลังได้)': 'Sub-Model (Pick Anytime)',
    '— ยังไม่ระบุรุ่น —': '— Select Model —',
    'น้ำหนัก (g)': 'Weight (g)',
    'น้ำหนัก (กรัม)': 'Weight (g)',
    'ใส่ราคา': 'Add Price',
    '🛒 ซื้อแล้ว ย้ายเข้าคลัง': '🛒 Bought — Move to Stock',
    '❤️ ใส่ Wishlist': '❤️ Wishlist',
    '+ เข้าคลังเลย': '+ Add Stock',
    'ประหยัด ~': 'Save ~',
    'คงเหลือ:': 'Remaining:',
    'คงเหลือรวม:': 'Total Left:',
    'ล็อตใหม่:': 'New Lot:',
    'ต้นทุนเฉลี่ยใหม่:': 'New Avg Cost:',
    'กรอกน้ำหนักที่ซื้อเพิ่ม': 'Enter added grams',
    '+1 แก้ว': '+1 Cup',
    'เพิ่มแก้วที่ซ้ำกันอีก 1 แก้ว': 'Duplicate +1 cup',
    'นมวัวสด': 'Fresh Milk',
    'นมโอ๊ต': 'Oat Milk',
    'น้ำมะพร้าว': 'Coconut Water',
    'ยูซุโซดา': 'Yuzu Soda',
    '— ยังไม่มีมัทฉะในคลัง —': '— No Matcha in Stock —',
    'ควรสำรองข้อมูล (.json)': 'Backup recommended (.json)',
    'สลับภาษา ไทย / English': 'Switch Language (TH / EN)',
    'สลับโหมดมืด/สว่าง': 'Toggle Dark / Light Mode',
    'ยังไม่มีรายการชงออก — แตะปุ่ม "🍵 ชงแก้วนี้" บนการ์ดเพื่อเริ่มบันทึกได้เลย': 'No brews logged yet — tap "🍵 Brew Cup" on any tin card to start',
    'ยังไม่มีภาพบันทึกแก้วที่ชง — กด "📷 เพิ่มรูปแก้วนี้" เพื่อเริ่มเก็บเทียบสีชาได้เลย (เก็บบน IndexedDB แยกจากคลัง ไม่กินโควตา)': 'No cup photos yet — tap "📷 Add Cup Photo" to start your Matcha Photo Journal',
    'ยังไม่มีมัทฉะคงเหลือในคลัง — กด "+ เพิ่มมัทฉะ" เพื่อเริ่มสะสมคลังก่อนนะครับ 🍵': 'No remaining matcha in stock — tap "+ Add Matcha" to add your first tin 🍵',

    // Common Toasts & Confirm Dialogs
    'บันทึกตัวโปรดเรียบร้อยแล้ว': 'Favorites saved!',
    'บันทึกภาพแก้วมัทฉะเรียบร้อยแล้ว!': 'Matcha cup photo saved!',
    'ลบรูปเรียบร้อยแล้ว': 'Photo deleted',
    'อัปเดตสูตรคำนวณต้นทุนทั้งแอปเรียบร้อยแล้ว': 'Cost formula updated across the app!',
    'ดาวน์โหลดไฟล์สำรองข้อมูล (.json) เรียบร้อยแล้ว': 'Backup file (.json) downloaded!',
    'กู้คืนข้อมูลคลังมัทฉะเรียบร้อยแล้ว!': 'Matcha vault restored from backup!',
    'ไฟล์สำรองไม่ถูกต้อง กรุณาเลือกไฟล์ .json ของ EVE Matcha': 'Invalid backup file — please choose an EVE Matcha .json file',
    'ยืนยันโหลดพอร์ตตัวอย่าง 12 แบรนด์ (ข้อมูลปัจจุบันในเครื่องจะถูกแทนที่)?': 'Load 12-brand demo portfolio? (Your current local data will be replaced)',
    'โหลดพอร์ตตัวอย่าง 12 แบรนด์เรียบร้อยแล้ว': '12-brand demo portfolio loaded!',
    'โหลดพอร์ตตัวอย่าง 12 แบรนด์แล้ว — ลองเล่นดูได้เลย!': '12-brand demo loaded — explore all tabs!',
    'เปิดโหมดลองเล่นพอร์ตตัวอย่าง 12 แบรนด์แล้ว — ลองกดดูทุกแท็บได้เลย!': 'Demo mode active (12 brands) — feel free to explore!',
    'ล้างคลังมัทฉะเป็น 0 เพื่อเริ่มจดคลังส่วนตัวของคุณเองใช่ไหม? (สูตรชง 9 เมนูจะยังอยู่ครบ)': 'Reset inventory to 0 tins to start your own vault? (Your 9 recipes stay intact)',
    'คัดลอกลิงก์แชร์ให้เพื่อนเรียบร้อยแล้ว! ส่งทาง LINE/DM ได้เลย 🍵': 'App link copied! Share with your matcha friends 🍵',
    'คัดลอกสูตรชงพร้อมส่งให้เพื่อนแล้ว! 🍵': 'Recipe copied & ready to share! 🍵',
    'คัดลอกคำสั่ง SQL แล้ว!': 'SQL copied to clipboard!',
    'คัดลอกไม่สำเร็จ': 'Copy failed',
    'ครบเวลาตีชาแล้ว! พร้อมเสิร์ฟ 🍵': 'Whisk timer done! Ready to serve 🍵',
    'กระปุกนี้หมดแล้วครับ': 'This tin is empty',
    'ไม่มีมัทฉะคงเหลือในคลังแล้วครับ': 'No remaining matcha in stock',
    'ต้องมีมัทฉะอย่างน้อย 2 กระปุกในคลังเพื่อเทียบกันครับ': 'Add at least 2 matcha tins to compare',
    'กรุณากรอกชื่อแบรนด์มัทฉะ': 'Please enter a matcha brand name',
    'กรุณากรอกชื่อสูตร': 'Please enter a recipe name',
    'กรุณากรอกน้ำหนักกรัมก่อน': 'Please enter grams first',
    'กรุณากรอกน้ำหนักกรัมที่ซื้อเพิ่ม': 'Please enter restock grams',
    'กรุณาเลือกหรือกรอกชื่อยี่ห้อที่อยากลอง': 'Please pick or enter a brand name',
    'ลิงก์ร้านต้องขึ้นต้นด้วย http:// หรือ https://': 'Shop URL must start with http:// or https://',
    'บันทึกการตั้งค่า Cloud Sync แล้ว': 'Cloud Sync settings saved',
    '☁️ ส่งข้อมูลขึ้น Cloud เรียบร้อยแล้ว!': '☁️ Pushed to Cloud successfully!',
    '⬇️ ดึงข้อมูลล่าสุดจาก Cloud เรียบร้อยแล้ว!': '⬇️ Pulled latest data from Cloud!',
    'กรุณากรอก Supabase URL, Key และ Sync Key ก่อน': 'Please fill in Supabase URL, Key & Sync Key first',
    'Supabase URL ต้องขึ้นต้นด้วย https://': 'Supabase URL must start with https://',
    'ส่งขึ้น Cloud ไม่สำเร็จ ตรวจสอบ URL/Key และตาราง eve_matcha_sync': 'Cloud push failed — check URL/Key & eve_matcha_sync table',
    'ดึงข้อมูลจาก Cloud ไม่สำเร็จ ตรวจสอบการตั้งค่า Supabase': 'Cloud pull failed — check your Supabase settings',
    'ดึงข้อมูลจาก Cloud มาแทนที่ข้อมูลในเครื่องนี้ใช่ไหม? (แนะนำสำรองไฟล์ .json ก่อนหากมีการแก้ไขค้างไว้)': 'Replace local data with Cloud backup? (Export .json first if you have unsaved edits)',
    'ไม่พบข้อมูลในห้องนี้': 'No synced data found for this Sync Key',
    'เปลี่ยนรูปพื้นหลังเป็นแก้วของคุณแล้ว! ✨': 'Backdrop updated with your cup photo! ✨',
    'เปิดหน้าต่างแชร์/บันทึกลงรูปภาพแล้ว! 📸': 'Share / Save to Photos sheet opened! 📸',
    'ยังไม่มีกระปุกที่เปิดชิมหรือมีวันหมดอายุ BBF ให้สร้างแจ้งเตือนครับ': 'No open tins or BBF dates available for calendar alerts',
    '⚠️ พื้นที่จัดเก็บในเบราว์เซอร์เต็ม! กรุณาส่งออกไฟล์สำรอง (.json) หรือลบรูปเก่าออก': '⚠️ Browser storage full! Please export .json backup or delete old photos',
    '⚠️ ไม่สามารถบันทึกข้อมูลลงเครื่องได้': '⚠️ Could not save data locally',
    'แตะค้างที่รูปด้านบนแล้วเลือก "บันทึกลงรูปภาพ" หรือกดปุ่มดาวน์โหลด PNG ได้เลยครับ': 'Long-press the image above to Save to Photos, or tap Download PNG',

    // 52 Japanese Matcha Encyclopedia Profiles
    'เข้มข้น คุ้มสุด เหมาะชงลาเต้ประจำวัน & ทำขนม': 'Bold & best value — ideal for everyday lattes & baking',
    'สดชื่น ดื่มง่าย รุ่นฮิตสำหรับลาเต้ & Usucha': 'Crisp & easy-drinking — crowd-favorite for lattes & Usucha',
    'นุ่มนวล โปร่ง ชงใสหรือลาเต้เบาสบาย': 'Soft & airy — smooth as Usucha or light latte',
    'หอมละมุน ขมน้อยกว่า Aoarashi/Isuzu ฟองเนียน': 'Silky & aromatic, less bitter than Aoarashi/Isuzu with fine microfoam',
    'สมดุล อูมามิโปร่ง หอมใบชาชัด': 'Balanced & bright umami with clean green tea fragrance',
    'นุ่มนวล หวานปลายลิ้น มีโน้ตโกโก้เบาๆ': 'Velvety with a sweet finish and subtle cocoa notes',
    'ครีมมี่ เข้มข้น Earthy ชงได้ทั้ง Usucha & Koicha': 'Creamy, rich & earthy — versatile for Usucha & Koicha',
    'เนียนนุ่ม อูมามิลึก เกรดพิธีการสำหรับ Koicha & Usucha': 'Silky deep umami — ceremonial grade for Koicha & Usucha',
    'สะอาด สมดุล บอดี้ชัด สู้รสนมในลาเต้เย็นได้ดี': 'Clean, balanced & full-bodied — holds up great in iced lattes',
    'สดชื่น ครีมมี่ หวานปลาย ดื่มง่ายทั้งน้ำและนม': 'Fresh, creamy & sweet finish — great with water or milk',
    'กลิ่นหอมฟุ้ง หวานละมุน อูมามินุ่ม เด่นมากเมื่อชงใส': 'Fragrant, gently sweet & soft umami — shines as pure Usucha',
    'เข้มข้น ละเมียดละไม ชงใส Usucha ระดับพรีเมียม': 'Rich & refined — premium Usucha experience',
    'ลึกซึ้ง สง่างาม เกรดพิธีการสำหรับสายจริงจัง': 'Deep & elegant — ceremonial grade for dedicated purists',
    'ซับซ้อน นุ่มลึก สำหรับโอกาสพิเศษ': 'Complex & velvety — crafted for special occasions',
    'เกรดพิธีการชั้นสูงของ Yamamasa': 'High ceremonial-grade flagship from Yamamasa',
    'เบา สดชื่น ติดขมสะอาด ตัดความมันของนมได้ดี': 'Light & crisp with clean astringency that cuts milk richness',
    'ดื่มง่าย สบายๆ ประจำวัน': 'Easy-drinking everyday matcha',
    'สมดุล หอมอูมามิ รุ่นแนะนำอันดับหนึ่งสำหรับลาเต้': 'Balanced savory umami — #1 recommended everyday latte tin',
    'นุ่ม เข้ม อูมามิหวาน ขมน้อยมาก เหมาะทั้งชงใสและลาเต้': 'Smooth, rich sweet umami with minimal bitterness — great pure or latte',
    'นุ่มละเมียด กลิ่นหอมลึก อาฟเตอร์เทสต์สะอาด': 'Refined & deeply aromatic with a crystal-clean finish',
    'อูมามิเข้มข้นที่สุดของ Ippodo นุ่มลึกยาวนาน': "Ippodo's richest umami — velvety & lingering",
    'หอมนัตตี้สไตล์ Yame ชงลาเต้หรือ Usucha ง่าย': 'Signature Yame nuttiness — effortless for lattes or Usucha',
    'หวานมันโทนถั่ว อูมามินุ่มละมุน': 'Sweet roasted-nut richness with gentle umami',
    'หอมลึก อูมามิชัด เอกลักษณ์ Yame แท้': 'Deep fragrance & clear umami — authentic Yame character',
    'หอมละมุน เข้มข้น ซับซ้อน': 'Silky aroma, rich body & layered complexity',
    'เกรดพิธีการระดับสูงของ Hoshino': 'Top ceremonial grade from Hoshino Seichaen',
    'หอมนุ่ม กลมกล่อม ดื่มง่าย': 'Soft aroma, rounded & approachable',
    'สมดุล ชงใส Usucha สะอาด': 'Well-balanced & crisp for pure Usucha',
    'อูมามิหวาน นุ่มลึก': 'Sweet umami with velvety depth',
    'เกรดพิธีการชั้นสูง': 'High ceremonial grade',
    'หอมสดชื่น บอดี้แน่น คุ้มค่ามากสำหรับลาเต้และ Usucha': 'Fresh aroma & full body — high value for lattes & Usucha',
    'หวานละมุน กลิ่นดอกไม้อ่อนๆ ขมน้อยมาก ตีโฟมขึ้นเนียน': 'Gently sweet with light floral notes, low bitterness & lush foam',
    'โทนถั่วคั่วอ่อนผสมอูมามิ นุ่มนวลชงได้ทั้งใสและนม': 'Light roasted nut meets umami — smooth pure or with milk',
    'สายพันธุ์จากไร่เก่าแก่ Okunoyama อูมามิชัด หวานปลายยาว': 'Heritage Okunoyama estate tea — clear umami & long sweet finish',
    'Single Cultivar หายากของ Horii ครีมมี่หอมละมุนระดับแชมป์': 'Rare Horii single cultivar — award-winning creamy elegance',
    'เกรดพิธีการสูงสุด เนียนข้น หวานอูมามิลึก': 'Pinnacle ceremonial grade — thick, velvety & deep sweet umami',
    'รุ่นเริ่มต้นยอดนิยมของร้านดัง Uji สดชื่น ดื่มง่ายทุกวัน': 'Popular entry tin from iconic Uji tea house — fresh everyday cup',
    'บาลานซ์ดีมาก นุ่มละมุน มีกลิ่นหอมเขียวสดใส': 'Superbly balanced & smooth with bright green fragrance',
    'กลิ่นหอมโปร่ง หวานสะอาด ปลายลิ้นนุ่ม เหมาะชงใส': 'Airy aroma, clean sweetness & silky finish — ideal for Usucha',
    'ครีมมี่นุ่มลึก อูมามิเข้มข้น เกรดพิธีการ': 'Creamy depth & intense ceremonial umami',
    'รสสัมผัสซับซ้อน หอมสง่า ชง Koicha ได้ยอดเยี่ยม': 'Complex & stately aroma — excels as Koicha',
    'ซิกเนเจอร์ระดับท็อปของ Nakamura Tokichi นุ่มละลายในปาก': "Nakamura Tokichi's top signature — melts smoothly on the palate",
    'เข้มชัด สู้รสนมวัวและนมโอ๊ตได้ดีมาก': 'Bold & punchy — cuts through fresh or oat milk effortlessly',
    'หอมสดชื่น หวานปลายลิ้น ชงเย็นหรือลาเต้ลงตัว': 'Bright aroma & sweet finish — shines iced or in lattes',
    'เนื้อชาเนียน โฟมละเอียด อูมามินุ่ม': 'Fine texture, silky microfoam & soft umami',
    'หอมลึก สะอาด หวานธรรมชาติสูง': 'Deep fragrance, clean & naturally sweet',
    'เกรดพิธีการพรีเมียม กลมกล่อมละมุน': 'Premium ceremonial grade — mellow & harmonious',
    'หอมถั่วมันสไตล์ Yame บอดี้แน่น คุ้มมากสำหรับสายลาเต้': 'Creamy Yame nuttiness with dense body — unbeatable latte value',
    'โทนถั่วคั่วชัดเจน ชงนมหรือมะพร้าวอร่อยดื่มง่ายทุกวัน': 'Distinct roasted-nut profile — delicious daily with milk or coconut',
    'บอดี้เข้ม นัตตี้ชัด ซองใหญ่คุ้มค่าที่สุดสายชงทุกวัน': 'Rich body & bold nuttiness — best value bulk pack for daily brewers',
    'เก็บเกี่ยวแรก หอมสดใส อูมามิสะอาด ชง Usucha โดดเด่น': 'First-flush bright aroma & clean umami — standout pure Usucha',
    'Single Cultivar สีเขียวมรกตสด หวานนุ่ม ขมน้อยมาก': 'Vibrant emerald single cultivar — softly sweet with near-zero bitterness'
  };

  const THAI_MONTH_MAP = {
    'ม.ค.': 'Jan', 'ก.พ.': 'Feb', 'มี.ค.': 'Mar', 'เม.ย.': 'Apr',
    'พ.ค.': 'May', 'มิ.ย.': 'Jun', 'ก.ค.': 'Jul', 'ส.ค.': 'Aug',
    'ก.ย.': 'Sep', 'ต.ค.': 'Oct', 'พ.ย.': 'Nov', 'ธ.ค.': 'Dec'
  };

  const PATTERN_RULES = [
    [/^จาก\s+(\d+)\s+แบรนด์$/, 'from $1 brands'],
    [/^~([\d,.]+)\s+แก้ว$/, '~$1 cups'],
    [/^([\d,.]+)\s+แก้ว$/, '$1 cups'],
    [/^([\d,.]+)\s+แก้ว\/สัปดาห์$/, '$1 cups/wk'],
    [/^⚡ ซ้ำแก้วล่าสุด:\s*(.+?)\s*\(([\d.]+g)\)$/, '⚡ Repeat: $1 ($2)'],
    [/^ต้นทุนเฉลี่ยจริง\s+([฿¥$][\d,.]+)\/แก้ว(?:\s*\(([\d.]+g)\))?$/, (_, c, g) => (g ? `Avg ${c}/cup (${g})` : `Avg ${c}/cup`)],
    [/^สูตร\s+([\d.]+)\s*g\s*\/\s*แก้ว$/, '$1g / cup'],
    [/^บันทึกชงแล้ว\s+(\d+)\s+แก้ว$/, '$1 cups logged'],
    [/^ผง\s+([\d.]+)\s*g\s*=\s*([฿¥$][\d,.]+)$/, '$1g powder = $2'],
    [/^([\d,.]+)\s*g\s*•\s*(\d+)\s+แบรนด์$/, '$1 g • $2 brands'],
    [/^เปิด\s+(\d+)\/(\d+)$/, 'Open $1/$2'],
    [/^เปิด\s+(\d+)\s*•\s*เก็บ\s+(\d+)$/, 'Open $1 • Sealed $2'],
    [/^หมดแล้ว\s+(\d+)\s+กระปุก$/, '$1 empty tins'],
    [/^(\d+)\s+แบรนด์\s*•\s*([฿¥$][\d,.]+)$/, '$1 brands • $2'],
    [/^(\d+)\s+แก้ว\s*•\s*([\d.]+)%\s*ของคลัง$/, '$1 cups • $2% of stash'],
    [/^ชงได้อีก\s*~([\d,.]+)\s+แก้ว$/, '~$1 cups remaining'],
    [/^(\d+)\s+วัน$/, '$1 days'],
    [/^~([\d.]+)\s+เดือน$/, '~$1 mo'],
    [/^~([\d,.]+)\s+วัน$/, '~$1 days'],
    [/^ระยะเวลาดื่ม\s*\(([\d.]+)\s*แก้ว\/วัน\)$/, 'Stock Runway ($1 cup/day)'],
    [/^(\d+(?:\.\d+)?)\s+แก้ว$/, '$1 cup'],
    [/^ก่อน\s+(\d{1,2}:\d{2})\s*น\.$/, 'Before $1'],
    [/^30 วันล่าสุด:\s*(\d+)\s*แก้ว\s*\(([\d.]+)\s*g\)$/, 'Last 30d: $1 cups ($2g)'],
    [/^([฿¥$][\d,.]+)\s*–\s*([฿¥$][\d,.]+)\s*\/\s*แก้ว$/, '$1 – $2 / cup'],
    [/^เฉลี่ย\s+([฿¥$][\d,.]+)\/g$/, 'Avg $1/g'],
    [/^ทั้งหมด\s*\((\d+)\)$/, 'All ($1)'],
    [/^(\d+)\s+รุ่น$/, '$1 models'],
    [/^(\d+)\s+รายการชง$/, '$1 brews'],
    [/^([\d,.]+)\s*g\s*•\s*~([\d,.]+)\s*แก้ว\s*•\s*(.+)$/, '$1 g • ~$2 cups • $3'],
    [/^ชงแล้ว\s+(\d+)\s+แก้ว\s*•\s*รับเข้า\s+(\d+)\s+ล็อต$/, '$1 brews • $2 lots'],
    [/^([\d.]+)\s*แก้ว\s*•\s*([\d.]+)\s*g$/, '$1 cups • $2 g'],
    [/^\+(\d+)\s+แก้วเทียบเดือนก่อน$/, '+$1 vs last mo'],
    [/^(-\d+)\s+แก้วเทียบเดือนก่อน$/, '$1 vs last mo'],
    [/^(\d+)\/(\d+)\s+แก้ว$/, '$1/$2 cups'],
    [/^(\d+)\/(\d+)\s+วัน$/, '$1/$2 days'],
    [/^(\d+)\/(\d+)\s+แหล่ง$/, '$1/$2 origins'],
    [/^(\d+)\/(\d+)\s+แบรนด์$/, '$1/$2 brands'],
    [/^ยังไม่มีฟรีซ$/, 'No freezer tin'],
    [/^เปิด\s+(\d+)\s*\/\s*(\d+)\s*กระปุก$/, '$1 / $2 tins'],
    [/^(\d+)\s*\/\s*(\d+)\s+กระปุก$/, '$1 / $2 tins'],
    [/^เดือน\s+(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s+(\d{4})$/, (_, m, y) => `${THAI_MONTH_MAP[m] || m} ${Number(y) - 543}`],
    [/^ถูกกว่า\s+(\d+)%$/, '$1% cheaper'],
    [/^฿\/กรัม$/, '฿/g'],
    [/^ลาเต้$/, 'Latte'],
    [/^คะแนนชิม$/, 'Score'],
    [/^กลิ่นหอม \(Aroma\)$/, 'Aroma'],
    [/^อูมามิ \(Umami\)$/, 'Umami'],
    [/^ความหวาน \(Sweet\)$/, 'Sweetness'],
    [/^ความนุ่ม \(Smooth\)$/, 'Smoothness'],
    [/^อาฟเตอร์เทสต์$/, 'Aftertaste'],
    [/^ชงใส \/ ชงข้น$/, 'Usucha / Koicha'],
    [/^ชงใส\/ข้น$/, 'Usucha/Koicha'],
    [/^Usucha \(ชงใส\)$/, 'Usucha (Pure)'],
    [/^Koicha \(ชงข้น\)$/, 'Koicha (Thick)'],
    [/^ยังไม่มีมัทฉะคงเหลือในคลัง$/, 'No remaining matcha in stock'],
    [/^ไม่พบรายการมัทฉะตามตัวกรอง$/, 'No matcha matches your filters'],
    [/^ไม่มีกระปุกที่รอเปิดในตู้เย็น\/ช่องฟรีซ$/, 'No sealed tins waiting in fridge/freezer'],
    [/^แนะนำใช้กับ Tier:\s*(.+)$/, 'Best with Tier: $1'],
    [/^⏱\s*ตั้งเวลา\s*(\d+)s$/, '⏱ Timer $1s'],
    [/^ชงด้วย\s+(.+?)\s+\(-([\d.]+)g\)$/, 'Brew with $1 (-$2g)'],
    [/^\(([\d,.]+)g\s+เหลือ\)$/, '($1g left)'],
    [/^\(อีก\s+(\d+)\s+วัน\)$/, '($1d left)'],
    [/^คงเหลือ\s+(\d+)%$/, '$1% left'],
    [/^ไม่ใส่น้ำแข็ง\s*•\s*(\d+)s$/, 'No ice • $1s'],
    [/^ดูทั้งหมด\s*\((\d+)\s*แก้ว\)$/, 'Show all ($1 cups)'],
    [/^📦\s*เติมสต็อก:\s+(.+)$/, '📦 Restock: $1'],
    [/^คงเหลือปัจจุบัน\s+([\d,.]+)g\s*•\s*ต้นทุนเดิม\s+([฿¥$][\d,.]+)\/g$/, 'Current: $1g • Prev avg: $2/g'],
    [/^🟢\s*รอบนี้ถูกกว่าเดิม\s+(-?[฿¥$][\d,.]+)\/g$/, '🟢 Cheaper by $1/g'],
    [/^🟢\s*รอบนี้ถูกกว่าเดิม\s+([-\d.]+)\s*฿\/g$/, '🟢 Cheaper by $1 ฿/g'],
    [/^🟡\s*รอบนี้แพงกว่าเดิม\s+\+([฿¥$][\d,.]+)\/g$/, '🟡 Higher by +$1/g'],
    [/^🟡\s*รอบนี้แพงกว่าเดิม\s+\+([\d.]+)\s*฿\/g$/, '🟡 Higher by +$1 ฿/g'],
    [/^ข้อมูลหลัก:\s*([\d.]+)\s*KB\s*\(([\d.]+)%\s*ของโควตา\)\s*•\s*รูปภาพใน IndexedDB:\s*(\d+)\s*รูป$/, 'Core data: $1 KB ($2% quota) • IndexedDB Photos: $3'],
    [/^ซิงค์ล่าสุด:\s*(.+)$/, 'Last synced: $1'],
    [/^(.+?)\s*•\s*มี\s*(\d+)\s*รุ่นย่อย$/, '$1 • $2 models'],
    [/^ซื้อจาก\s+(.+)$/, 'Shop: $1'],
    [/^แกน X = ต้นทุนผง\s*([\d.]+)\s*g.+$/, 'X = Powder Cost ($1g, left = cheaper) • Y = Tasting Score (rated tins only)'],
    [/^([\d,.]+)\s*แก้ว\s*•\s*([\d.]+)\s*g\s*•\s*คาเฟอีน\s*~(\d+)\s*mg$/, '$1 cups • $2g • Caffeine ~$3mg'],
    [/^รวม\s+(\d+)\s+แก้ว\s+\(([\d.]+)g\):$/, 'Total $1 cup(s) ($2g):'],
    [/^🍵\s*บันทึกชงแก้วนี้\s*\(-([\d.]+)\s*g\)$/, '🍵 Log This Brew (-$1g)'],
    [/^แก้วที่\s+(\d+):\s*(.+)$/, (_, n, rest) => `Cup #${n}: ${translateText(rest, 'en')}`],
    [/^📅\s*ปฏิทินชงวันที่\s+(.+)$/, (_, d) => `📅 Brew Log: ${translateText(d, 'en')}`],
    [/^แนะนำแก้วนี้เลย\s*•\s*(.+)$/, 'Top Pick • $1'],
    [/^ต้นทุนเฉลี่ยจริง\s+([฿¥$][\d,.]+)\/แก้ว$/, 'Actual avg $1/cup'],
    [/^(.+?)\s+\((\d+)\s+รายการ\s*•\s*([\d,.]+)g\)$/, '$1 ($2 tins • $3g)'],
    [/^(.+?)\s*•\s*(\d+)\s+แก้ว\s*\(([\d.]+)g\)\s*—\s*แตะเพื่อแก้ไข$/, '$1 • $2 cups ($3g) — Tap to edit'],
    [/^(.+?)\s*•\s*ไม่ได้ชง\s*—\s*แตะเพื่อแก้ไข$/, '$1 • No brew — Tap to edit'],
    [/^(.+?)\s*•\s*(\d+)\s+แก้ว\s*\(([\d.]+)g\)$/, '$1 • $2 cups ($3g)'],
    [/^(.+?)\s*•\s*ไม่ได้ชง$/, '$1 • No brew'],
    [/^ถูกกว่าพอร์ต\s*(.+)$/, 'Cheaper than avg $1'],
    [/^สูงกว่าพอร์ต\s*(.+)$/, 'Above avg $1'],
    [/^บันทึกคะแนนชิม\s+(.+?)\s+เรียบร้อยแล้ว!$/, 'Saved tasting score for $1!'],
    [/^อัปเดต\s+(.+?)\s+เรียบร้อยแล้ว$/, 'Updated $1!'],
    [/^เพิ่ม\s+(.+?)\s+เข้าคลังเรียบร้อยแล้ว!$/, 'Added $1 to stock!'],
    [/^เพิ่ม\s+"(.+?)"\s+\(([\d,.]+)g\s*•\s*([฿¥$][\d,.]+)\)\s+เข้าช่องฟรีซแล้ว!$/, 'Added "$1" ($2g • $3) to freezer!'],
    [/^ย้าย\s+"(.+?)"\s+\(([\d,.]+)g\s*•\s*([฿¥$][\d,.]+)\)\s+เข้าช่องฟรีซเรียบร้อยแล้ว!$/, 'Moved "$1" ($2g • $3) to freezer!'],
    [/^ลบ\s+(.+?)\s+เรียบร้อยแล้ว$/, 'Deleted $1'],
    [/^ปรับอัตราการดื่มเป็น\s+([\d.]+)\s+แก้ว\/วันแล้ว$/, 'Daily rate set to $1 cup(s)/day'],
    [/^เปิดชิม\s+(.+?)\s+\(นับความสดตู้เย็น 1–2 เดือน\)$/, 'Opened $1 (1–2 mo fridge freshness)'],
    [/^ย้าย\s+(.+?)\s+เข้าช่องฟรีซ \(เก็บได้ 1 ปี\)$/, 'Moved $1 to freezer (1 yr storage)'],
    [/^เทียบกับ\s+(.+?)\s+แล้ว! ⚖️$/, 'Comparing with $1! ⚖️'],
    [/^เพิ่ม\s+(.+?)\s+ลง Wishlist แล้ว ❤️$/, 'Added $1 to Wishlist ❤️'],
    [/^เลือกรุ่น\s+(.+?)\s+แล้ว$/, 'Selected model $1'],
    [/^ส่งแจ้งเตือน\s+(\d+)\s+รายการเข้าปฏิทินแล้ว! 📅$/, 'Sent $1 alerts to Calendar! 📅'],
    [/^ดาวน์โหลดปฏิทินแจ้งเตือน\s+(\d+)\s+รายการ \(\.ics\) แล้ว.+$/, 'Downloaded $1 calendar alerts (.ics) — tap to add to Apple Calendar! 📅'],
    [/^ดาวน์โหลด\s+(.+?)\s+แล้ว.+$/, 'Downloaded $1!'],
    [/^เติมสต็อก\s+(.+?)\s+\+([\d,.]+)g\s+\(เฉลี่ยใหม่ ([฿¥$][\d,.]+)\/g\)\s+แล้ว!$/, 'Restocked $1 +$2g (New avg $3/g)!'],
    [/^บันทึกชง\s+(.+?)(?:\s+(\d+)\s+แก้ว)?\s+\(-([\d.]+)g • ([฿¥$][\d,.]+)\)\s+คงเหลือ\s+([\d,.]+)g$/, (_, n, c, g, cost, rem) => `Logged ${n}${c ? ` (${c} cups)` : ''} (-${g}g • ${cost}) • ${rem}g left`],
    [/^บันทึกลงปฏิทิน\s+(\d+)\s+แก้ว\s+\((.+?)\s*•\s*ไม่ตัดสต็อก\)$/, 'Logged $1 cup(s) on $2 (calendar only)'],
    [/^ลบรายการและคืนสต็อก\s+(.+?)\s+\(\+([\d.]+)g\)\s+เรียบร้อยแล้ว$/, 'Removed & restored $1 (+$2g)'],
    [/^ลบรายการ\s+(.+?)\s+ออกจากปฏิทินแล้ว$/, 'Removed $1 from calendar'],
    [/^ต้องการลบ "(.+?)" ออกจากคลังใช่ไหม\?$/, 'Delete "$1" from your stock?'],
    [/^ต้องการลบสูตร "(.+?)" ใช่ไหม\?$/, 'Delete recipe "$1"?'],
    [/^ลบรายการชง "(.+?)" \(-([\d.]+)g\) และคืนกรัมเข้าคลังใช่ไหม\?$/, 'Delete brew log "$1" (-$2g) and restore grams?'],
    [/^⚠️ เปิดพร้อมกัน\s+(\d+)\/(\d+)\s+กระปุกแล้ว.+$/, '⚠️ $1/$2 tins open simultaneously — enjoy within 1–2 months!'],
    [/^ล้างคลังเป็น 0 เรียบร้อย!.+$/, 'Inventory cleared to 0 tins! Tap "+ Add Matcha" to start 🍵'],
    [/^ยินดีต้อนรับสู่\s+(.+?)\s+🍵.+$/, 'Welcome to $1 🍵 Tap "+ Add Matcha" to begin!']
  ];

  function translateText(raw, lang = 'th') {
    if (lang !== 'en' || typeof raw !== 'string') return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;

    const lead = raw.slice(0, raw.indexOf(trimmed));
    const tail = raw.slice(raw.indexOf(trimmed) + trimmed.length);

    if (Object.prototype.hasOwnProperty.call(PHRASE_MAP, trimmed)) {
      return lead + PHRASE_MAP[trimmed] + tail;
    }

    // Handle leading bullet / icon prefixes (e.g. "• ", "💡 ") before checking PHRASE_MAP
    const prefixMatch = trimmed.match(/^((?:•|💡|✨|🍵|📅|📦)\s+)(.+)$/);
    if (prefixMatch && Object.prototype.hasOwnProperty.call(PHRASE_MAP, prefixMatch[2])) {
      return lead + prefixMatch[1] + PHRASE_MAP[prefixMatch[2]] + tail;
    }

    // Handle trailing gram suffix on recipe/drink names (e.g. "Usucha (ชงใสดั้งเดิม) (2g)")
    const gramSuffixMatch = trimmed.match(/^(.+?)\s+(\([\d.]+g\))$/);
    if (gramSuffixMatch && Object.prototype.hasOwnProperty.call(PHRASE_MAP, gramSuffixMatch[1])) {
      return lead + PHRASE_MAP[gramSuffixMatch[1]] + ' ' + gramSuffixMatch[2] + tail;
    }

    for (let i = 0; i < PATTERN_RULES.length; i++) {
      const [re, rep] = PATTERN_RULES[i];
      if (re.test(trimmed)) {
        return lead + trimmed.replace(re, rep) + tail;
      }
    }

    // Partial replacements for inline Thai units inside mixed strings
    let out = trimmed;
    if (/[\u0E00-\u0E7F]/.test(out)) {
      out = out
        .replace(/\((\d+)\s+รุ่น\)/g, '($1 models)')
        .replace(/\(เหลือ\s+([\d,.]+)g\)/g, '($1g left)')
        .replace(/\(([\d,.]+)g\s+เหลือ\)/g, '($1g left)')
        .replace(/\(อีก\s+(\d+)\s+วัน\)/g, '($1d left)')
        .replace(/🧊 ช่องฟรีซ \(เก็บได้ 1 ปี • เหลือ ~(\d+) วัน\)/g, '🧊 Freezer (1 yr • ~$1d left)')
        .replace(/🟢 เปิดแล้ว (\d+) วัน \(สดมาก • แช่ตู้เย็นได้ 1–2 ด\.\)/g, '🟢 Opened $1d ago (Peak Fresh)')
        .replace(/🟡 เปิดแล้ว (\d+) วัน \(เหลือ (\d+) วันครบ 2 ด\.\)/g, '🟡 Opened $1d ago ($2d left)')
        .replace(/🔴 เปิดเกิน 2 เดือนแล้ว \((\d+) วัน\)/g, '🔴 Past Peak ($1d opened)')
        .replace(/❄️ ยังไม่เปิด \(ตู้เย็นธรรมดา\)/g, '❄️ Sealed (Fridge)')
        .replace(/⚪ หมดแล้ว/g, '⚪ Empty')
        .replace(/แนะนำ:\s*/g, 'Suggested: ')
        .replace(/~([\d,.]+)\s*แก้ว/g, '~$1 cups')
        .replace(/([\d,.]+)\s*แก้ว\/สัปดาห์/g, '$1 cups/wk')
        .replace(/(\d+(?:\.\d+)?)\s*แก้ว/g, '$1 cups')
        .replace(/\((\d+)\s+แก้ว\)/g, '($1 cups)')
        .replace(/Usucha\s*\(ชงใสดั้งเดิม\)/g, 'Usucha (Classic Thin Tea)')
        .replace(/Usucha\s*\(ชงใส\)/g, 'Usucha (Pure)')
        .replace(/Koicha\s*\(ชงข้นพิธีการ\)/g, 'Koicha (Ceremonial Thick Tea)')
        .replace(/Koicha\s*\(ชงข้น\)/g, 'Koicha (Thick)')
        .replace(/\(ชงใส\)/g, '(Pure)')
        .replace(/\(ชงข้น\)/g, '(Thick)')
        .replace(/\(นมสด\)/g, '(Fresh Milk)')
        .replace(/\(น้ำมะพร้าว\)/g, '(Coconut Water)')
        .replace(/\(ลาเต้เย็นมาตรฐานคาเฟ่\)/g, '(Cafe Standard)')
        .replace(/\(ตีเย็นไม่ใช้น้ำร้อน\)/g, '(Cold-Whisked)')
        .replace(/\(มัทฉะน้ำมะพร้าวแยกชั้น\)/g, '(Layered Coconut)')
        .replace(/\(ครีมคลาวด์\)/g, '(Cloud Cream)')
        .replace(/\(ยูซุมัทฉะโทนิคซ่า\)/g, '(Yuzu Tonic)')
        .replace(/\(สตรอว์เบอร์รีมัทฉะ\)/g, '(Strawberry)')
        .replace(/\(มัทฉะเอสเปรสโซ่\)/g, '(Espresso Shot)')
        .replace(/ประหยัดกว่าคาเฟ่/g, 'Save vs cafe')
        .replace(/\/แก้ว/g, '/cup')
        .replace(/นมเย็น/g, 'Cold Milk')
        .replace(/คงเหลือ/g, 'Left')
        .replace(/ต้นทุนแก้วนี้/g, 'Est. cup')
        .replace(/รับเข้า/g, 'In')
        .replace(/ชงไป/g, 'Used')
        .replace(/• เหลือ/g, '• Left')
        .replace(/สูงกว่าค่าเฉลี่ยพอร์ต/g, 'Above portfolio avg')
        .replace(/ถูกกว่าพอร์ต/g, 'Cheaper than avg')
        .replace(/สูงกว่าพอร์ต/g, 'Above avg')
        .replace(/• ไม่ตัดสต็อก/g, '• No stock deduct')
        .replace(/ไม่ตัดสต็อก/g, 'No stock deduct')
        .replace(/มัทฉะนอกคลัง \/ คาเฟ่/g, 'External / Cafe Matcha')
        .replace(/(\d{1,2})\s+(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s+(\d{2})/g, (_, d, m, be2) => `${d} ${THAI_MONTH_MAP[m] || m} ${2500 + Number(be2) - 543}`)
        .replace(/กระปุกนี้เปิดอยู่/g, 'This tin is currently open')
        .replace(/แนะนำชงเคลียร์ความสดก่อน!/g, 'drink soon for peak aroma!')
        .replace(/วันหมดอายุ BBF/g, 'Closest BBF')
        .replace(/ใกล้ที่สุดในคลัง/g, 'in your stash')
        .replace(/คุ้มค่าที่สุดในคลัง/g, 'Best daily value in your stash')
        .replace(/ชงดื่มทุกวันสบายกระเป๋า/g, 'great for everyday lattes')
        .replace(/เลือกให้ลงตัวกับสต็อกวันนี้ \(เน้นกระปุกที่เปิดชิมอยู่ก่อน\)/g, 'Smart pick from your stash (prioritizes opened tins)')
        .replace(/โทนถั่วคั่วครีมมี่ หอมมัน ชงกับนมสดหรือนมโอ๊ตละมุนสุดๆ/g, 'Toasted nutty & creamy — shines in milk or oat latte')
        .replace(/สายอูมามิละมุนลึก หอมสดใส เหมาะชง Usucha 80°C ดึงรสแท้/g, 'Deep umami & bright aroma — ideal for 80°C Usucha')
        .replace(/คุ้มค่าต่อรสชาติกว่า \(ดัชนี/g, 'wins on flavor-per-baht (Index')
        .replace(/ประหยัดกว่า/g, 'saves')
        .replace(/ลาเต้/g, 'Latte')
        .replace(/—\s*แตะเพื่อแก้ไข/g, '— Tap to edit')
        .replace(/สูสีกันมาก! ลองให้คะแนนชิมครบทั้ง 2 ตัวเพื่อดูความคุ้มต่อดาว/g, 'Close match! Rate both tins to unlock flavor-value index.');
    }
    return lead + out + tail;
  }

  const origNodeText = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const origPlaceholder = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const origTitle = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function applyI18nToDom(rootEl, lang = 'th') {
    if (!rootEl || typeof document === 'undefined' || typeof document.createTreeWalker !== 'function') return;
    const isEn = lang === 'en';
    const skipTags = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, CANVAS: 1 };

    const walker = document.createTreeWalker(rootEl, 4 /* NodeFilter.SHOW_TEXT */);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentNode;
      if (!parent || skipTags[parent.tagName]) continue;
      const cur = node.nodeValue || '';
      if (!cur.trim()) continue;

      if (origNodeText) {
        if (!origNodeText.has(node) || /[\u0E00-\u0E7F]/.test(cur)) {
          origNodeText.set(node, cur);
        } else {
          const prevBase = origNodeText.get(node);
          if (cur !== prevBase && cur !== translateText(prevBase, 'en')) {
            origNodeText.set(node, cur);
          }
        }
        const baseTh = origNodeText.get(node);
        const nextVal = isEn ? translateText(baseTh, 'en') : baseTh;
        if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
      } else if (isEn) {
        const nextVal = translateText(cur, 'en');
        if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
      }
    }

    if (typeof rootEl.querySelectorAll === 'function') {
      rootEl.querySelectorAll('[placeholder]').forEach((el) => {
        const cur = el.getAttribute('placeholder') || '';
        if (origPlaceholder) {
          if (!origPlaceholder.has(el) || /[\u0E00-\u0E7F]/.test(cur)) {
            origPlaceholder.set(el, cur);
          } else {
            const prevBase = origPlaceholder.get(el);
            if (cur !== prevBase && cur !== translateText(prevBase, 'en')) {
              origPlaceholder.set(el, cur);
            }
          }
          const baseTh = origPlaceholder.get(el);
          const next = isEn ? translateText(baseTh, 'en') : baseTh;
          if (cur !== next) el.setAttribute('placeholder', next);
        }
      });
      rootEl.querySelectorAll('[title]').forEach((el) => {
        const cur = el.getAttribute('title') || '';
        if (origTitle) {
          if (!origTitle.has(el) || /[\u0E00-\u0E7F]/.test(cur)) {
            origTitle.set(el, cur);
          } else {
            const prevBase = origTitle.get(el);
            if (cur !== prevBase && cur !== translateText(prevBase, 'en')) {
              origTitle.set(el, cur);
            }
          }
          const baseTh = origTitle.get(el);
          const next = isEn ? translateText(baseTh, 'en') : baseTh;
          if (cur !== next) el.setAttribute('title', next);
        }
      });
    }
  }

  const i18n = {
    PHRASE_MAP,
    translateText,
    applyI18nToDom
  };

  root.EVE_MATCHA_I18N = i18n;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = i18n;
  }
})(typeof window !== 'undefined' ? window : globalThis);
