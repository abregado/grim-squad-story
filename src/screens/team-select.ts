import type { Character, Story } from '../types/story';
import { div, el, btn, clearEl } from '../utils/dom';

type SelectionMode = 'main' | 'sidekick';

const CARD_GAP        = 4;
const MAX_NARROW      = 48;
const MIN_NARROW      = 16;
const MIN_SELECTED    = 80;
const NATURAL_SELECTED = 200;

function computeWidths(containerWidth: number, N: number): { narrow: number; selected: number } {
  if (N <= 1) return { narrow: 0, selected: containerWidth };
  const gaps = (N - 1) * CARD_GAP;
  if (NATURAL_SELECTED + (N - 1) * MAX_NARROW + gaps <= containerWidth) {
    return { narrow: MAX_NARROW, selected: NATURAL_SELECTED };
  }
  const available = containerWidth - gaps;
  let selected = Math.floor(available * 0.55);
  let narrow   = Math.floor((available - selected) / (N - 1));
  if (narrow < MIN_NARROW) {
    narrow   = MIN_NARROW;
    selected = Math.max(MIN_SELECTED, available - (N - 1) * narrow);
  }
  return { narrow, selected };
}

export function mountTeamSelect(
  appEl: HTMLElement,
  story: Story,
  onBack: () => void,
  onConfirm: (characterId: string, sidekickId?: string) => void,
): void {
  clearEl(appEl);
  appEl.className = '';

  const screen = div('screen screen--squad');
  appEl.appendChild(screen); // attach before render so clientWidth is valid

  let mode: SelectionMode = 'main';
  let mainId: string | undefined;
  let sidekickId: string | undefined;
  let mainCharIdx    = 0;
  let sidekickCharIdx = 0;

  const header = div('screen-header');
  header.append(
    btn('btn btn--ghost btn--sm', '← Back', () => {
      if (mode === 'sidekick') { mode = 'main'; renderScreen(); }
      else onBack();
    }),
    el('h2', 'screen-header__title', 'Choose Your Squad'),
  );
  screen.appendChild(header);

  const subtitle = el('p', 'text-dim text-sm squad-subtitle', '');
  screen.appendChild(subtitle);

  const cardArea = div('squad-area');
  screen.appendChild(cardArea);

  const footer = div('team-screen-footer');
  screen.appendChild(footer);

  // ── Carousel builder ────────────────────────────────────────────────────────

  function buildCompact(
    characters: Character[],
    selectedIdx: number,
    protagonistIdx: number | null,
    onSelect: (char: Character, displayIdx: number) => void,
  ): { track: HTMLElement; applyWidths: (cw: number) => void } {
    const track    = div('squad-track');
    const cardEls: HTMLElement[] = [];
    let currentIdx = selectedIdx;

    function applyWidths(cw: number): void {
      const { narrow, selected } = computeWidths(cw, characters.length);
      cardEls.forEach((card, i) => {
        card.style.flexBasis = (i === currentIdx ? selected : narrow) + 'px';
      });
    }

    function selectCard(i: number): void {
      if (i === currentIdx) return;
      if (protagonistIdx !== null && i === protagonistIdx) return;
      currentIdx = i;
      cardEls.forEach((card, ci) => {
        const isSel  = ci === currentIdx;
        const isProt = protagonistIdx !== null && ci === protagonistIdx;
        card.classList.toggle('squad-card--selected',    isSel);
        card.classList.toggle('squad-card--protagonist', !isSel && isProt);
        card.classList.toggle('squad-card--unselected',  !isSel && !isProt);
      });
      applyWidths(track.parentElement?.clientWidth ?? cardArea.clientWidth);
      onSelect(characters[i], i);
    }

    characters.forEach((char, i) => {
      const isProt = protagonistIdx !== null && i === protagonistIdx;
      const isSel  = i === selectedIdx;
      const card   = div(`squad-card team-${char.team}`);

      if (isSel)       card.classList.add('squad-card--selected');
      else if (isProt) card.classList.add('squad-card--protagonist');
      else             card.classList.add('squad-card--unselected');

      if (char.imageLink) {
        card.style.backgroundImage = `url(${JSON.stringify(char.imageLink)})`;
      }

      const content = div('squad-card__content');
      content.append(
        el('p', 'squad-card__name', char.name),
        el('p', 'squad-card__role', char.role),
        el('p', 'squad-card__team', char.team),
      );
      card.appendChild(content);

      if (!isProt) {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.addEventListener('click', () => selectCard(i));
        card.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCard(i); }
        });
      }

      cardEls.push(card);
      track.appendChild(card);
    });

    return { track, applyWidths };
  }

  // ── Footer ──────────────────────────────────────────────────────────────────

  function renderFooter(): void {
    clearEl(footer);
    if (mode === 'main') {
      footer.append(
        btn('btn btn--ghost btn--wide', 'Choose a Sidekick', () => {
          mode = 'sidekick';
          sidekickCharIdx = 0;
          renderScreen();
        }),
        btn('btn btn--primary btn--wide', 'Continue', () => {
          onConfirm(mainId!, sidekickId);
        }),
      );
    } else {
      footer.appendChild(
        btn('btn btn--primary btn--wide', 'Confirm Sidekick', () => {
          onConfirm(mainId!, sidekickId);
        }),
      );
    }
  }

  // ── Screen render ───────────────────────────────────────────────────────────

  function renderScreen(): void {
    subtitle.textContent = mode === 'main'
      ? 'Select your lead character.'
      : 'Select a sidekick.';

    clearEl(cardArea);

    let displayChars:   Character[];
    let selectedIdx:    number;
    let protagonistIdx: number | null = null;

    if (mode === 'main') {
      displayChars = story.characters.filter(c => !c.sidekickOnly);
      selectedIdx  = Math.min(mainCharIdx, displayChars.length - 1);
      mainId       = displayChars[selectedIdx].id;
      mainCharIdx  = selectedIdx;
    } else {
      const protagonist = story.characters.find(c => c.id === mainId)!;
      const others      = story.characters.filter(c => c.id !== mainId);
      displayChars  = [protagonist, ...others];
      protagonistIdx = 0;
      const sidekickIdxInOthers = Math.min(sidekickCharIdx, others.length - 1);
      selectedIdx   = sidekickIdxInOthers + 1; // +1 for protagonist at [0]
      sidekickId    = displayChars[selectedIdx].id;
      sidekickCharIdx = sidekickIdxInOthers;
    }

    const { track, applyWidths } = buildCompact(
      displayChars,
      selectedIdx,
      protagonistIdx,
      (char, displayIdx) => {
        if (mode === 'main') {
          mainId      = char.id;
          mainCharIdx = displayIdx;
        } else {
          sidekickId      = char.id;
          sidekickCharIdx = displayIdx - 1;
        }
        renderFooter();
      },
    );

    cardArea.appendChild(track);
    applyWidths(cardArea.clientWidth); // synchronous — screen is already in DOM
    renderFooter();
  }

  renderScreen();
}
