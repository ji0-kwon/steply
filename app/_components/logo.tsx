import { Icon } from "./icons";

/** Steply 로고 (계단 아이콘 + 글자) */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="inline-flex size-[38px] items-center justify-center rounded-xl bg-brand text-ink">
        <Icon name="steps" size={22} strokeWidth={2.4} />
      </span>
      <span className="font-brand text-[24px] font-extrabold leading-[30px] tracking-[-0.01em]">
        Step<span className="text-brand-ink">ly</span>
      </span>
    </span>
  );
}
