import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PaymentMethod, ExpenseCategory } from "@prisma/client";
import { AnalyticsData } from "@/types";

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Cash",
  UPI: "UPI",
  DEBIT_CARD: "Debit Card",
  CREDIT_CARD: "Credit Card",
  BANK_TRANSFER: "Bank Transfer",
  OTHER: "Other",
};

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  FOOD: "Food",
  LABOR: "Labor",
  MATERIAL: "Material",
  TRAVEL: "Travel",
  UTILITIES: "Utilities",
  OTHER: "Other",
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: eventId } = await params;

  const member = await prisma.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId: session.user.id } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const expenses = await prisma.expense.findMany({
    where: { eventId },
    include: { paidByUser: { select: { id: true, name: true } } },
    orderBy: { date: "asc" },
  });

  const totalAmount = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalExpenses = expenses.length;
  const highestExpense = expenses.reduce(
    (max, e) => Math.max(max, Number(e.amount)),
    0
  );

  // By payment method
  const methodMap = new Map<PaymentMethod, { amount: number; count: number }>();
  for (const e of expenses) {
    const cur = methodMap.get(e.paymentMethod) ?? { amount: 0, count: 0 };
    methodMap.set(e.paymentMethod, {
      amount: cur.amount + Number(e.amount),
      count: cur.count + 1,
    });
  }
  const byPaymentMethod = Array.from(methodMap.entries()).map(([method, data]) => ({
    method,
    label: PAYMENT_METHOD_LABELS[method],
    ...data,
  }));

  // By category
  const categoryMap = new Map<ExpenseCategory, { amount: number; count: number }>();
  for (const e of expenses) {
    const cur = categoryMap.get(e.category) ?? { amount: 0, count: 0 };
    categoryMap.set(e.category, {
      amount: cur.amount + Number(e.amount),
      count: cur.count + 1,
    });
  }
  const byCategory = Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    label: CATEGORY_LABELS[category],
    ...data,
  }));

  // By person
  const personMap = new Map<string, { amount: number; count: number }>();
  for (const e of expenses) {
    const name = e.paidByUser?.name ?? e.paidByName ?? "Unknown";
    const cur = personMap.get(name) ?? { amount: 0, count: 0 };
    personMap.set(name, {
      amount: cur.amount + Number(e.amount),
      count: cur.count + 1,
    });
  }
  const byPerson = Array.from(personMap.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.amount - a.amount);

  const topSpender = byPerson[0] ?? null;

  // Most used payment method
  const mostUsedPaymentMethod =
    byPaymentMethod.sort((a, b) => b.count - a.count)[0]?.method ?? null;

  // Over time (group by date)
  const timeMap = new Map<string, number>();
  for (const e of expenses) {
    const date = e.date.toISOString().split("T")[0];
    timeMap.set(date, (timeMap.get(date) ?? 0) + Number(e.amount));
  }
  const overTime = Array.from(timeMap.entries())
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const analytics: AnalyticsData = {
    totalAmount,
    totalExpenses,
    highestExpense,
    topSpender,
    mostUsedPaymentMethod,
    byPaymentMethod,
    byCategory,
    byPerson,
    overTime,
  };

  return NextResponse.json(analytics);
}
