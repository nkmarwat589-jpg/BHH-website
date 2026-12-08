"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, mobile, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setMobile("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error sending message.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="card-surface p-8 text-center space-y-3">
        <CheckCircle2 className="w-9 h-9 text-[#15803D] mx-auto" strokeWidth={1.5} />
        <h2 className="text-lg font-semibold text-[#161B26]">Message sent</h2>
        <p className="text-sm text-[#4A5262]">
          Thank you for reaching out to Bannu Hostel Hub. Our team will respond shortly.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="h-9 px-4 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-xs font-medium transition-colors duration-150"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-surface p-6 space-y-4">
      <h2 className="text-base font-semibold text-[#161B26]">Send a message</h2>

      {error && (
        <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#7F1D1D] text-xs font-medium flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-name" className="block text-xs font-medium text-[#4A5262] mb-1">
            Your name
          </label>
          <input
            id="c-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
          />
        </div>
        <div>
          <label htmlFor="c-email" className="block text-xs font-medium text-[#4A5262] mb-1">
            Email address
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-mobile" className="block text-xs font-medium text-[#4A5262] mb-1">
            Mobile / WhatsApp
          </label>
          <input
            id="c-mobile"
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="0333-1234567"
            className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
          />
        </div>
        <div>
          <label htmlFor="c-subject" className="block text-xs font-medium text-[#4A5262] mb-1">
            Subject
          </label>
          <input
            id="c-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Hostel listing or student support"
            className="w-full h-10 rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 text-sm text-[#161B26]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="c-message" className="block text-xs font-medium text-[#4A5262] mb-1">
          Message
        </label>
        <textarea
          id="c-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help"
          className="w-full rounded-lg border border-[rgba(22,27,38,0.14)] px-3.5 py-2.5 text-sm text-[#161B26]"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#142C63] text-white text-sm font-medium disabled:opacity-60 transition-colors duration-150"
      >
        <Send className="w-4 h-4" strokeWidth={1.5} />
        {loading ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
