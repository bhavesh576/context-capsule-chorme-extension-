# 💊 Context Capsule

Context Capsule is a resilient, production-ready Google Chrome Extension designed to seamlessly transfer massive conversational contexts and image metadata between major AI platforms (ChatGPT and Google Gemini). 

Designed to eliminate friction in data labeling, annotation workflows, and complex AI-to-AI prompting, this tool allows users to scrape, save, and inject contexts without ever leaving the keyboard.

## ✨ Features

* **Universal AI Support:** Built-in DOM scrapers specifically tailored for ChatGPT (`chatgpt.com`) and Google Gemini (`gemini.google.com`).
* **Frictionless Hotkeys:** fully customizable global shortcuts to scrape and inject data instantly without clicking the extension icon.
* **Smart Image & Attachment Detection:** Scrapes not just text, but hunts down image URLs and uploaded file thumbnails embedded deep within React components and attachment wrappers.
* **SPA Auto-Healing Script:** Includes a background service worker that actively "pings" the page. If the host website does a silent Single Page Application (SPA) reload, the extension automatically reinstalls itself on the fly.
* **Shadow DOM Piercing:** Bypasses complex web-component security layers (like Google's `<rich-textarea>`) to force native text injection where standard JavaScript fails.

## 🚀 Installation (Developer Mode)

Since this extension is currently in beta, you will need to install it via Chrome's Developer Mode:

1. Clone or download this repository to your local machine.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Toggle on **Developer mode** in the top right corner.
4. Click **Load unpacked** in the top left corner.
5. Select the `context-capsule` main folder.
6. Pin the extension to your toolbar for easy access!

## ⌨️ Usage & Keyboard Shortcuts

By default, the extension relies on custom keyboard shortcuts for maximum speed:

* **Save Context (`Ctrl + Shift + 1`):** Scrapes the current AI chat (text and image links) and prompts you to save it locally.
* **Inject Context (`Ctrl + Shift + 2`):** Instantly pastes your actively selected context into the chat box of your current AI tab.

*Note: If the shortcuts conflict with other software on your PC, you can remap them anytime by visiting `chrome://extensions/shortcuts`.*

## 📂 File Structure

```text
context-capsule/
├── manifest.json         # Extension configuration (Manifest V3)
├── background.js         # Service Worker (Auto-injector & Hotkey listener)
├── popup/
│   ├── popup.html        # UI Dashboard 
│   ├── popup.css         # UI Styling
│   └── popup.js          # UI Logic
└── scripts/
    └── content.js        # The core DOM scraper and Shadow DOM injector


🛠️ Technical Stack & Concepts

This project demonstrates advanced browser manipulation techniques:

Manifest V3: Adheres to Google's strictest extension security protocols.

Service Workers: Background listeners operating independently of the webpage.

DOM Traversal & Regex: Parsing highly nested React/Angular architectures to isolate specific user and AI text bubbles.

Synthetic Events: Firing execCommand and native input events to bypass modern front-end security blockers.
