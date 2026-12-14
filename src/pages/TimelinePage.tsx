import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { TIMELINE_EVENTS, DiscoveryDomain } from '../data/timelineEvents';
import { MuseumPlate } from '../components/MuseumPlate';
import { MathFormula } from '../components/MathFormula';
import { KineticBlock, KineticHeadline } from '../components/AnimatedText';
import { useLanguage } from '../i18n/LanguageContext';

const FILTERS: { id: DiscoveryDomain; en: string; fa: string }[] = [
  { id: 'all', en: 'All Epochs (1687–2022)', fa: 'همه دوره‌ها (۱۶۸۷–۲۰۲۲)' },
  { id: 'relativity', en: 'Relativity & Spacetime', fa: 'نسبیت و فضا-زمان' },
  { id: 'cosmos', en: 'Astrophysics & Cosmology', fa: 'اخترفیزیک و کیهان‌شناسی' },
  { id: 'quantum', en: 'Quantum & Nuclear', fa: 'کوانتوم و هسته‌ای' },
  { id: 'electromagnetism', en: 'Electromagnetism', fa: 'الکترومغناطیس' },
];

export const TimelinePage: React.FC = () => {
  const { t, isFa } = useLanguage();
  const [filter, setFilter] = useState<DiscoveryDomain>('all');
  const [selectedId, setSelectedId] = useState<string>(TIMELINE_EVENTS[5].id); // 1905 Annus Mirabilis default focus

  const filtered = useMemo(
    () => (filter === 'all' ? TIMELINE_EVENTS : TIMELINE_EVENTS.filter((e) => e.domain === filter)),
    [filter]
  );

  const selectedEvent = useMemo(
    () => filtered.find((e) => e.id === selectedId) || filtered[0],
    [filtered, selectedId]
  );

  return (
    <div>
      {/* Header */}
      <section
        style={{
          padding: '6.5rem 0 4rem',
          borderBottom: '1px solid var(--border-hairline)',
          background:
            'radial-gradient(circle at 80% 25%, rgba(212, 169, 106, 0.08), transparent 50%), var(--bg-void)',
        }}
      >
        <div className="museum-container">
          <div className="eyebrow" style={{ marginBottom: '0.85rem' }}>
            {t('Archive · 1687 to 2022', 'آرشیو تاریخی · ۱۶۸۷ تا ۲۰۲۲')}
          </div>
          <KineticHeadline
            as="h1"
            className="display-hero"
            text={t('The History of Scientific Discovery', 'تاریخِ اکتشافات علمی')}
            accentWord={t('Discovery', 'اکتشافات')}
            active={true}
            style={{ maxWidth: '860px', marginBottom: '1.25rem' }}
          />
          <KineticBlock active={true} delay={0.16}>
            <p className="editorial-lead" style={{ maxWidth: '720px' }}>
              {t(
                'Three centuries of physical law: from Principia Mathematica and Faraday’s induction coils to glass eclipse plates, microwave background maps, and gravitational-wave interferometers.',
                'سه قرن قانونمندی فیزیک: از پرینکیپیای نیوتن و سیم‌پیچ‌های القایی فارادی تا صفحات شیشه‌ای کسوف، نقشه تابش زمینه کیهانی و تداخل‌سنج‌های موج گرانشی.'
              )}
            </p>
          </KineticBlock>
        </div>
      </section>

      {/* Filter Bar & Interactive Selector */}
      <section style={{ padding: '3.5rem 0 5rem' }}>
        <div className="museum-container">
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className="museum-btn-ghost"
                data-active={filter === f.id}
                onClick={() => {
                  setFilter(f.id);
                  const nextList = f.id === 'all' ? TIMELINE_EVENTS : TIMELINE_EVENTS.filter((e) => e.domain === f.id);
                  if (nextList.length > 0 && !nextList.some((e) => e.id === selectedId)) {
                    setSelectedId(nextList[0].id);
                  }
                }}
              >
                {t(f.en, f.fa)}
              </button>
            ))}
          </div>

          {/* Interactive Split: Chronological Rail + Focused Archival Exhibit */}
          <div className="grid-editorial-2" style={{ alignItems: 'start' }}>
            {/* Chronological Rail */}
            <div style={{ gridColumn: 'span 5', borderInlineStart: '1px solid var(--border-strong)', paddingInlineStart: '1.35rem', display: 'grid' }}>
              {filtered.map((ev) => {
                const active = selectedEvent && ev.id === selectedEvent.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedId(ev.id)}
                    style={{
                      textAlign: isFa ? 'right' : 'left',
                      padding: '1rem 0.75rem',
                      borderBottom: '1px solid var(--border-hairline)',
                      background: active ? 'linear-gradient(90deg, rgba(212, 169, 106, 0.08), transparent)' : 'transparent',
                      position: 'relative',
                      transition: 'background-color 0.3s var(--ease-cinema), padding 0.3s var(--ease-cinema)',
                      paddingInlineStart: active ? '1.1rem' : '0.4rem',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        insetInlineStart: '-1.63rem',
                        top: '1.35rem',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: active ? 'var(--accent-gold)' : 'var(--bg-void)',
                        border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--ink-silver)'}`,
                      }}
                    />
                    <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--accent-gold)', letterSpacing: '0.1em' }}>
                      {ev.year} · {t(ev.scientists, ev.scientistsFa)}
                    </div>
                    <div className="font-serif" style={{ fontSize: '1.28rem', color: active ? 'var(--ink-ivory)' : 'var(--ink-parchment)', marginTop: '0.2rem' }}>
                      {t(ev.title, ev.titleFa)}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Exhibit */}
            {selectedEvent && (
              <div style={{ gridColumn: 'span 7', position: 'sticky', top: 'calc(var(--nav-height) + 1.5rem)' }}>
                <div className="museum-plate" style={{ padding: '1.75rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-gold)', letterSpacing: '0.14em', marginBottom: '0.4rem' }}>
                    {t('CHRONICLE ENTRY', 'مدخل گاه‌شمار')} · {selectedEvent.year}
                  </div>
                  <h2 className="display-chapter" style={{ marginBottom: '0.55rem' }}>
                    {t(selectedEvent.title, selectedEvent.titleFa)}
                  </h2>
                  <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-silver)', marginBottom: '1.5rem' }}>
                    {t('Principal Scientists / Teams:', 'پژوهشگران و تیم‌های اصلی:')} {t(selectedEvent.scientists, selectedEvent.scientistsFa)}
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <MuseumPlate
                      src={selectedEvent.plate.src}
                      alt={selectedEvent.plate.title}
                      altFa={selectedEvent.plate.titleFa}
                      title={selectedEvent.plate.title}
                      titleFa={selectedEvent.plate.titleFa}
                      credit={selectedEvent.plate.credit}
                      creditFa={selectedEvent.plate.creditFa}
                      year={selectedEvent.plate.year}
                      catalogId={selectedEvent.plate.catalogId}
                      archival={selectedEvent.plate.archival}
                      aspectRatio="16 / 10"
                      objectPosition={selectedEvent.plate.archival ? 'center 22%' : 'center center'}
                      note={selectedEvent.plate.note}
                      noteFa={selectedEvent.plate.noteFa}
                    />
                  </div>

                  {selectedEvent.equation && (
                    <MathFormula tex={selectedEvent.equation} display />
                  )}

                  <div className="editorial-body">
                    <p>
                      <strong>{t('The Discovery:', 'اکتشاف:')}</strong> {t(selectedEvent.discovery, selectedEvent.discoveryFa)}
                    </p>
                    <p style={{ marginBottom: '0.75rem' }}>
                      <strong>{t('Historical & Scientific Significance:', 'اهمیت تاریخی و علمی:')}</strong> {t(selectedEvent.significance, selectedEvent.significanceFa)}
                    </p>
                  </div>

                  <div
                    className="font-mono"
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--ink-silver)',
                      borderTop: '1px solid var(--border-hairline)',
                      paddingTop: '0.9rem',
                      marginTop: '1rem',
                    }}
                  >
                    {t('Archival Reference:', 'مرجع آرشیوی:')} {t(selectedEvent.source, selectedEvent.sourceFa)}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '3rem' }}>
            <Link to="/lab" className="museum-btn">
              <span>{t('Enter Interactive Science Lab', 'ورود به آزمایشگاه تعاملی علم')}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
