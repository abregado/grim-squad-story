import type { RuntimeState } from '../types/state';
import { div, el, btn, scrollToBottom } from '../utils/dom';
import {
  buildDisplayHistory,
  getNextStoryNodeIndex,
  applyChoice,
  advanceNode,
  applyMomentChoice,
  filterChoices,
} from '../engine/story-engine';
import { renderStoryNodeCard } from '../components/story-node';
import { saveSlot } from '../engine/save-manager';

export function renderNarrativeTab(
  container: HTMLElement,
  state: RuntimeState,
  onStateChange: (newState: RuntimeState) => void,
): void {
  container.innerHTML = '';

  // ── Tag row ──────────────────────────────────────────────────────────────
  const tagRow = div('tag-row');
  for (const tag of state.tags) {
    tagRow.appendChild(el('span', 'tag-chip', tag));
  }
  container.appendChild(tagRow);

  // ── Determine if the last history entry is a pending moment ───────────────
  // A moment is "pending" (interactive) only if it has available choices not yet made.
  const history = buildDisplayHistory(state);
  const lastEntry = history[history.length - 1];
  const pendingMoment = (() => {
    if (!lastEntry) return null;
    if (lastEntry.fromMomentKurzel === undefined) return null;
    if (lastEntry.chosenIndex !== undefined) return null;
    const available = filterChoices(lastEntry.node.choices, state);
    return available.length > 0 ? lastEntry : null;
  })();

  // ── Render history ────────────────────────────────────────────────────────
  for (const entry of history) {
    if (entry === pendingMoment) continue; // shown interactively below
    container.appendChild(
      renderStoryNodeCard(entry.node, state, {
        chosenIndex: entry.chosenIndex,
        interactive: false,
        callbacks: {},
      }),
    );
  }

  // ── Interactive section ───────────────────────────────────────────────────
  if (pendingMoment) {
    // Moment node with available choices
    container.appendChild(
      renderStoryNodeCard(pendingMoment.node, state, {
        interactive: true,
        callbacks: {
          onMomentChoiceMade: (choiceIndex) => {
            const newState = applyMomentChoice(state, pendingMoment.fromMomentKurzel!, choiceIndex);
            saveSlot(newState.slotIndex, newState.slot);
            onStateChange(newState);
          },
        },
      }),
    );
  } else {
    // Regular story node (or no-choice advance)
    const nextIndex = getNextStoryNodeIndex(state);
    if (nextIndex !== null) {
      const nextNode = state.story.nodes[nextIndex];
      if (nextNode?.type === 'story') {
        const availableChoices = filterChoices(nextNode.choices, state);

        container.appendChild(
          renderStoryNodeCard(nextNode, state, {
            interactive: true,
            callbacks: {
              onChoiceMade: (choiceIndex) => {
                const newState = applyChoice(state, nextIndex, choiceIndex);
                saveSlot(newState.slotIndex, newState.slot);
                onStateChange(newState);
              },
            },
          }),
        );

        // No choices available on this node — show Continue to advance
        if (availableChoices.length === 0) {
          container.appendChild(
            btn('btn btn--primary btn--wide', 'Continue', () => {
              const newState = advanceNode(state, nextIndex);
              saveSlot(newState.slotIndex, newState.slot);
              onStateChange(newState);
            }),
          );
        }
      }
    }
  }

  // ── Story complete ────────────────────────────────────────────────────────
  if (state.isComplete && !pendingMoment && getNextStoryNodeIndex(state) === null) {
    const done = div('card');
    done.innerHTML =
      '<p class="text-dim" style="text-align:center;padding:var(--gap)">The story is complete. Return to the main menu.</p>';
    container.appendChild(done);
  }

  scrollToBottom(container);
}
