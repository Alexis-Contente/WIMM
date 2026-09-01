"use server";

import { revalidatePath } from "next/cache";

import { parseAmount } from "@/lib/money";
import { monthStartDate, parseMonthKey } from "@/lib/month";
import { createClient } from "@/lib/supabase/server";
import {
  emptyActionState,
  type ActionState,
  type ExpenseItem,
} from "@/lib/types";

async function requireUserId(): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || typeof userId !== "string") {
    throw new Error("Non authentifié.");
  }
  return userId;
}

function readLabel(formData: FormData): string | null {
  const label = String(formData.get("label") ?? "").trim();
  return label.length > 0 ? label : null;
}

export async function addExpenseItem(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const categoryId = String(formData.get("category_id") ?? "");
  const label = readLabel(formData);
  const amount = parseAmount(formData.get("amount"));

  if (!categoryId || !label || amount === null) {
    return { error: "Libellé et montant valides requis." };
  }

  const userId = await requireUserId();
  const supabase = await createClient();
  const { error } = await supabase.from("expense_items").insert({
    user_id: userId,
    category_id: categoryId,
    label,
    amount,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/panel");
  revalidatePath("/");
  return emptyActionState;
}

export async function deleteExpenseItem(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return;
  }

  const userId = await requireUserId();
  const supabase = await createClient();
  await supabase
    .from("expense_items")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/panel");
  revalidatePath("/");
}

export async function ensureMonthSnapshot(monthKey: string): Promise<void> {
  const month = parseMonthKey(monthKey);
  const monthDate = monthStartDate(month);
  const userId = await requireUserId();
  const supabase = await createClient();

  const { error: snapshotError } = await supabase
    .from("month_snapshots")
    .insert({ user_id: userId, month: monthDate });

  if (snapshotError) {
    return;
  }

  const { data: items, error: itemsError } = await supabase
    .from("expense_items")
    .select("id, category_id, label, amount")
    .eq("user_id", userId);

  if (itemsError || !items?.length) {
    return;
  }

  const rows = (items as Pick<
    ExpenseItem,
    "id" | "category_id" | "label" | "amount"
  >[]).map((item) => ({
    user_id: userId,
    category_id: item.category_id,
    expense_item_id: item.id,
    label: item.label,
    amount: item.amount,
    month: monthDate,
  }));

  await supabase.from("monthly_items").insert(rows);
}

export async function addMonthlyItem(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const categoryId = String(formData.get("category_id") ?? "");
  const monthKey = parseMonthKey(String(formData.get("month") ?? ""));
  const label = readLabel(formData);
  const amount = parseAmount(formData.get("amount"));

  if (!categoryId || !label || amount === null) {
    return { error: "Libellé et montant valides requis." };
  }

  const userId = await requireUserId();
  const supabase = await createClient();
  const { error } = await supabase.from("monthly_items").insert({
    user_id: userId,
    category_id: categoryId,
    expense_item_id: null,
    label,
    amount,
    month: monthStartDate(monthKey),
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  return emptyActionState;
}

export async function deleteMonthlyItem(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return;
  }

  const userId = await requireUserId();
  const supabase = await createClient();
  await supabase
    .from("monthly_items")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  revalidatePath("/");
}
