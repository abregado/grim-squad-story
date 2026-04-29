export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  textContent?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (textContent !== undefined) e.textContent = textContent;
  return e;
}

export function div(className?: string, textContent?: string): HTMLDivElement {
  return el('div', className, textContent);
}

export function btn(
  className: string,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const b = el('button', className, label);
  b.addEventListener('click', onClick);
  return b;
}

export function clearEl(container: HTMLElement): void {
  while (container.firstChild) container.removeChild(container.firstChild);
}

export function scrollToBottom(container: HTMLElement): void {
  container.scrollTop = container.scrollHeight;
}
