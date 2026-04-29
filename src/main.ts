import './styles/main.css';
import './styles/theme.css';
import './styles/components.css';
import { registerServiceWorker } from './pwa';
import type { Screen, SaveSlot } from './types/state';
import { getStoryById } from './data/stories';
import { loadSlot, saveSlot } from './engine/save-manager';
import { deriveState } from './engine/story-engine';
import { mountMainMenu } from './screens/main-menu';
import { mountStorySelect } from './screens/story-select';
import { mountTeamSelect } from './screens/team-select';
import { mountGameScreen } from './screens/game-screen';

registerServiceWorker();

const app = document.getElementById('app')!;
let currentScreen: Screen = { name: 'main-menu' };

function navigate(screen: Screen): void {
  currentScreen = screen;
  renderScreen();
}

function renderScreen(): void {
  const s = currentScreen;

  if (s.name === 'main-menu') {
    mountMainMenu(
      app,
      (slotIndex) => navigate({ name: 'story-select', slotIndex }),
      (slotIndex, slot) => continueGame(slotIndex, slot),
    );
  }

  else if (s.name === 'story-select') {
    mountStorySelect(
      app,
      s.slotIndex,
      () => navigate({ name: 'main-menu' }),
      (storyId) => navigate({ name: 'team-select', slotIndex: s.slotIndex, storyId }),
    );
  }

  else if (s.name === 'team-select') {
    const story = getStoryById(s.storyId);
    if (!story) { navigate({ name: 'main-menu' }); return; }

    mountTeamSelect(
      app,
      story,
      () => navigate({ name: 'story-select', slotIndex: s.slotIndex }),
      (characterId, sidekickId) => startNewGame(s.slotIndex, s.storyId, characterId, sidekickId),
    );
  }

  else if (s.name === 'intro' || s.name === 'game') {
    mountGameScreen(
      app,
      s.state,
      () => navigate({ name: 'main-menu' }),
    );
  }
}

function startNewGame(
  slotIndex: number,
  storyId: string,
  characterId: string,
  sidekickId?: string,
): void {
  const story = getStoryById(storyId);
  if (!story) return;

  const slot: SaveSlot = { storyId, characterId, sidekickId, history: [] };
  saveSlot(slotIndex, slot);

  const state = deriveState(slot, story, slotIndex);
  navigate({ name: 'intro', state });
}

function continueGame(slotIndex: number, slot: SaveSlot): void {
  const story = getStoryById(slot.storyId);
  if (!story) { navigate({ name: 'main-menu' }); return; }

  const savedSlot = loadSlot(slotIndex) ?? slot;
  const state = deriveState(savedSlot, story, slotIndex);
  navigate({ name: 'game', state });
}

// Boot
renderScreen();
