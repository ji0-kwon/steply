import { ChooseForm } from "@/components/choose-form";
import { Mascot } from "@/components/ui/Mascot";

// 첫 화면(온보딩 시작): 캐릭터는 이 화면에서만 한 마리, 글이 먼저 읽히도록 캐릭터는 글 위에 둔다.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 break-keep px-4 py-10 md:px-6 md:py-16">
      <Mascot state="default" size={160} className="w-32 md:w-40" />
      <h1 className="mt-6 text-h2 text-text-primary md:text-h1">지금 가장 궁금한 게 뭐야?</h1>
      <p className="mt-2 text-body-1 text-text-secondary">
        두 가지만 골라 주면, 나에게 맞는 지원제도를 같이 찾아볼게요.
      </p>
      <ChooseForm />
      <p className="mt-4 text-caption text-text-tertiary">
        이름이나 학교는 묻지 않아요. 고른 내용은 저장하지 않아요.
      </p>
    </main>
  );
}
