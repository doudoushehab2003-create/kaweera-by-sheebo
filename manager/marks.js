// The manager is static HTML with dynamically loaded reports. Only decorate
// display text, leaving form values, event targets and button textContent intact.
import { marks, splitMarks } from '../street/marks.js';

const ns = 'http://www.w3.org/2000/svg';
function draw(node) {
  if (!node.parentElement || node.parentElement.closest('script, style, textarea, select, svg, [contenteditable], [data-kw-mark]')) return;
  const parts = splitMarks(node.data);
  if (!parts) return;
  const fragment = document.createDocumentFragment();
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      if (part) fragment.append(part);
      return;
    }
    const { name, line, solid, ink } = marks[part];
    const span = document.createElement('span');
    span.dataset.kwMark = name;
    const label = document.createElement('span');
    label.hidden = true;
    label.textContent = part;
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label', name);
    svg.style.cssText = 'display:inline-block;width:1.1em;height:1.1em;vertical-align:-0.16em;color:'+ink;
    for (const d of [line,solid]) {
      if (!d) continue;
      const path = document.createElementNS(ns,'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', d === solid ? 'currentColor' : 'none');
      if (d === line) {
        path.setAttribute('stroke','currentColor');
        path.setAttribute('stroke-width','2.1');
        path.setAttribute('stroke-linejoin','bevel');
        path.setAttribute('stroke-linecap','round');
      }
      svg.append(path);
    }
    span.append(label,svg);
    fragment.append(span);
  });
  node.replaceWith(fragment);
}
function scan(root) {
  if (root.nodeType === Node.TEXT_NODE) return draw(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(draw);
}
scan(document.body);
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'characterData') draw(record.target);
    else record.addedNodes.forEach(scan);
  }
}).observe(document.body, {childList:true,subtree:true,characterData:true});
