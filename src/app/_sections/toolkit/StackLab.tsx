"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type TouchEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { capabilities } from "@/data/selected-work";
import styles from "./StackLab.module.css";
import { ToolkitDemo, toolkitSteps } from "./ToolkitDemo";

gsap.registerPlugin(useGSAP);

const tabDetails: Record<string, { title: string; description: string }> = {
  ai: {
    title: "From raw text to a credibility score.",
    description: "I prepare articles, train classifiers, and make the results available through APIs an app can call.",
  },
  mobile: {
    title: "From a tap to every screen.",
    description: "I build offline-friendly apps and use real-time events to keep connected devices in step.",
  },
};

export function StackLab({ motion }: { motion: boolean }) {
  const [active, setActive] = useState(0);
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const tabButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const previous = useRef({ active, stage });
  const current = capabilities[active];
  const steps = toolkitSteps[current.id];
  const step = steps[stage];
  const copy = tabDetails[current.id] ?? current;
  const cycling = playing && motion && inView && !hovered;

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!cycling || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!root.current?.contains(document.activeElement)) {
        setStage((value) => (value + 1) % steps.length);
      }
    }, 6000);
    return () => window.clearInterval(timer);
  }, [active, stage, steps.length, cycling]);

  function onStepKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = {
      ArrowLeft: Math.max(0, index - 1),
      ArrowRight: Math.min(steps.length - 1, index + 1),
      Home: 0,
      End: steps.length - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setStage(next);
    event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
  }

  function startSwipe(event: TouchEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("[data-toolkit-demo]")) return;
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - start.x;
    const y = touch.clientY - start.y;
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y)) return;
    setStage((value) => Math.min(steps.length - 1, Math.max(0, value + (x < 0 ? 1 : -1))));
  }

  useGSAP(() => {
    const last = previous.current;
    previous.current = { active, stage };
    if (!motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (last.active !== active) {
      const direction = active > last.active ? 1 : -1;
      gsap.timeline()
        .from("[data-lab-panel]:not([hidden])", {
          clipPath: direction > 0 ? "inset(0 0 0 18%)" : "inset(0 18% 0 0)",
          x: direction * 14,
          opacity: 0.42,
          duration: 0.46,
          ease: "power3.out",
          clearProps: "clipPath,transform,opacity",
        })
        .from("[data-lab-workflow]", {
          y: 8,
          opacity: 0.55,
          duration: 0.34,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }, 0.09);
    } else if (last.stage !== stage) {
      gsap.from("[data-lab-inspector]", {
        x: stage > last.stage ? 9 : -9,
        opacity: 0.48,
        duration: 0.27,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }
  }, { scope: root, dependencies: [active, stage, motion], revertOnUpdate: true });

  function selectTab(index: number) {
    if (index !== active) setHovered(false);
    setActive(index);
    setStage(0);
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = capabilities.length;
    const keys: Record<string, number> = {
      ArrowLeft: (index - 1 + count) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(next);
    tabButtons.current[next]?.focus();
  }

  return (
    <div
      className={styles.window}
      ref={root}
      data-motion={motion ? "on" : "off"}
    >
      <div className={styles.topbar}>
        <span className={styles.chrome} aria-hidden="true"><i /><i /><i /></span>
        <div className={styles.tabs} role="tablist" aria-label="Engineering disciplines">
          {capabilities.map((capability, index) => (
            <button
              type="button"
              key={capability.id}
              ref={(button) => { tabButtons.current[index] = button; }}
              role="tab"
              id={`toolkit-tab-${capability.id}`}
              aria-controls={`toolkit-panel-${capability.id}`}
              aria-selected={active === index}
              tabIndex={active === index ? 0 : -1}
              onClick={() => selectTab(index)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              {capability.label}
            </button>
          ))}
        </div>
      </div>

      {capabilities.map((capability, index) => (
        <div
          key={capability.id}
          data-lab-panel
          role="tabpanel"
          id={`toolkit-panel-${capability.id}`}
          aria-labelledby={`toolkit-tab-${capability.id}`}
          hidden={active !== index}
          tabIndex={0}
        >
          {active === index && (
            <div className={styles.body}>
              <div className={styles.intro}>
                <h3>{copy.title}</h3>
                <p>{copy.description}</p>
                <a href={current.href} className={styles.project}>{current.project} <span aria-hidden="true">↗</span></a>
              </div>

              <div
                className={styles.workflow}
                data-lab-workflow
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
                onPointerLeave={() => setHovered(false)}
              >
                <div className={styles.trackHeader}>
                  <span>Workflow</span>
                  <div className={styles.stepControls}>
                    <span>Step {stage + 1} / {steps.length}</span>
                    {motion && (
                      <button type="button" onClick={() => setPlaying((value) => !value)}>
                        {playing ? "Pause auto-advance" : "Resume auto-advance"}
                      </button>
                    )}
                  </div>
                </div>
                <div
                  className={styles.track}
                  role="group"
                  aria-label={`${current.label} workflow steps`}
                  style={{
                    "--steps": steps.length,
                    "--stage": stage,
                    "--progress": stage / Math.max(steps.length - 1, 1),
                  } as CSSProperties}
                >
                  <span className={styles.trackLine} aria-hidden="true" />
                  <span className={styles.packet} aria-hidden="true" />
                  {steps.map((item, position) => (
                    <button
                      key={item.name}
                      type="button"
                      aria-pressed={stage === position}
                      data-complete={position < stage}
                      onClick={() => setStage(position)}
                      onKeyDown={(event) => onStepKeyDown(event, position)}
                    >
                      <span className={styles.stepDot} aria-hidden="true" />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>

                <div className={styles.inspector} data-lab-inspector onTouchStart={startSwipe} onTouchEnd={finishSwipe} onTouchCancel={() => { touchStart.current = null; }}>
                  <div aria-live={cycling ? "off" : "polite"} aria-atomic="true">
                    <h4>{step.name}</h4>
                    <p>{step.detail}</p>
                    <ul aria-label="Tools">
                      {step.tools.map((tool) => <li key={tool}>{tool}</li>)}
                    </ul>
                  </div>
                  <ToolkitDemo key={`${current.id}-${stage}`} demo={step.demo} />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
