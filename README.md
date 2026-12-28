# FirstPick

Find a first open-source issue, check its assignment and save a shortlist in your browser.

[Open FirstPick](https://mandy172.github.io/FirstPick/) · [Run locally](#run-locally) · [Browser checks](docs/phase-2/README.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/profile/firstpick-dark.png">
  <img src="docs/profile/firstpick-light.png" width="100%" alt="FirstPick showing issue 926 in its desktop and mobile search results.">
</picture>

**Try it.** Search the built-in sample for `#926`, select the `bug` label and open the result. Save it, reload the page and choose **Saved**.

## Why I built it

I [reported a CSS specificity bug](https://github.com/praveenscience/One-File-Tools/issues/926) and asked to take it in the comments. The assignee field was still empty. That gap shaped the tool. You can narrow a list quickly, then open the original discussion before committing to an issue.

## How it works

1. [The browser client](assets/app.js) opens a [dated sample](assets/sample.js). For live searches it requests public issues from GitHub, drops pull requests and normalizes each result.
2. Keyword, label, difficulty and assignment filters run on loaded pages. Typing into the filter makes no further GitHub requests.
3. [Bookmark storage](assets/bookmarks.js) uses one key per repository and issue number. Two tabs can save different issues without replacing one another’s lists. Storage events update other tabs.

## Run locally

From a clone of this repository, use Python 3 to serve the static files.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [the local app](http://127.0.0.1:8000/). No package install or GitHub sign-in is required. Try opening it in two tabs, saving a different result in each and reloading both.

## Evidence and limits

The [recorded browser run](docs/phase-2/test-results.txt) covers cross-tab saves, keyboard navigation, narrow screens and API errors. See the [test runner](docs/phase-2/verify.cjs), [issue dialog](docs/phase-2/issue-preview.png) and [deployment notes](docs/DEPLOYMENT.md).

The sample is a December 23, 2026 snapshot. Saved entries can go stale. Live lookup is subject to GitHub’s unauthenticated rate limits. Difficulty comes from labels, and a missing assignee says nothing about claims in comments. Open the discussion to check.

Built by [Manas Dhakulkar](https://github.com/Mandy172). I used Codex to investigate the bookmark overwrite, implement search and storage changes, improve accessibility and check deployment.
