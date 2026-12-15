export const Stars = ({ rating }: { rating: number }) => (
  <span role="img" aria-label={`Ocena ${rating.toLocaleString("pl-PL")} na 5`} className="tracking-[.1em] text-gold">
    {"★".repeat(Math.round(rating))}
    <span className="text-rule">{"★".repeat(5 - Math.round(rating))}</span>
  </span>
);
