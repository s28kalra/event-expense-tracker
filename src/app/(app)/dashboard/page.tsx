import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/lib/button-variants";
import { EventCard } from "@/components/events/EventCard";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth();

  const events = await prisma.event.findMany({
    where: {
      members: { some: { userId: session!.user!.id } },
    },
    include: {
      _count: { select: { expenses: true, members: true } },
      members: {
        include: { user: { select: { id: true, name: true, image: true } } },
        take: 5,
      },
      expenses: {
        select: { amount: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Events</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {events.length} event{events.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/events/new" className={cn(buttonVariants(), "inline-flex items-center gap-2")}>
          <Plus className="h-4 w-4" />
          New Event
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-20 border rounded-lg bg-muted/30">
          <p className="text-muted-foreground mb-4">No events yet</p>
          <Link href="/events/new" className={cn(buttonVariants(), "inline-flex items-center gap-2")}>
            <Plus className="h-4 w-4" />
            Create your first event
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => {
            const total = event.expenses.reduce(
              (sum, e) => sum + Number(e.amount),
              0
            );
            return (
              <EventCard
                key={event.id}
                event={event}
                totalAmount={total}
                currentUserId={session!.user!.id!}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
