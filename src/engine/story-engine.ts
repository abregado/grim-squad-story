import type { Story, StoryNode, Choice, BriefingNode, Moment, AnyNode } from '../types/story';
import type { HistoryEntry, SaveSlot, RuntimeState } from '../types/state';

// ─── Token substitution ───────────────────────────────────────────────────────

export function substituteTokens(text: string, state: RuntimeState): string {
  const { character, sidekick } = state;
  return text
    .replace(/\{\{firstName\}\}/g, character.firstName)
    .replace(/\{\{lastName\}\}/g, character.lastName)
    .replace(/\{\{name\}\}/g, character.name)
    .replace(/\{\{role\}\}/g, character.role)
    .replace(/\{\{shortRole\}\}/g, character.shortRole)
    .replace(/\{\{team\}\}/g, character.team)
    .replace(/\{\{sidekickFirstName\}\}/g, sidekick?.firstName ?? '')
    .replace(/\{\{sidekickLastName\}\}/g, sidekick?.lastName ?? '')
    .replace(/\{\{sidekickName\}\}/g, sidekick?.name ?? '')
    .replace(/\{\{sidekickShortRole\}\}/g, sidekick?.shortRole ?? '');
}

// ─── Node/choice visibility filters ──────────────────────────────────────────

export function shouldSkipNode(node: StoryNode, state: RuntimeState): boolean {
  if (node.onlyForTeam && node.onlyForTeam !== state.character.team) return true;
  if (node.onlyForTag && !state.tags.has(node.onlyForTag)) return true;
  return false;
}

export function filterChoices(choices: Choice[], state: RuntimeState): Choice[] {
  return choices.filter(c => {
    if (c.teamRequired && c.teamRequired !== state.character.team) return false;
    if (c.tagRequired && !state.tags.has(c.tagRequired)) return false;
    return true;
  });
}

// ─── Briefing visibility ──────────────────────────────────────────────────────

function countContinueAfterVisited(history: HistoryEntry[], story: Story): number {
  let count = 0;
  for (const entry of history) {
    if (entry.choiceIndex === undefined) continue;
    const node = resolveHistoryNode(entry, story);
    if (!node) continue;
    const choice = node.choices[entry.choiceIndex];
    if (choice?.continueAfter) count++;
  }
  return count;
}

function getBriefingNodes(story: Story): BriefingNode[] {
  return story.nodes.filter((n): n is BriefingNode => n.type === 'briefing');
}

// ─── Moment visibility ────────────────────────────────────────────────────────

export function getVisibleMoments(briefing: BriefingNode, choseMomentKurzels: Set<string>): Moment[] {
  const unlocked = new Set<string>();
  for (const moment of briefing.moments) {
    if (moment.startsVisible) unlocked.add(moment.kurzel);
  }
  // Propagate unlockedKurzels only from moments where a choice was made
  let changed = true;
  while (changed) {
    changed = false;
    for (const moment of briefing.moments) {
      if (choseMomentKurzels.has(moment.kurzel)) {
        for (const k of moment.unlockedKurzels) {
          if (!unlocked.has(k)) { unlocked.add(k); changed = true; }
        }
      }
    }
  }
  return briefing.moments.filter(m => unlocked.has(m.kurzel));
}

// ─── Resolve history entry to its actual story node ──────────────────────────

function resolveHistoryNode(entry: HistoryEntry, story: Story): StoryNode | null {
  if (entry.fromMomentKurzel !== undefined) {
    for (const node of story.nodes) {
      if (node.type === 'briefing') {
        const moment = node.moments.find(m => m.kurzel === entry.fromMomentKurzel);
        if (moment) return moment.node;
      }
    }
    return null;
  }
  const node = story.nodes[entry.nodeIndex];
  if (node?.type === 'story') return node as StoryNode;
  return null;
}

// ─── Core state derivation ────────────────────────────────────────────────────

export function deriveState(slot: SaveSlot, story: Story, slotIndex: number): RuntimeState {
  const character = story.characters.find(c => c.id === slot.characterId)!;
  const sidekick = slot.sidekickId
    ? story.characters.find(c => c.id === slot.sidekickId)
    : undefined;

  const tags = new Set<string>();
  const visitedMomentKurzels = new Set<string>();
  const choseMomentKurzels = new Set<string>();

  for (const entry of slot.history) {
    const node = resolveHistoryNode(entry, story);

    if (entry.fromMomentKurzel !== undefined) {
      visitedMomentKurzels.add(entry.fromMomentKurzel);
      if (entry.choiceIndex !== undefined && node) {
        const choice = node.choices[entry.choiceIndex];
        if (choice) for (const tag of choice.tags) tags.add(tag);
        choseMomentKurzels.add(entry.fromMomentKurzel);
      }
    } else if (entry.choiceIndex !== undefined && node) {
      const choice = node.choices[entry.choiceIndex];
      if (choice) for (const tag of choice.tags) tags.add(tag);
    }
  }

  const continueAfterCount = countContinueAfterVisited(slot.history, story);
  const briefingVisible = continueAfterCount % 2 === 1;
  const briefingIndex = briefingVisible ? Math.ceil(continueAfterCount / 2) - 1 : -1;
  const briefingNodes = getBriefingNodes(story);
  const currentBriefing = briefingIndex >= 0 ? (briefingNodes[briefingIndex] ?? null) : null;

  const visibleMomentKurzels = new Set<string>();
  if (currentBriefing) {
    for (const m of getVisibleMoments(currentBriefing, choseMomentKurzels)) {
      visibleMomentKurzels.add(m.kurzel);
    }
  }

  // Story is complete when we're past the last story node with no active briefing
  const lastStoryNodeIndex = Math.max(
    ...story.nodes.map((n, i) => (n.type === 'story' ? i : -1))
  );
  const lastRegularEntry = [...slot.history].reverse().find(e => e.fromMomentKurzel === undefined);
  const isComplete =
    !briefingVisible &&
    lastRegularEntry !== undefined &&
    lastRegularEntry.nodeIndex >= lastStoryNodeIndex;

  return {
    slotIndex,
    slot,
    story,
    character,
    sidekick,
    tags,
    visitedMomentKurzels,
    choseMomentKurzels,
    visibleMomentKurzels,
    briefingVisible,
    currentBriefing,
    isComplete,
  };
}

// ─── Next story node to show ──────────────────────────────────────────────────

export function getNextStoryNodeIndex(state: RuntimeState): number | null {
  const { story, slot } = state;

  const lastRegularEntry = [...slot.history].reverse().find(e => e.fromMomentKurzel === undefined);
  const afterIndex = lastRegularEntry?.nodeIndex ?? -1;

  const continueAfterCount = countContinueAfterVisited(slot.history, story);
  let briefingsSeen = 0;

  for (let i = afterIndex + 1; i < story.nodes.length; i++) {
    const node = story.nodes[i];
    if (node.type === 'briefing') {
      briefingsSeen++;
      // Block advancing past this briefing until it has been completed
      // Briefing n is complete when continueAfterCount >= 2*n
      if (continueAfterCount < briefingsSeen * 2) return null;
      continue;
    }
    if (shouldSkipNode(node, state)) continue;
    return i;
  }
  return null;
}

// ─── State mutation helpers ───────────────────────────────────────────────────

function withHistory(state: RuntimeState, history: HistoryEntry[]): RuntimeState {
  return deriveState({ ...state.slot, history }, state.story, state.slotIndex);
}

export function applyChoice(
  state: RuntimeState,
  nodeIndex: number,
  choiceIndex: number,
): RuntimeState {
  return withHistory(state, [
    ...state.slot.history,
    { nodeIndex, choiceIndex },
  ]);
}

// Advance past a node that has no choices (or no available choices after filtering)
export function advanceNode(state: RuntimeState, nodeIndex: number): RuntimeState {
  return withHistory(state, [
    ...state.slot.history,
    { nodeIndex },
  ]);
}

export function visitMoment(state: RuntimeState, kurzel: string): RuntimeState {
  return withHistory(state, [
    ...state.slot.history,
    { nodeIndex: -1, fromMomentKurzel: kurzel },
  ]);
}

export function applyMomentChoice(
  state: RuntimeState,
  kurzel: string,
  choiceIndex: number,
): RuntimeState {
  // Replace the last history entry (the "visited" entry for this moment) with one that includes the choice
  const history = [...state.slot.history];
  const last = history[history.length - 1];
  if (last?.fromMomentKurzel === kurzel && last.choiceIndex === undefined) {
    history[history.length - 1] = { ...last, choiceIndex };
  } else {
    history.push({ nodeIndex: -1, fromMomentKurzel: kurzel, choiceIndex });
  }
  return withHistory(state, history);
}

export function undoLast(state: RuntimeState): RuntimeState {
  if (state.slot.history.length === 0) return state;
  return withHistory(state, state.slot.history.slice(0, -1));
}

// ─── Build display history for narrative tab ──────────────────────────────────

export interface DisplayEntry {
  node: StoryNode;
  chosenIndex?: number;
  fromMomentKurzel?: string;
}

export function buildDisplayHistory(state: RuntimeState): DisplayEntry[] {
  const result: DisplayEntry[] = [];
  for (const entry of state.slot.history) {
    const node = resolveHistoryNode(entry, state.story);
    if (!node) continue;
    result.push({
      node,
      chosenIndex: entry.choiceIndex,
      fromMomentKurzel: entry.fromMomentKurzel,
    });
  }
  return result;
}
