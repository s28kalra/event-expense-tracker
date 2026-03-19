"use client";

import { useState, useEffect } from "react";
import { SummaryCards } from "@/components/charts/SummaryCards";
import { PaymentMethodPie } from "@/components/charts/PaymentMethodPie";
import { SpendingByPersonBar } from "@/components/charts/SpendingByPersonBar";
import { SpendingOverTimeLine } from "@/components/charts/SpendingOverTimeLine";
import { CategoryBar } from "@/components/charts/CategoryBar";
import { Skeleton } from "@/components/ui/skeleton";
import { AnalyticsData } from "@/types";

interface AnalyticsTabProps {
  eventId: string;
}

export function AnalyticsTab({ eventId }: AnalyticsTabProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/events/${eventId}/analytics`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, [eventId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.totalExpenses === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p>No expense data to display yet.</p>
        <p className="text-sm mt-1">Add some expenses to see analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SummaryCards data={data} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PaymentMethodPie data={data.byPaymentMethod} />
        <SpendingByPersonBar data={data.byPerson} />
        <CategoryBar data={data.byCategory} />
        <SpendingOverTimeLine data={data.overTime} />
      </div>
    </div>
  );
}
