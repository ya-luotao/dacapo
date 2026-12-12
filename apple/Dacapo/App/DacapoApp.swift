import SwiftUI
import WebKit

@main
struct DacapoApp: App {
    #if os(macOS)
    @NSApplicationDelegateAdaptor private var delegate: AppDelegate
    #endif
    @Environment(\.scenePhase) private var scenePhase
    // App.init runs before UIApplicationMain. Let SwiftUI create the web view with the scene.
    @StateObject private var session = AppSession()

    var body: some Scene {
        // One window: the app has one web view and one practice state. On iPhone and iPad the
        // Info.plist turns multiple scenes off.
        #if os(macOS)
        Window("dacapo", id: "main") { content }
            .defaultSize(width: 1280, height: 820)
            .windowResizability(.contentMinSize)
            .commands { AppCommands(host: session.host, harness: session.harness) }
        #else
        WindowGroup { content }
            .commands { AppCommands(host: session.host, harness: session.harness) }
        #endif
    }

    private var content: some View {
        WebContainer(webView: session.host.webView)
            .background(Color.paper)
            #if os(macOS)
            .frame(minWidth: 720, minHeight: 560)
            #else
            .ignoresSafeArea()
            #endif
            .onChange(of: scenePhase) { _, phase in
                #if os(iOS)
                // Inactive (Control Center, the app switcher) keeps the page on screen; only
                // leaving for the background hides it.
                if phase == .background { session.host.setVisible(false) }
                if phase == .active { session.host.setVisible(true) }
                #endif
            }
            #if DEBUG
            .task { await session.harness.runLaunchArguments() }
            #endif
    }
}

@MainActor
private final class AppSession: ObservableObject {
    let host: WebHost
    #if os(macOS)
    private let visibility: WindowVisibility
    #endif
    #if DEBUG
    let harness: Harness
    #else
    let harness: Harness? = nil
    #endif

    init() {
        #if os(iOS)
        AudioSession.configure()
        #endif
        host = WebHost()
        #if os(macOS)
        visibility = WindowVisibility(host: host)
        #endif
        #if DEBUG
        harness = Harness(host: host)
        #endif
    }
}

#if os(macOS)
final class AppDelegate: NSObject, NSApplicationDelegate {
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}
#endif

#if !DEBUG
/// Release builds have no test harness (Dacapo/Debug is excluded from them).
typealias Harness = Never
#endif
