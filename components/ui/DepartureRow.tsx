import { cn } from "@/lib/cn";

export type DepartureStatus = "Paid" | "Boarding" | "On time" | "Delayed";

const statusStyle: Record<DepartureStatus, string> = {
  Paid: "border-board-go text-board-go",
  Boarding: "border-board-amber text-board-amber",
  "On time": "border-board-ink text-board-ink",
  Delayed: "border-board-stop text-board-stop",
};

/**
 * Upcoming obligation as a departures-board row: date, destination, amount, account, status.
 * With `onClick` the row is a button (Enter/Space) that lifts on hover.
 */
export default function DepartureRow({
  date,
  destination,
  amount,
  gate,
  status,
  statusText,
  onClick,
  className,
}: {
  date: string;
  destination: string;
  amount: string;
  gate: string;
  status: DepartureStatus;
  statusText?: string;
  onClick?: () => void;
  className?: string;
}) {
  const inner = (
    <>
      <span className="board-row text-board-amber sm:w-[72px] sm:shrink-0">{date}</span>
      <span className="board-row min-w-0 truncate text-board-ink sm:flex-1">{destination}</span>
      <span
        className={cn(
          "row-span-2 flex h-[26px] w-[112px] shrink-0 items-center justify-center rounded-[4px] border bg-board-flap font-board-mono text-[11px] font-bold uppercase leading-5 tracking-[0.44px] sm:order-last",
          statusStyle[status],
        )}
      >
        {statusText ?? status}
      </span>
      <span className="board-row col-start-2 text-board-ink sm:w-24 sm:shrink-0">{amount}</span>
      <span className="board-row hidden text-board-muted sm:block sm:w-10 sm:shrink-0" title="Account">
        {gate}
      </span>
    </>
  );
  const layout = "grid w-full grid-cols-[64px_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-[11px] text-left sm:flex sm:gap-4";
  return (
    <li className={cn("border-b border-board-seam bg-board-bg last:border-b-0", className)}>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={`${destination}, ${amount}, ${date}, ${statusText ?? status}. Show details`}
          className={cn(layout, "card-interactive border border-transparent outline-offset-[-2px] hover:bg-board-flap")}
        >
          {inner}
        </button>
      ) : (
        <div className={layout}>{inner}</div>
      )}
    </li>
  );
}
