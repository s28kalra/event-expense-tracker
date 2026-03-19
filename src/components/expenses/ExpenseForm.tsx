"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { expenseSchema, ExpenseInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaidByInput } from "./PaidByInput";
import { ExpenseWithPaidBy } from "@/types";

const PAYMENT_METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "DEBIT_CARD", label: "Debit Card" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "OTHER", label: "Other" },
];

const CATEGORIES = [
  { value: "FOOD", label: "Food" },
  { value: "LABOR", label: "Labor" },
  { value: "MATERIAL", label: "Material" },
  { value: "TRAVEL", label: "Travel" },
  { value: "UTILITIES", label: "Utilities" },
  { value: "OTHER", label: "Other" },
];

interface ExpenseFormProps {
  eventId: string;
  expense?: ExpenseWithPaidBy;
  onSuccess: (expense: ExpenseWithPaidBy) => void;
  onCancel: () => void;
}

export function ExpenseForm({ eventId, expense, onSuccess, onCancel }: ExpenseFormProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [paidBy, setPaidBy] = useState<{ userId?: string; name?: string }>({
    userId: expense?.paidByUserId ?? undefined,
    name: expense?.paidByName ?? expense?.paidByUser?.name ?? undefined,
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema),
    defaultValues: expense
      ? {
          title: expense.title,
          amount: String(expense.amount),
          date: new Date(expense.date).toISOString().split("T")[0],
          category: expense.category,
          paymentMethod: expense.paymentMethod,
          notes: expense.notes ?? "",
          paidByUserId: expense.paidByUserId ?? undefined,
          paidByName: expense.paidByName ?? undefined,
        }
      : {
          category: "OTHER",
          paymentMethod: "CASH",
          date: new Date().toISOString().split("T")[0],
        },
  });

  async function onSubmit(data: ExpenseInput) {
    setLoading(true);
    setError("");

    const payload = {
      ...data,
      paidByUserId: paidBy.userId,
      paidByName: paidBy.userId ? undefined : paidBy.name,
    };

    const url = expense
      ? `/api/expenses/${expense.id}`
      : `/api/events/${eventId}/expenses`;

    const res = await fetch(url, {
      method: expense ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Failed to save expense");
      setLoading(false);
      return;
    }

    const saved = await res.json();
    onSuccess(saved);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="title">Title</Label>
        <Input id="title" placeholder="What was this expense for?" {...register("title")} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="amount">Amount (₹)</Label>
          <Input id="amount" type="number" step="0.01" min="0" placeholder="0.00" {...register("amount")} />
          {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
        </div>

        <div className="space-y-1">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" {...register("date")} />
          {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Category</Label>
          <Select
            defaultValue={expense?.category ?? "OTHER"}
            onValueChange={(v) => setValue("category", v as ExpenseInput["category"])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label>Payment Method</Label>
          <Select
            defaultValue={expense?.paymentMethod ?? "CASH"}
            onValueChange={(v) => setValue("paymentMethod", v as ExpenseInput["paymentMethod"])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_METHODS.map((m) => (
                <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1">
        <Label>Paid by</Label>
        <PaidByInput
          onSelect={setPaidBy}
          defaultName={expense?.paidByUser?.name ?? expense?.paidByName ?? undefined}
          defaultUserId={expense?.paidByUserId ?? undefined}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea id="notes" placeholder="Any additional details..." rows={2} {...register("notes")} />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? "Saving..." : expense ? "Update expense" : "Add expense"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
