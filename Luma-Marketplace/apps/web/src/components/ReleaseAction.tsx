"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Props =
  | { action: "save"; productId: string; version?: string; notes?: string }
  | { action: "submit" | "approve" | "reject"; id: string };
export default function ReleaseAction(props: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function send(form: HTMLFormElement) {
    const action = props.action;
    if (
      action === "approve" &&
      !window.confirm(
        "Publish this version and make its verified files available to entitled customers?",
      )
    )
      return;
    if (
      action === "reject" &&
      !window.confirm(
        "Return this version to the publisher with your feedback?",
      )
    )
      return;
    const data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/versions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...props, ...data }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error?.message || "Version update failed.");
      setMessage("Version updated.");
      router.refresh();
      if (action === "save" && props.action === "save" && !props.version)
        form.reset();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Version service unavailable.",
      );
    } finally {
      setBusy(false);
    }
  }
  const labels = {
    save:
      props.action === "save" && props.version
        ? "Save release notes"
        : "Create version",
    submit: "Submit version for review",
    approve: "Publish verified version",
    reject: "Return for changes",
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void send(e.currentTarget);
      }}
    >
      {props.action === "save" && (
        <>
          <label>
            Version
            <input
              name="version"
              placeholder="1.1"
              required
              maxLength={64}
              defaultValue={props.version}
              readOnly={!!props.version}
            />
          </label>
          <label>
            Release notes
            <textarea
              name="notes"
              required
              minLength={4}
              maxLength={3000}
              defaultValue={props.notes}
            />
          </label>
        </>
      )}
      {props.action === "reject" && (
        <label>
          Feedback
          <textarea name="feedback" required minLength={4} maxLength={2000} />
        </label>
      )}
      <button type="submit" disabled={busy}>
        {busy ? "Saving…" : labels[props.action]}
      </button>
      <span role="status">{message}</span>
    </form>
  );
}
