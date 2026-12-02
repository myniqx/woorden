import { useState } from 'preact/hooks';
import { Check } from 'lucide-preact';
import type { QuizType, WordType, WordTypeGroup } from '../../types';
import { useLanguage } from '../../hooks';
import { words } from '../../services/words';
import { getTypeFilter, setTypeFilter } from '../../services/storage';
import { TYPE_FILTER_GROUPS, MIN_WORDS_FOR_TYPE_FILTER, getWordTypeGroup } from '../../services/typeFilter';
import { Button, Modal } from '../commons';

// Word types folded into the 'other' group, listed under its label
const OTHER_TYPES: WordType[] = ['pron', 'prep', 'conj', 'phrase', 'num'];

interface TypeFilterModalProps {
  quizType: QuizType;
  title: string;
  onClose: () => void;
  onSaved: () => void;
}

export function TypeFilterModal({ quizType, title, onClose, onSaved }: TypeFilterModalProps) {
  const { t, merge } = useLanguage();
  const [selected, setSelected] = useState<WordTypeGroup[]>(() => getTypeFilter(quizType));

  // Word count per group within the currently enabled word packs
  const groupCounts = words.reduce<Record<WordTypeGroup, number>>(
    (acc, w) => {
      acc[getWordTypeGroup(w.type)]++;
      return acc;
    },
    { noun: 0, verb: 0, adj: 0, adv: 0, other: 0 },
  );

  const selectedCount = selected.reduce((sum, g) => sum + groupCounts[g], 0);
  const tooFew = selected.length > 0 && selectedCount < MIN_WORDS_FOR_TYPE_FILTER;

  const toggle = (group: WordTypeGroup) => {
    setSelected(prev => (prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]));
  };

  const handleSave = () => {
    // Keep the canonical group order regardless of click order
    setTypeFilter(quizType, TYPE_FILTER_GROUPS.filter(g => selected.includes(g)));
    onSaved();
  };

  return (
    <Modal onClose={onClose} maxWidth="sm">
      <Modal.Header title={t.typeFilter.title} onClose={onClose} />

      <div class="text-sm text-text-secondary px-6 py-2 border-b border-border">
        <span class="font-semibold text-text-primary">{title}</span>
        <p class="mt-1">{t.typeFilter.desc}</p>
      </div>

      <Modal.Body>
        <div class="flex flex-col gap-2">
          {TYPE_FILTER_GROUPS.map(group => {
            const isSelected = selected.includes(group);
            const count = groupCounts[group];
            return (
              <Button
                key={group}
                variant={isSelected ? 'soft' : 'outline'}
                color={isSelected ? 'primary' : 'default'}
                fullWidth
                disabled={count === 0}
                onClick={() => toggle(group)}
                class="justify-between! text-left gap-3!"
              >
                <span class="flex items-center gap-2 min-w-0">
                  <span class={`flex items-center justify-center w-5 h-5 shrink-0 rounded-sm border ${isSelected ? 'bg-primary border-primary text-white' : 'border-border'}`}>
                    {isSelected && <Check size={14} />}
                  </span>
                  <span class="flex flex-col min-w-0">
                    <span class="font-semibold">{t.typeFilter.groups[group]}</span>
                    {group === 'other' && (
                      <span class="text-xs text-text-muted truncate">
                        {OTHER_TYPES.map(type => t.wordType[type]).join(', ')}
                      </span>
                    )}
                  </span>
                </span>
                <span class="text-xs opacity-70 shrink-0">{count}</span>
              </Button>
            );
          })}
        </div>

        {tooFew && (
          <p class="mt-3 text-sm text-error">
            {merge(t.typeFilter.tooFew, { count: MIN_WORDS_FOR_TYPE_FILTER })}
          </p>
        )}
      </Modal.Body>

      <div class="flex items-center justify-between gap-2 px-6 py-4 border-t border-border">
        <Button variant="ghost" onClick={() => setSelected([])} disabled={selected.length === 0}>
          {t.typeFilter.clear}
        </Button>
        <Button variant="solid" color="primary" onClick={handleSave} disabled={tooFew}>
          {t.common.save}
        </Button>
      </div>
    </Modal>
  );
}
