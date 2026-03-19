"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserSearchResult } from "@/types";
import { X } from "lucide-react";

interface PaidByInputProps {
  onSelect: (value: { userId?: string; name?: string }) => void;
  defaultName?: string;
  defaultUserId?: string;
}

export function PaidByInput({ onSelect, defaultName, defaultUserId }: PaidByInputProps) {
  const [query, setQuery] = useState(defaultName ?? "");
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(null);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (defaultUserId && defaultName) {
      setSelectedUser({ id: defaultUserId, name: defaultName, email: "", image: null });
    }
  }, [defaultUserId, defaultName]);

  function handleInput(value: string) {
    setQuery(value);
    setSelectedUser(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setResults([]);
      setOpen(false);
      onSelect({ name: value });
      return;
    }

    debounceRef.current = setTimeout(async () => {
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(value)}`);
      if (res.ok) {
        const data: UserSearchResult[] = await res.json();
        setResults(data);
        setOpen(data.length > 0);
      }
    }, 300);

    onSelect({ name: value });
  }

  function selectUser(user: UserSearchResult) {
    setSelectedUser(user);
    setQuery(user.name);
    setResults([]);
    setOpen(false);
    onSelect({ userId: user.id });
  }

  function clearSelection() {
    setSelectedUser(null);
    setQuery("");
    setResults([]);
    onSelect({});
  }

  return (
    <div className="relative">
      {selectedUser ? (
        <div className="flex items-center gap-2 border rounded-md px-3 py-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={selectedUser.image ?? ""} />
            <AvatarFallback className="text-xs">
              {selectedUser.name.slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm flex-1">{selectedUser.name}</span>
          <Badge variant="secondary" className="text-xs">Registered</Badge>
          <button type="button" onClick={clearSelection} className="text-muted-foreground hover:text-foreground">
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <Input
          placeholder="Search by name or enter manually"
          value={query}
          onChange={(e) => handleInput(e.target.value)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onFocus={() => results.length > 0 && setOpen(true)}
        />
      )}

      {open && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-background border rounded-md shadow-md max-h-48 overflow-y-auto">
          {results.map((user) => (
            <button
              key={user.id}
              type="button"
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-muted text-left text-sm"
              onMouseDown={() => selectUser(user)}
            >
              <Avatar className="h-7 w-7">
                <AvatarImage src={user.image ?? ""} />
                <AvatarFallback className="text-xs">
                  {user.name.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
