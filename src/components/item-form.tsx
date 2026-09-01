"use client";

import { ArrowLeft, Check } from "@phosphor-icons/react";
import { useActionState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  emptyActionState,
  type ActionState,
  type Category,
} from "@/lib/types";

const fieldClassName =
  "h-11 rounded-xl border-border bg-input text-base md:text-base";

type ItemFormProps = {
  categories: Category[];
  action: (
    prev: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
  month?: string;
  itemId?: string;
  defaultCategoryId?: string;
  defaultLabel?: string;
  defaultAmount?: string;
  submitLabel: string;
  onCancel?: () => void;
};

export function ItemForm({
  categories,
  action,
  month,
  itemId,
  defaultCategoryId,
  defaultLabel,
  defaultAmount,
  submitLabel,
  onCancel,
}: ItemFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    emptyActionState,
  );

  return (
    <form action={formAction} className="grid gap-3">
      {month ? <input type="hidden" name="month" value={month} /> : null}
      {itemId ? <input type="hidden" name="id" value={itemId} /> : null}
      <select
        name="category_id"
        required
        defaultValue={defaultCategoryId ?? categories[0]?.id}
        className={cn(fieldClassName, "px-2.5")}
      >
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      <Input
        name="label"
        required
        placeholder="Libellé"
        defaultValue={defaultLabel}
        className={fieldClassName}
      />
      <Input
        name="amount"
        required
        inputMode="decimal"
        placeholder="Montant"
        defaultValue={defaultAmount}
        className={fieldClassName}
      />
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {onCancel ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Retour"
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:text-wimm-soft"
          >
            <ArrowLeft size={26} aria-hidden />
          </button>
          <button
            type="submit"
            disabled={pending}
            aria-label={submitLabel}
            className={cn(
              buttonVariants({ size: "touch" }),
              "flex-1 rounded-xl border-0 bg-wimm-gradient text-black",
            )}
          >
            <Check size={24} aria-hidden />
          </button>
        </div>
      ) : (
        <button
          type="submit"
          disabled={pending}
          className={cn(
            buttonVariants({ size: "touch" }),
            "rounded-xl border-0 bg-wimm-gradient text-black",
          )}
        >
          {pending ? "Enregistrement…" : submitLabel}
        </button>
      )}
    </form>
  );
}
