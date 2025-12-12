"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";

export function useSyncUser() {
  const { user, isLoaded } = useUser();
  const createOrUpdateUser = useMutation(api.users.createOrUpdateUser);

  useEffect(() => {
    if (!isLoaded || !user) return;

    createOrUpdateUser({
      clerkId: user.id,
      email: user.emailAddresses[0]?.emailAddress || "",
      name: user.fullName || user.username || undefined,
      avatarUrl: user.imageUrl || undefined,
    }).catch(console.error);
  }, [isLoaded, user, createOrUpdateUser]);
}
