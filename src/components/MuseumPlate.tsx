import React, { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export interface MuseumPlateProps {
  src: string;
  alt: string;
  altFa?: string;
  title: string;
  titleFa?: string;
  credit: string;
  creditFa?: string;
  year?: string;
  catalogId?: string;
  archival?: boolean;
  aspectRatio?: string;
  objectPosition?: string;
  note?: string;
  noteFa?: string;
}

export const MuseumPlate: React.FC<MuseumPlateProps> = ({
  src,
  alt,
  altFa,
  title,
  titleFa,
  credit,
  creditFa,
  year,
  catalogId,
  archival = false,
  aspectRatio = '4 / 3',
  objectPosition = 'center center',
  note,
  noteFa,
}) => {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  const resolvedTitle = titleFa ? t(title, titleFa) : title;
  const resolvedAlt = altFa ? t(alt, altFa) : alt;
  const resolvedCredit = creditFa ? t(credit, creditFa) : credit;
  const resolvedNote = note ? (noteFa ? t(note, noteFa) : note) : undefined;

  return (
    <>
      <figure className="museum-plate" style={{ margin: 0 }}>
        <div
          style={{
            position: 'relative',
            aspectRatio,
            overflow: 'hidden',
            backgroundColor: '#04060a',
          }}
        >
          <img
            src={src}
            alt={resolvedAlt}
            loading="lazy"
            className={archival ? 'plate-img archival-photo' : 'plate-img'}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition,
              transition: 'transform 0.9s var(--ease-cinema)',
            }}
          />
          <button
            type="button"
            className="plate-inspect-btn"
            onClick={() => setExpanded(true)}
            aria-label={t(`Inspect archival plate: ${resolvedTitle}`, `بررسی لوح آرشیوی: ${resolvedTitle}`)}
            style={{
              position: 'absolute',
              insetInlineEnd: '0.85rem',
              bottom: '0.85rem',
              padding: '0.4rem 0.7rem',
              background: 'rgba(5, 6, 8, 0.85)',
              border: '1px solid var(--border-gold)',
              color: 'var(--ink-ivory)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.62rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            <Maximize2 size={12} />
            <span>{t('Inspect', 'بزرگ‌نمایی')}</span>
          </button>
        </div>
        <figcaption className="plate-caption">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <h4 className="plate-caption-title">{resolvedTitle}</h4>
            {catalogId && (
              <span
                className="font-mono"
                style={{ fontSize: '0.66rem', color: 'var(--accent-gold)', direction: 'ltr', unicodeBidi: 'isolate' }}
              >
                {catalogId}
              </span>
            )}
          </div>
          <div className="plate-caption-meta">
            {year ? `${year} · ` : ''}
            {resolvedCredit}
          </div>
          {resolvedNote && (
            <p
              style={{
                margin: '0.5rem 0 0',
                fontSize: '0.84rem',
                lineHeight: 1.55,
                color: 'var(--ink-parchment)',
              }}
            >
              {resolvedNote}
            </p>
          )}
        </figcaption>
      </figure>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={resolvedTitle}
          onClick={() => setExpanded(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(4, 6, 10, 0.94)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '1040px',
              width: '100%',
              background: 'var(--bg-charcoal)',
              border: '1px solid var(--border-gold)',
              padding: '1.25rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.85rem',
              }}
            >
              <div>
                <div
                  className="font-mono"
                  style={{ fontSize: '0.68rem', color: 'var(--accent-gold)', letterSpacing: '0.14em' }}
                >
                  {catalogId || t('ARCHIVAL PLATE', 'لوح آرشیوی')} {year ? `· ${year}` : ''}
                </div>
                <div className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--ink-ivory)' }}>
                  {resolvedTitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label={t('Close plate inspection', 'بستن نمای لوح')}
                style={{
                  padding: '0.45rem',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--ink-ivory)',
                }}
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={src}
              alt={resolvedAlt}
              className={archival ? 'archival-photo' : undefined}
              style={{
                width: '100%',
                maxHeight: '70vh',
                objectFit: 'contain',
                background: '#030407',
              }}
            />
            <div
              style={{
                marginTop: '0.85rem',
                fontSize: '0.85rem',
                color: 'var(--ink-silver)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <span>{resolvedNote || resolvedAlt}</span>
              <span className="font-mono" style={{ fontSize: '0.72rem' }}>
                {t('Source:', 'منبع:')} {resolvedCredit}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
