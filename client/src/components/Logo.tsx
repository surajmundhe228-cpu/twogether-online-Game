import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex shrink-0 items-center gap-2.5" aria-label="TWOGETHER home">
      <span className="relative grid h-9 w-9 place-items-center rounded-[4px] border-2 border-[#d7a45a]/70 bg-[#650d19] shadow-[0_4px_0_#2b0710]">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
          <path
            d="M12 20C7 16.8 4 13.6 4 10.2A4.2 4.2 0 0112 8a4.2 4.2 0 018 2.2c0 3.4-3 6.6-8 9.8z"
            fill="#d7a45a"
          />
          <path d="M12 16.5C9 14.4 7.2 12.4 7.2 10.6A2.3 2.3 0 0112 9.5a2.3 2.3 0 014.8 1.1c0 1.8-1.8 3.8-4.8 5.9z" fill="#f6e8d7" />
        </svg>
      </span>
      {!compact && (
        <span className="font-pixel text-[12px] uppercase text-[#f6e8d7] sm:text-[13px]">
          TWO<span className="text-[#d7a45a]">GETHER</span>
        </span>
      )}
    </Link>
  );
}
