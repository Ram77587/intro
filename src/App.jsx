import { useEffect, useRef, useState } from "react";
import { PROFILE, getConnectLinks } from "./profile";
import { downloadVCard } from "./vcard";

function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  ta.remove();
  return Promise.resolve();
}

function useTextSwap(initialText) {
  const ref = useRef(null);
  const timerRef = useRef(null);
  const resetRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(resetRef.current);
    };
  }, []);

  function trigger(nextText, revertMs = 2000) {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced
      ? 0
      : parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--text-swap-dur")) || 150;

    const applyText = (value) => {
      el.classList.add("is-exit");
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        el.textContent = value;
        el.classList.remove("is-exit");
        el.classList.add("is-enter-start");
        void el.offsetHeight;
        el.classList.remove("is-enter-start");
      }, dur);
    };

    applyText(nextText);
    clearTimeout(resetRef.current);
    resetRef.current = setTimeout(() => applyText(initialText), revertMs);
  }

  return { ref, trigger };
}

function TiltCard({ className = "", staggerIndex, children }) {
  const wrapRef = useRef(null);
  const cardRef = useRef(null);

  function reset() {
    const wrap = wrapRef.current;
    const card = cardRef.current;
    if (!wrap || !card) return;
    wrap.classList.remove("is-hover");
    card.classList.remove("is-tilting");
    card.style.setProperty("--tilt-rx", "0deg");
    card.style.setProperty("--tilt-ry", "0deg");
  }

  function handleMove(event) {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = wrapRef.current;
    const card = cardRef.current;
    if (!wrap || !card) return;
    const r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;

    const px = Math.min(1, Math.max(0, (event.clientX - r.left) / r.width));
    const py = Math.min(1, Math.max(0, (event.clientY - r.top) / r.height));
    const maxDeg = 8;

    wrap.classList.add("is-hover");
    card.classList.add("is-tilting");
    card.style.setProperty("--tilt-ry", `${((px - 0.5) * maxDeg).toFixed(2)}deg`);
    card.style.setProperty("--tilt-rx", `${((0.5 - py) * maxDeg).toFixed(2)}deg`);
    card.style.setProperty("--tilt-gx", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--tilt-gy", `${(py * 100).toFixed(1)}%`);
  }

  return (
    <li
      ref={wrapRef}
      className={`t-tilt t-stagger-line ${className}`.trim()}
      style={{ "--i": staggerIndex }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children(cardRef)}
    </li>
  );
}

function ChannelIcon({ id }) {
  if (id === "github") {
    return (
      <svg className="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M7.5 13.5 4 10l3.5-3.5M12.5 6.5 16 10l-3.5 3.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "linkedin") {
    return (
      <svg className="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="3" y="6" width="14" height="10.5" rx="2" stroke="currentColor" strokeWidth="1.75" />
        <path
          d="M7.5 6V4.5A1.5 1.5 0 0 1 9 3h2a1.5 1.5 0 0 1 1.5 1.5V6"
          stroke="currentColor"
          strokeWidth="1.75"
        />
      </svg>
    );
  }
  if (id === "email") {
    return (
      <svg className="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2.75" y="4.5" width="14.5" height="11" rx="2" stroke="currentColor" strokeWidth="1.75" />
        <path
          d="m3.5 5.5 6.5 5 6.5-5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === "whatsapp") {
    return (
      <svg className="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 16.5a6.5 6.5 0 1 0-5.6-3.2L3.5 16.5l3.3-.8A6.5 6.5 0 0 0 10 16.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg className="icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="13" height="13" rx="3.5" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="14" cy="6" r="0.9" fill="currentColor" />
    </svg>
  );
}

export default function App() {
  const [shown, setShown] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [portraitMissing, setPortraitMissing] = useState(false);
  const [status, setStatus] = useState("");

  const saveLabel = useTextSwap("Save Contact");
  const copyLabel = useTextSwap("Copy Email");
  const saveResetRef = useRef(null);
  const copyResetRef = useRef(null);

  const connectLinks = getConnectLinks(PROFILE);
  const hasOddConnect = connectLinks.length % 2 === 1;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(saveResetRef.current);
      clearTimeout(copyResetRef.current);
    };
  }, []);

  function handleSaveContact() {
    downloadVCard(PROFILE);
    setSaved(true);
    saveLabel.trigger("Saved");
    setStatus("vCard downloaded (ramcharan-ka.vcf).");
    clearTimeout(saveResetRef.current);
    saveResetRef.current = setTimeout(() => setSaved(false), 2000);
  }

  async function handleCopyEmail() {
    try {
      await copyText(PROFILE.email);
      setCopied(true);
      copyLabel.trigger("Copied");
      setStatus(`Copied ${PROFILE.email}`);
      clearTimeout(copyResetRef.current);
      copyResetRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus(`Clipboard unavailable — email: ${PROFILE.email}`);
    }
  }

  return (
    <div className="canvas">
      <main className={`shell t-stagger ${shown ? "is-shown" : ""}`}>
        <header className="hero">
          <div className="hero-top t-stagger-line" style={{ "--i": 0 }}>
            <div className="avatar-frame">
              {portraitMissing ? (
                <div className="avatar-monogram" role="img" aria-label={PROFILE.name}>
                  <span>{PROFILE.initials}</span>
                </div>
              ) : (
                <img
                  src={PROFILE.portrait}
                  alt={PROFILE.name}
                  width="128"
                  height="128"
                  className="avatar-img"
                  onError={() => setPortraitMissing(true)}
                />
              )}
            </div>

            <div className="hero-meta">
              <span className="status-chip">
                <span className="status-dot" aria-hidden="true" />
                <span className="t-shimmer" data-text={PROFILE.status}>
                  {PROFILE.status}
                </span>
              </span>

              <h1 className="hero-name">{PROFILE.name}</h1>

              <p className="hero-role">{PROFILE.role}</p>

              <div className="hero-location">
                <svg className="icon-sm" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M10 17s5-4.4 5-8.5a5 5 0 1 0-10 0C5 12.6 10 17 10 17Z"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                  <circle cx="10" cy="8.5" r="1.5" fill="currentColor" />
                </svg>
                <span>{PROFILE.location}</span>
              </div>
            </div>
          </div>

          <div className="action-wrap t-stagger-line" style={{ "--i": 1 }}>
            <div className="actions">
              <button
                type="button"
                className="btn btn-primary"
                data-saved={saved}
                onClick={handleSaveContact}
              >
                <span className="t-icon-swap" data-state={saved ? "b" : "a"} aria-hidden="true">
                  <span className="t-icon" data-icon="a">
                    <svg className="icon" viewBox="0 0 20 20" fill="none">
                      <path
                        d="M10 3.5v9m0 0-3.5-3.5M10 12.5l3.5-3.5M4 15.5h12"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="t-icon" data-icon="b">
                    <svg className="icon" viewBox="0 0 20 20" fill="none">
                      <path
                        className="check-draw-path"
                        d="m4.5 10.5 3.5 3.5 7.5-7.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </span>
                <span ref={saveLabel.ref} className="t-text-swap">
                  Save Contact
                </span>
                <span className="btn-burst" aria-hidden="true" />
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                data-copied={copied}
                onClick={handleCopyEmail}
              >
                <span className="t-icon-swap" data-state={copied ? "b" : "a"} aria-hidden="true">
                  <span className="t-icon" data-icon="a">
                    <svg className="icon" viewBox="0 0 20 20" fill="none">
                      <rect
                        x="7"
                        y="7"
                        width="9"
                        height="9"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      />
                      <path
                        d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      />
                    </svg>
                  </span>
                  <span className="t-icon" data-icon="b">
                    <svg className="icon" viewBox="0 0 20 20" fill="none">
                      <path
                        className="check-draw-path"
                        d="m4.5 10.5 3.5 3.5 7.5-7.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </span>
                <span ref={copyLabel.ref} className="t-text-swap">
                  Copy Email
                </span>
                <span className="btn-burst" aria-hidden="true" />
              </button>
            </div>

            <p className="status-line" role="status" aria-live="polite">
              {status}
            </p>
          </div>
        </header>

        <section className="section" aria-labelledby="connect-heading">
          <h2 id="connect-heading" className="section-heading t-stagger-line" style={{ "--i": 2 }}>
            Connect
          </h2>
          <ul className="connect-grid">
            {connectLinks.map((link, index) => {
              const isExternal = link.id !== "email";
              const isWide = hasOddConnect && index === connectLinks.length - 1;
              return (
                <li
                  key={link.id}
                  className={`t-stagger-line ${isWide ? "connect-item-wide" : ""}`.trim()}
                  style={{ "--i": Math.min(2 + index, 6) }}
                >
                  <a
                    className="connect-card t-learn"
                    href={link.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                  >
                    <span className="connect-left">
                      <span className="connect-icon">
                        <ChannelIcon id={link.id} />
                      </span>
                      <span className="connect-text">
                        <span className="connect-label">{link.label}</span>
                        <span className="connect-value">{link.value}</span>
                      </span>
                    </span>
                    <span className="t-learn-chevron" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path
                          className="t-learn-arm t-learn-arm-top"
                          d="M6 4L10 8"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                        />
                        <path
                          className="t-learn-arm t-learn-arm-bot"
                          d="M10 8L6 12"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="section" aria-labelledby="builds-heading">
          <h2 id="builds-heading" className="section-heading t-stagger-line" style={{ "--i": 5 }}>
            Selected Builds
          </h2>
          <ul className="builds-grid">
            {PROFILE.builds.map((build, index) => (
              <TiltCard
                key={build.name}
                className={index === PROFILE.builds.length - 1 ? "build-card-wide" : ""}
                staggerIndex={6 + index}
              >
                {(cardRef) => (
                  <a
                    ref={cardRef}
                    className="build-card t-tilt-card t-learn"
                    href={build.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="build-body">
                      <div className="build-header">
                        <h3 className="build-title">{build.name}</h3>
                        <span className="t-learn-chevron" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path
                              className="t-learn-arm t-learn-arm-top"
                              d="M6 4L10 8"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                            />
                            <path
                              className="t-learn-arm t-learn-arm-bot"
                              d="M10 8L6 12"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                      </div>
                      <p className="build-summary">{build.summary}</p>
                    </div>
                    <div className="build-tags">
                      {build.tags.map((tag) => (
                        <span key={tag} className="build-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="t-tilt-glare" aria-hidden="true" />
                  </a>
                )}
              </TiltCard>
            ))}
          </ul>
        </section>

        <footer className="footer t-stagger-line" style={{ "--i": 8 }}>
          <p>{PROFILE.name} · NIE Mysuru</p>
          <p>NFC Digital Identity Card</p>
        </footer>
      </main>
    </div>
  );
}
