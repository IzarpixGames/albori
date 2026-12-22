// La finestra di Albori: accende il piccolo server locale e ci guarda dentro.
import Cocoa
import WebKit

final class App: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate, NSWindowDelegate {
  var finestra: NSWindow!, vista: WKWebView!, server: Process?, tubo = Pipe(), prove = 0, chiude = false, cadute = 0
  let indirizzo = URL(string: "http://127.0.0.1:4827/")!
  let cartella = NSHomeDirectory() + "/Library/Application Support/Albori/gioco"

  func applicationDidFinishLaunching(_ n: Notification) {
    menu(); let c = WKWebViewConfiguration(); c.mediaTypesRequiringUserActionForPlayback = []
    vista = WKWebView(frame: .zero, configuration: c); vista.uiDelegate = self; vista.navigationDelegate = self; vista.underPageBackgroundColor = NSColor(red: 0.13, green: 0.07, blue: 0.18, alpha: 1)
    finestra = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1440, height: 880), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    finestra.title = "Albori"; finestra.contentView = vista; finestra.minSize = NSSize(width: 900, height: 600); finestra.backgroundColor = vista.underPageBackgroundColor; finestra.collectionBehavior = [.fullScreenPrimary]; finestra.center(); finestra.setFrameAutosaveName("Albori"); finestra.isReleasedWhenClosed = false; finestra.delegate = self
    finestra.makeKeyAndOrderFront(nil); NSApp.activate(ignoringOtherApps: true); accendi(); aspetta()
  }
  func accendi() {
    let script = cartella + "/strumenti/serve.mjs"; guard FileManager.default.fileExists(atPath: script) else { return errore("Il gioco non è installato", "Apri «crea-app.command» nella sottocartella app di Albori.") }
    guard let node = ["/opt/homebrew/bin/node", "/usr/local/bin/node", "/usr/bin/node"].first(where: { FileManager.default.isExecutableFile(atPath: $0) }) else { return errore("Manca Node", "Albori ha bisogno di Node per funzionare. Si installa da nodejs.org.") }
    tubo = Pipe(); let p = Process(); p.executableURL = URL(fileURLWithPath: node); p.arguments = [script, "--con-app"]; p.standardInput = tubo; p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice; p.terminationHandler = { [weak self] _ in DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { guard let s = self, !s.chiude, s.cadute < 5 else { return }; s.cadute += 1; s.accendi() } }; do { try p.run(); server = p } catch { errore("Albori non parte", error.localizedDescription) }
  }
  func aspetta() {
    var r = URLRequest(url: indirizzo.appendingPathComponent("api/ciao")); r.timeoutInterval = 1; r.cachePolicy = .reloadIgnoringLocalCacheData
    URLSession.shared.dataTask(with: r) { d, _, _ in DispatchQueue.main.async {
      if let d = d, String(data: d, encoding: .utf8)?.contains("albori") == true { self.vista.load(URLRequest(url: self.indirizzo)) }
      else { self.prove += 1; if self.prove < 60 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { self.aspetta() } } else { self.errore("Albori non risponde", "La porta 4827 forse è occupata da un altro programma.") } }
    } }.resume()
  }
  func errore(_ t: String, _ d: String) { let a = NSAlert(); a.messageText = t; a.informativeText = d; a.runModal(); NSApp.terminate(nil) }

  // prima di chiudere, il mondo si salva
  func applicationShouldTerminate(_ s: NSApplication) -> NSApplication.TerminateReply {
    guard vista?.url != nil else { return .terminateNow }; var fatto = false; let fine = { if !fatto { fatto = true; NSApp.reply(toApplicationShouldTerminate: true) } }
    vista.callAsyncJavaScript("await window.albori?.salva?.(); return true", arguments: [:], in: nil, in: .page) { _ in fine() }; DispatchQueue.main.asyncAfter(deadline: .now() + 4, execute: fine); return .terminateLater
  }
  func applicationWillTerminate(_ n: Notification) { chiude = true; try? tubo.fileHandleForWriting.close(); server?.terminate() }
  func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }

  // i collegamenti esterni vanno nel browser, l'esportazione in Download
  func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? { if let u = a.request.url, u.scheme == "https" { NSWorkspace.shared.open(u) }; return nil }
  func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler h: @escaping (WKNavigationActionPolicy) -> Void) { if a.shouldPerformDownload { return h(.download) }; let u = a.request.url; if u?.host == "127.0.0.1" || u?.scheme == "about" || u?.scheme == "blob" { h(.allow) } else { if let u = u, u.scheme == "https" { NSWorkspace.shared.open(u) }; h(.cancel) } }
  func webView(_ w: WKWebView, navigationAction a: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
  func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename s: String, completionHandler h: @escaping (URL?) -> Void) { let dir = FileManager.default.urls(for: .downloadsDirectory, in: .userDomainMask)[0]; var u = dir.appendingPathComponent(s), i = 2; while FileManager.default.fileExists(atPath: u.path) { u = dir.appendingPathComponent("\(i)-\(s)"); i += 1 }; h(u); DispatchQueue.main.asyncAfter(deadline: .now() + 1) { NSWorkspace.shared.activateFileViewerSelecting([u]) } }
  func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping ([URL]?) -> Void) { let o = NSOpenPanel(); o.allowsMultipleSelection = false; o.canChooseDirectories = false; o.beginSheetModal(for: finestra) { r in h(r == .OK ? o.urls : nil) } }
  func webViewWebContentProcessDidTerminate(_ w: WKWebView) { w.reload() }

  func menu() {
    let m = NSMenu(), a = NSMenuItem(), am = NSMenu(); a.submenu = am; am.addItem(withTitle: "Nascondi Albori", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h"); am.addItem(.separator()); am.addItem(withTitle: "Esci da Albori", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"); m.addItem(a)
    let e = NSMenuItem(), em = NSMenu(title: "Modifica"); e.submenu = em; em.addItem(withTitle: "Taglia", action: #selector(NSText.cut(_:)), keyEquivalent: "x"); em.addItem(withTitle: "Copia", action: #selector(NSText.copy(_:)), keyEquivalent: "c"); em.addItem(withTitle: "Incolla", action: #selector(NSText.paste(_:)), keyEquivalent: "v"); em.addItem(withTitle: "Seleziona tutto", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a"); m.addItem(e)
    let f = NSMenuItem(), fm = NSMenu(title: "Finestra"); f.submenu = fm; let s = fm.addItem(withTitle: "Schermo intero", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f"); s.keyEquivalentModifierMask = [.command, .control]; fm.addItem(withTitle: "Riduci", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m"); fm.addItem(withTitle: "Chiudi", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w"); m.addItem(f); NSApp.mainMenu = m
  }
}
let app = NSApplication.shared, d = App(); app.delegate = d; app.setActivationPolicy(.regular); app.run()
