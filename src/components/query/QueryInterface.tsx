"use client";

import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { DynamicChart } from "./DynamicChart";

interface QueryResult {
  answer: string;
  chartType: "pie" | "bar" | "line" | null;
  chartData: {
    title: string;
    data: { name: string; value: number }[];
  } | null;
  executionTime?: number;
}

interface QueryInterfaceProps {
  eventId: string;
}

const EXAMPLE_QUERIES = [
  "Total amount paid by UPI",
  "Who spent the most?",
  "Show all cash payments",
  "Create a pie chart by payment method",
  "Expenses by category as a bar chart",
];

export function QueryInterface({ eventId }: QueryInterfaceProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Array<{ query: string; result: QueryResult }>>([]);
  const [error, setError] = useState("");

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, query: query.trim() }),
    });

    if (!res.ok) {
      setError("Failed to process query. Try again.");
      setLoading(false);
      return;
    }

    const result: QueryResult = await res.json();
    setResults((prev) => [{ query: query.trim(), result }, ...prev].slice(0, 5));
    setQuery("");
    setLoading(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">AI Query</h2>
        <p className="text-sm text-muted-foreground">
          Ask anything about this event&apos;s expenses in plain English.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {EXAMPLE_QUERIES.map((q) => (
          <button
            key={q}
            onClick={() => setQuery(q)}
            className="text-xs px-3 py-1.5 rounded-full border hover:bg-muted transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Textarea
          placeholder="e.g. Total amount paid by UPI, or create a pie chart by payment method..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          className="resize-none flex-1"
        />
        <Button type="submit" disabled={loading || !query.trim()} className="self-end">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-4">
        {results.map((item, i) => (
          <Card key={i}>
            <CardContent className="pt-4 space-y-3">
              <div className="flex items-start gap-2">
                <div className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded font-medium shrink-0">
                  You
                </div>
                <p className="text-sm">{item.query}</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="text-xs bg-muted px-2 py-0.5 rounded font-medium shrink-0">
                  AI
                </div>
                <div className="flex-1 space-y-3">
                  <p className="text-sm">{item.result.answer}</p>
                  {item.result.chartType && item.result.chartData && (
                    <DynamicChart
                      type={item.result.chartType}
                      title={item.result.chartData.title}
                      data={item.result.chartData.data}
                    />
                  )}
                  {item.result.executionTime && (
                    <p className="text-xs text-muted-foreground">
                      {item.result.executionTime}ms
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
