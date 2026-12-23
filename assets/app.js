'use strict';
const $ = id => document.getElementById(id);
const example = 'praveenscience/One-File-Tools';
const paths = {
  github:'<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.17c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.04 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.74-1.55-2.58-.29-5.3-1.29-5.3-5.74 0-1.27.46-2.3 1.2-3.12-.12-.29-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.2a11 11 0 0 1 5.8 0c2.22-1.51 3.2-1.2 3.2-1.2.64 1.6.24 2.79.12 3.08.75.82 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.2c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/>',
  moon:'<path d="M20.5 14a9 9 0 0 1-11-11 9.1 9.1 0 1 0 11 11Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  compass:'<circle cx="12" cy="12" r="10"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2c-1 .9-2 1-2 3m0 3h.01"/>',
  filter:'<path d="M3 6h4m4 0h10M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="9" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  sort:'<path d="M3 6h18M3 12h13M3 18h8"/>',chevron:'<path d="m6 9 6 6 6-6"/>',
  all:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  issue:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  chat:'<path d="M5 4h14q2 0 2 2v10q0 2-2 2h-9l-5 4v-4q-2 0-2-2V6q0-2 2-2Z"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M5 21v-2a7 6 0 1 1 14 0v2"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',refresh:'<path d="M21 10a9 9 0 1 0-2 8M21 4v6h-6"/>'
};
function icon(name) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.85','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}).forEach(([k,v])=>svg.setAttribute(k,v));
  svg.innerHTML=paths[name];
  return svg;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)));
function el(type,content='',cls=''){
  const node=document.createElement(type);
  node.className=cls;
  node.textContent=content;
  return node;
}
function link(name,path){
  const a=el('a',name);
  a.href='https://github.com/'+path;
  a.target='_blank';
  a.rel='noopener noreferrer';
  return a;
}
function button(name,action,cls=''){
  const b=el('button',name,cls);
  b.onclick=action;
  return b;
}
function read(key,defaultValue){
  try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}
}
function save(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
function theme(night){
  document.documentElement.classList.toggle('dark',night);
  $('theme').replaceChildren(icon(night?'sun':'moon'));
  $('theme').setAttribute('aria-pressed',night);
  paintSky(night);
}
theme(read('fp-night',false));
$('theme').onclick=()=>{
  const night=!document.documentElement.classList.contains('dark');
  theme(night);save('fp-night',night);
};
let repo=example, issues=snapshot, isSample=true, savedView=false, difficulty='All';
let bookmarks=loadBookmarks(), page=1, hasMore=false, request=null, toastTimer;
let retryAt=0;
const labelsByView = new Map();
const currentLabelScope = () => savedView ? 'saved' : repo.toLowerCase();
const selectedLabels = () => labelsByView.get(currentLabelScope()) || new Map();
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month:'short', day:'numeric', year:'numeric', timeZone:'UTC'
});
function notify(text){
  $('toast').textContent=text;$('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);
}
function toggle(i,b){
  const adding = b.getAttribute('aria-pressed') !== 'true';
  const index = [...$('cards').querySelectorAll('.drop')].indexOf(b);
  const {description, ...snapshot} = i;
  const ok = writeBookmark(snapshot, adding);
  bookmarks = loadBookmarks();
  notify((adding?'Saved #':'Removed #')+i.number+(ok?'':' · This tab only'));
  if (savedView) {
    render();
    focusSavedCard(index);
  } else {
    syncBookmarkButtons();
  }
}
function focusSavedCard(index) {
  const buttons = $('cards').querySelectorAll('.drop');
  const next = buttons[Math.min(index, buttons.length - 1)] || $('cards').querySelector('.blank button') || $('saved');
  next.focus();
}
function syncBookmarkButtons() {
  $('total').textContent = bookmarks.size;
  $('cards').querySelectorAll('.drop').forEach(button => {
    setBookmarkState(button, bookmarks.has(button.dataset.key), button.dataset.number);
  });
}
window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage) return;
  if (event.key !== null && event.key !== legacyBookmarkKey && !event.key.startsWith(bookmarkPrefix)) return;
  bookmarks = loadBookmarks();
  if (savedView) {
    const active = document.activeElement;
    const buttons = [...$('cards').querySelectorAll('.drop')];
    const index = buttons.indexOf(active.closest('.card')?.querySelector('.drop'));
    const isTitle = active.classList.contains('itemTitle');
    const key = buttons[index]?.dataset.key;
    render();
    if (index >= 0) {
      const same = [...$('cards').querySelectorAll('.drop')].find(button => button.dataset.key === key);
      if (same) (isTitle ? same.closest('.card').querySelector('.itemTitle') : same).focus();
      else focusSavedCard(index);
    } else if (!active.isConnected) {
      focusSavedCard(0);
    }
  } else {
    syncBookmarkButtons();
  }
});
function updateBookmark(b,i){
  b.dataset.key = issueKey(i);
  b.dataset.number = i.number;
  setBookmarkState(b, bookmarks.has(b.dataset.key), i.number);
}
function setBookmarkState(b,saved,number){
  b.setAttribute('aria-pressed',saved);
  b.title=(saved?'Remove bookmark for ':'Save issue ')+'#'+number;
  b.setAttribute('aria-label',b.title);
}
const hasLabel=(issue,label)=>issue.labels.some(l=>l.toLowerCase()===label.toLowerCase());
function level(i){
  if(hasLabel(i,'Easy')||hasLabel(i,'Base Camp'))return 'Easy';
  if(hasLabel(i,'Medium')||hasLabel(i,'Ascent'))return 'Medium';
  if(hasLabel(i,'Hard')||hasLabel(i,'Summit Push'))return 'Hard';
  return '';
}
function activeFilters() {
  const query = $('query').value.trim().toLowerCase();
  return {
    difficulty,
    available: $('available').checked,
    swoc: $('swoc').checked,
    starter: $('starter').checked,
    number: query.match(/^#?(\d+)$/)?.[1],
    words: query.split(/\s+/).filter(Boolean),
    labels: [...selectedLabels().keys()]
  };
}
function matches(issue, filters) {
  if (filters.difficulty !== 'All' && level(issue) !== filters.difficulty) return false;
  if (filters.available && issue.assignees.length) return false;
  if (filters.swoc && !hasLabel(issue, 'SWoC27')) return false;
  if (filters.starter && !hasLabel(issue, 'good first issue')) return false;
  if (!filters.labels.every(label => hasLabel(issue, label))) return false;
  if (filters.number) return issue.number === Number(filters.number);
  if (!filters.words.length) return true;
  const text = (issue.title + ' ' + (issue.description ?? issue.summary)).toLowerCase();
  return filters.words.every(word => text.includes(word));
}
function setupDifficultyMenu(){
  ['All','Easy','Medium','Hard'].forEach((d,index)=>{
    const b=button(d==='All'?'All levels':d,()=>{difficulty=d;render()});
    const mark=icon('all');
    if(index){
      mark.style.color=['','var(--green)','var(--amber)','var(--red)'][index];
      mark.innerHTML=[7,13,19].map((height,j)=>'<rect stroke="none" fill="currentColor" x="'+(2+7*j)+'" y="'+(22-height)+'" width="5" height="'+height+'" rx="1" opacity="'+(j<index?1:.22)+'"/>').join('');
    }
    b.prepend(mark);b.append(el('span'));
    b.dataset.level = d;
    $('difficulty').append(b);
  });
}
function updateDifficultyMenu(rows, filters) {
  for (const button of $('difficulty').children) {
    const level = button.dataset.level;
    const count = rows.filter(issue => matches(issue, {...filters, difficulty: level})).length;
    button.lastElementChild.textContent = count;
    button.setAttribute('aria-pressed', difficulty === level);
  }
}
let labelListSignature;
function renderLabelList(rows) {
  const chosen = selectedLabels();
  const options = new Map(chosen);
  for (const issue of rows) {
    for (const name of issue.labels) options.set(name.toLowerCase(), name);
  }
  const sorted = [...options].sort((a, b) => a[1].localeCompare(b[1]));
  const signature = JSON.stringify([currentLabelScope(), sorted]);
  if (signature !== labelListSignature) {
    labelListSignature = signature;
    $('labelList').replaceChildren(...sorted.map(([id, name]) => {
      const option = el('label', '', 'labelOption');
      const input = el('input');
      input.type = 'checkbox';
      input.value = id;
      input.onchange = () => {
        const next = new Map(selectedLabels());
        if (input.checked) next.set(id, name);
        else next.delete(id);
        labelsByView.set(currentLabelScope(), next);
        render();
        if (!input.isConnected) $('repoLabels').querySelector('summary').focus();
      };
      option.append(input, el('span', name));
      return option;
    }));
    if (!sorted.length) $('labelList').append(el('p', 'No labels in the loaded issues.'));
  }
  for (const input of $('labelList').querySelectorAll('input')) input.checked = chosen.has(input.value);
  $('selectedLabels').textContent = chosen.size || '';
  $('clearLabels').hidden = !chosen.size;
}
function tags(i){
  const div=el('div','','pills');
  for(const name of i.labels){
    const cls=['Easy','Medium','Hard','bug'].find(t=>t.toLowerCase()===name.toLowerCase());
    div.append(el('span',name,'tag '+(cls||'')));
  }
  if(!i.labels.length)div.append(el('span','No labels','tag neutral'));
  return div;
}
function detailHeading(title) {
  const heading = el('h2', title);
  heading.id = 'detailTitle';
  return heading;
}
function issueFacts(issue) {
  const facts = el('dl', '', 'issueFacts');
  const updated = typeof issue.updated === 'string' && Number.isFinite(Date.parse(issue.updated))
    ? dateFormat.format(new Date(issue.updated))
    : 'Unavailable in this snapshot';
  const assignment = issue.assignees.length
    ? issue.assignees.map(name => '@' + name).join(', ')
    : 'No assignee recorded';
  const entries = [
    ['GitHub assignment', assignment],
    ['Difficulty (from labels)', level(issue) || 'None recognised'],
    ['Comments', String(issue.comments)],
    ['Last updated (UTC)', updated]
  ];
  for (const [label, value] of entries) {
    const group = el('div');
    group.append(el('dt', label), el('dd', value));
    facts.append(group);
  }
  return facts;
}
function readiness(issue, discussion) {
  const section = el('section', '', 'readiness');
  const list = el('ul');
  const discussionItem = el('li');
  const conversation = link('Read the discussion', discussion);
  discussionItem.append(conversation, ' for recent requests or work in progress.');
  const rules = el('li');
  rules.append('Check the ', link('repository’s contribution guidelines', issue.repo + '/contribute'), '.');
  list.append(discussionItem, rules, el('li', 'Describe your plan and follow the maintainer’s assignment process.'));
  section.append(el('h3', 'Before you start'),
    el('p', 'A missing assignee leaves availability unknown.'), list);
  return section;
}
function requestDraft(issue) {
  const section = el('details', '', 'requestDraft');
  const label = el('label', 'Assignment request draft');
  const draft = el('textarea');
  draft.id = 'assignmentDraft';
  draft.rows = 6;
  draft.value = 'Hi! I’d like to help with #' + issue.number + '.\n\n'
    + 'My plan is to [describe your approach]. I’ll verify it by [describe how you’ll test it].\n\n'
    + 'If the issue is open for contributions, could you assign it to me? Thanks!';
  label.htmlFor = draft.id;
  const status = el('p', '', 'copyStatus');
  status.setAttribute('role', 'status');
  const copy = button('Copy request', async () => {
    if (!draft.value.trim()) {
      status.textContent = 'Enter a request before copying.';
      draft.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'Request copied.';
    } catch {
      draft.focus();
      draft.select();
      status.textContent = 'Text selected. Use your device’s Copy command.';
    }
  }, 'outline');
  section.append(el('summary', 'Draft an assignment request'), label, draft, copy, status);
  return section;
}
function showIssue(i){
  const discussion = i.repo + '/issues/' + i.number;
  const a = link('Open GitHub discussion', discussion);
  a.className='primary';a.prepend(icon('github'));
  const source = savedView ? 'Saved snapshot' : isSample ? 'Sample snapshot · Dec 23, 2026' : 'From the last GitHub fetch';
  $('info').replaceChildren(detailHeading(i.title), el('p', i.repo + ' #' + i.number + ' · @' + i.author, 'issueByline'),
    tags(i), el('p', source, 'factSource'), issueFacts(i),
    el('p', i.summary || 'Open the issue on GitHub for the full description.'), a,
    readiness(i, discussion), requestDraft(i));
  $('detail').showModal();
}
function card(i){
  const article=el('article','','card'), content=el('div');
  const open=button(i.title,()=>showIssue(i),'itemTitle');
  const b=button('',()=>toggle(i,b),'drop');
  b.append(icon('bookmark'));updateBookmark(b,i);
  const meta=el('div','','meta');
  const stamp=dateFormat.format(new Date(i.date));
  meta.append(el('span',(savedView?i.repo+' ':'')+'#'+i.number+' · '+stamp));
  const person=el('span',i.assignees.length?'Assigned':'Unassigned');
  person.prepend(icon('person'));
  const comments=el('span',i.comments+' comment'+(i.comments===1?'':'s'));
  comments.prepend(icon('chat'));
  meta.append(person,comments);
  content.append(open,tags(i),meta);
  article.append(icon('issue'),content,b);
  article.onclick=e=>{if(!e.target.closest('button'))showIssue(i)};
  return article;
}
function empty(rows, filters){
  const box=el('div','','blank');
  let title='No matching issues', note='Try a different combination of filters.',action=button('Reset filters',reset,'outline');
  if(!rows.length){
    title=savedView?'Your shortlist is empty':'No open issues on this page';
    note=savedView?'Use the bookmark on any issue to save it here.':hasMore?'This page contains pull requests. Load the next page to keep looking.':'Try another public repository.';
    action=savedView?button('Explore issues',()=>switchView(false),'outline'):null;
  }else{
    for(const [id,label] of [['available','assigned issues'],['swoc','issues without SWoC27'],['starter','issues without “good first issue”']]){
      const count=filters[id] && rows.filter(i=>matches(i,{...filters,[id]:false})).length;
      if(count){
        note=count+' '+(difficulty==='All'?'':difficulty+' ')+(count===1?'issue matches':'issues match')+' if you include '+label+'.';
        action=button('Include '+label,()=>{$(id).checked=false;render();$(id).focus()},'outline');break;
      }
    }
  }
  if (hasMore && !savedView && rows.length) note += ' Load more issues to search the next GitHub page.';
  box.append(el('h3',title),el('p',note));if(action)box.append(action);
  return box;
}
let sourceState;
function renderSource() {
  const state = JSON.stringify([savedView, repo, isSample, hasMore]);
  if (state === sourceState) return;
  sourceState = state;
  const source = $('source');
  if (savedView) {
    source.textContent = 'Saved in this browser · Check GitHub for the latest status.';
    return;
  }
  const a = link(repo, repo + '/issues');
  a.prepend(icon('github'));
  const refresh = button(isSample ? 'Load live' : 'Refresh', () => search(repo));
  refresh.id = 'refresh';
  refresh.prepend(icon('refresh'));
  refresh.setAttribute('aria-disabled', Boolean(request));
  source.replaceChildren(a, el('span', isSample ? 'Sample · Dec 23, 2026' : 'Live from GitHub'), refresh);
}
function render(){
  const rows=savedView?[...bookmarks.values()]:issues.map(i=>({...i,repo}));
  const filters = activeFilters();
  const filtered=rows.filter(i=>matches(i, filters));
  const newest=(a,b)=>b.date.localeCompare(a.date);
  filtered.sort({new:newest,old:(a,b)=>newest(b,a),popular:(a,b)=>b.comments-a.comments,quiet:(a,b)=>a.comments-b.comments}[$('order').value]);
  updateDifficultyMenu(rows, filters);
  renderLabelList(rows);
  $('total').textContent=bookmarks.size;
  $('explore').setAttribute('aria-pressed',!savedView);
  $('saved').setAttribute('aria-pressed',savedView);
  $('resultTitle').textContent=savedView?'Saved issues':'Open issues';
  $('resultCount').textContent=filtered.length;
  $('resultCount').setAttribute('aria-label', filtered.length + ' matching issues');
  $('cards').replaceChildren(...(filtered.length?filtered.map(card):[empty(rows, filters)]));
  $('more').hidden=savedView||!hasMore;
  $('scope').textContent = rows.length + (savedView ? ' saved' : isSample ? ' sample' : ' loaded')
    + (rows.length === 1 ? ' issue' : ' issues') + (hasMore && !savedView ? ' · More pages on GitHub' : '');
  renderSource();
}
function reset(){
  difficulty='All';
  $('query').value = '';
  labelsByView.delete(currentLabelScope());
  for(const box of document.querySelectorAll('[role=switch]'))box.checked=false;
  render();
}
function switchView(saved){
  if (savedView === saved) return;
  request?.abort();request=null;
  busy(false);savedView=saved;$('message').hidden=true;
  $('repoLabels').open = false;
  render();
}
$('explore').onclick=()=>switchView(false);
$('saved').onclick=()=>switchView(true);
$('reset').onclick=reset;
$('query').oninput = render;
$('clearLabels').onclick = () => {
  labelsByView.delete(currentLabelScope());
  $('repoLabels').querySelector('summary').focus();
  render();
};
document.addEventListener('click', event => {
  if (!$('repoLabels').contains(event.target)) $('repoLabels').open = false;
});
$('repoLabels').addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('repoLabels').open) {
    $('repoLabels').open = false;
    $('repoLabels').querySelector('summary').focus();
  }
});
for(const id of ['available','swoc','starter','order'])$(id).onchange=render;
$('close').onclick=()=>$('detail').close();
$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};
$('help').onclick=()=>{
  const demo=button('Open One File Tools sample',()=>{
    repo=example;issues=snapshot;isSample=true;page=1;hasMore=false;
    $('repo').value=repo;
    $('repo').removeAttribute('aria-invalid');
    request?.abort();request=null;busy(false);
    savedView=false;$('message').hidden=true;reset();$('detail').close();
  },'outline');
  $('info').replaceChildren(detailHeading('How FirstPick works'),
    el('p','1. Enter a public GitHub repository URL or owner/repo. Find issues loads open issues directly from GitHub, up to 100 entries per page. Pull requests are excluded.'),
    el('p','2. Search titles, descriptions or issue numbers. Filters work together on the issues already loaded. Difficulty comes from repository labels.'),
    el('p','3. Select a title to read a preview. Check GitHub for recent claims and ask the maintainer before coding. A bookmark saves a local copy and never claims an issue.'),demo);
  $('detail').showModal();
};

// Only send well-formed public repository paths to GitHub. No login or token.
function parseRepo(text){
  const path=text.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i,'').split(/[?#]/)[0].replace(/\/+$/,'').replace(/\.git$/i,'');
  return repoPathPattern.test(path) ? path : null;
}
function normalize(i){
  const description = i.body || '';
  return {title:i.title,number:i.number,author:i.user?.login||'unknown',date:i.created_at,
    comments:i.comments,assignees:i.assignees.map(a=>a.login),labels:i.labels.map(l=>l.name),
    updated:i.updated_at,description,
    summary:description.slice(0,450)+(description.length>450?'…':'')};
}
function loadRecents() {
  const stored = read('fp-recents', []);
  return Array.isArray(stored)
    ? stored.filter(path => typeof path === 'string' && repoPathPattern.test(path)).slice(0, 5)
    : [];
}
let recents = loadRecents();
function renderRecents() {
  $('recent').hidden = !recents.length;
  const placeholder = new Option('Recent repositories', '');
  placeholder.disabled = true;
  $('recentRepo').replaceChildren(placeholder, ...recents.map(path => new Option(path, path)));
  $('recentRepo').value = '';
}
function rememberRepo(path) {
  const list = loadRecents();
  recents = [path, ...[...new Set([...list, ...recents])].filter(value => value.toLowerCase() !== path.toLowerCase())].slice(0, 5);
  save('fp-recents', recents);
  renderRecents();
}
$('recentRepo').onchange = event => {
  $('repo').value = event.target.value;
  $('repo').removeAttribute('aria-invalid');
  event.target.value = '';
  $('repo').focus();
};
function busy(loading, target='', next=1){
  $('submit').replaceChildren(icon('search'),loading?'Loading…':'Find issues');
  $('submit').disabled=loading;$('more').disabled=loading;
  $('cards').setAttribute('aria-busy',loading);
  $('refresh')?.setAttribute('aria-disabled', loading);
  $('loading').hidden = !loading;
  $('loading').textContent = loading
    ? (next > 1 ? 'Loading more issues from ' : 'Loading issues from ') + target + '…'
    : '';
}
function warn(text){
  $('message').textContent=text;$('message').hidden=false;
}
function rateLimitMessage() {
  const remaining = Math.ceil((retryAt - Date.now()) / 1000);
  if (remaining <= 0) return 'GitHub rate limit reached. Try again in a few minutes.';
  const wait = remaining < 60
    ? remaining + (remaining === 1 ? ' second' : ' seconds')
    : Math.ceil(remaining / 60) + (remaining <= 60 ? ' minute' : ' minutes');
  return 'GitHub rate limit reached. Try again in about ' + wait + '.';
}
async function apiError(response) {
  if (response.status === 403 || response.status === 429) {
    const retry = response.headers.get('retry-after');
    const exhausted = response.headers.get('x-ratelimit-remaining') === '0';
    const body = await response.json().catch(() => ({}));
    const rateLimited = response.status === 429 || retry || exhausted || /rate limit/i.test(body?.message || '');
    if (!rateLimited) return 'GitHub restricted this request. Try again later.';
    const deadline = retry && (/^\d+$/.test(retry) ? Date.now() + Number(retry) * 1000 : Date.parse(retry));
    const reset = exhausted && Number(response.headers.get('x-ratelimit-reset')) * 1000;
    retryAt = Number.isFinite(deadline) && deadline > 0 ? deadline : reset || 0;
    return rateLimitMessage();
  }
  const errors = {
    404: 'Repository not found. Check the spelling and make sure it is public.',
    410: 'Issues are disabled for this repository.'
  };
  return errors[response.status] || 'GitHub returned ' + response.status + '. Try again later.';
}
function currentResultsNote() {
  if (savedView) return 'Showing your saved list.';
  if (isSample) return 'Showing the One File Tools sample.';
  return 'Still showing ' + repo + '.';
}
async function search(target,next=1){
  if (request) return;
  if (Date.now() < retryAt) {
    warn(rateLimitMessage() + ' ' + currentResultsNote());
    return;
  }
  const controller=request=new AbortController();
  busy(true,target,next);$('message').hidden=true;
  const timeout=setTimeout(()=>controller.abort(),14000);
  try{
    const response=await fetch('https://api.github.com/repos/'+target+'/issues?state=open&per_page=100&page='+next+'&sort=created&direction=desc',{
      signal:controller.signal,credentials:'omit',headers:{Accept:'application/vnd.github+json'}
    });
    if(request!==controller)return;
    if(!response.ok) throw new Error(await apiError(response));
    const batch=await response.json();
    if(request!==controller)return;
    const items=batch.filter(i=>!i.pull_request).map(normalize);
    const unique=new Map((next===1?[]:issues).concat(items).map(i=>[i.number,i]));
    issues=[...unique.values()];page=next;
    hasMore=(response.headers.get('link')||'').includes('rel="next"');
    if (repo.toLowerCase() !== target.toLowerCase() || savedView) $('repoLabels').open = false;
    savedView=false;isSample=false;repo=target;$('repo').value=target;
    if (next === 1) rememberRepo(target);
    render();
  }catch(e){
    if(request!==controller)return;
    const reason=e.name==='AbortError'?'GitHub timed out.':e instanceof TypeError?'Couldn’t reach GitHub. Check your connection.':e.message;
    warn(reason+' '+currentResultsNote());
  }finally{
    clearTimeout(timeout);
    if(request===controller){busy(false);request=null}
  }
}
$('lookup').onsubmit=e=>{
  e.preventDefault();
  const value=parseRepo($('repo').value);
  if (value) {
    $('repo').removeAttribute('aria-invalid');
    search(value);
  } else {
    $('repo').setAttribute('aria-invalid', 'true');
    $('repo').focus();
    warn('Enter a public GitHub URL or an owner/repo pair such as praveenscience/One-File-Tools.');
  }
};
$('repo').oninput = () => $('repo').removeAttribute('aria-invalid');
$('more').onclick=()=>search(repo,page+1);
setupDifficultyMenu();
renderRecents();
render();
