const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const tabs = [...document.querySelectorAll('.programme-tab')];
function selectProgramme(tab, focus = false) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectProgramme(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectProgramme(tabs[next], true); }
  });
});

// Enter animations leave the content readable before JavaScript and with reduced motion.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!motionPreference.matches) entry.target.classList.add('seen');
    observer.unobserve(entry.target);
  }
}, {threshold: .12});
document.querySelectorAll('.about-body,.section-heading,.programme-layout,.people-heading,.people-photos,.story-card,.join-copy,.questions-list,.about-feature').forEach(item => observer.observe(item));

const hero = document.querySelector('.hero');
const visual = document.querySelector('.hero-visual');
hero?.addEventListener('pointermove', event => {
  if (motionPreference.matches || event.pointerType === 'touch') return;
  const rect = hero.getBoundingClientRect();
  visual.style.setProperty('--pointer-x', ((event.clientX - rect.left) / rect.width - .5) * 12 + 'px');
  visual.style.setProperty('--pointer-y', ((event.clientY - rect.top) / rect.height - .5) * 10 + 'px');
});
hero?.addEventListener('pointerleave', () => {
  visual.style.setProperty('--pointer-x', '0px');
  visual.style.setProperty('--pointer-y', '0px');
});

const siteHeader = document.querySelector('.site-header');
let headerFrame;
function updateHeader() { siteHeader.classList.toggle('is-scrolled', window.scrollY > 50); headerFrame = undefined; }
window.addEventListener('scroll', () => { if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader); }, {passive:true});
updateHeader();
