import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buttonVariants } from "@/lib/button-variants";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, BarChart2, MessageSquare } from "lucide-react";
import { ExpensesTab } from "./ExpensesTab";
import { AnalyticsTab } from "./AnalyticsTab";
import { MembersTab } from "./MembersTab";
import { QueryTab } from "./QueryTab";
import { cn } from "@/lib/utils";

export default async function EventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const { eventId } = await params;

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
        },
      },
      _count: { select: { expenses: true } },
    },
  });

  if (!event) notFound();

  const myMembership = event.members.find((m) => m.userId === session.user?.id);
  if (!myMembership) notFound();

  const canEdit = myMembership.role === "OWNER" || myMembership.role === "EDITOR";
  const isOwner = myMembership.role === "OWNER";

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight truncate">{event.title}</h1>
            <Badge variant={isOwner ? "default" : "secondary"}>
              {myMembership.role}
            </Badge>
          </div>
          {event.description && (
            <p className="text-muted-foreground text-sm mt-1">{event.description}</p>
          )}
        </div>
      </div>

      <Tabs defaultValue="expenses">
        <TabsList>
          <TabsTrigger value="expenses">
            Expenses ({event._count.expenses})
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="query">
            <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
            AI Query
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users className="h-3.5 w-3.5 mr-1.5" />
            Members ({event.members.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="mt-6">
          <ExpensesTab eventId={eventId} canEdit={canEdit} />
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <AnalyticsTab eventId={eventId} />
        </TabsContent>

        <TabsContent value="query" className="mt-6">
          <QueryTab eventId={eventId} />
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <MembersTab
            eventId={eventId}
            members={event.members}
            isOwner={isOwner}
            currentUserId={session.user?.id ?? ""}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
