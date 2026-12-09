const root = document.documentElement;

document.querySelector('.theme-toggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('uniqx-theme', next); } catch (e) {}
});

const menu = document.getElementById('menu');
const menuButton = document.querySelector('.menu-toggle');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
  document.getElementById('main').inert = open;
  document.querySelector('footer').inert = open;
};
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));

const tabs = [...document.querySelectorAll('[role="tab"]')];
const select = (tab) => tabs.forEach((t) => {
  const on = t === tab;
  t.setAttribute('aria-selected', String(on));
  t.tabIndex = on ? 0 : -1;
  document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
});
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    select(next);
    next.focus();
  });
});
select(tabs[0]);

const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting) return;
  entry.target.classList.add('in');
  reveal.unobserve(entry.target);
}), { rootMargin: '0px 0px -64px 0px' });
document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

const navLinks = [...document.querySelectorAll('.links a')];
const spy = new IntersectionObserver((entries) => entries.forEach((entry) => {
  const link = navLinks.find((a) => a.hash === `#${entry.target.id}`);
  if (!link) return;
  if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54% 0px' });
navLinks.forEach((a) => spy.observe(document.querySelector(a.hash)));

const line = document.querySelector('[data-words]');
[...line.childNodes].forEach((node) => {
  if (node.nodeType !== 3) return;
  const parts = node.textContent.split(/(\s+)/).map((part) => {
    if (!part.trim()) return document.createTextNode(part);
    const span = document.createElement('span');
    span.textContent = part;
    return span;
  });
  node.replaceWith(...parts);
});
const words = [...line.querySelectorAll('span')];
let queued = false;
const paint = () => {
  queued = false;
  const box = line.getBoundingClientRect();
  const progress = (innerHeight * 0.85 - box.top) / (box.height + innerHeight * 0.3);
  words.forEach((word, i) => word.classList.toggle('on', progress > i / words.length));
};
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(paint);
}, { passive: true });
paint();
