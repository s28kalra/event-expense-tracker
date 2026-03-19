import Link from "next/link";
import { Calendar, Users, Receipt } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface EventCardProps {
  event: {
    id: string;
    title: string;
    description?: string | null;
    createdAt: Date;
    _count: { expenses: number; members: number };
    members: {
      role: string;
      userId: string;
      user: { id: string; name: string; image?: string | null };
    }[];
  };
  totalAmount: number;
  currentUserId: string;
}

export function EventCard({ event, totalAmount, currentUserId }: EventCardProps) {
  const myRole = event.members.find((m) => m.userId === currentUserId)?.role;

  return (
    <Link href={`/events/${event.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base leading-snug">{event.title}</CardTitle>
            {myRole && (
              <Badge variant={myRole === "OWNER" ? "default" : "secondary"} className="text-xs shrink-0">
                {myRole}
              </Badge>
            )}
          </div>
          {event.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {event.description}
            </p>
          )}
        </CardHeader>

        <CardContent className="flex-1">
          <div className="text-2xl font-bold">
            ₹{totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">Total spent</p>
        </CardContent>

        <CardFooter className="pt-0 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Receipt className="h-3 w-3" />
              {event._count.expenses}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {event._count.members}
            </span>
          </div>
          <div className="flex -space-x-2">
            {event.members.slice(0, 3).map((m) => (
              <Avatar key={m.userId} className="h-6 w-6 border-2 border-background">
                <AvatarImage src={m.user.image ?? ""} />
                <AvatarFallback className="text-[10px]">
                  {m.user.name.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ))}
            {event._count.members > 3 && (
              <div className="h-6 w-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px]">
                +{event._count.members - 3}
              </div>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
