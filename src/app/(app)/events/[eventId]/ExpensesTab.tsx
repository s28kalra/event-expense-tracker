"use client";

import { useState, useEffect } from "react";
import { ExpenseTable } from "@/components/expenses/ExpenseTable";
import { ExpenseWithPaidBy } from "@/types";

interface ExpensesTabProps {
  eventId: string;
  canEdit: boolean;
}

export function ExpensesTab({ eventId, canEdit }: ExpensesTabProps) {
  const [expenses, setExpenses] = useState<ExpenseWithPaidBy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/events/${eventId}/expenses?limit=100`)
      .then((r) => r.json())
      .then((data) => {
        setExpenses(data.expenses ?? []);
        setLoading(false);
      });
  }, [eventId]);

  return (
    <ExpenseTable
      eventId={eventId}
      expenses={expenses}
      canEdit={canEdit}
      loading={loading}
      onExpenseAdded={(e) => setExpenses((prev) => [e, ...prev])}
      onExpenseUpdated={(e) =>
        setExpenses((prev) => prev.map((x) => (x.id === e.id ? e : x)))
      }
      onExpenseDeleted={(id) =>
        setExpenses((prev) => prev.filter((x) => x.id !== id))
      }
    />
  );
}
