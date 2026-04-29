import type { SaveSlot } from '../types/state';

const KEY_PREFIX = 'grim-squad-save-';
const SLOT_COUNT = 3;

export function loadSlot(index: number): SaveSlot | null {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}${index}`);
    if (!raw) return null;
    return JSON.parse(raw) as SaveSlot;
  } catch {
    return null;
  }
}

export function saveSlot(index: number, slot: SaveSlot): void {
  localStorage.setItem(`${KEY_PREFIX}${index}`, JSON.stringify(slot));
}

export function deleteSlot(index: number): void {
  localStorage.removeItem(`${KEY_PREFIX}${index}`);
}

export function loadAllSlots(): (SaveSlot | null)[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => loadSlot(i));
}

export { SLOT_COUNT };
