import type { Story } from '../types/story';
import { div, el, btn, clearEl } from '../utils/dom';
import { STORIES } from '../data/stories';

export function mountStorySelect(
  appEl: HTMLElement,
  slotIndex: number,
  onBack: () => void,
  onStorySelected: (storyId: string) => void,
): void {
  clearEl(appEl);
  appEl.className = '';

  const screen = div('screen');

  const header = div('screen-header');
  const backBtn = btn('btn btn--ghost btn--sm', '← Back', onBack);
  const title = el('h2', 'screen-header__title', 'Choose a Story');
  header.append(backBtn, title);
  screen.appendChild(header);

  let selectedId: string | null = null;

  const carousel = div('carousel');

  function render(): void {
    clearEl(carousel);

    for (const story of STORIES) {
      const card = renderBlurbCard(story, selectedId === story.id, () => {
        selectedId = story.id;
        render();
        updateContinueBtn();
      });
      carousel.appendChild(card);
    }
  }

  render();
  screen.appendChild(carousel);

  const continueBtn = btn('btn btn--primary btn--wide', 'Continue', () => {
    if (selectedId) onStorySelected(selectedId);
  });
  continueBtn.style.display = 'none';
  continueBtn.style.marginTop = 'auto';
  screen.appendChild(continueBtn);

  function updateContinueBtn(): void {
    continueBtn.style.display = selectedId ? '' : 'none';
  }

  appEl.appendChild(screen);
}

function renderBlurbCard(story: Story, selected: boolean, onClick: () => void): HTMLElement {
  const teams = [...new Set(
    story.characters.filter(c => !c.sidekickOnly).map(c => c.team)
  )];

  const card = div(`card card--interactive blurb-card${selected ? ' card--selected' : ''}`);
  card.style.minWidth = '260px';
  card.style.maxWidth = '340px';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  const title = el('p', 'blurb-card__title', story.name);
  const blurb = el('p', 'blurb-card__text', story.blurb);

  const teamsRow = div('blurb-card__teams');
  for (const team of teams) {
    teamsRow.appendChild(el('span', 'tag-chip', team));
  }

  card.append(title, blurb, teamsRow);
  card.addEventListener('click', onClick);
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }
  });

  return card;
}
