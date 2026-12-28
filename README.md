# FirstPick

**Find a GitHub issue you can realistically start with.**

FirstPick helps students and first-time open-source contributors search public GitHub issues, narrow them by label and assignment, and save a shortlist to review before contacting maintainers.

[Open FirstPick on GitHub Pages](https://mandy172.github.io/FirstPick/)

![FirstPick desktop view. Searching for specificity with the bug label returns issue 926 beneath the purple pixel-art mountains.](docs/phase-2/desktop.png)

[Mobile view](docs/phase-2/mobile.png) · [Issue preview](docs/phase-2/issue-preview.png) · [Test results](docs/phase-2/README.md)

## Why I built it

While looking for my first Social Winter of Code contribution, I was opening One File Tools issues one by one to check their labels, assignees and comments. The only Easy issue in my initial sample already had an assignee. Later, I reported a bug in the CSS Specificity Calculator and asked to work on it in the issue discussion. The Assignees field was still empty. I built FirstPick to make that first pass faster and help beginners see what they still need to check. [My One File Tools issue](https://github.com/praveenscience/One-File-Tools/issues/926)

## Features

| Find issues | Shortlist and prepare |
| --- | --- |
| Look up a public repository by GitHub URL or `owner/repo`. | Bookmark issues and reopen them under **Saved**. |
| Search loaded titles and descriptions with a keyword or an exact number such as `#926`. | See the recorded assignees, comments, label-based difficulty and last updated date when available. |
| Combine difficulty, assignment, SWoC27 and Good first issue filters with multiple repository labels. | Read the contribution checklist and edit a copyable assignment request. |
| Sort results, load more pages and revisit recent repositories. | Explore the dated offline sample in light or dark mode. |

## Run locally

Download or clone the project and open a terminal in the folder containing `index.html`. Start a local server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The app needs no package installation, GitHub sign-in or API key. Python is only used for the local preview.

**Try it in 30 seconds.** The sample opens automatically. Search for `specificity` or `#926` and choose `bug` under **Labels**. Open the result to see the recorded assignment and the checks FirstPick suggests before starting work.

## Technology and architecture

FirstPick uses **HTML**, **CSS** and **vanilla JavaScript**. The public **GitHub REST API** supplies live data, **localStorage** remembers preferences and bookmarks, and **Canvas** draws the mountain landscape.

```text
index.html    Page, controls and dialog
assets/       JavaScript, stylesheet and artwork
docs/         Screenshots, testing and deployment notes
scripts/      Source archive packaging
```

1. **Fetch.** The browser starts with the dated data in `sample.js`. When you look up a repository, `app.js` calls GitHub with `fetch()`, waits for the result with `await` and removes any pull requests from the response.
2. **Filter.** Each issue is a JavaScript object with fields such as title, labels and assignees. A list of issues is an array. The app filters that array every time you type or change a control and draws the matching cards. GitHub only receives a request when you ask for live data, refresh or load another page.
3. **Remember.** `bookmarks.js` saves each issue under its own browser storage key, made from the repository and issue number. A storage event tells other tabs to update. The two tabs can add different issues without writing over the same key.

## Testing

The Phase 2 browser suite passed **29 checks**. It confirmed that two tabs could save different bookmarks, both `specificity` and `#926` matched the original sample issue with the `bug` label, and local filtering made zero GitHub requests. A live One File Tools lookup displayed 11 issues and excluded three pull requests from the 14 entries returned during that run. The suite also checked 320–1440 pixel layouts, keyboard focus, API failure handling and loading subsequent pages. [Results, test runner and before-and-after evidence](docs/phase-2/README.md)

## Limitations and next steps

- Live lookup supports public repositories. GitHub can limit unauthenticated requests.
- Search, sort and label filters cover the pages you have loaded. The sample and saved issues use available description excerpts.
- Difficulty comes from repository labels named exactly Easy, Medium or Hard, or their SWoC names. Other styles, such as `difficulty: easy`, are not recognised yet. A missing assignee leaves availability unknown. Check the GitHub discussion and contribution guidelines before starting.
- Saved issues are snapshots stored in this browser. Their status can change on GitHub.

Future work could add an opt-in check for recent comments on one issue and a portable export for saved shortlists. Any comment-based hint would need to show its source and flag the uncertainty.

## How Codex helped

I used Codex to audit the original HTML, CSS and JavaScript, reproduce a bookmark overwrite across two tabs and test with live One File Tools issues. We used the audit to decide what to build next. Codex helped implement local issue search, repair bookmark persistence, improve keyboard and mobile access, and verify the GitHub Pages folder layout.

## Author

**Manas** · First-year B.Tech CSE (AI) student · SWoC Season 7 contributor. [GitHub profile](https://github.com/Mandy172)

[GitHub Pages setup](docs/DEPLOYMENT.md)
