const MILLENNIUM_IS_CLIENT_MODULE = true;
const pluginName = "console-boot-splash";

function InitializePlugins() {
    var _a, _b;
    (_a = (window.PLUGIN_LIST || (window.PLUGIN_LIST = {})))[pluginName] || (_a[pluginName] = {});
    (_b = (window.MILLENNIUM_PLUGIN_SETTINGS_STORE || (window.MILLENNIUM_PLUGIN_SETTINGS_STORE = {})))[pluginName] || (_b[pluginName] = {});
    window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS || (window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS = {});

    let IPCType;
    (function (IPCType) {
        IPCType[IPCType["CallServerMethod"] = 0] = "CallServerMethod";
    })(IPCType || (IPCType = {}));

    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    let IPCMessageId = `Millennium.Internal.IPC.[${pluginName}]`;
    let isClientModule = MILLENNIUM_IS_CLIENT_MODULE;
    const ComponentTypeMap = {
        DropDown: ['string', 'number', 'boolean'],
        NumberTextInput: ['number'],
        StringTextInput: ['string'],
        FloatTextInput: ['number'],
        CheckBox: ['boolean'],
        NumberSlider: ['number'],
        FloatSlider: ['number'],
    };
    MillenniumStore.ignoreProxyFlag = false;

    function DelegateToBackend(pName, name, value) {
        return MILLENNIUM_BACKEND_IPC.postMessage(IPCType.CallServerMethod, {
            pluginName: pName,
            methodName: '__builtins__.__update_settings_value__',
            argumentList: { name, value },
        });
    }

    async function ClientInitializeIPC() {
        while (typeof MainWindowBrowserManager === 'undefined') {
            await new Promise((resolve) => setTimeout(resolve, 0));
        }
        MainWindowBrowserManager?.m_browser?.on('message', (messageId, data) => {
            if (messageId !== IPCMessageId) return;
            const { name, value } = JSON.parse(data);
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[name] = value;
            DelegateToBackend(pluginName, name, value);
            MillenniumStore.ignoreProxyFlag = false;
        });
    }
    if (isClientModule) ClientInitializeIPC();

    const StartSettingPropagation = (name, value) => {
        if (MillenniumStore.ignoreProxyFlag) return;
        if (isClientModule) {
            DelegateToBackend(pluginName, name, value);
            if (typeof MainWindowBrowserManager !== 'undefined') {
                MainWindowBrowserManager?.m_browser?.PostMessage(IPCMessageId, JSON.stringify({ name, value }));
            }
        } else {
            SteamClient.BrowserView.PostMessageToParent(IPCMessageId, JSON.stringify({ name, value }));
        }
    };

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    const DefinePluginSetting = (obj) => {
        return new Proxy(obj, {
            set(target, property, value) {
                if (!(property in target)) {
                    throw new TypeError(`Property ${String(property)} does not exist on plugin settings`);
                }
                const settingType = ComponentTypeMap[target[property].type];
                const range = target[property]?.range;
                if (settingType.includes('number') && typeof value === 'number') {
                    if (range) value = clamp(value, range[0], range[1]);
                    value || (value = 0);
                }
                if (!settingType.includes(typeof value)) {
                    throw new TypeError(`Expected ${settingType.join(' or ')}, got ${typeof value}`);
                }
                target[property].value = value;
                StartSettingPropagation(String(property), value);
                return true;
            },
            get(target, property) {
                if (property === '__raw_get_internals__') return target;
                if (property in target) return target[property].value;
                return undefined;
            },
        });
    };

    MillenniumStore.DefinePluginSetting = DefinePluginSetting;
    MillenniumStore.settingsStore = DefinePluginSetting({});
}
InitializePlugins();

const __call_server_method__ = (methodName, kwargs) => Millennium.callServerMethod(pluginName, methodName, kwargs);
function __wrapped_callable__(route) {
    if (route.startsWith('webkit:')) {
        return MILLENNIUM_API.callable(
            (methodName, kwargs) => MILLENNIUM_API.__INTERNAL_CALL_WEBKIT_METHOD__(pluginName, methodName, kwargs),
            route.replace(/^webkit:/, '')
        );
    }
    return MILLENNIUM_API.callable(__call_server_method__, route);
}

let PluginEntryPointMain = function () {
    return (function (exports, client) {
        'use strict';

        const STORAGE_KEY = 'console-boot-splash.settings.v2';
        const SESSION_KEY = 'console-boot-splash.lastSession.v1';
        const LAST_CONSOLE_KEY = 'console-boot-splash.lastConsole.v1';
        const OVERLAY_ID = 'cbs-boot-overlay';
        const STYLE_ID = 'cbs-boot-style';
        const SUPPRESS_ID = 'cbs-suppress-theme-loader';
        const SPLASH_POPUP_NAME = 'CBS_BootSplash';

        // Valve Popup CreationFlags (chunk~1fa4b8f2ff.js):
        // NoTaskbarIcon(8) | Composited(256) | AlwaysOnTop(8192) | NoWindowShadow(16384)
        // | NoMinimize(32768) | NoRoundedCorners(262144) | NoWindowTransitions(33554432)
        const SPLASH_CREATION_FLAGS = 8 | 256 | 8192 | 16384 | 32768 | 262144 | 33554432;

        const getBootMediaRpc = __wrapped_callable__('GetBootMedia');
        const getHardwareAudioRpc = __wrapped_callable__('GetHardwareAudio');

        const CONSOLES = [
            // PlayStation
            { id: 'ps1',      brand: 'PlayStation', name: 'PlayStation 1',        short: 'PS1',      year: '1994', bg: '#000000', durSec: 13.0, light: false },
            { id: 'ps2',      brand: 'PlayStation', name: 'PlayStation 2',        short: 'PS2',      year: '2000', bg: '#000000', durSec: 10.8, light: false },
            { id: 'ps3',      brand: 'PlayStation', name: 'PlayStation 3',        short: 'PS3',      year: '2006', bg: '#000000', durSec: 6.4,  light: false },
            { id: 'ps4',      brand: 'PlayStation', name: 'PlayStation 4',        short: 'PS4',      year: '2013', bg: '#000000', durSec: 10.5, light: false },
            { id: 'ps5',      brand: 'PlayStation', name: 'PlayStation 5',        short: 'PS5',      year: '2020', bg: '#000000', durSec: 13.0, light: false },
            { id: 'psp',      brand: 'PlayStation', name: 'PlayStation Portable', short: 'PSP',      year: '2004', bg: '#000000', durSec: 8.0,  light: false },
            // Nintendo
            { id: 'gb',       brand: 'Nintendo',    name: 'Game Boy',             short: 'GB',       year: '1989', bg: '#FFFFFF', durSec: 4.2,  light: true  },
            { id: 'gba',      brand: 'Nintendo',    name: 'Game Boy Advance',     short: 'GBA',      year: '2001', bg: '#FFFFFF', durSec: 4.1,  light: true  },
            { id: 'gamecube', brand: 'Nintendo',    name: 'Nintendo GameCube',    short: 'GC',       year: '2001', bg: '#000000', durSec: 5.6,  light: false },
            { id: 'nds',      brand: 'Nintendo',    name: 'Nintendo DS',          short: 'NDS',      year: '2004', bg: '#FDFDFD', durSec: 4.5,  light: true  },
            { id: 'wii',      brand: 'Nintendo',    name: 'Nintendo Wii',         short: 'Wii',      year: '2006', bg: '#000000', durSec: 10.6, light: false },
            { id: '3ds',      brand: 'Nintendo',    name: 'Nintendo 3DS',         short: '3DS',      year: '2011', bg: '#000000', durSec: 4.9,  light: false },
            { id: 'wiiu',     brand: 'Nintendo',    name: 'Nintendo Wii U',       short: 'Wii U',    year: '2012', bg: '#F6F6F6', durSec: 10.6, light: true  },
            { id: 'switch',   brand: 'Nintendo',    name: 'Nintendo Switch',      short: 'Switch',   year: '2017', bg: '#F2211B', durSec: 4.9,  light: false },
            { id: 'switch2',  brand: 'Nintendo',    name: 'Nintendo Switch 2',    short: 'Switch 2', year: '2025', bg: '#E10F12', durSec: 5.2,  light: false },
            // Xbox
            { id: 'xbox',     brand: 'Xbox',        name: 'Xbox (Original)',      short: 'Xbox',     year: '2001', bg: '#000000', durSec: 8.5,  light: false },
            { id: 'xbox360',  brand: 'Xbox',        name: 'Xbox 360',             short: 'X360',     year: '2005', bg: '#D1D0D3', durSec: 8.1,  light: true  },
            { id: 'xboxone',  brand: 'Xbox',        name: 'Xbox One',             short: 'XOne',     year: '2013', bg: '#02721B', durSec: 5.8,  light: false },
            { id: 'xboxsx',   brand: 'Xbox',        name: 'Xbox Series X|S',      short: 'XSX',      year: '2020', bg: '#000000', durSec: 9.6,  light: false },
            // Windows
            { id: 'win95',    brand: 'Windows',     name: 'Windows 95',           short: 'Win95',    year: '1995', bg: '#000000', durSec: 5.2,  light: false },
            { id: 'win98',    brand: 'Windows',     name: 'Windows 98',           short: 'Win98',    year: '1998', bg: '#000000', durSec: 6.8,  light: false },
            { id: 'win2000',  brand: 'Windows',     name: 'Windows 2000',         short: 'Win2000',  year: '2000', bg: '#FFFFFF', durSec: 5.3,  light: true  },
            { id: 'winxp',    brand: 'Windows',     name: 'Windows XP',           short: 'WinXP',    year: '2001', bg: '#000000', durSec: 4.9,  light: false },
            { id: 'winvista', brand: 'Windows',     name: 'Windows Vista',        short: 'Vista',    year: '2007', bg: '#000000', durSec: 5.0,  light: false },
            { id: 'win7',     brand: 'Windows',     name: 'Windows 7',            short: 'Win7',     year: '2009', bg: '#000000', durSec: 6.8,  light: false },
            // SEGA
            { id: 'megadrive',   brand: 'SEGA',     name: 'SEGA Mega Drive',      short: 'Genesis',  year: '1988', bg: '#000000', durSec: 3.6,  light: false },
            { id: 'segacd',      brand: 'SEGA',     name: 'SEGA CD / Mega-CD',    short: 'Sega CD',  year: '1991', bg: '#000000', durSec: 7.7,  light: false },
            { id: 'saturn',      brand: 'SEGA',     name: 'SEGA Saturn',          short: 'Saturn',   year: '1994', bg: '#000000', durSec: 9.8,  light: false },
            { id: 'dreamcast',   brand: 'SEGA',     name: 'SEGA Dreamcast',       short: 'Dreamcast',year: '1998', bg: '#FFFFFF', durSec: 8.5,  light: true  },
            // Atari
            { id: 'atarivcs',    brand: 'Atari',    name: 'Atari VCS',            short: 'Atari VCS',year: '1977', bg: '#000000', durSec: 10.0, light: false },
            { id: 'atari7800',   brand: 'Atari',    name: 'Atari 7800',           short: 'Atari 7800',year:'1986', bg: '#000000', durSec: 3.9,  light: false },
            { id: 'atarijaguar', brand: 'Atari',    name: 'Atari Jaguar',         short: 'Jaguar',   year: '1993', bg: '#000000', durSec: 13.8, light: false },
            // Classic Phones
            { id: 'nokia',       brand: 'Phones',   name: 'Nokia (Classic)',      short: 'Nokia',    year: '1998', bg: '#FFFFFF', durSec: 4.1,  light: true  },
            { id: 'motorola',    brand: 'Phones',   name: 'Motorola (Hello Moto)',short: 'Motorola', year: '2004', bg: '#000000', durSec: 7.5,  light: false },
            { id: 'sonyericsson',brand: 'Phones',   name: 'Sony Ericsson',        short: 'SEricsson',year: '2004', bg: '#000000', durSec: 4.1,  light: false },
            // Arcade / Classic
            { id: 'neogeo',      brand: 'Classic',  name: 'SNK Neo Geo',          short: 'Neo Geo',  year: '1990', bg: '#000000', durSec: 7.6,  light: false },
        ];

        const CONSOLE_MAP = Object.fromEntries(CONSOLES.map((c) => [c.id, c]));

        const DEFAULT_SETTINGS = {
            enabled: true,
            mode: 'random',
            avoidRepeat: true,
            soundEnabled: true,
            hardwareSoundEnabled: true,
            volume: 80,
            fillMode: 'contain', // 'contain' | 'cover'
            sizeMode: 'fullscreen', // 'fullscreen' | 'window'
            skipOnInput: true,
            enabledIds: CONSOLES.map((c) => c.id),
            knownIds: CONSOLES.map((c) => c.id),
        };

        function loadSettings() {
            const allIds = CONSOLES.map((c) => c.id);
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (!raw) return { ...DEFAULT_SETTINGS, enabledIds: [...allIds], knownIds: [...allIds] };
                const parsed = JSON.parse(raw);
                const validIds = Array.isArray(parsed.enabledIds)
                    ? parsed.enabledIds.filter((id) => Boolean(CONSOLE_MAP[id]))
                    : [...allIds];
                const prevKnown = Array.isArray(parsed.knownIds) ? parsed.knownIds : [];
                const newlyAdded = allIds.filter((id) => !prevKnown.includes(id));
                const mergedEnabled = Array.from(new Set([...(validIds.length ? validIds : allIds), ...newlyAdded]));
                return {
                    ...DEFAULT_SETTINGS,
                    ...parsed,
                    enabledIds: mergedEnabled,
                    knownIds: [...allIds],
                };
            } catch {
                return { ...DEFAULT_SETTINGS, enabledIds: [...allIds], knownIds: [...allIds] };
            }
        }

        function saveSettings(next) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch {}
        }

        let settings = loadSettings();
        let hasBootedThisRuntime = false;
        let activePlaybackCleanup = null;
        let windowHookUnreg = null;

        function pickConsole(forcedId) {
            if (forcedId && CONSOLE_MAP[forcedId]) return CONSOLE_MAP[forcedId];
            if (settings.mode !== 'random' && CONSOLE_MAP[settings.mode]) {
                return CONSOLE_MAP[settings.mode];
            }
            const pool = settings.enabledIds.map((id) => CONSOLE_MAP[id]).filter(Boolean);
            const candidates = pool.length ? pool : CONSOLES;
            if (candidates.length === 1) return candidates[0];

            let lastId = '';
            try {
                lastId = localStorage.getItem(LAST_CONSOLE_KEY) || '';
            } catch {}
            const filtered = settings.avoidRepeat ? candidates.filter((c) => c.id !== lastId) : candidates;
            const list = filtered.length ? filtered : candidates;
            const chosen = list[Math.floor(Math.random() * list.length)];
            try {
                localStorage.setItem(LAST_CONSOLE_KEY, chosen.id);
            } catch {}
            return chosen;
        }

        function base64ToBlobUrlInWindow(targetWin, b64, mime) {
            const bin = atob(b64);
            const len = bin.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = bin.charCodeAt(i);
            }
            const urlWin = targetWin && targetWin.Blob && targetWin.URL ? targetWin : window;
            const blob = new urlWin.Blob([bytes], { type: mime || 'video/webm' });
            return {
                url: urlWin.URL.createObjectURL(blob),
                revoke: () => {
                    try { urlWin.URL.revokeObjectURL(url); } catch {}
                },
            };
        }

        async function fetchMediaRpc(rpcFn, consoleId, label, defaultKind, defaultMime) {
            const t0 = Date.now();
            try {
                const raw = await Promise.race([
                    rpcFn({ console_id: consoleId }),
                    new Promise((resolve) => setTimeout(() => resolve({ __timeout: true }), 10000)),
                ]);
                if (!raw || raw.__timeout) {
                    console.warn(`[ConsoleBootSplash] ${label} timed out/empty for ${consoleId} (${Date.now() - t0}ms)`);
                    return null;
                }
                const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
                if (!res?.ok || !res.b64) {
                    console.warn(`[ConsoleBootSplash] ${label} failed for ${consoleId}:`, res?.error || 'no data');
                    return null;
                }
                console.log(`[ConsoleBootSplash] ${label} ready: ${consoleId} (${res.bytes || 0}B in ${Date.now() - t0}ms)`);
                return {
                    kind: res.kind || defaultKind,
                    mime: res.mime || defaultMime,
                    b64: res.b64,
                };
            } catch (err) {
                console.warn(`[ConsoleBootSplash] ${label} error for ${consoleId}:`, err);
                return null;
            }
        }

        function fetchBootMediaRaw(consoleId) {
            return fetchMediaRpc(getBootMediaRpc, consoleId, 'GetBootMedia', 'video', 'video/webm');
        }

        function fetchHardwareAudioRaw(consoleId) {
            return fetchMediaRpc(getHardwareAudioRpc, consoleId, 'GetHardwareAudio', 'audio', 'audio/ogg');
        }

        function getSplashBounds(desktopWin, sizeMode) {
            if (sizeMode === 'window' && desktopWin && desktopWin.outerWidth >= 320 && desktopWin.outerHeight >= 240) {
                return {
                    left: Math.round(desktopWin.screenX || 0),
                    top: Math.round(desktopWin.screenY || 0),
                    width: Math.round(desktopWin.outerWidth),
                    height: Math.round(desktopWin.outerHeight),
                };
            }
            const scr = desktopWin?.screen || window.screen;
            return {
                left: typeof scr?.availLeft === 'number' ? Math.round(scr.availLeft) : 0,
                top: typeof scr?.availTop === 'number' ? Math.round(scr.availTop) : 0,
                width: Math.max(800, Math.round(scr?.width || scr?.availWidth || 1920)),
                height: Math.max(600, Math.round(scr?.height || scr?.availHeight || 1080)),
            };
        }

        function lockDesktopWindow(desktopPopup) {
            const win = desktopPopup?.window;
            const winApi = win?.SteamClient?.Window;
            if (!win || !winApi) {
                return { unlockAndReveal: () => {} };
            }

            let locked = true;
            let bringArg = 1; // k_EWindowBringToFrontAndForceOS
            const origHide = typeof winApi.HideWindow === 'function' ? winApi.HideWindow.bind(winApi) : null;
            const origShow = typeof winApi.ShowWindow === 'function' ? winApi.ShowWindow.bind(winApi) : null;
            const origBring = typeof winApi.BringToFront === 'function' ? winApi.BringToFront.bind(winApi) : null;
            const origFocus = typeof desktopPopup.Focus === 'function' ? desktopPopup.Focus.bind(desktopPopup) : null;

            const forceHide = () => {
                if (!locked || win.closed) return;
                try { origHide?.(); } catch {}
            };

            const onWinReveal = () => {
                if (!locked || win.closed) return;
                if (!win.document || !win.document.hidden) {
                    forceHide();
                }
            };

            try {
                winApi.ShowWindow = () => {};
                winApi.BringToFront = (arg) => {
                    if (typeof arg === 'number' && arg !== 0) bringArg = arg;
                };
                if (origFocus) {
                    desktopPopup.Focus = (arg) => {
                        if (typeof arg === 'number' && arg !== 0) bringArg = arg;
                    };
                }
            } catch {}

            try { win.document?.addEventListener('visibilitychange', onWinReveal, true); } catch {}
            try { win.addEventListener('focus', onWinReveal, true); } catch {}

            const guardTimer = setInterval(() => {
                if (!locked || win.closed) return;
                if (win.document && !win.document.hidden) {
                    forceHide();
                }
            }, 90);

            forceHide();
            console.log('[ConsoleBootSplash] SP Desktop hidden until boot clip finishes');

            const unlockAndReveal = () => {
                if (!locked) return;
                locked = false;
                clearInterval(guardTimer);
                try { win.document?.removeEventListener('visibilitychange', onWinReveal, true); } catch {}
                try { win.removeEventListener('focus', onWinReveal, true); } catch {}
                try { if (origShow) winApi.ShowWindow = origShow; } catch {}
                try { if (origBring) winApi.BringToFront = origBring; } catch {}
                try { if (origFocus) desktopPopup.Focus = origFocus; } catch {}

                if (!win.closed) {
                    console.log('[ConsoleBootSplash] revealing SP Desktop');
                    try { origShow?.(); } catch {}
                    try { origBring?.(bringArg || 1); } catch {}
                }
            };

            return { unlockAndReveal };
        }

        function openSplashWindow(desktopPopup, chosen, sizeMode, isAliveFn) {
            const pm = window.g_PopupManager;
            const CreatePopup = pm?.constructor?.CreatePopup;
            if (typeof CreatePopup !== 'function') return null;

            try {
                const existing = pm.GetExistingPopup?.(SPLASH_POPUP_NAME);
                if (existing && !existing.BIsClosed?.()) {
                    existing.Close?.();
                }
            } catch {}

            const desktopWin = desktopPopup?.window || window;
            let bounds = getSplashBounds(desktopWin, sizeMode);

            try {
                const created = CreatePopup(SPLASH_POPUP_NAME, {
                    title: chosen.name,
                    dimensions: bounds,
                    eCreationFlags: SPLASH_CREATION_FLAGS,
                    target_browser: desktopPopup?.browser_info,
                    owner_window: window,
                });
                const splashWin = created?.popup;
                if (!splashWin || !splashWin.document) return null;

                const showSplashNow = () => {
                    try {
                        if (splashWin.closed || (isAliveFn && !isAliveFn())) return;
                        splashWin.SteamClient?.Window?.MoveTo?.(bounds.left, bounds.top);
                        splashWin.SteamClient?.Window?.ResizeTo?.(bounds.width, bounds.height, true);
                        splashWin.SteamClient?.Window?.ShowWindow?.();
                        splashWin.SteamClient?.Window?.BringToFront?.(1);
                        splashWin.focus?.();
                    } catch {}
                };

                const onMsg = (ev) => {
                    if (ev?.data === 'popup-created') showSplashNow();
                };
                try { splashWin.addEventListener('message', onMsg); } catch {}

                showSplashNow();
                const t1 = setTimeout(showSplashNow, 60);
                const t2 = setTimeout(showSplashNow, 200);

                if (sizeMode !== 'window' && desktopWin?.SteamClient?.Window?.GetDefaultMonitorDimensions) {
                    desktopWin.SteamClient.Window.GetDefaultMonitorDimensions().then((m) => {
                        try {
                            if (!m || splashWin.closed || (isAliveFn && !isAliveFn())) return;
                            const sx = Number(m.flHorizontalScale) || 1;
                            const sy = Number(m.flVerticalScale) || 1;
                            const ml = Math.round((Number(m.nFullLeft) || 0) / sx);
                            const mt = Math.round((Number(m.nFullTop) || 0) / sy);
                            const mw = Math.ceil((Number(m.nFullWidth) || 0) / sx);
                            const mh = Math.ceil((Number(m.nFullHeight) || 0) / sy);
                            if (mw >= 640 && mh >= 480) {
                                bounds = { left: ml, top: mt, width: mw, height: mh };
                                showSplashNow();
                            }
                        } catch {}
                    }).catch(() => {});
                }

                const disposeWindowHooks = () => {
                    clearTimeout(t1);
                    clearTimeout(t2);
                    try { splashWin.removeEventListener('message', onMsg); } catch {}
                };

                return { win: splashWin, disposeWindowHooks };
            } catch (err) {
                console.warn('[ConsoleBootSplash] CreatePopup unavailable, using inline overlay fallback:', err);
                return null;
            }
        }

        const BOOT_CSS = `
#${OVERLAY_ID} {
    all: initial;
    position: fixed !important;
    inset: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    z-index: 2147483647 !important;
    overflow: hidden !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    user-select: none !important;
    -webkit-user-select: none !important;
    font-family: "Segoe UI", system-ui, -apple-system, sans-serif !important;
    opacity: 1;
    transition: opacity 0.35s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease !important;
}
#${OVERLAY_ID}.cbs-fade-out {
    opacity: 0 !important;
    pointer-events: none !important;
}
#${OVERLAY_ID} video.cbs-video {
    width: 100% !important;
    height: 100% !important;
    display: block !important;
    pointer-events: none !important;
    background: transparent !important;
    transition: opacity 0.25s ease !important;
}
#${OVERLAY_ID} .cbs-skip-hint {
    position: absolute;
    bottom: 18px;
    right: 22px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.03em;
    opacity: 0;
    transition: opacity 0.25s ease;
    pointer-events: none;
    z-index: 5;
    backdrop-filter: blur(6px);
}
#${OVERLAY_ID}.cbs-light .cbs-skip-hint {
    color: rgba(20, 24, 32, 0.65);
    background: rgba(0, 0, 0, 0.08);
}
#${OVERLAY_ID}:not(.cbs-light) .cbs-skip-hint {
    color: rgba(255, 255, 255, 0.65);
    background: rgba(255, 255, 255, 0.12);
}
#${OVERLAY_ID}.cbs-show-hint .cbs-skip-hint {
    opacity: 1;
}
`;

        async function playBootSplash(desktopPopup, options = {}) {
            const desktopWin = desktopPopup?.window;
            const desktopDoc = desktopWin?.document;
            if (!desktopWin || !desktopDoc || !desktopDoc.documentElement) return;

            if (activePlaybackCleanup) {
                activePlaybackCleanup(true);
            }

            const isPreview = Boolean(options.isPreview);
            const chosen = pickConsole(options.forcedConsoleId);
            console.log(`[ConsoleBootSplash] starting ${isPreview ? 'preview' : 'startup'}: ${chosen.id} (${chosen.name}, ~${chosen.durSec}s)`);

            let finished = false;
            const desktopLock = isPreview ? null : lockDesktopWindow(desktopPopup);

            // Suppress SpaceTheme's startup spinner on desktop so it doesn't flash on reveal
            const desktopHead = desktopDoc.head || desktopDoc.documentElement;
            let suppressEl = desktopDoc.getElementById(SUPPRESS_ID);
            if (!suppressEl) {
                suppressEl = desktopDoc.createElement('style');
                suppressEl.id = SUPPRESS_ID;
                suppressEl.textContent = '#st-loading-div, .st-radial-loader { display: none !important; opacity: 0 !important; visibility: hidden !important; }';
                desktopHead.appendChild(suppressEl);
            }

            const splashHandle = openSplashWindow(desktopPopup, chosen, settings.sizeMode, () => !finished);
            const splashWin = splashHandle?.win || null;
            const isStandaloneWindow = Boolean(splashWin && splashWin !== desktopWin);
            const targetWin = isStandaloneWindow ? splashWin : desktopWin;
            const doc = targetWin.document;
            const headTarget = doc.head || doc.documentElement;

            let styleEl = doc.getElementById(STYLE_ID);
            if (!styleEl) {
                styleEl = doc.createElement('style');
                styleEl.id = STYLE_ID;
                styleEl.textContent = BOOT_CSS;
                headTarget.appendChild(styleEl);
            }
            if (isStandaloneWindow) {
                try {
                    doc.documentElement.style.cssText = `margin:0;padding:0;width:100vw;height:100vh;overflow:hidden;background:${chosen.bg};`;
                    if (doc.body) doc.body.style.cssText = `margin:0;padding:0;width:100vw;height:100vh;overflow:hidden;background:${chosen.bg};`;
                } catch {}
            }

            const mountParent = doc.body || doc.documentElement;
            const overlay = doc.createElement('div');
            overlay.id = OVERLAY_ID;
            if (chosen.light) overlay.className = 'cbs-light';
            overlay.style.background = chosen.bg;

            const hint = doc.createElement('div');
            hint.className = 'cbs-skip-hint';
            hint.textContent = `ESC / Click to skip · ${chosen.name}`;
            overlay.appendChild(hint);
            mountParent.appendChild(overlay);

            let videoEl = null;
            let fallbackAudioEl = null;
            let hwAudioEl = null;
            let blobHandle = null;
            let hwBlobHandle = null;
            let safetyTimer = null;
            let hwSafetyTimer = null;
            let bootWatchdogTimer = null;
            let hintTimer = null;
            let fadeAudioTimer = null;
            let revealTimer = null;
            let videoDisposeTimer = null;

            const disposeVideoOnly = () => {
                clearTimeout(videoDisposeTimer);
                try {
                    if (videoEl) {
                        videoEl.pause();
                        videoEl.removeAttribute('src');
                        videoEl.load();
                        videoEl.remove();
                        videoEl = null;
                    }
                } catch {}
                try {
                    if (fallbackAudioEl) {
                        fallbackAudioEl.pause();
                        fallbackAudioEl.removeAttribute('src');
                        fallbackAudioEl = null;
                    }
                } catch {}
                if (blobHandle) {
                    blobHandle.revoke();
                    blobHandle = null;
                }
            };

            const cleanup = (immediate = false, reason = 'done') => {
                if (finished) return;
                finished = true;
                activePlaybackCleanup = null;
                console.log(`[ConsoleBootSplash] finishing ${chosen.id} (${reason}, immediate=${immediate})`);

                clearTimeout(safetyTimer);
                clearTimeout(hwSafetyTimer);
                clearTimeout(bootWatchdogTimer);
                clearTimeout(hintTimer);
                clearInterval(fadeAudioTimer);
                clearTimeout(revealTimer);
                clearTimeout(videoDisposeTimer);
                try { splashHandle?.disposeWindowHooks?.(); } catch {}

                try { doc.removeEventListener('keydown', onKeyDown, true); } catch {}
                try { overlay.removeEventListener('click', onSkipClick); } catch {}
                try { overlay.removeEventListener('mousemove', onMouseMove); } catch {}
                try { desktopWin.removeEventListener('beforeunload', onDesktopUnload); } catch {}
                if (isStandaloneWindow) {
                    try { splashWin.removeEventListener('beforeunload', onSplashClosed); } catch {}
                }

                // Reveal Steam BEFORE closing splash so Steam opens seamlessly under the splash
                try { desktopDoc.getElementById('st-loading-div')?.remove(); } catch {}
                try { suppressEl?.remove(); } catch {}
                try { desktopLock?.unlockAndReveal(); } catch {}

                const releaseMedia = () => {
                    disposeVideoOnly();
                    try {
                        if (hwAudioEl) {
                            hwAudioEl.pause();
                            hwAudioEl.removeAttribute('src');
                            hwAudioEl = null;
                        }
                    } catch {}
                    if (hwBlobHandle) {
                        hwBlobHandle.revoke();
                        hwBlobHandle = null;
                    }
                };

                const closeHost = () => {
                    if (isStandaloneWindow) {
                        try {
                            if (!splashWin.closed) {
                                if (typeof splashWin.SteamClient?.Window?.Close === 'function') {
                                    splashWin.SteamClient.Window.Close();
                                } else {
                                    splashWin.close();
                                }
                            }
                        } catch {}
                    } else {
                        try { overlay.remove(); } catch {}
                        try { styleEl?.remove(); } catch {}
                    }
                };

                if (immediate) {
                    releaseMedia();
                    closeHost();
                    return;
                }

                // Fade active audio cleanly when skipped early
                const activeAudio = hwAudioEl || fallbackAudioEl || (videoEl && !videoEl.muted ? videoEl : null);
                if (activeAudio && !activeAudio.paused && activeAudio.volume > 0.02) {
                    const startVol = activeAudio.volume;
                    let step = 0;
                    fadeAudioTimer = setInterval(() => {
                        step++;
                        if (step >= 8) {
                            clearInterval(fadeAudioTimer);
                            releaseMedia();
                        } else {
                            try { activeAudio.volume = Math.max(0, startVol * (1 - step / 8)); } catch {}
                        }
                    }, 25);
                } else {
                    releaseMedia();
                }

                if (isStandaloneWindow) {
                    // Brief pause so Steam paints underneath AlwaysOnTop splash before closing splash
                    revealTimer = setTimeout(closeHost, 120);
                } else {
                    overlay.classList.add('cbs-fade-out');
                    revealTimer = setTimeout(closeHost, 380);
                }
            };

            activePlaybackCleanup = cleanup;

            const onKeyDown = (e) => {
                if (!settings.skipOnInput) return;
                if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    cleanup(false, 'user-key');
                }
            };
            const onSkipClick = () => {
                if (settings.skipOnInput) cleanup(false, 'user-click');
            };
            const onMouseMove = () => {
                overlay.classList.add('cbs-show-hint');
            };
            const onDesktopUnload = () => cleanup(true, 'desktop-unload');
            const onSplashClosed = () => cleanup(true, 'splash-closed');

            doc.addEventListener('keydown', onKeyDown, true);
            overlay.addEventListener('click', onSkipClick);
            overlay.addEventListener('mousemove', onMouseMove, { passive: true });
            desktopWin.addEventListener('beforeunload', onDesktopUnload, { once: true });
            if (isStandaloneWindow) {
                splashWin.addEventListener('beforeunload', onSplashClosed, { once: true });
            }

            bootWatchdogTimer = setTimeout(() => cleanup(false, 'watchdog'), Math.ceil((chosen.durSec + 12) * 1000));

            const rawMedia = await fetchBootMediaRaw(chosen.id);
            if (finished) return;
            if (!rawMedia?.b64) {
                cleanup(false, 'no-media');
                return;
            }

            blobHandle = base64ToBlobUrlInWindow(targetWin, rawMedia.b64, rawMedia.mime);
            const mediaUrl = blobHandle.url;
            const wantSound = settings.soundEnabled && Number(settings.volume) > 0;
            const wantHardware = Boolean(settings.hardwareSoundEnabled) && wantSound;
            const targetVol = Math.max(0, Math.min(1, Number(settings.volume) / 100));

            // Prefetch real console hardware/fan audio in parallel so transition after intro has zero delay
            const hwRawPromise = wantHardware ? fetchHardwareAudioRaw(chosen.id) : Promise.resolve(null);

            let enteringHw = false;
            const enterHardwarePhase = async () => {
                if (finished || enteringHw) return;
                enteringHw = true;
                clearTimeout(safetyTimer);
                try {
                    if (fallbackAudioEl) {
                        fallbackAudioEl.pause();
                        fallbackAudioEl.removeAttribute('src');
                        fallbackAudioEl = null;
                    }
                } catch {}

                if (!wantHardware) {
                    cleanup(false, 'ended');
                    return;
                }

                // Transition splash smoothly to solid black screen while waiting/playing hardware audio
                overlay.classList.remove('cbs-light');
                overlay.style.background = '#000000';
                if (isStandaloneWindow) {
                    try {
                        doc.documentElement.style.background = '#000000';
                        if (doc.body) doc.body.style.background = '#000000';
                    } catch {}
                }
                hint.textContent = `ESC / Click to skip · ${chosen.name} (Hardware)`;
                if (videoEl) {
                    videoEl.style.opacity = '0';
                }
                videoDisposeTimer = setTimeout(disposeVideoOnly, 260);

                const hwRaw = await Promise.race([
                    hwRawPromise,
                    new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
                ]);
                if (finished) return;

                if (!hwRaw?.b64) {
                    cleanup(false, 'ended-no-hw');
                    return;
                }

                console.log(`[ConsoleBootSplash] entering black-screen hardware phase for ${chosen.id}`);

                hwBlobHandle = base64ToBlobUrlInWindow(targetWin, hwRaw.b64, hwRaw.mime || 'audio/ogg');
                const AudioCtor = targetWin.Audio || Audio;
                hwAudioEl = new AudioCtor(hwBlobHandle.url);
                hwAudioEl.volume = targetVol;
                hwAudioEl.preload = 'auto';

                const scheduleHwSafety = () => {
                    clearTimeout(hwSafetyTimer);
                    const dur = Number.isFinite(hwAudioEl?.duration) && hwAudioEl.duration > 0.5 ? hwAudioEl.duration : 5.0;
                    hwSafetyTimer = setTimeout(() => cleanup(false, 'hw-safety-timeout'), Math.ceil((dur + 2.0) * 1000));
                };

                hwAudioEl.addEventListener('loadedmetadata', scheduleHwSafety, { once: true });
                hwAudioEl.addEventListener('ended', () => cleanup(false, 'hardware-ended'), { once: true });
                hwAudioEl.addEventListener('error', () => cleanup(false, 'hw-error'), { once: true });
                scheduleHwSafety();

                try {
                    await hwAudioEl.play();
                    scheduleHwSafety();
                    console.log(`[ConsoleBootSplash] playing hardware audio ${chosen.id} (dur=${hwAudioEl.duration || '?'}s)`);
                } catch {
                    cleanup(false, 'hw-play-rejected');
                }
            };

            videoEl = doc.createElement('video');
            videoEl.className = 'cbs-video';
            videoEl.style.objectFit = settings.fillMode === 'cover' ? 'cover' : 'contain';
            videoEl.playsInline = true;
            videoEl.preload = 'auto';
            videoEl.disablePictureInPicture = true;
            videoEl.setAttribute('aria-hidden', 'true');
            videoEl.muted = !wantSound;
            if (wantSound) videoEl.volume = targetVol;

            const schedulePlaybackSafety = () => {
                clearTimeout(safetyTimer);
                const dur = Number.isFinite(videoEl?.duration) && videoEl.duration > 0.5 ? videoEl.duration : chosen.durSec;
                safetyTimer = setTimeout(() => enterHardwarePhase(), Math.ceil((dur + 2.5) * 1000));
            };

            videoEl.addEventListener('loadedmetadata', schedulePlaybackSafety, { once: true });
            videoEl.addEventListener('ended', () => enterHardwarePhase(), { once: true });
            videoEl.addEventListener('error', () => cleanup(false, 'video-error'), { once: true });

            videoEl.src = mediaUrl;
            overlay.prepend(videoEl);

            hintTimer = setTimeout(() => {
                if (!finished) overlay.classList.add('cbs-show-hint');
            }, 1500);

            try {
                await videoEl.play();
                clearTimeout(bootWatchdogTimer);
                schedulePlaybackSafety();
                console.log(`[ConsoleBootSplash] playing ${chosen.id} (unmuted=${!videoEl.muted}, dur=${videoEl.duration || chosen.durSec}s)`);
            } catch {
                if (finished || !videoEl) return;
                try {
                    videoEl.muted = true;
                    await videoEl.play();
                    clearTimeout(bootWatchdogTimer);
                    schedulePlaybackSafety();
                    console.log(`[ConsoleBootSplash] playing ${chosen.id} via Audio fallback`);
                    if (wantSound) {
                        const AudioCtor = targetWin.Audio || Audio;
                        fallbackAudioEl = new AudioCtor(mediaUrl);
                        fallbackAudioEl.volume = targetVol;
                        fallbackAudioEl.play().catch(() => {});
                    }
                } catch {
                    cleanup(false, 'play-rejected');
                }
            }
        }

        function getClientSessionId() {
            try {
                return new URLSearchParams(location.search).get('CLIENT_SESSION') || '';
            } catch {
                return '';
            }
        }

        function shouldPlayOnStartup() {
            if (!settings.enabled) return false;
            if (hasBootedThisRuntime) return false;
            const sid = getClientSessionId();
            if (sid) {
                try {
                    if (localStorage.getItem(SESSION_KEY) === sid) return false;
                } catch {}
            }
            return true;
        }

        function markPlayedThisSession() {
            hasBootedThisRuntime = true;
            const sid = getClientSessionId();
            if (sid) {
                try {
                    localStorage.setItem(SESSION_KEY, sid);
                } catch {}
            }
        }

        function tryBootOnPopup(popup) {
            if (!popup) return;
            const name = popup.m_strName || popup.window?.name || '';
            if (!name.startsWith('SP Desktop_')) return;
            if (!shouldPlayOnStartup()) return;

            markPlayedThisSession();
            if (windowHookUnreg) {
                try { windowHookUnreg.Unregister?.(); } catch {}
                windowHookUnreg = null;
            }
            playBootSplash(popup);
        }

        function previewBootSplash(forcedConsoleId) {
            const pm = window.g_PopupManager;
            const popup = pm?.GetExistingPopup?.('SP Desktop_uid0')
                || (pm?.GetPopups?.() || []).find((p) => (p.m_strName || p.window?.name || '').startsWith('SP Desktop_'));
            if (!popup) return;
            playBootSplash(popup, { forcedConsoleId, isPreview: true });
        }

        function SettingsPanel() {
            const React = window.SP_REACT;
            const [state, setState] = React.useState(() => ({ ...settings, enabledIds: [...settings.enabledIds] }));

            const update = (patch) => {
                const next = { ...settings, ...patch };
                settings = next;
                saveSettings(next);
                setState({ ...next, enabledIds: [...next.enabledIds] });
            };

            const toggleConsole = (id) => {
                const exists = settings.enabledIds.includes(id);
                const nextIds = exists
                    ? settings.enabledIds.filter((x) => x !== id)
                    : [...settings.enabledIds, id];
                if (nextIds.length === 0) return;
                update({ enabledIds: nextIds });
            };

            const setBrandGroup = (brand, enable) => {
                const brandIds = CONSOLES.filter((c) => c.brand === brand).map((c) => c.id);
                let nextIds = enable
                    ? Array.from(new Set([...settings.enabledIds, ...brandIds]))
                    : settings.enabledIds.filter((id) => !brandIds.includes(id));
                if (nextIds.length === 0) nextIds = [brandIds[0]];
                update({ enabledIds: nextIds });
            };

            const brands = ['PlayStation', 'Nintendo', 'Xbox', 'SEGA', 'Atari', 'Phones', 'Classic', 'Windows'];

            return React.createElement(
                'div',
                null,
                React.createElement(
                    client.Field,
                    {
                        label: 'تفعيل شاشة الإقلاع الأصلية (Enable Console Boot)',
                        description: 'يشغل مقطع وصوت الإقلاع الأصلي للأجهزة عند فتح ستيم وهو مغلق',
                    },
                    React.createElement(client.Toggle, {
                        value: state.enabled,
                        onChange: (v) => update({ enabled: v }),
                    })
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'وضع الاختيار (Selection Mode)',
                        description: 'عشوائي في كل تشغيل أو تثبيت جهاز معين',
                    },
                    React.createElement(
                        'select',
                        {
                            value: state.mode,
                            onChange: (e) => update({ mode: e.target.value }),
                        },
                        React.createElement('option', { value: 'random' }, '🎲 عشوائي كل تشغيل (Random)'),
                        ...CONSOLES.map((c) =>
                            React.createElement('option', { key: c.id, value: c.id }, `${c.brand} — ${c.name} (${c.year})`)
                        )
                    )
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'منع تكرار نفس الجهاز مرتين متتاليتين',
                    },
                    React.createElement(client.Toggle, {
                        value: state.avoidRepeat,
                        onChange: (v) => update({ avoidRepeat: v }),
                    })
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'تفعيل الصوت الأصلي (Startup Sound)',
                    },
                    React.createElement(client.Toggle, {
                        value: state.soundEnabled,
                        onChange: (v) => update({ soundEnabled: v }),
                    })
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'صوت الجهاز والمروحة بعد المقدمة (Real Hardware & Fan)',
                        description: 'بعد انتهاء المقدمة تتحول الشاشة للأسود ويشتغل صوت الجهاز والمروحة الحقيقي لنفس الجهاز قبل فتح ستيم',
                    },
                    React.createElement(client.Toggle, {
                        value: state.hardwareSoundEnabled,
                        onChange: (v) => update({ hardwareSoundEnabled: v }),
                    })
                ),
                React.createElement(
                    client.Field,
                    {
                        label: `مستوى الصوت (Volume: ${state.volume}%)`,
                    },
                    React.createElement('input', {
                        type: 'range',
                        min: 0,
                        max: 100,
                        value: state.volume,
                        onChange: (e) => update({ volume: Number(e.target.value) }),
                        style: { width: '160px', cursor: 'pointer' },
                    })
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'طريقة عرض الفيديو (Display Fit)',
                    },
                    React.createElement(
                        'select',
                        {
                            value: state.fillMode,
                            onChange: (e) => update({ fillMode: e.target.value }),
                        },
                        React.createElement('option', { value: 'contain' }, 'الأبعاد الأصلية مع خلفية مطابقة (Contain)'),
                        React.createElement('option', { value: 'cover' }, 'ملء الشاشة بالكامل (Cover)')
                    )
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'حجم شاشة الإقلاع (Splash Window)',
                        description: 'ملء الشاشة بالكامل قبل فتح ستيم أو بحجم نافذة ستيم فقط',
                    },
                    React.createElement(
                        'select',
                        {
                            value: state.sizeMode,
                            onChange: (e) => update({ sizeMode: e.target.value }),
                        },
                        React.createElement('option', { value: 'fullscreen' }, 'ملء الشاشة (Fullscreen)'),
                        React.createElement('option', { value: 'window' }, 'بحجم نافذة ستيم (Steam Window)')
                    )
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'تخطي بالضغط أو ESC / Space',
                    },
                    React.createElement(client.Toggle, {
                        value: state.skipOnInput,
                        onChange: (v) => update({ skipOnInput: v }),
                    })
                ),
                React.createElement(
                    client.Field,
                    {
                        label: 'تجربة فورية (Preview Now)',
                        description: 'جرّب شاشة أي جهاز الآن مباشرة بدون إغلاق ستيم',
                    },
                    React.createElement(
                        'div',
                        { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
                        React.createElement(
                            client.DialogButton,
                            {
                                onClick: () => previewBootSplash(null),
                                style: { padding: '6px 14px', width: 'auto' },
                            },
                            '▶ تجربة عشوائية'
                        ),
                        state.mode !== 'random' && React.createElement(
                            client.DialogButton,
                            {
                                onClick: () => previewBootSplash(state.mode),
                                style: { padding: '6px 14px', width: 'auto' },
                            },
                            `▶ تجربة ${CONSOLE_MAP[state.mode]?.short || ''}`
                        )
                    )
                ),
                ...brands.map((brand) => {
                    const items = CONSOLES.filter((c) => c.brand === brand);
                    const allOn = items.every((c) => state.enabledIds.includes(c.id));
                    return React.createElement(
                        client.Field,
                        {
                            key: brand,
                            label: `${brand} (${items.filter((c) => state.enabledIds.includes(c.id)).length}/${items.length})`,
                            description: 'فعّل/عطّل الأجهزة أو اضغط على اسم الجهاز لمعاينته فورًا',
                        },
                        React.createElement(
                            'div',
                            { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'flex-end', maxWidth: '380px' } },
                            React.createElement(
                                'button',
                                {
                                    type: 'button',
                                    onClick: () => setBrandGroup(brand, !allOn),
                                    style: {
                                        padding: '4px 10px',
                                        borderRadius: '6px',
                                        border: '1px solid rgba(255,255,255,0.18)',
                                        background: 'rgba(255,255,255,0.08)',
                                        color: '#fff',
                                        fontSize: '11px',
                                        cursor: 'pointer',
                                    },
                                },
                                allOn ? 'إلغاء الكل' : 'تفعيل الكل'
                            ),
                            ...items.map((c) => {
                                const on = state.enabledIds.includes(c.id);
                                return React.createElement(
                                    'div',
                                    {
                                        key: c.id,
                                        style: {
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            padding: '3px 8px',
                                            borderRadius: '6px',
                                            background: on ? 'rgba(102, 108, 255, 0.28)' : 'rgba(255,255,255,0.05)',
                                            border: on ? '1px solid rgba(135, 140, 255, 0.7)' : '1px solid rgba(255,255,255,0.12)',
                                            fontSize: '12px',
                                        },
                                    },
                                    React.createElement('input', {
                                        type: 'checkbox',
                                        checked: on,
                                        onChange: () => toggleConsole(c.id),
                                        style: { cursor: 'pointer', margin: 0 },
                                    }),
                                    React.createElement(
                                        'span',
                                        {
                                            title: `معاينة ${c.name}`,
                                            onClick: () => previewBootSplash(c.id),
                                            style: { cursor: 'pointer', color: '#fff', fontWeight: on ? 600 : 400 },
                                        },
                                        c.short
                                    )
                                );
                            })
                        )
                    );
                })
            );
        }

        const plugin = client.definePlugin(() => {
            console.log('[ConsoleBootSplash] plugin loaded (v2.5.0 FHD Multi-Platform)');

            const pm = window.g_PopupManager;
            const existing = pm?.GetExistingPopup?.('SP Desktop_uid0')
                || (pm?.GetPopups?.() || []).find((p) => (p.m_strName || p.window?.name || '').startsWith('SP Desktop_'));

            if (existing) {
                tryBootOnPopup(existing);
            } else if (shouldPlayOnStartup()) {
                if (pm?.AddPopupCreatedCallback) {
                    windowHookUnreg = pm.AddPopupCreatedCallback(tryBootOnPopup);
                } else if (typeof client.Millennium?.AddWindowCreateHook === 'function') {
                    client.Millennium.AddWindowCreateHook(tryBootOnPopup);
                }
            }

            return {
                title: 'Console Boot Splash',
                icon: null,
                onDismount() {
                    if (activePlaybackCleanup) activePlaybackCleanup(true, 'dismount');
                    if (windowHookUnreg) {
                        try { windowHookUnreg.Unregister?.(); } catch {}
                        windowHookUnreg = null;
                    }
                },
                content: window.SP_REACT.createElement(SettingsPanel, null),
            };
        });

        exports.default = plugin;
        Object.defineProperty(exports, '__esModule', { value: true });
        return exports;
    })({}, window.MILLENNIUM_API);
};

(async function ExecutePluginModule() {
    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    MillenniumStore.OnPluginConfigChange = function (key, __, value) {
        if (key in MillenniumStore.settingsStore) {
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[key] = value;
            MillenniumStore.ignoreProxyFlag = false;
        }
    };
    const PluginModule = PluginEntryPointMain();
    Object.assign(window.PLUGIN_LIST[pluginName], {
        ...PluginModule,
        __millennium_internal_plugin_name_do_not_use_or_change__: pluginName,
    });
    const pluginProps = await PluginModule.default();
    if (pluginProps && pluginProps.title !== undefined && pluginProps.icon !== undefined && pluginProps.content !== undefined) {
        window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS[pluginName] = pluginProps;
    } else {
        console.warn(`Plugin ${pluginName} does not contain proper SidebarNavigation props.`);
        return;
    }
    if (MILLENNIUM_IS_CLIENT_MODULE) {
        MILLENNIUM_BACKEND_IPC.postMessage(1, { pluginName: pluginName });
    }
})();
