import type { WordType, WordTypeGroup } from '../types';

// Quiz types whose question pool can be narrowed by word type
const TYPE_FILTER_QUIZ_TYPES = ['nativeToDutch', 'dutchToNative'];

export const TYPE_FILTER_GROUPS: WordTypeGroup[] = ['noun', 'verb', 'adj', 'adv', 'other'];

// A filter is only valid when it leaves at least this many words (enough for 5 options)
export const MIN_WORDS_FOR_TYPE_FILTER = 5;

export function canFilterQuizType(quizType: string): boolean {
  return TYPE_FILTER_QUIZ_TYPES.includes(quizType);
}

export function getWordTypeGroup(type: WordType): WordTypeGroup {
  switch (type) {
    case 'noun':
    case 'verb':
    case 'adj':
    case 'adv':
      return type;
    default:
      // Small types (pron, prep, conj, phrase, num) are grouped together
      return 'other';
  }
}

// Empty group list means "no filter"
export function filterByTypeGroups<T extends { type: WordType }>(list: T[], groups: WordTypeGroup[]): T[] {
  if (groups.length === 0) return list;
  return list.filter(w => groups.includes(getWordTypeGroup(w.type)));
}
