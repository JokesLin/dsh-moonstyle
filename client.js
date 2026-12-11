// dsh-moonstyle — browser half. MIT licensed.
//
// Sidebar appearance is grouped under Moonlight in Settings.
//
// THE CONTROLS
//   Message shape  bubble | conversation — the shape of YOUR OWN messages.
//   Palette        moonlight | stock     — this palette, or whatever is under it.
//   Sidebar chrome full | minimal        — minimal blanks the sidebar's brand
//                                          block entirely and drops the account
//                                          row's avatar + name, replacing that
//                                          row with a small gear that still
//                                          opens the menu.
//   Ink weight     body, sidebar 0..100  — how heavy text sits, two sliders so
//                                          the conversation and the chrome can
//                                          differ. Written as a text-stroke so
//                                          intermediate values exist at all:
//                                          only some system fonts are variable,
//                                          PingFang and friends snap font-weight
//                                          to 400/500/600.
//
// PREFERENCES LIVE IN localStorage, PER BROWSER.
//   Key `dsh-moonstyle:prefs`. Not a Host settings namespace on purpose: that
//   would mean a Config schema in index.js, a settings contract, and a
//   migration story for cosmetic preferences. The cost is real: these
//   do NOT sync across devices, while ui-theme's light/dark/system does.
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

		/**
		 * Sidebar title length, in characters, and the range the slider offers.
		 * One `em` is one CJK glyph at the row's font size, so the cap is written
		 * as `max-width: Nem`. The ceiling is 12 because that is what the host
		 * title plugin is configured to allow (36 UTF-8 bytes) — a slider that
		 * reaches past it would only show empty range.
		 */
		const TITLE_CHARS_MIN = 4;
		const TITLE_CHARS_MAX = 12;
		const WORKSPACE_TITLE_MIN = 12;
		const WORKSPACE_TITLE_MAX = 22;
		const WORKSPACE_TITLE_DEFAULT = 17;
		const WORKSPACE_TITLE_THEME = "var(--dsw-alias-label-primary)";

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
		const DEFAULTS = Object.freeze({
			layout: "bubble",
			palette: "moonlight",
			chrome: "full",
			weightBody: 40,
			weightSidebar: 40,
			titleChars: 9,
			rowTime: "hide",
			workspaceTitleSize: WORKSPACE_TITLE_DEFAULT,
			workspaceTitleColor: "",
		});

		/** Ink weight is a percentage; anything else in storage falls back to 40. */
		function clampWeight(raw) {
			return clampNumber(raw, 0, 100, 40);
		}

		/** Rounded, clamped number; `fallback` when storage holds something else. */
		function clampNumber(raw, min, max, fallback) {
			const n = typeof raw === "number" ? raw : Number(raw);
			if (!Number.isFinite(n)) return fallback;
			return Math.min(max, Math.max(min, Math.round(n)));
		}

		function normalize(raw) {
			const value = raw !== null && typeof raw === "object" ? raw : {};
			return {
				layout: value.layout === "flat" ? "flat" : "bubble",
				palette: value.palette === "stock" ? "stock" : "moonlight",
				chrome: value.chrome === "minimal" ? "minimal" : "full",
				// `weight` is the single-slider shape this pref had in 1.5.0; it seeds
				// the body slider so an upgrade keeps whatever thickness was chosen.
				weightBody: clampWeight(value.weightBody ?? value.weight),
				weightSidebar: clampWeight(value.weightSidebar),
				titleChars: clampNumber(value.titleChars, TITLE_CHARS_MIN, TITLE_CHARS_MAX, 9),
				// Hiding the resting timestamp is the default: an idle row says
				// nothing, a running or waiting row still says what it is doing.
				rowTime: value.rowTime === "show" ? "show" : "hide",
				workspaceTitleSize: clampNumber(value.workspaceTitleSize ?? WORKSPACE_TITLE_DEFAULT,
					WORKSPACE_TITLE_MIN, WORKSPACE_TITLE_MAX, WORKSPACE_TITLE_DEFAULT),
				workspaceTitleColor: typeof value.workspaceTitleColor === "string" && /^#[0-9a-f]{6}$/i.test(value.workspaceTitleColor)
					? value.workspaceTitleColor.toLowerCase() : "",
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
		const listeners = new Set();

		/** A fresh object each read, so React sees a new reference. */
		function getPrefs() {
			return { ...prefs };
		}

		function update(patch) {
			prefs = normalize({ ...prefs, ...patch });
			try {
				window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
			} catch {
				// Full or blocked storage: the in-memory value still applies.
			}
			paint();
			for (const listener of listeners) listener(getPrefs());
		}

		function subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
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
		const navListeners = new Set();

		function getNavOrder() {
			return navOrder.slice();
		}

		function setNavOrder(next) {
			navOrder = next.slice();
			try {
				window.localStorage.setItem(NAV_KEY, JSON.stringify(navOrder));
			} catch {
				// Full or blocked storage: the in-memory order still applies.
			}
			paintNav();
			for (const listener of navListeners) listener(getNavOrder());
		}

		/** Back to the order the shell itself computes. */
		function resetNavOrder() {
			navOrder = [];
			try {
				window.localStorage.removeItem(NAV_KEY);
			} catch {
				// Blocked storage: clearing the memory value is still enough.
			}
			paintNav();
			for (const listener of navListeners) listener(getNavOrder());
		}

		function subscribeNav(listener) {
			navListeners.add(listener);
			return () => {
				navListeners.delete(listener);
			};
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
			const userBubbleSelectors = [
				'[class*="_userRow"] [class*="_bubble"]',
				'[data-chat-flow-kind="question-reply"] [class*="_bubble"]',
				'[data-chat-flow-kind="command-input"] [class*="_bubble"]',
			];

			// ds-bot claims both sides of the conversation. Its own rule for these
			// same three selectors writes `background:var(--bt-user)` plus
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
					`${BOT_OWNS_BUBBLES}[data-chat-flow-kind="assistant-step"][data-chat-group-part="response"]:not(:empty):not(:has(>[data-slot="conversation.chat.node"]:empty)):not([data-turn-process-hidden]){`,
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
		 * Selectors match on the stable half of the CSS-module class names
		 * (`_brandMark`): the hash prefix changes every build, the suffix does
		 * not. The launcher is picked by semantics, not by class: it is the one
		 * `aria-haspopup="menu"` button pinned in `_footArea`. Matching
		 * `[class*="_trigger"]` would also catch the settings plugin's
		 * `_triggerRow` / `_triggerLabel`, whose class names contain that
		 * substring.
		 */
		const GEAR = "data:image/svg+xml," + encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
				'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>' +
				'<circle cx="12" cy="12" r="3"/></svg>'
		);

		function chromeCss(current) {
			if (current.chrome !== "minimal") return "";
			const trigger = '[class*="_footArea"] button[aria-haspopup="menu"]';
			return [
				// The whole brand block: mark, name, and the version chip. Matching
				// `_brand` also catches `_brandMark`, `_brandName` and `_brandIdentity`.
				'[class*="_logoRow"] [class*="_brand"]{display:none !important}',
				// ...and the row it lived in, so the new-session button and everything
				// under it rise into the space instead of leaving a 60px void. Height,
				// padding and the rail's bottom margin all go; the row cannot be
				// removed from the tree (it is the shell's drag strip), only flattened.
				'[class*="_logoRow"]{height:0 !important;min-height:0 !important;margin:0 !important;padding:0 !important;overflow:hidden !important}',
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

		/**
		 * Ink weight, written as a text-stroke rather than `font-weight`.
		 *
		 * `font-weight` is not stepless in practice: SF Pro is variable, but
		 * PingFang SC and most other CJK system faces are not, so 450 renders as
		 * 400 and the slider would move in two or three jumps. A stroke is
		 * genuinely continuous and does not reflow a single line.
		 *
		 * Two scopes, because the two halves of the screen are read differently:
		 * the conversation (prose elements only) and the sidebar chrome, which is
		 * label-sized text in spans and buttons. Weight 0 writes no rule at all.
		 */
		const BODY_TEXT = "h1, h2, h3, h4, p, li, td, th";
		const SIDEBAR_TEXT =
			"span, div, button, a, p, li, label, strong, em, small, h1, h2, h3, h4, h5, h6";

		/** One stroke block per scope, or "" when that slider sits at 0. */
		function strokeBlock(scope, text, weight) {
			const width = (weight / 100) * STROKE_MAX;
			if (width === 0) return "";
			const head = scope === "body" ? "body" : '[class*="_sidebarCol"]';
			return [
				head + " :is(" + text + ") {",
				"  -webkit-text-stroke-width:" + width.toFixed(3) + "px;",
				"  -webkit-text-stroke-color:currentColor;",
				"  paint-order:stroke fill;",
				"}",
			].join("\n");
		}

		function inkCss(current) {
			return [
				strokeBlock("body", BODY_TEXT, current.weightBody),
				strokeBlock("sidebar", SIDEBAR_TEXT, current.weightSidebar),
			]
				.filter((part) => part !== "")
				.join("\n");
		}

		// --- Click "工作区" to reveal archived sessions ---------------------------
		/**
		 * The workspace browser's section label is plain text; archived sessions are
		 * hidden by a view filter that lives in the browser's own store. There is no
		 * exported service to flip it, so this drives the same control the user
		 * would: open the view-options menu and pick the archived row.
		 *
		 * The menu is made invisible for the two frames the dance lasts (via the
		 * `data-dml-menu-ghost` attribute on <html>), so the label behaves like a
		 * toggle rather than flashing a menu. Every step is defensive: if the shell
		 * renames the menu items, the click simply does nothing.
		 */
		const WORKSPACE_VIEW_KEY = "dsh.workspace.view.v5";
		const ARCHIVED_ITEM = /显示已归档|显示归档|Show archived/i;
		const HIDDEN_ITEM = /隐藏已归档|隐藏归档|Hide archived/i;

		function archivedFilterNow() {
			try {
				const raw = window.localStorage.getItem(WORKSPACE_VIEW_KEY);
				return raw === null ? "default" : JSON.parse(raw)?.archivedFilter ?? "default";
			} catch {
				return "default";
			}
		}

		/** Anchors and menu rows are found by role and text, never by hashed class. */
		function viewOptionsAnchor() {
			const header = document.querySelector('[class*="_sectionHeader"]');
			if (header === null) return null;
			const buttons = Array.from(header.querySelectorAll("button"));
			return (
				buttons.find((el) => /视图选项|View options/i.test(el.getAttribute("aria-label") ?? "")) ??
				buttons[buttons.length - 1] ??
				null
			);
		}

		/**
		 * The browser keeps each group short and offers "展开其余 N 个会话" instead
		 * of rendering the tail. Rows that were never rendered cannot be revealed
		 * with CSS, so this presses that button until none is left: each press
		 * either raises the watermark or, on the last one, sets it to Infinity.
		 * Capped so a shell that never drops the button cannot spin here.
		 */
		const OVERFLOW = 'button[class*="_sessionOverflowButton"]:not([aria-expanded="true"])';

		function expandOverflow(attempt) {
			const round = attempt ?? 0;
			const root = document.documentElement;
			const stop = () => {
				delete root.dataset.dmlExpanding;
			};
			if (round === 0) root.dataset.dmlExpanding = "1";
			if (round > 60) {
				stop();
				return;
			}
			const buttons = Array.from(document.querySelectorAll(OVERFLOW));
			if (buttons.length === 0) {
				// The list re-renders a frame or two after the filter flips; keep
				// looking briefly so the first pass does not give up too early.
				if (round < 30) requestAnimationFrame(() => expandOverflow(round + 1));
				else stop();
				return;
			}
			for (const button of buttons) button.click();
			requestAnimationFrame(() => expandOverflow(round + 1));
		}

		function pickMenuRow(pattern) {
			return Array.from(document.querySelectorAll('[role="menuitem"]')).find((el) =>
				pattern.test((el.textContent ?? "").trim())
			);
		}

		function toggleArchived() {
			const anchor = viewOptionsAnchor();
			if (anchor === null) return;
			const want = archivedFilterNow() === "default" ? "show" : "default";
			const pattern = want === "show" ? ARCHIVED_ITEM : HIDDEN_ITEM;
			const root = document.documentElement;
			root.dataset.dmlMenuGhost = "1";
			anchor.click();

			// Un-ghost a frame later: React closes the menu in the same task as the
			// click, and dropping the attribute here would show it for one frame.
			const finish = (ok) => {
				requestAnimationFrame(() => {
					delete root.dataset.dmlMenuGhost;
				});
				if (!ok) console.warn("dsh-moonstyle: archived filter control not found");
			};
			const started = performance.now();
			const step = () => {
				const row = pickMenuRow(pattern);
				if (row !== undefined) {
					row.click();
					finish(true);
					// Only showing archived needs this: when hiding them again the
					// groups shrink back on their own.
					if (want === "show") requestAnimationFrame(() => expandOverflow(0));
					return;
				}
				if (performance.now() - started > 600) {
					// Close the menu we opened so a failed run leaves no trace.
					anchor.click();
					finish(false);
					return;
				}
				requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
		}

		// --- Arrow keys move between sessions ------------------------------------
		/**
		 * While the app has focus, Up/Down step through the visible session rows and
		 * the body stops scrolling on those two keys. Typing always wins: the
		 * composer, any input, and any open dialog or menu keep their arrows.
		 *
		 * Rows are picked by their own data attribute (`data-row-key="session:…"`)
		 * rather than by class, and "current" is the row the shell marks selected,
		 * falling back to the focused row.
		 */
		const SESSION_ROW = '[data-row-key^="session:"][role="treeitem"]';

		/** The field the key lands in, when it lands in an editable one. */
		function editableOf(target) {
			if (!(target instanceof Element)) return null;
			return target.closest(
				'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"]'
			);
		}

		/**
		 * Only a blank field yields its arrows.
		 *
		 * The shell moves focus into the composer after a session switch, which
		 * would otherwise end the arrow run after the first press. An empty
		 * composer has no caret to move and no history to step, so Up/Down there
		 * still mean "next/previous session"; the moment the field holds text,
		 * arrows go back to the caret. A `select` never yields: its arrows pick
		 * options.
		 */
		function blankEditable(element) {
			const tag = element.tagName;
			if (tag === "SELECT") return false;
			if (tag === "INPUT" || tag === "TEXTAREA") return String(element.value ?? "").trim() === "";
			return (element.textContent ?? "").trim() === "";
		}

		function visibleSessionRows() {
			return Array.from(document.querySelectorAll(SESSION_ROW)).filter(
				(row) => row.getClientRects().length > 0
			);
		}

		function onArrowKey(event) {
			if (event.defaultPrevented || event.isComposing) return;
			if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
			if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
			const editable = editableOf(event.target);
			if (editable !== null && !blankEditable(editable)) return;
			if (document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]') !== null) return;
			const rows = visibleSessionRows();
			if (rows.length === 0) return;
			const step = event.key === "ArrowDown" ? 1 : -1;
			let index = rows.findIndex((row) => row.getAttribute("aria-selected") === "true");
			if (index === -1) {
				index = rows.findIndex(
					(row) => row === document.activeElement || row.contains(document.activeElement)
				);
			}
			const from = index === -1 ? (step > 0 ? -1 : rows.length) : index;
			// Wrap: Down on the last row lands on the first, Up on the first lands
			// on the last. A single row stays put (and still swallows the key).
			const next = (((from + step) % rows.length) + rows.length) % rows.length;
			// Swallow the key unconditionally: the body no longer scrolls on Up/Down
			// while the sidebar owns them.
			event.preventDefault();
			if (next !== index) rows[next].click();
		}

		/** Delegated: the label is re-rendered on every group-by or filter change. */
		function onSectionLabelClick(event) {
			const label = event.target instanceof Element ? event.target.closest('[class*="_sectionLabel"]') : null;
			if (label === null) return;
			if (/工作区|Workspaces?/i.test((label.textContent ?? "").trim()) === false) return;
			event.preventDefault();
			event.stopPropagation();
			toggleArchived();
		}

		/** Hide the menu while `toggleArchived` drives it. */
		const GHOST_CSS =
			'[data-dml-menu-ghost] [role="menu"]{visibility:hidden !important}' +
			// The overflow button is pressed a few frames after the list paints; hide
			// it for that window so "展开其余 N 个会话" never flashes on screen.
			'[data-dml-expanding] button[class*="_sessionOverflowButton"]{visibility:hidden !important}';

		/** Style workspace group headings, not their child sessions or row actions. */
		function projectCss(current) {
			return [
				'[class*="_projectRow"] > [class*="_projectText"] > :is([class*="_title"], [class*="_renameInput"]),',
				".dml-preview-workspace {",
				"  color:" + (current.workspaceTitleColor || WORKSPACE_TITLE_THEME) + ";",
				"  font-size:" + current.workspaceTitleSize + "px;",
				// The host uses a compact 32px row; the largest line box is 28px.
				"  line-height:" + (current.workspaceTitleSize + 6) + "px;",
				"  font-weight:600;",
				"}",
			].join("\n");
		}

		/**
		 * Trim the sidebar title to the chosen character count. CSS, not text
		 * surgery: an exact count would need an observer fighting every re-render,
		 * while `em` is one CJK glyph at the row's own size. Latin names fit a few
		 * more letters in the same width.
		 */
		function titleCss(current) {
			return [
				'[class*="_sessionRow"] [class*="_title"]{',
				"  max-width:" + current.titleChars + "em;",
				"  overflow:hidden;",
				"  text-overflow:ellipsis;",
				"  white-space:nowrap;",
				"}",
			].join("\n");
		}

		/**
		 * The row's trailing text is either a relative time or a state label, and
		 * the shell marks which: `_timestamp` is added only when the text is the
		 * time. Hiding that class leaves 进行中 / 待回答 and friends untouched.
		 */
		function rowTimeCss(current) {
			if (current.rowTime === "show") return "";
			return '[class*="_sessionRow"] [class*="_timestamp"]{display:none !important}';
		}

		/** Settings row chrome, matched to the shell's own rows. */
		const ROW_CSS = [
			".dml-row{border-bottom:.5px solid var(--dsw-alias-border-l2);justify-content:space-between;align-items:center;gap:24px;padding:16px 0;display:flex}",
			".dml-note{color:var(--dsw-alias-label-tertiary);padding:8px 0 4px;font-size:12px;line-height:18px}",
			".dml-text{min-width:0}",
			".dml-title{color:var(--dsw-alias-label-primary);font-size:14px;line-height:20px}",
			".dml-desc{color:var(--dsw-alias-label-secondary);margin-top:4px;font-size:12px;line-height:18px}",
			".dml-control{flex:none;align-items:center;gap:10px;display:flex}",
			".dml-fallback{border:1px solid var(--dsw-alias-border-l3);border-radius:6px;padding:4px 10px;font:inherit;color:var(--dsw-alias-label-primary);background:transparent;cursor:pointer}",
			".dml-fallback[aria-pressed=true]{background:var(--dsw-alias-interactive-bg-active)}",
			".dml-segmented{display:flex;gap:6px}",
			".dml-slider{align-items:center;gap:10px;display:flex}",
			".dml-range{width:132px;accent-color:var(--dsw-alias-state-business-primary);cursor:pointer}",
			".dml-readout{min-width:22px;text-align:right;font-size:12px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary)}",
			".dml-sidebar-group{padding-top:18px}",
			".dml-group-title{color:var(--dsw-alias-label-primary);margin:0;font-size:15px;font-weight:600;line-height:22px}",
			".dml-sidebar-group .dml-row{flex-wrap:wrap;gap:8px 24px}",
			".dml-sidebar-group .dml-control{margin-inline-start:auto;max-width:100%}",
			".dml-sidebar-group .dml-range{width:min(132px,35vw);min-width:0}",
			".dml-sidebar-group .dml-readout{min-width:36px}",
			".dml-preview{margin:8px 0;padding:10px 14px;color:var(--dsw-alias-label-primary);background:var(--dsw-specific-sidebar-fill);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md)}",
			".dml-preview-caption{margin-bottom:4px;color:var(--dsw-alias-label-secondary);font-size:12px}",
			".dml-preview-session{padding-inline-start:16px;font-size:14px;line-height:20px}",
			".dml-color{position:relative;box-sizing:border-box;display:inline-flex;width:38px;height:28px;padding:3px;border:1px solid var(--dsw-alias-border-l3);border-radius:6px}",
			".dml-color:focus-within{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}",
			".dml-color-swatch{width:100%;border-radius:3px}",
			".dml-color input{position:absolute;inset:0;width:100%;height:100%;padding:0;opacity:0;cursor:pointer}",
			".dml-color-status{color:var(--dsw-alias-label-secondary);font-size:12px}",
			// The shell removes the hairline from a slot item's last child only, and
			// the item here is our wrapper; without this the last row keeps one.
			".dml-wrap>.dml-row:last-child,.dml-sidebar-group>.dml-row:last-child{border-bottom:none}",
		].join("\n");

		// Drag affordance for the settings nav. Only the cursor and the grabbed
		// state are ours: the row keeps the shell's own colours, radius and
		// focus ring, so a theme change cannot leave a half-styled row behind.
		const NAV_CSS = [
			'[class*="_navList"]>[class*="_navCell"]{cursor:grab}',
			// `:active` alone would fire on any press; this waits for the move.
			"body.dml-nav-dragging,[class*='_navCell'].dml-nav-grab{cursor:grabbing}",
			"body.dml-nav-dragging *{user-select:none}",
			"[class*='_navCell'].dml-nav-grab{opacity:.55;transition:none}",
			// The shell animates nothing here, so a reordered row snaps into place;
			// that is what a drop should look like, and it keeps dragging cheap.
			'[class*="_navList"]{user-select:none}',
		].join("\n");

		/**
		 * The next block is concatenated after one that ends in `}`, so a newline is
		 * required for legibility only — `}body{` is valid CSS but unreadable.
		 */
		const styleSheet = (current) =>
			[
				paletteCss(current),
				layoutCss(current),
				chromeCss(current),
				inkCss(current),
				ROW_CSS,
				NAV_CSS,
				GHOST_CSS,
				projectCss(current),
				titleCss(current),
				rowTimeCss(current),
			]
				.filter((part) => part !== "")
				.join("\n");

		let styleElement = null;

		/** Recompute the sheet and the body attribute from `prefs`. */
		function paint() {
			if (typeof document === "undefined" || styleElement === null) return;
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
		const NAV_ROWS = '[class*="_navList"]>[class*="_navCell"]';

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

		/**
		 * Re-paint whenever the shell rebuilds the rail. The panel exists only while
		 * settings is open, and the shell portals it straight onto `body`, so this
		 * watches `body` for the modal to mount, then the panel subtree for row
		 * rebuilds — and drops the subtree observer once the modal closes, since a
		 * plugin that watched the whole body would re-query on every message render.
		 */
		function watchNav() {
			if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
				return () => {};
			}
			let tree = null;
			let watched = null;
			let scheduled = false;

			const schedule = () => {
				// One microtask per batch: the shell re-renders rows one at a time,
				// and a paint per mutation would interleave with its own passes.
				if (scheduled) return;
				scheduled = true;
				queueMicrotask(() => {
					scheduled = false;
					paintNav();
				});
			};

			const mount = () => {
				const list = document.querySelector('[class*="_navList"]');
				const panel = list?.closest('[class*="_panel"]') ?? null;
				if (panel === watched) {
					if (panel !== null) schedule();
					return;
				}
				tree?.disconnect();
				tree = null;
				watched = panel;
				if (panel === null) return;
				tree = new MutationObserver(schedule);
				tree.observe(panel, { childList: true, subtree: true });
				schedule();
			};

			const mountWatch = new MutationObserver(mount);
			mountWatch.observe(document.body, { childList: true });
			mount();

			return () => {
				mountWatch.disconnect();
				tree?.disconnect();
				tree = null;
				watched = null;
			};
		}

		/**
		 * Delegated drag on the nav column. Delegation, not per-row listeners: the
		 * shell rebuilds the rows on every slot or locale change, and the buttons
		 * would take their listeners with them.
		 */
		function installNavDrag() {
			if (typeof document === "undefined") return () => {};

			let drag = null;
			let justDragged = false;

			/**
			 * `pointermove` is attached only between press and release. A
			 * document-level move listener that lives forever would sit in the path
			 * of every pointer move in the app, and this one has to be
			 * non-passive to stop the shell from scrolling the rail mid-drag.
			 */
			const attachMove = () => {
				document.addEventListener("pointermove", onPointerMove, { capture: true, passive: false });
			};
			const detachMove = () => {
				document.removeEventListener("pointermove", onPointerMove, true);
			};

			const onPointerDown = (event) => {
				if (event.button !== 0 || event.isPrimary === false) return;
				// Touch keeps the rail's own scrolling: a drag there would fight the
				// pan, and a mistimed fling would reorder sections by accident.
				if (event.pointerType === "touch") return;
				const target = event.target instanceof Element ? event.target : null;
				const row = target?.closest(NAV_ROWS);
				if (!(row instanceof HTMLElement)) return;
				const list = row.parentElement;
				if (list === null) return;
				// Stamp now rather than trusting the last paint: the shell rebuilds a
				// row whenever it likes (hover, selection, a locale change), and a
				// fresh row carries no id. This is the stamp-only step, so it still
				// works mid-gesture.
				stampNav();
				const rows = visualRows(navRows().filter((item) => item.parentElement === list));
				if (rows.length < 2) return;
				const idsAtStart = new Map();
				rows.forEach((item) => idsAtStart.set(item, item.getAttribute(NAV_ATTR) ?? ""));
				drag = {
					row,
					list,
					rows,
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
				attachMove();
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
				const list = drag.list;
				if (!list.isConnected) return false;
				stampNav();
				const fresh = navRows().filter((row) => row.parentElement === list);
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
				nodes.forEach((row, index) => {
					row.style.order = String(index);
				});
				next.classList.add("dml-nav-grab");
				return true;
			};

			const onPointerMove = (event) => {
				if (drag === null) return;
				// A rebuild detaches the captured nodes; pick the new ones up and keep
				// dragging rather than dropping the gesture on the floor.
				if (!reattach()) {
					onPointerUp();
					return;
				}
				// A release that happened outside the window never reaches us, which
				// would leave this non-passive listener attached. `buttons` is the
				// only reliable signal left at that point.
				if (event.buttons === 0) {
					onPointerUp();
					return;
				}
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

			const onPointerUp = () => {
				detachMove();
				if (drag === null) return;
				const finished = drag;
				drag = null;
				navDragging = false;
				finished.row.classList.remove("dml-nav-grab");
				document.body.classList.remove(NAV_DRAGGING);
				if (!finished.moved) return;
				// Read the id from the map taken at press time. A row rebuilt during
				// the drag is a new node and would carry no attribute; its recorded
				// slot is still the right answer. Re-stamping first means an
				// attribute lost mid-drag is recovered rather than read as empty.
				stampNav();
				const ids = finished.rows.map(
					(row) => finished.idsAtStart.get(row) ?? row.getAttribute(NAV_ATTR) ?? ""
				);
				// A drag that ends back where it started changes nothing, so it must
				// not save an order — and must not eat the click either, or the row
				// would feel dead after a cancelled drag.
				if (ids.join("\n") === finished.before) {
					return;
				}
				// The pointerup that ends a drag is followed by a click on the row,
				// which would switch sections. Swallow exactly that one.
				justDragged = true;
				window.setTimeout(() => {
					justDragged = false;
				}, 0);
				// Save only when every row is identified. Storing a positional guess
				// would scramble the rail later, on the next open or as soon as
				// another plugin registers a section. When a row cannot be named, the
				// drop still stands for this session — the rows already carry the new
				// `style.order` — and the next successful paint makes it permanent.
				// What must never happen is falling back to the shell order: that
				// undoes the drop the user just made, which is the bug this replaced.
				if (ids.every((id) => id !== "" && !id.startsWith("#"))) setNavOrder(ids);
			};

			const onClickCapture = (event) => {
				if (!justDragged) return;
				justDragged = false;
				event.stopPropagation();
				event.preventDefault();
			};

			document.addEventListener("pointerdown", onPointerDown, true);
			document.addEventListener("pointerup", onPointerUp, true);
			document.addEventListener("pointercancel", onPointerUp, true);
			document.addEventListener("click", onClickCapture, true);
			return () => {
				document.removeEventListener("pointerdown", onPointerDown, true);
				document.removeEventListener("pointerup", onPointerUp, true);
				document.removeEventListener("pointercancel", onPointerUp, true);
				document.removeEventListener("click", onClickCapture, true);
				detachMove();
			};
		}

		// --- Settings row --------------------------------------------------------
		const NS = "settings.moonstyle";

		const TEXT = {
			zh: {
				nav: "月光",
				sidebarGroup: "侧边栏",
				workspacePreview: "工作区标题预览",
				workspaceExample: "示例工作区",
				sessionExample: "示例会话",
				workspaceTitleSize: "工作区标题字号",
				workspaceTitleSizeDesc: "只调整会话分组的工作区名称，不影响下方的会话名称。",
				workspaceTitleColor: "工作区标题颜色",
				workspaceTitleColorDesc: "自选颜色在浅色和深色模式下相同；主题色会随模式切换。",
				workspaceColorPicker: "选择工作区标题颜色",
				workspaceColorAuto: "跟随主题",
				workspaceColorReset: "恢复主题色",
				navDesc: "工作区标题的颜色和字号在下方「侧边栏」分组里。左侧栏目可拖动排序，顺序只影响这一台机器。",
				sidebarDesc: "修改即时生效，保存在当前浏览器。",
				navReset: "恢复默认顺序",
				navResetDesc: "把左侧的设置栏目按回原生顺序，插件自己的顺序不受影响。",
				navResetAction: "恢复",
				layout: "消息形态",
				layoutDesc: "你自己的消息显示为气泡，还是铺成正文。",
				layoutBubble: "气泡",
				layoutFlat: "会话",
				palette: "配色",
				paletteDesc: "这套月光配色，或回到 DeepSeek Harness 原生。",
				paletteMoon: "月光",
				paletteStock: "原生",
				chrome: "侧栏装饰",
				chromeDesc: "精简时左上一片空白，左下角的头像和名称换成一个齿轮。",
				chromeFull: "显示",
				chromeMinimal: "精简",
				weightBody: "正文字重",
				weightBodyDesc: "会话里正文的笔画厚度，向右加粗。只加墨，不改字号、不重排。",
				weightSidebar: "侧栏字重",
				weightSidebarDesc: "侧栏和面板里的文字厚度，与正文分开调。",
				titleChars: "会话标题显示长度",
				titleCharsDesc: "侧栏里会话名显示到第几个字，超出部分用省略号。",
				rowTime: "侧栏时间",
				rowTimeDesc: "空闲时那串相对时间（刚刚 / 5分钟）。进行中、待回答这类状态始终显示。",
				rowTimeHide: "隐藏",
				rowTimeShow: "显示",
			},
			en: {
				nav: "Moonlight",
				sidebarGroup: "Sidebar",
				workspacePreview: "Workspace title preview",
				workspaceExample: "Example workspace",
				sessionExample: "Example session",
				workspaceTitleSize: "Workspace title size",
				workspaceTitleSizeDesc: "Changes workspace names only, not the session names underneath.",
				workspaceTitleColor: "Workspace title color",
				workspaceTitleColorDesc: "Custom colors are shared across light and dark mode. The theme color adapts to each mode.",
				workspaceColorPicker: "Choose workspace title color",
				workspaceColorAuto: "Follows theme",
				workspaceColorReset: "Use theme color",
				navDesc: "Find workspace title color and size in the Sidebar group below. Drag settings entries to reorder them on this machine.",
				sidebarDesc: "Changes apply immediately and are saved in this browser.",
				navReset: "Default order",
				navResetDesc: "Put the sections back in the order the app chose. The plugin's own order is untouched.",
				navResetAction: "Reset",
				layout: "Message shape",
				layoutDesc: "Show your own messages as a bubble, or as body text.",
				layoutBubble: "Bubble",
				layoutFlat: "Conversation",
				palette: "Palette",
				paletteDesc: "This moonlight palette, or stock DeepSeek Harness.",
				paletteMoon: "Moonlight",
				paletteStock: "Stock",
				chrome: "Sidebar chrome",
				chromeDesc: "Minimal blanks the top-left corner and turns the avatar + name into a single gear.",
				chromeFull: "Full",
				chromeMinimal: "Minimal",
				weightBody: "Body ink",
				weightBodyDesc: "Stroke thickness for conversation text; heavier to the right. Ink only, no reflow.",
				weightSidebar: "Sidebar ink",
				weightSidebarDesc: "Stroke thickness for the sidebar and panel labels; tuned separately.",
				titleChars: "Session title length",
				titleCharsDesc: "How many characters of a session name the sidebar shows before the ellipsis.",
				rowTime: "Sidebar time",
				rowTimeDesc: "The relative timestamp on idle rows. State labels such as running or waiting always show.",
				rowTimeHide: "Hide",
				rowTimeShow: "Show",
			},
		};

		function Segmented({ label, value, options, onChange }) {
			return h("div", { className: "dml-segmented", role: "group", "aria-label": label },
				options.map((option) => h("button", {
					key: option.value,
					type: "button",
					className: "dml-fallback",
					"aria-pressed": option.value === value,
					onClick: () => onChange(option.value),
				}, option.label)));
		}

		/** One labelled row: title + description on the left, control on the right. */
		function Row({ title, description, descriptionId, children }) {
			return h("div", { className: "dml-row" }, [
				h("div", { className: "dml-text", key: "text" }, [
					h("div", { className: "dml-title", key: "title" }, title),
					h("div", { className: "dml-desc", key: "desc", id: descriptionId }, description),
				]),
				h("div", { className: "dml-control", key: "control" }, children),
			]);
		}

		/**
		 * Native range input. The one control with no discrete steps: everything
		 * else is a segmented pair, but weight is a number and a pair cannot say
		 * "a little heavier". `accent-color` keeps it in the shell's blue without
		 * a bespoke track.
		 */
		function Slider({ id, label, value, min, max, unit = "", onChange }) {
			const low = min ?? 0;
			const high = max ?? 100;
			return h("div", { className: "dml-slider" }, [
				h("input", {
					key: "range",
					id,
					className: "dml-range",
					type: "range",
					min: low,
					max: high,
					step: 1,
					value,
					"aria-label": label,
					"aria-valuetext": unit ? `${value} ${unit}` : undefined,
					onChange: (event) => onChange(clampNumber(event.target.value, low, high, value)),
				}),
				h("span", { key: "readout", className: "dml-readout" }, unit ? `${value} ${unit}` : String(value)),
			]);
		}

		/** Theme and general presentation preferences. */
		function ThemeSection(props) {
			const t = props.t;
			const [state, setState] = React.useState(getPrefs);

			React.useEffect(() => subscribe(setState), []);

			return h("div", { className: "dml-wrap" }, [
				h("div", { className: "dml-note", key: "note" }, t("navDesc")),
				h(Row, {
					key: "layout",
					title: t("layout"),
					description: t("layoutDesc"),
					children: h(Segmented, {
						label: t("layout"),
						value: state.layout,
						options: [
							{ value: "bubble", label: t("layoutBubble") },
							{ value: "flat", label: t("layoutFlat") },
						],
						onChange: (next) => update({ layout: next }),
					}),
				}),
				h(Row, {
					key: "palette",
					title: t("palette"),
					description: t("paletteDesc"),
					children: h(Segmented, {
						label: t("palette"),
						value: state.palette,
						options: [
							{ value: "moonlight", label: t("paletteMoon") },
							{ value: "stock", label: t("paletteStock") },
						],
						onChange: (next) => update({ palette: next }),
					}),
				}),
				h(Row, {
					key: "weightBody",
					title: t("weightBody"),
					description: t("weightBodyDesc"),
					children: h(Slider, {
						id: "dsh-moonstyle-weight-body",
						label: t("weightBody"),
						value: state.weightBody,
						onChange: (next) => update({ weightBody: next }),
					}),
				}),
				h(Row, {
					key: "navReset",
					title: t("navReset"),
					description: t("navResetDesc"),
					children: h(
						"button",
						{
							type: "button",
							className: "dml-fallback",
							onClick: resetNavOrder,
						},
						t("navResetAction")
					),
				}),
				h(SidebarGroup, { key: "sidebar", t, state }),
			]);
		}

		function SidebarGroup({ t, state }) {
			const heading = React.useId();
			const colorInput = React.useRef(null);
			const colorDescription = React.useId();

			return h("section", { className: "dml-sidebar-group", "aria-labelledby": heading }, [
				h("h3", { className: "dml-group-title", id: heading, key: "heading" }, t("sidebarGroup")),
				h("div", { className: "dml-note", key: "note" }, t("sidebarDesc")),
				h("div", { className: "dml-preview", key: "preview" },
					h("div", { className: "dml-preview-caption" }, t("workspacePreview")),
					h("div", { className: "dml-preview-workspace" }, t("workspaceExample")),
					h("div", { className: "dml-preview-session" }, t("sessionExample"))),
				h(Row, {
					key: "workspaceTitleSize",
					title: t("workspaceTitleSize"),
					description: t("workspaceTitleSizeDesc"),
					children: h(Slider, {
						id: "dsh-moonstyle-workspace-title-size",
						label: t("workspaceTitleSize"),
						value: state.workspaceTitleSize,
						min: WORKSPACE_TITLE_MIN,
						max: WORKSPACE_TITLE_MAX,
						unit: "px",
						onChange: (next) => update({ workspaceTitleSize: next }),
					}),
				}),
				h(Row, {
					key: "workspaceTitleColor",
					title: t("workspaceTitleColor"),
					description: t("workspaceTitleColorDesc"),
					descriptionId: colorDescription,
					children: [
						h("span", { key: "picker", className: "dml-color" },
							h("span", { className: "dml-color-swatch", "aria-hidden": "true",
								style: { backgroundColor: state.workspaceTitleColor || WORKSPACE_TITLE_THEME } }),
							h("input", {
								ref: colorInput,
								type: "color",
								value: state.workspaceTitleColor || "#546fca",
								"aria-label": t("workspaceColorPicker"),
								"aria-describedby": colorDescription,
								onChange: (event) => update({ workspaceTitleColor: event.target.value }),
							})),
						state.workspaceTitleColor
							? h("button", { key: "reset", type: "button", className: "dml-fallback",
								onClick: () => {
									colorInput.current?.focus();
									update({ workspaceTitleColor: "" });
								} }, t("workspaceColorReset"))
							: h("span", { key: "auto", className: "dml-color-status" }, t("workspaceColorAuto")),
					],
				}),
				h(Row, {
					key: "chrome",
					title: t("chrome"),
					description: t("chromeDesc"),
					children: h(Segmented, {
						label: t("chrome"),
						value: state.chrome,
						options: [
							{ value: "full", label: t("chromeFull") },
							{ value: "minimal", label: t("chromeMinimal") },
						],
						onChange: (next) => update({ chrome: next }),
					}),
				}),
				h(Row, {
					key: "weightSidebar",
					title: t("weightSidebar"),
					description: t("weightSidebarDesc"),
					children: h(Slider, {
						id: "dsh-moonstyle-weight-sidebar",
						label: t("weightSidebar"),
						value: state.weightSidebar,
						onChange: (next) => update({ weightSidebar: next }),
					}),
				}),
				h(Row, {
					key: "titleChars",
					title: t("titleChars"),
					description: t("titleCharsDesc"),
					children: h(Slider, {
						id: "dsh-moonstyle-title-chars",
						label: t("titleChars"),
						value: state.titleChars,
						min: TITLE_CHARS_MIN,
						max: TITLE_CHARS_MAX,
						onChange: (next) => update({ titleChars: next }),
					}),
				}),
				h(Row, {
					key: "rowTime",
					title: t("rowTime"),
					description: t("rowTimeDesc"),
					children: h(Segmented, {
						label: t("rowTime"),
						value: state.rowTime,
						options: [
							{ value: "hide", label: t("rowTimeHide") },
							{ value: "show", label: t("rowTimeShow") },
						],
						onChange: (next) => update({ rowTime: next }),
					}),
				}),
			]);
		}

		/**
		 * The rail glyph. Drawn rather than borrowed from `ui-primitives`: a list
		 * slot may only render what it is given, and a crescent reads as this
		 * plugin at 16px where a gear would not.
		 */
		function NavIcon({ size }) {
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
			// The sheet is created once and rewritten in place: no observer, no timer.
			ctx.effect(() => {
				const element = document.createElement("style");
				element.id = STYLE_ID;
				document.head.appendChild(element);
				styleElement = element;
				const unsubscribe = subscribe(paint);
				paint();
				return () => {
					unsubscribe();
					styleElement = null;
					element.remove();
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

			ctx.effect(() => {
				document.addEventListener("click", onSectionLabelClick, true);
				return () => document.removeEventListener("click", onSectionLabelClick, true);
			}, "dsh-moonstyle: workspace archive toggle");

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
				const stopDrag = installNavDrag();
				const stopWatch = watchNav();
				const unsubscribe = subscribeNav(paintNav);
				paintNav();
				return () => {
					unsubscribe();
					stopWatch();
					stopDrag();
					navIdsFn = null;
				};
			}, "dsh-moonstyle: draggable settings rail");
		}

		exports.inject = inject;
		exports.apply = apply;
		return exports;
	},
});
