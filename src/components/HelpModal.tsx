import { Modal } from './commons';

interface HelpModalProps {
  title: string;
  content: string;
  definition?: string;
  synonyms?: string[];
  onClose: () => void;
}

function formatContent(text: string): preact.JSX.Element[] {
  return text.split('\n').filter(p => p.trim()).map((paragraph, i) => {
    const parts = paragraph.split(/(\*\*.*?\*\*)/g);
    const formatted = parts.map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j} class="text-text-primary font-semibold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
    return (
      <p key={i} class="m-0 mb-4 last:mb-0 text-sm text-text-secondary leading-relaxed">
        {formatted}
      </p>
    );
  });
}

export function HelpModal({ title, content, definition, synonyms, onClose }: HelpModalProps) {
  return (
    <Modal onClose={onClose} maxWidth="sm">
      <Modal.Header title={title} onClose={onClose} />
      <Modal.Body>
        {definition && (
          <div class="mb-4 p-3 bg-primary-light rounded-md">
            <p class="m-0 text-base text-text-primary leading-relaxed italic">{definition}</p>
            {synonyms && synonyms.length > 0 && (
              <p class="m-0 mt-2 text-sm text-text-secondary">= {synonyms.join(', ')}</p>
            )}
          </div>
        )}
        {formatContent(content)}
      </Modal.Body>
    </Modal>
  );
}
