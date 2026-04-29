import type { Moment } from '../types/story';
import { div, el } from '../utils/dom';

export function renderMomentCard(
  moment: Moment,
  visited: boolean,
  onClick: (kurzel: string) => void,
): HTMLElement {
  const card = div(`moment-card${visited ? ' moment-card--visited' : ''}`);
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', visited ? '-1' : '0');

  const kurzelEl = div('moment-card__kurzel', moment.kurzel);
  const textEl = div('moment-card__text', moment.triggerText);

  if (moment.styleClass) card.classList.add(`style-${moment.styleClass}`);

  card.append(kurzelEl, textEl);

  if (!visited) {
    card.addEventListener('click', () => onClick(moment.kurzel));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick(moment.kurzel);
      }
    });
  }

  return card;
}
