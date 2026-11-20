import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { storiesFor } from "@/data/stories";
import type { GoalValue } from "@/lib/choices";

// 예시 경험담(읽기 전용). 모든 이야기에 "예시 이야기예요"를 눈에 띄게 붙이고,
// 실제 사람의 이야기가 아니라는 설명을 맨 위에 둔다. 글쓰기·댓글 버튼은 두지 않는다.
export function StorySection({ goal }: { goal: GoalValue }) {
  const stories = storiesFor(goal);
  if (stories.length === 0) return null;
  return (
    <section aria-labelledby="stories-title" className="mt-12">
      <h2 id="stories-title" className="text-h3 text-text-primary">
        비슷한 마음이었던 사람들의 이야기
      </h2>
      <p className="mt-2 text-body-2 text-text-secondary">
        이해를 돕기 위해 만든 예시예요. 실제 사람의 이야기가 아니에요.
      </p>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {stories.map((s) => (
          <li key={s.id}>
            <Card className="flex h-full flex-col gap-2">
              <Badge tone="info" className="self-start">
                예시 이야기예요
              </Badge>
              <h3 className="text-body-1 font-bold text-text-primary">{s.title}</h3>
              <p className="text-body-2 text-text-secondary">{s.body}</p>
              <p className="mt-auto pt-1 text-caption text-text-tertiary">{s.who}</p>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
