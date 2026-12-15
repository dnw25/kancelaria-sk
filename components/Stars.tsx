/** Five stars filled to the rating (4,6 fills four and most of the fifth). */
export const Stars = ({ rating, className = "" }: { rating: number; className?: string }) => (
  <span role="img" aria-label={`Ocena ${rating.toLocaleString("pl-PL")} na 5`} className={`relative inline-block leading-none tracking-[.1em] ${className}`}>
    <span className="text-rule">★★★★★</span>
    <span aria-hidden className="absolute inset-0 overflow-hidden whitespace-nowrap text-gold" style={{ width: `${(Math.min(5, rating) / 5) * 100}%` }}>
      ★★★★★
    </span>
  </span>
);
