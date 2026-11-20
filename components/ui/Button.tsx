import { cn } from "./cn";

type Variant = "primary" | "secondary" | "tertiary";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active",
  secondary: "bg-secondary-soft text-text-primary hover:bg-secondary active:bg-secondary",
  tertiary: "bg-transparent text-primary-hover hover:bg-primary-subtle active:bg-secondary-soft",
};
const sizes: Record<Size, string> = { sm: "h-9 px-4", md: "h-11 px-5", lg: "h-12 px-6" };

// 링크(<a>)를 버튼처럼 보이게 할 때도 같은 모양을 쓰도록 클래스만 따로 꺼내 쓸 수 있다.
export function buttonStyles(opts: { variant?: Variant; size?: Size; className?: string } = {}) {
  const { variant = "primary", size = "md", className } = opts;
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-pill text-button transition duration-fast ease-standard",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
    "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-text-disabled",
    variants[variant],
    sizes[size],
    className,
  );
}

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function Button({ variant = "primary", size = "md", loading, disabled, className, children, ...rest }: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonStyles({ variant, size, className })}
    >
      {loading && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-circle border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}
