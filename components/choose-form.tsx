"use client";

// 첫 화면의 선택 폼: 나이대 하나 + 하고 싶은 것 하나를 고르면 /programs?age=&goal= 로 이동한다.
// 선택값은 주소로만 넘어가고 저장하지 않는다. next/form 이 주소를 만들고 화면 이동을 맡는다.
import { useState } from "react";
import Form from "next/form";
import { AGES, GOALS } from "@/lib/choices";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChoiceChip } from "@/components/ui/ChoiceChip";

export function ChooseForm() {
  const [age, setAge] = useState("");
  const [goal, setGoal] = useState("");
  const ready = age !== "" && goal !== "";

  return (
    <Card className="mt-8">
      <Form action="/programs" className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-body-1 font-bold text-text-primary">나이대</legend>
          <div className="flex flex-wrap gap-2">
            {AGES.map((a) => (
              <ChoiceChip key={a.value} name="age" value={a.value} label={a.label} checked={age === a.value} onChange={setAge} />
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-body-1 font-bold text-text-primary">지금 하고 싶은 것</legend>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((g) => (
              <ChoiceChip key={g.value} name="goal" value={g.value} label={g.label} checked={goal === g.value} onChange={setGoal} />
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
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
