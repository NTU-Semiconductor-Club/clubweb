const content = window.CLUB_CONTENT || {stories: [], notices: []};
function externalLink(url, className) {
  const a = document.createElement('a');
  a.href = url; a.className = className; a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
}
function arrow() {
  const span = document.createElement('span');
  span.textContent = '↗'; span.setAttribute('aria-hidden', 'true');
  return span;
}
const storyDialog = document.querySelector('.story-dialog');
function openStory(story) {
  const image = document.querySelector('#story-dialog-image');
  image.src = story.image; image.alt = story.imageAlt;
  document.querySelector('#story-dialog-meta').textContent = `${story.category} · ${story.date}`;
  document.querySelector('#story-dialog-title').textContent = story.title;
  document.querySelector('#story-dialog-summary').textContent = story.summary;
  document.querySelector('#story-dialog-source').href = story.link;
  storyDialog.showModal(); document.body.classList.add('dialog-open');
}
const storyGrid = document.querySelector('#story-grid');
if (storyGrid && content.stories?.length) storyGrid.replaceChildren();
if (storyGrid) for (const story of content.stories || []) {
  const article = document.createElement('article'); article.className = 'story-card';
  const media = document.createElement('button'); media.className = 'story-media';
  media.setAttribute('aria-label', `View activity: ${story.title}`); media.setAttribute('aria-haspopup', 'dialog');
  media.addEventListener('click', () => openStory(story));
  const img = document.createElement('img'); img.src = story.image; img.alt = story.imageAlt; img.loading = 'lazy';
  img.width = 800; img.height = 600; img.style.objectPosition = story.position || 'center';
  const icon = arrow(); icon.className = 'story-arrow'; media.append(img, icon);
  const meta = document.createElement('div'); meta.className = 'story-meta';
  const category = document.createElement('span'); category.textContent = story.category;
  const time = document.createElement('time'); time.dateTime = story.dateISO; time.textContent = story.date; meta.append(category, time);
  const title = document.createElement('h3'); const titleButton = document.createElement('button');
  titleButton.textContent = story.title; titleButton.setAttribute('aria-haspopup', 'dialog'); titleButton.addEventListener('click', () => openStory(story)); title.append(titleButton);
  const summary = document.createElement('p'); summary.textContent = story.summary;
  const link = document.createElement('button'); link.className = 'small-link'; link.setAttribute('aria-haspopup', 'dialog'); link.append('View activity ', arrow()); link.addEventListener('click', () => openStory(story));
  article.append(media, meta, title, summary, link); storyGrid.append(article);
}
const noticeList = document.querySelector('#notice-list');
if (noticeList) for (const notice of content.notices || []) {
  const link = externalLink(notice.link, 'notice-row'); const date = document.createElement('time');
  date.dateTime = notice.dateISO; date.textContent = notice.date;
  const title = document.createElement('strong'); title.textContent = notice.title;
  link.append(date, title, arrow()); noticeList.append(link);
}
const menu = document.querySelector('.menu-button'); const nav = document.querySelector('#site-nav');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open menu'); nav.classList.remove('is-open');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); nav.classList.toggle('is-open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
const wideNav = window.matchMedia('(min-width: 861px)'); wideNav.addEventListener('change', () => { if (wideNav.matches) closeMenu(); });

const committeeGrid = document.querySelector('#committee-grid');
if (committeeGrid && content.committee?.members?.length) {
  committeeGrid.replaceChildren();
  for (const member of content.committee.members) {
    const card = document.createElement('article'); card.className = 'committee-card';
    const photo = document.createElement('button'); photo.className = 'photo-button';
    photo.dataset.photo = member.image; photo.dataset.caption = member.name + ' · ' + member.role + ' · ' + content.committee.term;
    photo.setAttribute('aria-label', 'Enlarge photograph of ' + member.name);
    const img = document.createElement('img'); img.src = member.image; img.alt = member.name + ', ' + member.role; img.loading = 'lazy'; img.width = 640; img.height = 800; img.style.objectPosition = member.position || 'center';
    const icon = arrow(); icon.className = 'photo-expand'; photo.append(img, icon);
    const name = document.createElement('h3'); name.textContent = member.name;
    const role = document.createElement('p'); role.textContent = member.role;
    card.append(photo, name, role); committeeGrid.append(card);
  }
}
const eventList = document.querySelector('#event-list');
if (eventList) {
  const entries = [...(content.stories || []), ...(content.notices || []), ...(content.archivedVisits || [])].sort((a,b) => b.dateISO.localeCompare(a.dateISO));
  const filters = [...document.querySelectorAll('[data-event-filter]')];
  function renderEvents(group) {
    const visible = entries.filter(item => group === 'all' || item.group === group);
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.eventFilter === group));
    if (!entries.length) return;
    eventList.replaceChildren();
    document.querySelector('#event-count').textContent = visible.length + (visible.length === 1 ? ' entry' : ' entries');
    for (const item of visible) {
      const row = document.createElement('article'); row.className = 'event-row';
      const date = document.createElement('time'); date.className = 'event-date'; date.dateTime = item.dateISO;
      const day = document.createElement('strong'); day.textContent = String(Number(item.dateISO.slice(8,10))).padStart(2,'0');
      const month = document.createElement('span'); month.textContent = item.date.split(' ').slice(1).join(' '); date.append(day,month);
      const media = document.createElement('div'); media.className = 'event-thumbnail';
      if (item.image) { const img = document.createElement('img'); img.src = item.image; img.alt = item.imageAlt; img.loading = 'lazy'; img.width = 320; img.height = 240; img.style.objectPosition = item.position || 'right bottom'; img.style.objectFit = item.fit || 'cover'; media.append(img); }
      else { media.classList.add('event-thumbnail-type'); const label = document.createElement('span'); label.textContent = item.group === 'technical' ? 'Technical session' : 'Tour announcement'; media.append(label); }
      const body = document.createElement('div'); body.className = 'event-body';
      const meta = document.createElement('p'); meta.className = 'event-meta';
      const category = document.createElement('span'); category.textContent = item.category;
      const kind = document.createElement('span'); kind.textContent = item.entryType || 'Update'; meta.append(category,kind);
      const title = document.createElement('h3'); const link = externalLink(item.link,''); link.textContent = item.title; title.append(link);
      const summary = document.createElement('p'); summary.className = 'event-summary'; summary.textContent = item.summary || '';
      const source = externalLink(item.link,'text-link'); source.append(item.entryType === 'Visit archive' ? 'View the visit archive ' : 'Read the club post ',arrow());
      body.append(meta,title,summary,source); row.append(date,media,body); eventList.append(row);
    }
    if (!visible.length) { const empty = document.createElement('p'); empty.className = 'content-fallback'; empty.textContent = 'No entries in this category yet. Choose another category or check our social channels.'; eventList.append(empty); }
  }
  filters.forEach(filter => filter.addEventListener('click',() => renderEvents(filter.dataset.eventFilter)));
  renderEvents('all');
}

const photoDialog = document.querySelector('.photo-dialog');
document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('[data-photo]');
  if (!button) return;
  const image = document.querySelector('#dialog-photo'); image.src = button.dataset.photo; image.alt = button.querySelector('img').alt;
  document.querySelector('#photo-caption').textContent = button.dataset.caption;
  photoDialog.showModal(); document.body.classList.add('dialog-open');
});
document.querySelector('.dialog-close').addEventListener('click', () => photoDialog.close());
document.querySelector('.story-dialog-close').addEventListener('click', () => storyDialog.close());
for (const dialog of [photoDialog, storyDialog]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
}
document.querySelector('#year').textContent = new Date().getFullYear();
