import { Expense, User, PaymentMethod, ExpenseCategory } from "@prisma/client";
import { execSync } from "child_process";

type ExpenseWithPaidBy = Expense & {
  paidByUser: Pick<User, "id" | "name"> | null;
};

type ChartType = "pie" | "bar" | "line" | null;

export interface QueryResult {
  answer: string;
  chartType: ChartType;
  chartData: Record<string, unknown> | null;
}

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

const SYSTEM_PROMPT = (eventTitle: string) =>
  `You are an expense analysis assistant for an event called "${eventTitle}".
You have access to expense data and must answer queries about it.

When responding, always output valid JSON in this exact format:
{
  "answer": "A clear, concise text answer to the user's query",
  "chartType": "pie" | "bar" | "line" | null,
  "chartData": {
    "title": "Chart title",
    "data": [{ "name": "Label", "value": 123 }]
  } | null
}

Rules:
- If the user asks for a chart/visualization, set chartType and chartData appropriately
- chartData.data must be an array of { name: string, value: number } objects
- If no chart is needed, set chartType and chartData to null
- For monetary values, round to 2 decimal places
- Be concise in the answer field (2-3 sentences max)`;

function parseResult(text: string): QueryResult {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON found");
  return JSON.parse(jsonMatch[0]) as QueryResult;
}

async function queryViaSdk(
  userMessage: string,
  eventTitle: string
): Promise<QueryResult> {
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{ role: "user", content: userMessage }],
    system: SYSTEM_PROMPT(eventTitle),
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Non-text response");
  return parseResult(content.text);
}

function queryViaCli(userMessage: string, eventTitle: string): QueryResult {
  const fullPrompt = `${SYSTEM_PROMPT(eventTitle)}\n\n${userMessage}`;
  const escaped = fullPrompt.replace(/'/g, `'\\''`);
  const output = execSync(`claude -p '${escaped}'`, {
    timeout: 30000,
    encoding: "utf-8",
    env: { ...process.env, CLAUDECODE: undefined },
  });
  return parseResult(output);
}

export async function processExpenseQuery(
  query: string,
  expenses: ExpenseWithPaidBy[],
  eventTitle: string
): Promise<QueryResult> {
  const expenseSummary = expenses.map((e) => ({
    title: e.title,
    amount: Number(e.amount),
    date: e.date.toISOString().split("T")[0],
    category: CATEGORY_LABELS[e.category],
    paymentMethod: PAYMENT_METHOD_LABELS[e.paymentMethod],
    paidBy: e.paidByUser?.name ?? e.paidByName ?? "Unknown",
    notes: e.notes ?? "",
  }));

  const userMessage = `Expense data for "${eventTitle}":
${JSON.stringify(expenseSummary, null, 2)}

User query: ${query}`;

  try {
    if (process.env.ANTHROPIC_API_KEY) {
      return await queryViaSdk(userMessage, eventTitle);
    } else {
      return queryViaCli(userMessage, eventTitle);
    }
  } catch {
    return {
      answer: "Could not process query. Please try again.",
      chartType: null,
      chartData: null,
    };
  }
}
