import type { RuntimeState } from '../types/state';
import type { BriefingSection, TableData } from '../types/story';
import { div, el } from '../utils/dom';
import { marked } from 'marked';

marked.setOptions({ async: false });

export function renderBriefingTab(container: HTMLElement, state: RuntimeState): void {
  container.innerHTML = '';

  const briefing = state.currentBriefing;
  if (!briefing) {
    container.appendChild(div('text-dim', 'No active briefing.'));
    return;
  }

  const heading = el('h2', '', briefing.name);
  heading.style.marginBottom = 'var(--gap)';
  container.appendChild(heading);

  const grid = div('briefing-sections');

  for (const section of briefing.sections) {
    if (section.tagRequired && !state.tags.has(section.tagRequired)) continue;
    grid.appendChild(renderSection(section));
  }

  container.appendChild(grid);
}

function renderSection(section: BriefingSection): HTMLElement {
  const wrapper = div('briefing-section');

  const title = div('briefing-section__title', section.title);
  wrapper.appendChild(title);

  if (section.type === 'text') {
    const md = div('markdown');
    md.innerHTML = marked.parse(section.content as string) as string;
    wrapper.appendChild(md);
  } else if (section.type === 'image') {
    const img = el('img', 'briefing-section__image');
    img.src = section.content as string;
    img.alt = section.title;
    wrapper.appendChild(img);
  } else if (section.type === 'table') {
    wrapper.classList.add('briefing-sections__wide');
    wrapper.appendChild(renderTable(section.content as TableData));
  }

  return wrapper;
}

function renderTable(data: TableData): HTMLTableElement {
  const table = el('table', 'data-table');
  const head = document.createElement('thead');
  const headRow = document.createElement('tr');
  for (const h of data.headers) {
    const th = document.createElement('th');
    th.textContent = h;
    headRow.appendChild(th);
  }
  head.appendChild(headRow);
  table.appendChild(head);

  const body = document.createElement('tbody');
  for (const row of data.rows) {
    const tr = document.createElement('tr');
    for (const cell of row) {
      const td = document.createElement('td');
      td.textContent = cell;
      tr.appendChild(td);
    }
    body.appendChild(tr);
  }
  table.appendChild(body);

  return table;
}
