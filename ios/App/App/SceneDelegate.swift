import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = PitchwordViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

/// Bridge mit den app-eigenen Plugins (hier: App-Symbol wechseln)
class PitchwordViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppIconPlugin())
    }
}

/// Alternatives App-Symbol setzen. Die Symbole liegen als AppIcon-*.appiconset im Asset-Katalog
/// und stehen in ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES. Leerer Name = Standard-Symbol.
@objc(AppIconPlugin)
public class AppIconPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppIconPlugin"
    public let jsName = "AppIcon"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)
    ]
    private let allowed: Set<String> = [
        "AppIcon-Roadshow", "AppIcon-Underwriter", "AppIcon-Bookbuilding",
        "AppIcon-Bullhorn", "AppIcon-Listing", "AppIcon-CapTable"
    ]

    @objc func get(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            call.resolve([
                "name": UIApplication.shared.alternateIconName ?? "",
                "supported": UIApplication.shared.supportsAlternateIcons
            ])
        }
    }

    @objc func set(_ call: CAPPluginCall) {
        let name = call.getString("name") ?? ""
        let target: String? = name.isEmpty ? nil : name
        if let t = target, !allowed.contains(t) {
            call.reject("Unbekanntes App-Symbol")
            return
        }
        DispatchQueue.main.async {
            guard UIApplication.shared.supportsAlternateIcons else {
                call.reject("Alternative App-Symbole werden nicht unterstützt")
                return
            }
            if UIApplication.shared.alternateIconName == target {
                call.resolve()
                return
            }
            UIApplication.shared.setAlternateIconName(target) { error in
                if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
            }
        }
    }
}
