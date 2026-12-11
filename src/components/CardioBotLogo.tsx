interface CardioBotLogoProps {
  size?: "sm" | "lg";
}

export function CardioBotLogo({ size = "sm" }: CardioBotLogoProps) {
  const heightClass = size === "lg" ? "h-14" : "h-9";

  return (
    <svg
      viewBox="0 0 320 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${heightClass} w-auto select-none shrink-0`}
      role="img"
      aria-label="CardioBot Visual · ECG AI"
    >
      <rect x="8" y="12" width="56" height="56" rx="14" fill="#0F172A" />
      <path
        d="M16 42H25L29 33L34 52L40 24L45 45L49 40H56"
        stroke="#06B6D4"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="56" cy="40" r="3" fill="#FFFFFF" />
      <text
        x="78"
        y="42"
        fill="#0F172A"
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        fontWeight="700"
        fontSize="24"
        letterSpacing="-0.5"
      >
        CardioBot
      </text>
      <text
        x="78"
        y="61"
        fill="#0284C7"
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        fontWeight="600"
        fontSize="14"
        letterSpacing="1.5"
      >
        VISUAL · ECG AI
      </text>
    </svg>
  );
}
