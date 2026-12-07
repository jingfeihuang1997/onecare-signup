import { useI18n } from '../i18n';

/** Made-up numbers drawn on the sample cards. The Medicare one is CMS's published sample. */
const SAMPLE = {
  medicare: '1EG4-TE5-MK72',
  member: 'XYZ000000000',
  bin: 'RxBIN 000000',
  pcn: 'RxPCN SAMPLE',
  group: 'RxGrp 0000',
} as const;

interface SampleCardProps {
  kind: 'pharmacy' | 'medicare';
}

/**
 * A simplified sample card with a made-up name (Hailey review, Dec 2026: never copy a real
 * insurer's card). The numbers the person needs are circled. Medicare's own sample number,
 * 1EG4-TE5-MK72, is CMS's published example.
 */
export function SampleCard({ kind }: SampleCardProps) {
  const { t } = useI18n();
  const ring = { fill: 'none', stroke: '#B42318', strokeWidth: 2.5 } as const;
  if (kind === 'medicare') {
    return (
      <svg className="oc-sample" viewBox="0 0 320 190" role="img" aria-label={t('insurance.sampleMedicare')}>
        <rect x="1" y="1" width="318" height="188" rx="12" fill="#FFFFFF" stroke="#7C867F" strokeWidth="2" />
        <rect x="1" y="1" width="318" height="40" rx="12" fill="#1F4E99" />
        <rect x="1" y="30" width="318" height="12" fill="#1F4E99" />
        <rect x="1" y="42" width="318" height="6" fill="#C8102E" />
        <text x="16" y="28" fill="#FFFFFF" fontSize="14" fontWeight="700">
          {t('insurance.sample.medicare')}
        </text>
        <text x="16" y="78" fill="#17201B" fontSize="13" fontWeight="700">
          {t('insurance.sample.name')}
        </text>
        <text x="16" y="108" fill="#4C5751" fontSize="11">
          {t('insurance.sample.medicareNumber')}
        </text>
        <text x="16" y="130" fill="#17201B" fontSize="16" fontWeight="700" letterSpacing="1">
          {SAMPLE.medicare}
        </text>
        <rect x="8" y="94" width="170" height="46" rx="8" {...ring} />
      </svg>
    );
  }
  return (
    <svg className="oc-sample" viewBox="0 0 320 190" role="img" aria-label={t('insurance.sampleCard')}>
      <rect x="1" y="1" width="318" height="188" rx="12" fill="#FFFFFF" stroke="#7C867F" strokeWidth="2" />
      <text x="16" y="30" fill="#1E5B45" fontSize="15" fontWeight="700">
        {t('insurance.sample.plan')}
      </text>
      <text x="16" y="58" fill="#17201B" fontSize="13" fontWeight="700">
        {t('insurance.sample.name')}
      </text>
      <text x="16" y="86" fill="#4C5751" fontSize="11">
        {t('insurance.sample.member')}
      </text>
      <text x="16" y="104" fill="#17201B" fontSize="14" fontWeight="700">
        {SAMPLE.member}
      </text>
      <rect x="8" y="72" width="140" height="40" rx="8" {...ring} />
      <text x="16" y="140" fill="#17201B" fontSize="12">
        {SAMPLE.bin}
      </text>
      <text x="16" y="158" fill="#17201B" fontSize="12">
        {SAMPLE.pcn}
      </text>
      <text x="16" y="176" fill="#17201B" fontSize="12">
        {SAMPLE.group}
      </text>
      <rect x="8" y="124" width="130" height="60" rx="8" {...ring} />
    </svg>
  );
}
