import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowRight, AudioLines, Check, ChevronDown, Hand, HeartHandshake, Menu, Mic2, MoveRight, Pause, Play, ShieldCheck, Sparkles, Waves, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function Brand() {
  return <Link to="/" className="brand"><span className="brand-mark"><AudioLines size={19} /></span><span>SIGN<span className="brand-light">VOICE</span></span></Link>;
}

function PublicNav() {
  const [open, setOpen] = useState(false);
  return <header className="public-nav">
    <div className="nav-inner"><Brand />
      <button className="icon-button mobile-nav-toggle" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <Menu size={21} />}</button>
      <nav className={open ? "nav-links nav-open" : "nav-links"}>
        <Link to="/#home" onClick={() => setOpen(false)}>Home</Link><Link to="/#how-it-works" onClick={() => setOpen(false)}>How it works</Link><Link to="/#features" onClick={() => setOpen(false)}>Features</Link><Link to="/about" onClick={() => setOpen(false)}>About</Link>
        <div className="nav-auth"><Link className="button button-quiet" to="/login">Sign in</Link><Link className="button button-primary nav-cta" to="/register">Get started <ArrowRight size={15} /></Link></div>
      </nav>
    </div>
  </header>;
}

function HandIllustration() {
  const visualRef = useRef<HTMLDivElement>(null);
  function moveCharacter(event: React.PointerEvent<HTMLDivElement>) {
    const visual = visualRef.current;
    if (!visual) return;
    const bounds = visual.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    visual.style.setProperty("--hero-x", x.toFixed(3));
    visual.style.setProperty("--hero-y", y.toFixed(3));
    visual.style.setProperty("--hero-x-px", `${(x * 5).toFixed(1)}px`);
    visual.style.setProperty("--hero-y-px", `${(y * 3).toFixed(1)}px`);
  }
  function resetCharacter() {
    visualRef.current?.style.setProperty("--hero-x", "0");
    visualRef.current?.style.setProperty("--hero-y", "0");
    visualRef.current?.style.setProperty("--hero-x-px", "0px");
    visualRef.current?.style.setProperty("--hero-y-px", "0px");
  }
  return <div ref={visualRef} className="hero-visual" onPointerMove={moveCharacter} onPointerLeave={resetCharacter}>
    <div className="hero-glow" />
    <div className="hero-orbit"><span /><span /><span /></div>
    <div className="hero-depth-shadow" />
    <svg className="hero-gesture-trace" viewBox="0 0 500 430" aria-hidden="true">
      <path d="M310 150 C 350 184, 333 242, 370 292" />
      <circle className="trace-origin" cx="310" cy="150" r="5" />
      <circle className="trace-destination" cx="370" cy="292" r="5" />
      <circle className="trace-traveler" r="4">
        <animateMotion dur="4.8s" repeatCount="indefinite" path="M310 150 C 350 184, 333 242, 370 292" />
      </circle>
    </svg>
    <div className="hero-flow-card" aria-hidden="true">
      <span className="flow-card-icon"><Hand size={17} /></span>
      <span className="flow-card-copy"><b>Gesture captured</b><small>Example · hello</small></span>
      <MoveRight className="flow-card-arrow" size={14} />
    </div>
    <div className="person-illustration">
      <div className="person-hair"><i /><b /></div>
      <div className="person-head"><div className="person-face"><i /><i /><b /><span /></div></div>
      <div className="person-neck" /><div className="person-body"><span className="shirt-seam" /><span className="shirt-curve" /></div>
      <div className="person-arm"><div className="gesture-hand"><i /><i /><i /><i /><b /></div></div>
      <span className="person-earring" />
    </div>
    <div className="recognition-card">
      <div className="recognition-card-top"><span><span className="mini-wave"><AudioLines size={14} /></span> SIGN VOICE <small>PREVIEW</small></span><i className="signal-dots"><b /><b /><b /></i></div>
      <p className="recognition-label">EXAMPLE RECOGNIZED SIGN</p><div className="recognition-word">Hello<span className="recognition-period">.</span></div>
      <div className="recognition-card-bottom"><span className="check-mark"><Check size={12} /></span><span><b>Sign recognized</b><small>Example · a friendly wave</small></span></div>
      <div className="recognition-speech"><span>Text to speech</span><div className="speech-bars"><i /><i /><i /><i /><i /><i /><i /></div></div>
    </div>
    <div className="hero-recognition-chip"><span><Check size={10} /></span> Sign detected</div>
    <div className="hero-speech-chip"><Mic2 size={11} /><span>Speech</span><i /><i /><i /></div>
    <div className="floating-note note-top"><span>✦</span> Conversation, reimagined</div>
    <div className="floating-note note-bottom"><span className="audio-bars"><i /><i /><i /><i /><i /></span><span>Turning gestures<br />into connection</span></div>
    <span className="hero-star star-a">✳</span><span className="hero-star star-b">·</span><span className="hero-star star-c">✦</span>
  </div>;
}

function Footer() {
  return <footer className="public-footer">
    <div className="footer-main">
      <div className="footer-brand"><Brand /><p>Making everyday communication a little more human.</p><a className="footer-email" href="mailto:hello@signvoice.app">hello@signvoice.app</a></div>
      <div className="footer-col"><b>Explore</b><Link to="/#how-it-works">How it works</Link><Link to="/#features">Features</Link><Link to="/about">Our story</Link><Link to="/app/library">Sign library</Link></div>
      <div className="footer-col"><b>Your account</b><Link to="/register">Get started</Link><Link to="/login">Sign in</Link><Link to="/forgot-password">Reset password</Link></div>
      <div className="footer-col"><b>Good to know</b><Link to="/#faq">FAQs</Link><a href="mailto:hello@signvoice.app">Contact</a><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/about">Accessibility</Link></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Sign Voice. Made with care, for everyone.</span><span><ShieldCheck size={14} /> Designed with accessibility in mind</span></div>
  </footer>;
}

const faqs = [
  ["What is Sign Voice?", "Sign Voice is an assistive communication tool that uses your camera to recognize supported sign gestures and turn them into text and speech."],
  ["Which sign language does it support?", "The recognition service is designed to work with a trained gesture classifier. Supported signs depend on the classifier model configured by your organization."],
  ["Is my camera footage stored?", "No video is recorded or uploaded. The app extracts hand landmarks in your browser and sends only those coordinates to the recognition API."],
  ["Can I use Sign Voice without speaking?", "Yes. View recognized words as text, copy them, and turn speech off in your preferences at any time."],
];

export function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const lowerContentRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const root = lowerContentRef.current;
    if (!root) return;

    const elements = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const showAll = () => elements.forEach((element) => element.classList.add("is-visible"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (reducedMotion.matches || typeof window.IntersectionObserver === "undefined") {
      showAll();
      return;
    }

    root.classList.add("motion-reveal-ready");
    let revealFrame = 0;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    const revealVisibleElements = () => {
      if (revealFrame) return;
      revealFrame = window.requestAnimationFrame(() => {
        revealFrame = 0;
        elements.forEach((element) => {
          if (element.classList.contains("is-visible")) return;
          const bounds = element.getBoundingClientRect();
          if (bounds.bottom > 0 && bounds.top < window.innerHeight && bounds.right > 0 && bounds.left < window.innerWidth) {
            element.classList.add("is-visible");
            observer.unobserve(element);
          }
        });
      });
    };

    elements.forEach((element) => observer.observe(element));
    window.addEventListener("scroll", revealVisibleElements, { passive: true });
    window.addEventListener("resize", revealVisibleElements);
    revealVisibleElements();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealVisibleElements);
      window.removeEventListener("resize", revealVisibleElements);
      if (revealFrame) window.cancelAnimationFrame(revealFrame);
      root.classList.remove("motion-reveal-ready");
    };
  }, []);

  function tiltFeatureCard(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty("--card-tilt-x", `${(y * -3).toFixed(2)}deg`);
    card.style.setProperty("--card-tilt-y", `${(x * 3).toFixed(2)}deg`);
  }

  function resetFeatureCard(event: React.PointerEvent<HTMLElement>) {
    event.currentTarget.style.removeProperty("--card-tilt-x");
    event.currentTarget.style.removeProperty("--card-tilt-y");
  }

  return <div className="public-page">
    <PublicNav />
    <main className="public-main" ref={lowerContentRef}>
    <section className="hero-section" id="home"><div className="hero-inner">
      <div className="hero-copy"><div className="hero-kicker"><span className="kicker-icon"><Waves size={14} /></span> COMMUNICATION, WITHOUT BARRIERS</div>
        <h1>Your hands<br />have a <em>voice.</em></h1>
        <p>Breaking communication barriers through intelligent sign language recognition. Turn everyday hand gestures into text and speech with AI.</p>
        <div className="hero-actions"><Link to="/register" className="button button-primary button-large">Start translating <ArrowRight size={17} /></Link><a className="button button-outline button-large" href="#how-it-works"><span className="play-icon">▶</span> Discover how it works</a></div>
        <div className="hero-trust"><div className="trust-avatars"><span>A</span><span>M</span><span>J</span><span>+</span></div><div><div className="trust-stars">★★★★★</div><span>Built for more meaningful moments</span></div></div>
      </div>
      <HandIllustration />
    </div><a href="#how-it-works" className="scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a></section>

    <section className="partner-strip"><span data-reveal>TECHNOLOGY WITH PURPOSE</span><div><span data-reveal><HeartHandshake size={18} /> Human first</span><span data-reveal><ShieldCheck size={17} /> Privacy aware</span><span data-reveal><Sparkles size={17} /> Thoughtfully made</span><span data-reveal><Mic2 size={17} /> Your voice, your way</span></div></section>

    <section className="section how-section" id="how-it-works"><div className="section-heading centered" data-reveal><span className="eyebrow">THREE SIMPLE STEPS</span><h2>From gesture to <em>conversation.</em></h2><p>Clear, intuitive, and built to help people connect in the moments that matter.</p></div>
      <div className="steps-grid">{[
        { n: "01", icon: <span className="step-camera">◉</span>, title: "Detect", desc: "Your camera observes hand movements and identifies key landmarks, right in your browser." },
        { n: "02", icon: <span className="step-brain">✳</span>, title: "Recognize", desc: "An AI gesture classifier interprets the movement and finds the closest supported sign." },
        { n: "03", icon: <span className="step-speak"><AudioLines size={27} /></span>, title: "Speak", desc: "See the result as text and, if you choose, hear it spoken aloud in a natural voice." },
      ].map(({ n, icon, title, desc }, i) => <div className="step-card" data-reveal key={title}><div className={`step-art step-art-${i + 1}`}>{icon}<span className="step-number">{n}</span></div><h3>{title}</h3><p>{desc}</p><div className="step-connector">{i < 2 && <MoveRight size={19} />}</div></div>)}</div>
    </section>

    <section className="section feature-section" id="features"><div className="feature-intro" data-reveal><span className="eyebrow">MADE FOR REAL LIFE</span><h2>More than recognition.<br /><em>A better way to connect.</em></h2><p>Every detail is designed around the person using it: clear feedback, thoughtful controls, and privacy you can understand.</p><Link to="/register" className="text-link">Explore your workspace <ArrowRight size={16} /></Link></div>
      <div className="feature-cards"><article className="feature-card feature-card-wide" data-reveal onPointerMove={tiltFeatureCard} onPointerLeave={resetFeatureCard}><div className="feature-copy"><span className="feature-icon"><AudioLines size={19} /></span><h3>Words that come naturally</h3><p>Turn gestures into readable text and optional speech—with a clear confidence cue, so you stay in control of every conversation.</p></div><div className="mini-transcript"><div><span className="mini-pulse" /> EXAMPLE CONVERSATION <span>●●●</span></div><strong>“Nice to meet you.”</strong><small>Example phrase <span>↗</span></small></div></article>
        <article className="feature-card" data-reveal onPointerMove={tiltFeatureCard} onPointerLeave={resetFeatureCard}><span className="feature-icon feature-icon-mint"><ShieldCheck size={20} /></span><h3>Your privacy comes first</h3><p>Video stays on your device. Hand landmarks—not recordings—are sent for recognition.</p><span className="feature-decoration privacy-dec"><Check size={24} /></span></article>
        <article className="feature-card" data-reveal onPointerMove={tiltFeatureCard} onPointerLeave={resetFeatureCard}><span className="feature-icon feature-icon-peach"><ActivityIcon /></span><h3>See your progress</h3><p>Review your own history and usage insights. Your activity stays yours.</p><div className="mini-chart"><i style={{ height: "28%" }} /><i style={{ height: "45%" }} /><i style={{ height: "36%" }} /><i style={{ height: "69%" }} /><i style={{ height: "53%" }} /><i style={{ height: "90%" }} /><i style={{ height: "62%" }} /><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div></article></div>
    </section>

    <section className="preview-section"><div className="preview-inner"><div className="preview-copy" data-reveal><span className="eyebrow">A LITTLE PREVIEW</span><h2>A live conversation,<br /><em>in your own words.</em></h2><p>When you're ready, open the translator and let the conversation unfold. Clear status, readable results, no surprises.</p><Link to="/register" className="button button-primary">Try the translator <ArrowRight size={16} /></Link></div><div className={`preview-ui ${previewPlaying ? "preview-playing" : ""}`} data-reveal><div className="preview-top"><span><i /> Translator preview</span><button className="preview-demo-toggle" type="button" aria-pressed={previewPlaying} onClick={() => setPreviewPlaying(!previewPlaying)}>{previewPlaying ? <Pause size={13} /> : <Play size={13} />} {previewPlaying ? "Pause example" : "Play example"}</button></div><div className="preview-cam"><div className="preview-person" aria-hidden="true"><span className="preview-face" /><span className="preview-hair" /><span className="preview-hand">✋</span><span className="landmark-dots">· · · · ·<br />· · · · · ·</span></div><div className="camera-overlay">{previewPlaying ? "Example only · camera stays off" : "Camera turns on only when you choose"}</div><div className="corner-mark c1" /><div className="corner-mark c2" /><div className="corner-mark c3" /><div className="corner-mark c4" /></div><div className="preview-result" aria-live="polite"><div><span>EXAMPLE PHRASE</span><strong>{previewPlaying ? "Hello." : "Ready to begin"}</strong></div><span className="preview-result-icon"><AudioLines size={18} /></span></div><div className="preview-bottom"><span><i /> Camera off</span><button aria-label="Start translation" onClick={() => navigate("/register")}>Start a translation <ArrowRight size={14} /></button></div></div></div></section>

    <section className="impact-section"><div className="impact-art" data-reveal><div className="impact-circle"><svg className="impact-people" viewBox="0 0 320 280" role="img" aria-label="Two people smiling together">
      <g className="impact-character impact-character-a">
        <path className="impact-character-body impact-character-body-a" d="M29 280c3-66 26-101 78-106 52 5 75 40 78 106H29Z" />
        <path className="impact-character-neck" d="M91 145h32v43H91z" />
        <ellipse className="impact-character-ear" cx="70" cy="102" rx="8" ry="12" />
        <ellipse className="impact-character-ear" cx="130" cy="102" rx="8" ry="12" />
        <ellipse className="impact-character-face impact-character-face-a" cx="100" cy="101" rx="36" ry="45" />
        <path className="impact-character-hair" d="M64 101c-4-34 7-64 37-68 31-4 44 19 39 61-9-13-17-25-20-39-14 16-35 22-56 24Z" />
        <path className="impact-character-eye" d="M84 101v1m32-1v1" />
        <path className="impact-character-smile" d="M88 118q12 11 24 0" />
      </g>
      <g className="impact-character impact-character-b">
        <path className="impact-character-body impact-character-body-b" d="M143 280c3-64 26-97 77-102 51 5 74 38 77 102H143Z" />
        <path className="impact-character-neck impact-character-neck-b" d="M204 149h32v42h-32z" />
        <ellipse className="impact-character-ear impact-character-ear-b" cx="183" cy="107" rx="8" ry="12" />
        <ellipse className="impact-character-ear impact-character-ear-b" cx="243" cy="107" rx="8" ry="12" />
        <ellipse className="impact-character-face impact-character-face-b" cx="213" cy="106" rx="36" ry="45" />
        <path className="impact-character-hair impact-character-hair-b" d="M177 106c-4-34 7-64 37-68 31-4 44 19 39 61-9-13-17-25-20-39-14 16-35 22-56 24Z" />
        <path className="impact-character-eye" d="M197 106v1m32-1v1" />
        <path className="impact-character-smile" d="M201 123q12 11 24 0" />
      </g>
    </svg><span className="impact-heart" aria-hidden="true">♡</span></div><span className="impact-doodle impact-doodle-a">✦</span><span className="impact-doodle impact-doodle-b">〰</span></div><div className="impact-copy" data-reveal><span className="eyebrow">ACCESSIBILITY IS CONNECTION</span><h2>Everyone deserves<br />to be <em>understood.</em></h2><p>For millions of people, sign language is how they share a thought, tell a story, and feel seen. We believe helpful technology can make more of those everyday moments possible.</p><p>Sign Voice is an assistive tool—not a replacement for interpreters or the richness of human communication. It is one more way to meet each other halfway.</p><Link className="text-link" to="/about">Our approach to accessibility <ArrowRight size={16} /></Link></div></section>

    <section className="why-section"><div className="section-heading centered" data-reveal><span className="eyebrow">WHY SIGN VOICE?</span><h2>Thoughtful by <em>design.</em></h2></div><div className="why-grid"><div data-reveal><span className="why-number">01</span><h3>Built around people</h3><p>Made with accessibility, dignity, and real-world usability in mind.</p></div><div data-reveal><span className="why-number">02</span><h3>Honest by nature</h3><p>Clear about what the model knows—and what it doesn't.</p></div><div data-reveal><span className="why-number">03</span><h3>Private by default</h3><p>No stored video. Your account data stays protected by row-level security.</p></div><div data-reveal><span className="why-number">04</span><h3>Always in your hands</h3><p>Text, speech, and accessibility settings are yours to control.</p></div></div></section>

    <section className="faq-section" id="faq"><div className="faq-intro" data-reveal><span className="eyebrow">GOOD QUESTIONS</span><h2>A few things<br />you might <em>wonder.</em></h2><p>Still curious? We're happy to help make things clearer.</p><a href="mailto:hello@signvoice.app" className="text-link">Talk to our team <ArrowRight size={15} /></a></div><div className="faq-list">{faqs.map(([question, answer], i) => <button className={`faq-item ${openFaq === i ? "faq-open" : ""}`} data-reveal onClick={() => setOpenFaq(openFaq === i ? null : i)} key={question}><span className="faq-question">{question}<ChevronDown size={18} /></span>{openFaq === i && <span className="faq-answer">{answer}</span>}</button>)}</div></section>

    <section className="closing-cta" id="privacy"><div className="cta-pattern" /><span className="eyebrow" data-reveal>A MORE HUMAN WAY FORWARD</span><h2 data-reveal>Let's make space<br />for every <em>voice.</em></h2><p data-reveal>Start a conversation that starts with understanding.</p><Link data-reveal to="/register" className="button button-white">Get started for free <ArrowRight size={16} /></Link><span className="cta-note" data-reveal><ShieldCheck size={14} /> No card needed · Your privacy matters</span></section>
    </main>
    <Footer />
  </div>;
}

function ActivityIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="20" height="20"><path d="M3 12h4l3-8 4 16 3-8h4" /></svg>;
}

export function InfoPage({ page }: { page: "how" | "about" | "privacy" | "terms" }) {
  const how = page === "how";
  const privacy = page === "privacy";
  const terms = page === "terms";
  const title = how ? <>The space between<br />gesture and <em>understanding.</em></> : privacy ? <>Your privacy, <em>in plain language.</em></> : terms ? <>A few shared <em>ground rules.</em></> : <>Technology with<br /><em>humanity at heart.</em></>;
  const lede = how
    ? "Sign Voice brings together camera-based hand tracking, gesture recognition, and optional speech—so more everyday conversations can find their way."
    : privacy
      ? "This page explains what Sign Voice processes, what it saves, and the choices you have. Video is not uploaded or recorded."
      : terms
        ? "Sign Voice is an assistive communication tool. Please use it thoughtfully and understand the limits of automated gesture recognition."
        : "We believe communication is a human right. Sign Voice is an accessibility project built around the idea that technology should help people meet each other halfway.";
  return <div className="public-page"><PublicNav /><main className="info-page"><span className="eyebrow">{how ? "HOW IT WORKS" : privacy ? "PRIVACY" : terms ? "TERMS OF USE" : "OUR STORY"}</span><h1>{title}</h1><p className="info-lede">{lede}</p>
    <div className="info-content"><article>
      {privacy ? <>
        <h2>Information we process</h2><p>When you use the translator, MediaPipe detects hand landmarks in your browser. The video stream remains on your device; landmark coordinates are sent to the recognition API you configure to produce a prediction.</p><p>If you are signed in, recognized words, confidence scores, timestamps, and session details are saved to your Supabase project so you can review your own history and analytics. Your account profile and email are handled by Supabase Authentication.</p><h2>Your choices and controls</h2><p>You can turn speech off, stop the camera whenever you like, export your recognition history, or clear saved history from Settings. Database access is protected by Row Level Security policies so users can only access their own private records.</p><p>Your Supabase administrator and the operator of any recognition API you configure are responsible for the services they host. Do not send sensitive information through a recognition session.</p>
      </> : terms ? <>
        <h2>Assistive tool, not a substitute</h2><p>Sign Voice provides automated gesture predictions based on the configured model. Predictions can be incomplete or incorrect and are not a substitute for a qualified interpreter, professional advice, or any other communication support you rely on.</p><h2>Use with care</h2><p>Use the service respectfully and only with the consent of people whose gestures you choose to interpret. You are responsible for configuring your own Supabase project and recognition API securely, including access controls and trusted model files.</p><p>Sign Voice is provided as a project for demonstration and assistive use. Do not rely on it for emergencies or other high-stakes decisions.</p>
      </> : <>
        <h2>{how ? "A clear, careful process" : "A more thoughtful approach"}</h2><p>Sign Voice uses MediaPipe to detect hand landmarks in your browser. Those coordinates are sent to a configured recognition API, which uses a trained classifier to make a prediction. Video itself isn't uploaded.</p><p>Results are shown with their confidence, so you can decide when to read, copy, or speak them. Recognition quality depends on the configured model and the signs it was trained to understand.</p><p>Our goal is not to replace interpreters, sign languages, or human connection. We want to offer another helpful tool for people who choose to use it.</p><Link to="/register" className="button button-primary">{how ? "Try Sign Voice" : "Join us"} <ArrowRight size={16} /></Link>
      </>}
    </article><aside className="info-aside"><span className="feature-icon"><HeartHandshake size={21} /></span><h3>People first, always.</h3><p>Designed for real people, with honest limitations, privacy-minded defaults, and choices that stay in your hands.</p></aside></div>
    </main><Footer /></div>;
}
