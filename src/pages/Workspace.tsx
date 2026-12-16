import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { HandLandmarker as HandLandmarkerType } from "@mediapipe/tasks-vision";
import { Activity, ArrowDownRight, ArrowRight, AudioLines, BookOpen, Check, ChevronDown, CircleAlert, Copy, Download, Filter, Hand, Mic2, Pause, Play, Plus, RefreshCw, Search, Settings2, ShieldCheck, Sparkles, Trash2, Undo2, Volume2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { clearRecognitions, createRecognitionSession, fetchRecognitions, fetchSigns, finishRecognitionSession, saveRecognition, type Recognition, type Sign } from "../lib/data";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

const configuredApiUrl = (import.meta.env.VITE_RECOGNITION_API_URL as string | undefined)?.trim();
const apiUrl = configuredApiUrl || (import.meta.env.DEV ? "http://localhost:8000" : "");

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string" && error.message.trim()) {
    return error.message;
  }
  return "An unexpected error occurred.";
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>{action}</div>;
}

function EmptyState({ icon, title, description, action }: { icon: React.ReactNode; title: string; description: string; action?: React.ReactNode }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><h3>{title}</h3><p>{description}</p>{action}</div>;
}

function AlertMessage({ children }: { children: React.ReactNode }) {
  return <div className="inline-alert" role="alert"><CircleAlert size={17} />{children}</div>;
}

export function DashboardPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<Recognition[]>([]);
  const [sessions, setSessions] = useState<number | null>(null);
  const [totalRecognitions, setTotalRecognitions] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [weeklyCounts, setWeeklyCounts] = useState<number[] | null>(null);
  useEffect(() => {
    let active = true;
    async function load() {
      if (!user || !supabase) { setLoading(false); return; }
      setLoading(true); setError("");
      try {
        const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0); weekStart.setDate(weekStart.getDate() - 6);
        const [history, sessionResult, recognitionCount, weekHistory] = await Promise.all([
          fetchRecognitions(user.id, 1000),
          supabase.from("recognition_sessions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
          supabase.from("recognition_history").select("id", { count: "exact", head: true }).eq("user_id", user.id),
          supabase.from("recognition_history").select("id,word,confidence,created_at,session_id")
            .eq("user_id", user.id).gte("created_at", weekStart.toISOString()),
        ]);
        if (sessionResult.error) throw sessionResult.error;
        if (recognitionCount.error) throw recognitionCount.error;
        if (weekHistory.error) throw weekHistory.error;
        if (!active) return;
        setRecords(history); setSessions(sessionResult.count ?? 0); setTotalRecognitions(recognitionCount.count ?? 0);
        const days = Array.from({ length: 7 }, (_, index) => {
          const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
          return (weekHistory.data ?? []).filter((record) => new Date(record.created_at).toDateString() === date.toDateString()).length;
        });
        setWeeklyCounts(days);
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Could not load your overview."); }
      finally { if (active) setLoading(false); }
    }
    void load(); return () => { active = false; };
  }, [user]);
  const wordCounts = useMemo(() => {
    const counts = new Map<string, number>();
    records.forEach((record) => counts.set(record.word, (counts.get(record.word) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, [records]);
  const displayName = user?.user_metadata?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "friend";
  const maxDaily = Math.max(1, ...(weeklyCounts ?? []));
  const weekLabels = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
    return date.toLocaleDateString(undefined, { weekday: "short" });
  });

  return <div className="workspace-page"><PageHeading eyebrow="YOUR SPACE, AT A GLANCE" title={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, ${displayName}.`} description="Here’s a little snapshot of your conversations so far." action={<Link to="/app/translator" className="button button-primary"><AudioLines size={17} /> Start translating <ArrowRight size={16} /></Link>} />
    {!isSupabaseConfigured && <AlertMessage>Connect Supabase to load your private activity. {configurationLink()}</AlertMessage>}
    {error && <AlertMessage>{error}</AlertMessage>}
    <div className="stats-grid">
      <div className="stat-card"><span className="stat-icon mint"><AudioLines size={18} /></span><span className="stat-label">SIGNS RECOGNIZED</span><strong>{loading ? "—" : totalRecognitions ?? "—"}</strong><small>All-time recognitions</small><span className="stat-decor">↗</span></div>
      <div className="stat-card"><span className="stat-icon lavender"><Activity size={18} /></span><span className="stat-label">TRANSLATION SESSIONS</span><strong>{loading ? "—" : sessions ?? "—"}</strong><small>All-time sessions</small><span className="stat-decor">◷</span></div>
      <div className="stat-card"><span className="stat-icon peach"><Sparkles size={18} /></span><span className="stat-label">WORDS THIS WEEK</span><strong>{loading ? "—" : weeklyCounts ? weeklyCounts.reduce((sum, value) => sum + value, 0) : "—"}</strong><small>Across your conversations</small><span className="stat-decor">✳</span></div>
    </div>
    <div className="dashboard-grid">
      <section className="panel activity-panel"><div className="panel-heading"><div><h2>Your activity</h2><p>A gentle look at the past seven days</p></div><span className="panel-period">Last 7 days <ChevronDown size={14} /></span></div>
        {weeklyCounts ? <><div className="activity-chart">{weeklyCounts.map((count, i) => <div className="activity-day" key={i}><span className="bar-value">{count || ""}</span><div className="bar-track"><i style={{ height: `${count ? Math.max(10, (count / maxDaily) * 100) : 0}%` }} /></div><small>{weekLabels[i]}</small></div>)}</div><div className="chart-footnote"><span><i /> Signs recognized</span><span>Based on your saved activity</span></div></> : <div className="small-empty">Your saved activity will appear here once connected.</div>}
      </section>
      <section className="panel frequently-panel"><div className="panel-heading"><div><h2>Familiar signs</h2><p>Your most-used words lately</p></div><span className="frequent-icon"><BookOpen size={17} /></span></div>
        {!loading && wordCounts.length === 0 ? <div className="small-empty">Your frequent signs will appear here after your first session.</div> : <div className="frequent-list">{wordCounts.map(([word, count], i) => <div className="frequent-row" key={word}><span className={`word-avatar word-avatar-${i}`}>{word.slice(0, 1)}</span><strong>{word}</strong><span>{count} {count === 1 ? "time" : "times"}</span><ArrowDownRight size={15} /></div>)}</div>}
        <Link to="/app/library" className="panel-link">Explore sign library <ArrowRight size={15} /></Link>
      </section>
    </div>
    <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Your latest recognized signs</p></div><Link to="/app/history" className="text-link">View all <ArrowRight size={15} /></Link></div>
      {loading ? <div className="table-loading"><span className="spinner" /> Loading your activity…</div> : records.length === 0 ? <EmptyState icon={<AudioLines size={20} />} title="Your story starts here" description="Once you've recognized a sign, your recent activity will show up right here." action={<Link to="/app/translator" className="button button-outline">Try the translator <ArrowRight size={15} /></Link>} /> : <div className="table-wrap"><table><thead><tr><th>SIGN</th><th>RECOGNIZED</th><th>CONFIDENCE</th><th>SESSION</th></tr></thead><tbody>{records.slice(0, 5).map((item) => <tr key={item.id}><td><span className="table-word"><span className="tiny-word">{item.word.slice(0, 1)}</span><b>{item.word}</b></span></td><td>{formatDate(item.created_at)}</td><td><span className="confidence-chip">{Math.round(item.confidence * 100)}%</span></td><td className="muted-cell">{item.session_id ? `Session ${item.session_id.slice(0, 5)}` : "—"}</td></tr>)}</tbody></table></div>}
    </section>
  </div>;
}

function configurationLink() { return <Link to="/app/settings" className="inline-link">Review settings</Link>; }
function formatDate(value: string) { return new Date(value).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }

export function LibraryPage() {
  const [signs, setSigns] = useState<Sign[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All signs");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetchSigns().then((data) => { if (active) setSigns(data); }).catch((e: unknown) => { if (active) setError(e instanceof Error ? e.message : "Could not load signs."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const categories = ["All signs", ...Array.from(new Set(signs.map((sign) => sign.category)))];
  const filtered = signs.filter((sign) => (category === "All signs" || sign.category === category) && `${sign.word} ${sign.description} ${sign.category}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="workspace-page"><PageHeading eyebrow="A LITTLE INSPIRATION" title="Sign library" description="Explore supported signs and the meaning behind each gesture." action={<span className="result-count">{signs.length} signs to explore</span>} />
    <div className="library-toolbar"><div className="search-field"><Search size={17} /><input placeholder="Search signs, meanings…" value={search} onChange={(e) => setSearch(e.target.value)} /></div><div className="category-filters">{categories.map((name) => <button key={name} onClick={() => setCategory(name)} className={category === name ? "filter-chip selected" : "filter-chip"}>{name}</button>)}</div></div>
    {error && <AlertMessage>{error}</AlertMessage>}
    {loading ? <div className="table-loading"><span className="spinner" /> Loading signs…</div> : filtered.length ? <div className="sign-grid">{filtered.map((sign, index) => <article className="sign-card" key={sign.id}><div className={`sign-art sign-art-${index % 6}`}><span className="sign-art-orbit" /><span className="sign-hand">{["✋", "🤟", "👌", "✌", "🤙", "🖐"][index % 6]}</span><span className="sign-art-dot">✳</span></div><div className="sign-card-info"><span className="sign-category">{sign.category}</span><h3>{sign.word}</h3><p>{sign.description}</p></div></article>)}</div> : <EmptyState icon={<Search size={20} />} title="No signs found" description="Try another search or choose a different category." action={<button className="text-button" onClick={() => { setSearch(""); setCategory("All signs"); }}>Clear filters</button>} />}
  </div>;
}

export function HistoryPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<Recognition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [range, setRange] = useState("all");
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const refresh = useCallback(async () => {
    if (!user || !supabase) { setLoading(false); return; }
    setLoading(true); setError("");
    try { setRecords(await fetchRecognitions(user.id)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load your history."); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => { void refresh(); }, [refresh]);
  const filtered = records.filter((row) => {
    const age = Date.now() - new Date(row.created_at).getTime();
    const inRange = range === "all" || (range === "7" ? age < 7 * 86400000 : age < 30 * 86400000);
    return inRange && row.word.toLowerCase().includes(search.toLowerCase());
  });
  async function clearAll() {
    if (!user) return; setClearing(true); setError("");
    try { await clearRecognitions(user.id); setRecords([]); setConfirmClear(false); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not clear history."); }
    finally { setClearing(false); }
  }
  return <div className="workspace-page"><PageHeading eyebrow="YOUR PERSONAL ARCHIVE" title="Recognition history" description="A private record of signs you've explored." action={<button className="button button-outline button-danger" onClick={() => setConfirmClear(true)} disabled={!records.length}><Trash2 size={16} /> Clear history</button>} />
    {error && <AlertMessage>{error}</AlertMessage>}
    <section className="panel history-panel"><div className="history-toolbar"><div className="search-field"><Search size={16} /><input placeholder="Find a recognized word…" value={search} onChange={(e) => setSearch(e.target.value)} /></div><label className="select-filter"><Filter size={15} /><select value={range} onChange={(e) => setRange(e.target.value)}><option value="all">Any time</option><option value="7">Past 7 days</option><option value="30">Past 30 days</option></select></label><span className="result-count">{filtered.length} {filtered.length === 1 ? "result" : "results"}</span></div>
      {loading ? <div className="table-loading"><span className="spinner" /> Retrieving your history…</div> : filtered.length ? <div className="table-wrap"><table><thead><tr><th>WORD</th><th>DATE & TIME</th><th>CONFIDENCE</th><th>SESSION</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><span className="table-word"><span className="tiny-word">{item.word.slice(0, 1)}</span><b>{item.word}</b></span></td><td>{formatDate(item.created_at)}</td><td><span className="confidence-chip">{Math.round(item.confidence * 100)}%</span></td><td className="muted-cell">{item.session_id ? item.session_id.slice(0, 8) : "—"}</td></tr>)}</tbody></table></div> : <EmptyState icon={<Activity size={20} />} title={records.length ? "No matching signs" : "Nothing recognized yet"} description={records.length ? "Try changing the search or date filter." : "Your recognized signs will be saved here after you start a translation session."} action={!records.length && <Link to="/app/translator" className="button button-outline">Open translator <ArrowRight size={15} /></Link>} />}
    </section>
    {confirmClear && <div className="modal-backdrop" role="presentation" onClick={() => setConfirmClear(false)}><div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="clear-title" onClick={(e) => e.stopPropagation()}><span className="modal-icon"><Trash2 size={20} /></span><h2 id="clear-title">Clear your history?</h2><p>This permanently removes all your saved recognition records. This can't be undone.</p><div className="modal-actions"><button className="button button-outline" onClick={() => setConfirmClear(false)}>Keep history</button><button className="button button-danger-fill" onClick={() => void clearAll()} disabled={clearing}>{clearing ? "Clearing…" : "Clear history"}</button></div></div></div>}
  </div>;
}

export function AnalyticsPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<Recognition[]>([]);
  const [sessions, setSessions] = useState<number | null>(null);
  const [totalRecognitions, setTotalRecognitions] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      if (!user || !supabase) { setLoading(false); return; }
      try {
        const [items, sessionCount, recognitionCount] = await Promise.all([
          fetchRecognitions(user.id, 10000),
          supabase.from("recognition_sessions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
          supabase.from("recognition_history").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        ]);
        if (sessionCount.error) throw sessionCount.error;
        if (recognitionCount.error) throw recognitionCount.error;
        if (active) { setRecords(items); setSessions(sessionCount.count ?? 0); setTotalRecognitions(recognitionCount.count ?? 0); }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Could not load analytics."); }
      finally { if (active) setLoading(false); }
    }
    void load(); return () => { active = false; };
  }, [user]);
  const last7 = Array.from({ length: 7 }, (_, index) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 6 + index);
    return { day: d.toLocaleDateString(undefined, { weekday: "short" }), count: records.filter((r) => new Date(r.created_at).toDateString() === d.toDateString()).length };
  });
  const top = [...records.reduce((map, row) => map.set(row.word, (map.get(row.word) ?? 0) + 1), new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const avg = records.length ? records.reduce((sum, row) => sum + row.confidence, 0) / records.length : 0;
  const max = Math.max(1, ...last7.map((d) => d.count));
  return <div className="workspace-page"><PageHeading eyebrow="YOUR OWN PACE, YOUR OWN PROGRESS" title="Analytics" description="A private look at your activity, based only on what you've saved." />
    {!isSupabaseConfigured && <AlertMessage>Connect Supabase to view real activity data. {configurationLink()}</AlertMessage>}{error && <AlertMessage>{error}</AlertMessage>}
    <div className="analytics-stats"><div className="analytics-stat"><small>TOTAL SIGNS</small><b>{loading ? "—" : totalRecognitions ?? "—"}</b><span>Saved recognitions</span></div><div className="analytics-stat"><small>SESSIONS</small><b>{loading ? "—" : sessions ?? "—"}</b><span>Translation sessions</span></div><div className="analytics-stat"><small>AVG. CONFIDENCE</small><b>{loading ? "—" : records.length ? `${Math.round(avg * 100)}%` : "—"}</b><span>Across up to 10,000 saved recognitions</span></div></div>
    <div className="analytics-grid"><section className="panel analytics-chart-panel"><div className="panel-heading"><div><h2>Daily recognition activity</h2><p>Saved signs, day by day</p></div><span className="chart-range">Last 7 days</span></div>{records.length === 0 && !loading ? <EmptyState icon={<Activity size={20} />} title="Your activity will take shape" description="Your chart appears after your first saved translation." /> : <><div className="large-chart">{last7.map((d, i) => <div className="large-chart-day" key={i}><span>{d.count || ""}</span><div className="large-bar-track"><i style={{ height: `${d.count ? Math.max(8, d.count / max * 100) : 0}%` }} /></div><small>{d.day}</small></div>)}</div><div className="chart-footnote"><span><i /> Recognitions saved</span><span>Uses actual database records</span></div></>}</section>
      <section className="panel top-signs-panel"><div className="panel-heading"><div><h2>Most recognized</h2><p>Your familiar signs</p></div><Sparkles size={18} className="soft-icon" /></div>{top.length ? <div className="top-sign-list">{top.map(([word, count], index) => <div className="top-sign-row" key={word}><span className="top-sign-number">0{index + 1}</span><span className="top-sign-word">{word}</span><span className="top-sign-count">{count}</span></div>)}</div> : !loading && <div className="small-empty">No saved recognitions yet.</div>}</section></div>
    <div className="privacy-note"><ShieldCheck size={17} /><span><b>Your data stays yours.</b> Only you can access your history and analytics. You can clear saved recognitions any time.</span><Link to="/app/settings">Privacy settings <ArrowRight size={14} /></Link></div>
  </div>;
}

export function DatasetCollectorPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<HandLandmarkerType | null>(null);
  const frameRef = useRef<number | null>(null);
  const runningRef = useRef(false);
  const recordingRef = useRef(false);
  const lastSampleAtRef = useRef(0);
  const timestampRef = useRef(0);
  const [cameraOn, setCameraOn] = useState(false);
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("Camera off");
  const [error, setError] = useState("");
  const [labels, setLabels] = useState(() => {
    const saved = localStorage.getItem("signvoice-isl-labels");
    if (saved) { try { const value = JSON.parse(saved); if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value as string[]; } catch { /* use defaults */ } }
    return ["hello", "thank you", "yes", "no", "help"];
  });
  const [selectedLabel, setSelectedLabel] = useState(() => localStorage.getItem("signvoice-isl-selected") || "hello");
  const [customLabel, setCustomLabel] = useState("");
  const [targetCount, setTargetCount] = useState(100);
  const [confirmClear, setConfirmClear] = useState(false);
  const [rows, setRows] = useState<Array<[string, ...number[]]>>(() => {
    const saved = localStorage.getItem("signvoice-isl-dataset");
    if (!saved) return [];
    try {
      const value = JSON.parse(saved);
      if (Array.isArray(value)) return value as Array<[string, ...number[]]>;
    } catch { /* start with an empty dataset */ }
    return [];
  });

  useEffect(() => { localStorage.setItem("signvoice-isl-labels", JSON.stringify(labels)); }, [labels]);
  useEffect(() => { localStorage.setItem("signvoice-isl-selected", selectedLabel); }, [selectedLabel]);
  useEffect(() => { localStorage.setItem("signvoice-isl-dataset", JSON.stringify(rows)); }, [rows]);

  const stopCamera = useCallback(() => {
    runningRef.current = false;
    recordingRef.current = false;
    setRecording(false);
    setStatus("Camera off");
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const drawLandmarks = useCallback((hands: { x: number; y: number }[][]) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const width = video.videoWidth || video.clientWidth;
    const height = video.videoHeight || video.clientHeight;
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const chains = [[0,1,2,3,4], [0,5,6,7,8], [5,9,10,11,12], [9,13,14,15,16], [13,17,18,19,20], [0,17]];
    for (const hand of hands) {
      ctx.lineWidth = Math.max(2, width / 280);
      ctx.strokeStyle = "#47c2a3";
      for (const chain of chains) {
        ctx.beginPath();
        chain.forEach((index, position) => {
          const point = hand[index];
          const x = point.x * width;
          const y = point.y * height;
          if (position === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
      for (const point of hand) {
        ctx.beginPath();
        ctx.arc(point.x * width, point.y * height, Math.max(3, width / 180), 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.strokeStyle = "#1a9e80";
        ctx.stroke();
      }
    }
  }, []);

  const startCamera = useCallback(async () => {
    setError("");
    setStatus("Requesting camera");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access requires HTTPS or localhost in a supported browser.");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      streamRef.current = stream;
      if (!videoRef.current) throw new Error("Camera preview could not be initialized.");
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      if (!landmarkerRef.current) {
        const { HandLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
        const files = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm");
        const modelAssetPath = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
        try {
          landmarkerRef.current = await HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath, delegate: "GPU" }, runningMode: "VIDEO", numHands: 2 });
        } catch {
          landmarkerRef.current = await HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath, delegate: "CPU" }, runningMode: "VIDEO", numHands: 2 });
        }
      }
      runningRef.current = true;
      setCameraOn(true);
      setStatus("Detecting hand");
      timestampRef.current = 0;
      const processFrame = () => {
        if (!runningRef.current || !videoRef.current || !landmarkerRef.current) { frameRef.current = null; return; }
        frameRef.current = requestAnimationFrame(processFrame);
        const video = videoRef.current;
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
        try {
          timestampRef.current = Math.max(performance.now(), timestampRef.current + 1);
          const result = landmarkerRef.current.detectForVideo(video, timestampRef.current);
          const hands = result.landmarks ?? [];
          drawLandmarks(hands);
          if (!hands.length) {
            setStatus(recordingRef.current ? "Recording · no hand detected" : "Detecting hand");
            return;
          }
          setStatus(recordingRef.current ? "Recording · hand detected" : "Hand detected");
          if (!recordingRef.current) return;
          const now = performance.now();
          if (now - lastSampleAtRef.current < 150) return;
          lastSampleAtRef.current = now;
          const left: number[] = [];
          const right: number[] = [];
          for (let index = 0; index < Math.min(hands.length, 2); index++) {
            const hand = hands[index];
            const wrist = hand[0];
            const normalized = hand.map((point) => [point.x - wrist.x, point.y - wrist.y, point.z - wrist.z]);
            const scale = Math.max(...normalized.map((point) => Math.abs(point[0]) + Math.abs(point[1]) + Math.abs(point[2]))) || 1;
            const features: number[] = [];
            normalized.forEach((point) => features.push(point[0] / scale, point[1] / scale, point[2] / scale));
            const handedness = result.handedness[index]?.[0]?.categoryName?.toLowerCase();
            if (handedness === "left" || (handedness !== "right" && index === 0)) left.push(...features);
            else right.push(...features);
          }
          const flattened = [...left, ...right];
          while (flattened.length < 126) flattened.push(0);
          setRows((current) => {
            const labelCount = current.reduce((count, row) => count + (row[0] === selectedLabel ? 1 : 0), 0);
            if (labelCount >= targetCount) return current;
            return [...current, [selectedLabel, ...flattened]];
          });
        } catch (frameError) {
          setError(frameError instanceof Error ? frameError.message : "Hand tracking failed.");
        }
      };
      frameRef.current = requestAnimationFrame(processFrame);
    } catch (cameraError) {
      let message = cameraError instanceof Error ? cameraError.message : "Could not start the camera.";
      if (cameraError instanceof DOMException) {
        if (cameraError.name === "NotAllowedError") message = "Camera permission was denied. Allow camera access in browser settings.";
        if (cameraError.name === "NotFoundError") message = "No camera device was found.";
        if (cameraError.name === "NotReadableError") message = "The camera is busy or unavailable.";
      }
      setStatus("Camera unavailable");
      setError(message);
    }
  }, [drawLandmarks, labels.length, selectedLabel, targetCount]);

  useEffect(() => () => {
    runningRef.current = false;
    recordingRef.current = false;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    landmarkerRef.current?.close();
  }, []);

  function addLabel() {
    const label = customLabel.trim();
    if (!label) return;
    if (labels.some((item) => item.toLowerCase() === label.toLowerCase())) { setSelectedLabel(labels.find((item) => item.toLowerCase() === label.toLowerCase()) ?? label); setCustomLabel(""); return; }
    setLabels((current) => [...current, label]);
    setSelectedLabel(label);
    setCustomLabel("");
  }

  function toggleRecording() {
    if (!cameraOn) { setError("Start the camera before recording samples."); return; }
    const next = !recordingRef.current;
    recordingRef.current = next;
    setRecording(next);
    lastSampleAtRef.current = 0;
  }

  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const row of rows) result.set(row[0], (result.get(row[0] ?? "") ?? 0) + 1);
    return result;
  }, [rows]);

  const selectedCount = counts.get(selectedLabel) ?? 0;
  const validRows = rows.filter((row) => row.length === 127 && row.slice(1).every((value) => typeof value === "number" && Number.isFinite(value)));
  const invalidRows = rows.length - validRows.length;
  const trainedLabelCount = [...counts.keys()].filter((label) => (counts.get(label) ?? 0) >= 2).length;

  function downloadCsv() {
    if (!validRows.length) { setError("Record at least one valid sample before exporting."); return; }
    const csv = validRows.map((row) => [row[0], ...row.slice(1)].map((value) => typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : String(value)).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `signvoice-isl-dataset-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function clearDataset() {
    setRows([]);
    setConfirmClear(false);
  }

  return <div className="workspace-page">
    <PageHeading eyebrow="REAL TRAINING DATA" title="ISL dataset collector" description="Record real 21-landmark hand samples for a Random Forest sign classifier." action={<span className={`status-pill ${recording ? "status-detecting" : "status-ready"}`}><i />{status}</span>} />
    {error && <div className="inline-alert"><CircleAlert size={17} /><span>{error}</span><button onClick={() => setError("")}><X size={15} /></button></div>}
    <div className="translator-grid">
      <div className="translator-main">
        <section className="camera-panel">
          <div className="camera-topbar"><div><span className={`camera-state-dot ${cameraOn ? "active" : ""}`} />{cameraOn ? "CAMERA PREVIEW" : "DATA COLLECTION"}</div><span>{cameraOn ? "21 landmarks · 2 hands" : "Camera off"}</span></div>
          <div className={`camera-stage ${cameraOn ? "camera-active" : ""}`}>
            <video ref={videoRef} className="translator-video" playsInline muted aria-label="ISL dataset camera preview" />
            <canvas ref={canvasRef} className="landmark-canvas" />
            {!cameraOn && <div className="camera-placeholder"><div className="camera-placeholder-art"><span className="placeholder-ring" /><Hand size={46} strokeWidth={1.2} /></div><h2>Prepare a real sign sample</h2><p>Start the camera, choose a label, then hold the gesture while recording.</p></div>}
            {cameraOn && <div className="camera-label"><span className="pulse-dot" />{recording ? "RECORDING LIVE LANDMARKS" : "LIVE HAND TRACKING"}</div>}
            <div className="camera-corners"><i /><i /><i /><i /></div>
          </div>
          <div className="camera-controls">
            {!cameraOn
              ? <button className="button button-primary" onClick={() => void startCamera()}><Play size={16} />Start camera</button>
              : <><button className="button button-stop" onClick={stopCamera}><Pause size={16} />Stop camera</button><button className={recording ? "button button-stop" : "button button-primary"} onClick={toggleRecording}>{recording ? <Pause size={16} /> : <Play size={16} />}{recording ? "Stop recording" : "Start recording"}</button></>}
            <span className="privacy-caption"><ShieldCheck size={14} /> Raw video stays in this browser</span>
          </div>
        </section>
      </div>
      <aside className="translator-side">
        <section className="panel recognition-panel">
          <div className="panel-heading"><div><h2>Sign label</h2><p>Select or add an ISL class</p></div></div>
          <div className="settings-form">
            <label>Existing sign<select value={selectedLabel} onChange={(e) => setSelectedLabel(e.target.value)}>{labels.map((label) => <option key={label} value={label}>{label}</option>)}</select></label>
            <label>Samples per sign<input type="number" min="10" max="1000" value={targetCount} onChange={(e) => setTargetCount(Math.max(10, Math.min(1000, Number(e.target.value) || 10)))} /></label>
            <label>Add a new sign<div style={{ display: "flex", gap: 8 }}><input value={customLabel} onChange={(e) => setCustomLabel(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addLabel(); }} placeholder="e.g. please" /><button className="button button-outline" type="button" onClick={addLabel}><Plus size={15} />Add</button></div></label>
          </div>
        </section>
        <section className="panel recent-words-panel">
          <div className="panel-heading"><div><h2>Collection progress</h2><p>Real captured samples</p></div><span className="recent-count">{selectedCount}</span></div>
          <div className="confidence-line"><span>{selectedLabel}</span><b>{selectedCount} / {targetCount}</b></div>
          <div className="confidence-track"><i style={{ width: `${Math.min(100, selectedCount / Math.max(1, targetCount) * 100)}%` }} /></div>
          {labels.map((label) => <div className="frequent-row" key={label}><strong>{label}</strong><span>{counts.get(label) ?? 0} samples</span></div>)}
        </section>
        <section className="panel recognition-panel">
          <div className="panel-heading"><div><h2>Dataset validation</h2><p>CSV readiness</p></div></div>
          <div className="detection-status"><span>Total samples</span><b>{rows.length}</b></div>
          <div className="detection-status"><span>Valid rows</span><b>{validRows.length}</b></div>
          <div className="detection-status"><span>Invalid rows</span><b>{invalidRows}</b></div>
          <div className="detection-status"><span>Classes with 2+ samples</span><b>{trainedLabelCount}</b></div>
          <button className="button button-primary" style={{ width: "100%", marginTop: 12 }} onClick={downloadCsv} disabled={!validRows.length}><Download size={15} />Export CSV</button>
          {confirmClear ? <div className="modal-actions" style={{ marginTop: 8 }}><button className="button button-outline" onClick={() => setConfirmClear(false)}>Cancel</button><button className="button button-danger-fill" onClick={clearDataset}>Clear dataset</button></div> : <button className="button button-outline button-danger" style={{ width: "100%", marginTop: 8 }} onClick={() => setConfirmClear(true)} disabled={!rows.length}><Trash2 size={15} />Clear dataset</button>}
        </section>
      </aside>
    </div>
  </div>;
}

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const [name, setName] = useState(user?.user_metadata?.full_name ?? "");
  const [voice, setVoice] = useState(localStorage.getItem("signvoice-voice") ?? "default");
  const [speechRate, setSpeechRate] = useState(localStorage.getItem("signvoice-rate") ?? "normal");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [cameraFacing, setCameraFacing] = useState(localStorage.getItem("signvoice-facing") ?? "user");
  async function saveProfile(event: FormEvent) {
    event.preventDefault(); setSaving(true); setStatus(""); setError("");
    if (!supabase) { setError("Supabase is not configured."); setSaving(false); return; }
    const { error: updateError } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
    setSaving(false);
    if (updateError) setError(updateError.message); else setStatus("Profile details saved.");
  }
  async function updatePassword(event: FormEvent) {
    event.preventDefault(); setError(""); setStatus("");
    if (newPassword.length < 8) { setError("Your new password must have at least 8 characters."); return; }
    if (!supabase) { setError("Supabase is not configured."); return; }
    setSaving(true); const { error: updateError } = await supabase.auth.updateUser({ password: newPassword }); setSaving(false);
    if (updateError) setError(updateError.message); else { setNewPassword(""); setStatus("Password updated."); }
  }
  function saveSpeech() { localStorage.setItem("signvoice-voice", voice); localStorage.setItem("signvoice-rate", speechRate); setStatus("Speech preferences saved."); }
  function saveCamera() { localStorage.setItem("signvoice-facing", cameraFacing); setStatus("Camera preferences saved."); }
  async function exportData() {
    if (!user) return;
    try {
      const history = await fetchRecognitions(user.id);
      const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), recognitions: history }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "sign-voice-data.json"; anchor.click(); URL.revokeObjectURL(url);
      setStatus("Your data export is ready.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not export your data."); }
  }
  return <div className="workspace-page"><PageHeading eyebrow="YOUR ACCOUNT, YOUR CHOICES" title="Settings" description="Make Sign Voice feel a little more like yours." />
    {status && <div className="form-success settings-alert"><Check size={17} />{status}<button onClick={() => setStatus("")}><X size={15} /></button></div>}{error && <AlertMessage>{error}</AlertMessage>}
    <div className="settings-layout"><nav className="settings-nav"><a className="selected" href="#profile">Profile</a><a href="#speech">Speech preferences</a><a href="#camera">Camera</a><a href="#accessibility">Accessibility</a><a href="#privacy">Privacy & data</a><a href="#account">Account</a></nav>
      <div className="settings-sections">
        <section className="panel settings-card" id="profile"><div className="settings-heading"><span className="settings-icon"><UserCircleIcon /></span><div><h2>Profile details</h2><p>Manage the personal details on your account.</p></div></div><form onSubmit={saveProfile} className="settings-form"><label>Full name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label><label>Email address<input value={user?.email ?? ""} readOnly /><small>Your sign-in email is managed by Supabase authentication.</small></label><button className="button button-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button></form></section>
        <section className="panel settings-card" id="speech"><div className="settings-heading"><span className="settings-icon settings-icon-violet"><Volume2 size={19} /></span><div><h2>Speech preferences</h2><p>Choose how recognized words are spoken.</p></div></div><div className="settings-form"><label>Speech output<select value={voice} onChange={(e) => setVoice(e.target.value)}><option value="default">System default voice</option><option value="slow">Slower pace</option><option value="off">Text only — speech off</option></select></label><label>Speaking pace<select value={speechRate} onChange={(e) => setSpeechRate(e.target.value)}><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select></label><button className="button button-primary" onClick={saveSpeech}>Save preferences</button></div></section>
        <section className="panel settings-card" id="camera"><div className="settings-heading"><span className="settings-icon settings-icon-mint"><Hand size={19} /></span><div><h2>Camera preferences</h2><p>Choose which camera to use for live translation.</p></div></div><div className="settings-form"><label>Preferred camera<select value={cameraFacing} onChange={(e) => setCameraFacing(e.target.value)}><option value="user">Front-facing camera</option><option value="environment">Rear-facing camera</option></select></label><button className="button button-primary" onClick={saveCamera}>Save camera preference</button></div></section>
        <section className="panel settings-card" id="accessibility"><div className="settings-heading"><span className="settings-icon settings-icon-peach"><Settings2 size={19} /></span><div><h2>Accessibility</h2><p>Comfort and clarity while using Sign Voice.</p></div></div><div className="accessibility-options"><label><span><b>Reduce motion</b><small>Minimize non-essential animation.</small></span><input type="checkbox" onChange={(e) => document.documentElement.classList.toggle("reduce-motion", e.target.checked)} /></label><label><span><b>High contrast</b><small>Increase border and text contrast.</small></span><input type="checkbox" onChange={(e) => document.documentElement.classList.toggle("high-contrast", e.target.checked)} /></label></div></section>
        <section className="panel settings-card" id="privacy"><div className="settings-heading"><span className="settings-icon settings-icon-mint"><ShieldCheck size={19} /></span><div><h2>Privacy & data</h2><p>Take your personal information with you.</p></div></div><div className="privacy-setting-row"><div><b>Export your data</b><small>Download your recognition history as a JSON file.</small></div><button className="button button-outline" onClick={() => void exportData()}><Download size={15} /> Export data</button></div></section>
        <section className="panel settings-card" id="account"><div className="settings-heading"><span className="settings-icon settings-icon-rose"><ShieldCheck size={19} /></span><div><h2>Account security</h2><p>Use a strong password to protect your account.</p></div></div><form onSubmit={updatePassword} className="settings-form"><label>New password<input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 8 characters" /></label><button className="button button-outline" disabled={saving}>{saving ? "Updating…" : "Change password"}</button></form>        <div className="privacy-setting-row account-signout"><div><b>Sign out</b><small>Sign out of your account on this device.</small></div><button className="button button-danger" onClick={() => void signOut().catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not sign out."))}>Sign out</button></div></section>
      </div>
    </div>
  </div>;
}

function UserCircleIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="19" height="19"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="9" r="3" /><path d="M6.5 18c1.3-2.2 3.1-3.2 5.5-3.2s4.2 1 5.5 3.2" /></svg>; }

export function TranslatorPage() {
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<HandLandmarkerType | null>(null);
  const sessionRef = useRef<string | null>(null);
  const runningRef = useRef(false);
  const lastSpokenRef = useRef<{ word: string; time: number }>({ word: "", time: 0 });
  const lastSavedRef = useRef("");
  const stableRef = useRef<{ word: string; count: number }>({ word: "", count: 0 });
  const pausedRef = useRef(false);
  const predictionInFlightRef = useRef(false);
  const lastPredictionAtRef = useRef(0);
  const frameRequestRef = useRef<number | null>(null);
  const lastTimestampRef = useRef(0);
  const frameCountRef = useRef(0);
  const lastFrameStatusAtRef = useRef(0);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "detecting" | "recognizing" | "recognized" | "no-hand" | "no-sign" | "unavailable" | "error">("idle");
  const [error, setError] = useState("");
  const [word, setWord] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [speech, setSpeech] = useState(localStorage.getItem("signvoice-voice") !== "off");
  const [paused, setPaused] = useState(false);
  const [recognitionRejected, setRecognitionRejected] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState("Waiting for camera");
  const [cameraFacing, setCameraFacing] = useState<"user" | "environment">(localStorage.getItem("signvoice-facing") === "environment" ? "environment" : "user");

  const stopCamera = useCallback(async () => {
    runningRef.current = false; setRunning(false);
    pausedRef.current = false; setPaused(false);
    if (frameRequestRef.current !== null) {
      cancelAnimationFrame(frameRequestRef.current);
      frameRequestRef.current = null;
    }
    setTrackingStatus("Camera stopped");
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (canvasRef.current) canvasRef.current.getContext("2d")?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    if (sessionRef.current) {
      try { await finishRecognitionSession(sessionRef.current, savedCount); }
      catch (e) { setError(e instanceof Error ? e.message : "Could not finish saving the session."); }
      sessionRef.current = null;
    }
    if (status !== "unavailable") setStatus("idle");
  }, [savedCount, status]);

  const speak = useCallback((text: string) => {
    if (!speech || !("speechSynthesis" in window)) return;
    const now = Date.now();
    if (lastSpokenRef.current.word === text && now - lastSpokenRef.current.time < 3000) return;
    lastSpokenRef.current = { word: text, time: now };
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = localStorage.getItem("signvoice-rate") === "slow" ? 0.8 : localStorage.getItem("signvoice-rate") === "fast" ? 1.15 : 1;
    window.speechSynthesis.speak(utterance);
  }, [speech]);

  const predict = useCallback(async (landmarks: number[]) => {
    if (pausedRef.current || predictionInFlightRef.current) return;
    const now = Date.now();
    if (now - lastPredictionAtRef.current < 500) return;
    lastPredictionAtRef.current = now;
    predictionInFlightRef.current = true;
    setStatus("recognizing");
    try {
      if (!apiUrl) throw new Error("Sign recognition is not configured for this site. Deploy the recognition API and set VITE_RECOGNITION_API_URL.");
      let response: Response;
      try {
        response = await fetch(`${apiUrl.replace(/\/$/, "")}/predict`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ landmarks }),
        });
      } catch {
        throw new Error("Could not reach the recognition API. Check its deployment URL and CORS settings.");
      }
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(response.status === 503 ? "The gesture model is not configured yet. Add a trained classifier to the recognition service." : `Recognition service returned ${response.status}: ${detail.slice(0, 200)}`);
      }
      const result = await response.json() as { word: string; confidence: number };
      if (!Number.isFinite(result.confidence) || result.confidence < 0.78) {
        stableRef.current = { word: "", count: 0 };
        lastSavedRef.current = "";
        setWord(""); setConfidence(Number.isFinite(result.confidence) ? result.confidence : 0);
        setRecognitionRejected(true);
        setStatus("no-sign");
        return;
      }
      setRecognitionRejected(false);
      if (stableRef.current.word === result.word) stableRef.current.count++;
      else stableRef.current = { word: result.word, count: 1 };
      if (stableRef.current.count < 3) return;
      setWord(result.word); setConfidence(result.confidence); setStatus("recognized");
      if (lastSavedRef.current !== result.word) {
        lastSavedRef.current = result.word;
        setTranscript((current) => [...current, result.word]);
        setRecent((current) => [result.word, ...current.filter((item) => item !== result.word)].slice(0, 6));
        speak(result.word);
        if (user && sessionRef.current) {
          try { await saveRecognition(user.id, sessionRef.current, result.word, result.confidence); setSavedCount((count) => count + 1); }
          catch (e) { setError(e instanceof Error ? e.message : "Could not save this recognition."); }
        }
      }
    } catch (e) {
      setStatus("unavailable");
      setError(getErrorMessage(e));
    }
    finally { predictionInFlightRef.current = false; }
  }, [speak, user]);

  const drawLandmarks = useCallback((points: { x: number; y: number }[][]) => {
    const canvas = canvasRef.current; const video = videoRef.current;
    if (!canvas || !video) return;
    const width = video.videoWidth || video.clientWidth;
    const height = video.videoHeight || video.clientHeight;
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const fingers = [[0,1,2,3,4], [0,5,6,7,8], [5,9,10,11,12], [9,13,14,15,16], [13,17,18,19,20], [0,17]];
    for (const hand of points) {
      ctx.lineWidth = Math.max(2, canvas.width / 280); ctx.strokeStyle = "#47c2a3";
      for (const finger of fingers) {
        ctx.beginPath();
        finger.forEach((index, i) => { const p = hand[index]; if (i === 0) ctx.moveTo(p.x * canvas.width, p.y * canvas.height); else ctx.lineTo(p.x * canvas.width, p.y * canvas.height); });
        ctx.stroke();
      }
      for (const p of hand) { ctx.beginPath(); ctx.arc(p.x * canvas.width, p.y * canvas.height, Math.max(3, canvas.width / 180), 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#1a9e80"; ctx.lineWidth = 2; ctx.stroke(); }
    }
  }, []);

  const startCamera = useCallback(async (forcedFacing?: "user" | "environment") => {
    setError(""); setStatus("loading");
    let startupStage = "translator setup";
    try {
      if (frameRequestRef.current !== null) {
        cancelAnimationFrame(frameRequestRef.current);
        frameRequestRef.current = null;
      }
      if (!supabase || !user) throw new Error("Sign in with a connected Supabase project to save recognition sessions.");
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access requires HTTPS or localhost in a supported browser.");
      const facingMode = forcedFacing ?? cameraFacing;
      startupStage = "camera access";
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      streamRef.current = stream;
      startupStage = "camera preview";
      if (!videoRef.current) throw new Error("Camera preview could not be initialized.");
      videoRef.current.srcObject = stream; await videoRef.current.play();
      if (videoRef.current.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        await new Promise<void>((resolve, reject) => {
          const video = videoRef.current;
          if (!video) { reject(new Error("Camera preview could not be initialized.")); return; }
          video.addEventListener("loadeddata", () => resolve(), { once: true });
        });
      }
      startupStage = "hand tracking setup";
      if (!landmarkerRef.current) {
        const { HandLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
        const files = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm");
        const modelAssetPath = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
        try {
          landmarkerRef.current = await HandLandmarker.createFromOptions(files, {
            baseOptions: { modelAssetPath, delegate: "GPU" }, runningMode: "VIDEO", numHands: 2,
          });
        } catch {
          landmarkerRef.current = await HandLandmarker.createFromOptions(files, {
            baseOptions: { modelAssetPath, delegate: "CPU" }, runningMode: "VIDEO", numHands: 2,
          });
        }
      }
      setSavedCount(0); lastSavedRef.current = ""; stableRef.current = { word: "", count: 0 };
      startupStage = "recognition session creation";
      sessionRef.current = await createRecognitionSession(user.id);
      runningRef.current = true; setRunning(true); setStatus("ready");
      lastTimestampRef.current = 0;
      frameCountRef.current = 0;
      setTrackingStatus("Processing frames");
      const processFrame = () => {
        if (!runningRef.current || !videoRef.current || !landmarkerRef.current) {
          frameRequestRef.current = null;
          return;
        }
        const video = videoRef.current;
        frameRequestRef.current = requestAnimationFrame(processFrame);
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
        try {
          const timestamp = Math.max(performance.now(), lastTimestampRef.current + 1);
          lastTimestampRef.current = timestamp;
          const result = landmarkerRef.current.detectForVideo(video, timestamp);
          const hands = result.landmarks ?? [];
          drawLandmarks(hands);
          frameCountRef.current++;
          const now = performance.now();
          if (now - lastFrameStatusAtRef.current > 500) {
            lastFrameStatusAtRef.current = now;
            setTrackingStatus(hands.length
              ? `${hands.length} ${hands.length === 1 ? "hand" : "hands"} tracked · ${frameCountRef.current} frames`
              : `Scanning for hands · ${frameCountRef.current} frames`);
          }
          if (hands.length && runningRef.current) {
            const flattened: number[] = [];
            const left: number[] = [];
            const right: number[] = [];
            for (let handIndex = 0; handIndex < Math.min(hands.length, 2); handIndex++) {
              const hand = hands[handIndex];
              const wrist = hand[0];
              const points = hand.map((point) => [point.x - wrist.x, point.y - wrist.y, point.z - wrist.z]);
              const scale = Math.max(...points.map((point) => Math.abs(point[0]) + Math.abs(point[1]) + Math.abs(point[2]))) || 1;
              const normalized: number[] = [];
              points.forEach((point) => normalized.push(point[0] / scale, point[1] / scale, point[2] / scale));
              const label = result.handedness[handIndex]?.[0]?.categoryName?.toLowerCase();
              if (label === "left") left.push(...normalized);
              else if (label === "right") right.push(...normalized);
              else if (handIndex === 0) left.push(...normalized);
              else right.push(...normalized);
            }
            flattened.push(...left, ...right);
            while (flattened.length < 126) flattened.push(0);
            if (runningRef.current && !pausedRef.current) setStatus("detecting");
            if (!pausedRef.current) void predict(flattened);
          } else {
            stableRef.current = { word: "", count: 0 };
            lastSavedRef.current = "";
            setWord("");
            setConfidence(0);
            setRecognitionRejected(false);
            if (runningRef.current) setStatus("no-hand");
          }
        } catch (e) {
          drawLandmarks([]);
          setError(e instanceof Error ? e.message : "Hand detection failed.");
        }
      };
      frameRequestRef.current = requestAnimationFrame(processFrame);
    } catch (e) {
      streamRef.current?.getTracks().forEach((track) => track.stop()); streamRef.current = null;
      let message = getErrorMessage(e);
      if (e instanceof DOMException) {
        if (e.name === "NotAllowedError" || e.name === "PermissionDeniedError") message = "Camera permission was denied. Allow camera access in your browser settings, then try again.";
        if (e.name === "NotFoundError" || e.name === "DevicesNotFoundError") message = "No camera device was found. Connect a camera and try again.";
        if (e.name === "NotReadableError" || e.name === "TrackStartError") message = "The camera is busy or unavailable. Close other apps using it, then try again.";
        if (e.name === "OverconstrainedError") message = "The selected camera mode is unavailable. Switch cameras and try again.";
      }
      setRunning(false); setStatus("error"); setError(`${startupStage} failed: ${message}`);
    }
  }, [cameraFacing, drawLandmarks, predict, user]);

  const switchCamera = useCallback(async () => {
    if (status === "loading") return;
    const next = cameraFacing === "user" ? "environment" : "user";
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraFacing(next);
    localStorage.setItem("signvoice-facing", next);
    if (runningRef.current) await startCamera(next);
  }, [cameraFacing, startCamera, status]);

  function togglePause() {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    stableRef.current = { word: "", count: 0 };
    setRecognitionRejected(false);
    setTrackingStatus(next ? "Recognition paused · Tracking active" : "Processing frames");
    setStatus(next ? "ready" : "ready");
  }

  function undoLastSign() {
    setTranscript((current) => current.slice(0, -1));
  }

  useEffect(() => () => {
    runningRef.current = false;
    if (frameRequestRef.current !== null) cancelAnimationFrame(frameRequestRef.current);
    frameRequestRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    landmarkerRef.current?.close();
    window.speechSynthesis?.cancel();
  }, []);

  async function copyTranscript() {
    try { await navigator.clipboard.writeText(transcript.join(" ")); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not copy to clipboard."); }
  }
  function clearTranscript() { setTranscript([]); setWord(""); setConfidence(0); setRecognitionRejected(false); lastSavedRef.current = ""; }

  const statusLabel = status === "detecting" ? "Detecting Hand"
    : status === "recognizing" ? "Recognizing Sign"
    : status === "recognized" ? "Sign Recognized"
    : status === "no-hand" ? "No Sign Detected"
    : status === "no-sign" ? "Sign Not Recognized"
    : status === "loading" ? "Setting up…"
    : status === "unavailable" ? "Recognition unavailable"
    : status === "ready" ? "Camera is on"
    : "Camera is off";

  return <div className="workspace-page translator-page"><PageHeading eyebrow="YOUR WORDS, IN REAL TIME" title="Live translator" description="Find a comfortable spot, place your hands in view, and let the conversation begin." action={<span className={`status-pill status-${status}`}><i />{statusLabel}</span>} />
    {!isSupabaseConfigured && <AlertMessage>Connect Supabase before starting a saved translation session. {configurationLink()}</AlertMessage>}
    {error && <div className="inline-alert"><CircleAlert size={17} /><span>{error}</span><button onClick={() => setError("")}><X size={15} /></button></div>}
    <div className="translator-grid"><div className="translator-main"><section className="camera-panel">
      <div className="camera-topbar"><div><span className={`camera-state-dot ${running ? "active" : ""}`} />{running ? "CAMERA PREVIEW" : "YOUR CAMERA, YOUR CHOICE"}</div><span>{running ? "Video stays on this device" : "Camera off"}</span></div>
      <div className={`camera-stage ${running ? "camera-active" : ""}`}>
        <video ref={videoRef} className="translator-video" playsInline muted aria-label="Live camera preview" />
        <canvas ref={canvasRef} className="landmark-canvas" />
        {!running && <div className="camera-placeholder"><div className="camera-placeholder-art"><span className="placeholder-ring" /><Hand size={46} strokeWidth={1.2} /><span className="placeholder-spark">✦</span></div><h2>Your space to sign</h2><p>When you're ready, turn on your camera to start recognizing gestures.</p></div>}
        {running && <div className="camera-label"><span className="pulse-dot" />LIVE · HAND TRACKING</div>}
        <div className="camera-corners"><i /><i /><i /><i /></div>
      </div>
      <div className="camera-controls">
        {!running
          ? <button className="button button-primary" onClick={() => void startCamera()} disabled={status === "loading"}><Play size={16} fill="currentColor" />{status === "loading" ? "Setting up camera…" : "Start camera"}</button>
          : <><button className="button button-stop" onClick={() => void stopCamera()}><Pause size={16} />Stop camera</button><button className="button button-outline" onClick={() => void switchCamera()}><RefreshCw size={15} />Switch camera</button><button className="button button-outline" onClick={togglePause}>{paused ? <Play size={15} /> : <Pause size={15} />}{paused ? "Resume" : "Pause"}</button></>}
        <span className="privacy-caption"><ShieldCheck size={14} /> Your video is never recorded</span>
        <button className={`speech-toggle ${speech ? "on" : ""}`} onClick={() => { setSpeech(!speech); localStorage.setItem("signvoice-voice", speech ? "off" : "default"); }}><Volume2 size={15} /> Speech {speech ? "on" : "off"}</button>
      </div>
    </section>
    <section className="panel transcript-panel"><div className="panel-heading transcript-heading"><div><h2>Conversation text</h2><p>Recognized words appear here as you sign.</p></div><div className="transcript-tools"><button className="icon-button" title="Undo last sign" onClick={undoLastSign} disabled={!transcript.length}><Undo2 size={16} /></button><button className="icon-button" title="Copy conversation" onClick={() => void copyTranscript()} disabled={!transcript.length}>{copied ? <Check size={17} /> : <Copy size={17} />}</button><button className="icon-button" title="Clear text" onClick={clearTranscript} disabled={!transcript.length}><Trash2 size={16} /></button></div></div>
      {transcript.length ? <div className="transcript-text">{transcript.join(" ")}<span className="text-cursor" /></div> : <div className="transcript-empty"><span className="transcript-empty-icon"><Mic2 size={19} /></span><span>Waiting for your first sign…</span></div>}
      <div className="transcript-footer"><span>{transcript.length} recognized {transcript.length === 1 ? "sign" : "signs"}</span>{transcript.length > 0 && <button className="speak-transcript" onClick={() => speak(transcript.join(" "))}><Volume2 size={14} /> Speak all</button>}</div>
    </section></div>
    <aside className="translator-side"><section className="panel recognition-panel"><div className="panel-heading"><div><h2>Recognition</h2><p>Current gesture interpretation</p></div><span className={`recognition-indicator ${status === "detecting" || status === "recognizing" || status === "recognized" ? "working" : ""}`}><i /></span></div>
      {paused ? <div className="recognition-empty"><div className="recognition-placeholder-icon"><Pause size={22} /></div><strong>Recognition paused</strong><span>Resume when you are ready to continue.</span></div>
        : status === "no-hand" ? <div className="recognition-empty"><div className="recognition-placeholder-icon"><Hand size={22} /></div><strong>No Sign Detected</strong><span>Place one or both hands clearly in the camera frame.</span></div>
        : status === "recognizing" ? <div className="recognition-empty"><div className="recognition-placeholder-icon"><Activity size={22} /></div><strong>Recognizing Sign</strong><span>Analyzing consecutive video frames with the trained model.</span></div>
        : recognitionRejected ? <div className="recognition-empty"><div className="recognition-placeholder-icon"><CircleAlert size={22} /></div><strong>Sign not recognized</strong><span>Confidence was below the threshold or the sign is not in the trained model.</span></div>
        : word ? <><div className="current-word">{word}<span>.</span></div><div className="confidence-line"><span>Confidence</span><b>{Math.round(confidence * 100)}%</b></div><div className="confidence-track"><i style={{ width: `${confidence * 100}%` }} /></div><button className="button button-outline speak-word" onClick={() => speak(word)}><Volume2 size={16} /> Speak this word</button></> : <div className="recognition-empty"><div className="recognition-placeholder-icon"><Hand size={22} /></div><strong>Nothing just yet</strong><span>Show a trained sign to the camera. Predictions will only appear from the configured model.</span></div>}
      <div className="detection-status"><span>Frame processing</span><b className={running ? "detecting-state" : ""}><i />{running ? trackingStatus : trackingStatus === "Camera stopped" ? "Camera off" : "Camera off"}</b></div>
    </section>
    <section className="panel recent-words-panel"><div className="panel-heading"><div><h2>Recently seen</h2><p>This session</p></div><span className="recent-count">{recent.length}</span></div>{recent.length ? <div className="recent-word-list">{recent.map((item, index) => <div key={`${item}-${index}`}><span>{item.slice(0, 1)}</span><b>{item}</b><small>{index === 0 ? "Just now" : `${index + 1} signs ago`}</small></div>)}</div> : <div className="small-empty">Recognized words will appear here during this session.</div>}</section>
    <div className="translator-help"><ShieldCheck size={16} /><span><b>Privacy note</b><br />Video stays in your browser. Only hand landmarks go to your configured model.</span></div>
    </aside></div>
  </div>;
}
