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
          "inline-flex min-h-11 cursor-pointer items-center rounded-pill border px-4 text-label text-text-primary",
          "transition duration-fast ease-standard",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
          // 고른 칩: 배경색 + 테두리를 2px처럼(ring 1px 추가) + 글자 굵게. 색만으로 구분하지 않는다.
          checked
            ? "border-primary-hover bg-secondary ring-1 ring-primary-hover"
            : "border-border-strong bg-surface hover:bg-primary-subtle",
        )}
      >
        {/* 굵은 글자는 더 넓어서, 보이지 않는 굵은 글자로 자리를 미리 잡아 고를 때 칩 너비가 바뀌지 않게 한다. */}
        <span className="grid justify-items-center">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-bold">
            {label}
          </span>
          <span className={cn("col-start-1 row-start-1", checked ? "font-bold" : "font-medium")}>{label}</span>
        </span>
      </span>
    </label>
  );
}
