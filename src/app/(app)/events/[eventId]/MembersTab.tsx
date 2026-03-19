"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UserSearchResult } from "@/types";
import { Role } from "@prisma/client";
import { Search, Trash2 } from "lucide-react";

interface Member {
  id: string;
  userId: string;
  role: Role;
  user: { id: string; name: string; email: string; image: string | null };
}

interface MembersTabProps {
  eventId: string;
  members: Member[];
  isOwner: boolean;
  currentUserId: string;
}

const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Owner",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};

export function MembersTab({ eventId, members: initialMembers, isOwner, currentUserId }: MembersTabProps) {
  const [members, setMembers] = useState(initialMembers);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [addingUserId, setAddingUserId] = useState<string | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  async function handleSearch(q: string) {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    const res = await fetch(`/api/users/search?q=${encodeURIComponent(q)}`);
    const data: UserSearchResult[] = await res.json();
    // Filter out already-members
    setSearchResults(data.filter((u) => !members.some((m) => m.userId === u.id)));
    setSearching(false);
  }

  async function handleAddMember(user: UserSearchResult, role: Role = "VIEWER") {
    setAddingUserId(user.id);
    const res = await fetch(`/api/events/${eventId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, role }),
    });
    if (res.ok) {
      const newMember = await res.json();
      setMembers((prev) => [...prev, newMember]);
      setSearchResults((prev) => prev.filter((u) => u.id !== user.id));
      setSearchQuery("");
    }
    setAddingUserId(null);
  }

  async function handleRoleChange(userId: string, role: Role) {
    const res = await fetch(`/api/events/${eventId}/members/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      const updated = await res.json();
      setMembers((prev) => prev.map((m) => (m.userId === userId ? updated : m)));
    }
  }

  async function handleRemove() {
    if (!removeId) return;
    setRemoving(true);
    await fetch(`/api/events/${eventId}/members/${removeId}`, { method: "DELETE" });
    setMembers((prev) => prev.filter((m) => m.userId !== removeId));
    setRemoveId(null);
    setRemoving(false);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {isOwner && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Invite member</p>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          {searching && <p className="text-xs text-muted-foreground">Searching...</p>}
          {searchResults.length > 0 && (
            <div className="border rounded-md overflow-hidden">
              {searchResults.map((user) => (
                <div key={user.id} className="flex items-center gap-3 p-3 hover:bg-muted/50 border-b last:border-0">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.image ?? ""} />
                    <AvatarFallback>{user.name.slice(0, 1).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <Button
                    size="sm"
                    disabled={addingUserId === user.id}
                    onClick={() => handleAddMember(user)}
                  >
                    {addingUserId === user.id ? "Adding..." : "Add"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-medium">Members ({members.length})</p>
        <div className="border rounded-md overflow-hidden">
          {members.map((member) => (
            <div key={member.id} className="flex items-center gap-3 p-3 border-b last:border-0">
              <Avatar className="h-8 w-8">
                <AvatarImage src={member.user.image ?? ""} />
                <AvatarFallback>{member.user.name.slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{member.user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{member.user.email}</p>
              </div>
              {isOwner && member.userId !== currentUserId ? (
                <>
                  <Select
                    defaultValue={member.role}
                    onValueChange={(v) => handleRoleChange(member.userId, v as Role)}
                  >
                    <SelectTrigger className="w-28 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(["EDITOR", "VIEWER"] as Role[]).map((r) => (
                        <SelectItem key={r} value={r} className="text-xs">{ROLE_LABELS[r]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive shrink-0"
                    onClick={() => setRemoveId(member.userId)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </>
              ) : (
                <Badge variant={member.role === "OWNER" ? "default" : "secondary"} className="text-xs">
                  {ROLE_LABELS[member.role]}
                </Badge>
              )}
            </div>
          ))}
        </div>
      </div>

      <AlertDialog open={!!removeId} onOpenChange={() => setRemoveId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove member?</AlertDialogTitle>
            <AlertDialogDescription>
              They will lose access to this event.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleRemove}
              disabled={removing}
            >
              {removing ? "Removing..." : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
