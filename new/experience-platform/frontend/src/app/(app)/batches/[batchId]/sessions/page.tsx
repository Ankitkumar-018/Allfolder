"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

// The batch detail page now has its own "Session log" tab with the same
// inline-remark behavior, so this route just redirects there instead of
// maintaining a second parallel implementation.
export default function BatchSessionsRedirectPage() {
  const { batchId } = useParams<{ batchId: string }>();
  const router = useRouter();

  useEffect(() => {
    router.replace(`/batches/${batchId}`);
  }, [batchId, router]);

  return <p className="text-sm text-muted-foreground">Redirecting...</p>;
}
