# DebrainrottedYT

A browser extension that makes YouTube calmer. It swaps clickbait thumbnails for random frames from the video, cleans up shouty titles, and hides the promos, surveys and sidebar clutter. Every feature can be switched on or off from a small popup.


![The popup](docs/screenshots/popup.png)



## Disclaimer

This project is vibecoded.


## Features

- **Random freeze-frame thumbnails.** Thumbnails are replaced with a random frame from the video itself, so there are no staged faces or red arrows. This also works in the notifications menu.
- **Cleaner titles.** Every title is lowercased and stripped of emoji.
- **Hides the clutter**, each with its own toggle:
  - Premium promo banners and sponsored tiles
  - "Latest YouTube posts" on the home page
  - The "Explore" and "More from YouTube" sidebar sections (your library, history and playlists stay)
  - Playables
  - "How was this recommendation?" surveys
  - Join / membership buttons
- **Popup with switches** for all of the above, plus an Auto / Light / Dark theme for the popup itself.

## Install

The extension isn't on any extension store yet, so you load it manually.

First get the code, either by downloading the ZIP from GitHub or by cloning:

```bash
git clone https://github.com/ClementDuchateau/DebrainrottedYT.git
```

**Chrome, Edge, Brave and other Chromium browsers**

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the `src` folder.

**Firefox**

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `src/manifest.json`.

In Firefox, temporary add-ons are removed when the browser restarts, so you'll need to load it again each session.

## Usage

Pin the extension from your browser's extensions menu, then click its icon to open the popup and flip the switches.

- The hiding options take effect immediately.
- Thumbnail and title changes are applied to the page as it loads, so refresh the page after switching those off to see the originals again.

## How it works

- `src/hide.css` hides page elements with CSS. Each rule is gated behind a flag on the `<html>` element, so the popup toggles are instant.
- `src/extension.js` is a content script that runs on YouTube. It swaps thumbnails and cleans titles, and watches the page for new elements because YouTube is a single-page app that loads content as you scroll.
- Thumbnail frames come from the images YouTube already generates for every video (`mq1.jpg` to `mq3.jpg` on `i.ytimg.com`). If a frame doesn't exist, the original thumbnail is restored.
- Settings are saved with the browser's `storage` API.

## Privacy

The extension collects nothing and has no server. It only runs on `youtube.com`, keeps your settings locally in your browser, and the only requests it triggers are the thumbnail images loaded from YouTube's own image server.

## Limitations

- **YouTube changes its page structure often.** When it does, a hiding rule or title selector can stop matching and something reappears. This is the most likely thing to break. See [Contributing](#contributing).
- Thumbnails are limited to three frames per video (roughly 25%, 50% and 75% in), at 320x180 resolution.
- **Video ads inside the player aren't handled.** This extension only hides promos and sponsored tiles on the page. For in-video ads you'd need YouTube Premium or a dedicated content blocker.
- It only runs on `www.youtube.com`, not on YouTube Music or the mobile site.

## Project structure

```
DebrainrottedYT/
├── src/                 the extension itself (load this folder)
│   ├── manifest.json
│   ├── extension.js     content script: thumbnails, titles, settings
│   ├── hide.css         hiding rules, one flag per feature
│   └── popup/           the settings popup
│       ├── popup.html
│       ├── popup.css
│       └── popup.js
├── docs/                screenshots for this README
├── LICENSE
└── README.md
```

## Contributing

Issues and pull requests are welcome.

**If something reappears after a YouTube update**, open an issue and include the HTML of the element. The quickest way to get it: right-click the element, choose **Inspect**, and in the DevTools console run something like:

```js
copy(document.querySelector('SELECTOR-FOR-THE-ELEMENT').outerHTML)
```

then paste the result into the issue.

**To work on the code**, edit the files in `src/` and click the reload button for the extension on the extensions page, then refresh YouTube. Script errors show up in the DevTools console of the YouTube tab.

To add a new hide toggle:

1. Add a rule to `src/hide.css` in the form `html[data-cy-yourfeature] :is(...) { display: none !important; }`.
2. Add `yourfeature: true` to `DEFAULTS` in both `src/extension.js` and `src/popup/popup.js`.
3. Add a checkbox with `data-key="yourfeature"` to `src/popup/popup.html`.

## License

Free and open source. See [LICENSE](LICENSE) for the terms.

This project is not affiliated with or endorsed by YouTube or Google.
The extension icon is adapted from [Tabler Icons](https://tabler.io/icons) by Paweł Kuna, used under the MIT license (see [src/icons/LICENSE-tabler.txt](src/icons/LICENSE-tabler.txt)).