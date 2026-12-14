import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./AboutPage.module.css";

const INTRO =
  "MotoVault is a specialized inventory management system for motorcycle dealerships and gear shops. It tracks vehicle and equipment availability, keeps the stock of every product, and groups products by tag.";

// What goes on the moving band: a title, then a smaller list after ":"
const BAND = [
  { label: "Stack: ", list: "React, Vite, React Router, Node.js, Express, MariaDB, Docker." },
  { label: "Tags: ", list: "Motorcycle, Gear, Protection, Accessories, Consumables." },
  {
    label: "Products: ",
    list: "Yamaha MT-07, Shoei X-Spirit Helmet, Alpinestars GP Pro Gloves, Oxford Disc Lock, Michelin Road 6 Rear Tire.",
  },
  { label: "Web Technologies" },
  { label: "UNSTPB" },
  { label: "FIIR" },
  { label: "2026" },
];

const METRICS = [
  { num: "5", title: "Product tags", text: "Motorcycle, Gear, Protection, Accessories, Consumables" },
  { num: "1", title: "Photo per product", text: "Drag and drop, full size on click" },
  { num: "2", title: "Availability states", text: "Available or unavailable, automatic at 0 pieces" },
];

const FEATURES = [
  {
    title: "Availability at a glance",
    text: "Instantly see what is available and what is sold, directly in the list with a clear tag on each item.",
    icon: "M20 6 9 17l-5-5",
  },
  {
    title: "Search by name",
    text: "Type in the search box and the list shows only the products whose name matches.",
    icon: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.5-4.5",
  },
  {
    title: "Automatic counters",
    text: "Total items, available products, and unavailable stock calculate automatically from your inventory.",
    icon: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  },
  {
    title: "Stock per product",
    text: "Change the quantity with − and +; at 0 pieces the product becomes unavailable by itself.",
    icon: "M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  },
];

const STEPS = [
  { num: "01", title: "Add the product", text: "Enter the name, the tag and the quantity, and add a photo if you want." },
  { num: "02", title: "Track availability", text: "Mark products as sold or available as your inventory status changes." },
  { num: "03", title: "Search & manage", text: "Quickly find any item and check your entire stock status at a single glance." },
];

// An element that slides up and fades in the first time it reaches the screen
function Reveal({ as: Tag = "div", className = "", delay = 0, children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`${styles.reveal} ${shown ? styles.shown : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

// The intro text: every letter fades in, one after another, when the page loads
function LetterFade({ text }) {
  let index = 0;
  return (
    <p className={styles.intro} aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true">
          <span className={styles.word}>
            {word.split("").map((letter) => {
              const delay = index++ * 12;
              return (
                <span key={delay} className={styles.letter} style={{ animationDelay: `${delay}ms` }}>
                  {letter}
                </span>
              );
            })}
          </span>{" "}
        </span>
      ))}
    </p>
  );
}

export default function AboutPage() {
  const stepsRef = useRef(null);
  const [progress, setProgress] = useState(0);

  // How it works: the red line fills while the steps are scrolled through
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = stepsRef.current?.getBoundingClientRect();
      if (!box) return;
      const value = (window.innerHeight * 0.8 - box.top) / (box.height * 0.8);
      setProgress(Math.max(0, Math.min(1, value)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className={styles.page}>
      <section className={styles.top}>
        <Reveal as="h2" className={styles.title}>
          About <span className={styles.red}>MotoVault</span>
        </Reveal>
        <div className={styles.topGrid}>
          <LetterFade text={INTRO} />
          <Reveal className={styles.side} delay={200}>
            <span className={styles.rule} aria-hidden="true" />
            <p>It is built step by step, during the semester, as the Web Technologies project.</p>
          </Reveal>
        </div>
      </section>

      {/* The band that moves by itself; two copies, so it never ends */}
      <div className={styles.band}>
        <div className={styles.track} aria-hidden="true">
          {[...BAND, ...BAND].map((item, i) => (
            <span key={i} className={styles.bandItem}>
              <span className={styles.bandLabel}>
                {item.label}
                {item.list && <span className={styles.bandList}>{item.list}</span>}
              </span>
              <span className={styles.bandDot} />
            </span>
          ))}
        </div>
        <p className={styles.srOnly}>
          {BAND.map((item) => item.label + (item.list ?? "")).join(" ")}
        </p>
      </div>

      <section className={styles.metrics}>
        {METRICS.map((metric, i) => (
          <Reveal key={metric.title} className={styles.metric} delay={i * 120}>
            <span className={styles.metricNumber}>{metric.num}</span>
            <h4>{metric.title}</h4>
            <p>{metric.text}</p>
          </Reveal>
        ))}
      </section>

      <section className={styles.featuresBlock}>
        <div className={styles.featuresIntro}>
          <span className={styles.rule} aria-hidden="true" />
          <h2>Everything you need to keep your inventory under control</h2>
          <p>A simple inventory system built for motorcycle dealers and riding gear shops.</p>
        </div>
        <div className={styles.features}>
          {FEATURES.map((feature) => (
            <Reveal key={feature.title} className={styles.feature}>
              <span className={styles.icon}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={feature.icon} />
                </svg>
              </span>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className={styles.how} ref={stepsRef}>
        <Reveal as="h2" className={styles.howTitle}>
          How it works
        </Reveal>
        <div className={styles.progress}>
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <div className={styles.steps}>
          {STEPS.map((step, i) => (
            <div key={step.num} className={`${styles.step} ${progress >= i / 3 + 0.05 ? styles.stepOn : ""}`}>
              <span className={styles.stepNum}>{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Reveal className={styles.cta}>
        <h2>Ready to get your inventory organized?</h2>
        <p>Open the inventory and see how your stock looks, item by item.</p>
        <Link to="/" className="btn-primary">Open Inventory</Link>
      </Reveal>
    </div>
  );
}