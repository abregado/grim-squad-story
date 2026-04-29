import type { RuntimeState } from '../types/state';
import { div } from '../utils/dom';
import { getVisibleMoments, visitMoment } from '../engine/story-engine';
import { renderMomentCard } from '../components/moment-card';
import { saveSlot } from '../engine/save-manager';

export function renderMomentsTab(
  container: HTMLElement,
  state: RuntimeState,
  onMomentVisited: (newState: RuntimeState) => void,
): void {
  container.innerHTML = '';

  const briefing = state.currentBriefing;
  if (!briefing) {
    container.appendChild(div('text-dim', 'No active moments.'));
    return;
  }

  const visibleMoments = getVisibleMoments(briefing, state.choseMomentKurzels);

  if (visibleMoments.length === 0) {
    container.appendChild(div('text-dim', 'No moments are available yet.'));
    return;
  }

  const grid = div('');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(260px, 1fr))';
  grid.style.gap = 'var(--gap)';

  for (const moment of visibleMoments) {
    const visited = state.visitedMomentKurzels.has(moment.kurzel);
    const card = renderMomentCard(moment, visited, (kurzel: string) => {
      const newState = visitMoment(state, kurzel);
      saveSlot(newState.slotIndex, newState.slot);
      onMomentVisited(newState);
    });
    grid.appendChild(card);
  }

  container.appendChild(grid);
}
