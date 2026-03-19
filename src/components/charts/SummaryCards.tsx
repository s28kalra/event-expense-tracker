import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsData } from "@/types";
import { TrendingUp, Receipt, ArrowUpCircle, CreditCard, User } from "lucide-react";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  UPI: "UPI",
  DEBIT_CARD: "Debit Card",
  CREDIT_CARD: "Credit Card",
  BANK_TRANSFER: "Bank Transfer",
  OTHER: "Other",
};

interface SummaryCardsProps {
  data: AnalyticsData;
}

export function SummaryCards({ data }: SummaryCardsProps) {
  const cards = [
    {
      title: "Total Spent",
      value: `₹${data.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
      sub: `${data.totalExpenses} expense${data.totalExpenses !== 1 ? "s" : ""}`,
      icon: TrendingUp,
    },
    {
      title: "Highest Expense",
      value: `₹${data.highestExpense.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
      sub: "Single transaction",
      icon: ArrowUpCircle,
    },
    {
      title: "Top Spender",
      value: data.topSpender?.name ?? "—",
      sub: data.topSpender
        ? `₹${data.topSpender.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
        : "No data",
      icon: User,
    },
    {
      title: "Most Used Payment",
      value: data.mostUsedPaymentMethod
        ? PAYMENT_METHOD_LABELS[data.mostUsedPaymentMethod]
        : "—",
      sub: data.mostUsedPaymentMethod
        ? `${data.byPaymentMethod.find((m) => m.method === data.mostUsedPaymentMethod)?.count ?? 0} transactions`
        : "No data",
      icon: CreditCard,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold truncate">{card.value}</div>
            <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
