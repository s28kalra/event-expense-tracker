import { Event, Expense, EventMember, User, PaymentMethod, ExpenseCategory, Role } from "@prisma/client";

export type EventWithStats = Event & {
  _count: { expenses: number; members: number };
  members: (EventMember & { user: Pick<User, "id" | "name" | "image"> })[];
};

export type ExpenseWithPaidBy = Expense & {
  paidByUser: Pick<User, "id" | "name" | "image"> | null;
  createdBy: Pick<User, "id" | "name">;
};

export type EventMemberWithUser = EventMember & {
  user: Pick<User, "id" | "name" | "email" | "image">;
};

export type UserSearchResult = Pick<User, "id" | "name" | "email" | "image">;

export interface AnalyticsData {
  totalAmount: number;
  totalExpenses: number;
  highestExpense: number;
  topSpender: { name: string; amount: number } | null;
  mostUsedPaymentMethod: PaymentMethod | null;
  byPaymentMethod: { method: PaymentMethod; label: string; amount: number; count: number }[];
  byCategory: { category: ExpenseCategory; label: string; amount: number; count: number }[];
  byPerson: { name: string; amount: number; count: number }[];
  overTime: { date: string; amount: number }[];
}

export { PaymentMethod, ExpenseCategory, Role };
