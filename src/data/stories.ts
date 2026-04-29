import type { Story } from '../types/story';
import sampleStory from './sample-story.json';

export const STORIES: Story[] = [sampleStory as unknown as Story];

export function getStoryById(id: string): Story | null {
  return STORIES.find(s => s.id === id) ?? null;
}
