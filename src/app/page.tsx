import {
  ArrowCircleLeft,
  ArrowCircleRight,
  TrashSimple,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";

import {
  addMonthlyItem,
  deleteMonthlyItem,
} from "@/app/expenses/actions";
import { AppShell } from "@/components/app-shell";
import { EmptyMonthStart } from "@/components/empty-month-start";
import { ItemForm } from "@/components/item-form";
import { formatEuro, toAmount } from "@/lib/money";
import {
  formatMonthLabel,
  isMonthAllowed,
  parseMonthKey,
  shiftMonth,
} from "@/lib/month";
import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  ExpenseItem,
  MonthlyItem,
} from "@/lib/types";

type HomeProps = {
  searchParams: Promise<{ month?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const requested = parseMonthKey(params.month);
  const monthKey = isMonthAllowed(requested) ? requested : parseMonthKey("");

  const supabase = await createClient();
  const [{ data: categories }, { data: items }, { data: template }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("id, slug, name, tracks_actuals, sort_order")
        .order("sort_order"),
      supabase
        .from("monthly_items")
        .select(
          "id, user_id, category_id, expense_item_id, label, amount, month, created_at",
        )
        .eq("month", `${monthKey}-01`)
        .order("created_at"),
      supabase
        .from("expense_items")
        .select("id, category_id, label, amount")
        .order("created_at"),
    ]);

  const categoryList = (categories ?? []) as Category[];
  const itemList = (items ?? []) as MonthlyItem[];
  const templateItems = (template ?? []) as Pick<
    ExpenseItem,
    "id" | "category_id" | "label" | "amount"
  >[];
  const total = itemList.reduce(
    (sum, item) => sum + toAmount(item.amount),
    0,
  );
  const previous = shiftMonth(monthKey, -1);
  const next = shiftMonth(monthKey, 1);

  return (
    <AppShell current="month">
      <div className="flex flex-col gap-8 py-4">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={isMonthAllowed(previous) ? `/?month=${previous}` : "/"}
              aria-label="Précédent"
              className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:text-wimm-soft"
            >
              <ArrowCircleLeft size={26} aria-hidden />
            </Link>
            <h1 className="text-center text-xl font-semibold tracking-tight">
              {formatMonthLabel(monthKey)}
            </h1>
            <Link
              href={isMonthAllowed(next) ? `/?month=${next}` : "/"}
              aria-label="Suivant"
              className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:text-wimm-soft"
            >
              <ArrowCircleRight size={26} aria-hidden />
            </Link>
          </div>
          <p className="text-center text-3xl font-semibold text-wimm-soft">
            {formatEuro(total)}
          </p>
        </header>

        {itemList.length === 0 ? (
          <EmptyMonthStart
            month={monthKey}
            categories={categoryList}
            templateItems={templateItems}
          />
        ) : (
          <>
            <div className="flex flex-col gap-6">
              {categoryList.map((category) => {
                const lines = itemList.filter(
                  (item) => item.category_id === category.id,
                );
                const subtotal = lines.reduce(
                  (sum, item) => sum + toAmount(item.amount),
                  0,
                );

                return (
                  <section
                    key={category.id}
                    className="flex flex-col gap-3"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                        {category.name}
                      </h2>
                      <p className="text-sm text-wimm-soft">
                        {formatEuro(subtotal)}
                      </p>
                    </div>
                    {lines.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        —
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {lines.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {item.label}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formatEuro(toAmount(item.amount))}
                              </p>
                            </div>
                            <form action={deleteMonthlyItem}>
                              <input
                                type="hidden"
                                name="id"
                                value={item.id}
                              />
                              <button
                                type="submit"
                                aria-label="Retirer"
                                className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:text-destructive"
                              >
                                <TrashSimple size={20} aria-hidden />
                              </button>
                            </form>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>

            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Ajouter ce mois-ci
              </h2>
              <ItemForm
                categories={categoryList}
                action={addMonthlyItem}
                month={monthKey}
                submitLabel="Ajouter au mois"
              />
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
