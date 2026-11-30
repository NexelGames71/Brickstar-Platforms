"use client";

import { useState, type FormEvent } from "react";
import { Container, Section, SectionHeading, Button } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

// Contact form with client-side validation
// Server-side handling via API route with rate limiting

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [formError, setFormError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setFormError("");

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      message: formData.get("message") as string,
    };

    // Client-side validation
    if (!data.name.trim() || !data.email.trim() || !data.message.trim()) {
      setFormError("All fields are required.");
      setStatus("idle");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      setFormError("Please enter a valid email address.");
      setStatus("idle");
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to send message");
      }

      setStatus("sent");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <Section>
      <Container>
        <div className="flex flex-col lg:flex-row items-start justify-between gap-12 lg:gap-20">
          <div className="flex-1 max-w-xl">
            <SectionHeading
              title="Contact Us"
              subtitle={`Get in touch with ${siteConfig.name}`}
              align="left"
            />
            <p className="text-lg text-text-muted leading-relaxed mb-6">
              Have questions about our games or the Luma Engine? We&apos;d love to hear from you.
              Send us a message and our team will get back to you promptly.
            </p>
            <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
              <p className="text-sm font-semibold text-text-primary">Direct Email</p>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="mt-1 inline-block text-accent hover:text-accent-hover transition-colors font-medium"
              >
                {siteConfig.contactEmail}
              </a>
              <p className="mt-3 text-xs text-text-muted">
                Messages submitted through the form or email go directly to our studio inbox.
              </p>
            </div>
          </div>

          <div className="flex-1 w-full max-w-2xl">
            {status === "sent" ? (
              <div
                className="rounded-[var(--radius-lg)] border border-success/30 bg-success/10 p-8 text-center"
                role="status"
              >
                <h3 className="text-lg font-semibold text-success">Message sent</h3>
                <p className="mt-2 text-sm text-text-muted">
                  Thank you for reaching out. We&apos;ll get back to you as soon as possible.
                </p>
                <Button
                  variant="secondary"
                  className="mt-4"
                  onClick={() => setStatus("idle")}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-text-primary mb-1.5">
                    Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    className="w-full rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none transition-colors"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-text-primary mb-1.5">
                    Email <span className="text-error">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="w-full rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none transition-colors"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-text-primary mb-1.5">
                    Message <span className="text-error">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={6}
                    className="w-full rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3 text-sm text-text-primary placeholder-text-muted focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none transition-colors resize-y"
                    placeholder="Your message..."
                  />
                </div>

                {formError && (
                  <div className="rounded-[var(--radius-md)] bg-error/10 border border-error/30 px-4 py-3 text-sm text-error" role="alert">
                    {formError}
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <Button type="submit" size="lg" disabled={status === "sending"}>
                    {status === "sending" ? "Sending..." : "Send message"}
                  </Button>
                  <p className="text-xs text-text-muted">
                    Your message will be sent to our studio team.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
