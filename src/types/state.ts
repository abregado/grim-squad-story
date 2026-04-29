import type { Character, Story, BriefingNode } from './story';

export interface HistoryEntry {
  nodeIndex: number;
  choiceIndex?: number;
  fromMomentKurzel?: string;
}

export interface SaveSlot {
  storyId: string;
  characterId: string;
  sidekickId?: string;
  history: HistoryEntry[];
}

export interface RuntimeState {
  slotIndex: number;
  slot: SaveSlot;
  story: Story;
  character: Character;
  sidekick?: Character;
  tags: Set<string>;
  visitedMomentKurzels: Set<string>;  // moments whose card was clicked (for UI greying)
  choseMomentKurzels: Set<string>;    // moments where a choice was made (for unlockedKurzels)
  visibleMomentKurzels: Set<string>;
  briefingVisible: boolean;
  currentBriefing: BriefingNode | null;
  isComplete: boolean;
}

export type Screen =
  | { name: 'main-menu' }
  | { name: 'story-select'; slotIndex: number }
  | { name: 'team-select'; slotIndex: number; storyId: string }
  | { name: 'intro'; state: RuntimeState }
  | { name: 'game'; state: RuntimeState };
