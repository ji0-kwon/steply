import { cn } from "./cn";

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed"> & {
  selected?: boolean;
};

// 눌러서 고르는 알약 모양 선택칸. 선택은 색과 체크 표시를 함께 쓰고 aria-pressed로 알린다.
export function Chip({ selected = false, className, children, ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-pill border px-4 text-label text-text-primary",
        "transition duration-fast ease-standard",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
        selected
          ? "border-primary-hover bg-secondary"
          : "border-border-strong bg-surface hover:bg-primary-subtle",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-sunken disabled:text-text-disabled",
        className,
      )}
    >
      {selected && (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
      {children}
    </button>
  );
}
