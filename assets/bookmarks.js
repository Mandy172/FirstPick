'use strict';

const legacyBookmarkKey = 'fp-saved-v1';
const bookmarkPrefix = 'fp-bookmark:';
const issueKey = issue => issue.repo.toLowerCase() + '#' + issue.number;
const tabBookmarks = new Map();
const repoPathPattern = /^[a-z0-9][a-z0-9-]*\/(?!\.{1,2}$)[a-z0-9_.-]+$/i;

function validBookmark(issue) {
  const isStringList = list => Array.isArray(list) && list.every(value => typeof value === 'string');
  return issue && typeof issue.repo === 'string' && repoPathPattern.test(issue.repo)
    && Number.isSafeInteger(issue.number) && issue.number > 0
    && typeof issue.title === 'string' && typeof issue.author === 'string'
    && typeof issue.summary === 'string' && typeof issue.date === 'string'
    && Number.isFinite(Date.parse(issue.date))
    && Number.isSafeInteger(issue.comments) && issue.comments >= 0
    && isStringList(issue.labels) && isStringList(issue.assignees);
}

function decodeStored(raw) {
  try { return JSON.parse(raw); } catch { return undefined; }
}

function loadBookmarks() {
  const result = new Map();
  try {
    const legacy = decodeStored(localStorage.getItem(legacyBookmarkKey));
    if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) {
      for (const issue of Object.values(legacy)) {
        if (validBookmark(issue)) result.set(issueKey(issue), issue);
      }
    }
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key?.startsWith(bookmarkPrefix)) continue;
      const id = key.slice(bookmarkPrefix.length);
      const raw = localStorage.getItem(key);
      if (raw === null) continue;
      const issue = decodeStored(raw);
      if (issue === null) result.delete(id);
      else if (validBookmark(issue) && issueKey(issue) === id) result.set(id, issue);
    }
  } catch {
    // Storage can be blocked. Fall back to changes kept in this tab.
  }
  for (const [id, issue] of tabBookmarks) {
    if (issue) result.set(id, issue);
    else result.delete(id);
  }
  return result;
}

function writeBookmark(issue, adding) {
  const id = issueKey(issue);
  const value = adding ? issue : null;
  try {
    // A null value hides a removed bookmark from the original shared list.
    // Each issue has its own key so unrelated writes cannot overwrite each other.
    localStorage.setItem(bookmarkPrefix + id, JSON.stringify(value));
    tabBookmarks.delete(id);
    return true;
  } catch {
    tabBookmarks.set(id, value);
    return false;
  }
}
