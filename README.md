# 📋✨ X.com — Add to List Button

![X.com Add to List Banner](banner.png)

> A Tampermonkey userscript that adds a floating "Add to List" button to every X.com profile page — so you can instantly add or remove anyone from your lists without leaving their profile.

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![Version](https://img.shields.io/badge/Version-1.0.0-7856FF.svg)]() [![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Compatible-brightgreen.svg)](https://www.tampermonkey.net/) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md) [![Platform](https://img.shields.io/badge/Platform-X.com%20%2F%20Twitter-black.svg)](https://x.com)

X power users curate lists obsessively — but X's own UI buries the "Add to List" action behind menus. This script puts it front and center as a persistent floating button, available on every profile page while you scroll.

---

## ✨ Features

- 🎯 **Floating Action Button** — Fixed to the bottom-right corner of every profile page; scrolls with you so it's always one click away
- 📂 **Your Lists, Instantly** — Opens a modal listing all lists you own, sorted alphabetically, with live membership status
- ✅ **One-Click Toggle** — Add or remove a profile from any list in a single click; the checkbox updates immediately
- 🔍 **Live Search Filter** — Type to filter your lists in real-time — essential if you manage dozens of them
- 🔢 **Member Count Display** — Each list shows its current member count and privacy status at a glance
- 🔔 **Toast Notifications** — Subtle confirmation toasts confirm every add/remove action without interrupting your flow
- 🌐 **SPA-Aware** — Fully compatible with X.com's React single-page app; reinjects correctly on every navigation
- ⚡ **Zero Config** — Install and go. No API keys, no setup, no external services

---

## 📋 Prerequisites

- **Tampermonkey** v4.0+ — [Install for Chrome](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) · [Install for Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/) · [Install for Safari](https://apps.apple.com/app/tampermonkey/id1482490089)
- **An X.com account** — You must be logged in for the script to access your lists via the internal API
- **Your own X Lists** — The script operates on lists you own; create at least one at [x.com/lists](https://x.com/lists)

---

## 🚀 Installation

### Option 1: Install via Greasy Fork (Recommended)

Click the install button on the Greasy Fork listing and Tampermonkey handles the rest.

> 🔗 **[Install from Greasy Fork](https://greasyfork.org/scripts/<SCRIPT_ID>)** ← coming soon

### Option 2: Manual Install

1. Open Tampermonkey in your browser and click **Create a new script**
2. Delete all placeholder content in the editor
3. Copy the entire contents of [`x-add-to-list.user.js`](x-add-to-list.user.js) and paste it in
4. Press **Ctrl+S** (or **Cmd+S**) to save
5. Navigate to any X.com profile — the purple **Add to List** button appears in the bottom-right corner

---

## 💡 Usage

### Adding a Profile to a List

1. Navigate to any X.com profile (e.g., `x.com/elonmusk`)
2. Click the purple **Add to List** button in the bottom-right corner
3. The modal opens, showing all your lists with their current membership status
4. Click any row to toggle membership — a ✅ appears when the profile is a member
5. A toast notification confirms the action

![Demo Screenshot](demo.gif)

### Searching Your Lists

If you own many lists, use the search bar at the top of the modal to filter by name in real time.

### Removing from a List

Click any checked (✅) list row to remove the profile. The count updates immediately and a confirmation toast appears.

---

## ⚙️ Configuration

The script works out of the box with no configuration required. For advanced users, the following constants can be edited directly in the script source:

| **Constant** | **Description** | **Default** |
| ------------ | --------------- | ----------- |
| `BUTTON_ID` | HTML id of the floating button element | `x-atl-btn` |
| `MODAL_ID` | HTML id of the list picker modal | `x-atl-modal` |
| `QUERY_IDS` | Internal X.com GraphQL query IDs — update if X rotates these | See source |
| `BEARER_TOKEN` | X.com's public bearer token used for API auth | See source |

> **Note:** `QUERY_IDS` and `BEARER_TOKEN` are X.com's own public constants used by their web app. They occasionally rotate; if the script stops working, these are the first things to check.

---

## 🔒 Privacy & Security

- **No data leaves your browser** — All API calls go directly to `x.com` using your existing session cookies, exactly as X's own web app does
- **No external servers** — There is no backend, no tracking, no analytics
- **No stored credentials** — The script reads your session's `ct0` CSRF cookie and `twid` user ID cookie, both already present in your browser when you're logged in to X
- **Open source** — Every line is auditable right here in this repository

---

## 🐛 Known Limitations

- **Only works on lists you own** — X's API only returns lists you've created, not ones you're subscribed to
- **QueryId rotation** — X.com occasionally rotates their internal GraphQL query IDs. If the modal fails to load your lists, check the [Issues](https://github.com/clawhq/x-add-to-list/issues) tab for an updated version
- **Rate limits** — X's internal API applies rate limits. If you're rapidly adding/removing across many lists, you may hit a temporary limit

---

## 🤝 Contributing

Contributions are welcome! Whether you're fixing bugs, updating rotated API IDs, adding features, or improving documentation — your help makes this script better for everyone 🙌🏾

**Quick Start for Contributors:**

```bash
# Fork and clone the repository
git clone https://github.com/clawhq/x-add-to-list.git
cd x-add-to-list

# Make your changes to x-add-to-list.user.js

# Test by installing the modified script in Tampermonkey
# (use "Install from file" or paste into the editor)

# Commit and push
git commit -m "Fix: description of your change"
git push origin feature/your-feature-name

# Open a Pull Request on GitHub
```

If you discover a rotated `QUERY_ID`, please open a PR updating the constants — this is the most common maintenance task and community reports are the fastest way to keep the script working.

---

## 📚 Additional Resources

- **[Tampermonkey Documentation](https://www.tampermonkey.net/documentation.php)** — Full reference for userscript APIs used in this project
- **[X.com GraphQL API (Unofficial)](https://github.com/fa0311/twitter-openapi)** — Community-maintained documentation of X's internal API
- **[Greasy Fork](https://greasyfork.org)** — The best place to discover and share userscripts

---

## 🐛 Issues & Support

Encountered a problem or have a suggestion?

- **Bug Reports** — [Open an issue](https://github.com/clawhq/x-add-to-list/issues/new?template=bug_report.md) and include your browser, Tampermonkey version, and the error from the browser console
- **Feature Requests** — [Request a feature](https://github.com/clawhq/x-add-to-list/issues/new?template=feature_request.md)

---

<div align="center">
  <sub>Built with ❤️ for the X.com power user community ✌🏾</sub>
</div>
