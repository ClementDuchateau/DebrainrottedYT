const api = globalThis.browser ?? globalThis.chrome;

/* ---------- settings ---------- */

const DEFAULTS = {
  thumbnails: true,   // JS features
  titles: true,
  promos: true,       // CSS features (handled by hide.css)
  posts: true,
  sidebar: true,
  playables: true,
  survey: true,
  memberships: true,
};

let settings = { ...DEFAULTS };
let ready = false;       // don't act until saved settings are loaded
let scheduled = false;

function applyFlags() {
  for (const [key, on] of Object.entries(settings)) {
    document.documentElement.toggleAttribute(`data-cy-${key}`, !!on);
  }
}

/* ---------- titles ---------- */

const EMOJI = /[\p{Extended_Pictographic}\u200D\uFE0F]/gu;

function cleanTitle(text) {
  return text.replace(EMOJI, "").replace(/\s+/g, " ").trim().toLowerCase();
}

const TITLE_SELECTORS = [
  "#video-title",
  ".yt-lockup-metadata-view-model__title",
  "h1.ytd-watch-metadata yt-formatted-string",
];

function fixTitles() {
  document.querySelectorAll(TITLE_SELECTORS.join(",")).forEach((el) => {
    const original = el.textContent;
    const cleaned = cleanTitle(original);
    if (original !== cleaned) el.textContent = cleaned;
  });

  document
    .querySelectorAll('a[href*="/watch?v="], a[href*="/shorts/"]')
    .forEach((a) => {
      const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const cleaned = node.nodeValue.replace(EMOJI, "").toLowerCase();
        if (cleaned !== node.nodeValue) node.nodeValue = cleaned;
      }
    });
}

/* ---------- thumbnails ---------- */

const frameCache = new Map();

function frameUrl(id) {
  if (!frameCache.has(id)) {
    const n = 1 + Math.floor(Math.random() * 3);
    frameCache.set(id, `https://i.ytimg.com/vi/${id}/mq${n}.jpg`);
  }
  return frameCache.get(id);
}

function fixThumbnails() {
  document.querySelectorAll('a[href*="/watch?v="] img').forEach((img) => {
    const current = img.dataset.fzOriginal || img.src;
    if (!/i\.ytimg\.com\/vi(_webp)?\//.test(current)) return;   // skip avatars and icons

    const id = new URL(img.closest("a").href, location.origin).searchParams.get("v");
    if (!id) return;

    const url = frameUrl(id);
    if (img.src === url || img.dataset.fzFailed) return;

    img.dataset.fzOriginal ??= img.src;
    img.removeAttribute("srcset");
    img.addEventListener("error", () => {
      img.dataset.fzFailed = "1";
      img.src = img.dataset.fzOriginal;
    }, { once: true });
    img.src = url;
  });
}

/* ---------- run loop ---------- */

function run() {
  scheduled = false;
  if (!ready) return;
  if (settings.thumbnails) fixThumbnails();
  if (settings.titles) fixTitles();
}

new MutationObserver(() => {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(run);
  }
}).observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["src"],
});

/* ---------- load settings, react to popup changes ---------- */

api.storage.local.get(DEFAULTS).then((saved) => {
  settings = saved;
  ready = true;
  applyFlags();
  run();
});

api.storage.onChanged.addListener((changes) => {
  for (const [key, change] of Object.entries(changes)) {
    if (!(key in DEFAULTS)) continue;      // ignore non-feature keys like "theme"
    settings[key] = change.newValue;
  }
  applyFlags();
  run();
});