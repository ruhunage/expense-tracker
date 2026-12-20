export function FinoraLogoMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="finoraLogoBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="55%" stopColor="#4338CA" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#finoraLogoBg)" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <path
        d="M11.5 26L17.8 19.7L22.2 23.6L29 14.5"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="14.5" r="2.5" fill="#A5B4FC" />
      <path d="M11.5 14.5H19" stroke="#93C5FD" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function SavingsVaultIllustration() {
  return (
    <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="vaultShield" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect x="4" y="8" width="40" height="32" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(165,180,252,0.35)" />
      <circle cx="24" cy="24" r="9.5" stroke="url(#vaultShield)" strokeWidth="2.2" />
      <circle cx="24" cy="24" r="3.2" fill="#A5B4FC" />
      <path d="M24 14.5V17.5M24 30.5V33.5M14.5 24H17.5M30.5 24H33.5" stroke="#E0E7FF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyLedgerIllustration() {
  return (
    <svg width="110" height="88" viewBox="0 0 110 88" fill="none" aria-hidden="true">
      <rect x="14" y="14" width="82" height="60" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="24" y="26" width="34" height="7" rx="3.5" fill="#CBD5E1" />
      <rect x="24" y="40" width="62" height="6" rx="3" fill="#E2E8F0" />
      <rect x="24" y="52" width="46" height="6" rx="3" fill="#E2E8F0" />
      <circle cx="84" cy="22" r="14" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="1.5" />
      <path d="M79.5 22L82.5 25L88.5 19" stroke="#4F46E5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FintechAnalyticsBannerGraphic() {
  return (
    <svg width="128" height="76" viewBox="0 0 128 76" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bannerArea" x1="0" y1="10" x2="0" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M8 62C22 58 28 42 42 44C56 46 62 24 78 27C92 30 100 14 120 12V68H8V62Z"
        fill="url(#bannerArea)"
      />
      <path
        d="M8 62C22 58 28 42 42 44C56 46 62 24 78 27C92 30 100 14 120 12"
        stroke="#A5B4FC"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="78" cy="27" r="3.5" fill="#FFFFFF" stroke="#6366F1" strokeWidth="2" />
      <circle cx="120" cy="12" r="4" fill="#34D399" stroke="#0B1528" strokeWidth="2" />
    </svg>
  );
}
