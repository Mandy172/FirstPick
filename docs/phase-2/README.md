# FirstPick Phase 2 verification

December 23, 2026 · Brave/Chromium 159 on macOS · Loopback HTTP server

[Desktop search](desktop.png) · [Mobile search](mobile.png) · [Issue preview](issue-preview.png) · [Baseline audit](../audit/README.md) · [Browser test log](test-results.txt)

## Before and after

| Check | Original version | Phase 2 result |
| --- | --- | --- |
| Two tabs saving bookmarks | Saving #926 in one tab and #925 in another left only #925 after reload. | Both #926 and #925 survived reload alongside a bookmark in the original storage format. Both tabs showed the same three issues. |
| Damaged local storage | A saved record with missing fields threw an exception when opening Saved. | A damaged record and a malformed JSON entry were skipped. The valid original record remained usable. Removing it stayed effective after reload. |
| Focus after removal | Removing the last bookmark sent focus to the document body. | Focus moved to the next bookmark button, then to **Explore issues** when Saved became empty. |
| Dialog and contrast | The preview had no accessible name. Axe flagged the Easy badge and author link. | The preview takes its accessible name from the issue title. The light Easy badge text measures 5.12:1, up from 4.24:1. The author link is underlined. Axe reported zero violations on the checked light, dark, narrow-screen, preview and mobile draft states. |
| Small screens | Help disappeared at 375 and 320 pixels. | Help opened and closed at both widths. No horizontal overflow at any of the seven tested widths from 320 to 1440 pixels. |
| Rate limiting and loading | A quota-exhausted 403 got a generic restriction warning. Retry timing was omitted. Load live could start another request while a request was pending. | Simulated 403 and 429 responses displayed about 5, 1 and 2 minutes using the quota reset, seconds and HTTP-date headers respectively. A retry during the indicated wait made zero extra requests. A stalled request showed visible progress, timed out and re-enabled the controls. |
| Keyword and issue number | The baseline had no issue search. | `specificity`, `#926`, `926` and `legacy single-colon` each returned only #926 with the `bug` label selected in the sample. A controlled live issue also matched a keyword beyond the preview's 450-character limit. |
| Multiple labels and network use | SWoC27 and Good first issue were the fixed label filters. | The label panel listed labels from loaded issues. Selecting both `bug` and `SWoC27` produced zero results for #926. Removing `SWoC27` restored the match. Local filtering sent zero GitHub requests. A repository refresh and a switch between controlled repositories kept the active keyword and starter filter. |
| Recent repositories | The app did not remember repository searches. | The three successful live lookups appeared in order after reload. Selecting a recent repository filled the input and made zero requests. |
| Contributor preview | It showed a summary and assignees with a GitHub link. | Assignment, label-derived difficulty, comment count, update date and freshness appear together. A controlled live issue showed its reported update date. The dated sample correctly showed that no update date was recorded. The checklist links to the discussion and contribution rules. The edited draft copied exactly, and clipboard denial selected the draft for manual copying. |

The browser suite passed all 29 checks. The baseline tests were rerun for sample restoration, offline opening, all four sort modes, difficulty, assignment and starter filters, the restrictive-filter recovery action, dialog keyboard behaviour, theme persistence, pagination and API failures. A fresh offline browser opening the local HTML showed all ten sample issues and five after **Unassigned only**. Mobile checks used Chromium viewport emulation. The axe run covers selected WCAG A and AA rules and browser states. Safari, physical touch devices and screen-reader speech were outside this run.

## Live API observations

| Repository | Result during this run |
| --- | --- |
| praveenscience/One-File-Tools | GitHub sent 14 open entries. FirstPick displayed 11 issues after excluding three pull requests. It found five assigned and six unassigned issues. |
| octocat/Hello-World | Page one displayed 95 issues from 100 entries. Loading page two produced a combined set of 136 unique issue numbers. |
| octocat/linguist | GitHub sent 24 open entries, all pull requests. FirstPick correctly showed zero issues. |
| Missing repository and malformed inputs | A live missing repository produced a 404 with spelling and visibility guidance. Five malformed inputs were rejected before any network request. |

Failure fixtures simulated 403, 429, 410, 500, a lost connection and a timeout. They preserved the existing list. The timing fixtures expose their retry headers to the browser, as the GitHub API does on the public issues response. [GitHub rate limit reference](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)

## Implementation decisions

- **Bookmarks get their own storage entries.** A tab saving #926 changes only #926's entry. The original bookmark list still loads, and a removal marker keeps a deleted legacy entry from reappearing. Open tabs receive a browser storage event and refresh their Saved count and controls.
- **FirstPick searches data it already has.** The browser uses the full description for loaded live issues and the excerpt available for sample and saved issues. Labels come from loaded issues. General filters stay active when a repository changes, while repository labels are remembered separately for each repository during the session.
- **FirstPick records what the issue data says.** Difficulty follows labels. No assignee leaves availability unknown, and the checklist sends contributors to the discussion for recent requests. Older saved records and the sample can lack an update date. Bookmark snapshots retain the details from the time of saving.
- **Loading keeps the current results usable.** The app announces the pending request and blocks duplicate fetches. A quota warning uses the timing supplied by GitHub when the browser can read it. FirstPick waits for you to initiate a retry.

## Reproduce the browser run

FirstPick itself has zero package dependencies. For the optional automated checks, make `playwright-core` and `axe-core` available to Node through `NODE_PATH`. The run used axe-core 4.14.1 and a local Chromium-based browser. Serve the project locally, then run the following from the project root.

```sh
FIRSTPICK_BROWSER="/path/to/Chromium" node docs/phase-2/verify.cjs
```

The default URL is `http://127.0.0.1:8000/`. Set `FIRSTPICK_URL` for a different port. The browser starts with a fresh profile. Live checks use read-only, unauthenticated GitHub requests. The script writes its screenshots alongside the test file. For the SWoC submission, capture your Codex session while rerunning the two-tab test or reviewing the result of the #926 search.
