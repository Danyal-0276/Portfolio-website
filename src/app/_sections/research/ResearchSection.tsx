"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./ResearchSection.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const features = [
  { label: "Claim text", detail: "Start with the short claim as written in the LIAR dataset." },
  { label: "Add sentiment", detail: "Add VADER sentiment features to represent the tone of the claim." },
  { label: "Add emotion", detail: "Combine the text and sentiment features with emotion signals from the NRC lexicon." },
];

const accuracy = 72.03;
const finalStage = features.length - 1;

export function ResearchSection({ motion }: { motion: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);

  useGSAP(() => {
    const section = root.current;
    const hero = section?.querySelector<HTMLElement>(`.${styles.hero}`);
    if (!motion || !section || !hero) return;
    const media = gsap.matchMedia();

    media.add({
      motionAllowed: "(prefers-reduced-motion: no-preference)",
      pinned: "(min-width: 901px) and (min-height: 760px)",
    }, ({ conditions }) => {
      if (!conditions?.motionAllowed) return;
      const { pinned } = conditions;
      gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 82%", once: true },
        defaults: { ease: "power2.out" },
      })
        .from("[data-research-line]", { yPercent: 105, duration: .65, stagger: .1 })
        .from("[data-research-underline]", { scaleX: 0, duration: .48 }, .4)
        .from("[data-research-card]", { y: 24, opacity: .65, duration: .62 }, .14);

      const stageSpan = pinned ? .275 : 1 / features.length;
      let scrollStage = -1;
      ScrollTrigger.create({
        trigger: root.current,
        start: pinned ? "top top" : "top 52%",
        end: pinned ? () => `+=${Math.max(1, section.offsetHeight - hero.offsetHeight)}` : "bottom 79%",
        onUpdate: (trigger) => {
          const next = Math.min(finalStage, Math.floor(trigger.progress / stageSpan));
          if (next === scrollStage) return;
          scrollStage = next;
          setStage(next);
        },
      });

      const number = root.current?.querySelector<HTMLElement>("[data-research-accuracy]");
      if (number) {
        gsap.fromTo(number, { textContent: 0 }, {
          textContent: accuracy,
          snap: { textContent: .01 },
          duration: .65,
          ease: "power2.out",
          scrollTrigger: { trigger: number, start: "top 84%", once: true },
          onUpdate() {
            number.textContent = Number(number.textContent).toFixed(2);
          },
        });
      }
    });

    return () => media.revert();
  }, { scope: root, dependencies: [motion], revertOnUpdate: true });

  return (
    <section ref={root} id="research" className={`research-section ${styles.section}`} data-motion={motion} aria-labelledby="research-title">
      <div className={`shell ${styles.hero}`}>
        <div>
          <h2 id="research-title" className={styles.heading} aria-label="Ask better questions. Test the answers.">
            <span className={styles.line}><span data-research-line>Ask better questions.</span></span>
            <span className={`${styles.line} ${styles.accent}`}><span data-research-line>Test the answers.</span></span>
          </h2>
          <span className={styles.underline} data-research-underline aria-hidden="true" />
          <p className={styles.lede}>
            I co-authored a preprint on how sentiment and emotion features affect fake news detection.
            We compared RoBERTa, ELECTRA, BERT, and DistilBERT on short claims from the LIAR dataset.
          </p>
          <p className={styles.status}><span aria-hidden="true" />Preprint submitted to Elsevier · Publication pending</p>
          <a className="action-button" href="/resumes/danyal-ai-ml.pdf" target="_blank" rel="noopener noreferrer">
            Read my AI / ML résumé
          </a>
        </div>

        <div className={styles.card} data-research-card data-feature-stage={stage}>
          <header className={styles.cardHeader}>
            <h3>Selected experiment</h3>
            <span>LIAR / ELECTRA</span>
          </header>
          <div className={styles.features} role="group" aria-label="Explore the feature pipeline">
            {features.map((feature, index) => (
              <button key={feature.label} type="button" aria-pressed={stage === index} onClick={() => setStage(index)}>
                <span aria-hidden="true">{index + 1}</span>
                {feature.label}
              </button>
            ))}
          </div>
          <div className={styles.steps} aria-hidden="true">
            {features.map((feature, index) => <span key={feature.label} data-state={index === stage ? "current" : index < stage ? "complete" : "upcoming"} />)}
          </div>
          <div className={styles.featureDetail} aria-live="polite" aria-atomic="true">
            <p className={styles.currentStep}>Step {stage + 1} of {features.length} · {features[stage].label}</p>
            <p>{features[stage].detail}</p>
          </div>

          <div className={styles.result}>
            <span className="sr-only">72.03% accuracy</span>
            <div className={styles.accuracy} aria-hidden="true"><span data-research-accuracy>72.03</span><small>%</small></div>
            <p>Accuracy with text + sentiment + emotion</p>
            <span className={styles.stamp} data-visible={stage === finalStage} aria-hidden="true">Run complete</span>
            <dl className={styles.metrics}>
              <div><dt>F1 score</dt><dd>0.7626</dd></div>
              <div><dt>MCC</dt><dd>0.4247</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
