import React, { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, Cloud, Database, Download, Gauge, Layers3, RefreshCw, Save, Server, ShieldCheck, Sparkles, Zap } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";
const initial = { traffic: 80, storage: 50, transfer: 20, users: 10, uptime: 24, workloadType: "web", budget: 10000 };
const money = n => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

function App() {
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState("Checking API…");
  const [saved, setSaved] = useState([]);
  const [message, setMessage] = useState("");

  ////////////
  const [activePage,setActivePage] = useState("overview")

  useEffect(() => {
    fetch(`${API}/api/health`).then(r => r.json()).then(d => setHealth(d.status === "ok" ? `API online · ${d.database}` : "API unavailable")).catch(() => setHealth("API offline · start backend"));
    fetch(`${API}/api/scenarios`).then(r => r.json()).then(d => setSaved(d.data || [])).catch(() => {});
  }, []);

  async function calculate() {
    setLoading(true); setMessage("");
    try {
      const response = await fetch(`${API}/api/recommend`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Could not calculate recommendation");
      setResult(json.data); setComparison(null);
    } catch (e) { setMessage(`${e.message}. Check that the backend is running.`); }
    finally { setLoading(false); }
  }

  async function compare() {
    if (!result) return;
    const alternative = { ...form, traffic: Math.max(1, Number(form.traffic) * 1.5), budget: Number(form.budget) };
    try {
      const response = await fetch(`${API}/api/compare`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scenarioA: form, scenarioB: alternative }) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message);
      setComparison(json.data);
    } catch (e) { setMessage(e.message); }
  }

  async function saveScenario() {
    if (!result) return;
    try {
      const response = await fetch(`${API}/api/scenarios`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: `${form.workloadType.toUpperCase()} workload`, input: form }) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message);
      setSaved(old => [json.data, ...old]); setMessage("Scenario saved to MongoDB.");
    } catch (e) { setMessage(e.message); }
  }

  function exportJSON() {
    if (!result) return;
    const blob = new Blob([JSON.stringify({ input: form, result }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "cloudwise-recommendation.json"; a.click(); URL.revokeObjectURL(url);
  }

  const maxCost = useMemo(() => Math.max(...(result?.alternatives || []).map(x => x.monthlyCost), 1), [result]);
  const set = (key, value) => setForm(old => ({ ...old, [key]: value }));

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Cloud size={21}/></div><div><b>cloudwise</b><small>CLOUD COST INTELLIGENCE</small></div></div>
      <div className="nav-label">WORKSPACE</div>

      <div className={`nav-item ${activePage === "overview" ? "active" : ""}`} onClick={() => setActivePage("overview")}><Gauge size={17}/> Overview</div>
    
      

      
      <div className={`nav-item ${activePage === "workload" ? "active" : ""}`} onClick={() => setActivePage("workload")}><Layers3 size={17}/> Workload planner</div>
      <div className={`nav-item ${activePage === "cost" ? "active" : ""}`} onClick={() => setActivePage("cost")}><Activity size={17}/> Cost simulator</div>
       <div className={`nav-item ${activePage === "saved" ? "active" : ""}`} onClick={() => setActivePage("saved")}><Database size={17}/> Saved scenarios</div>
      <div className="sidebar-bottom"><div className="status-dot"/><span>{health}</span><small>Cloudwise · Hackathon edition</small></div>
    </aside>

    <main className="main">
      {activePage === "overview" && <>
      <header className="topbar"><div><span className="eyebrow">CLOUD ARCHITECTURE WORKSPACE</span><h1>Workload overview</h1><p>Model your workload. Find a practical deployment. Understand the cost.</p></div><div className="top-pill"><span className="live-dot"/> Simulation environment</div></header>
      <section className="hero">
        <div><div className="hero-tag"><Sparkles size={13}/> CLOUDWISE RECOMMENDATION ENGINE</div><h2>Make smarter cloud<br/><span>deployment decisions.</span></h2><p>Compare deployment models using workload capacity, monthly cost and readiness signals.</p></div>
        <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="cloud-core"><Cloud size={48}/></div><div className="float-card"><Zap size={15}/> Cost-aware planning</div></div>
      </section>
      </>}   
      {activePage === "workload" && <>
      <div className="section-heading"><div><span className="eyebrow">01 / DEFINE YOUR WORKLOAD</span><h2>Workload parameters</h2></div><button className="ghost-btn" onClick={() => {setForm(initial);setResult(null);setComparison(null);}}><RefreshCw size={14}/> Reset</button></div>
      <section className="panel form-panel">
        <div className="form-grid">
          <label>Peak requests / second<input type="number" min="1" value={form.traffic} onChange={e=>set("traffic",e.target.value)}/><small>Expected peak incoming traffic</small></label>
          <label>Storage required (GB)<input type="number" min="1" value={form.storage} onChange={e=>set("storage",e.target.value)}/><small>Application data storage</small></label>
          <label>Monthly data transfer (GB)<input type="number" min="0" value={form.transfer} onChange={e=>set("transfer",e.target.value)}/><small>Outbound data transfer</small></label>
          <label>Number of users<input type="number" min="1" value={form.users} onChange={e=>set("users",e.target.value)}/><small>For SaaS subscription estimates</small></label>
          <label>Operating hours / day<input type="number" min="1" max="24" value={form.uptime} onChange={e=>set("uptime",e.target.value)}/><small>Average daily runtime</small></label>
          <label>Monthly budget (₹)<input type="number" min="1" value={form.budget} onChange={e=>set("budget",e.target.value)}/><small>Your target monthly spend</small></label>
          <label className="wide">Workload category<select value={form.workloadType} onChange={e=>set("workloadType",e.target.value)}><option value="web">Web application</option><option value="api">API / backend service</option><option value="event">Variable / event-driven workload</option><option value="data">Data processing workload</option></select><small>Helps the engine score deployment suitability</small></label>
        </div>
        <div className="form-footer"><p><ShieldCheck size={15}/> Your inputs are processed by the Cloudwise API.</p><button className="primary-btn" onClick={calculate} disabled={loading}>{loading ? "Calculating…" : "Generate recommendation"} <ArrowUpRight size={16}/></button></div>
      </section>

      </>} 

      {message && <div className="notice">{message}</div>}

     {activePage === "cost" && result && <>
        <div className="section-heading results-heading"><div><span className="eyebrow">02 / YOUR RESULTS</span><h2>Recommendation summary</h2></div><div className="action-row"><button className="ghost-btn" onClick={exportJSON}><Download size={14}/> Export JSON</button><button className="ghost-btn" onClick={saveScenario}><Save size={14}/> Save scenario</button></div></div>
        <section className="metrics-grid">
          <div className="metric-card featured"><span>Recommended model</span><h3>{result.recommendation.model}</h3><small>{result.recommendation.notes}</small><div className="metric-icon"><Cloud/></div></div>
          <div className="metric-card"><span>Estimated monthly cost</span><h3>{money(result.monthlyCost)}</h3><small>Includes storage and transfer</small><div className="metric-icon"><Activity/></div></div>
          <div className="metric-card"><span>Annual projection</span><h3>{money(result.annualCost)}</h3><small>12-month estimate</small><div className="metric-icon"><Database/></div></div>
          <div className="metric-card"><span>Readiness score</span><h3>{result.readinessScore}<em>/100</em></h3><small>Rule-based suitability score</small><div className="metric-icon"><Gauge/></div></div>
        </section>
        <section className="panel">
          <div className="panel-title"><div><span className="eyebrow">COST BREAKDOWN</span><h3>Compare deployment models</h3></div><span className="muted-label">INR / month</span></div>
          <div className="bars">{result.alternatives.map(item=><div className="bar-row" key={item.model}><div className="bar-label"><b>{item.model}</b><small>{item.capacityFit ? "Capacity fit" : "Capacity risk"}</small></div><div className="bar-track"><div className="bar-fill" style={{width:`${Math.max(3,item.monthlyCost/maxCost*100)}%`}}/></div><strong>{money(item.monthlyCost)}</strong></div>)}</div>
          <p className="footnote">{result.rateCardNote}</p>
        </section>
        <section className="panel readiness-panel">
          <div className="panel-title"><div><span className="eyebrow">READINESS & RISKS</span><h3>Deployment health check</h3></div><span className={`score-chip ${result.readinessScore>=75?"good":"warn"}`}>{result.readinessScore >= 75 ? "Good fit" : "Needs review"}</span></div>
          <div className="score-line"><div><b>{result.readinessScore}/100</b><small>Readiness score</small></div><div className="score-track"><div style={{width:`${result.readinessScore}%`}}/></div></div>
          {result.risks.length ? <ul className="risk-list">{result.risks.map((r,i)=><li key={i}>{r}</li>)}</ul> : <p className="success-text">No major rule-based risks detected for the supplied inputs.</p>}
        </section>
        <section className="panel">
          <div className="panel-title"><div><span className="eyebrow">03 / SENSITIVITY CHECK</span><h3>What if traffic increases by 50%?</h3><p className="subtext">Compare the current workload with a higher-traffic scenario.</p></div><button className="primary-btn small" onClick={compare}>Run comparison <ArrowUpRight size={14}/></button></div>
          {comparison && <div className="compare-grid"><div><small>Scenario A · Current</small><h3>{money(comparison.first.monthlyCost)}</h3><span>{comparison.first.recommendation.model}</span></div><div><small>Scenario B · +50% traffic</small><h3>{money(comparison.second.monthlyCost)}</h3><span>{comparison.second.recommendation.model}</span></div><div><small>Cost difference</small><h3>{money(Math.abs(comparison.difference))}</h3><span>{comparison.cheaper} is cheaper · {comparison.percentageDifference}% difference</span></div></div>}
        </section>
      </>}

      {activePage === "saved" && <>

      <section className="section-heading saved-heading"><div><span className="eyebrow">04 / HISTORY</span><h2>Saved scenarios</h2></div></section>
      <section className="panel saved-panel">{saved.length ? saved.slice(0,5).map(s=><div className="saved-row" key={s._id}><div className="saved-icon"><Server size={17}/></div><div><b>{s.name}</b><small>{new Date(s.createdAt).toLocaleString()}</small></div><strong>{money(s.result?.monthlyCost)}</strong></div>) : <div className="empty-state"><Database size={23}/><b>No saved scenarios yet</b><span>Connect MongoDB Atlas to store recommendations between sessions.</span></div>}</section>  </>}
      <footer>Cloudwise · ABES Cloud Hackathon 2026 <span>Estimates are educational simulations, not live cloud-provider quotations.</span></footer>
    </main>
  </div>;
}
export default App;
