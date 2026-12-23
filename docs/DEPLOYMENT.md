# Deploy FirstPick with GitHub Pages

FirstPick is a static site. The publishing root contains `index.html`, `assets/`, `.nojekyll` and the downloadable `FirstPick.zip`. All site files are addressed relative to the page. The same files work at a site's root and under `/FirstPick/`.

## Local release checks

- The 29-check Chromium suite passed against a local server mounted at `/FirstPick/`, including a live One File Tools lookup.
- The browser loaded the favicon, stylesheet, all four scripts and the source download from that subpath. The extracted ZIP also opened and found issue `#926` in the sample.
- Relative documentation links resolved. The release review found no matches for common credential formats, private keys, email addresses or absolute machine paths. The screenshots were reviewed for visible private details and checked for embedded text and EXIF metadata.

## After publication is approved

1. Put the prepared files on the default branch of the intended GitHub repository. The instructions here assume a branch named `main` and a repository named `FirstPick`.
2. In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, then select `main` and **/(root)**. Save the setting. `.nojekyll` tells Pages to serve the static files as they are. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
3. Once GitHub shows the deployment link, open it. For a repository owned by Mandy172 with the assumed name, expect `https://mandy172.github.io/FirstPick/`. Confirm the mountain art and sample render, run one live lookup, and open the **Download source** link. [GitHub Pages publishing source options](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Rebuild the source download

From the project root, run `python3 scripts/package_source.py` whenever the site or included documentation changes. The script includes a fixed set of files and uses only Python’s standard library. The offline copy inside the ZIP omits the footer’s download link because the archive does not contain itself. Unzip and serve that copy using the same local instructions as the repository.

## Suggested commit subjects

- Organize FirstPick assets for GitHub Pages
- Document FirstPick usage, testing and the SWoC submission
- Package the verified Phase 2 source download
