import { TrashSimple } from "@phosphor-icons/react/ssr";

import { deleteExpenseItem, addExpenseItem } from "@/app/expenses/actions";
import { AppShell } from "@/components/app-shell";
import { ItemForm } from "@/components/item-form";
import { formatEuro, toAmount } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import type { Category, ExpenseItem } from "@/lib/types";

export default async function PanelPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: items }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug, name, tracks_actuals, sort_order")
      .order("sort_order"),
    supabase
      .from("expense_items")
      .select("id, user_id, category_id, label, amount, created_at")
      .order("created_at"),
  ]);

  const categoryList = (categories ?? []) as Category[];
  const itemList = (items ?? []) as ExpenseItem[];
  const total = itemList.reduce(
    (sum, item) => sum + toAmount(item.amount),
    0,
  );

  return (
    <AppShell current="panel">
      <div className="flex flex-col gap-8 py-4">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Modèle
          </h1>
          <p className="text-sm text-muted-foreground">
            Ces lignes peuvent être appliquées à un mois vide.
          </p>
          <p className="pt-2 text-lg font-medium text-wimm-soft">
            {formatEuro(total)}
          </p>
        </header>

        {categoryList.length === 0 ? (
          <p className="text-sm text-destructive">
            Les catégories ne sont pas encore en base. Exécute la
            migration SQL.
          </p>
        ) : (
          <ItemForm
            categories={categoryList}
            action={addExpenseItem}
            submitLabel="Ajouter au modèle"
          />
        )}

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
              <section key={category.id} className="flex flex-col gap-3">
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
                    Aucune ligne.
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
                        <form action={deleteExpenseItem}>
                          <input type="hidden" name="id" value={item.id} />
                          <button
                            type="submit"
                            aria-label="Supprimer"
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
      </div>
    </AppShell>
  );
}
