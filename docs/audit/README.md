# FirstPick baseline audit

Tested on December 23, 2026, using the supplied project in a fresh Brave/Chromium 159 browser profile on macOS. The first release should make it easy for a contributor to answer two questions about a repository. “Can I find the issue I remember?” and “What should I check before asking to work on it?”

## How the app works

| File | What it does |
| --- | --- |
| `index.html` | Defines the form, filter switches, results and shared dialog. Three deferred scripts run in order once the browser has read the HTML. |
| `sample.js` | Provides ten dated One File Tools records. The first screen can render entirely from disk. |
| `app.js` | Validates repository input, fetches issues, filters and sorts the list, builds cards and handles bookmarks, dialogs and theme changes. |
| `style.css` | Defines the light and dark palettes, card layout and the breakpoints where the sidebar becomes a row of controls. |
| `landscape.js` | Paints the mountains, trees, clouds and flag on a small pixel grid. A fixed seed produces the same terrain each time the theme changes. |
| `flag.svg` | Supplies the brand mark and browser-tab icon. |
| `README.md` | Explains the local setup, the sample demonstration and data limitations. |

Follow a search through `app.js`. The form calls `parseRepo` to turn the input into an owner and repository. `search` fetches up to 100 open GitHub entries. It removes pull requests, then `normalize` converts each remaining entry into the same small record used by the sample. **Load more issues** follows GitHub’s indication that another page exists, and combines the pages by issue number. A cancelled or superseded request has a check to prevent its response replacing the active view.

`matches` tests one issue against the active controls. `render` applies that test, sorts the matches and draws the cards. Filters and sorting cover the pages already loaded. A bookmark stores an issue snapshot in browser storage under a key made from the repository and issue number. Saved can therefore already hold issues from several repositories. Only the repository lookup, refresh and pagination need GitHub.

## What actually ran

The browser loaded the app from a loopback HTTP server. Live tests used public, unauthenticated GitHub reads. Controlled responses exercised failure and edge cases without consuming the rate limit. Counts below describe this run.

| Check | Observed result |
| --- | --- |
| Initial render and offline use | Ten cards and a dated sample label. Zero GitHub requests on startup. In a fresh offline browser, opening the local HTML file also rendered ten cards and the unassigned filter returned five. |
| Difficulty | The snapshot had 1 Easy, 2 Medium and 4 Hard issues. All levels returned all 10, including issues without a difficulty label. |
| Combined filters and recovery | Easy showed assigned #914. Adding Unassigned only gave zero. “Include assigned issues” brought #914 back and preserved Easy. Hard + SWoC27 + Unassigned only returned #923 and #921. Adding Good first issue returned zero. Reset restored ten. |
| Good first issue positive match | A controlled test record with mixed-case “Good First Issue” and “Base Camp” matched both the starter switch and Easy. |
| Sorting | On the sample, newest and fewest comments put #926 first, oldest put #909 first, and most discussed put #922 first. |
| Preview and links | Enter on the first issue title opened its preview. The GitHub link pointed to One File Tools #926. Escape closed the dialog and returned focus to its title button. |
| Saved and theme | Bookmarking #926, switching to dark mode and reloading preserved both choices. Saved displayed the correct repository and issue. Removing the last bookmark showed the empty shortlist. The theme toggle repainted the canvas. |
| Live repository URL | One File Tools returned 14 entries on page 1. The app displayed all 11 issues and excluded 3 pull requests. Five issues had assignees. Unassigned only matched the remaining six. #926 was present. |
| Live owner/repo and pagination | For octocat/Hello-World, page 1 returned 100 entries and displayed 95 issues. Load more fetched page 2. The 136 displayed issue numbers matched the union of both responses after excluding pull requests. |
| Repository with zero open issues | octocat/linguist returned 24 open pull requests and zero open issues. FirstPick showed the expected empty state. A separate controlled empty array produced the same state. |
| Invalid input and missing repo | A bare host, a GitLab URL, a GitHub issue URL, a parent-directory segment and an extra path segment all showed local guidance and made zero API calls. A well-formed missing One File Tools owner/repo test path returned a real 404 and the public-repository hint. |
| Failed API calls | Controlled 403, 429, 410, 500 and offline responses kept the sample visible and re-enabled Find issues. A stalled request timed out at the configured 14 seconds. Switching to Saved during a new pending request restored the controls and cleared the warning. |
| Help and sample restore | After live searches, the help dialog restored the dated ten-issue sample. Its narrow-screen access problem is described below. |
| Responsive layout | At 320, 375, 390, 760, 768, 1024 and 1440 CSS pixels, page width fit the viewport. Selecting Easy and resetting worked at every width. At 390 × 844 the first card began about 625 pixels down. |
| Accessibility | Checked keyboard operation, dialog focus, browser accessibility-tree output and axe-core 4.14.1 checks in light and dark appearances. Findings below. Physical touch devices, Safari and screen-reader speech remain outside this run. |

[Desktop capture](desktop.png) · [Phone-width capture](mobile.png) · [Live test repository](https://github.com/praveenscience/One-File-Tools) · [Pagination example](https://github.com/octocat/Hello-World) · [Zero-open-issue example](https://github.com/octocat/linguist)

## Defects worth fixing first

1. **Two tabs can lose a bookmark.** Open two tabs before saving. Save #926 in one, then #925 in the other. Reload and open Saved. Only #925 remains. Each tab keeps a separate in-memory copy, and both bookmark actions and successful searches write an entire copy back to storage. Read the latest saved list before applying a change, synchronize open tabs on storage events and avoid writes for searches that updated zero saved records. Repeat the two-tab test after the fix.
2. **A damaged saved record breaks Saved.** With a disposable test profile, a valid JSON object containing a record with missing fields caused an exception while opening Saved. Validate the stored records individually and keep the usable entries. The existing JSON parser already handles invalid JSON.
3. **Small-screen users lose Help.** At widths of 380 pixels or less, CSS hides the entire Help button. This also removes the in-app action for restoring the sample. Keep a labelled, keyboard-reachable Help action at 320 and 375 pixels. At 390 pixels the layout already spends most of the first screen above the first card. Keep additional filters compact.
4. **Several accessibility details need repair.** The preview appeared as an unnamed dialog in the accessibility tree. Give the shared dialog the name of its current heading. Removing the final Saved card moved keyboard focus to the document body. Move focus to the empty-state action or the next card after removal. The light Easy badge measured 4.24:1 text contrast against its background. Darken its text to reach at least 4.5:1. Underline the author link in the footer, which axe flagged in both themes.
5. **Rate-limit recovery lacks timing.** A controlled 403 carrying an exhausted quota produced a generic restriction warning. A 429 reported a rate limit, even when the response included a retry time that the UI could have shown. Read the response headers when available, retain the existing list and offer a retry after the indicated wait. The source-row Load live button stayed enabled during a pending request and can restart it. Disable duplicate triggers during a load.

The largest maintenance cost is in rendering. `render` rebuilds difficulty buttons, cards and the source row on many interactions, which helps explain the lost keyboard focus. The filtering functions also read the controls directly. When adding search, pass a small object containing the selected filters into the matching function so the counts, cards and empty-state advice use the same rules. Keep the canvas independent.

## Proposed implementation order

| Priority | Change | Demonstration or trade-off |
| --- | --- | --- |
| 1 | Fix bookmark persistence, focus, Help visibility, contrast and loading/error feedback. | Repeat the failing checks above. Keeping the currently loaded list usable during refresh is more useful than replacing it with skeleton cards. |
| 2 | Search loaded titles and summaries by keyword or exact issue number. Add a repository-label selector populated from loaded issues. | Enter “specificity” or “#926” in the sample, add the bug label and get one result. Remove the label without losing the query. Explain the scope of loaded pages. Typing and filtering should make zero GitHub requests. |
| 3 | Add a short contribution-readiness check to the preview. | Show formal assignment, link directly to the conversation, and prompt the user to check recent requests and repository rules. On #926, the author requested assignment while the formal field was empty. This is a real example of why both checks matter. |
| 4 | If testers still spend time reading many threads, try an explicit “Check recent comments” action on a single live issue. | Fetch only on request, reuse a recent response and link to the specific comment. Say “possible assignment request” and explain which comments were checked. Never conclude an issue is free from a lack of matching text. |

A small recent-repository list is a reasonable follow-up if students repeatedly return to the same projects. A copyable request draft can follow the readiness check if it helps contributors describe their own intended change. A recommendation can initially be a named filter, such as “Good first issue + no assignee”, with the two reasons visible. Test that simpler interaction before adding a ranking system. Defer multi-repository fetching and side-by-side comparison until users need more than the existing cross-repository Saved list.

## Challenge evidence and later handoff

Capture a genuine Codex screenshot while reviewing the two-tab reproduction or the live issue-versus-pull-request counts in this audit. After the first improvement, capture its real browser test with the change visible. The PNGs linked above demonstrate the interface. The challenge separately asks for a screenshot showing the use of Codex. [Official challenge instructions](https://socialwinterofcode.substack.com/p/your-swoc-onboarding-task-build-something)

**Submission draft for the tested version**

I built FirstPick after searching One File Tools for my first SWoC contribution. It helps students narrow a public repository’s open issues by labels, difficulty and assignment, then save a shortlist. I tested it on the repository where I reported a CSS specificity bug. One thing I learned was to check the discussion even when GitHub shows no assignee.

**GitHub Pages preparation for the implementation phase.** The entry point and assets use relative paths and the app calls GitHub directly, so the existing static files can live together at the Pages publishing root. Test under a repository subpath before deployment. The supplied folder has no Git history. The hosted footer also has a source-download link absent from this local copy. Decide which source link belongs in the release README and footer once a project repository is available.

**Suggested commit subjects**, each for use after its corresponding diff and tests exist:

- Document FirstPick baseline and live GitHub tests
- Preserve bookmarks across tabs and restore keyboard focus
- Keep help accessible on narrow screens and clarify GitHub retry timing
- Search loaded issues by keyword, number and repository label
- Add contribution checks to the issue preview

Update the release README and its screenshots after the selected features pass the same checks. The published challenge post reviewed for this audit lists the submission items and gives no submission deadline.
