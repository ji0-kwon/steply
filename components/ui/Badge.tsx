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
        // 짧으면 한 줄 알약 모양, 기관 이름처럼 길면 화면 밖으로 넘치지 않고 줄을 바꾼다.
        "inline-flex min-h-6 max-w-full items-center break-keep rounded-md px-2 py-0.5 text-caption font-bold",
        tones[tone],
        className,
      )}
    />
  );
}
