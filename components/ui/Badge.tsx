import { cn } from "./cn";

type Tone = "neutral" | "new" | "success" | "warning" | "error" | "info";

const tones: Record<Tone, string> = {
  neutral: "bg-secondary-soft text-text-primary",
  new: "bg-accent text-text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  error: "bg-error-soft text-error",
  info: "bg-info-soft text-info",
};

// 읽기만 하는 작은 표시. 상태는 색만으로 알리지 않고 항상 글자를 함께 쓴다.
export function Badge({
  tone = "neutral",
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      {...rest}
      className={cn(
        "inline-flex h-6 items-center whitespace-nowrap rounded-pill px-2 text-caption font-bold",
        tones[tone],
        className,
      )}
    />
  );
}
