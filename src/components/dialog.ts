import { div, el, btn } from '../utils/dom';

export function showConfirmDialog(opts: {
  title: string;
  body: string;
  confirmLabel: string;
  confirmClass?: string;
  onConfirm: () => void;
}): void {
  const backdrop = div('dialog-backdrop');

  const dialog = div('dialog');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');

  const title = el('h2', 'dialog__title', opts.title);
  const body = div('dialog__body', opts.body);
  const actions = div('dialog__actions');

  const cancelBtn = btn('btn btn--ghost', 'Cancel', () => backdrop.remove());
  const confirmBtn = btn(
    `btn ${opts.confirmClass ?? 'btn--danger'}`,
    opts.confirmLabel,
    () => { backdrop.remove(); opts.onConfirm(); },
  );

  actions.append(cancelBtn, confirmBtn);
  dialog.append(title, body, actions);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);

  // Trap focus on confirm button
  confirmBtn.focus();

  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) backdrop.remove();
  });

  backdrop.addEventListener('keydown', e => {
    if (e.key === 'Escape') backdrop.remove();
  });
}
