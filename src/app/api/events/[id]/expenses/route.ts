import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validations";

export async function GET(
  req: Request,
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

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");
  const paymentMethod = searchParams.get("paymentMethod");
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const where = {
    eventId,
    ...(paymentMethod && { paymentMethod: paymentMethod as never }),
    ...(category && { category: category as never }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: "insensitive" as const } },
        { notes: { contains: search, mode: "insensitive" as const } },
      ],
    }),
    ...(from || to
      ? {
          date: {
            ...(from && { gte: new Date(from) }),
            ...(to && { lte: new Date(to) }),
          },
        }
      : {}),
  };

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      include: {
        paidByUser: { select: { id: true, name: true, image: true } },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.expense.count({ where }),
  ]);

  return NextResponse.json({ expenses, total, page, limit });
}

export async function POST(
  req: Request,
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
  if (!member || member.role === "VIEWER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = expenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { amount, date, paidByUserId, paidByName, ...rest } = parsed.data;

  const expense = await prisma.expense.create({
    data: {
      ...rest,
      amount: parseFloat(amount),
      date: new Date(date),
      eventId,
      createdById: session.user.id,
      paidByUserId: paidByUserId || null,
      paidByName: paidByUserId ? null : paidByName || null,
    },
    include: {
      paidByUser: { select: { id: true, name: true, image: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(expense, { status: 201 });
}
