import AppKit
import Darwin
import Foundation
import WebKit

// MARK: - Helpers & Ephemeral HTTP Server

enum TestError: Error, CustomStringConvertible {
    case failure(String)
    var description: String {
        switch self {
        case .failure(let msg): return msg
        }
    }
}

func findFreePort() throws -> UInt16 {
    let fd = socket(AF_INET, SOCK_STREAM, 0)
    guard fd >= 0 else { throw TestError.failure("Unable to create socket") }
    defer { close(fd) }

    var reuse: Int32 = 1
    setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &reuse, socklen_t(MemoryLayout<Int32>.size))

    var addr = sockaddr_in()
    addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
    addr.sin_family = sa_family_t(AF_INET)
    addr.sin_port = 0
    addr.sin_addr = in_addr(s_addr: inet_addr("127.0.0.1"))

    let bindRes = withUnsafePointer(to: &addr) {
        $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
            bind(fd, $0, socklen_t(MemoryLayout<sockaddr_in>.size))
        }
    }
    guard bindRes == 0 else { throw TestError.failure("Unable to bind ephemeral port") }

    var boundAddr = sockaddr_in()
    var len = socklen_t(MemoryLayout<sockaddr_in>.size)
    let nameRes = withUnsafeMutablePointer(to: &boundAddr) {
        $0.withMemoryRebound(to: sockaddr.self, capacity: 1) {
            getsockname(fd, $0, &len)
        }
    }
    guard nameRes == 0 else { throw TestError.failure("Unable to read bound port") }
    return UInt16(bigEndian: boundAddr.sin_port)
}

func startLocalServer(rootDir: URL, port: UInt16) throws -> Process {
    let proc = Process()
    proc.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
    proc.arguments = ["-m", "http.server", String(port), "--bind", "127.0.0.1"]
    proc.currentDirectoryURL = rootDir
    proc.standardOutput = Pipe()
    proc.standardError = Pipe()
    try proc.run()

    let probeUrl = URL(string: "http://localhost:\(port)/manifest.json")!
    let deadline = Date().addingTimeInterval(8.0)
    var ready = false
    while Date() < deadline {
        if !proc.isRunning {
            throw TestError.failure("Local python3 http.server exited prematurely")
        }
        let sem = DispatchSemaphore(value: 0)
        var ok = false
        var req = URLRequest(url: probeUrl)
        req.timeoutInterval = 1.0
        URLSession.shared.dataTask(with: req) { _, resp, _ in
            if let http = resp as? HTTPURLResponse, http.statusCode == 200 {
                ok = true
            }
            sem.signal()
        }.resume()
        _ = sem.wait(timeout: .now() + 1.2)
        if ok {
            ready = true
            break
        }
        Thread.sleep(forTimeInterval: 0.1)
    }
    if !ready {
        proc.terminate()
        throw TestError.failure("Timed out waiting for http://localhost:\(port)/")
    }
    return proc
}

// MARK: - WebKit Harness

final class WebKitHarness: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
    let window: NSWindow
    let webView: WKWebView
    private(set) var capturedErrors: [String] = []
    private var navDone = false
    private var navError: Error?

    init(width: CGFloat, height: CGFloat) {
        let contentController = WKUserContentController()
        let bridgeScriptSource = """
        (function() {
          window.__webkitTestErrors = [];
          function report(kind, detail) {
            var msg = '[' + kind + '] ' + String(detail || '');
            window.__webkitTestErrors.push(msg);
            try {
              window.webkit.messageHandlers.errorBridge.postMessage(msg);
            } catch (e) {}
          }
          window.addEventListener('error', function(e) {
            var txt = (e && e.message ? e.message : 'ScriptError') +
              (e && e.filename ? ' @ ' + e.filename + ':' + e.lineno : '');
            report('window.onerror', txt);
          }, false);
          window.addEventListener('unhandledrejection', function(e) {
            var reason = e && e.reason ? (e.reason.stack || e.reason.message || String(e.reason)) : 'Unhandled rejection';
            report('unhandledrejection', reason);
          });
          var origConsoleError = console.error;
          console.error = function() {
            var args = Array.prototype.slice.call(arguments).map(function(a) {
              try { return typeof a === 'string' ? a : JSON.stringify(a); } catch (e) { return String(a); }
            });
            report('console.error', args.join(' '));
            if (origConsoleError) return origConsoleError.apply(console, arguments);
          };
        })();
        """
        let userScript = WKUserScript(source: bridgeScriptSource, injectionTime: .atDocumentStart, forMainFrameOnly: true)
        contentController.addUserScript(userScript)

        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        config.websiteDataStore = WKWebsiteDataStore.nonPersistent()

        let rect = NSRect(x: 0, y: 0, width: width, height: height)
        self.window = NSWindow(
            contentRect: NSRect(x: -16000, y: -16000, width: width, height: height),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        self.webView = WKWebView(frame: rect, configuration: config)
        super.init()

        contentController.add(self, name: "errorBridge")
        self.webView.navigationDelegate = self
        self.window.contentView = self.webView
        self.window.orderBack(nil)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "errorBridge", let body = message.body as? String {
            capturedErrors.append(body)
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        navDone = true
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        navError = error
        navDone = true
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        navError = error
        navDone = true
    }

    func clearErrors() {
        capturedErrors.removeAll()
    }

    func spinRunLoop(seconds: TimeInterval) {
        let end = Date().addingTimeInterval(seconds)
        while Date() < end {
            RunLoop.current.run(mode: .default, before: Date().addingTimeInterval(0.02))
        }
    }

    func waitUntil(timeout: TimeInterval = 8.0, condition: () throws -> Bool) throws {
        let deadline = Date().addingTimeInterval(timeout)
        while Date() < deadline {
            if try condition() {
                return
            }
            RunLoop.current.run(mode: .default, before: Date().addingTimeInterval(0.02))
        }
        throw TestError.failure("Timed out waiting for condition")
    }

    func load(url: URL) throws {
        navDone = false
        navError = nil
        webView.load(URLRequest(url: url))
        try waitUntil(timeout: 20.0) { navDone }
        if let err = navError { throw err }
    }

    func reload() throws {
        navDone = false
        navError = nil
        webView.reload()
        try waitUntil(timeout: 20.0) { navDone }
        if let err = navError { throw err }
    }

    func resize(width: CGFloat, height: CGFloat) throws {
        window.setContentSize(NSSize(width: width, height: height))
        webView.frame = NSRect(x: 0, y: 0, width: width, height: height)
        webView.layoutSubtreeIfNeeded()
        try waitUntil(timeout: 3.0) {
            let w = (try? eval("window.innerWidth") as? Double) ?? 0
            return abs(w - Double(width)) < 2.0
        }
        spinRunLoop(seconds: 0.15)
    }

    @discardableResult
    func eval(_ js: String) throws -> Any? {
        var done = false
        var out: Any?
        var outErr: Error?
        webView.evaluateJavaScript(js) { res, err in
            out = res
            outErr = err
            done = true
        }
        try waitUntil(timeout: 10.0) { done }
        if let err = outErr {
            throw TestError.failure("JS error in eval: \(err.localizedDescription) | code: \(js.prefix(160))")
        }
        return out
    }

    @discardableResult
    func callAsync(_ jsBody: String) throws -> Any? {
        var done = false
        var out: Any?
        var outErr: Error?
        webView.callAsyncJavaScript(jsBody, arguments: [:], in: nil, in: .page) { result in
            switch result {
            case .success(let val): out = val
            case .failure(let err): outErr = err
            }
            done = true
        }
        try waitUntil(timeout: 12.0) { done }
        if let err = outErr {
            throw TestError.failure("Async JS error: \(err.localizedDescription)")
        }
        return out
    }
}

// MARK: - Assertions & Checks

func check(_ cond: Bool, _ msg: String) throws {
    if !cond { throw TestError.failure(msg) }
}

func assertNoOverflow(_ h: WebKitHarness, label: String) throws {
    let info = try h.eval("""
      (() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth
      }))()
    """) as? [String: Any]
    let sw = (info?["sw"] as? NSNumber)?.doubleValue ?? 9999
    let iw = (info?["iw"] as? NSNumber)?.doubleValue ?? 0
    try check(sw <= iw + 1.0, "Horizontal overflow on \(label): scrollWidth=\(sw) > innerWidth=\(iw)")
}

func assertNoThaiLeaksInEnglish(_ h: WebKitHarness, label: String) throws {
    let leaks = try h.eval("""
      (() => {
        const thaiRe = /[\\u0E01-\\u0E3A\\u0E40-\\u0E5B]/;
        const skipTags = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, CANVAS: 1, NOSCRIPT: 1 };
        const allowedExact = new Set(['🇹🇭 ภาษาไทย', '🌐 ไทย']);
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const parent = node.parentElement;
          if (!parent || skipTags[parent.tagName]) continue;
          const style = getComputedStyle(parent);
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          if (parent.closest('.hidden')) continue;
          const txt = (node.nodeValue || '').trim();
          if (!txt || allowedExact.has(txt)) continue;
          if (thaiRe.test(txt)) {
            out.push((parent.id || parent.tagName) + ': ' + txt);
          }
        }
        document.querySelectorAll('[placeholder], [title]').forEach((el) => {
          if (el.closest('.hidden')) return;
          ['placeholder', 'title'].forEach((attr) => {
            const v = (el.getAttribute(attr) || '').trim();
            if (v && thaiRe.test(v)) out.push((el.id || el.tagName) + '[' + attr + ']: ' + v);
          });
        });
        return out;
      })()
    """) as? [String] ?? []
    try check(leaks.isEmpty, "Thai leaks in EN mode (\(label)): \(leaks.prefix(8).joined(separator: " | "))")
}

func assertTouchTargets(_ h: WebKitHarness, selector: String, label: String) throws {
    let bad = try h.eval("""
      (() => {
        const els = Array.from(document.querySelectorAll(\(String(reflecting: selector))));
        const failures = [];
        let checked = 0;
        els.forEach((el) => {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('.hidden')) return;
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) return;
          checked++;
          if (r.width < 43.5 || r.height < 43.5) {
            failures.push((el.id || el.className || el.tagName) + ' (' + r.width.toFixed(1) + 'x' + r.height.toFixed(1) + ')');
          }
        });
        return { checked, failures };
      })()
    """) as? [String: Any]
    let checked = (bad?["checked"] as? NSNumber)?.intValue ?? 0
    let failures = bad?["failures"] as? [String] ?? []
    try check(checked > 0, "No visible touch targets found for \(selector) on \(label)")
    try check(failures.isEmpty, "Touch targets < 44px on \(label) (\(selector)): \(failures.joined(separator: ", "))")
}

// MARK: - Main Verification Flow

func runVerification() throws {
    let fm = FileManager.default
    let cwd = URL(fileURLWithPath: fm.currentDirectoryPath)
    let rootDir = fm.fileExists(atPath: cwd.appendingPathComponent("index.html").path)
        ? cwd
        : URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()

    var serverProc: Process?
    let baseUrl: URL
    if let envUrl = ProcessInfo.processInfo.environment["MATCHA_TEST_URL"], let u = URL(string: envUrl) {
        baseUrl = u
    } else {
        let port = try findFreePort()
        serverProc = try startLocalServer(rootDir: rootDir, port: port)
        baseUrl = URL(string: "http://localhost:\(port)/")!
    }
    defer {
        if let p = serverProc, p.isRunning {
            p.terminate()
            p.waitUntilExit()
        }
    }

    _ = NSApplication.shared
    NSApp.setActivationPolicy(.prohibited)

    print("\n🌐 EVE Matcha Master — WebKit Verification (\(baseUrl.absoluteString))\n")

    let h = WebKitHarness(width: 1440, height: 900)
    var passedCount = 0
    func step(_ name: String, _ fn: () throws -> Void) throws {
        try fn()
        print("  ✅ PASS: \(name)")
        passedCount += 1
    }

    // 1. Seed v19 localStorage & v19 IndexedDB on same origin BEFORE app boot
    try step("Seed v19 localStorage + v19 IndexedDB before app boot, then reload & verify migration") {
        let seedPage = baseUrl.appendingPathComponent("manifest.json")
        try h.load(url: seedPage)

        let seeded = try h.callAsync("""
          localStorage.clear();
          localStorage.setItem('eve_matcha_theme', 'light');
          localStorage.setItem('eve_matcha_palette', 'kyoto');
          localStorage.setItem('eve_matcha_lang', 'th');

          const v19State = {
            inventory: [
              { id: 'v19_m1', name: 'Marukyu Aoarashi', tier: 'Daily Driver', origin: 'Uji', channel: 'Shopee', grams: 32, initialGrams: 40, paidThb: 400, bbf: '2027-03-01', status: 'opened', openedAt: '2026-12-10T08:00:00Z', note: 'v19 daily', tasting: { aroma: 4, umami: 4, sweetness: 4, bitterness: 2, aftertaste: 4, bestDrink: 'Matcha Latte', note: 'Smooth' } },
              { id: 'v19_m2', name: 'Ippodo Sayaka', tier: 'Mid-Premium', origin: 'Uji', channel: 'Japan', grams: 40, initialGrams: 40, paidThb: 720, bbf: '2027-05-01', status: 'freezer', openedAt: null, note: '' },
              { id: 'v19_m3', name: 'Finished Tin', tier: 'Daily Driver', origin: 'Yame', channel: 'Shopee', grams: 0, initialGrams: 30, paidThb: 270, bbf: '2026-10-01', status: 'empty', openedAt: '2026-08-01T00:00:00Z', note: '' }
            ],
            recipes: [
              { id: 'r1', name: 'Usucha (ชงใสดั้งเดิม)', category: 'pure', grams: 2, waterMl: 75, temp: '80°C', whiskSec: 25, tierFit: 'Tasting / Special', steps: ['Sift', 'Whisk'] },
              { id: 'r3', name: 'Iced Matcha Latte (ลาเต้เย็นมาตรฐานคาเฟ่)', category: 'latte', grams: 4, waterMl: 35, temp: '80°C', whiskSec: 30, tierFit: 'Daily Driver', steps: ['Whisk', 'Pour'] }
            ],
            settings: {
              profileName: 'EVE V19',
              lang: 'th',
              theme: 'kyoto',
              currency: 'THB',
              gramsPerCup: 4,
              reorderThresholdG: 200,
              milkCostThb: 12.06,
              coconutCostThb: 15.5,
              cafeMinThb: 130,
              cafeMaxThb: 180,
              cafeAvgThb: 155,
              maxOpenTins: 2,
              cupsPerDay: 1
            },
            brewLogs: [
              { id: 'v19_b1', date: '2026-12-20', matchaId: 'v19_m1', matchaName: 'Marukyu Aoarashi', drinkName: 'Usucha (ชงใส)', gramsUsed: 2, costThb: 20 },
              { id: 'v19_b2', date: '2026-12-21', matchaId: 'v19_m1', matchaName: 'Marukyu Aoarashi', drinkName: 'Iced Matcha Latte', drinkType: 'latte', gramsUsed: 4, costThb: 52.06 }
            ],
            notes: ['v19 storage note'],
            favorites: { daily: 'v19_m1', mid: 'v19_m2', special: '' },
            wishlist: [
              { id: 'v19_w1', brand: 'Ippodo Tea', model: 'Sayaka', channel: 'Japan', priceThb: 650, grams: 40, url: '', note: '' }
            ],
            photos: []
          };
          localStorage.setItem('eve_matcha_master_v2', JSON.stringify(v19State));

          await new Promise((resolve, reject) => {
            const delReq = indexedDB.deleteDatabase('eve_matcha_media_v1');
            delReq.onsuccess = delReq.onerror = delReq.onblocked = () => {
              const req = indexedDB.open('eve_matcha_media_v1', 1);
              req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains('photos')) {
                  db.createObjectStore('photos', { keyPath: 'id' });
                }
              };
              req.onsuccess = () => {
                const db = req.result;
                const tx = db.transaction('photos', 'readwrite');
                const store = tx.objectStore('photos');
                const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
                store.put({ id: 'v19_p1', createdAt: 1700000000000, date: '2026-12-10', matchaId: 'v19_m1', matchaName: 'Marukyu Aoarashi', caption: 'v19 foam', dataUrl: tinyPng });
                store.put({ id: 'v19_p2', createdAt: 1700000001000, date: '2026-12-11', matchaId: 'v19_m2', matchaName: 'Ippodo Sayaka', caption: 'v19 usucha', dataUrl: tinyPng });
                tx.oncomplete = () => { db.close(); resolve(true); };
                tx.onerror = () => reject(tx.error);
              };
              req.onerror = () => reject(req.error);
            };
          });
          return true;
        """) as? Bool
        try check(seeded == true, "Failed to seed v19 storage/IDB")

        h.clearErrors()
        try h.load(url: baseUrl)
        try h.waitUntil(timeout: 8.0) {
            (try? h.eval("Boolean(window.EVE_MATCHA_ENGINE && document.getElementById('kpiTotalGrams'))") as? Bool) == true
        }
        // Reload once to confirm persisted v20 migration & photo hydration across reload
        try h.reload()
        try h.waitUntil(timeout: 8.0) {
            (try? h.eval("Boolean(window.EVE_MATCHA_ENGINE && document.getElementById('btnRepeatLastBrew'))") as? Bool) == true
        }
        h.spinRunLoop(seconds: 0.4)

        let checkBoot = try h.eval("""
          (() => {
            const raw = JSON.parse(localStorage.getItem('eve_matcha_master_v2') || '{}');
            const repeatBtn = document.getElementById('btnRepeatLastBrew');
            const brandTitle = document.getElementById('sidebarBrandTitle')?.textContent;
            const kpiG = document.getElementById('kpiTotalGrams')?.textContent;
            return {
              invLen: Array.isArray(raw.inventory) ? raw.inventory.length : -1,
              brewLen: Array.isArray(raw.brewLogs) ? raw.brewLogs.length : -1,
              repeatVisible: Boolean(repeatBtn && !repeatBtn.classList.contains('hidden')),
              brandTitle,
              kpiG,
              errs: window.__webkitTestErrors || []
            };
          })()
        """) as? [String: Any]
        try check((checkBoot?["invLen"] as? Int) == 3, "Expected 3 migrated v19 tins")
        try check((checkBoot?["brewLen"] as? Int) == 2, "Expected 2 migrated v19 brew logs")
        try check((checkBoot?["repeatVisible"] as? Bool) == true, "Expected #btnRepeatLastBrew visible after v19 boot")
        try check((checkBoot?["brandTitle"] as? String) == "EVE V19", "Expected preserved v19 profileName")

        // Verify v19 IndexedDB photos hydrated onto Tasting gallery
        try h.eval("document.querySelector('.nav-item[data-tab=\"tasting\"]').click()")
        try h.waitUntil(timeout: 5.0) {
            let cnt = (try? h.eval("document.querySelectorAll('#photoGalleryGrid img').length") as? Int) ?? 0
            return cnt == 2
        }
        try h.eval("document.querySelector('.nav-item[data-tab=\"overview\"]').click()")
        h.spinRunLoop(seconds: 0.15)
        try check(h.capturedErrors.isEmpty, "Captured JS/console errors during v19 migration: \(h.capturedErrors)")
    }

    // 2. Mac (1440x900) Keyboard shortcuts, v20 controls, Modals & Scroll-Lock
    try step("Mac (1440x900): keyboard shortcuts (1-6, /, Escape, b), v20 controls & stacked modal scroll-lock") {
        try h.resize(width: 1440, height: 900)

        // Keyboard shortcuts 1-6
        let tabPairs: [(String, String)] = [
            ("2", "inventory"), ("3", "brew"), ("4", "tasting"), ("5", "wishlist"), ("6", "strategy"), ("1", "overview")
        ]
        for (key, tabId) in tabPairs {
            try h.eval("""
              document.activeElement && document.activeElement.blur && document.activeElement.blur();
              document.dispatchEvent(new KeyboardEvent('keydown', { key: '\(key)', bubbles: true }));
            """)
            let isVisible = try h.eval("!document.getElementById('tab-\(tabId)').classList.contains('hidden')") as? Bool
            try check(isVisible == true, "Shortcut '\(key)' did not switch to tab '\(tabId)'")
        }

        // '/' focuses #invSearchInput
        try h.eval("document.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));")
        let searchFocused = try h.eval("document.activeElement && document.activeElement.id === 'invSearchInput'") as? Bool
        try check(searchFocused == true, "Shortcut '/' did not focus #invSearchInput")
        try h.eval("document.activeElement.blur();")

        // 'b' opens #quickBrewModal with overflow-hidden, Escape closes it and removes overflow-hidden
        try h.eval("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true }));")
        let qbOpen = try h.eval("!document.getElementById('quickBrewModal').classList.contains('hidden') && document.body.classList.contains('overflow-hidden')") as? Bool
        try check(qbOpen == true, "Shortcut 'b' did not open quickBrewModal with scroll-lock")
        try h.eval("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));")
        let qbClosed = try h.eval("document.getElementById('quickBrewModal').classList.contains('hidden') && !document.body.classList.contains('overflow-hidden')") as? Bool
        try check(qbClosed == true, "Shortcut 'Escape' did not close quickBrewModal or unlock body scroll")

        // 1-Tap Repeat Last Cup (#btnRepeatLastBrew)
        try h.eval("document.querySelector('.nav-item[data-tab=\"overview\"]').click()")
        let beforeLogs = try h.eval("JSON.parse(localStorage.getItem('eve_matcha_master_v2')).brewLogs.length") as? Int ?? 0
        try h.eval("document.getElementById('btnRepeatLastBrew').click()")
        let afterLogs = try h.eval("JSON.parse(localStorage.getItem('eve_matcha_master_v2')).brewLogs.length") as? Int ?? 0
        try check(afterLogs == beforeLogs + 1, "Repeat Last Brew did not log a cup (\(beforeLogs) -> \(afterLogs))")

        // Inventory Hide Empty Tins toggle (#invHideEmptyToggle)
        try h.eval("document.querySelector('.nav-item[data-tab=\"inventory\"]').click()")
        let cardsAll = try h.eval("document.querySelectorAll('#inventoryList > div').length") as? Int ?? 0
        try h.eval("""
          (() => {
            const cb = document.getElementById('invHideEmptyToggle');
            cb.checked = true;
            cb.dispatchEvent(new Event('change', { bubbles: true }));
          })()
        """)
        let cardsHidden = try h.eval("document.querySelectorAll('#inventoryList > div').length") as? Int ?? 0
        let hiddenBadge = try h.eval("document.getElementById('invHiddenEmptyCount').textContent") as? String
        try check(cardsHidden == cardsAll - 1 && hiddenBadge == "1", "Hide Empty Tins failed (\(cardsAll) -> \(cardsHidden), badge=\(hiddenBadge ?? ""))")
        try h.eval("""
          (() => {
            const cb = document.getElementById('invHideEmptyToggle');
            cb.checked = false;
            cb.dispatchEvent(new Event('change', { bubbles: true }));
          })()
        """)

        // Brew Deal Checker (#dealCurrency + #btnAddDealToWishlist)
        try h.eval("document.querySelector('.nav-item[data-tab=\"brew\"]').click()")
        try h.eval("document.querySelector('.subtab-btn[data-subtab=\"deal\"]').click()")
        try h.eval("""
          (() => {
            document.getElementById('dealName').value = 'WebKit Deal Matcha';
            const sel = document.getElementById('dealCurrency');
            sel.value = 'JPY';
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            document.getElementById('dealListPrice').value = '2000';
            document.getElementById('dealDiscountThb').value = '0';
            document.getElementById('dealCashback').value = '0';
            document.getElementById('dealListPrice').dispatchEvent(new Event('input', { bubbles: true }));
          })()
        """)
        let dealNet = try h.eval("document.getElementById('dealNetPrice').textContent") as? String ?? ""
        try check(dealNet.contains("450.00"), "Expected JPY->THB deal conversion to ฿450.00, got \(dealNet)")
        let wlBefore = try h.eval("JSON.parse(localStorage.getItem('eve_matcha_master_v2')).wishlist.length") as? Int ?? 0
        try h.eval("document.getElementById('btnAddDealToWishlist').click()")
        let wlAfter = try h.eval("JSON.parse(localStorage.getItem('eve_matcha_master_v2')).wishlist.length") as? Int ?? 0
        try check(wlAfter == wlBefore + 1, "Save Deal to Wishlist did not add item")

        // Calendar Day Modal with Rating & Note (#calBrewRating, #calBrewNote)
        try h.eval("document.querySelector('.nav-item[data-tab=\"overview\"]').click()")
        try h.eval("document.querySelector('#ritualHeatmapGrid button[data-cal-date]').click()")
        let calOpen = try h.eval("!document.getElementById('calendarDayModal').classList.contains('hidden')") as? Bool
        try check(calOpen == true, "calendarDayModal did not open")
        try h.eval("""
          document.getElementById('calBrewRating').value = '5';
          document.getElementById('calBrewNote').value = 'WebKit silky foam';
          document.getElementById('btnAddCalDayBrew').click();
        """)
        let calText = try h.eval("document.getElementById('calDayLogList').textContent") as? String ?? ""
        try check(calText.contains("5/5") && calText.contains("WebKit silky foam"), "Calendar rating/note not rendered")
        try h.eval("document.getElementById('btnCloseCalDayModal').click()")

        // Matcha Modal & Stacked AutoSync -> Confirm Modal scroll-lock test
        try h.eval("document.getElementById('btnOpenAddModal').click()")
        try check((try h.eval("!document.getElementById('matchaModal').classList.contains('hidden') && document.body.classList.contains('overflow-hidden')") as? Bool) == true, "matchaModal open failed")
        try h.eval("document.getElementById('btnCloseMatchaModal').click()")

        try h.eval("document.getElementById('btnOpenAutoSync').click()")
        try check((try h.eval("!document.getElementById('autoSyncModal').classList.contains('hidden') && document.body.classList.contains('overflow-hidden')") as? Bool) == true, "autoSyncModal open failed")
        // Test stacked confirmModal over autoSyncModal (scroll-lock must stay until BOTH close)
        try h.eval("""
          (() => {
            document.getElementById('btnAutoSyncJoin').disabled = false;
            document.getElementById('btnRequestEmptyStart').click();
          })()
        """)
        try check((try h.eval("!document.getElementById('confirmModal').classList.contains('hidden') && document.body.classList.contains('overflow-hidden')") as? Bool) == true, "confirmModal stacked open failed")
        try h.eval("document.getElementById('btnConfirmCancel').click()")
        try check((try h.eval("document.getElementById('confirmModal').classList.contains('hidden') && !document.getElementById('autoSyncModal').classList.contains('hidden') && document.body.classList.contains('overflow-hidden')") as? Bool) == true, "Scroll-lock unlocked prematurely while autoSyncModal still open")
        try h.eval("document.getElementById('btnCloseAutoSync').click()")
        try check((try h.eval("document.getElementById('autoSyncModal').classList.contains('hidden') && !document.body.classList.contains('overflow-hidden')") as? Bool) == true, "Body scroll-lock remained after closing autoSyncModal")
    }

    // 3. Multi-viewport layout, subtabs, and TH <-> EN i18n checks
    let viewports: [(String, CGFloat, CGFloat, Bool)] = [
        ("Mac 1440x900", 1440, 900, false),
        ("iPad Portrait 768x1024", 768, 1024, false),
        ("iPad Landscape 1024x768", 1024, 768, false),
        ("iPhone 390x844", 390, 844, true),
        ("iPhone SE 375x667", 375, 667, true)
    ]

    for (vpName, w, hPx, isMobile) in viewports {
        try step("Viewport \(vpName): all 6 tabs + subtabs + TH/EN overflow & leak checks") {
            try h.resize(width: w, height: hPx)

            // Switch to English
            let curLang = try h.eval("document.documentElement.lang") as? String ?? "th"
            if curLang != "en" {
                try h.eval("document.getElementById('btnToggleLang').click()")
                h.spinRunLoop(seconds: 0.15)
            }

            let tabs = ["overview", "inventory", "brew", "tasting", "wishlist", "strategy"]
            for tab in tabs {
                try h.eval("document.querySelector('.nav-item[data-tab=\"\(tab)\"]').click()")
                h.spinRunLoop(seconds: 0.1)
                try assertNoOverflow(h, label: "\(vpName) [EN] tab=\(tab)")
                try assertNoThaiLeaksInEnglish(h, label: "\(vpName) tab=\(tab)")

                if tab == "brew" {
                    for sub in ["recipes", "ratio", "picker", "deal"] {
                        try h.eval("document.querySelector('.subtab-btn[data-subtab=\"\(sub)\"]').click()")
                        h.spinRunLoop(seconds: 0.08)
                        try assertNoOverflow(h, label: "\(vpName) [EN] brew/\(sub)")
                        try assertNoThaiLeaksInEnglish(h, label: "\(vpName) brew/\(sub)")
                        if isMobile && sub == "picker" {
                            try assertTouchTargets(h, selector: ".timer-preset", label: vpName)
                        }
                    }
                }
                if tab == "wishlist" {
                    for wsub in ["my-wishlist", "encyclopedia"] {
                        try h.eval("document.querySelector('.wl-subtab-btn[data-wl-subtab=\"\(wsub)\"]').click()")
                        h.spinRunLoop(seconds: 0.08)
                        try assertNoOverflow(h, label: "\(vpName) [EN] wishlist/\(wsub)")
                        try assertNoThaiLeaksInEnglish(h, label: "\(vpName) wishlist/\(wsub)")
                    }
                }
                if isMobile && tab == "overview" {
                    try assertTouchTargets(h, selector: "#btnOpenSidebar", label: vpName)
                    try assertTouchTargets(h, selector: ".rate-chip", label: vpName)
                }
                if isMobile && tab == "inventory" {
                    try assertTouchTargets(h, selector: "#inventoryList button[data-action]", label: vpName)
                }
            }

            if isMobile {
                // Verify modal touch targets (>=44px) on mobile
                try h.eval("document.querySelector('.nav-item[data-tab=\"overview\"]').click()")
                try h.eval("document.getElementById('btnHeroQuickBrew').click()")
                h.spinRunLoop(seconds: 0.1)
                try assertTouchTargets(h, selector: "#quickBrewModal .modal-close-btn", label: vpName)
                try assertTouchTargets(h, selector: "#quickBrewModal .gram-chip", label: vpName)
                try assertTouchTargets(h, selector: "#quickBrewModal .cup-chip", label: vpName)
                try h.eval("document.getElementById('btnCloseQuickBrew').click()")
            }

            // Switch back to Thai and verify no overflow
            try h.eval("document.getElementById('btnToggleLang').click()")
            h.spinRunLoop(seconds: 0.12)
            let restoredLang = try h.eval("document.documentElement.lang") as? String
            try check(restoredLang == "th", "Failed to toggle back to TH on \(vpName)")
            try assertNoOverflow(h, label: "\(vpName) [TH]")
            try h.eval("document.getElementById('toastBox').innerHTML = ''")
        }
    }

    try check(h.capturedErrors.isEmpty, "Unhandled JS/console errors during WebKit suite: \(h.capturedErrors)")
    print("\n📊 WebKit Summary: \(passedCount) check groups passed, 0 console/JS errors\n")
}

do {
    try runVerification()
} catch {
    fputs("\n❌ WebKit Verification Failed: \(error)\n\n", stderr)
    exit(1)
}
