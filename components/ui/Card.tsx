import { cn } from "./cn";

type Props = React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "interactive" | "character";
};

const variants = {
  default: "bg-surface border border-border shadow-1",
  interactive:
    "bg-surface border border-border shadow-1 transition duration-normal ease-standard hover:shadow-2 hover:bg-primary-subtle focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-border-focus",
  character: "bg-surface-muted rounded-xl p-6 md:p-8 border border-border",
};

export function Card({ variant = "default", className, ...rest }: Props) {
  return (
    <div
      {...rest}
      className={cn(variant !== "character" && "rounded-lg p-4 md:p-5", variants[variant], className)}
    />
  );
}
