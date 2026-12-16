"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import journeyStyles from "./ProjectJourney.module.css";
import styles from "./ProjectGallery.module.css";
import { projectPaletteStyle } from "../../_components/portfolio/projectPalette";
import {
  selectedWork,
  type Work,
} from "@/data/selected-work";

const filters = [
  "All work",
  "Client work",
  "Full stack",
  "AI & ML",
  "Mobile",
] as const;
type PreviewMotion = {
  frame?: gsap.TweenVars;
  media?: gsap.TweenVars;
  reveal?: "up" | "down" | "left" | "center";
  layered?: boolean;
};

const previewMotion: Record<string, PreviewMotion> = {
  "channel-scout": { frame: { y: 14 }, media: { scale: .76 } },
  trak: { frame: { x: -86, y: 18 } },
  feastly: { frame: { y: 26 }, reveal: "up", layered: true },
  archive: { reveal: "center", media: { scale: 1.08 } },
  pos: { frame: { y: 36, rotation: -6, scale: .94 } },
  shopora: { frame: { x: 32, y: 12 }, reveal: "left" },
  orbit: { frame: { y: 25, scale: .81, transformOrigin: "center bottom" } },
  smishguard: { reveal: "down" },
  "thrift-gnz": { media: { xPercent: 12, scale: 1.19 } },
  "huzaifa-portfolio": { frame: { x: 68, y: -31, rotation: 2 } },
  "maham-portfolio": { frame: { y: 19 }, media: { opacity: .38, scale: 1.1, yPercent: 8 } },
};

function ProjectVideoPreview({
  work,
  motion,
}: {
  work: Work;
  motion: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;
    if (!element || !work.video) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!motion || reducedMotion) {
      element.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.55) void element.play().catch(() => undefined);
        else element.pause();
      },
      { threshold: 0.55 },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      element.pause();
    };
  }, [motion, work.video]);

  return (
    <video
      ref={video}
      muted
      loop
      playsInline
      preload="none"
      poster={work.image}
      tabIndex={-1}
    >
      <source src={work.video} type="video/mp4" />
    </video>
  );
}

function previewLabel(work: Work) {
  if (work.imageType === "Project artwork") return "Project artwork";
  if (work.video) return "Product video";
  return work.imageType === "Screenshot" ? "Product screenshot" : "Interface concept";
}

function imageCaption(work: Work) {
  if (work.imageType === "Project artwork") return "Original ChannelScout mascot artwork · Google Sheets is the operator interface";
  if (work.video) return work.videoCaption;
  if (work.imageType !== "Screenshot") return null;
  return work.screenshots && work.screenshots.length > 1
    ? "Actual project screenshots"
    : "Actual project screenshot";
}

function ProjectDialogMedia({ work }: { work: Work }) {
  if (work.video) {
    return (
      <div className="dialog-video">
        <video
          controls
          playsInline
          preload="metadata"
          poster={work.image}
          aria-label={`${work.name} product walkthrough`}
        >
          <source src={work.video} type="video/mp4" />
          Your browser does not support HTML video.
        </video>
      </div>
    );
  }
  if (work.screenshots) {
    return (
      <div className="dialog-gallery" aria-label={`${work.name} screenshots`}>
        {work.screenshots.map((screenshot) => (
          <div className="dialog-image" key={screenshot.src}>
            <Image
              src={screenshot.src}
              alt={screenshot.alt}
              width={1901}
              height={853}
              sizes="(max-width: 750px) 90vw, 900px"
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="dialog-image">
      <Image
        src={work.image}
        alt={`${work.name} ${work.imageType.toLowerCase()}`}
        width={1536}
        height={1024}
        sizes="(max-width: 750px) 90vw, 900px"
      />
    </div>
  );
}

export function ProjectGallery({ motion }: { motion: boolean }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All work");
  const [selected, setSelected] = useState<Work | null>(null);
  const [activeId, setActiveId] = useState(selectedWork[0].id);
  const gallery = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const navigator = useRef<HTMLDivElement>(null);
  const storyIndex = useRef<HTMLElement>(null);
  const journey = useRef<HTMLDivElement>(null);
  const journeyLine = useRef<SVGLineElement>(null);
  const visible = selectedWork.filter((work) => filter === "All work" || work.category === filter);
  const activeIndex = Math.max(0, visible.findIndex((work) => work.id === activeId));
  const active = visible[activeIndex];

  useEffect(() => {
    const track = journey.current;
    const controls = navigator.current;
    if (!track || !controls) return;

    const chapters = Array.from(track.querySelectorAll<HTMLElement>("[data-work-chapter]"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = Math.max(controls.getBoundingClientRect().bottom, window.innerHeight * .32) + 16;
      let current = chapters[0];
      for (const chapter of chapters) {
        if (chapter.getBoundingClientRect().top > marker) break;
        current = chapter;
      }
      if (current?.dataset.workChapter) setActiveId(current.dataset.workChapter);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(track);
    resize.observe(controls);
    controls.addEventListener("transitionend", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      controls.removeEventListener("transitionend", schedule);
      window.removeEventListener("scroll", schedule);
    };
  }, [filter]);

  useEffect(() => {
    const index = storyIndex.current;
    const link = index?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!index || !link) return;
    const target = link.offsetLeft + (link.offsetWidth - index.clientWidth) / 2;
    index.scrollTo({ left: target, behavior: motion ? "smooth" : "instant" });
  }, [activeIndex, filter, motion]);

  function goToChapter(position: number) {
    const chapter = visible[position];
    if (!chapter) return;
    setActiveId(chapter.id);
    document.getElementById(`chapter-${chapter.id}`)?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  useGSAP(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    if (!motion) return () => cancelAnimationFrame(frame);

    const media = gsap.matchMedia();
    media.add({
      motionAllowed: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 801px)",
    }, ({ conditions }) => {
      if (!conditions?.motionAllowed) return;
      const { desktop } = conditions;

      gsap.utils.toArray<HTMLElement>("[data-project-divider]", gallery.current).forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          ease: "none",
          scrollTrigger: { trigger: line, start: "top 92%", end: "top 48%", scrub: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-work-chapter]", gallery.current).forEach((chapter) => {
        const heading = chapter.querySelector("[data-work-heading]");
        const accent = chapter.querySelector("[data-work-title-accent]");
        const summary = chapter.querySelector("[data-work-summary]");
        const visual = chapter.querySelector("[data-work-visual]");
        const preview = chapter.querySelector("[data-work-preview]");
        const outcome = chapter.querySelector("[data-work-outcome]");
        const chrome = chapter.querySelector("[data-work-chrome]");
        const covers = chapter.querySelectorAll("[data-work-cover]");
        const mediaContent = chapter.querySelector("[data-work-media-content]");
        const effect = previewMotion[chapter.dataset.workChapter ?? ""] ?? {};

        gsap.timeline({
          scrollTrigger: { trigger: chapter, start: "top 94%", end: "top 27%", scrub: .16 },
        })
          .fromTo(heading, { yPercent: 105 }, { yPercent: 0, duration: .7, ease: "power2.out" })
          .from(accent, { scaleX: 0, duration: .45, ease: "power2.out" }, .24)
          .from(summary, { y: 14, duration: .52, ease: "power2.out" }, .38);

        const scene = gsap.timeline({
          scrollTrigger: { trigger: visual, start: "top 94%", end: "top 38%", scrub: .18 },
        });
        const frame = effect.frame ?? { y: 22 };
        scene.fromTo(preview, {
          ...frame,
          ...(desktop ? {} : { x: 0, y: Math.max(-22, Math.min(22, Number(frame.y ?? 0))), rotation: 0 }),
        }, {
          x: 0, y: 0, rotation: 0, scale: 1, duration: .8, ease: "power2.out",
        }, 0);
        if (effect.layered) {
          scene.fromTo(chrome, { y: -12, opacity: 0 }, {
            y: 0, opacity: 1, duration: .31, ease: "power2.out",
          }, .04);
        }
        if (effect.reveal) {
          const vertical = effect.reveal === "up" || effect.reveal === "down";
          gsap.set(covers, { visibility: "visible" });
          scene.fromTo(covers, { xPercent: 0, yPercent: 0 }, {
            xPercent: vertical ? 0 : (index: number) => effect.reveal === "center" && index === 1 ? 101 : -101,
            yPercent: vertical ? effect.reveal === "up" ? -101 : 101 : 0,
            duration: .67,
            ease: "power2.out",
          }, effect.layered ? .25 : .1);
        }
        if (effect.media) {
          scene.fromTo(mediaContent, effect.media, { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: .83, ease: "power2.out" }, .06);
        }
        scene.from(outcome, { y: 12, duration: .42, ease: "power2.out" }, effect.layered ? .62 : .45);
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      media.revert();
    };
  }, { scope: gallery, dependencies: [filter, motion], revertOnUpdate: true });

  useGSAP(() => {
    if (!motion || !journey.current || !journeyLine.current) return;
    const track = journey.current;
    const line = journeyLine.current;
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stations = Array.from(track.querySelectorAll<HTMLElement>("[data-journey-station]"));
      let positions: number[] = [];
      const measure = () => {
        const bounds = track.getBoundingClientRect();
        positions = stations.map((station) => {
          const dot = station.getBoundingClientRect();
          return (dot.top + dot.height / 2 - bounds.top) / Math.max(bounds.height, 1);
        });
      };
      measure();
      const markReached = (progress: number) => {
        stations.forEach((station, index) => {
          const reached = progress >= positions[index] ? "true" : "false";
          if (station.dataset.reached !== reached) station.dataset.reached = reached;
        });
      };

      const draw = gsap.fromTo(line, { attr: { "stroke-dashoffset": 1 } }, {
        attr: { "stroke-dashoffset": 0 },
        ease: "none",
        onUpdate() { markReached(this.progress()); },
        scrollTrigger: {
          trigger: track,
          start: "top 65%",
          end: "bottom 65%",
          scrub: true,
          onRefresh(self) {
            measure();
            markReached(self.progress);
          },
        },
      });

      let frame = 0;
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => draw.scrollTrigger?.refresh());
      });
      observer.observe(track.parentElement ?? track);
      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        stations.forEach((station) => delete station.dataset.reached);
      };
    });

    return () => media.revert();
  }, { scope: journey, dependencies: [filter, motion], revertOnUpdate: true });

  useEffect(() => {
    if (!selected || !dialog.current) return;
    dialog.current.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  function closeProject() {
    dialog.current?.close();
    setSelected(null);
  }

  const selectedNumber = selected
    ? String(selectedWork.indexOf(selected) + 1).padStart(2, "0")
    : "";

  return (
    <>
      <div className={`work-toolbar ${styles.toolbar}`}>
        <div className="work-filters" role="group" aria-label="Filter projects">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              className={filter === item ? "filter active" : "filter"}
              onClick={() => setFilter(item)}
            >
              {item}
              <sup>
                {item === "All work"
                  ? selectedWork.length
                  : selectedWork.filter((work) => work.category === item).length}
              </sup>
            </button>
          ))}
        </div>
        <span className="work-counter" aria-live="polite">{visible.length} projects</span>
      </div>
      <div className={styles.gallery} ref={gallery}>
        <div className={styles.navigator} ref={navigator} style={projectPaletteStyle(active.palette)}>
          <nav className={styles.index} ref={storyIndex} aria-label="Project chapters">
            {visible.map((work) => (
              <a
                key={work.id}
                href={`#chapter-${work.id}`}
                aria-current={active.id === work.id ? "location" : undefined}
              >
                {work.name}
              </a>
            ))}
          </nav>
          <div className={styles.controls}>
            <button
              type="button"
              onClick={() => goToChapter(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous project"
            >
              <span aria-hidden="true">←</span>
            </button>
            <input
              type="range"
              min={0}
              max={visible.length - 1}
              step={1}
              value={activeIndex}
              disabled={visible.length < 2}
              onChange={(event) => goToChapter(event.currentTarget.valueAsNumber)}
              aria-label="Jump to project"
              aria-valuetext={`${active.name}, ${activeIndex + 1} of ${visible.length}`}
              style={{
                "--chapter-count": Math.max(1, visible.length - 1),
                "--chapter-progress": activeIndex / Math.max(1, visible.length - 1),
              } as CSSProperties}
            />
            <span className={styles.position}>{activeIndex + 1} / {visible.length}</span>
            <button
              type="button"
              onClick={() => goToChapter(activeIndex + 1)}
              disabled={activeIndex === visible.length - 1}
              aria-label="Next project"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        <div className={journeyStyles.journey} ref={journey}>
          <svg className={journeyStyles.rail} aria-hidden="true" focusable="false">
            <line className={journeyStyles.guide} x1="50%" x2="50%" y1="0" y2="100%" />
            <line
              ref={journeyLine}
              className={journeyStyles.progress}
              x1="50%"
              x2="50%"
              y1="0"
              y2="100%"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="0"
            />
          </svg>
          {visible.map((work, index) => (
            <article
              className={styles.chapter}
              style={projectPaletteStyle(work.palette)}
              data-work-chapter={work.id}
              id={`chapter-${work.id}`}
              aria-labelledby={`title-${work.id}`}
              key={work.id}
            >
              {index > 0 && (
                <div
                  className={styles.colorDivider}
                  style={{
                    "--previous-background": visible[index - 1].palette.background,
                    "--previous-accent": visible[index - 1].palette.accent,
                  } as CSSProperties}
                  aria-hidden="true"
                >
                  <span data-project-divider />
                </div>
              )}
              <span aria-hidden="true" className={journeyStyles.station} data-journey-station />
              <div className={styles.chapterInner}>
                <div className={styles.copy}>
                  <p className={styles.metadata}>
                    <span>{work.category}</span>
                    <span>{work.year}</span>
                  </p>
                  <h3 id={`title-${work.id}`} className={styles.headingMask}><span data-work-heading>{work.name}</span></h3>
                  <span className={styles.titleAccent} data-work-title-accent aria-hidden="true" />
                  <p className={styles.description} data-work-summary>{work.description}</p>
                  <ul className={styles.stack} aria-label="Built with">
                    {work.stack.slice(0, 3).map((tech) => <li key={tech}>{tech}</li>)}
                  </ul>
                  <button
                    type="button"
                    className={styles.notes}
                    aria-haspopup="dialog"
                    onClick={() => setSelected(work)}
                  >
                    Read build notes
                  </button>
                </div>
                <div className={styles.visual} data-work-visual>
                  <button
                    type="button"
                    className={styles.preview}
                    onClick={() => setSelected(work)}
                    aria-haspopup="dialog"
                    aria-label={`Explore ${work.name} project details`}
                    data-work-preview
                  >
                    <span className={styles.browser} data-work-chrome aria-hidden="true">
                      <span><i /><i /><i /></span>
                      {previewLabel(work)}
                    </span>
                    <span className={`${styles.media} preview-image${work.video ? " video-preview" : ""}`} data-work-media-frame aria-hidden="true">
                      <span className={styles.mediaContent} data-work-media-content>
                        {work.video ? (
                          <ProjectVideoPreview work={work} motion={motion} />
                        ) : (
                          <Image src={work.image} alt="" fill sizes="(max-width: 800px) 100vw, 54vw" />
                        )}
                      </span>
                      {previewMotion[work.id]?.reveal && (
                        <span className={styles.covers} data-reveal-mode={previewMotion[work.id].reveal}>
                          <span data-work-cover />
                          {previewMotion[work.id].reveal === "center" && <span data-work-cover />}
                        </span>
                      )}
                    </span>
                  </button>
                  <p className={styles.outcome} data-work-outcome>{work.outcome}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="project-dialog"
        aria-labelledby="project-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          closeProject();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeProject();
        }}
      >
        {selected && (
          <article
            className={`dialog-content ${styles.details}`}
            style={projectPaletteStyle(selected.palette)}
          >
            <div className="dialog-top">
              <span className="mono">
                <i className="dialog-status" />
                Project dossier / {selectedNumber}
              </span>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close project details"
                onClick={closeProject}
              >
                ×
              </button>
            </div>
            <header className="dialog-hero">
              <div>
                <p className="eyebrow">{selected.category}</p>
                <h2 id="project-dialog-title">{selected.name}</h2>
                <p className="dialog-tagline">{selected.eyebrow}</p>
              </div>
              <div className="dialog-stamp" aria-hidden="true">
                <span>PROJECT</span>
                <strong>{selectedNumber}</strong>
                <span>{selected.year}</span>
              </div>
            </header>
            <section className="dialog-showcase" aria-label="Project preview">
              <ProjectDialogMedia work={selected} />
              {imageCaption(selected) && (
                <p className="image-caption mono">{imageCaption(selected)}</p>
              )}
            </section>
            <div className="dialog-grid">
              <aside className="dialog-facts">
                <span className="dialog-label mono">Outcome</span>
                <p className="dialog-outcome">{selected.outcome}</p>
                <span className="dialog-label dialog-stack-label mono">
                  Built with
                </span>
                <div className="work-stack">
                  {selected.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </aside>
              <section
                className="dialog-build"
                aria-labelledby="dialog-build-title"
              >
                <h3 className="dialog-label mono" id="dialog-build-title">
                  Build notes
                </h3>
                <ol className="project-details">
                  {selected.details.map((detail, index) => (
                    <li key={detail}>
                      <span className="dialog-note-number mono">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p>{detail}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
            <footer className="dialog-footer">
              <span className="mono">Continue exploring</span>
              <div className="dialog-links">
                {selected.github && (
                  <a
                    className="dialog-link secondary"
                    href={selected.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View source
                  </a>
                )}
                {selected.live && (
                  <a
                    className="dialog-link primary"
                    href={selected.live}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit project
                  </a>
                )}
              </div>
            </footer>
          </article>
        )}
      </dialog>
    </>
  );
}
