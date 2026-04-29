import type { Character, Story } from '../types/story';
import { div, el, btn, clearEl } from '../utils/dom';

type SelectionMode = 'main' | 'sidekick';

export function mountTeamSelect(
  appEl: HTMLElement,
  story: Story,
  onBack: () => void,
  onConfirm: (characterId: string, sidekickId?: string) => void,
): void {
  clearEl(appEl);
  appEl.className = '';

  const screen = div('screen');

  const header = div('screen-header');
  const backBtn = btn('btn btn--ghost btn--sm', '← Back', () => {
    if (mode === 'sidekick') {
      // Abort sidekick selection: back to main selection
      mode = 'main';
      sidekickId = undefined;
      render();
    } else {
      onBack();
    }
  });
  const title = el('h2', 'screen-header__title', 'Choose Your Squad');
  header.append(backBtn, title);
  screen.appendChild(header);

  let mode: SelectionMode = 'main';
  let mainId: string | undefined;
  let sidekickId: string | undefined;

  const subtitle = el('p', 'text-dim text-sm', 'Select your lead character.');
  screen.appendChild(subtitle);

  const cardsContainer = div('');
  cardsContainer.style.display = 'flex';
  cardsContainer.style.flexWrap = 'wrap';
  cardsContainer.style.gap = 'var(--gap)';
  screen.appendChild(cardsContainer);

  const actionRow = div('action-row');
  screen.appendChild(actionRow);

  function render(): void {
    clearEl(cardsContainer);
    clearEl(actionRow);

    const characters: Character[] =
      mode === 'main'
        ? story.characters.filter(c => !c.sidekickOnly)
        : story.characters.filter(c => c.id !== mainId);

    subtitle.textContent =
      mode === 'main'
        ? 'Select your lead character.'
        : 'Select a sidekick.';

    for (const char of characters) {
      const isSelected =
        mode === 'main' ? char.id === mainId : char.id === sidekickId;
      const card = renderTeamCard(char, isSelected, () => {
        if (mode === 'main') {
          mainId = char.id;
        } else {
          sidekickId = char.id;
        }
        render();
      });
      cardsContainer.appendChild(card);
    }

    // Action buttons
    if (mainId) {
      if (mode === 'main') {
        const sidekickBtn = btn('btn btn--ghost', 'Choose a Sidekick', () => {
          mode = 'sidekick';
          render();
        });
        actionRow.appendChild(sidekickBtn);

        const continueBtn = btn('btn btn--primary', 'Continue', () => {
          onConfirm(mainId!, sidekickId);
        });
        actionRow.appendChild(continueBtn);
      } else if (mode === 'sidekick' && sidekickId) {
        const continueBtn = btn('btn btn--primary', 'Continue', () => {
          onConfirm(mainId!, sidekickId);
        });
        actionRow.appendChild(continueBtn);
      }
    }
  }

  render();
  appEl.appendChild(screen);
}

function renderTeamCard(char: Character, selected: boolean, onClick: () => void): HTMLElement {
  const card = div(
    `card card--interactive team-card${selected ? ' card--selected' : ''} team-${char.team}`,
  );
  card.style.flex = '0 0 auto';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  const name = el('p', 'team-card__name', char.name);
  const role = el('p', 'team-card__role', char.role);
  const team = el('p', 'team-card__team', char.team);

  card.append(name, role, team);
  card.addEventListener('click', onClick);
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); }
  });

  return card;
}
