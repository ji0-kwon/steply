"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { safeNext, withNext } from "@/lib/auth/redirect";

// 화면에 보여 줄 안내와, 오류가 났을 때 다시 채워 줄 값.
// 비밀번호는 돌려주지 않는다(안전). 이메일은 화면에서만 쓰고 로그나 저장소에 남기지 않는다.
export type AuthState = {
  message: string;
  tone?: "info";
  email?: string;
  over14?: boolean;
  link?: { href: string; label: string };
} | null;

const clean = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

const FILL_ALL = "이메일과 비밀번호를 모두 적어 주세요. 다시 해볼까?";

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = clean(formData.get("email")).trim();
  const password = clean(formData.get("password"));
  const next = safeNext(formData.get("next"));

  if (!email || !password) return { message: FILL_ALL, email };
  if (!hasSupabaseEnv()) {
    return { message: "지금은 로그인을 하지 못했어요. 잠시 뒤에 다시 해볼까?", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // 비밀번호가 틀린 경우만 "맞지 않아요". 그 밖(서버·인터넷 문제 등)은 따로 알린다.
    if (error.code === "invalid_credentials") {
      return { message: "이메일이나 비밀번호가 맞지 않아요. 다시 해볼까?", email };
    }
    return { message: "지금은 로그인을 하지 못했어요. 잠시 뒤에 다시 해볼까?", email };
  }

  redirect(next);
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = clean(formData.get("email")).trim();
  const password = clean(formData.get("password"));
  const isOver14 = formData.get("over14") === "on";
  const next = safeNext(formData.get("next"));
  const toLogin = { href: withNext("/login", next), label: "로그인하러 갈까?" };

  if (!isOver14) {
    return {
      message: "만 14세 이상만 가입할 수 있어요. 체크해 주면 계속할 수 있어요.",
      email,
      over14: false,
    };
  }
  if (!email || !password) return { message: FILL_ALL, email, over14: true };
  if (!hasSupabaseEnv()) {
    return { message: "지금은 가입을 하지 못했어요. 잠시 뒤에 다시 해볼까?", email, over14: true };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    if (error.code === "weak_password") {
      return {
        message: "비밀번호가 너무 짧거나 쉬워요. 6자 이상으로, 영문과 숫자를 섞어 만들어 볼까?",
        email,
        over14: true,
      };
    }
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      // 이유도 링크도 덧붙이지 않고 핵심만 알린다(사용자가 정한 문구).
      // 이 오류가 뜨는 것만으로 이미 쓰는 이메일이라는 걸 짐작할 수 있다는 점은 감수한다.
      // (화면 맨 아래에는 늘 "로그인하러 갈까?" 링크가 있어서 길이 막히지 않는다.)
      return { message: "가입에 쓸 수 없는 이메일이에요.", email, over14: true };
    }
    return { message: "지금은 가입을 하지 못했어요. 잠시 뒤에 다시 해볼까?", email, over14: true };
  }

  // 이메일 인증이 꺼져 있으면 가입과 동시에 로그인된다(session이 있다).
  if (!data.session) {
    return {
      message: "가입은 됐어요. 로그인 화면에서 로그인해 볼까?",
      tone: "info",
      email,
      over14: true,
      link: toLogin,
    };
  }

  redirect(next);
}

export async function logout() {
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
