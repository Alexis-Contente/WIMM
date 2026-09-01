"use client";

import { ArrowLeft, Check } from "@phosphor-icons/react";
import Link from "next/link";
import { useActionState, useState } from "react";

import {
  addMonthlyItem,
  applyTemplateToMonth,
} from "@/app/expenses/actions";
import { ItemForm } from "@/components/item-form";
import { buttonVariants } from "@/components/ui/button";
import { formatEuro, toAmount } from "@/lib/money";
import {
  emptyActionState,
  type Category,
  type ExpenseItem,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type EmptyMonthView = "choice" | "preview" | "scratch";

type TemplateLine = Pick<
  ExpenseItem,
  "id" | "category_id" | "label" | "amount"
>;

type EmptyMonthStartProps = {
  month: string;
  categories: Category[];
  templateItems: TemplateLine[];
};

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-12 items-center gap-2 self-start text-muted-foreground hover:text-wimm-soft"
    >
      <ArrowLeft size={22} aria-hidden />
      Retour
    </button>
  );
}

export function EmptyMonthStart({
  month,
  categories,
  templateItems,
}: EmptyMonthStartProps) {
  const [view, setView] = useState<EmptyMonthView>("choice");
  const [state, formAction, pending] = useActionState(
    applyTemplateToMonth,
    emptyActionState,
  );

  const templateTotal = templateItems.reduce(
    (sum, item) => sum + toAmount(item.amount),
    0,
  );
  const hasTemplate = templateItems.length > 0;

  if (view === "scratch") {
    return (
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Ajouter ce mois-ci
        </h2>
        <ItemForm
          categories={categories}
          action={addMonthlyItem}
          month={month}
          submitLabel="Ajouter au mois"
        />
        <BackButton onClick={() => setView("choice")} />
      </section>
    );
  }

  if (view === "preview") {
    return (
      <div className="flex flex-col gap-6">
        {categories.map((category) => {
          const lines = templateItems.filter(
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
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
        <form action={formAction} className="flex flex-col gap-3">
          <input type="hidden" name="month" value={month} />
          {state.error ? (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView("choice")}
              aria-label="Retour"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:text-wimm-soft"
            >
              <ArrowLeft size={26} aria-hidden />
            </button>
            <button
              type="submit"
              disabled={pending}
              aria-label="Confirmer"
              className={cn(
                buttonVariants({ size: "touch" }),
                "flex-1 rounded-xl border-0 bg-wimm-gradient text-black",
              )}
            >
              <Check size={24} aria-hidden />
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {hasTemplate ? (
        <button
          type="button"
          onClick={() => setView("preview")}
          className={cn(
            buttonVariants({ size: "touch" }),
            "rounded-xl border-0 bg-wimm-gradient text-black",
          )}
        >
          {`Utiliser le modèle · ${formatEuro(templateTotal)}`}
        </button>
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          Ton modèle est vide.{" "}
          <Link href="/panel" className="text-wimm-soft underline">
            L’éditer
          </Link>
        </p>
      )}
      <button
        type="button"
        onClick={() => setView("scratch")}
        className="h-12 text-sm text-muted-foreground hover:text-wimm-soft"
      >
        Partir de zéro
      </button>
    </div>
  );
}
