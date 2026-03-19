"use client";

import { QueryInterface } from "@/components/query/QueryInterface";

export function QueryTab({ eventId }: { eventId: string }) {
  return <QueryInterface eventId={eventId} />;
}
