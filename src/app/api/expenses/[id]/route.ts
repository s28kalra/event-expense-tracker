import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validations";

async function getExpenseAndCheckAccess(expenseId: string, userId: string) {
  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
    include: { event: { include: { members: true } } },
  });
  if (!expense) return { expense: null, member: null };

  const member = expense.event.members.find((m) => m.userId === userId);
  return { expense, member: member ?? null };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { expense, member } = await getExpenseAndCheckAccess(id, session.user.id);

  if (!expense || !member) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(expense);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { expense, member } = await getExpenseAndCheckAccess(id, session.user.id);

  if (!expense || !member) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (member.role === "VIEWER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = expenseSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { amount, date, paidByUserId, paidByName, ...rest } = parsed.data;

  const updated = await prisma.expense.update({
    where: { id },
    data: {
      ...rest,
      ...(amount && { amount: parseFloat(amount) }),
      ...(date && { date: new Date(date) }),
      ...(paidByUserId !== undefined && {
        paidByUserId: paidByUserId || null,
        paidByName: paidByUserId ? null : paidByName || null,
      }),
    },
    include: {
      paidByUser: { select: { id: true, name: true, image: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { expense, member } = await getExpenseAndCheckAccess(id, session.user.id);

  if (!expense || !member) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (member.role === "VIEWER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.expense.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
