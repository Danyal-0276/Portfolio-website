"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experiments } from "@/data/selected-work";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const previewQuery = "(min-width: 1000px) and (any-hover: hover) and (any-pointer: fine)";
const covers = [
  { color: "#d8ceff", mark: "✳", label: "PLAY / CONNECT" },
  { color: "#c8e5ff", mark: "✧", label: "ASK / DISCOVER" },
  { color: "#ccebd9", mark: "⌘", label: "DETECT / PROTECT" },
  { color: "#ffcfb4", mark: "↗", label: "COLLECT / CONNECT" },
  { color: "#ffe477", mark: "Aa", label: "LEARN / REPEAT" },
];

function ExperimentFolder({
  index,
  open,
  desktopPreview,
  onToggle,
  onPreview,
  onDismiss,
  motion,
}: {
  index: number;
  open: boolean;
  desktopPreview: boolean;
  onToggle: () => void;
  onPreview: () => void;
  onDismiss: () => void;
  motion: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const project = experiments[index];
  const cover = covers[index];
  const panelId = `experiment-panel-${index}`;

  useGSAP(() => {
    if (!open || !motion || desktopPreview) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        defaults: { ease: "power3.out", clearProps: "transform,opacity,visibility,clipPath" },
      })
        .from(".folder-copy > *", { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.07 }, 0.12)
        .from(".folder-preview", { y: 35, rotation: -3, clipPath: "inset(0 0 100% 0)", duration: 0.75 }, 0.08);
    });
    return () => media.revert();
  }, { scope: root, dependencies: [open, motion, desktopPreview], revertOnUpdate: true });

  return (
    <article
      ref={root}
      className={`experiment-folder${open ? " is-open" : ""}`}
      style={{ "--folder-color": cover.color, "--folder-row": index + 1 } as CSSProperties}
      onKeyDown={(event) => {
        if (!open || event.key !== "Escape") return;
        event.preventDefault();
        if (!desktopPreview) onDismiss();
        trigger.current?.focus();
      }}
    >
      <h3 className="folder-heading">
        <button
          ref={trigger}
          type="button"
          className="folder-trigger"
          id={`experiment-trigger-${index}`}
          aria-pressed={desktopPreview ? open : undefined}
          aria-expanded={desktopPreview ? undefined : open}
          aria-controls={panelId}
          onPointerEnter={(event) => {
            if (desktopPreview && event.pointerType === "mouse") onPreview();
          }}
          onClick={onToggle}
        >
          <span className="folder-symbol" aria-hidden="true">{cover.mark}</span>
          <span className="folder-title">
            <span className="folder-category mono">{project.type}</span>
            <span>{project.name}</span>
          </span>
          <span className="folder-action" aria-hidden="true">
            <span className="mono">{open ? "Close file" : "Open file"}</span>
            <span className="folder-plus">+</span>
            <span className="folder-preview-arrow">→</span>
          </span>
        </button>
      </h3>
      <div
        className="folder-drawer"
        id={panelId}
        role="region"
        aria-labelledby={`experiment-trigger-${index}`}
        aria-hidden={!open}
        inert={!open}
        onTransitionEnd={(event) => {
          if (!desktopPreview && event.target === event.currentTarget) ScrollTrigger.refresh();
        }}
      >
        <div className="folder-overflow">
          <div className="folder-body">
            <div className="folder-copy">
              <span className="folder-stamp mono">EXPERIMENT / 0{index + 1}</span>
              <h4 className="folder-accordion-name">
                {cover.label.split(" / ")[0]}.<br />
                <span>{cover.label.split(" / ")[1]}.</span>
              </h4>
              <h4 className="folder-preview-name">{project.name}</h4>
              <p>{project.description}</p>
              <a className="folder-repo action-button" href={project.github} target="_blank" rel="noopener noreferrer">
                Explore repository
              </a>
              {!project.generated && (
                <p className="folder-caption mono">Actual project screenshot</p>
              )}
            </div>
            <div className="folder-preview">
              <div className="folder-browser mono">
                <span aria-hidden="true">● ● ●</span>
                <span>{project.name}</span>
                <span aria-hidden="true">↗</span>
              </div>
              <div className="folder-image">
                <Image
                  src={project.image}
                  alt={`${project.name} ${project.generated ? "generated UI mockup" : "screenshot"}`}
                  width={900}
                  height={600}
                  sizes="(max-width: 800px) 85vw, (max-width: 999px) 50vw, 55vw"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Playground({ motion }: { motion: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<number | null>(null);
  const [desktopPreview, setDesktopPreview] = useState(false);
  const active = desktopPreview ? selection ?? 0 : selection;
  const expandedFolder = desktopPreview ? null : active;

  useEffect(() => {
    const media = window.matchMedia(previewQuery);
    const update = () => {
      setDesktopPreview(media.matches);
      setSelection(null);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [expandedFolder, desktopPreview, motion]);

  useGSAP(() => {
    if (!motion || desktopPreview) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".experiment-folder", root.current).forEach((folder) => {
        gsap.from(folder, {
          y: 30,
          autoAlpha: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: folder, start: "top 94%", toggleActions: "play none none none" },
        });
      });
    });
    return () => media.revert();
  }, { scope: root, dependencies: [motion, desktopPreview], revertOnUpdate: true });

  return (
    <div ref={root} className="experiment-folders">
      <div className="playground-note mono">
        <span><span aria-hidden="true">✳</span> Small builds. Big curiosity.</span>
        <span>{desktopPreview ? "Choose a file to preview" : "Open a file to explore"}</span>
      </div>
      <div className="folder-workspace" style={{ "--folder-count": experiments.length } as CSSProperties}>
        {experiments.map((project, index) => (
          <ExperimentFolder
            key={project.name}
            index={index}
            open={active === index}
            desktopPreview={desktopPreview}
            onToggle={() => setSelection((current) => (
              !desktopPreview && current === index ? null : index
            ))}
            onPreview={() => {
              if (!root.current?.querySelector(".folder-drawer :focus")) setSelection(index);
            }}
            onDismiss={() => setSelection(null)}
            motion={motion}
          />
        ))}
      </div>
    </div>
  );
}
