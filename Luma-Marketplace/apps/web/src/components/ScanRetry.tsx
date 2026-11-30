"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ScanRetry({ id }: { id: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function retry() {
    setPending(true);
    try {
      const response = await fetch("/api/v1/uploads/jobs/" + id + "/retry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error?.message || "Retry unavailable.");
      setMessage("Queued for verification.");
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "The queue is unavailable.");
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <button type="button" onClick={() => void retry()} disabled={pending}>
        {pending ? "Queuing…" : "Retry verification"}
      </button>
      <span role="status">{message}</span>
    </>
  );
}
