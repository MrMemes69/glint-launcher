import { useState } from 'react';
import { newsUpdates } from '../../../../data/instances';
import type { LauncherPageId, NewsArticle } from '../../../../types/launcher';
import { Icon, IconLabel } from '../../../Shared/Icon';
import { ArticleDialog } from './ArticleDialog';

const filterCategories = [
  { label: 'All updates', icon: 'layers' },
  { label: 'Minecraft', icon: 'box' },
  { label: 'Launcher', icon: 'news' },
  { label: 'Guides', icon: 'book' },
] as const;

function NewsBannerArtwork() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-end bg-gradient-to-br from-[#252b36] via-[#181c22] to-[#131315] pr-10">
        <Icon name="news" className="h-24 w-24 text-[#b8c7af]" />
      </div>
    );
  }

  return (
    <img
      src="/images/backgrounds/pale-garden.jpg"
      alt="Minecraft Pale Garden biome with glowing Creaking eyes"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
    />
  );
}

interface NoticeboardProps {
  readUpdates: string[];
  onMarkArticleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (page: LauncherPageId) => void;
}

export function Noticeboard({ readUpdates, onMarkArticleRead, onMarkAllRead, onNavigate }: NoticeboardProps) {
  const [newsFilter, setNewsFilter] = useState<string>('All updates');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const hasUnread = newsUpdates.some(item => !readUpdates.includes(item.id));
  const featured = newsUpdates[0];
  const secondaryUpdates = newsUpdates
    .slice(1)
    .filter(item => newsFilter === 'All updates' || item.category === newsFilter);

  function openArticle(article: NewsArticle) {
    setActiveArticle(article);
    onMarkArticleRead(article.id);
  }

  return (
    <>
      <section className="noticeboard-panel overview-noticeboard" aria-labelledby="news-heading">
        <div className="noticeboard-head notice-heading">
          <div className="flex items-center gap-2">
            <span className="noticeboard-head-icon" aria-hidden="true">
              <Icon name="news" className="h-3.5 w-3.5" />
            </span>
            <h2 id="news-heading">Noticeboard</h2>
          </div>

          {hasUnread && (
            <button type="button" className="section-link" onClick={onMarkAllRead}>
              <Icon name="check" className="h-4 w-4" /> Mark read
            </button>
          )}
        </div>

        <div aria-label="Filter updates" className="news-filters">
          {filterCategories.map(category => (
            <button
              key={category.label}
              type="button"
              aria-pressed={newsFilter === category.label}
              onClick={() => setNewsFilter(category.label)}
            >
              <IconLabel icon={category.icon}>{category.label}</IconLabel>
            </button>
          ))}
        </div>

        <div className="notice-stack">
          {(newsFilter === 'All updates' || newsFilter === 'Minecraft') && (
            <button type="button" className="notice-feature" onClick={() => openArticle(featured)}>
              <NewsBannerArtwork />
              <span className="notice-fade" />
              <span className="notice-feature-copy">
                <span className="flint-eyebrow">
                  {!readUpdates.includes(featured.id) && <span>Unread ·</span>} {featured.label}{' '}
                  <span className="news-date">· {featured.date}</span>
                </span>
                <strong>{featured.title}</strong>
                <span>{featured.summary}</span>
                <span className="notice-read">
                  Read release notes <Icon name="chevron" className="h-4 w-4" />
                </span>
              </span>
            </button>
          )}

          {newsFilter !== 'Minecraft' && (
            <div className="notice-list">
              {secondaryUpdates.map(item => (
                <button key={item.id} type="button" onClick={() => openArticle(item)} className="notice-item">
                  <span className={`notice-icon ${item.category === 'Guides' ? 'notice-icon-guide' : ''}`}>
                    <Icon name={item.category === 'Launcher' ? 'news' : 'book'} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flint-eyebrow">
                      {!readUpdates.includes(item.id) && <span>Unread ·</span>} {item.label}
                    </span>
                    <strong>{item.title}</strong>
                    <span>{item.summary}</span>
                  </span>
                  <Icon name="chevron" className="h-4 w-4 text-[var(--gold)]" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {activeArticle && (
        <ArticleDialog article={activeArticle} onClose={() => setActiveArticle(null)} onNavigate={onNavigate} />
      )}
    </>
  );
}
