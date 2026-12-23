# 04 — Browser Fabric: Access the browser and extensions

> This file directly answers the request: Evifact should be able to use the real user's browser, logged sessions, and most of its extensions, and take advantage of the `browse-extension-bridge` experience, **without** repeating what PR #386 dropped.

## 1. Goals and non-goals

**Goals**
- Use the user's real browser with their logged profiles and sessions (Chrome/Edge/Brave/Chromium/Vivaldi/Arc, and later Firefox/Safari).
- Work with tabs, pages, DOM/accessibility, network, cookies/storage, downloads, dialogs, file uploads, screenshots, developer tools, **with safeguards** interception, scripting, and directories.
- Interact with **browser extensions** in legitimate and stable ways: running them as they are in the browser, automating their pages/services through the browser itself, using their public protocols if they exist, and avoiding hijacking private hosts.
- Transparency: Each bridge carefully declares what it can guarantee and what it cannot; Power knows its limits.
- User experience: Easy pairing, clear approvals for each asset/action, instant withdrawal, no passwords or secrets copied to capabilities.

**non-goals**
- Hacking/modifying closed add-ons, registering a native-messaging host as another add-on, or spoofing an undocumented private protocol (ChatGPT/Claude) — **explicit policy: Denied**.
- Bypass CAPTCHA/2FA/payment verification.
- Run the user's browser without his knowledge/consent or break the isolation between profiles.

## 2. Access layers (ordered by priority and capabilities)

| Layer | Method | Recorded session | Raw intercept + unwrite | Plugin integration | When to use |
|---|---|---|---|---|---|
| **A. CDP Attach** | `--remote-debugging` or `chrome://inspect/#remote-debugging` → CDP point on loopback | Yes (user profile) | Yes (`Fetch`, `Network`, `Runtime`) | All loaded extensions work as usual | Chrome 144+ (user approves every connection; automation bar) |
| **B. Evifact Bridge Extension (MV3)** | First add-on from Evifact + local relay loopback WS + association code | Yes (same file) | Yes via `chrome.debugger` (CDP inside extension) + `webRequest` | Full browser context access; Automate any add-on pages/service | when remote debugging cannot/will not be enabled; Or to manage precise grants within the browser |
| **C. WebDriver BiDi** | W3C protocol via browser driver | with custom file/or depending on browser support | Partial (interception/network depending on browser) | Firefox (premium); Safari WebDriver | Firefox/Safari, and cross-browser testing |
| **D. Tool Bridges (MCP/CLI)** | OpenCode Browse `browse` CLI/MCP; Playwright MCP; chrome-devtools-mcp; Other servers | By tool | Declare only what the tool makes available | By tool | Exploit what is already installed/associated; Readings within the stated limits |
| **E. WebMCP Consumer** | JS tools that the site advertises via WebMCP | via the layer that manages the page | according to the host layer | — | when the site provides them (improving quality/accuracy) |
| **F. Extension Adapters** | Extension-specific integrations via its **public/documented** interface only (generic MCP/CLI/WS, `externally_connectable` if allowed, or explicit messages) | By extension | claims no more than what | Advanced | makes available to extensions that open a public protocol or whose open code we own/create |
| **G. OS UI Fallback ** | Accessibility/Mouse/Pad/System-wide snapshots | Anything visible | No (unless interception via bridge) | Any add-on/application | Last resort; Requires explicit granting and supervision |

**Selection rule:** `auto` A, then B, then C, then D are preferred; It rejects any bridge that does not declare the required guarantee for the operation (such as “intercept and unwrite” during learning or “raw capture” for verification) and returns a clear `next`.

## 3. CDP Attach Bridge (based on api-anything experience)

**How it works**
- User enables “Allow remote debugging for this browser instance” in `chrome://inspect/#remote-debugging` (Chrome 144+) or runs Chrome with remote debugging flag on the loopback port; Chrome shows an automation bar and asks for approval for each new connection.
- Evifact detects the point via `DevToolsActivePort` or controlled loopback scan (127.0.0.1 only), checks the response, then connects via WebSocket CDP.
- Creates its own context/tabs or runs in the user's context depending on the session type: `user` (user tabs/session with granular granting) or `isolated` (as separate context as possible while keeping plugins loaded).
- Installed add-ons remain working and are not modified. Evifact does not touch its files.

**Guaranteed capabilities in this way**
- `Network`/`Fetch` to capture and intercept exchanges and unwrites while learning.
- `Runtime`/`Page`/`DOM`/`Accessibility`/`Input`/`Target` for tabs, iframes, service workers, and add-on pages (`chrome-extension://`).
- `Browser.setDownloadBehavior` to prevent unwanted downloads, `Page.javascriptDialogOpening` for dialog policy, basket/manual delivery.
- `Emulation.setDeviceMetricsOverride` and performance/network tools.

**Boundaries and lesson**
- Requires user intervention/security approval; Not suitable for environments that do not allow it → Use extension B.
- Mode `user` must be policy restricted: do not run untrusted catalog capabilities in the user context without granting; Rules taken from api-anything experiment (deny write/intercept operations in unsafe context with `next`).
- We do not assume that every browser supports CDP in the same way; We check and announce supported versions.

## 4. Added Evifact Bridge (MV3) — the practical heart for everyday use

**Goal:** Experience “Turn on Evifact → Your Real Browser Works” experience without setting up remote debugging, with security and alignment with browser/organization policies.

### 4.1 Architecture
```text
Chrome (real user profile)
  ├─ Evifact Bridge Extension (MV3)
  │ ├─ service-worker.ts (background) ← WebSocket to local relay (127.0.0.1:PORT) with association code
  │ ├─ content/agent.ts (optional) ← Automate DOM/snapshots/insertion when needed
  │ ├─ popup/options ← View status, approvals, withdraw grants, request association
  │ └─ chrome.debugger sessions ← CDP per tab/target with explicit consent
  │
  └─ evifactd (loopback only)
       ├─ WS server /bridge/extension (code + origin + check messages)
       ├─ Bridge Router (routes commands, enforces policy and grants)
       └─ Adapters (CdpLike adapter via extension)
```

**Why is WebSocket loopback added to relay instead of native messaging as default?**
- Works on all platforms without complex host system registration/heavy institutional policies.
- Separates the add-on from the daemon; Association with symbol + asset list.
- Allows the user to see and withdraw the connection.
- **Native messaging** remains an option **for our add-on only** and with explicit consent (unique hostname `com.evifact.bridge`, no modification to any other host) for those who want higher durability/specific environments; Never use other people's add-ons.

### 4.2 Permissions — Minimum possible request
| Validity | Usage | Note |
|---|---|---|
| `debugger` | CDP per target/tab (grid, DOM, input, capture) | Most important validity; appear to the user; Doesn't work while DevTools is open on the same tab |
| `tabs` | Titles/links/tabs management | Required for tabs and groups |
| `scripting` | Script injection when needed (fallback/acceleration) | A light alternative to debugger in some reads |
| `webRequest` (Optional) | Read-only network monitoring when debugger is not available | No bodies by default (depending on browser) |
| `cookies` (Optional) | Read reference/session check when granted | Values ​​are not exported to the capacity; Stored encrypted if necessary |
| `storage` | Local settings/grants | No long-term secrets in `storage.local` |
| `host_permissions` | `<all_urls>` Optional at installation time or `activeTab` + opt-in per asset | User granted per asset/class |
| `alarms` | Reconnection/light monitoring | — |
| `downloads` (optional) | Intercept/block downloads | Security policy |

- **We do not** request permissions from other add-ons or tamper with their files.
- The add-on displays in the popup: online, active grants (origin + categories), latest transactions, stop/withdraw buttons.
- **Association:** Short/QR code generated by daemon (`evifact bridge pair --extension`); The daemon only allows `127.0.0.1` + `Origin: chrome-extension://<id>` + valid daemon; Rejects any message that does not match the scheme; message size limit; No random unintended `eval` orders (only authorized contracts).

### 4.3 How do we access “Most Add-ons”?
This is the most important question in the application. The answer is threefold:

**(1) All downloaded add-ons work as they are within the user's browser.**
When Evifact uses the real Chrome file (CDP or extension), all extensions remain active. Our tools reach tabs, pages and grid, i.e. everything plugins do on pages appears in notes/grid/semantic changes. This covers most “I want to use a specific plugin in my workflow” situations.

**(2) Target extension skins themselves across the browser — without touching their protocols.**
- **Extension pages:** Open `chrome-extension://<extension-id>/<path>` as a regular tab (where allowed) and automate it with standard browser privileges. Useful for setup pages/reports/add panels.
- **Service workers and targets:** Via CDP `Target.setDiscoverTargets` and `Target.attachToTarget` the add-on worker and its targets can be monitored; We keep this within “declared limits” (what the browser/extension allows) and use it for evidence, not to modify the behavior of the extension.
- **DOM/accessibility interfaces:** Automate plugin popup/side panel via accessibility/DOM/input when opened or via `chrome.sidePanel`/plugin windows (with an explicit grant policy).
- **Extension List:** Read-only discovery of Chrome files (`Local State` + `Extensions/<id>/<version>/manifest.json` + `Preferences`) similar to `src/extensions.ts` in api-anything, to display “available extensions and which bridge to use” — no writing, no editing.
- **Honestly Restrictions:** Some plugins prevent injection or use `chrome.offscreen`/native messaging/private certificates; With it Evifact may not exceed browser limits. We declare the restriction and do not break it.

**(3) Dedicated bridges over public interfaces only.**
- If the plugin provides a generic MCP/CLI/relay (like OpenCode Browse) → an official `tool-bridge` converter, rejecting what it doesn't support (example from api-anything experience: Browse 0.5.1 does not provide a CDP endpoint and responds 410 on legacy relay routes, blocks cookie values, and does not allow full manual control of conversions, so it is only valid for reads with limited guarantees, and is not claimed for raw capture or intercept/abort).
- If the plugin is **open source or owned by us** and provides a declared `externally_connectable`/messaging/protocol → an official, documented and signed adapter can be written.
- If the plugin is **encapsulated and protocol private** (like ChatGPT/Claude in PR #386) → **no adapter**, no takeover of native hosts, no `CodexDriver`/`ClaudeDriver` derived from closed protocols. The alternative for the user: our browser/add-on (Layer B) for the browser, or using the agent of that add-on itself to perform its tasks and then benefit from the results if he explicitly wants.

**Working model for “extension-agnostic automation”:** Open the tab the way the extension asks (or let the user open it), monitor the DOM/network, perform steps via CDP/extension (read/write by policy), log directories, collect power. This works with thousands of plugins because it works on the page/browser and not on the plugin's internals.

## 5. Evifact Addition Protocol (Draft Contract)

- **Transport:** WebSocket on `ws://127.0.0.1:<port>/bridge/extension` (no TLS on loopback; authentication with association token + session secret + inspection `Origin`). Refusal to link to `0.0.0.0`.
- **Messages:** JSON-RPC-ish with `{id, method, params}` and `{id, ok, result|error}`; 8MB limit per message (large objects via temporary files from the daemon as in Browse's experience, by linking a file path and a hash).
- **Authentication:**
1. The daemon displays an association code (8–9 characters/QR) via CLI/UI; The user enters it into the add-on popup.
2. The extension sends `hello` with the code + protocol version + its capabilities/authorities; The daemon responds with `session_token` + grant list.
3. Each command carries `session_token` + `grant_id`/`capability_call_id`; The daemon rechecks the policy before sending.
- **Minimum tasks for the first method:**
`bridge.status`, `tabs.list|create|activate|group|close`, `page.observe` (title/url/a11y/dom outline), `page.screenshot`, `page.eval` (bound by grant/policy, documented context), `input.click|type|press|select|hover|drag|scroll|moveMouse` (as provided by debugger/CDP), `wait.for` (stateful, non-static), `network.capture.start|stop`, `intercept.policy.set` (intercepting/cancelling write requests), `dialog.handle`, `upload.file`, `downloads.policy`, `handoff.begin|end`, `storage.get/set` (optional granted).
- **Stability:** Automatic reconnection to backoff; ping/pong messages; Deadline for each order (safety ceiling); Cancel via `AbortSignal`; **No static sleep before scan** — scan state first (same principle as browser/api-anything experiment).
- **Checking condition:** `wait_for` Checks immediately and then returns when the condition is true; `timeout` Safety roof only.
- **Errors:** `{code, message, next, data?}` with fixed codes (`bridge_unavailable`, `needs_consent`, `ambiguous_target`, `debugger_busy`, `permission_denied`, `policy_blocked`, …).

## 6. Approvals and authorizations form

**Action categories:** `observe`, `read`, `navigate`, `network`, `input`, `write`, `exec_script`, `storage`, `downloads`, `handoff`.
**Grant scope:** `{bridge_kind, browser_profile?, tab?/origin?, categories[], write_limits?, expires_at, granted_by}`.
**Rules:**
- No `input`/`write`/`exec_script` No explicit grant from the user (or a signed institutional policy acting in its place in a controlled environment).
- During **learning**: All writing is intercepted and cancelled; We record intent and expected outcome as evidence, not implementation.
- During **run**: Write requires `allowWrites` + compatibility with `effects` + confirm/dry test by policy (user confirmation via UI/CLI, or grant authorized write with caps).
- **Instant withdrawal:** from add-on popup or `evifact bridge grants revoke`; Interrupts active sessions.
- **Asset limits:** Each asset (origin) is granted independently; Don't "trust all the web".
- **Protection of secrets:** Cookies/tokens do not enter shared evidence/capabilities; In local directories they are saved encrypted/cleaned as per the learning need, with `session:`/`cookie:` references (api-anything reference style). Any secret value discovered in the seal stop ability draft (`secret_detected`).
- **Isolation between personal files:** A bridge that serves a specific file/tab and does not open any other automatically; Show the active tab in the plugin's UI in action (transparency).
- **Human Handoff:** When CAPTCHA/2FA/push/verify: Evifact stops, displays the reason, leaves control to the user, and waits for a resume signal; He doesn't try to get past it.

## 7. Capture and network policy

- **While learning:** We capture the necessary exchanges (URL, method, filtered headers, status, optional traversal bodies via selection rules/size limits); We do not capture huge static resources by default.
- **Conversions:** We implement a conversion policy (do not follow a jump unless allowed/registered) as controlled reading systems do; Intercept via `Fetch` in CDP (CDP or `chrome.debugger` inside extension).
- **Write:** Automatic classification (method unsafe, change state, financial transaction, delete, send message, ...) -> while learning an asset is rejected/cancelled.
- **Timelines and deadlines:** Every step has a ceiling; Each run has a deadline; Cancel Collaborator.
- **Directory formats:** Network events/DOM/accessibility differences/files as semantic directory records (detailed in `05`).
- **Privacy:** The user sees what is recorded; There are “No Objects,” “Strict Redaction,” and “Local Recording Only” modes; Telemetry is off by default.

## 8. Compatibility (high-level matrix)

| Browser | A. CDP Attach | B. Evifact Extension | C. BiDi | Notes |
|---|---|---|---|---|
| Chrome 144+ | Yes (officially supported with approval) | Yes (MV3) | via chromedriver (later) | High priority |
| Microsoft Edge | Mostly (same engine; checks) | Yes (MV3) | Later | We're testing versions |
| Brave / Vivaldi / Chromium / Arc | Depending on activation support | Yes (MV3) | — | We announce the status of each browser |
| Firefox | No (CDP does not match) | No (different WebExtensions) | Yes (WebDriver BiDi) | Layer C later |
| Safari | No | No | WebDriver (macOS) | Later; More restrictions |

**Bridge Capabilities Matrix (calculated programmatically in `adapter.describe()`):**
`raw-network`, `intercept-abort`, `network-bodies`, `signed-in-profile`, `multi-tab`, `extension-pages`, `service-worker-targets`, `downloads-control`, `dialog-control`, `uploads`, `screenshots`, `a11y-tree`, `input-precision`, `persistent-session`, `handoff`.

## 9. Lessons `browse-extension-bridge` and PR #386 (practical summary)

**We benefit:**
- Detect read-only browsers/profiles and extensions (`src/extensions.ts`).
- Coupling with code via relay loopback (OpenCode Browse style) and tool-level bridge idea when raw CDP is not available.
- Explicitly restrict bridge limits: Browse is read-only due to lack of CDP/raw capture/full transfer control, rejecting unprotected operations.
- CDP attach with user sessions is the supported route when remote debugging is available.
- Implementation principles: `spawn` no shell, strict timeout, limit output size, move large objects via temporary files, close tabs created by the bridge, do not assume CDP endpoint for a tool that does not provide it.

**We do not benefit/reject:**
- Hijacking native-host manifests for closed plugins, or entire unguarded drivers over private, mutable protocols.
- Claim that a tool-level bridge has raw write/interception protection that it does not.
- Forcing the user into an isolated profile when in their registered browser, or vice versa: running untrusted capabilities in their context without permission.

## 10. Bridge quality testing

- **Adapter nodes:** Each bridge has a rule (capability/limitations) tests that do not change and are silent.
- **Local testing environment:** Fixture pages/service on localhost covering: DOM, iframes, dialogs, downloads, uploads, web, conversions, writing template, demo page.
- **Extension tests:** Module for message/scheme/authentication handler; Integration with real Chrome (offline) where available.
- **Hacking/Security Simulation:** No token message, wrong origin, attempted undisclosed trace, injection via page content (treated as data), secret inside draft, replay.
- **Metrics:** Success rate of operations per bridge/browser, waiting time, ambiguity errors, secret leaks (must be 0).
- **Cross-platform tests:** Windows/macOS/Linux in CI; Real browser tests are labeled and run where the environment allows, and an alternative is CDP/WS emulation for deterministic tests.
