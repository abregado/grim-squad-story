import type { SaveSlot } from '../types/state';
import { div, el, btn, clearEl } from '../utils/dom';
import { loadAllSlots, deleteSlot, SLOT_COUNT } from '../engine/save-manager';
import { getStoryById } from '../data/stories';
import { showConfirmDialog } from '../components/dialog';

export function mountMainMenu(
  appEl: HTMLElement,
  onNewGame: (slotIndex: number) => void,
  onContinue: (slotIndex: number, slot: SaveSlot) => void,
): void {
  clearEl(appEl);
  appEl.className = '';

  const screen = div('screen');

  const header = div('screen-header');
  const title = el('h1', 'screen-header__title', 'Grim Squad Story');
  header.appendChild(title);
  screen.appendChild(header);

  const slotsContainer = div('');
  slotsContainer.style.display = 'flex';
  slotsContainer.style.flexDirection = 'column';
  slotsContainer.style.gap = 'var(--gap)';

  function renderSlots(): void {
    clearEl(slotsContainer);
    const slots = loadAllSlots();

    for (let i = 0; i < SLOT_COUNT; i++) {
      const slot = slots[i];
      const slotEl = renderSlot(i, slot, () => {
        // After delete, re-render
        renderSlots();
      }, onNewGame, onContinue);
      slotsContainer.appendChild(slotEl);
    }
  }

  renderSlots();
  screen.appendChild(slotsContainer);
  appEl.appendChild(screen);
}

function renderSlot(
  index: number,
  slot: SaveSlot | null,
  onDeleted: () => void,
  onNewGame: (i: number) => void,
  onContinue: (i: number, slot: SaveSlot) => void,
): HTMLElement {
  const wrapper = div('save-slot');

  if (!slot) {
    const card = btn('card card--interactive card--empty', '+', () => onNewGame(index));
    card.title = `Start new game in slot ${index + 1}`;
    card.style.minHeight = '120px';
    card.style.fontSize = 'var(--text-2xl)';
    wrapper.appendChild(card);
    return wrapper;
  }

  const story = getStoryById(slot.storyId);
  const character = story?.characters.find(c => c.id === slot.characterId);

  const card = div('card card--interactive blurb-card');
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  const slotLabel = el('p', 'text-sm text-dim', `Slot ${index + 1}`);

  const titleEl = el('p', 'blurb-card__title', story?.name ?? 'Unknown Story');

  const meta = div('save-slot__meta');
  if (character) {
    meta.textContent = `${character.name} · ${character.role}`;
  }
  meta.textContent += ` · ${slot.history.length} events`;

  card.append(slotLabel, titleEl, meta);
  card.addEventListener('click', () => onContinue(index, slot));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onContinue(index, slot); }
  });

  const deleteBtn = btn('btn btn--danger btn--sm', 'Delete Save', () => {
    showConfirmDialog({
      title: 'Delete Save?',
      body: `This will permanently delete slot ${index + 1}. This cannot be undone.`,
      confirmLabel: 'Delete',
      confirmClass: 'btn--danger',
      onConfirm: () => {
        deleteSlot(index);
        onDeleted();
      },
    });
  });

  wrapper.append(card, deleteBtn);
  return wrapper;
}
