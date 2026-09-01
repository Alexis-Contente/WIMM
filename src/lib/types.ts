export type Category = {
  id: string;
  slug: string;
  name: string;
  tracks_actuals: boolean;
  sort_order: number;
};

export type ExpenseItem = {
  id: string;
  user_id: string;
  category_id: string;
  label: string;
  amount: number;
  created_at: string;
};

export type MonthlyItem = {
  id: string;
  user_id: string;
  category_id: string;
  expense_item_id: string | null;
  label: string;
  amount: number;
  month: string;
  created_at: string;
};

export type ActionState = {
  error: string | null;
};

export const emptyActionState: ActionState = { error: null };
