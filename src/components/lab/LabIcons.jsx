// LabIcons — custom SVG vector icons for lab equipment.
// Pastel theme: Baby Pink (#FDE2E4) & Baby Yellow (#FFF1C5).
// No generic emojis — clean, consistent vector icons.

export function BeakerIcon({ size = 24, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M9 3h6M10 3v6.5L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-8.5V3"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7.5 14h9" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
      <circle cx="10" cy="17" r="1" fill={color} opacity="0.6"/>
      <circle cx="14" cy="15" r="0.8" fill={color} opacity="0.4"/>
    </svg>
  );
}

export function CircuitIcon({ size = 24, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M3 12h4l2-4 4 8 2-4h6" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="3" cy="12" r="1.5" fill={color}/>
      <circle cx="21" cy="12" r="1.5" fill={color}/>
    </svg>
  );
}

export function MicroscopeIcon({ size = 24, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M6 18h12M9 4l4 4-4 4-4-4z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M13 8l3 3M9 18v2M14 18v2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

export function DownloadIcon({ size = 20, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function HintIcon({ size = 20, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M9 18h6M10 18v2a2 2 0 0 0 4 0v-2M12 3a6 6 0 0 0-4 10.5c.5.5 1 1.5 1 2.5h6c0-1 .5-2 1-2.5A6 6 0 0 0 12 3z"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function FlaskIcon({ size = 24, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M10 2v6L5 19a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-11V2M8 2h8"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7.5 15h9" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    </svg>
  );
}

export function EyeIcon({ size = 20, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8"/>
    </svg>
  );
}

export function LeafIcon({ size = 24, className = "", color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M5 21C5 12 12 5 21 5c0 9-7 16-16 16zM5 21c2-5 5-8 9-10"
        stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}