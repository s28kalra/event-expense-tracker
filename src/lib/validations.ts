import { z } from "zod";
import { PaymentMethod, ExpenseCategory, Role } from "@prisma/client";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const eventSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(100),
  description: z.string().max(500).optional(),
  coverImage: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export const expenseSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  amount: z
    .string()
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date",
  }),
  category: z.nativeEnum(ExpenseCategory),
  paymentMethod: z.nativeEnum(PaymentMethod),
  paidByUserId: z.string().optional(),
  paidByName: z.string().optional(),
  notes: z.string().max(1000).optional(),
});

export const memberSchema = z.object({
  userId: z.string().min(1),
  role: z.nativeEnum(Role),
});

export const querySchema = z.object({
  eventId: z.string().min(1),
  query: z.string().min(1, "Query cannot be empty").max(500),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type EventInput = z.infer<typeof eventSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type MemberInput = z.infer<typeof memberSchema>;
export type QueryInput = z.infer<typeof querySchema>;
