"use client";

import { ArrowLeft, TrashSimple } from "@phosphor-icons/react";
import { useState } from "react";

import { ItemForm } from "@/components/item-form";
import { formatAmountInput, formatEuro, toAmount } from "@/lib/money";
import type { ActionState, Category } from "@/lib/types";

type ItemMode = "view" | "edit" | "confirm";

type EditableItemProps = {
  id: string;
  label: string;
  amount: string | number;
  categoryId: string;
  categories: Category[];
  updateAction: (
    prev: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
  deleteAction: (formData: FormData) => Promise<void>;
  deleteLabel: string;
  submitLabel: string;
};

export function EditableItem({
  id,
  label,
  amount,
  categoryId,
  categories,
  updateAction,
  deleteAction,
  deleteLabel,
  submitLabel,
}: EditableItemProps) {
  const [mode, setMode] = useState<ItemMode>("view");

  return (
    <li className="rounded-xl border border-border px-3 py-3">
      {mode === "edit" ? (
        <ItemForm
          key={id}
          categories={categories}
          action={updateAction}
          itemId={id}
          defaultCategoryId={categoryId}
          defaultLabel={label}
          defaultAmount={formatAmountInput(amount)}
          submitLabel={submitLabel}
          onCancel={() => setMode("view")}
        />
      ) : mode === "confirm" ? (
        <div className="flex items-center gap-3">
          <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
            {`Supprimer « ${label} » ?`}
          </p>
          <button
            type="button"
            onClick={() => setMode("view")}
            aria-label="Retour"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:text-wimm-soft"
          >
            <ArrowLeft size={22} aria-hidden />
          </button>
          <form action={deleteAction}>
            <input type="hidden" name="id" value={id} />
            <button
              type="submit"
              aria-label={deleteLabel}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-destructive"
            >
              <TrashSimple size={20} aria-hidden />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className="min-w-0 flex-1 text-left"
          >
            <p className="truncate font-medium">{label}</p>
            <p className="text-sm text-muted-foreground">
              {formatEuro(toAmount(amount))}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setMode("confirm")}
            aria-label={deleteLabel}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:text-destructive"
          >
            <TrashSimple size={20} aria-hidden />
          </button>
        </div>
      )}
    </li>
  );
}
