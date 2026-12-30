import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";

export default function App() {
  const [tab, setTab] = useState("overview");
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadTickets() {
    try {
      const res = await fetch(`${API_URL}/api/tickets`, {
        headers: { "bypass-tunnel-reminder": "true" },
      });
      if (res.ok) setTickets(await res.json());
    } catch {}
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "bypass-tunnel-reminder": "true",
        },
        body: JSON.stringify({ subject, body }),
      });
      if (res.ok) {
        const data = await res.json();
        setLatest(data);
        setSubject("");
        setBody("");
        loadTickets();
      }
    } finally {
      setLoading(false);
    }
  }

  const queueCounts = tickets.reduce((acc, t) => {
    acc[t.predicted_queue] = (acc[t.predicted_queue] || 0) + 1;
    return acc;
  }, {});
  const maxCount = Math.max(1, ...Object.values(queueCounts));
  const filtered = tickets.filter(
    (t) =>
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      t.body.toLowerCase().includes(search.toLowerCase()) ||
      t.predicted_queue.toLowerCase().includes(search.toLowerCase())
  );

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const navItems = [
    ["overview", "Overview"],
    ["tickets", "All Tickets"],
    ["submit", "Submit Ticket"],
    ["reports", "Reports & Analytics"],
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "system-ui, -apple-system, sans-serif", background: "#f4f6fa", color: "#1e293b" }}>
      {/* Dark Sidebar */}
      <aside style={{ width: 220, background: "#0f172a", color: "#e2e8f0", padding: "1.25rem 1rem", display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.25rem", color: "#fff" }}>
          TicketRouter
        </div>
        <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "1.5rem" }}>
          Manager Workspace
        </div>
        {navItems.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              textAlign: "left",
              padding: "0.65rem 0.85rem",
              marginBottom: "0.35rem",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              fontSize: "0.9rem",
              background: tab === key ? "#1e293b" : "transparent",
              color: tab === key ? "#fff" : "#94a3b8",
              fontWeight: tab === key ? 600 : 400,
            }}
          >
            {label}
          </button>
        ))}
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top Header */}
        <header style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0.85rem 1.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets..."
            style={{ width: 280, padding: "0.5rem 0.75rem", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
          />
          <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
            Today: <strong>{today}</strong>
          </div>
        </header>

        <div style={{ padding: "1.5rem 1.75rem", maxWidth: 1100, width: "100%", boxSizing: "border-box" }}>
          {tab === "overview" && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "1.25rem" }}>
                <div>
                  <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "#64748b", letterSpacing: 1 }}>TICKETROUTER WORKSPACE</div>
                  <h1 style={{ margin: "0.25rem 0", fontSize: "1.5rem" }}>Welcome back, Support Manager</h1>
                  <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
                    Monitor support operations, ticket routing and team activity from one place.
                  </p>
                </div>
                <button
                  onClick={loadTickets}
                  style={{ padding: "0.5rem 1rem", background: "#fff", border: "1px solid #cbd5e1", borderRadius: 6, cursor: "pointer", fontWeight: 500 }}
                >
                  Refresh
                </button>
              </div>

              {/* 5 KPI Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
                {[
                  ["Total Tickets", tickets.length, "All submitted tickets"],
                  ["Open Tickets", tickets.length, "Awaiting agent action"],
                  ["In Progress", 0, "Currently being handled"],
                  ["Resolved", 0, "Successfully resolved"],
                  ["Manual Review", tickets.filter((t) => t.confidence < 0.6).length, "Require human review"],
                ].map(([title, val, sub]) => (
                  <div key={title} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "1rem" }}>
                    <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "0.5rem" }}>{title}</div>
                    <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>{val}</div>
                    <div style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: "0.35rem" }}>{sub}</div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "1rem" }}>
                {/* Bar Chart */}
                <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "1rem" }}>Tickets by Support Queue</h3>
                      <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Current ticket distribution</div>
                    </div>
                    <span style={{ fontSize: "0.72rem", background: "#dbeafe", color: "#1d4ed8", padding: "0.2rem 0.6rem", borderRadius: 99, height: "fit-content" }}>
                      Live data
                    </span>
                  </div>
                  {Object.keys(queueCounts).length === 0 ? (
                    <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>No tickets yet. Use "Submit Ticket" in the sidebar.</p>
                  ) : (
                    <div style={{ display: "flex", alignItems: "flex-end", gap: "1rem", height: 180, paddingTop: "1rem" }}>
                      {Object.entries(queueCounts).map(([q, c]) => (
                        <div key={q} style={{ flex: 1, textAlign: "center" }}>
                          <div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 4 }}>{c}</div>
                          <div style={{ height: `${Math.max(12, (c / maxCount) * 130)}px`, background: "#2563eb", borderRadius: "4px 4px 0 0" }} />
                          <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: 6 }}>{q}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Queue Performance */}
                <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "1.25rem" }}>
                  <h3 style={{ margin: "0 0 0.2rem", fontSize: "1rem" }}>Queue Performance</h3>
                  <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "1rem" }}>Workload by support team</div>
                  {Object.keys(queueCounts).length === 0 ? (
                    <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>No workload data yet.</p>
                  ) : (
                    Object.entries(queueCounts).map(([q, c]) => (
                      <div key={q} style={{ marginBottom: "0.9rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: 4 }}>
                          <strong>{q}</strong>
                          <span style={{ color: "#64748b" }}>{c} tickets</span>
                        </div>
                        <div style={{ height: 8, background: "#e2e8f0", borderRadius: 99, overflow: "hidden" }}>
                          <div style={{ width: `${(c / tickets.length) * 100}%`, height: "100%", background: "#2563eb" }} />
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "#94a3b8", marginTop: 3 }}>
                          <span>Open: {c}</span>
                          <span>Resolved: 0</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {tab === "submit" && (
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "1.5rem", maxWidth: 640 }}>
              <h2 style={{ marginTop: 0 }}>Submit a Support Ticket</h2>
              <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.85rem" }}>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject (e.g., Charged twice on invoice)"
                  required
                  style={{ padding: "0.65rem", borderRadius: 6, border: "1px solid #cbd5e1" }}
                />
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Describe the issue..."
                  rows={4}
                  required
                  style={{ padding: "0.65rem", borderRadius: 6, border: "1px solid #cbd5e1" }}
                />
                <button
                  type="submit"
                  disabled={loading}
                  style={{ padding: "0.7rem 1.2rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}
                >
                  {loading ? "Routing..." : "Submit & Route Ticket"}
                </button>
              </form>
              {latest && (
                <div style={{ marginTop: "1rem", background: "#eff6ff", border: "1px solid #bfdbfe", padding: "0.85rem", borderRadius: 6 }}>
                  Assigned to <strong>{latest.predicted_queue}</strong> (Confidence: {latest.confidence})
                </div>
              )}
            </div>
          )}

          {(tab === "tickets" || tab === "reports") && (
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "1.5rem" }}>
              <h2 style={{ marginTop: 0 }}>All Tickets ({filtered.length})</h2>
              {filtered.length === 0 ? (
                <p style={{ color: "#94a3b8" }}>No tickets found.</p>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0", color: "#64748b" }}>
                      <th style={{ padding: "0.6rem" }}>ID</th>
                      <th style={{ padding: "0.6rem" }}>Subject</th>
                      <th style={{ padding: "0.6rem" }}>Queue</th>
                      <th style={{ padding: "0.6rem" }}>Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t) => (
                      <tr key={t.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "0.6rem" }}>#{t.id}</td>
                        <td style={{ padding: "0.6rem" }}><strong>{t.subject}</strong></td>
                        <td style={{ padding: "0.6rem" }}>{t.predicted_queue}</td>
                        <td style={{ padding: "0.6rem" }}>{t.confidence}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
