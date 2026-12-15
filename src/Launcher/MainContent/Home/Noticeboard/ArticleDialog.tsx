import type { LauncherPageId, NewsArticle } from '../../../../types/launcher';
import { Icon } from '../../../Shared/Icon';
import { Modal } from '../../../Shared/Modal';

interface ArticleDialogProps {
  article: NewsArticle;
  onClose: () => void;
  onNavigate: (page: LauncherPageId) => void;
}

export function ArticleDialog({ article, onClose, onNavigate }: ArticleDialogProps) {
  return (
    <Modal title={article.title} close={onClose}>
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[var(--gold)]">
        <span>{article.label}</span>
        <span className="text-[var(--muted)]">· {article.date}</span>
      </div>

      <div className="space-y-4">
        {article.paragraphs.map(paragraph => (
          <p key={paragraph} className="text-sm leading-6 text-[var(--ink-soft)]">
            {paragraph}
          </p>
        ))}
      </div>

      {article.link ? (
        <a
          href={article.link}
          target="_blank"
          rel="noreferrer"
          className="flint-action mt-6 w-full border-transparent bg-[var(--gold)] text-[#1c150c] hover:bg-[var(--gold-bright)]"
        >
          Official Minecraft release notes
          <Icon name="chevron" className="h-4 w-4" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => {
            const next: LauncherPageId = article.category === 'Guides' ? 'Settings' : 'Instances';
            onClose();
            onNavigate(next);
          }}
          className="flint-action mt-6 w-full border-transparent bg-[var(--gold)] text-[#1c150c] hover:bg-[var(--gold-bright)]"
        >
          {article.category === 'Guides' ? 'Open memory settings' : 'Manage instances'}
          <Icon name="chevron" className="h-4 w-4" />
        </button>
      )}
    </Modal>
  );
}
