"use client";

// 첫 화면의 선택 폼: 나이대 하나 + 하고 싶은 것 하나를 고르면 /programs?age=&goal= 로 이동한다.
// 선택값은 주소로만 넘어가고 저장하지 않는다. next/form 이 주소를 만들고 화면 이동을 맡는다.
import { useState } from "react";
import Form from "next/form";
import { AGES, GOALS } from "@/lib/choices";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChoiceChip } from "@/components/ui/ChoiceChip";
import { markSearchStart } from "@/components/min-loading";

export function ChooseForm() {
  const [age, setAge] = useState("");
  const [goal, setGoal] = useState("");
  const ready = age !== "" && goal !== "";

  return (
    // 폰에서는 간격을 줄여 "맞는 제도 보기" 버튼이 첫 화면 가까이에 오게 한다(컴퓨터는 그대로).
    <Card className="mt-5 md:mt-8">
      {/* 누른 시각만 기록해서, 목록 화면이 안내를 3초 보여 주게 한다(min-loading.tsx). */}
      <Form action="/programs" onSubmit={markSearchStart} className="flex flex-col gap-4 md:gap-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-body-1 md:mb-3 font-bold text-text-primary">나이대</legend>
          <div className="flex flex-wrap gap-2">
            {AGES.map((a) => (
              <ChoiceChip key={a.value} name="age" value={a.value} label={a.label} checked={age === a.value} onChange={setAge} />
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-body-1 md:mb-3 font-bold text-text-primary">지금 하고 싶은 것</legend>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((g) => (
              <ChoiceChip key={g.value} name="goal" value={g.value} label={g.label} checked={goal === g.value} onChange={setGoal} />
            ))}
          </div>
        </fieldset>

        {/* 폰: 둘 다 고르고 나면 버튼을 화면 아래에 붙여 바로 누를 수 있게 한다(사용자 승인, 2026-12-22).
            고르는 중에는 원래 자리에 두어 두 번째 질문을 가리지 않는다.
            카드 안에서만 붙어 있다가 카드 끝에 오면 제자리로 돌아간다.
            아래 여백의 safe-area 값은 viewport에 viewportFit:"cover"가 없어 지금은 0이라, 실제로는 1rem이 들어간다.
            컴퓨터(md~): 원래 자리 그대로. */}
        <div
          className={
            ready
              ? "sticky bottom-0 -mx-4 -mb-4 flex flex-col gap-2 rounded-b-lg border-t border-border bg-surface px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:static md:m-0 md:rounded-none md:border-0 md:bg-transparent md:p-0"
              : "flex flex-col gap-2"
          }
        >
          <Button type="submit" size="lg" disabled={!ready} className="w-full md:w-auto md:self-start">
            맞는 제도 보기
          </Button>
          {!ready && (
            <p className="text-caption text-text-tertiary">나이대와 하고 싶은 것을 골라 주면 볼 수 있어요.</p>
          )}
        </div>
      </Form>
    </Card>
  );
}
