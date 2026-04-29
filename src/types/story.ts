export interface Character {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  role: string;
  shortRole: string;
  team: string;
  imageLink: string;
  sidekickOnly: boolean;
}

export interface Choice {
  choiceText: string;
  outcomeText: string;
  tags: string[];
  continueAfter?: boolean;
  teamRequired?: string;
  tagRequired?: string;
}

export interface StoryNode {
  type: 'story';
  text: string;
  choices: Choice[];
  styleClass?: string;
  onlyForTeam?: string;
  onlyForTag?: string;
}

export type BriefingSectionType = 'text' | 'image' | 'table';

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface BriefingSection {
  title: string;
  tagRequired?: string;
  type: BriefingSectionType;
  content: string | TableData;
}

export interface Moment {
  kurzel: string;
  triggerText: string;
  node: StoryNode;
  startsVisible: boolean;
  unlockedKurzels: string[];
  styleClass?: string;
}

export interface BriefingNode {
  type: 'briefing';
  name: string;
  sections: BriefingSection[];
  moments: Moment[];
  styleClass?: string;
}

export type AnyNode = StoryNode | BriefingNode;

export interface Story {
  id: string;
  name: string;
  blurb: string;
  characters: Character[];
  nodes: AnyNode[];
}
