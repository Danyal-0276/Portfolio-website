"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experiments } from "@/data/selected-work";
import { projectPaletteStyle } from "../../_components/portfolio/projectPalette";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const wideLayout = "(min-width: 1060px)";
const covers = [
  { mark: "✳", tools: ["Socket.IO", "Minimax"] },
  { mark: "✦", tools: ["Gemini", "Document search"] },
  { mark: "⌘", tools: ["PySpark", "CIC-IDS2017"] },
  { mark: "↗", tools: ["Browser automation", "Data exports"] },
  { mark: "Aa", tools: ["Java", "Firebase"] },
];

export function Playground({ motion }: { motion: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const lastPointer = useRef("");
  const [wide, setWide] = useState(true);
  const [selection, setSelection] = useState<number | null>(0);
  const active = wide ? selection ?? 0 : selection;

  useEffect(() => {
    const media = window.matchMedia(wideLayout);
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      window.clearTimeout(hoverTimer.current);
    };
  }, []);

  useEffect(() => {
    if (wide) return;
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [active, wide]);

  useGSAP(() => {
    if (!motion || !root.current) return;
    const media = gsap.matchMedia();
    media.add({
      motionAllowed: "(prefers-reduced-motion: no-preference)",
      sideBySide: wideLayout,
    }, ({ conditions }) => {
      if (!conditions?.motionAllowed) return;

      gsap.utils.toArray<HTMLElement>(".experiment-folder", root.current).forEach((folder, index) => {
        const step = conditions.sideBySide ? index * 4 : 0;
        gsap.fromTo(folder, { "--folder-scroll-progress": 0 }, {
          "--folder-scroll-progress": 1,
          ease: "none",
          scrollTrigger: {
            trigger: folder,
            start: `top ${95 - step}%`,
            end: `top ${54 - step}%`,
            scrub: .3,
          },
        });
      });
    });
    return () => media.revert();
  }, { scope: root, dependencies: [motion], revertOnUpdate: true });

  function cancelHover() {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = undefined;
  }

  function preview(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (!wide || event.pointerType !== "mouse" || index === active) return;
    const point = `${event.clientX}:${event.clientY}`;
    if (point === lastPointer.current) return;
    lastPointer.current = point;
    if (hoverTimer.current !== undefined) return;

    const button = event.currentTarget;
    hoverTimer.current = window.setTimeout(() => {
      hoverTimer.current = undefined;
      if (!button.matches(":hover") || root.current?.querySelector(".folder-drawer :focus")) return;
      setSelection(index);
    }, 110);
  }

  return (
    <div
      className="folder-workspace"
      ref={root}
      style={{ "--folder-count": experiments.length } as CSSProperties}
    >
      {experiments.map((project, index) => {
        const { mark, tools } = covers[index];
        const open = active === index;
        const triggerId = `experiment-trigger-${index}`;
        const panelId = `experiment-panel-${index}`;

        return (
          <article
            className="experiment-folder"
            style={projectPaletteStyle(project.palette)}
            data-open={open}
            key={project.name}
            onKeyDown={(event) => {
              if (!open || event.key !== "Escape") return;
              event.preventDefault();
              if (!wide) setSelection(null);
              root.current?.querySelector<HTMLButtonElement>(`#${triggerId}`)?.focus();
            }}
          >
            <h3 className="folder-heading">
              <button
                type="button"
                className="folder-trigger"
                id={triggerId}
                aria-label={project.name}
                aria-expanded={open}
                aria-controls={panelId}
                onPointerMove={(event) => preview(event, index)}
                onPointerLeave={cancelHover}
                onClick={() => {
                  cancelHover();
                  setSelection(!wide && open ? null : index);
                }}
              >
                <span className="folder-symbol" aria-hidden="true">{mark}</span>
                <span className="folder-title">{project.name}</span>
                <span className="folder-category">{project.type}</span>
                <span className="folder-plus" aria-hidden="true">{open ? "−" : "+"}</span>
              </button>
            </h3>

            <div
              className="folder-drawer"
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!open}
              inert={!open}
              onTransitionEnd={(event) => {
                if (!wide && event.target === event.currentTarget && event.propertyName === "grid-template-rows") {
                  ScrollTrigger.refresh();
                }
              }}
            >
              <div className="folder-overflow">
                <div className="folder-body">
                  <div className="folder-copy">
                    <h4>{project.name}</h4>
                    <p>{project.description}</p>
                    <ul className="folder-tools" aria-label="Project tools">
                      {tools.map((tool) => <li key={tool}>{tool}</li>)}
                    </ul>
                    <a className="folder-repo" href={project.github} target="_blank" rel="noopener noreferrer">
                      View code <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                  <figure className="folder-preview">
                    <figcaption className="folder-browser">
                      <span aria-hidden="true"><i /><i /><i /></span>
                      {project.generated ? "Interface concept" : "Project screenshot"}
                    </figcaption>
                    <div className="folder-image">
                      <Image
                        src={project.image}
                        alt={`${project.name} ${project.generated ? "interface concept" : "screenshot"}`}
                        width={900}
                        height={600}
                        sizes="(max-width: 1059px) 90vw, (max-width: 1600px) 40vw, 640px"
                      />
                    </div>
                  </figure>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
