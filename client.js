// dsh-moonstyle — browser half. MIT licensed.
//
// Sidebar appearance is grouped under Moonlight in Settings.
//
// Preferences are per browser. The host owns theme switching, row selection,
// drag handles and title storage; this sheet only changes their presentation.
//
// WHY !important INSTEAD OF ctx.theme.overrideTokens()
//   ds-bot also stacks a token layer and re-stacks it on every roster change,
//   so its layer always lands above ours. A token layer here would be silently
//   outranked — the palette switch and the slider would move nothing at all.
//   CSS declarations marked !important outrank inline style, which is how
//   ui-layout and ds-bot both write tokens, so a stylesheet takes authority
//   back. Fonts stay on overrideTokens precisely BECAUSE they must remain
//   overwritable by ui-theme's own font settings.
//
// "STOCK" IS A PAINT, NOT AN ABSENCE
//   Turning this palette off cannot mean "stop painting": ds-bot's layer keeps
//   writing moonlight values into body's inline style, so an absent sheet would
//   leave the shell moonlight. The stock branch therefore writes the shell's
//   own token definitions back, with the same !important authority. See STOCK.
//
// WHAT THE PALETTE SWITCH CANNOT REACH
//   ds-bot paints its own components from --bt-* values computed inside its
//   bundle. On "stock" those stay moonlight, so ds-bot's own chrome keeps its
//   colours while the DSH shell around it goes native. Nothing here can fix
//   that; ds-bot would have to be told to follow.
//
// TYPE IS NOT PART OF THE PALETTE SWITCH
//   The rounded stack and the 0.18px stroke apply to both palettes. They are
//   the "lite" part of the package, not a colour.

window.__ModuleLoader__.load({
	id: "dsh-moonstyle",
	factory: (require) => {
		const React = require("react");
		const h = React.createElement;

		const exports = {};
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

		// --- Type ----------------------------------------------------------------
		const FONT_ROUNDED =
			'"SF Pro Rounded", ui-rounded, "PingFang SC", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
		const FONT_STOCK =
			'-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif';
		/** Stroke at ink weight 100; the default weight 40 lands on 0.18px. */
		const STROKE_MAX = 0.45;

		// Same bounds for stored data and controls. Width is in em, not a byte limit.
		const RANGES = {
			weightBody: [0, 100], weightSidebar: [0, 100], titleChars: [4, 12],
			workspaceTitleSize: [12, 22], sessionTitleSize: [12, 18],
		};
		const DENSITY = { compact: [28, 2], standard: [32, 4], relaxed: [36, 10] };

		// --- The card ------------------------------------------------------------
		// The only place raw colours are written down.
		const MOON = {
			light: {
				bg: "#f7f9fc",
				sidebar: "#eef2f8",
				bubble: "#e5ebf5",
				bubbleHi: "#d8e2f2",
				card: "#ffffff",
				code: "#f1f4fa",
				text: "#121826",
				// The user's own bubble: deep indigo with white ink, as ds-bot has it.
				user: "#1e3a8a",
				userInk: "#ffffff",
				// The assistant panel: a step paler than the user-side surfaces so the
				// reply never reads as the same colour as anything on your side.
				assistant: "#eef1f8",
			},
			dark: {
				bg: "#0b1020",
				sidebar: "#10172a",
				bubble: "#1a2340",
				bubbleHi: "#232f52",
				card: "#141c33",
				code: "#141c33",
				text: "#e8edf7",
				user: "#3b6fd8",
				userInk: "#ffffff",
				// Darker than the reply-side surfaces, close to `sidebar`: on a dark
				// scheme "paler" means *lower* contrast against the canvas.
				assistant: "#161e35",
			},
		};

		/** `rgba()` from a hex colour plus an alpha. */
		const ink = (hex, alpha) => {
			const n = parseInt(hex.slice(1), 16);
			return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
		};

		/**
		 * The palette as two columns of [token, value] pairs. `sidebar` arrives
		 * already mixed, because it depends on the slider.
		 */
		/**
		 * The palette as two columns of [token, value] pairs.
		 *
		 * The sidebar is a fixed pair, not a slider: this package matches ds-bot's
		 * moonlight card value for value, and ds-bot keeps the sidebar at
		 * #eef2f8 / #10172a regardless of anything else.
		 */
		function paletteTokens() {
			const column = (M) => [
				// --- surfaces
				["--dsw-alias-bg-base", M.bg],
				["--dsw-specific-sidebar-fill", M.sidebar],
				// The user's bubble. ds-bot paints this deep indigo, not the shell's
				// near-white `specific-bubble`, and pairs it with white ink.
				["--dsw-specific-bubble", M.user],
				["--dsw-specific-bubble-highlight", M.user],
				["--dsw-alias-bg-layer-1", M.card],
				["--dsw-alias-bg-layer-2", M.card],
				["--dsw-alias-bg-layer-3", M.card],
				["--dsw-alias-bg-module-platform", M.sidebar],
				["--dsw-specific-input-major", M.bg],
				// --- interactive fills
				["--dsw-alias-interactive-bg-hover", ink(M.text, 0.06)],
				["--dsw-alias-interactive-bg-active", ink(M.text, 0.1)],
				["--dsw-alias-interactive-bg-hover-solid", M.sidebar],
				["--dsw-specific-sidebar-nav-item-hover", ink(M.text, 0.06)],
				["--dsw-specific-sidebar-nav-item-active", M.bubble],
				// --- inks
				["--dsw-alias-label-primary", M.text],
				["--dsw-alias-label-secondary", ink(M.text, 0.74)],
				["--dsw-alias-label-tertiary", ink(M.text, 0.6)],
				// --- borders
				["--dsw-alias-border-l1", ink(M.text, 0.04)],
				["--dsw-alias-border-l2", ink(M.text, 0.1)],
				["--dsw-alias-border-l3", ink(M.text, 0.12)],
				["--dsw-alias-border-l4", ink(M.text, 0.16)],
				// --- code
				["--dsw-alias-markdown-code-block", M.code],
				// --- layout seats (not shell tokens; read only by layoutCss)
				["--dml-user-ink", M.userInk],
				["--dml-assistant-bg", M.assistant],
			];
			return { light: column(MOON.light), dark: column(MOON.dark) };
		}

		/**
		 * The shell's own definitions for the same tokens, per scheme.
		 *
		 * "Stock" cannot simply stop painting: ds-bot's token layer keeps writing
		 * moonlight values into body's inline style, so an absent sheet would leave
		 * the shell moonlight. Writing the shell's definitions back with the same
		 * !important authority is what makes the switch real.
		 *
		 * Values reference the shell's own static scale rather than spelling out hex,
		 * so a future palette change in the shell flows through here for free.
		 */
		const STOCK = {
			light: [
				["--dsw-alias-bg-base", "var(--dsw-static-neutral-bluish-00)"],
				["--dsw-specific-sidebar-fill", "var(--dsw-static-neutral-bluish-50)"],
				["--dsw-specific-bubble", "var(--dsw-static-deepseek-50)"],
				["--dsw-specific-bubble-highlight", "var(--dsw-static-deepseek-200)"],
				["--dsw-alias-bg-layer-1", "var(--dsw-static-neutral-bluish-00)"],
				["--dsw-alias-bg-layer-2", "var(--dsw-static-neutral-bluish-00)"],
				["--dsw-alias-bg-layer-3", "var(--dsw-static-neutral-bluish-00)"],
				["--dsw-alias-bg-module-platform", "var(--dsw-static-neutral-bluish-60)"],
				["--dsw-specific-input-major", "var(--dsw-static-neutral-bluish-00)"],
				["--dsw-alias-interactive-bg-hover", "#2631480f"],
				["--dsw-alias-interactive-bg-active", "#2631481a"],
				["--dsw-alias-interactive-bg-hover-solid", "var(--dsw-static-neutral-bluish-75)"],
				["--dsw-specific-sidebar-nav-item-hover", "var(--dsw-static-neutral-bluish-75)"],
				["--dsw-specific-sidebar-nav-item-active", "var(--dsw-static-neutral-bluish-100)"],
				["--dsw-alias-label-primary", "var(--dsw-static-neutral-bluish-1000)"],
				["--dsw-alias-label-secondary", "var(--dsw-static-neutral-bluish-700)"],
				["--dsw-alias-label-tertiary", "var(--dsw-static-neutral-bluish-600)"],
				["--dsw-alias-border-l1", "#0000000a"],
				["--dsw-alias-border-l2", "#0000001a"],
				["--dsw-alias-border-l3", "#0000001f"],
				["--dsw-alias-border-l4", "#00000029"],
				["--dsw-alias-markdown-code-block", "var(--dsw-static-neutral-bluish-50)"],
				// Layout seats: on stock the shell has no indigo user bubble, so the
				// user's own bubble keeps stock ink. The assistant panel goes neutral
				// — NOT `--dsw-specific-bubble` (deepseek-50), which is what the user
				// bubble itself is painted with here; sharing it would make both
				// sides of the conversation the same colour.
				["--dml-user-ink", "var(--dsw-static-neutral-bluish-1000)"],
				["--dml-assistant-bg", "var(--dsw-static-neutral-bluish-50)"],
			],
			dark: [
				["--dsw-alias-bg-base", "var(--dsw-static-neutral-bluish-950)"],
				["--dsw-specific-sidebar-fill", "var(--dsw-static-neutral-bluish-900)"],
				["--dsw-specific-bubble", "var(--dsw-static-neutral-bluish-850)"],
				["--dsw-specific-bubble-highlight", "var(--dsw-static-neutral-bluish-750)"],
				["--dsw-alias-bg-layer-1", "var(--dsw-static-neutral-bluish-875)"],
				["--dsw-alias-bg-layer-2", "var(--dsw-static-neutral-bluish-850)"],
				["--dsw-alias-bg-layer-3", "var(--dsw-static-neutral-bluish-800)"],
				["--dsw-alias-bg-module-platform", "var(--dsw-static-neutral-bluish-800)"],
				["--dsw-specific-input-major", "var(--dsw-static-neutral-bluish-850)"],
				["--dsw-alias-interactive-bg-hover", "#ffffff14"],
				["--dsw-alias-interactive-bg-active", "#ffffff24"],
				["--dsw-alias-interactive-bg-hover-solid", "var(--dsw-static-neutral-bluish-800)"],
				["--dsw-specific-sidebar-nav-item-hover", "var(--dsw-static-neutral-bluish-850)"],
				["--dsw-specific-sidebar-nav-item-active", "var(--dsw-static-neutral-bluish-750)"],
				["--dsw-alias-label-primary", "var(--dsw-static-neutral-bluish-50)"],
				["--dsw-alias-label-secondary", "var(--dsw-static-neutral-bluish-300)"],
				["--dsw-alias-label-tertiary", "var(--dsw-static-neutral-bluish-400)"],
				["--dsw-alias-border-l1", "#ffffff0f"],
				["--dsw-alias-border-l2", "#ffffff1f"],
				["--dsw-alias-border-l3", "#ffffff29"],
				["--dsw-alias-border-l4", "#fff3"],
				["--dsw-alias-markdown-code-block", "var(--dsw-static-neutral-bluish-900)"],
				["--dml-user-ink", "var(--dsw-static-neutral-bluish-50)"],
				["--dml-assistant-bg", "var(--dsw-static-neutral-bluish-900)"],
			],
		};

		// --- Preferences ---------------------------------------------------------
		const PREFS_KEY = "dsh-moonstyle:prefs";
		// Pre-rename key: read once so renaming the package does not silently
		// reset the three toggles. The next write lands on PREFS_KEY.
		const LEGACY_PREFS_KEY = "dsh-mint-lite:prefs";
		const SIDEBAR_DEFAULTS = Object.freeze({
			workspaceTitleSize: 17, workspaceTitleColor: "", workspaceTitleColorDark: "",
			sessionTitleSize: 14, sessionTitleColor: "", sessionTitleColorDark: "",
			highlight: "accent", density: "standard", chrome: "full",
			weightSidebar: 40, titleChars: 9, rowTime: "hide",
		});
		const DEFAULTS = Object.freeze({
			...SIDEBAR_DEFAULTS, layout: "bubble", palette: "moonlight", weightBody: 40,
			arrows: "sidebar", archiveToggle: "on",
		});

		function clampNumber(raw, min, max, fallback) {
			const n = typeof raw === "string" && raw.trim() ? Number(raw) : raw;
			return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
		}

		function color(raw) {
			return typeof raw === "string" && /^#[0-9a-f]{6}$/i.test(raw) ? raw.toLowerCase() : "";
		}

		function normalize(raw) {
			const v = raw && typeof raw === "object" ? raw : {};
			const number = (key, value = v[key]) => clampNumber(value, ...RANGES[key], DEFAULTS[key]);
			return {
				layout: v.layout === "flat" ? "flat" : "bubble",
				palette: v.palette === "stock" ? "stock" : "moonlight",
				chrome: v.chrome === "minimal" ? "minimal" : "full",
				weightBody: number("weightBody", v.weightBody ?? v.weight),
				weightSidebar: number("weightSidebar"),
				titleChars: number("titleChars"),
				rowTime: v.rowTime === "show" ? "show" : "hide",
				workspaceTitleSize: number("workspaceTitleSize"),
				// The old shared color seeds both schemes. Empty means explicitly reset.
				workspaceTitleColor: color(v.workspaceTitleColor),
				workspaceTitleColorDark: color(v.workspaceTitleColorDark ?? v.workspaceTitleColor),
				sessionTitleSize: number("sessionTitleSize"),
				sessionTitleColor: color(v.sessionTitleColor),
				sessionTitleColorDark: color(v.sessionTitleColorDark),
				highlight: v.highlight === "native" ? "native" : "accent",
				density: v.density === "compact" || v.density === "relaxed" ? v.density : "standard",
				arrows: v.arrows === "off" || v.arrows === "composer" ? v.arrows : "sidebar",
				archiveToggle: v.archiveToggle === "off" ? "off" : "on",
			};
		}

		function readPrefs() {
			try {
				const raw =
					window.localStorage.getItem(PREFS_KEY) ??
					window.localStorage.getItem(LEGACY_PREFS_KEY);
				return normalize(JSON.parse(raw ?? "null"));
			} catch {
				return { ...DEFAULTS };
			}
		}

		let prefs = readPrefs();
		let pending = null;
		let saveTimer;
		const listeners = new Set();
		const unsaved = new Set();
		const getPrefs = () => prefs;
		const hasUnsaved = () => unsaved.size > 0;

		function subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		}
		function notify() {
			for (const listener of listeners) listener();
		}
		function persist(key, value) {
			const failed = hasUnsaved();
			try {
				if (value === null) window.localStorage.removeItem(key);
				else window.localStorage.setItem(key, JSON.stringify(value));
				unsaved.delete(key);
			} catch {
				unsaved.add(key);
			}
			if (failed !== hasUnsaved()) notify();
			return !unsaved.has(key);
		}

		function applyPrefs(next) {
			const previous = prefs;
			if (Object.keys(next).every((k) => next[k] === previous[k])) return;
			prefs = next;
			paint(previous);
			notify();
		}

		// Merge just the fields edited here, not a stale copy of another window's settings.
		function flushPrefs() {
			window.clearTimeout(saveTimer);
			saveTimer = undefined;
			if (!pending) return;
			const next = { ...readPrefs(), ...pending };
			if (persist(PREFS_KEY, next)) {
				pending = null;
				applyPrefs(next);
			}
		}

		function update(patch) {
			const next = normalize({ ...prefs, ...patch });
			const keys = Object.keys(patch).filter((k) => next[k] !== prefs[k]);
			if (!keys.length) return;
			pending ??= {};
			for (const key of keys) pending[key] = next[key];
			window.clearTimeout(saveTimer);
			saveTimer = window.setTimeout(flushPrefs, 180);
			applyPrefs(next);
		}

		function syncStorage(event) {
			if (event.key === PREFS_KEY || event.key === null) applyPrefs({ ...readPrefs(), ...pending });
			if (event.key === NAV_KEY || event.key === null) {
				navOrder = readNavOrder();
				paintNav();
			}
		}

		// --- Nav order -----------------------------------------------------------
		// The settings nav is a list slot: the shell sorts entries by `order` and
		// renders one <button> per entry, with no id attribute and no drag support.
		// So the order is kept here as an array of section ids and replayed as CSS
		// `order` on the buttons, which wins because the shell's own ordering is
		// source order in a flex column. A drag rewrites this array.
		//
		// Ids, not labels: the label is translated, so "账号" would stop matching
		// the moment the interface language changed.
		const NAV_KEY = "dsh-moonstyle:nav-order";

		function readNavOrder() {
			try {
				const raw = JSON.parse(window.localStorage.getItem(NAV_KEY) ?? "null");
				// Anything but an array of strings is a corrupt entry, not a partial
				// one: a single bad element would silently drop a whole section.
				if (!Array.isArray(raw)) return [];
				return raw.every((id) => typeof id === "string") ? raw : [];
			} catch {
				return [];
			}
		}

		let navOrder = readNavOrder();
		function setNavOrder(next) {
			navOrder = next.slice();
			persist(NAV_KEY, navOrder.length ? navOrder : null);
			paintNav();
		}

		// --- Stylesheet ----------------------------------------------------------
		const STYLE_ID = "dsh-moonstyle-theme";

		const declarations = (pairs) =>
			pairs.map(([name, value]) => name + ":" + value + " !important").join(";");

		/**
		 * Palette block. Both branches paint — see the STOCK note: on the stock
		 * palette the shell's own definitions are written back, because otherwise
		 * ds-bot's layer would keep the shell moonlight.
		 */
		function paletteCss(current) {
			if (current.palette === "stock") {
				return [
					"body:not([data-ds-dark-theme]){" + declarations(STOCK.light) + "}",
					"body[data-ds-dark-theme]{" + declarations(STOCK.dark) + "}",
				].join("\n");
			}
			const tokens = paletteTokens();
			return [
				"body:not([data-ds-dark-theme]){" + declarations(tokens.light) + "}",
				"body[data-ds-dark-theme]{" + declarations(tokens.dark) + "}",
			].join("\n");
		}

		/**
		 * Message shape, matched to ds-bot's model rather than the shell's:
		 *
		 *   BUBBLE   your message = deep indigo panel, white ink (always);
		 *            the assistant reply is wrapped in a paler panel.
		 *   FLAT     both sides lose their panels and read as body text on the
		 *            canvas — a conversation transcript, not a card stack.
		 *
		 * So the control governs BOTH sides. Ds-bot's `body[data-bt-layout=flat]
		 * .bt-bubble{background:none}` does the same to the assistant bubble there;
		 * this plugin additionally flattens its own indigo user panel, which ds-bot
		 * has no equivalent of.
		 */
		function layoutCss(current) {
			// Two facts about the shell that shape this block:
			//   1. only the user message has a bubble element; assistant replies are
			//      a bare Markdown root, so a panel has to be drawn here.
			//   2. the bubble's text colour comes from label-primary, i.e. dark ink,
			//      which is unreadable on the indigo surface. It must be repainted.
			// The same three flow kinds appear in both groups: the element itself
			// gets the ink, and `*` covers the Markdown descendants whose class
			// prefix is not stable across builds (`_markdown` does not exist here).
			// The `*` group is what keeps ReferenceChip (`@file`, `/command` badges)
			// readable: a chip carries `color:state-business-primary`, which sits
			// at ~2:1 contrast on the indigo surface without this override.
			// Tooltips and message surfaces both use a CSS-module class named bubble.
			const userBubbleSelectors = [
				'[class*="_userRow"] [data-message-bubble]',
				'[data-question-reply] [class*="_bubbleWidth"]>div[class*="_bubble"]',
				'[data-command-input] div[class*="_bubble"]',
			];

			// ds-bot claims both sides of the conversation. Its own rule for these
			// same three surfaces writes `background:var(--bt-user)` plus
			// `color:var(--bt-user-ink)`, and it renders the assistant reply as a
			// `.bt-bubble` with its own surface. So wherever ds-bot is mounted it
			// owns the bubble's shape and its ink: repainting either from here
			// would either nest a second box behind its bubble (the assistant
			// panel below) or, for the user side, override its ink pair with a
			// colour chosen for a surface it is no longer painting.
			//
			// Keying on `body[data-bt-layout]` — written by ds-bot on install and
			// deleted on teardown — has to happen in CSS rather than here: ds-bot
			// mounts after this sheet is built, so a branch at build time would
			// decide before there is anything to look at. With no bot installed
			// the attribute is absent and every rule below behaves as before.
			const BOT_OWNS_BUBBLES = 'body:not([data-bt-layout]) ';
			const guard = (selector) => BOT_OWNS_BUBBLES + selector;

			const userInk = [
				userBubbleSelectors.map((s) => guard(s) + ",").join("\n").replace(/,$/, "{"),
				"  color:var(--dml-user-ink) !important;",
				"}",
				userBubbleSelectors.map((s) => guard(s + " *") + ",").join("\n").replace(/,$/, "{"),
				"  color:var(--dml-user-ink) !important;",
				"}",
			].join("\n");

			// FLAT (conversation shape): the assistant loses its panel (below) and
			// your own bubbles are flattened too — both sides read as plain body
			// text on the canvas, exactly like a chat transcript. Ink falls back to
			// label-primary so dark-on-light survives the paint removal.
			const flatUser = current.layout === "flat"
				? [
					[
						...userBubbleSelectors.map(guard),
						...userBubbleSelectors.map((s) => guard(s + " *")),
					].join(",\n") + "{",
					"  background:none !important;",
					"  color:var(--dsw-alias-label-primary) !important;",
					"}",
				].join("\n")
				: "";

			// The panel goes on the flow item itself, NOT on the slot anchor inside
			// it: every slot anchor is `display:contents`, so a background painted
			// there generates no box at all. The flow item is the real element.
			//
			// `:not(:empty)` is load-bearing. When a turn is folded the shell keeps
			// the flow items but collapses what is inside them; the shell's own rule
			// `.flowItem:is(:empty,:has(>[data-slot]:empty)){height:0}` flattens them
			// to zero height. A background + padding here would still paint a box on
			// that zero-height element — a tall thin sliver of panel colour hanging
			// under a folded turn. Gating on content keeps folded turns clean.
			// The assistant side of the same hand-off: ds-bot shadows this very
			// flow item's slot and draws a `.bt-bubble` with its own surface,
			// radius and padding. A panel on the enclosing element would sit
			// *behind* that bubble — a second, larger box around the same text.
			const assistantPanel = current.layout === "flat"
				? ""
				: [
					// `data-chat-group-part` separates the two halves of one assistant
					// step: "reasoning" (the thinking row) and "response" (the reply).
					// Only the reply gets a panel; panelling the thinking row would
					// paint a box around a disclosure control.
					// Mirror the shell's own empty test exactly
					// (`.flowItem:is(:empty,:has(>[data-slot]:empty)){height:0}`),
					// inverted. Both halves are needed: an empty slot anchor leaves a
					// non-empty parent behind, and a hidden member has no anchor at all.
					`${BOT_OWNS_BUBBLES}[data-chat-flow-kind="assistant-step"][data-chat-group-part="response"]:not(:empty,[hidden],[data-turn-process-hidden]):not(:has(>[data-slot="conversation.chat.node"]:empty)){`,
					"  background:var(--dml-assistant-bg) !important;",
					"  border-radius:18px !important;",
					"  padding:7px 12px !important;",
					"  box-sizing:border-box !important;",
					// Hug the reply, the way ds-bot's bubble does, instead of
					// stretching the panel across the whole column.
					"  width:fit-content !important;",
					"  max-width:100% !important;",
					"}",
				].join("\n");

			return [userInk, flatUser, assistantPanel].filter((part) => part !== "").join("\n");
		}

		/**
		 * Sidebar chrome, minimal mode.
		 *
		 * Two pieces of shell furniture are decoration rather than navigation:
		 * the brand mark above the panel list, and the avatar + name inside the
		 * account launcher pinned to the foot. Both are hidden; the launcher
		 * itself stays, because it is the sidebar's only door to Settings — its
		 * contents are swapped for a gear drawn with a mask, tinted by the
		 * button's own `currentColor` so it follows both schemes.
		 *
		 * Only change the settings launcher, not menus from sidebar.footer.action.
		 * A sidebar toggle can live inside the brand row or in a separate strip.
		 */
		const GEAR = "data:image/svg+xml," + encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
				'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>' +
				'<circle cx="12" cy="12" r="3"/></svg>'
		);

		function chromeCss(current) {
			if (current.chrome !== "minimal") return "";
			const trigger = '[data-slot="settings.launcher"] button[data-signed-out][aria-haspopup="menu"]';
			const logo = '[data-window-drag][class*="_logoRow"]';
			return [
				`${logo}>[class*="_brand"]{display:none !important}`,
				// Never clip the native toggle, including the collapsed rail's only opener.
				`${logo}:not(:has([data-sidebar-toggle])){height:0 !important;min-height:0 !important;margin:0 !important;padding:0 !important;overflow:hidden !important}`,
				// Everything the account launcher used to show: avatar, name, and the
				// ellipsis the signed-out state puts in the avatar's place.
				trigger + ">*{display:none !important}",
				// The gear that takes their place, pinned to the left edge so it lines up
				// with the panel rows above it; the shell centres this row by default.
				trigger + "{justify-content:flex-start !important;gap:0 !important}",
				trigger + "::before{",
				"  content:'';",
				"  width:20px;height:20px;flex:none;",
				"  background-color:currentColor;",
				"  -webkit-mask:url(" + JSON.stringify(GEAR) + ") center/20px 20px no-repeat;",
				"  mask:url(" + JSON.stringify(GEAR) + ") center/20px 20px no-repeat;",
				"}",
			].join("\n");
		}

		// Continuous ink even for fonts with discrete weights. Leave settings,
		// popovers and unrelated pages alone when changing conversation ink.
		const INK_CSS = `
[data-chat-flow-kind] :is(h1,h2,h3,h4,p,li,td,th){
	-webkit-text-stroke:var(--dml-body-ink) currentColor;paint-order:stroke fill
}
[class*="_sidebarCol"] :is(span,div,button,a,p,li,label,strong,em,small,h1,h2,h3,h4,h5,h6),
.dml-preview :is(.dml-workspace,.dml-session){
	-webkit-text-stroke:var(--dml-side-ink) currentColor;paint-order:stroke fill
}`;

		// The filter belongs to the workspace browser. Use its own localized
		// control and never click overflow buttons or hide unrelated menus.
		function archiveAction() {
			try {
				const raw = window.localStorage.getItem("dsh.workspace.view.v5");
				const filter = raw === null ? "default" : JSON.parse(raw)?.archivedFilter;
				if (filter === "default") return "viewOptions.showArchived";
				if (filter === "show" || filter === "only") return "viewOptions.hideArchived";
			} catch {
				// Unknown view state: leave the native menu for the user.
			}
			return null;
		}

		// In drawer layout the sidebar itself is a dialog, even when closed.
		const OVERLAY = '[role="menu"],[role="listbox"],:is([role="dialog"],[aria-modal="true"]):not([data-shortcut-modal="sidebar"])';
		const INACTIVE = '[inert],[hidden]';
		function installArchiveToggle(t) {
			let frame = null;
			const onClick = (event) => {
				if (prefs.archiveToggle === "off" || frame !== null || event.defaultPrevented || event.button !== 0) return;
				if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
				const label = event.target.closest('[data-sidebar-workspace-header]>[class*="_sectionLabel"]');
				if (!label || label.closest(INACTIVE) || label.textContent.trim() !== t("section.workspaces") || document.querySelector(OVERLAY)) return;
				const buttons = label.parentElement.querySelectorAll("button[aria-label]");
				const anchors = Array.from(buttons).filter((el) => el.getAttribute("aria-label") === t("viewOptions.label"));
				if (anchors.length !== 1 || anchors[0].disabled) return;
				const [anchor] = anchors;
				event.preventDefault();
				event.stopPropagation();
				const action = archiveAction();
				anchor.click();
				if (!action) return;
				// One portal, one exact action. If the host changed, stop rather than guess.
				let attempts = 0;
				const pick = () => {
					frame = null;
					if (!anchor.isConnected || anchor.closest(INACTIVE) || prefs.archiveToggle === "off") return;
					const menus = document.querySelectorAll('[role="menu"][class*="_viewOptionsMenu"]');
					if (!menus.length && ++attempts < 3) frame = requestAnimationFrame(pick);
					if (menus.length !== 1) return;
					const items = menus[0].querySelectorAll('[role="menuitem"],[role="menuitemradio"]');
					const match = Array.from(items).filter((item) => item.textContent.trim() === t(action));
					if (match.length === 1 && match[0].getAttribute("aria-disabled") !== "true") match[0].click();
				};
				frame = requestAnimationFrame(pick);
			};
			document.addEventListener("click", onClick, true);
			return () => {
				document.removeEventListener("click", onClick, true);
				if (frame !== null) cancelAnimationFrame(frame);
			};
		}

		const SESSION_ROW = '[data-row-key^="session:"][role="treeitem"]';
		// Since 0.2.3-alpha.1 the editor owns ↑/↓, even when no history remains
		// and it lets the event bubble. Unknown hosts also keep their editor keys.
		const LEGACY_COMPOSER = /^0\.2\.[0-2](?:[-+]|$)/.test(window.__DSH_BOOT__?.release?.version);
		function effectiveArrows(mode) {
			// Project the saved choice without rewriting it on upgrade or downgrade.
			return mode === "composer" && !LEGACY_COMPOSER ? "sidebar" : mode;
		}

		function arrowStep(event) {
			if (event.defaultPrevented || event.isComposing || event.keyCode === 229 ||
				event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return 0;
			return event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
		}

		function onArrowKey(event) {
			const step = arrowStep(event);
			const target = event.target;
			if (!step || prefs.arrows === "off" || !(target instanceof Element)) return;
			const fromRow = target.matches(SESSION);
			if (!fromRow) {
				if (effectiveArrows(prefs.arrows) !== "composer" ||
					!target.matches('[data-composer-seat] [data-composer-input][contenteditable="true"]:not([data-composer-composing])')) return;
				// Embedded conversations must never navigate the main sidebar.
				const chat = target.closest('[data-conversation-content]');
				if (!chat?.matches('[data-slot="main.conversation"] [data-conversation-session]:not([class*="_embeddedBody"])') ||
					target.textContent !== "" || target.querySelector('[contenteditable="false"],img')) return;
			}
			if (target.closest(INACTIVE) || document.querySelector(OVERLAY)) return;
			const list = fromRow ? target.closest(LIST) : document.querySelector(LIST);
			if (!list || (!fromRow && list.closest(INACTIVE))) return;
			const rows = list.querySelectorAll(SESSION_ROW);
			const current = fromRow ? target : list.querySelector(`${SESSION_ROW}[aria-selected="true"]`);
			const start = Array.prototype.indexOf.call(rows, current);
			if (start < 0) return;
			// Read layout only for candidates, never every row up front.
			for (let i = 1; i < rows.length; i++) {
				const row = rows[(start + i * step + rows.length) % rows.length];
				if (row.matches('[aria-description],[class*="_archived"],[aria-disabled="true"]') || row.closest(INACTIVE) || !row.getClientRects().length) continue;
				event.preventDefault();
				if (fromRow) row.focus({ preventScroll: true });
				row.scrollIntoView({ block: "nearest" });
				row.click();
				return;
			}
		}

		// One rule owns continuous values. The remaining rules survive slider and
		// color changes, including the host's own marquee, drag and status styles.
		function variables(c) {
			const [row, gap] = DENSITY[c.density];
			const stroke = (n) => (n * STROKE_MAX / 100).toFixed(3) + "px";
			return [
				`--dml-body-ink:${stroke(c.weightBody)}`, `--dml-side-ink:${stroke(c.weightSidebar)}`,
				`--dml-w-size:${c.workspaceTitleSize}px`, `--dml-s-size:${c.sessionTitleSize}px`,
				`--dml-limit:${c.titleChars}em`, `--dml-row:${row}px`, `--dml-gap:${gap}px`,
				c.workspaceTitleColor && `--dml-w-light:${c.workspaceTitleColor}`,
				c.workspaceTitleColorDark && `--dml-w-dark:${c.workspaceTitleColorDark}`,
				c.sessionTitleColor && `--dml-s-light:${c.sessionTitleColor}`,
				c.sessionTitleColorDark && `--dml-s-dark:${c.sessionTitleColorDark}`,
			].filter(Boolean).join(";");
		}

		const LIST = "[data-sidebar-list-area]";
		const WORKSPACE = `${LIST} [data-row-key^="workspace:"][role="treeitem"]`;
		const SESSION = `${LIST} ${SESSION_ROW}`;
		const SIDEBAR_CSS = `
body:not([data-ds-dark-theme]) ${LIST},.dml-preview[data-mode="light"]{
	--dml-w:var(--dml-w-light,var(--dsw-alias-label-primary));--dml-s:var(--dml-s-light,var(--dsw-alias-label-primary))
}
body[data-ds-dark-theme] ${LIST},.dml-preview[data-mode="dark"]{
	--dml-w:var(--dml-w-dark,var(--dsw-alias-label-primary));--dml-s:var(--dml-s-dark,var(--dsw-alias-label-primary))
}
${WORKSPACE}>[class*="_projectText"]>:is([class*="_title"],[class*="_renameInput"]),.dml-workspace{
	color:var(--dml-w);font-size:var(--dml-w-size);line-height:calc(var(--dml-w-size) + 6px);font-weight:600
}
${LIST} [class*="_groupSection"]+[class*="_groupSection"]{margin-top:var(--dml-gap)}
${SESSION},.dml-session{height:var(--dml-row)}
${SESSION}>[class*="_title"],.dml-session>span{
	font-size:var(--dml-s-size);line-height:calc(var(--dml-s-size) + 6px);max-width:var(--dml-limit)
}
${SESSION}:not([aria-description]):not([class*="_archived"])>[class*="_title"],.dml-session>span{color:var(--dml-s)}`;

		// Reuse DSH's current-folder flag; no JS scan or extra nodes in the tree.
		const ACCENT_CSS = `
${WORKSPACE}:has(>[class*="_folderActive"]),.dml-workspace.dml-active{
	background-image:linear-gradient(var(--dsw-alias-state-business-primary),var(--dsw-alias-state-business-primary));
	background-position:3px center;background-size:3px 18px;background-repeat:no-repeat
}
${SESSION}[aria-selected="true"],.dml-preview .dml-current{
	background-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent)
}
${SESSION}[aria-selected="true"]>[class*="_title"],.dml-current>span{font-weight:500}`;

		// Settings only. Native details and range controls keep keyboard behavior.
		const ROW_CSS = `
.dml-wrap{color:var(--dsw-alias-label-primary);font-size:14px;line-height:20px}
.dml-heading,.dml-row{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap}
.dml-heading{padding:10px 0 6px}
.dml-heading h3,.dml-wrap summary{font:inherit;font-weight:600;margin:0}
.dml-wrap details{border-top:1px solid var(--dsw-alias-border-l2)}
.dml-wrap summary{cursor:pointer;padding:14px 0}
.dml-row{padding:12px 0}
.dml-row+.dml-row{border-top:1px solid var(--dsw-alias-border-l1)}
.dml-text{min-width:0;flex:1 1 144px}
.dml-note,.dml-desc,.dml-readout,.dml-picker{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dml-desc,.dml-note{margin:3px 0 0}
.dml-note[data-feedback]{color:var(--dsw-alias-label-primary);font-weight:500}
.dml-link:disabled{opacity:.6;cursor:default}
.dml-control,.dml-segmented,.dml-slider,.dml-picker{display:flex;gap:6px;align-items:center;max-width:100%}
.dml-control{margin-inline-start:auto;gap:12px}
.dml-control,.dml-segmented{flex-wrap:wrap;justify-content:flex-end}
.dml-fallback{border:1px solid var(--dsw-alias-border-l3);border-radius:6px;padding:4px 10px;font:inherit;color:inherit;background:transparent;cursor:pointer}
.dml-fallback:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dml-fallback[aria-pressed=true]{background:var(--dsw-alias-interactive-bg-active);border-color:var(--dsw-alias-border-l4);font-weight:500}
.dml-wrap :is(button,input,summary):focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}
.dml-link{font-size:12px;padding:3px 6px;background:transparent;color:var(--dsw-alias-label-secondary);border:0;border-radius:5px;cursor:pointer}
.dml-link:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dml-range{width:min(140px,34vw);min-width:0;accent-color:var(--dsw-alias-state-business-primary);cursor:pointer}
.dml-readout{min-width:38px;text-align:right;font-variant-numeric:tabular-nums}
.dml-picker input{width:32px;height:26px;padding:1px 3px;background:none;border:1px solid var(--dsw-alias-border-l3);border-radius:6px;cursor:pointer}
.dml-picker input::-webkit-color-swatch{border:0;border-radius:3px}
.dml-previews{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,164px),1fr));gap:8px;margin:8px 0}
.dml-preview{min-width:0;padding:10px;border-radius:var(--dsw-radius-md);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}
.dml-caption,.dml-session small{font-size:12px;opacity:.75;white-space:nowrap}
.dml-caption{padding-inline:6px}
.dml-workspace,.dml-session{display:flex;align-items:center;box-sizing:border-box;gap:6px;border-radius:var(--dsw-radius-md)}
.dml-workspace{height:32px;padding-inline:12px 4px}
.dml-session{margin-top:2px;padding-inline:20px 8px}
.dml-session small{margin-inline-start:auto}
.dml-current,.dml-preview :is(.dml-workspace,.dml-session):where(:hover){background-color:var(--dml-hover)}
.dml-session+.dml-workspace{margin-top:var(--dml-gap)}
.dml-session>span,.dml-workspace>span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;

		const NAV_LIST = '[data-shortcut-modal="settings"] nav>[class*="_navList"]';
		const NAV_ROWS = `${NAV_LIST}>button[class*="_navCell"]`;
		const NAV_CSS = `
${NAV_ROWS}{cursor:grab;user-select:none}
body.dml-nav-dragging,${NAV_ROWS}.dml-nav-grab{cursor:grabbing}
body.dml-nav-dragging *{user-select:none}
${NAV_ROWS}.dml-nav-grab{opacity:.55;transition:none}`;

		const SHEET_KEYS = ["palette", "layout", "chrome", "highlight", "rowTime"];
		function styleSheet(c) {
			return [
				`body{${variables(c)}}`, paletteCss(c), layoutCss(c), chromeCss(c),
				INK_CSS, ROW_CSS, NAV_CSS, SIDEBAR_CSS,
				c.highlight === "accent" && ACCENT_CSS,
				// Pending/running status shares the time slot but never this class.
				c.rowTime === "hide" && `${SESSION} [class*="_timestamp"]{display:none !important}`,
			].filter(Boolean).join("\n");
		}

		let styleElement = null;
		function paint(previous) {
			if (!styleElement) return;
			if (previous && SHEET_KEYS.every((key) => previous[key] === prefs[key])) {
				const values = variables(prefs);
				if (values === variables(previous)) return;
				const rule = styleElement.sheet?.cssRules[0];
				if (rule?.selectorText === "body") {
					rule.style.cssText = values;
					return;
				}
			}
			styleElement.textContent = styleSheet(prefs);
		}

		// --- Settings nav: drag to reorder ---------------------------------------
		// The shell renders the nav as a flex list of <button>s, one per registered
		// section, in the order of the `order` each plugin declared. The buttons
		// carry no id and the shell has no drag support, so the user's order is
		// replayed here as CSS `order` on those buttons, and a drag rewrites it.
		//
		// Rows are matched to ids positionally: the slot exposes its entries, and
		// the shell sorts them by `order` with a stable sort, so entry i is row i.
		// That keeps the mapping language-independent — matching on the visible
		// label would break as soon as the interface language changed.
		const NAV_ATTR = "data-dml-nav";
		const NAV_DRAGGING = "dml-nav-dragging";

		/** Set by `apply`; null before the plugin has a slot registry. */
		let navIdsFn = null;

		/**
		 * True while a drag is in flight. The shell re-renders rows on hover and
		 * selection, and a repaint mid-drag would snap the row back under the
		 * cursor, so painting steps aside until the pointer is released.
		 */
		let navDragging = false;

		function navRows() {
			if (typeof document === "undefined") return [];
			return Array.from(document.querySelectorAll(NAV_ROWS));
		}

		function shellSectionIds() {
			if (typeof navIdsFn !== "function") return [];
			try {
				return navIdsFn();
			} catch {
				// A slot registry that is mid-teardown: keep the current order.
				return [];
			}
		}

		/**
		 * Zip the slot's entries onto the rendered rows and stamp each row with its
		 * section id.
		 *
		 * Pure by design — it never moves a row — so a drag can call it mid-gesture,
		 * which `paintNav` deliberately refuses to do. Returns null when the two
		 * lists disagree; a DOM one frame behind the registry must not be guessed at,
		 * or every row would keep a neighbour's id.
		 */
		function stampNav() {
			if (typeof document === "undefined") return null;
			const rows = navRows();
			if (rows.length === 0) return null;
			const ids = shellSectionIds();
			// The slot rejects an entry without an id, so the count is the only thing
			// that can disagree, and it does so while the shell rebuilds the rail.
			if (ids.length !== rows.length) return null;
			rows.forEach((row, index) => {
				if (row.getAttribute(NAV_ATTR) !== ids[index]) row.setAttribute(NAV_ATTR, ids[index]);
			});
			return { rows, ids };
		}

		/**
		 * Stamp the rows and replay the stored order. Rows the stored order does not
		 * mention (a section added since it was saved) keep their shell position,
		 * after the ones it does.
		 *
		 * Returns false when nothing was painted, which is the normal answer while a
		 * drag is in flight and also the answer when the slot could not be read.
		 */
		function paintNav() {
			// A repaint now would move the row out from under the cursor.
			if (navDragging) return false;
			const stamped = stampNav();
			if (stamped === null) return false;
			if (!navOrder.length) {
				for (const row of stamped.rows) row.style.removeProperty("order");
				return true;
			}
			const known = new Map();
			navOrder.forEach((id, index) => {
				if (!known.has(id)) known.set(id, index);
			});
			let displaced = 0;
			stamped.rows.forEach((row, index) => {
				const id = stamped.ids[index];
				row.style.order = known.has(id) ? String(known.get(id)) : String(navOrder.length + displaced++);
			});
			return true;
		}

		/** Rows in the order they are currently painted, i.e. the visual order. */
		function visualRows(rows) {
			return rows
				.map((row) => ({ row, rank: Number(row.style.order) || 0 }))
				.sort((a, b) => a.rank - b.rank)
				.map((entry) => entry.row);
		}

		// The settings icon mounts for every active tab. Its lifetime is the
		// panel's lifetime; there is no reason to observe body or panel content.
		function watchNav() {
			const list = document.querySelector(NAV_LIST);
			if (!list) return;
			const replay = () => { if (navOrder.length) paintNav(); };
			const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(replay);
			observer?.observe(list, { childList: true });
			const stopDrag = installNavDrag(list);
			replay();
			return () => {
				observer?.disconnect();
				stopDrag();
			};
		}

		/**
		 * Delegated drag on the nav column. Delegation, not per-row listeners: the
		 * shell rebuilds the rows on every slot or locale change, and the buttons
		 * would take their listeners with them.
		 */
		function installNavDrag(list) {
			let drag = null;
			let justDragged = false;
			let clickTimer;

			// Track outside the rail only between pointerdown and release.
			const finishDrag = () => {
				document.removeEventListener("pointermove", onPointerMove, true);
				document.removeEventListener("pointerup", onPointerUp, true);
				document.removeEventListener("pointercancel", cancelDrag, true);
				window.removeEventListener("blur", cancelDrag);
				const finished = drag;
				drag = null;
				navDragging = false;
				finished?.row.classList.remove("dml-nav-grab");
				document.body.classList.remove(NAV_DRAGGING);
				return finished;
			};
			const cancelDrag = (event) => {
				if (event?.pointerId != null && event.pointerId !== drag?.pointerId) return;
				if (finishDrag()?.moved) paintNav();
			};

			const onPointerDown = (event) => {
				if (drag || event.button !== 0 || !event.isPrimary || event.pointerType === "touch") return;
				const row = event.target instanceof Element && event.target.closest(NAV_ROWS);
				if (!row || row.parentElement !== list) return;
				const stamped = stampNav();
				if (!stamped || stamped.rows.length < 2) return;
				const rows = visualRows(stamped.rows);
				const idsAtStart = new Map();
				rows.forEach((item) => idsAtStart.set(item, item.getAttribute(NAV_ATTR) ?? ""));
				drag = {
					row, rows, pointerId: event.pointerId,
					idsAtStart,
					// Captured before the drag so a cancelled drag can be told apart
					// from one that actually moved a row.
					before: rows.map((item) => idsAtStart.get(item)).join("\n"),
					startX: event.clientX,
					startY: event.clientY,
					moved: false,
					// `row`-direction is the horizontal layout the shell uses on
					// platforms without a roomy window edge.
					horizontal: getComputedStyle(list).flexDirection.includes("row"),
				};
				document.addEventListener("pointermove", onPointerMove, { capture: true, passive: false });
				document.addEventListener("pointerup", onPointerUp, true);
				document.addEventListener("pointercancel", cancelDrag, true);
				window.addEventListener("blur", cancelDrag);
			};

			/**
			 * Re-attach a drag to the current rows after the shell rebuilt them.
			 *
			 * The shell re-renders the rail on hover and on selection, so a rebuild
			 * mid-drag is routine, not exceptional. Giving up there would make the
			 * gesture look like it worked and then silently discard it — the row
			 * moves under the cursor, then snaps back on release. Instead the rows
			 * are found again by their section ids, which survive the rebuild, and
			 * the drag carries on with its new nodes.
			 *
			 * Returns false when the rail is gone or has changed shape, which is a
			 * real reason to end the gesture.
			 */
			const reattach = () => {
				if (drag === null) return false;
				if (drag.row.isConnected && drag.rows.every((row) => row.isConnected)) return true;
				if (!list.isConnected) return false;
				const fresh = stampNav()?.rows;
				if (!fresh) return false;
				if (fresh.length !== drag.rows.length) return false;
				const byId = new Map(fresh.map((row) => [row.getAttribute(NAV_ATTR) ?? "", row]));
				// The order the user has reached so far, by id; each id must resolve to
				// a live row, because a partial match would reorder a subset and leave
				// the rest wherever they happened to fall. `idsAtStart` is the fallback
				// for a rebuild that lands before the first move, when the rows carry
				// no stamp of their own yet.
				const order = drag.rows.map(
					(row) => row.getAttribute(NAV_ATTR) || drag.idsAtStart.get(row) || ""
				);
				if (order.some((id) => id === "" || !byId.has(id))) return false;
				const dragged = drag.idsAtStart.get(drag.row) ?? drag.row.getAttribute(NAV_ATTR) ?? "";
				if (dragged === "" || !byId.has(dragged)) return false;
				const nodes = order.map((id) => byId.get(id));
				const next = byId.get(dragged);
				drag.row = next;
				drag.rows = nodes;
				drag.idsAtStart = new Map(nodes.map((row) => [row, row.getAttribute(NAV_ATTR) ?? ""]));
				// Fresh nodes carry no `style.order`, so replay the order this drag has
				// already reached — otherwise the rebuild would visibly undo the move
				// even though the gesture is still alive.
				if (drag.moved) {
					nodes.forEach((row, index) => { row.style.order = String(index); });
					next.classList.add("dml-nav-grab");
				}
				return true;
			};

			const onPointerMove = (event) => {
				if (!drag || event.pointerId !== drag.pointerId) return;
				if (event.buttons === 0 || !reattach()) return cancelDrag();
				if (!drag.moved) {
					const dx = event.clientX - drag.startX;
					const dy = event.clientY - drag.startY;
					// Four pixels is the threshold that keeps a click a click.
					if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
					drag.moved = true;
					navDragging = true;
					document.body.classList.add(NAV_DRAGGING);
					drag.row.classList.add("dml-nav-grab");
				}
				event.preventDefault();

				const axis = drag.horizontal ? event.clientX : event.clientY;
				const others = drag.rows.filter((row) => row !== drag.row);
				const middle = (row) => {
					const box = row.getBoundingClientRect();
					return drag.horizontal ? box.left + box.width / 2 : box.top + box.height / 2;
				};
				let to = others.length;
				for (let index = 0; index < others.length; index += 1) {
					if (axis < middle(others[index])) {
						to = index;
						break;
					}
				}
				const next = others.slice();
				next.splice(to, 0, drag.row);
				// Repaint only when something actually moved: `style.order` is a
				// layout property, so writing it on every move would thrash.
				if (next.every((row, index) => row === drag.rows[index])) return;
				drag.rows = next;
				next.forEach((row, index) => {
					row.style.order = String(index);
				});
			};

			const onPointerUp = (event) => {
				if (!drag || event.pointerId !== drag.pointerId) return;
				if (!reattach()) return cancelDrag();
				const finished = finishDrag();
				if (!finished.moved) return;
				const ids = finished.rows.map((row) => finished.idsAtStart.get(row));
				if (ids.join("\n") === finished.before || ids.some((id) => !id || id.startsWith("#"))) {
					paintNav();
					return;
				}
				// Suppress only the rail click dispatched immediately after this drag.
				justDragged = true;
				window.clearTimeout(clickTimer);
				clickTimer = window.setTimeout(() => { justDragged = false; }, 0);
				setNavOrder(ids);
			};

			const onClickCapture = (event) => {
				if (!justDragged) return;
				justDragged = false;
				event.stopPropagation();
				event.preventDefault();
			};

			list.addEventListener("pointerdown", onPointerDown, true);
			list.addEventListener("click", onClickCapture, true);
			return () => {
				list.removeEventListener("pointerdown", onPointerDown, true);
				list.removeEventListener("click", onClickCapture, true);
				window.clearTimeout(clickTimer);
				if (drag) cancelDrag();
			};
		}

		// --- Settings row --------------------------------------------------------
		const NS = "settings.moonstyle";

		const TEXT = {
			zh: {
				nav: "月光", sidebar: "侧边栏", resetSidebar: "恢复侧栏默认",
				restored: "已恢复侧栏默认设置。", undo: "撤销恢复", otherWorkspace: "项目资料",
				local: "颜色按模式分别保存，其他设置共用。更改即时预览，仅保存在当前浏览器。",
				unsaved: "本地保存失败。当前窗口仍可使用，重新打开后可能丢失更改。",
				light: "浅色", dark: "深色", preview: "预览", auto: "跟随主题", reset: "还原",
				contrast: "与背景对比偏低，建议换色或还原。",
				workspaceExample: "设计工作室", currentExample: "首页排版", sessionExample: "整理下周的设计评审清单", timeExample: "5 分钟",
				workspaceTitleSize: "工作区字号", workspaceTitleColor: "工作区颜色",
				sessionTitleSize: "会话字号", sessionTitleColor: "会话颜色",
				highlight: "当前项提示", highlightDesc: "标记所在工作区，加深选中会话的底色。", native: "原生", accent: "强调",
				density: "列表密度", compact: "紧凑", standard: "标准", relaxed: "宽松",
				more: "更多侧栏选项", appearance: "主题与消息", shortcuts: "快捷操作与排序",
				chrome: "侧栏装饰", chromeDesc: "精简时隐藏品牌区，账号入口显示为齿轮。", full: "完整", minimal: "精简",
				weightSidebar: "侧栏字重", weightBody: "正文字重",
				titleChars: "会话标题宽度", titleCharsDesc: "以汉字宽度估算，超出时省略。",
				rowTime: "会话时间", rowTimeDesc: "不影响进行中、待回答等状态。", hide: "隐藏", show: "显示",
				palette: "配色", moonlight: "月光", stock: "原生", layout: "消息形态", bubble: "气泡", flat: "平铺",
				arrows: "↑ ↓ 切换会话", arrowsDesc: "默认仅在会话行聚焦时生效，可额外允许空白消息框使用。",
				arrowsNative: "仅在会话行聚焦时切换。输入框的 ↑↓ 留给 DSH 浏览历史，旧版偏好仍保留。",
				off: "关闭", on: "开启", sidebarOnly: "仅侧栏", composer: "含空消息框",
				archiveToggle: "点击工作区显示归档", archiveToggleDesc: "点击侧栏顶部的「工作区」切换归档筛选，保留各组折叠状态。",
				navReset: "设置栏顺序", navResetDesc: "拖动设置栏目可排序。还原只重置顺序。",
			},
			en: {
				nav: "Moonlight", sidebar: "Sidebar", resetSidebar: "Reset sidebar",
				restored: "Sidebar defaults restored.", undo: "Undo reset", otherWorkspace: "Project notes",
				local: "Colors are separate for light and dark mode. Other settings are shared. Changes preview live and save in this browser.",
				unsaved: "Local save failed. Changes still apply here but may be lost when you reopen this window.",
				light: "Light", dark: "Dark", preview: "preview", auto: "Theme", reset: "Reset",
				contrast: "Low contrast against the background. Change or reset this color.",
				workspaceExample: "Design studio", currentExample: "Home layout", sessionExample: "Prepare next week's design review", timeExample: "5 min",
				workspaceTitleSize: "Workspace size", workspaceTitleColor: "Workspace color",
				sessionTitleSize: "Session size", sessionTitleColor: "Session color",
				highlight: "Current item", highlightDesc: "Mark the current workspace and tint the selected session.", native: "Native", accent: "Accent",
				density: "List density", compact: "Compact", standard: "Standard", relaxed: "Relaxed",
				more: "More sidebar options", appearance: "Theme and messages", shortcuts: "Shortcuts and order",
				chrome: "Sidebar chrome", chromeDesc: "Minimal hides the branding and replaces the account label with a gear.", full: "Full", minimal: "Minimal",
				weightSidebar: "Sidebar ink", weightBody: "Body ink",
				titleChars: "Session title width", titleCharsDesc: "Approximate width in em. Longer names are ellipsized.",
				rowTime: "Session time", rowTimeDesc: "Running and pending states stay visible.", hide: "Hide", show: "Show",
				palette: "Palette", moonlight: "Moonlight", stock: "Stock", layout: "Messages", bubble: "Bubbles", flat: "Flat",
				arrows: "↑ ↓ switch sessions", arrowsDesc: "Works on focused session rows. Optionally include the empty message composer.",
				arrowsNative: "Only on focused session rows. DSH uses ↑↓ for prompt history. Your preference for older versions is preserved.",
				off: "Off", on: "On", sidebarOnly: "Sidebar", composer: "Include composer",
				archiveToggle: "Archive shortcut", archiveToggleDesc: "Click the Workspaces heading to toggle archived rows without expanding groups.",
				navReset: "Settings order", navResetDesc: "Drag sections to reorder. Reset affects the order only.",
			},
		};

		// Sample the two modes independently of whichever one the host is showing.
		// Stock uses neutral-bluish 50/900/1000 and DeepSeek 500/400.
		const MODES = ["light", "dark"];
		const ACCENTS = { light: "#4176e6", dark: "#7aaaff" };
		function sample(mode, { text, sidebar }, hover = text, alpha = 0.06) {
			const mix = (fg, fraction) => "#" + [1, 3, 5].map((i) => {
				const channel = (hex) => parseInt(hex.slice(i, i + 2), 16);
				return Math.round(channel(sidebar) * (1 - fraction) + channel(fg) * fraction).toString(16).padStart(2, "0");
			}).join("");
			const accent = ACCENTS[mode];
			return { text, sidebar, accent, hover: mix(hover, alpha), selected: mix(accent, 0.14) };
		}
		const SAMPLES = {
			moonlight: { light: sample("light", MOON.light), dark: sample("dark", MOON.dark) },
			stock: {
				light: sample("light", { text: "#0f1115", sidebar: "#f9fafb" }, "#263148", 15 / 255),
				dark: sample("dark", { text: "#f9fafb", sidebar: "#1b1b1c" }, "#ffffff", 20 / 255),
			},
		};
		function luminance(hex) {
			const linear = (offset) => {
				const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
				return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
			};
			return 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5);
		}
		function lowContrast(text, base, selected) {
			const a = luminance(text);
			const backgrounds = [base.sidebar, base.hover];
			if (selected) backgrounds.push(base.selected);
			return backgrounds.some((bg) => {
				const b = luminance(bg);
				return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5;
			});
		}

		function Row({ label, description, children }) {
			return h("div", { className: "dml-row" },
				h("div", { className: "dml-text" }, label,
					description && h("div", { className: "dml-desc" }, description)),
				h("div", { className: "dml-control" }, children));
		}

		function Picker({ t, mode, field, value, base, warning }) {
			const ref = React.useRef(null);
			const label = `${t(field)} · ${t(mode)}`;
			const key = mode === "dark" ? field + "Dark" : field;
			return h("div", { className: "dml-picker" }, t(mode),
				h("input", {
					ref, type: "color", value: value || base.text, title: value || t("auto"),
					"aria-label": label, "aria-describedby": warning,
					onChange: (e) => update({ [key]: e.target.value }), onBlur: flushPrefs,
				}),
				value ? h("button", {
					type: "button", className: "dml-link", "aria-label": `${t("reset")} · ${label}`,
					onClick: () => { ref.current?.focus(); update({ [key]: "" }); },
				}, t("reset")) : h("span", null, t("auto")));
		}

		function Colors({ t, field, state, samples }) {
			const id = React.useId();
			const values = { light: state[field], dark: state[field + "Dark"] };
			const selected = field === "sessionTitleColor" && state.highlight === "accent";
			const low = MODES.filter((m) => values[m] && lowContrast(values[m], samples[m], selected));
			const description = low.length ? h("span", { id, role: "status" },
				low.map((m) => t(m)).join(" / "), ": ", t("contrast")) : null;
			return h(Row, { label: t(field), description }, MODES.map((mode) => h(Picker, {
				key: mode, t, mode, field, value: values[mode], base: samples[mode],
				warning: low.includes(mode) ? id : undefined,
			})));
		}

		function Preview({ t, mode, base, showTime }) {
			return h("div", {
				className: "dml-preview", "data-mode": mode,
				style: {
					backgroundColor: base.sidebar, "--dsw-alias-label-primary": base.text,
					"--dsw-alias-state-business-primary": base.accent, "--dml-hover": base.hover,
				},
			},
				h("div", { className: "dml-caption" }, t(mode), " ", t("preview")),
				h("div", { className: "dml-workspace dml-active" }, h("span", null, t("workspaceExample"))),
				h("div", { className: "dml-session dml-current" }, h("span", null, t("currentExample"))),
				h("div", { className: "dml-session" }, h("span", null, t("sessionExample")),
					showTime && h("small", null, t("timeExample"))),
				h("div", { className: "dml-workspace" }, h("span", null, t("otherWorkspace"))));
		}

		function sidebarChanges(state) {
			const changed = {};
			for (const key of Object.keys(SIDEBAR_DEFAULTS)) {
				if (state[key] !== SIDEBAR_DEFAULTS[key]) changed[key] = state[key];
			}
			return changed;
		}

		function ThemeSection({ t }) {
			const state = React.useSyncExternalStore(subscribe, getPrefs);
			const failed = React.useSyncExternalStore(subscribe, hasUnsaved);
			const samples = SAMPLES[state.palette];
			const [reset, setReset] = React.useState(null);
			// Never overwrite a subsequent edit (including one in another window).
			const canUndo = reset?.after === state;
			const resetSidebar = () => {
				if (canUndo) {
					update(reset.before);
					setReset(null);
				} else {
					update(SIDEBAR_DEFAULTS);
					setReset({ before: sidebarChanges(state), after: getPrefs() });
				}
			};
			const range = (key, unit = "", desc) => {
				const [min, max] = RANGES[key];
				const label = t(key), value = state[key];
				const text = unit ? `${value} ${unit}` : String(value);
				return h(Row, { label, description: desc && t(desc) },
					h("div", { className: "dml-slider" },
						h("input", {
							className: "dml-range", type: "range", min, max, step: 1, value,
							"aria-label": label, "aria-valuetext": text,
							onChange: (e) => update({ [key]: e.target.valueAsNumber }),
							onPointerUp: flushPrefs, onBlur: flushPrefs,
						}), h("span", { className: "dml-readout" }, text)));
			};
			const choice = (key, values, desc, selected = state[key]) => h(Row, { label: t(key), description: desc && t(desc) },
				h("div", { className: "dml-segmented", role: "group", "aria-label": t(key) },
					values.map((value) => h("button", {
						key: value, type: "button", className: "dml-fallback", "aria-pressed": value === selected,
						onClick: () => { if (value !== selected) update({ [key]: value }); },
					}, t(value === "sidebar" ? "sidebarOnly" : value)))));
			const group = (title, ...rows) => h("details", null, h("summary", null, t(title)), ...rows);

			return h("div", { className: "dml-wrap" },
				h("div", { className: "dml-heading" }, h("h3", null, t("sidebar")),
					h("button", {
						className: "dml-link", type: "button", onClick: resetSidebar,
						disabled: !canUndo && !Object.keys(SIDEBAR_DEFAULTS).some((key) => state[key] !== SIDEBAR_DEFAULTS[key]),
					}, t(canUndo ? "undo" : "resetSidebar"))),
				h("div", { className: "dml-note", role: "status", "data-feedback": failed || canUndo ? "" : undefined },
					t(failed ? "unsaved" : canUndo ? "restored" : "local")),
				h("div", { className: "dml-previews", "aria-hidden": true }, MODES.map((mode) =>
					h(Preview, { key: mode, t, mode, base: samples[mode], showTime: state.rowTime === "show" }))),
				range("workspaceTitleSize", "px"),
				h(Colors, { t, field: "workspaceTitleColor", state, samples }),
				range("sessionTitleSize", "px"),
				h(Colors, { t, field: "sessionTitleColor", state, samples }),
				choice("highlight", ["native", "accent"], "highlightDesc"),
				choice("density", ["compact", "standard", "relaxed"]),
				group("more",
					range("weightSidebar"), range("titleChars", "em", "titleCharsDesc"),
					choice("rowTime", ["hide", "show"], "rowTimeDesc"),
					choice("chrome", ["full", "minimal"], "chromeDesc")),
				group("appearance",
					choice("palette", ["moonlight", "stock"]), choice("layout", ["bubble", "flat"]), range("weightBody")),
				group("shortcuts",
					LEGACY_COMPOSER
						? choice("arrows", ["off", "sidebar", "composer"], "arrowsDesc")
						: choice("arrows", ["off", "sidebar"], "arrowsNative", effectiveArrows(state.arrows)),
					choice("archiveToggle", ["off", "on"], "archiveToggleDesc"),
					h(Row, { label: t("navReset"), description: t("navResetDesc") },
						h("button", { type: "button", className: "dml-fallback", onClick: () => setNavOrder([]) }, t("reset")))));
		}

		/**
		 * The rail glyph. Drawn rather than borrowed from `ui-primitives`: a list
		 * slot may only render what it is given, and a crescent reads as this
		 * plugin at 16px where a gear would not.
		 */
		function NavIcon({ size }) {
			React.useLayoutEffect(watchNav, []);
			const px = typeof size === "number" ? size : 16;
			return h(
				"svg",
				{
					width: px,
					height: px,
					viewBox: "0 0 16 16",
					fill: "none",
					"aria-hidden": "true",
				},
				h("path", {
					d: "M13.4 9.9A5.6 5.6 0 0 1 6.1 2.6a5.9 5.9 0 1 0 7.3 7.3Z",
					stroke: "currentColor",
					strokeWidth: 1.4,
					strokeLinejoin: "round",
				})
			);
		}

		// --- Plugin --------------------------------------------------------------
		const inject = ["theme", "slots", "locale"];

		function apply(ctx) {
			ctx.effect(() => {
				const element = document.createElement("style");
				element.id = STYLE_ID;
				document.head.appendChild(element);
				styleElement = element;
				paint();
				window.addEventListener("storage", syncStorage);
				window.addEventListener("pagehide", flushPrefs);
				return () => {
					window.removeEventListener("storage", syncStorage);
					window.removeEventListener("pagehide", flushPrefs);
					styleElement = null;
					element.remove();
					flushPrefs();
				};
			}, "dsh-moonstyle: theme sheet");

			// Type stays on the token layer so ui-theme's font settings keep working:
			// an !important font here would make those settings inert.
			ctx.effect(
				() =>
					ctx.theme.overrideTokens("dsh-moonstyle:tokens", {
						"--dsh-font-family-text-default": { light: FONT_ROUNDED, dark: FONT_STOCK },
					}),
				"dsh-moonstyle: type layer"
			);

			ctx.effect(
				() =>
					ctx.locale.register(NS, {
						zh: TEXT.zh,
						en: TEXT.en,
					}),
				"dsh-moonstyle: row copy"
			);

			// Bound after the namespace is registered, so the very first render
			// already resolves instead of showing the key.
			const t = ctx.locale.bind(NS);

			ctx.effect(() => installArchiveToggle(ctx.locale.bind("workspace")),
				"dsh-moonstyle: workspace archive toggle");

			ctx.effect(() => {
				document.addEventListener("keydown", onArrowKey);
				return () => document.removeEventListener("keydown", onArrowKey);
			}, "dsh-moonstyle: arrow-key session switching");

			// Keep Moonlight's existing id so any saved rail order still applies.
			ctx.slots.inject("settings.section", () =>
				ctx.slots.register({ name: "settings.section", id: "moonstyle", order: 50,
					label: () => t("nav"), locale: NS }, ThemeSection)
			);
			ctx.slots.inject("settings.section.icon", () =>
				ctx.slots.register({ name: "settings.section.icon", id: "moonstyle", locale: NS }, NavIcon)
			);

			// The rail is the shell's DOM, so the order lives in a delegated drag
			// plus a re-paint whenever the shell rebuilds the rows.
			ctx.effect(() => {
				// Same sort the shell applies before rendering, so index i here is row
				// i there. `Array#sort` is stable, and that is what makes it hold.
				navIdsFn = () =>
					ctx.slots
						.entries("settings.section")
						.slice()
						.sort((a, b) => (a.options.order ?? 0) - (b.options.order ?? 0))
						.map((entry) => entry.options.id ?? "");
				return () => {
					for (const row of navRows()) {
						if (!row.hasAttribute(NAV_ATTR)) continue;
						row.style.removeProperty("order");
						row.removeAttribute(NAV_ATTR);
					}
					navIdsFn = null;
				};
			}, "dsh-moonstyle: draggable settings rail");
		}

		exports.inject = inject;
		exports.apply = apply;
		return exports;
	},
});
