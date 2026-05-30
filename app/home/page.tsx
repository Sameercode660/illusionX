"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type User = { id: string; name: string; email: string };

type Email = {
  id: string;
  to: string;
  subject: string | null;
  body: string | null;
  createdAt: string;
  updatedAt: string;
  type: "REGULAR" | "DRAFT";
  sender?: { id: string; name: string; email: string };
};

type View = "inbox" | "draft" | "compose";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>("inbox");
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [compose, setCompose] = useState({ to: "", subject: "", body: "" });
  const [sendingOrSaving, setSendingOrSaving] = useState<"" | "send" | "draft">("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    if (!storedUser || !storedToken) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
    setToken(storedToken);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (activeView === "inbox") fetchInbox();
    if (activeView === "draft") fetchDrafts();
    setSelectedEmail(null);
  }, [activeView, user]);

  const fetchInbox = async () => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/email/fetch-inbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user!.email }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success) setEmails(data.emails);
    else setError(data.message);
  };

  const fetchDrafts = async () => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/email/fetch-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderId: user!.id }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success) setEmails(data.drafts);
    else setError(data.message);
  };

  const handleSend = async () => {
    setError("");
    setSuccessMsg("");
    setSendingOrSaving("send");
    const res = await fetch("/api/email/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderId: user!.id, ...compose }),
    });
    const data = await res.json();
    setSendingOrSaving("");
    if (!data.success) { setError(data.message); return; }
    setSuccessMsg("Email sent successfully!");
    setCompose({ to: "", subject: "", body: "" });
  };

  const handleSaveDraft = async () => {
    setError("");
    setSuccessMsg("");
    setSendingOrSaving("draft");
    const res = await fetch("/api/email/save-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderId: user!.id, ...compose }),
    });
    const data = await res.json();
    setSendingOrSaving("");
    if (!data.success) { setError(data.message); return; }
    setSuccessMsg("Draft saved!");
    setCompose({ to: "", subject: "", body: "" });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">

      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col border-r border-zinc-800 bg-zinc-900 px-3 py-6 gap-2">
        <h1 className="text-xl font-bold tracking-tight px-3 mb-6">
          illusion<span className="text-indigo-500">X</span>
        </h1>

        <button
          onClick={() => { setActiveView("compose"); setSelectedEmail(null); setError(""); setSuccessMsg(""); }}
          className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium transition mb-4"
        >
          <span className="text-lg leading-none">✏️</span> Compose
        </button>

        {(["inbox", "draft"] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => { setActiveView(v); setError(""); setSuccessMsg(""); }}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium capitalize transition ${
              activeView === v
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            {v === "inbox" ? "📥" : "📝"} {v}
          </button>
        ))}

        <div className="mt-auto border-t border-zinc-800 pt-4 px-1">
          <p className="text-xs text-zinc-500 truncate mb-1">{user?.name}</p>
          <p className="text-xs text-zinc-600 truncate mb-3">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="text-xs text-zinc-500 hover:text-red-400 transition"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Email List */}
      <section className="w-72 shrink-0 flex flex-col border-r border-zinc-800 bg-zinc-950">
        <div className="px-4 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold capitalize text-zinc-300">
            {activeView === "compose" ? "New Message" : activeView}
          </h2>
          {(activeView === "inbox" || activeView === "draft") && (
            <button
              onClick={activeView === "inbox" ? fetchInbox : fetchDrafts}
              className="text-xs text-zinc-500 hover:text-indigo-400 transition"
            >
              ↻ Refresh
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && (
            <p className="text-xs text-zinc-500 text-center mt-10">Loading...</p>
          )}
          {!loading && emails.length === 0 && activeView !== "compose" && (
            <p className="text-xs text-zinc-600 text-center mt-10">No emails here</p>
          )}
          {!loading && emails.map((email) => (
            <button
              key={email.id}
              onClick={() => setSelectedEmail(email)}
              className={`w-full text-left px-4 py-4 border-b border-zinc-800 hover:bg-zinc-900 transition ${
                selectedEmail?.id === email.id ? "bg-zinc-900 border-l-2 border-l-indigo-500" : ""
              }`}
            >
              <p className="text-xs font-semibold text-zinc-200 truncate mb-1">
                {activeView === "inbox"
                  ? email.sender?.name || email.sender?.email || "Unknown"
                  : email.to || "(No recipient)"}
              </p>
              <p className="text-xs text-zinc-400 truncate mb-1">
                {email.subject || "(No subject)"}
              </p>
              <p className="text-xs text-zinc-600">
                {formatDate(email.createdAt)}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col overflow-hidden">

        {/* Compose View */}
        {activeView === "compose" && (
          <div className="flex-1 flex flex-col p-8 gap-4 overflow-y-auto">
            <h2 className="text-lg font-semibold text-zinc-200 mb-2">New Message</h2>

            {error && <p className="text-sm text-red-400">{error}</p>}
            {successMsg && <p className="text-sm text-green-400">{successMsg}</p>}

            <div className="flex flex-col gap-1">
              <label className="text-xs text-zinc-500 uppercase tracking-widest">To</label>
              <input
                type="email"
                value={compose.to}
                onChange={(e) => setCompose({ ...compose, to: e.target.value })}
                placeholder="recipient@example.com"
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition placeholder:text-zinc-600"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-zinc-500 uppercase tracking-widest">Subject</label>
              <input
                type="text"
                value={compose.subject}
                onChange={(e) => setCompose({ ...compose, subject: e.target.value })}
                placeholder="Subject (optional)"
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition placeholder:text-zinc-600"
              />
            </div>

            <div className="flex flex-col gap-1 flex-1">
              <label className="text-xs text-zinc-500 uppercase tracking-widest">Message</label>
              <textarea
                value={compose.body}
                onChange={(e) => setCompose({ ...compose, body: e.target.value })}
                placeholder="Write your message..."
                rows={12}
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition placeholder:text-zinc-600 resize-none flex-1"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSend}
                disabled={sendingOrSaving !== ""}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-sm font-medium transition"
              >
                {sendingOrSaving === "send" ? "Sending..." : "Send"}
              </button>
              <button
                onClick={handleSaveDraft}
                disabled={sendingOrSaving !== ""}
                className="px-6 py-2.5 border border-zinc-700 hover:bg-zinc-800 disabled:opacity-50 rounded-lg text-sm font-medium text-zinc-300 transition"
              >
                {sendingOrSaving === "draft" ? "Saving..." : "Save Draft"}
              </button>
            </div>
          </div>
        )}

        {/* Email Detail View */}
        {activeView !== "compose" && selectedEmail && (
          <div className="flex-1 flex flex-col p-8 overflow-y-auto">
            <div className="mb-6 border-b border-zinc-800 pb-6">
              <h2 className="text-xl font-semibold text-white mb-3">
                {selectedEmail.subject || "(No subject)"}
              </h2>
              <div className="flex flex-col gap-1 text-sm text-zinc-400">
                {activeView === "inbox" && (
                  <p>From: <span className="text-zinc-200">{selectedEmail.sender?.name} &lt;{selectedEmail.sender?.email}&gt;</span></p>
                )}
                {activeView === "draft" && (
                  <p>To: <span className="text-zinc-200">{selectedEmail.to || "(No recipient)"}</span></p>
                )}
                <p>Date: <span className="text-zinc-200">{formatDate(selectedEmail.createdAt)}</span></p>
              </div>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
              {selectedEmail.body || "(No content)"}
            </p>
          </div>
        )}

        {/* Empty State */}
        {activeView !== "compose" && !selectedEmail && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-4xl mb-4">📬</p>
              <p className="text-sm text-zinc-500">Select an email to read</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}