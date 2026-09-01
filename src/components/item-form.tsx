"use client";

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
  defaultCategoryId?: string;
  submitLabel: string;
};

export function ItemForm({
  categories,
  action,
  month,
  defaultCategoryId,
  submitLabel,
}: ItemFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    emptyActionState,
  );

  return (
    <form action={formAction} className="grid gap-3">
      {month ? <input type="hidden" name="month" value={month} /> : null}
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
        className={fieldClassName}
      />
      <Input
        name="amount"
        required
        inputMode="decimal"
        placeholder="Montant"
        className={fieldClassName}
      />
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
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
    </form>
  );
}
