import Link from "next/link";
import { withNext } from "@/lib/auth/redirect";
import type { SavedState } from "@/lib/saved/queries";
import { SaveButton } from "@/components/save-button";
import { buttonStyles } from "@/components/ui/Button";

// 제도 카드·상세에 들어가는 저장 영역.
// 로그인했으면 저장 버튼, 로그아웃이면 "로그인하면 저장할 수 있어요"(누르면 로그인 뒤 이 화면으로 돌아온다).
// 저장 상태를 읽지 못했을 때는 잘못된 상태를 보여 주지 않으려고 아무것도 보여 주지 않는다.
export function SaveControl({
  saved,
  programId,
  programName,
  here,
  linkClassName,
}: {
  saved: SavedState;
  programId: string;
  programName: string;
  /** 지금 보고 있는 화면의 주소(로그인 뒤에 돌아올 곳) */
  here: string;
  /** 로그아웃 상태의 글자 링크 모양을 바깥에서 맞출 때(예: 왼쪽 줄 맞추기) */
  linkClassName?: string;
}) {
  if (saved.status === "error") return null;
  if (saved.status === "anon") {
    return (
      <Link
        href={withNext("/login", here)}
        className={buttonStyles({ variant: "tertiary", className: linkClassName })}
      >
        로그인하면 저장할 수 있어요
      </Link>
    );
  }
  return (
    <SaveButton
      programId={programId}
      programName={programName}
      initialSaved={saved.ids.includes(programId)}
      loginNext={here}
    />
  );
}
