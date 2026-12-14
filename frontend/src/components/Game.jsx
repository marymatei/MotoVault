import { useEffect, useRef, useState } from "react";
import { createRace } from "./raceEngine.js";
import styles from "./Game.module.css";

// Small icons for the buttons in the corner of the game
const ICONS = {
  pause: <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor" />,
  replay: (
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  full: (
    <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
  exitFull: (
    <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  ),
};

function IconButton({ label, icon, onClick }) {
  return (
    <button type="button" className={styles.iconButton} aria-label={label} title={label} onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        {ICONS[icon]}
      </svg>
    </button>
  );
}

// Small drawings for the list under the game (the same things you meet on the road)
const THINGS = {
  oil: (
    <>
      <ellipse cx="12" cy="14" rx="10" ry="4" fill="#0b0807" />
      <ellipse cx="9" cy="13" rx="4" ry="1.2" fill="none" stroke="rgba(160,140,220,.6)" strokeWidth="1" />
    </>
  ),
  cone: (
    <>
      <rect x="5" y="18" width="14" height="2.5" fill="#2b2422" />
      <path d="M7.5 18 L11 4 h2 L16.5 18 z" fill="#E2762E" />
      <path d="M9 12.5 L10 9 h4 L15 12.5 z" fill="#F6ECDC" />
    </>
  ),
  hole: (
    <>
      <ellipse cx="12" cy="14" rx="10" ry="4.5" fill="#4a403c" />
      <ellipse cx="12" cy="14.5" rx="7.5" ry="3" fill="#0b0807" />
    </>
  ),
  fuel: (
    <>
      <rect x="7" y="6" width="10" height="14" rx="2" fill="#B23226" />
      <rect x="7" y="3.5" width="4.5" height="3" fill="#B23226" />
      <path d="M9.5 10 l5 6 M14.5 10 l-5 6" stroke="#F6ECDC" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  helmet: (
    <>
      <circle cx="12" cy="12" r="8" fill="#EDE3D1" />
      <rect x="6" y="10.5" width="12" height="5" rx="2" fill="#1c1513" />
      <rect x="11.2" y="4" width="1.6" height="6" fill="#9E2A20" />
    </>
  ),
  star: (
    <path
      d="M12 3 l2.6 5.6 6 .6 -4.5 4 1.3 6 -5.4 -3.1 -5.4 3.1 1.3 -6 -4.5 -4 6 -.6 z"
      fill="#F6ECDC"
      stroke="#9E2A20"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  ),
};

const AVOID = [
  { kind: "oil", name: "Oil" },
  { kind: "cone", name: "Cone" },
  { kind: "hole", name: "Pothole" },
];

const COLLECT = [
  { kind: "fuel", name: "Fuel", pts: 25 },
  { kind: "helmet", name: "Helmet", pts: 15 },
  { kind: "star", name: "Star", pts: 30 },
];

function Thing({ kind, name, pts }) {
  return (
    <span className={styles.thing}>
      <span className={styles.thingIcon}>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          {THINGS[kind]}
        </svg>
      </span>
      {name}
      {pts && <span className={styles.points}>+{pts}</span>}
    </span>
  );
}

function Keys({ children }) {
  return <kbd className={styles.key}>{children}</kbd>;
}

export default function Game() {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const raceRef = useRef(null);
  const [ui, setUi] = useState({
    hud: { speed: 50, dist: 0, score: 0, lives: 3 },
    gstate: "idle",
    best: 0,
    total: 0,
    newBest: false,
    cd: 3,
    fs: false,
  });

  // The race starts when the page opens and stops (saved, on pause) when the page is left
  useEffect(() => {
    const race = createRace(canvasRef.current, frameRef.current, (change) =>
      setUi((old) => ({ ...old, ...change }))
    );
    raceRef.current = race;
    return () => race.destroy();
  }, []);

  function toggleFullScreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else frameRef.current?.requestFullscreen?.();
  }

  const { hud, gstate, best, total, newBest, cd, fs } = ui;
  const inRace = gstate === "playing" || gstate === "paused" || gstate === "countdown";
  const race = () => raceRef.current;

  const stats = [
    { label: "Speed", value: hud.speed, unit: "km/h" },
    { label: "Distance", value: hud.dist, unit: "m" },
    { label: "Score", value: hud.score, red: true },
    { label: "Best", value: best },
  ];

  const lives = (
    <span className={styles.lives}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`${styles.life} ${i < hud.lives ? styles.lifeOn : ""}`} />
      ))}
    </span>
  );

  return (
    <section className={styles.page}>
      <div className={styles.head}>
        <div className={styles.intro}>
          <span className={styles.tagline}>
            <span className={styles.rule} aria-hidden="true" />
            ARCADE
          </span>
          <h2 className={styles.title}>Grand Prix</h2>
          <p className={styles.text}>
            Use <Keys>A</Keys> / <Keys>D</Keys> or <Keys>←</Keys> / <Keys>→</Keys> to switch lanes. Collect bonuses and avoid
            obstacles!
          </p>
        </div>

        <div className={styles.stats}>
          {stats.map((s) => (
            <div key={s.label} className={styles.stat}>
              <span className={styles.statName}>{s.label}</span>
              <span className={`${styles.statNum} ${s.red ? styles.red : ""}`}>
                {s.value}
                {s.unit && <span className={styles.unit}> {s.unit}</span>}
              </span>
            </div>
          ))}
          <div className={styles.stat}>
            <span className={styles.statName}>Lives</span>
            {lives}
          </div>
        </div>
      </div>

      <div className={styles.frame} ref={frameRef}>
        <canvas ref={canvasRef} className={styles.canvas} width="800" height="420" aria-label="Grand Prix game" />

        {/* Buttons in the corner: pause / continue, stop, replay, full screen */}
        <div className={styles.controls}>
          {inRace && (
            <>
              {gstate === "paused" ? (
                <IconButton label="Resume" icon="play" onClick={() => race().resume()} />
              ) : (
                <IconButton label="Pause" icon="pause" onClick={() => race().pause()} />
              )}
              <IconButton label="Stop" icon="stop" onClick={() => race().stop()} />
              <IconButton label="Replay" icon="replay" onClick={() => race().start()} />
            </>
          )}
          <IconButton label={fs ? "Exit full screen" : "Full screen"} icon={fs ? "exitFull" : "full"} onClick={toggleFullScreen} />
        </div>

        {/* In full screen the numbers move inside the game */}
        {fs && (
          <div className={styles.fsStats}>
            {stats.map((s) => (
              <div key={s.label} className={styles.fsStat}>
                <span className={styles.fsName}>{s.label}</span>
                <span className={`${styles.fsNum} ${s.red ? styles.fsRed : ""}`}>
                  {s.value}
                  {s.unit ? ` ${s.unit}` : ""}
                </span>
              </div>
            ))}
            <div className={styles.fsStat}>
              <span className={styles.fsName}>Lives</span>
              {lives}
            </div>
          </div>
        )}

        {gstate === "idle" && (
          <div className={styles.overlay}>
            <span className={styles.overlayTag}>ARCADE</span>
            <h3 className={styles.overlayTitle}>Ready to Race in 3D?</h3>
            <p className={styles.overlayText}>
              Controls: <Keys>A</Keys> / <Keys>D</Keys> or <Keys>←</Keys> / <Keys>→</Keys>
            </p>
            <button type="button" className={styles.bigButton} onClick={() => race().start()}>
              Start 3D Grand Prix
            </button>
          </div>
        )}

        {gstate === "paused" && (
          <div className={`${styles.overlay} ${styles.light}`}>
            <span className={styles.overlayTag}>PAUSED</span>
            <h3 className={`${styles.overlayTitle} ${styles.italic}`}>Take a breath</h3>
            <button type="button" className={styles.bigButton} onClick={() => race().resume()}>
              Continue
            </button>
          </div>
        )}

        {gstate === "countdown" && (
          <div className={styles.countdown} aria-live="polite">
            {cd}
          </div>
        )}

        {gstate === "over" && (
          <div className={`${styles.overlay} ${styles.dark}`}>
            {newBest && <span className={styles.newBest}>NEW BEST</span>}
            <h3 className={`${styles.overlayTitle} ${styles.italic} ${styles.crashed}`}>Crashed!</h3>
            <p className={styles.overlayText}>
              Distance: <strong>{hud.dist} m</strong> · Total Score: <strong>{total}</strong> · Best: <strong>{best}</strong>
            </p>
            <button type="button" className={styles.bigButton} onClick={() => race().start()}>
              Re-enter Race
            </button>
          </div>
        )}
      </div>

      {/* What is on the road. Outside the frame, so it is not shown in full screen */}
      <div className={styles.legend}>
        <div className={styles.legendGroup}>
          <span className={styles.legendLabel}>Avoid</span>
          {AVOID.map((t) => (
            <Thing key={t.kind} {...t} />
          ))}
          <span className={styles.legendNote}>−1 life</span>
        </div>
        <div className={styles.legendGroup}>
          <span className={styles.legendLabel}>Collect</span>
          {COLLECT.map((t) => (
            <Thing key={t.kind} {...t} />
          ))}
        </div>
      </div>
    </section>
  );
}