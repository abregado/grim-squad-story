import type { StoryNode, Choice } from '../types/story';
import type { RuntimeState } from '../types/state';
import { div, el } from '../utils/dom';
import { filterChoices, substituteTokens } from '../engine/story-engine';

export interface StoryNodeCallbacks {
  onChoiceMade?: (choiceIndex: number) => void;
  onMomentChoiceMade?: (choiceIndex: number) => void;
}

export function renderStoryNodeCard(
  node: StoryNode,
  state: RuntimeState,
  opts: {
    chosenIndex?: number;
    interactive: boolean;
    callbacks: StoryNodeCallbacks;
  },
): HTMLElement {
  const container = div('story-node');

  const text = div('story-node__text');
  text.textContent = substituteTokens(node.text, state);
  container.appendChild(text);

  if (node.choices.length > 0) {
    const choicesContainer = div('story-node__choices');
    const available = opts.interactive ? filterChoices(node.choices, state) : node.choices;

    available.forEach((choice, rawIndex) => {
      // Find the true index in the original choices array (for history recording)
      const originalIndex = node.choices.indexOf(choice);

      if (opts.chosenIndex !== undefined) {
        // History mode: show chosen choice, hide others
        if (originalIndex === opts.chosenIndex) {
          const wrapper = div('');
          const choiceEl = renderChoiceBtn(choice, state, true, false, () => {});
          const outcome = div('outcome-text', substituteTokens(choice.outcomeText, state));
          wrapper.append(choiceEl, outcome);
          choicesContainer.appendChild(wrapper);
        }
        // Unchosen choices are not rendered once a choice has been made
      } else if (opts.interactive) {
        // Interactive mode: all available choices are clickable
        const choiceEl = renderChoiceBtn(choice, state, false, false, () => {
          if (opts.callbacks.onChoiceMade) opts.callbacks.onChoiceMade(originalIndex);
          if (opts.callbacks.onMomentChoiceMade) opts.callbacks.onMomentChoiceMade(originalIndex);
        });
        choicesContainer.appendChild(choiceEl);
      }
    });

    if (choicesContainer.hasChildNodes()) {
      container.appendChild(choicesContainer);
    }
  }

  return container;
}

function renderChoiceBtn(
  choice: Choice,
  state: RuntimeState,
  chosen: boolean,
  disabled: boolean,
  onClick: () => void,
): HTMLButtonElement {
  const b = el('button', `choice-btn${chosen ? ' choice-btn--chosen' : ''}`);
  b.disabled = disabled;

  const text = el('span', '', substituteTokens(choice.choiceText, state));
  b.appendChild(text);

  if (choice.tags.length > 0) {
    const tags = el('span', 'choice-btn__tags', `+${choice.tags.join(', +')}`);
    b.appendChild(tags);
  }

  if (!chosen && !disabled) {
    b.addEventListener('click', onClick);
  }

  return b;
}
