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
    'ภาพรวม': 'Overview',
    'คลัง': 'Stock',
    'ชง & ดีล': 'Brew',
    'ชิม 5 ด้าน': 'Tasting',
    'อยากลอง': 'Wishlist',
    'เพิ่มมัทฉะ': 'Add Matcha',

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
    'บันทึกการเชื่อมต่อ': 'Save Connection',
    '☁️ ส่งข้อมูลขึ้น Cloud': '☁️ Push to Cloud',
    '⬇️ ดึงข้อมูลจาก Cloud': '⬇️ Pull from Cloud',
    'ดูคำสั่ง SQL สร้างตารางบน Supabase & คำแนะนำความปลอดภัย': 'View Supabase SQL Table Setup & Security Notes',
    'คัดลอก SQL': 'Copy SQL',
    'จัดการข้อมูลคลัง (เริ่มใหม่เปล่า / ชุดตัวอย่าง)': 'Workspace Data (Reset / Sample Portfolio)',
    'ข้อมูลของแต่ละคนเก็บแยกในเครื่องตัวเอง 100% — เลือกล้างเป็นคลังเปล่า หรือโหลดชุดตัวอย่าง 12 แบรนด์ได้ตลอดเวลา': 'All data stays 100% private on each device — reset to empty or load 12 sample brands anytime',
    '✨ ล้างคลังเป็น 0 (เริ่มใหม่)': '✨ Reset to Empty (0 Tins)',
    'โหลดชุดตัวอย่าง 12 แบรนด์': 'Load 12-Brand Sample',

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
    '✨ Persona': '✨ Persona',
    '⭐ รีวิวกระปุก': '⭐ Review',
    '📖 นิตยสาร': '📖 Magazine',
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
    'ร่อนผงมัทฉะ 4g\nเติมน้ำ 80°C แล้วตี 30 วิ': 'Sift 4g matcha\nAdd 80°C water & whisk 30s'
  };

  const THAI_MONTH_MAP = {
    'ม.ค.': 'Jan', 'ก.พ.': 'Feb', 'มี.ค.': 'Mar', 'เม.ย.': 'Apr',
    'พ.ค.': 'May', 'มิ.ย.': 'Jun', 'ก.ค.': 'Jul', 'ส.ค.': 'Aug',
    'ก.ย.': 'Sep', 'ต.ค.': 'Oct', 'พ.ย.': 'Nov', 'ธ.ค.': 'Dec'
  };

  const PATTERN_RULES = [
    [/^จาก\s+(\d+)\s+แบรนด์$/, 'from $1 brands'],
    [/^([\d,.]+)\s+แก้ว$/, '$1 cups'],
    [/^สูตร\s+([\d.]+)\s*g\s*\/\s*แก้ว$/, '$1g / cup'],
    [/^บันทึกชงแล้ว\s+(\d+)\s+แก้ว$/, '$1 cups logged'],
    [/^ผง\s+([\d.]+)\s*g\s*=\s*฿([\d,.]+)$/, '$1g powder = ฿$2'],
    [/^([\d,.]+)\s*g\s*•\s*(\d+)\s+แบรนด์$/, '$1 g • $2 brands'],
    [/^เปิด\s+(\d+)\/(\d+)$/, 'Open $1/$2'],
    [/^เปิด\s+(\d+)\s*•\s*เก็บ\s+(\d+)$/, 'Open $1 • Sealed $2'],
    [/^หมดแล้ว\s+(\d+)\s+กระปุก$/, '$1 empty tins'],
    [/^(\d+)\s+แบรนด์\s*•\s*฿([\d,.]+)$/, '$1 brands • ฿$2'],
    [/^(\d+)\s+แก้ว\s*•\s*([\d.]+)%\s*ของคลัง$/, '$1 cups • $2% of stash'],
    [/^ชงได้อีก\s*~([\d,.]+)\s+แก้ว$/, '~$1 cups remaining'],
    [/^(\d+)\s+วัน$/, '$1 days'],
    [/^~([\d.]+)\s+เดือน$/, '~$1 mo'],
    [/^~([\d,.]+)\s+วัน$/, '~$1 days'],
    [/^ระยะเวลาดื่ม\s*\(([\d.]+)\s*แก้ว\/วัน\)$/, 'Stock Runway ($1 cup/day)'],
    [/^(\d+(?:\.\d+)?)\s+แก้ว$/, '$1 cup'],
    [/^ก่อน\s+(\d{1,2}:\d{2})\s*น\.$/, 'Before $1'],
    [/^30 วันล่าสุด:\s*(\d+)\s*แก้ว\s*\(([\d.]+)\s*g\)$/, 'Last 30d: $1 cups ($2g)'],
    [/^฿([\d,.]+)\s*–\s*฿([\d,.]+)\s*\/\s*แก้ว$/, '฿$1 – ฿$2 / cup'],
    [/^เฉลี่ย\s+฿([\d,.]+)\/g$/, 'Avg ฿$1/g'],
    [/^(\d+)\s+รุ่น$/, '$1 models'],
    [/^(\d+)\s+รายการชง$/, '$1 brews'],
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
    [/^ไม่มีกระปุกที่รอเปิดในตู้เย็น\/ช่องฟรีซ$/, 'No sealed tins waiting in fridge/freezer']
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
        .replace(/🧊 ช่องฟรีซ \(เก็บได้ 1 ปี • เหลือ ~(\d+) วัน\)/g, '🧊 Freezer (1 yr • ~$1d left)')
        .replace(/🟢 เปิดแล้ว (\d+) วัน \(สดมาก • แช่ตู้เย็นได้ 1–2 ด\.\)/g, '🟢 Opened $1d ago (Peak Fresh)')
        .replace(/🟡 เปิดแล้ว (\d+) วัน \(เหลือ (\d+) วันครบ 2 ด\.\)/g, '🟡 Opened $1d ago ($2d left)')
        .replace(/🔴 เปิดเกิน 2 เดือนแล้ว \((\d+) วัน\)/g, '🔴 Past Peak ($1d opened)')
        .replace(/❄️ ยังไม่เปิด \(ตู้เย็นธรรมดา\)/g, '❄️ Sealed (Fridge)')
        .replace(/⚪ หมดแล้ว/g, '⚪ Empty')
        .replace(/แนะนำ:\s*/g, 'Suggested: ')
        .replace(/\((\d+)\s+แก้ว\)/g, '($1 cups)')
        .replace(/ประหยัดกว่าคาเฟ่/g, 'Save vs cafe')
        .replace(/\/แก้ว/g, '/cup')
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
    const skipTags = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1 };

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
