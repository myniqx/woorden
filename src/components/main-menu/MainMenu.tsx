import { useState } from 'preact/hooks';
import { Target, BookOpen, FileText, Layers, Pin, ListFilter, PenLine, GitBranch, MessageCircle, MessageCircleQuestion, FileEdit, Sparkles } from 'lucide-preact';
import type { QuizType, QuizMode } from '../../types';
import { useLanguage } from '../../hooks';
import { getSelectedWordCount, getAvailableLevels, getChunkCount, getChunkWordCount, getLevelWordCount, isChunkEnabled } from '../../services/words';
import { getPinnedWordCount, MIN_PINS_FOR_QUIZ, canPinInQuizType, getTypeFilter } from '../../services/storage';
import { canFilterQuizType } from '../../services/typeFilter';
import { WordPoolModal } from './WordPoolModal';
import { TypeFilterModal } from './TypeFilterModal';
import { SupportButton } from '../SupportButton';
import { Badge } from '../commons';
import { LanguageKeys } from '@/locales';

interface MainMenuProps {
  onStartQuiz: (quizType: QuizType, mode?: QuizMode) => void;
  onOpenChangelog: () => void;
  onOpenAIChat: () => void;
  onOpenQA: () => void;
  onOpenWriting: () => void;
  hasNewChangelog: boolean;
}

interface QuizTypeCard {
  type: QuizType;
  icon: typeof Target;
  color: string;
}

const quizTypes: QuizTypeCard[] = [
  { type: 'nativeToDutch', icon: Target, color: '#ff6b35' },
  { type: 'dutchToNative', icon: BookOpen, color: '#4caf50' },
  { type: 'article', icon: FileText, color: '#2196f3' },
  { type: 'nativeToDutch_write', icon: PenLine, color: '#9c27b0' },
  { type: 'verbForms', icon: GitBranch, color: '#00bcd4' },
];

const quizTitle = (t: LanguageKeys, type: QuizType): string => ({
  nativeToDutch: t.quiz.nativeToDutch.title,
  dutchToNative: t.quiz.dutchToNative.title,
  article: t.quiz.article.title,
  nativeToDutch_write: t.quiz.write.title,
  verbForms: t.quiz.verbForms.title,
}[type]);

const quizDesc = (t: LanguageKeys, type: QuizType): string => ({
  nativeToDutch: t.quiz.nativeToDutch.desc,
  dutchToNative: t.quiz.dutchToNative.desc,
  article: t.quiz.article.desc,
  nativeToDutch_write: t.quiz.write.desc,
  verbForms: t.quiz.verbForms.desc,
}[type]);

export function MainMenu({ onStartQuiz, onOpenChangelog, onOpenAIChat, onOpenQA, onOpenWriting, hasNewChangelog }: MainMenuProps) {
  const { t, merge } = useLanguage();
  const [showWordPool, setShowWordPool] = useState(false);
  const [filterQuizType, setFilterQuizType] = useState<QuizType | null>(null);
  const [, forceUpdate] = useState(0);

  const selectedCount = getSelectedWordCount();

  const levelBadges = getAvailableLevels().map(level => {
    const total = getLevelWordCount(level);
    const chunkCount = getChunkCount(level);
    let selected = 0;
    for (let i = 0; i < chunkCount; i++) {
      if (isChunkEnabled(level, i)) selected += getChunkWordCount(level, i);
    }
    return { level, selected, total };
  });

  const handleFilterSaved = () => {
    setFilterQuizType(null);
    forceUpdate(n => n + 1);
  };

  const handleWordPoolClose = () => {
    setShowWordPool(false);
    forceUpdate(n => n + 1);
  };

  return (
    <div class="flex-1 flex flex-col gap-4 py-6 fade-in">
      <button
        class="flex items-center gap-4 px-6 py-4 bg-surface border border-border rounded-lg cursor-pointer text-left text-primary transition-all duration-(--transition-normal) hover:border-primary hover:bg-primary-light"
        onClick={() => setShowWordPool(true)}
      >
        <Layers size={20} />
        <div class="flex flex-col gap-0.5">
          <span class="text-base font-semibold text-text-primary">{t.wordPool.title}</span>
          <span class="text-sm text-text-secondary">
            {merge(t.wordPool.desc, { count: selectedCount })}
          </span>
          <div class="flex flex-wrap gap-1 mt-1">
            {levelBadges.map(({ level, selected, total }) => {
              const muted = selected === 0;
              return (
                <span key={level} class={`inline-flex items-center text-xs rounded-full overflow-hidden border ${muted ? 'border-border' : 'border-[color-mix(in_srgb,var(--color-primary)_30%,transparent)]'}`}>
                  <span class={`font-bold w-8 text-right px-1.5 py-0.5 ${muted ? 'bg-text-muted text-surface' : 'bg-primary text-white'}`}>{level}</span>
                  <span class={`px-1.75 py-0.5 ${muted ? 'bg-surface-elevated text-text-muted' : 'bg-primary-light text-primary'}`}>{selected}/{total}</span>
                </span>
              );
            })}
          </div>
        </div>
      </button>

      <div class="flex flex-col gap-4">
        {quizTypes.map(({ type, icon: Icon, color }) => {
          const canHavePin = canPinInQuizType(type);
          const pinCount = canHavePin ? getPinnedWordCount(type) : 0;
          const canStartPinnedQuiz = pinCount >= MIN_PINS_FOR_QUIZ;
          const pinsNeeded = MIN_PINS_FOR_QUIZ - pinCount;

          const canFilter = canFilterQuizType(type);
          const filterGroups = canFilter ? getTypeFilter(type) : [];
          const filterCount = filterGroups.length;
          const isFiltered = filterCount > 0;
          const filterTypesLabel = filterGroups.map(g => t.typeFilter.groups[g]).join(', ');

          // Corner radii so main card, filter segment and pinned row read as one block
          const mainRadius = [
            'rounded-tl-xl',
            canFilter ? 'rounded-tr-sm' : 'rounded-tr-xl',
            canFilter || canHavePin ? 'rounded-br-sm' : 'rounded-br-xl',
            canHavePin ? 'rounded-bl-sm' : 'rounded-bl-xl',
          ].join(' ');
          const filterRadius = `rounded-tl-sm rounded-bl-sm rounded-tr-xl ${canHavePin ? 'rounded-br-sm' : 'rounded-br-xl'}`;

          return (
            <div key={type} class="flex flex-col gap-1">
              <div class="flex gap-1">
                <button
                  class={`group flex-1 min-w-0 flex items-center gap-6 p-6 bg-surface border border-border ${mainRadius} cursor-pointer text-left transition-all duration-(--transition-normal) hover:shadow-md hover:-translate-y-0.5 active:translate-y-0`}
                  style={{ '--card-color': color } as any}
                  onClick={() => onStartQuiz(type, 'normal')}
                >
                  <div class="flex items-center justify-center w-14 h-14 rounded-lg bg-primary-light text-(--card-color,var(--color-primary)) shrink-0 transition-colors duration-(--transition-normal) group-hover:bg-(--card-color,var(--color-primary)) group-hover:text-white">
                    <Icon size={32} />
                  </div>
                  <div class="flex-1 min-w-0">
                    <h2 class="text-lg font-semibold text-text-primary mb-1">{quizTitle(t, type)}</h2>
                    <p class="text-sm text-text-secondary leading-snug">{quizDesc(t, type)}</p>
                  </div>
                </button>

                {canFilter && (
                  <button
                    class={`flex flex-col items-center justify-center gap-1 w-16 shrink-0 border ${filterRadius} cursor-pointer transition-all duration-(--transition-normal) ${isFiltered ? 'bg-(--card-color) border-(--card-color) text-white hover:brightness-110' : 'bg-surface border-border text-text-secondary hover:border-(--card-color) hover:text-(--card-color)'}`}
                    style={{ '--card-color': color } as any}
                    onClick={() => setFilterQuizType(type)}
                    aria-label={t.typeFilter.button}
                    title={t.typeFilter.button}
                  >
                    <ListFilter size={22} />
                    {isFiltered && <span class="text-xs font-semibold leading-none">{filterCount}</span>}
                  </button>
                )}
              </div>

              {canHavePin && (
                <button
                  class={`flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-[var(--radius-sm)_var(--radius-sm)_var(--radius-xl)_var(--radius-xl)] cursor-pointer text-left text-(--card-color,var(--color-primary)) transition-all duration-(--transition-normal) hover:not-disabled:border-(--card-color,var(--color-primary)) hover:not-disabled:bg-surface-elevated disabled:opacity-60 disabled:cursor-not-allowed disabled:text-text-secondary`}
                  onClick={() => canStartPinnedQuiz && onStartQuiz(type, 'pinned')}
                  disabled={!canStartPinnedQuiz}
                  style={{ '--card-color': color } as any}
                >
                  <Pin size={18} />
                  <div class="flex flex-col gap-0.5 flex-1">
                    <span class="text-sm font-semibold text-text-primary">{t.wordList.pinnedWords}</span>
                    <span class="text-xs text-text-secondary">
                      {canStartPinnedQuiz
                        ? isFiltered
                          ? merge(t.wordList.pinnedWordsDescFiltered, { count: pinCount, types: filterTypesLabel })
                          : merge(t.wordList.pinnedWordsDesc, { count: pinCount })
                        : isFiltered
                          ? merge(t.wordList.pinnedWordsDisabledFiltered, { count: pinsNeeded, types: filterTypesLabel })
                          : merge(t.wordList.pinnedWordsDisabled, { count: pinsNeeded })}
                    </span>
                  </div>
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div class="flex flex-col gap-1">
        <button
          class="flex items-center gap-4 px-6 py-4 bg-surface border border-border rounded-[var(--radius-xl)_var(--radius-xl)_var(--radius-sm)_var(--radius-sm)] cursor-pointer text-left transition-all duration-(--transition-normal) hover:border-primary hover:bg-primary-light"
          onClick={onOpenAIChat}
        >
          <div class="flex items-center justify-center w-14 h-14 rounded-lg bg-primary-light text-primary shrink-0">
            <MessageCircle size={32} />
          </div>
          <div class="flex-1 min-w-0">
            <h2 class="flex items-center gap-1.5 text-lg font-semibold text-text-primary mb-1">
              {t.chat.title}
              <Badge color="primary" size="sm" icon={Sparkles}>AI</Badge>
            </h2>
            <p class="text-sm text-text-secondary leading-snug">{t.chat.subtitle}</p>
          </div>
        </button>

        <button
          class="flex items-center gap-4 px-6 py-4 bg-surface border border-border rounded-sm cursor-pointer text-left transition-all duration-(--transition-normal) hover:border-primary hover:bg-primary-light"
          onClick={onOpenQA}
        >
          <div class="flex items-center justify-center w-14 h-14 rounded-lg bg-primary-light text-primary shrink-0">
            <MessageCircleQuestion size={32} />
          </div>
          <div class="flex-1 min-w-0">
            <h2 class="flex items-center gap-1.5 text-lg font-semibold text-text-primary mb-1">
              {t.qa.title}
              <Badge color="primary" size="sm" icon={Sparkles}>AI</Badge>
            </h2>
            <p class="text-sm text-text-secondary leading-snug">{t.qa.subtitle}</p>
          </div>
        </button>

        <button
          class="flex items-center gap-4 px-6 py-4 bg-surface border border-border rounded-[var(--radius-sm)_var(--radius-sm)_var(--radius-xl)_var(--radius-xl)] cursor-pointer text-left transition-all duration-(--transition-normal) hover:border-primary hover:bg-primary-light"
          onClick={onOpenWriting}
        >
          <div class="flex items-center justify-center w-14 h-14 rounded-lg bg-primary-light text-primary shrink-0">
            <FileEdit size={32} />
          </div>
          <div class="flex-1 min-w-0">
            <h2 class="flex items-center gap-1.5 text-lg font-semibold text-text-primary mb-1">
              {t.writing.title}
              <Badge color="primary" size="sm" icon={Sparkles}>AI</Badge>
            </h2>
            <p class="text-sm text-text-secondary leading-snug">{t.writing.subtitle}</p>
          </div>
        </button>
      </div>

      <SupportButton />

      <button
        class={`flex items-center justify-center gap-1 w-full px-4 py-2 bg-none border rounded-md text-sm cursor-pointer transition-[color,border-color] duration-(--transition-fast) ${hasNewChangelog ? 'border-primary text-primary changelog-glow' : 'border-border text-text-muted hover:text-text-secondary hover:border-text-muted'}`}
        onClick={onOpenChangelog}
      >
        <span>Changelog</span>
        {hasNewChangelog && <Badge dot />}
      </button>

      {filterQuizType && (
        <TypeFilterModal
          quizType={filterQuizType}
          title={quizTitle(t, filterQuizType)}
          onClose={() => setFilterQuizType(null)}
          onSaved={handleFilterSaved}
        />
      )}

      {showWordPool && (
        <WordPoolModal onClose={handleWordPoolClose} />
      )}
    </div>
  );
}
