"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { AuthError } from "next-auth";
import { auth, signIn } from "@/lib/auth";
import { db } from "@/lib/db";

export type FormState = { error?: string } | undefined;

const credSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(6, "Пароль минимум 6 символов"),
});

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = credSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const email = parsed.data.email.toLowerCase();
  const name = String(formData.get("name") ?? "").trim() || null;
  if (await db.user.findUnique({ where: { email } })) return { error: "Email уже зарегистрирован" };
  await db.user.create({
    data: { email, name, passwordHash: await bcrypt.hash(parsed.data.password, 10) },
  });
  try {
    await signIn("credentials", { email, password: parsed.data.password, redirectTo: "/" });
  } catch (e) {
    if (e instanceof AuthError) return { error: "Не удалось войти" };
    throw e;
  }
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? "").toLowerCase(),
      password: String(formData.get("password") ?? ""),
      redirectTo: String(formData.get("redirectTo") || "/"),
    });
  } catch (e) {
    if (e instanceof AuthError) return { error: "Неверный email или пароль" };
    throw e;
  }
}

export async function toggleStudied(questionId: string, studied: boolean) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;
  if (studied) {
    await db.progress.upsert({
      where: { userId_questionId: { userId, questionId } },
      create: { userId, questionId },
      update: {},
    });
  } else {
    await db.progress.deleteMany({ where: { userId, questionId } });
  }
  revalidatePath("/", "layout");
}
