import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';

export type EpistemicStatus = 'established' | 'historical' | 'hypothesis' | 'open';

const STATUS_LABELS: Record<EpistemicStatus, { en: string; fa: string }> = {
  established: { en: 'Established Science', fa: 'علم تثبیت‌شده' },
  historical: { en: 'Historical Record', fa: 'سند تاریخی' },
  hypothesis: { en: 'Current Hypothesis', fa: 'فرضیه پژوهشی' },
  open: { en: 'Open Question', fa: 'پرسش گشوده' },
};

interface EpistemicBadgeProps {
  status: EpistemicStatus;
  detail?: string;
}

export const EpistemicBadge: React.FC<EpistemicBadgeProps> = ({ status, detail }) => {
  const { t } = useLanguage();
  const label = t(STATUS_LABELS[status].en, STATUS_LABELS[status].fa);
  return (
    <span className="epistemic-badge" data-status={status} title={detail}>
      <span
        aria-hidden="true"
        style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          backgroundColor: 'currentColor',
        }}
      />
      <span>{label}</span>
      {detail && <span style={{ opacity: 0.72 }}>· {detail}</span>}
    </span>
  );
};
