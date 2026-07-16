"use client";

import { useState } from "react";
import { site } from "@/lib/site";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("New tank");
  const [message, setMessage] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = [
      `Hi OG Aquatics —`,
      `Name: ${name || "Visitor"}`,
      `Topic: ${topic}`,
      ``,
      message || "I'd like a consultation.",
    ].join("\n");
    window.location.href = `sms:${site.phoneE164}?&body=${encodeURIComponent(body)}`;
  }

  return (
    <section className="section">
      <div className="shell">
        <p className="eyebrow">Talk to a human</p>
        <h1>Contact {site.name}</h1>
        <p className="lede">
          Call, text, or send a prepared message. We confirm availability, timing,
          and pricing during consultation.
        </p>

        <div className="contact-grid" style={{ marginTop: "1.75rem" }}>
          <div className="contact-card glass-panel">
            <h2>Direct lines</h2>
            <a href={`tel:${site.phoneE164}`}>
              <span aria-hidden>📞</span>
              <span>
                <small style={{ display: "block", color: "var(--mist)" }}>
                  Call or text
                </small>
                <strong>{site.phone}</strong>
              </span>
            </a>
            <a
              href={site.facebookGroup}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span aria-hidden>📘</span>
              <span>
                <small style={{ display: "block", color: "var(--mist)" }}>
                  Community
                </small>
                <strong>Facebook group</strong>
              </span>
            </a>
            <a href="/about">
              <span aria-hidden>🪟</span>
              <span>
                <small style={{ display: "block", color: "var(--mist)" }}>
                  Live window
                </small>
                <strong>About · Facebook porthole</strong>
              </span>
            </a>
            <p className="lede" style={{ marginTop: "1rem" }}>
              Prefer shopping first? Browse tanks and support products in the{" "}
              <a className="text-link" href="/shop">
                shop
              </a>
              .
            </p>
          </div>

          <form className="contact-form glass-panel" onSubmit={onSubmit}>
            <h2>Text a consultation</h2>
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="How should we greet you?"
              />
            </label>
            <label>
              Topic
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option>New tank</option>
                <option>Support product question</option>
                <option>Upgrade / aquascape</option>
                <option>Maintenance</option>
                <option>Something else</option>
              </select>
            </label>
            <label>
              How can we help?
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tank size, fish goals, issues, timeline…"
                required
              />
            </label>
            <button className="btn btn-primary" type="submit">
              Open text message →
            </button>
            <p className="form-note">
              Submitting opens your messaging app with details filled in. You
              review before sending to {site.phone}.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
