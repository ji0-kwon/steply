import { cn } from "./cn";

// 여러 개 중 하나를 고르는 알약 모양 선택칸(라디오). Chip과 같은 모양이고,
// 실제 라디오 입력이라서 화살표 키로 옮기고, 폼으로 값이 그대로 전달된다.
export function ChoiceChip({
  name,
  value,
  label,
  checked,
  onChange,
}: {
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative inline-flex">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer sr-only"
      />
      <span
        className={cn(
          "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-pill border px-4 text-label text-text-primary",
          "transition duration-fast ease-standard",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
          checked ? "border-primary-hover bg-secondary" : "border-border-strong bg-surface hover:bg-primary-subtle",
        )}
      >
        {checked && (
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
        {label}
      </span>
    </label>
  );
}
