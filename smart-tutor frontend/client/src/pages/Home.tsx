/*
 * Midnight Observatory — no auth, open access.
 */
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, PerspectiveCamera, Sparkles } from "@react-three/drei";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FileCode2,
  Flame,
  Loader2,
  LockKeyhole,
  Menu,
  MessageCircle,
  Moon,
  Network,
  Orbit,
  Play,
  Send,
  Settings2,
  ShieldCheck,
  Sparkle,
  Sun,
  TerminalSquare,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import * as React from "react";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";
import { coursesApi, modulesApi, type CourseInfo, type ModuleProgress, type QuizResult } from "@/lib/api";

// Images removed — using CSS/icon replacements

const agentStyles = {
  orchestrator: { label: "Orchestrator", color: "#C4B5FD", icon: Network },
  tutor: { label: "Tutor Agent", color: "#A78BFA", icon: BookOpen },
  quiz: { label: "Quiz Agent", color: "#F0ABFC", icon: CircleHelp },
  progress: { label: "Progress Agent", color: "#67E8F9", icon: BarChart3 },
} as const;

type AgentKey = keyof typeof agentStyles;

type Message = {
  id: number;
  agent: AgentKey;
  body: string;
  time: string;
  user?: boolean;
};

// ---------------------------------------------------------------------------
// Three.js scene
// ---------------------------------------------------------------------------

function OrbitalScene() {
  const group = useRef<Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = state.clock.elapsedTime * 0.045;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.22) * 0.08;
  });
  return (
    <group ref={group} position={[1.8, 0.1, -1.6]}>
      <Float speed={0.65} rotationIntensity={0.15} floatIntensity={0.32}>
        <mesh rotation={[0.5, 0.8, 0.1]}>
          <icosahedronGeometry args={[1.8, 3]} />
          <meshPhysicalMaterial color="#241341" roughness={0.22} metalness={0.55} transmission={0.14} thickness={0.85} clearcoat={0.9} clearcoatRoughness={0.2} emissive="#4c1d95" emissiveIntensity={0.26} />
        </mesh>
      </Float>
      <mesh rotation={[Math.PI / 2.8, 0.25, 0.15]}>
        <torusGeometry args={[2.2, 0.012, 12, 160]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.76} />
      </mesh>
      <mesh rotation={[0.4, Math.PI / 2.7, 0.7]}>
        <torusGeometry args={[2.72, 0.008, 10, 160]} />
        <meshBasicMaterial color="#6d28d9" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0.92, 0.98, 0.12]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color="#c4b5fd" emissive="#a855f7" emissiveIntensity={4} />
      </mesh>
    </group>
  );
}

function SceneFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="fallback-orbit fallback-orbit-one" />
      <div className="fallback-orbit fallback-orbit-two" />
    </div>
  );
}

function HeroScene() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_44%,rgba(124,58,237,.35),transparent_40%),radial-gradient(circle_at_20%_60%,rgba(34,211,238,.12),transparent_40%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#08080d_7%,rgba(8,8,13,.85)_34%,rgba(8,8,13,.10)_82%,#08080d_100%)]" />
      <Suspense fallback={<SceneFallback />}>
        <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
          <PerspectiveCamera makeDefault position={[0, 0, 7]} fov={42} />
          <ambientLight intensity={0.65} color="#7662a8" />
          <pointLight position={[4, 2, 4]} intensity={28} distance={8} color="#8b5cf6" />
          <pointLight position={[-4, -1, 2]} intensity={12} distance={6} color="#22d3ee" />
          <OrbitalScene />
          <Sparkles count={55} scale={[9, 5, 5]} size={1.4} speed={0.22} color="#c4b5fd" />
        </Canvas>
      </Suspense>
      <div className="hero-vignette" />
    </div>
  );
}

function useCursorSpotlight() {
  const x = useMotionValue(50);
  const y = useMotionValue(30);
  const smoothX = useSpring(x, { stiffness: 75, damping: 24, mass: 0.5 });
  const smoothY = useSpring(y, { stiffness: 75, damping: 24, mass: 0.5 });
  const background = useTransform(
    [smoothX, smoothY],
    ([latestX, latestY]) =>
      `radial-gradient(420px circle at ${latestX}% ${latestY}%, rgba(139,92,246,.10), transparent 72%)`,
  );
  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      x.set((event.clientX / window.innerWidth) * 100);
      y.set((event.clientY / window.innerHeight) * 100);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [x, y]);
  return background;
}

// ---------------------------------------------------------------------------
// Shared UI primitives
// ---------------------------------------------------------------------------

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#home" className={`brand-mark ${compact ? "brand-compact" : ""}`} aria-label="Smart Tutor home">
      <span className="brand-orbit" aria-hidden="true"><span /></span>
      <span className="brand-icon-fallback"><Orbit size={18} /></span>
      <span className="wordmark"><span>smart</span><b>tutor</b></span>
    </a>
  );
}

function StatusPill({ children, tone = "violet" }: { children: React.ReactNode; tone?: "violet" | "cyan" | "muted" }) {
  return <span className={`status-pill status-pill-${tone}`}>{children}</span>;
}

function ProgressRing({ value, size = 92, label }: { value: number; size?: number; label?: string }) {
  const radius = 39;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" role="img" aria-label={`${value}% complete`}>
        <circle className="ring-track" cx="50" cy="50" r={radius} />
        <motion.circle
          className="ring-value"
          cx="50" cy="50" r={radius}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: circumference - (circumference * value) / 100 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>
      <div className="ring-label"><strong>{value}</strong><span>{label ?? "%"}</span></div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nav
// ---------------------------------------------------------------------------

function Nav({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const links = [["Home", "#home"], ["Courses", "#courses"], ["How it works", "#how-it-works"], ["Progress", "#progress"]];
  return (
    <header className={`site-nav ${scrolled ? "site-nav-scrolled" : ""}`}>
      <div className="nav-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map(([label, href]) => <a href={href} key={label}>{label}</a>)}
        </nav>
        <div className="nav-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            <span className={theme === "dark" ? "active" : ""}><Moon size={14} /></span>
            <span className={theme === "light" ? "active" : ""}><Sun size={14} /></span>
          </button>
          <button className="mobile-menu-button" onClick={onOpenMenu} aria-label="Open menu"><Menu size={21} /></button>
        </div>
      </div>
    </header>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="drawer-scrim" aria-label="Close menu" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="mobile-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}>
            <div className="drawer-head"><Brand compact /><button className="icon-button" onClick={onClose} aria-label="Close menu"><X size={19} /></button></div>
            <div className="drawer-links">
              {[["Home", "#home"], ["Courses", "#courses"], ["How it works", "#how-it-works"], ["Progress", "#progress"]].map(([label, href]) => (
                <a href={href} key={label} onClick={onClose}>{label}<ArrowRight size={16} /></a>
              ))}
            </div>
            <div className="drawer-foot"><span>SESSION ACTIVE</span><span>STUDENT MODE</span></div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

function Hero({ courses }: { courses: CourseInfo[] }) {
  const pythonCourse = courses.find((c) => c.id === "python");
  const progressPct = pythonCourse?.progress_pct ?? 0;
  const passedModules = pythonCourse?.passed_modules ?? 0;
  const totalModules = pythonCourse?.total_modules ?? 3;

  return (
    <section id="home" className="hero-section">
      <HeroScene />
      <div className="hero-content page-width">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.05 }}>
          <div className="eyebrow"><span className="live-dot" /> AGENTIC LEARNING STUDIO <span className="eyebrow-line" /></div>
          <h1>Build fluency.<br /><em>One deliberate</em><br />step at a time.</h1>
          <p className="hero-description">An AI tutor that adapts to how you think—guiding you through Python and C++ with clarity, not shortcuts.</p>
          <div className="hero-actions">
            <a className="button button-filled button-large" href="#courses">Start learning <ArrowRight size={17} /></a>
          </div>
          <div className="hero-footnote"><span><ShieldCheck size={14} /> Built for deep work</span><span className="foot-separator" /><span>Python + C++</span></div>
        </motion.div>
        <motion.div className="hero-telemetry" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.24 }}>
          <div className="telemetry-top"><span>LIVE ORCHESTRATION</span><span className="telemetry-signal"><i /> 99.8% ready</span></div>
          <div className="telemetry-body">
            <div className="telemetry-orbit"><ProgressRing value={progressPct} size={178} label="path" /><div className="orbit-core"><Orbit size={17} /><span>{String(totalModules).padStart(2, "0")}</span></div></div>
            <div className="telemetry-detail">
              <span className="micro-label">CURRENT VECTOR</span>
              <strong>Python / {pythonCourse ? `${passedModules} of ${totalModules} modules passed` : "Loading…"}</strong>
              <div className="telemetry-bar"><span style={{ width: `${progressPct}%` }} /></div>
              <div className="telemetry-row"><span>{passedModules} of {totalModules} modules</span><span>{progressPct}% complete</span></div>
            </div>
          </div>
          <div className="telemetry-agents">
            <span className="micro-label">AGENTS IN SYNC</span>
            <div className="agent-stack"><span><BookOpen size={13} /> Tutor</span><span><CircleHelp size={13} /> Quiz</span><span><BarChart3 size={13} /> Progress</span></div>
          </div>
          <div className="telemetry-footer"><span>Next checkpoint</span><strong>Continue learning</strong><ChevronRight size={15} /></div>
        </motion.div>
      </div>
      <a className="scroll-cue" href="#courses"><span>SCROLL TO EXPLORE</span><ArrowDown size={17} /></a>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

function SectionHeading({ kicker, title, body, action }: { kicker: string; title: React.ReactNode; body?: string; action?: React.ReactNode }) {
  return (
    <div className="section-heading">
      <div><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> {kicker}</div><h2>{title}</h2></div>
      {body && <p>{body}</p>}
      {action}
    </div>
  );
}

function ModuleRow({
  module, index, courseId, onStartModule,
}: {
  module: ModuleProgress; index: number; courseId: string;
  onStartModule: (courseId: string, moduleId: number, title: string) => void;
}) {
  const status = module.passed ? "complete" : index === 0 || module.attempts > 0 ? "active" : "locked";
  const statusIcon =
    status === "complete" ? <Check size={15} /> :
    status === "active" ? <Play size={12} fill="currentColor" /> :
    <LockKeyhole size={14} />;

  return (
    <div className={`module-row module-${status}`}>
      <div className="module-status">{statusIcon}</div>
      <div className="module-meta">
        <span className="micro-label">MODULE {String(module.id).padStart(2, "0")}</span>
        <strong>{module.title}</strong>
        {module.last_score != null && (
          <p>Last score: {Math.round(module.last_score * 100)}%{module.passed ? " · Passed" : ""}</p>
        )}
      </div>
      <button
        className="module-enter"
        disabled={status === "locked"}
        onClick={() => {
          if (status !== "locked") {
            onStartModule(courseId, module.id, module.title);
            document.getElementById("lesson")?.scrollIntoView({ behavior: "smooth" });
          } else {
            toast("Complete the previous module to unlock this one.");
          }
        }}
      >
        {status === "locked" ? "Locked" : status === "complete" ? "Review" : "Start"}<ChevronRight size={15} />
      </button>
    </div>
  );
}

function CourseCard({
  course, accent, moduleProgress, onStartModule,
}: {
  course: CourseInfo; accent: string;
  moduleProgress: ModuleProgress[];
  onStartModule: (courseId: string, moduleId: number, title: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const isPython = course.id === "python";
  const progressPct = course.progress_pct;

  return (
    <motion.article className="course-card" style={{ "--course-accent": accent } as React.CSSProperties} whileHover={{ y: -5 }} transition={{ duration: 0.22 }}>
      <div className={`course-art course-art-${isPython ? "python" : "cpp"}`}>
        <div className="course-art-icon">{isPython ? <FileCode2 size={48} /> : <TerminalSquare size={48} />}</div>
        <div className="course-visual-orbit" aria-hidden="true"><span className="course-visual-core" /><span className="course-visual-ring ring-a" /><span className="course-visual-ring ring-b" /><span className="course-visual-trace" /></div>
        <div className="course-index">0{isPython ? 1 : 2} / PATH</div>
        <div className="course-art-note">{isPython ? "EXPRESSIVE SYSTEMS" : "COMPILED SYSTEMS"}</div>
        <div className="course-art-gradient" />
      </div>
      <div className="course-card-content">
        <div className="course-card-top">
          <div>
            <span className="course-kicker">{isPython ? "OBJECT-ORIENTED THINKING" : "SYSTEMS THAT SCALE"}</span>
            <h3>{course.name}</h3>
          </div>
          <div className="course-card-state">
            <ProgressRing value={progressPct} size={47} label="" />
            <StatusPill tone={progressPct > 0 ? "violet" : "muted"}>{progressPct > 0 ? "IN PROGRESS" : "READY TO START"}</StatusPill>
          </div>
        </div>
        <p>{isPython ? "Learn to express complex ideas with simple, readable code." : "Build the mental models behind performant, reliable software."}</p>
        <div className="course-progress">
          <div className="course-progress-label">
            <span><strong>{progressPct}%</strong> journey complete</span>
            <span>{course.passed_modules} / {course.total_modules} modules</span>
          </div>
          <div className="telemetry-bar"><span style={{ width: `${progressPct}%` }} /></div>
        </div>
        <div className="course-card-actions">
          <button
            className="button button-filled"
            onClick={() => {
              const nextModule = moduleProgress.find((m) => !m.passed);
              if (nextModule) {
                onStartModule(course.id, nextModule.id, nextModule.title);
                document.getElementById("lesson")?.scrollIntoView({ behavior: "smooth" });
              } else {
                toast(`You've completed all modules in ${course.name}! 🎉`);
              }
            }}
          >
            {progressPct > 0 ? "Continue course" : "Start course"} <ArrowRight size={15} />
          </button>
          <button className="expand-button" onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Hide modules" : "View modules"}<ChevronDown size={15} className={expanded ? "rotate-180" : ""} />
          </button>
        </div>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div className="module-list" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
              {moduleProgress.map((module, index) => (
                <ModuleRow key={module.id} module={module} index={index} courseId={course.id} onStartModule={onStartModule} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

function Courses({
  courses, moduleProgressMap, onStartModule, loading,
}: {
  courses: CourseInfo[]; moduleProgressMap: Record<string, ModuleProgress[]>;
  onStartModule: (courseId: string, moduleId: number, title: string) => void; loading: boolean;
}) {
  return (
    <section id="courses" className="courses-section section-pad">
      <div className="page-width">
        <SectionHeading
          kicker="SELECT YOUR VECTOR"
          title={<>A sharper path through <em>code.</em></>}
          body="Each course is a living system: an orchestrator routes you to the right specialist at the moment you need it."
          action={<button className="text-button heading-action" onClick={() => toast("Course catalog is focused on Python and C++ for now.")}>View roadmap <ArrowRight size={15} /></button>}
        />
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-violet-400" size={32} /></div>
        ) : (
          <div className="course-grid">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                accent="#A78BFA"
                moduleProgress={moduleProgressMap[course.id] ?? []}
                onStartModule={onStartModule}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// How It Works
// ---------------------------------------------------------------------------

function HowItWorks() {
  const steps = [
    { no: "01", icon: Zap, title: "You set the intent", body: "Ask a question, choose a module, or let the orchestrator pick up where you left off." },
    { no: "02", icon: Network, title: "Agents take the handoff", body: "Tutor, Quiz, and Progress agents work as one system—each with a clear job." },
    { no: "03", icon: Zap, title: "Momentum becomes visible", body: "Every conversation, answer, and checkpoint turns into a more useful next step." },
  ];
  return (
    <section id="how-it-works" className="how-section section-pad">
      <div className="page-width">
        <SectionHeading kicker="HOW IT WORKS" title={<>The right agent.<br /><em>Right when you need it.</em></>} body="No black-box magic. Smart Tutor makes the learning loop visible so you can focus on building fluency." />
        <div className="steps-layout">
          <div className="steps-visual">
            <div className="steps-glow" />
            <div className="network-node node-main"><Orbit size={22} /><span>ORCHESTRATOR</span></div>
            <div className="network-node node-tutor"><BookOpen size={16} /><span>TUTOR</span></div>
            <div className="network-node node-quiz"><CircleHelp size={16} /><span>QUIZ</span></div>
            <div className="network-node node-progress"><BarChart3 size={16} /><span>PROGRESS</span></div>
            <div className="connection connection-one" />
            <div className="connection connection-two" />
            <div className="connection connection-three" />
          </div>
          <div className="steps-list">
            {steps.map((step, index) => (
              <motion.div className="step-item" key={step.no} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}>
                <span className="step-no">{step.no}</span>
                <div className="step-icon"><step.icon size={18} /></div>
                <div><h3>{step.title}</h3><p>{step.body}</p></div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lesson Lab
// ---------------------------------------------------------------------------

function AgentBadge({ agent }: { agent: AgentKey }) {
  const cfg = agentStyles[agent];
  const Icon = cfg.icon;
  return <span className="agent-badge" style={{ "--agent-color": cfg.color } as React.CSSProperties}><Icon size={12} /> {cfg.label}</span>;
}

function LessonLab({ activeModule }: { activeModule: { courseId: string; moduleId: number; title: string } | null }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [lessonLoaded, setLessonLoaded] = useState(false);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!activeModule) return;
    setMessages([{ id: Date.now(), agent: "orchestrator", body: `Loading module: ${activeModule.title}…`, time: now() }]);
    setLessonLoaded(false);
    setLoadingLesson(true);

    modulesApi.teach(activeModule.courseId, activeModule.moduleId)
      .then((res) => {
        setMessages([
          { id: Date.now(), agent: "orchestrator", body: `Module loaded: ${res.data.title}. The Tutor Agent is ready.`, time: now() },
          { id: Date.now() + 1, agent: "tutor", body: res.data.content, time: now() },
        ]);
        setLessonLoaded(true);
      })
      .catch(() => {
        toast.error("Failed to load lesson. Is the backend running on port 8000?");
        setMessages([{ id: Date.now(), agent: "orchestrator", body: "Could not load the lesson. Please make sure the backend is running on port 8000.", time: now() }]);
      })
      .finally(() => setLoadingLesson(false));
  }, [activeModule]);

  const sendMessage = async (preset?: string) => {
    const body = (preset ?? input).trim();
    if (!body || !activeModule || !lessonLoaded) return;
    setMessages((prev) => [...prev, { id: Date.now(), agent: "tutor", body, time: now(), user: true }]);
    setInput("");
    setTyping(true);
    try {
      const res = await modulesApi.ask(activeModule.courseId, activeModule.moduleId, body);
      setMessages((prev) => [...prev, { id: Date.now(), agent: "tutor", body: res.data.answer, time: now() }]);
    } catch {
      setMessages((prev) => [...prev, { id: Date.now(), agent: "orchestrator", body: "Sorry, couldn't reach the tutor right now.", time: now() }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <section id="lesson" className="lesson-section section-pad">
      <div className="page-width">
        <div className="lesson-head">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> IN THE LEARNING LOOP</div>
            <h2>Your next thought,<br /><em>made clearer.</em></h2>
          </div>
          <StatusPill tone={activeModule ? "cyan" : "muted"}>
            <span className="pulse-dot" /> {activeModule ? "Orchestrator online" : "Select a module to start"}
          </StatusPill>
        </div>
        <div className="lesson-shell">
          <div className="chat-panel">
            <div className="chat-head">
              <div className="chat-agent">
                <div className="agent-avatar"><BookOpen size={17} /></div>
                <div>
                  <span className="micro-label">ACTIVE AGENT</span>
                  <strong>{activeModule ? `Module ${activeModule.moduleId}: ${activeModule.title}` : "No module selected"}</strong>
                </div>
              </div>
              <div className="chat-head-meta">
                <span>{loadingLesson ? <Loader2 size={14} className="animate-spin" /> : <><span className="live-dot" /> LIVE</>}</span>
                <button className="icon-button" onClick={() => toast("Lesson settings are ready.")} aria-label="Settings"><Settings2 size={17} /></button>
              </div>
            </div>

            <div className="chat-messages" aria-live="polite">
              {!activeModule && (
                <div className="chat-empty">
                  <Orbit size={28} className="text-violet-500 mb-3" />
                  <p>Pick a module from <a href="#courses">the courses section</a> to begin.</p>
                </div>
              )}
              {messages.map((message) => (
                <motion.div className={`message-row ${message.user ? "message-user" : ""}`} key={message.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="message-marker">
                    {message.user ? <Sparkle size={15} /> : React.createElement(agentStyles[message.agent].icon, { size: 15 })}
                  </div>
                  <div className="message-content">
                    <div className="message-top">
                      <AgentBadge agent={message.user ? "orchestrator" : message.agent} />
                      <span>{message.time}</span>
                    </div>
                    <p style={{ whiteSpace: "pre-wrap" }}>{message.body}</p>
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="message-row typing-row">
                  <div className="message-marker"><BookOpen size={15} /></div>
                  <div className="typing-bubble"><i /><i /><i /></div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-composer">
              <div className="quick-actions">
                <button onClick={() => { inputRef.current?.focus(); }} disabled={!activeModule}>
                  <MessageCircle size={14} /> Ask a question
                </button>
                <button onClick={() => activeModule && document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth" })} disabled={!activeModule}>
                  <CircleHelp size={14} /> Ready for a quiz
                </button>
              </div>
              <div className="composer-row">
                <input
                  ref={inputRef}
                  aria-label="Ask Smart Tutor"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder={!activeModule ? "Select a module first…" : loadingLesson ? "Loading lesson…" : "Ask Smart Tutor anything…"}
                  disabled={!activeModule || loadingLesson}
                />
                <button className="send-button" onClick={() => sendMessage()} aria-label="Send" disabled={!lessonLoaded || !input.trim()}>
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>

          <aside className="lesson-sidebar">
            <div className="sidebar-section">
              <div className="sidebar-kicker"><span>NOW LEARNING</span><span>{activeModule ? `${activeModule.courseId.toUpperCase()}.${String(activeModule.moduleId).padStart(2, "0")}` : "—"}</span></div>
              <h3>{activeModule?.title ?? "No module selected"}</h3>
              <p>{activeModule ? "Lesson loaded. Ask a follow-up or take the quiz." : "Go to Courses and click Start."}</p>
            </div>
            <div className="orchestrator-strip">
              <div className="orchestrator-strip-head"><span className="pulse-dot" /> ORCHESTRATOR STATUS</div>
              <strong>{loadingLesson ? "Loading lesson…" : lessonLoaded ? "Tutor Agent is teaching…" : "Waiting for module selection"}</strong>
              <span>{lessonLoaded ? "Ask a question or scroll to quiz" : "Select a module above"}</span>
            </div>
            <button className="sidebar-link" onClick={() => document.getElementById("progress")?.scrollIntoView({ behavior: "smooth" })}>
              View full progress <ArrowRight size={15} />
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

function QuizSection({ activeModule, onModuleComplete }: {
  activeModule: { courseId: string; moduleId: number; title: string } | null;
  onModuleComplete: () => void;
}) {
  const [questions, setQuestions] = useState<{ q: string; reference: string }[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState("");
  const [grading, setGrading] = useState(false);
  const [gradedResult, setGradedResult] = useState<{ verdict: string; feedback: string; score: number } | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [completed, setCompleted] = useState(false);
  const [finalResult, setFinalResult] = useState<{ score_pct: number; passed: boolean; summary: string } | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  useEffect(() => {
    if (!activeModule) return;
    setLoadingQuiz(true);
    setQuestions([]); setCurrentIdx(0); setInput("");
    setGradedResult(null); setQuizResults([]); setCompleted(false); setFinalResult(null);

    modulesApi.quiz(activeModule.courseId, activeModule.moduleId)
      .then((res) => {
        setQuestions(res.data.questions.map((q, i) => ({ q: q.q, reference: res.data.reference_answers[i] })));
      })
      .catch(() => toast.error("Failed to load quiz questions."))
      .finally(() => setLoadingQuiz(false));
  }, [activeModule]);

  const submitAnswer = async () => {
    if (!input.trim() || !activeModule || !questions[currentIdx]) return;
    setGrading(true);
    const q = questions[currentIdx];
    try {
      const res = await modulesApi.grade(activeModule.courseId, activeModule.moduleId, q.q, q.reference, input.trim());
      setGradedResult(res.data);
      setQuizResults((prev) => [...prev, { q: q.q, answer: q.reference, learner_answer: input.trim(), verdict: res.data.verdict, feedback: res.data.feedback, score: res.data.score }]);
    } catch {
      toast.error("Grading failed. Check the backend is running.");
    } finally {
      setGrading(false);
    }
  };

  const nextQuestion = () => {
    setInput(""); setGradedResult(null);
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    if (!activeModule) return;
    setLoadingQuiz(true);
    try {
      const res = await modulesApi.complete(activeModule.courseId, activeModule.moduleId, quizResults);
      setFinalResult({ score_pct: res.data.score_pct, passed: res.data.passed, summary: res.data.summary });
      setCompleted(true);
      onModuleComplete();
    } catch {
      toast.error("Failed to record quiz completion.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  const verdictColor = gradedResult?.verdict === "correct" ? "#4ade80" : gradedResult?.verdict === "partially_correct" ? "#facc15" : "#f87171";

  return (
    <section id="quiz" className="quiz-section section-pad">
      <div className="page-width quiz-layout">
        <div className="quiz-intro">
          <div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> PRACTICE, NOT PERFORMANCE</div>
          <h2>Let the idea<br /><em>hold up.</em></h2>
          <p>Short, focused checks give the Quiz Agent a chance to find the edge of your understanding—not just the answer.</p>
          <div className="quiz-metric"><span>QUESTIONS</span><strong>{questions.length || "—"}</strong></div>
        </div>

        <div className="quiz-card">
          {!activeModule && (
            <div className="chat-empty"><CircleHelp size={28} className="text-violet-500 mb-3" /><p>Select a module to load its quiz.</p></div>
          )}
          {activeModule && loadingQuiz && (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-violet-400" size={28} /></div>
          )}
          {activeModule && !loadingQuiz && !completed && questions.length > 0 && (
            <>
              <div className="quiz-head">
                <div><span className="micro-label">QUIZ AGENT · QUESTION {currentIdx + 1}</span><h3>{activeModule.title}</h3></div>
                <span className="quiz-count">{String(currentIdx + 1).padStart(2, "0")} <span>/ {String(questions.length).padStart(2, "0")}</span></span>
              </div>
              <p className="quiz-question">{questions[currentIdx].q}</p>
              {!gradedResult ? (
                <div className="composer-row" style={{ marginTop: "1rem" }}>
                  <input aria-label="Your answer" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submitAnswer(); }} placeholder="Type your answer…" disabled={grading} />
                  <button className="send-button" onClick={submitAnswer} disabled={grading || !input.trim()} aria-label="Submit">
                    {grading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  </button>
                </div>
              ) : (
                <div className="verdict" style={{ borderColor: verdictColor + "33", background: verdictColor + "11" }}>
                  <CheckCircle2 size={17} style={{ color: verdictColor }} />
                  <div>
                    <strong style={{ color: verdictColor }}>{gradedResult.verdict.replace("_", " ").toUpperCase()}</strong>
                    <span>{gradedResult.feedback}</span>
                  </div>
                  <button className="button button-filled quiz-submit" onClick={nextQuestion} style={{ marginLeft: "auto", marginTop: "0.75rem" }}>
                    {currentIdx + 1 < questions.length ? "Next question" : "Finish quiz"} <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
          {completed && finalResult && (
            <motion.div className="quiz-complete" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="quiz-complete-score">
                <Trophy size={28} className={finalResult.passed ? "text-violet-400" : "text-yellow-400"} />
                <strong>{finalResult.score_pct}%</strong>
                <StatusPill tone={finalResult.passed ? "violet" : "muted"}>{finalResult.passed ? "PASSED" : "KEEP GOING"}</StatusPill>
              </div>
              <p className="quiz-summary">{finalResult.summary}</p>
              <button className="button button-filled" onClick={() => { setCompleted(false); setCurrentIdx(0); setGradedResult(null); setQuizResults([]); setFinalResult(null); }}>
                {finalResult.passed ? "Review again" : "Retry quiz"} <ArrowRight size={15} />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Progress
// ---------------------------------------------------------------------------

function Progress({ courses, moduleProgressMap, loading }: {
  courses: CourseInfo[]; moduleProgressMap: Record<string, ModuleProgress[]>; loading: boolean;
}) {
  const pythonModules = moduleProgressMap["python"] ?? [];

  return (
    <section id="progress" className="progress-section section-pad">
      <div className="page-width">
        <SectionHeading
          kicker="PROGRESS / 04"
          title={<>Momentum you can <em>see.</em></>}
          body="Your dashboard keeps the signal clear: what you've mastered, what's next, and where a little more practice pays off."
          action={<button className="button button-ghost" onClick={() => toast("Dashboard filters coming soon.")}>Open dashboard <ArrowRight size={15} /></button>}
        />
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-violet-400" size={32} /></div>
        ) : (
          <div className="progress-grid">
            <div className="overview-panel">
              <div className="panel-label"><span>COURSE OVERVIEW</span><span>ALL TIME</span></div>
              {courses.map((course) => (
                <div className="overview-course" key={course.id}>
                  <div className={`overview-icon overview-icon-${course.id === "python" ? "violet" : "cyan"}`}>
                    {course.id === "python" ? <FileCode2 size={18} /> : <TerminalSquare size={18} />}
                  </div>
                  <div className="overview-main">
                    <div className="overview-title">
                      <div><strong>{course.name}</strong><span>{course.id === "python" ? "Building expressive thinking" : "Systems, memory, momentum"}</span></div>
                      <span className="overview-score">{course.passed_modules > 0 ? `${Math.round((course.passed_modules / course.total_modules) * 100)}%` : "—"} <small>complete</small></span>
                    </div>
                    <div className="overview-bar"><span style={{ width: `${course.progress_pct}%` }} /></div>
                    <div className="overview-foot">
                      <span>{course.progress_pct}% complete</span>
                      <span>{course.passed_modules > 0 ? `${course.passed_modules} of ${course.total_modules} modules` : "Start your first module"}</span>
                    </div>
                  </div>
                </div>
              ))}
              <div className="overview-footer">
                <span><Flame size={16} /> Keep learning!</span>
                <span><Trophy size={16} /> {courses.reduce((a, c) => a + c.passed_modules, 0)} modules passed</span>
              </div>
            </div>

            <div className="timeline-panel">
              <div className="panel-label">
                <span>PYTHON / MODULE PATH</span>
                <StatusPill tone="violet">{`${courses.find(c => c.id === "python")?.progress_pct ?? 0}% complete`}</StatusPill>
              </div>
              <div className="timeline">
                <div className="timeline-line"><span /></div>
                {pythonModules.map((module) => {
                  const status = module.passed ? "complete" : module.attempts > 0 ? "active" : "locked";
                  return (
                    <div className={`timeline-step timeline-${status}`} key={module.id}>
                      <div className="timeline-dot">
                        {status === "complete" ? <Check size={14} /> : status === "active" ? <span /> : <LockKeyhole size={12} />}
                      </div>
                      <div>
                        <span className="micro-label">MODULE {module.id}</span>
                        <strong>{module.title}</strong>
                        <p>{status === "complete" ? `Passed · ${Math.round((module.last_score ?? 0) * 100)}% score` : status === "active" ? module.attempts > 0 ? `${module.attempts} attempt(s) · in progress` : "Your next step" : "Locked"}</p>
                      </div>
                      {status === "active" && (
                        <button className="icon-button timeline-action" onClick={() => document.getElementById("lesson")?.scrollIntoView({ behavior: "smooth" })}>
                          <ArrowRight size={15} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-inner">
        <div>
          <Brand />
          <p>Build fluency, one deliberate step at a time.</p>
        </div>
        <div className="footer-links">
          <div>
            <span>EXPLORE</span>
            <a href="#courses">Courses</a>
            <a href="#how-it-works">How it works</a>
            <a href="#progress">Progress</a>
          </div>
        </div>
      </div>
      <div className="page-width footer-bottom">
        <span>© 2026 Smart Tutor Studio</span>
        <span>Made for curious builders <Sparkle size={13} /></span>
        <a href="#home"><ArrowDown size={14} className="arrow-up" /> Back to top</a>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// Home (root)
// ---------------------------------------------------------------------------

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const spotlight = useCursorSpotlight();

  const [courses, setCourses] = useState<CourseInfo[]>([]);
  const [moduleProgressMap, setModuleProgressMap] = useState<Record<string, ModuleProgress[]>>({});
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [activeModule, setActiveModule] = useState<{ courseId: string; moduleId: number; title: string } | null>(null);

  // Always open at the top of the page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const fetchData = useCallback(async () => {
    setLoadingCourses(true);
    try {
      const coursesRes = await coursesApi.list();
      setCourses(coursesRes.data);
      const progressResults = await Promise.all(
        coursesRes.data.map((c) => coursesApi.progress(c.id).then((r) => ({ id: c.id, modules: r.data.modules })))
      );
      const map: Record<string, ModuleProgress[]> = {};
      progressResults.forEach(({ id, modules }) => { map[id] = modules; });
      setModuleProgressMap(map);
    } catch {
      toast.error("Could not load courses. Make sure the backend is running on port 8000.");
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <motion.main className="app-shell" style={{ backgroundImage: spotlight }}>
      <Nav onOpenMenu={() => setMenuOpen(true)} />
      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Hero courses={courses} />
      <Courses courses={courses} moduleProgressMap={moduleProgressMap} onStartModule={(courseId, moduleId, title) => setActiveModule({ courseId, moduleId, title })} loading={loadingCourses} />
      <HowItWorks />
      <LessonLab activeModule={activeModule} />
      <QuizSection activeModule={activeModule} onModuleComplete={fetchData} />
      <Progress courses={courses} moduleProgressMap={moduleProgressMap} loading={loadingCourses} />
      <Footer />
    </motion.main>
  );
}
