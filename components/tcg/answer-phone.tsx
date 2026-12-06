"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useWhenShown } from "./when-shown";
import { Handset } from "./handset";

/**
 * The device: a phone showing what a Bathurst business looks like when somebody
 * asks an assistant rather than a search engine.
 *
 * It is a PICTURE OF ANOTHER PRODUCT'S INTERFACE, drawn in markup instead of
 * screenshotted so it stays sharp at every size and can be read by anyone
 * zooming in. That is also why none of this build's rules apply to its insides:
 * the chip below looks like a chip because ChatGPT's chips look like that (D05
 * is about chips WE draw), the type is San Francisco rather than the build's
 * faces, and its radii are Apple's. The one rule that does apply is that none
 * of it is interactive — there are no links, no buttons and nothing focusable
 * anywhere in it, because a mock control that does nothing is worse than a flat
 * picture. The whole thing is `aria-hidden`; the section's own prose carries
 * the claim it illustrates.
 *
 * IT PLAYS. The question is typed into the composer, sent, thought about, and
 * the answer arrives a line at a time — which is the thing being claimed, and a
 * still picture of a finished answer does not show it. It runs ONCE, the first
 * time the device is on screen, and then holds the finished state: a loop in
 * the corner of a pinned stage is a flicker the reader cannot get away from.
 *
 * Reduced motion gets the finished answer with no sequence at all.
 *
 * The screen is sized in `cqi` off the handset's own width (app/solution.css),
 * so the interface keeps a real phone's proportions — 17pt body type on a 390pt
 * screen — at whatever size the stage gives it. It used to be fixed pixels,
 * which on a 460px-wide device drew 11px type: a mobile UI at half scale.
 */

/** The question, and the beat each piece of the answer lands on. */
const ASK = "help me find the best kosher bagels in toronto";
/** ms per character typed, and the holds between the beats after it. */
const TYPE = 42;
const SEND_HOLD = 420;
const THINK = 900;
const BEAT = 620;

/** 0 composing · 1 sent · 2 thinking · 3 lede · 4 heading · 5 the card. */
type Step = 0 | 1 | 2 | 3 | 4 | 5;
const DONE: Step = 5;

export function AnswerPhone() {
  const root = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(0);
  const [step, setStep] = useState<Step>(0);

  /* G13: the sequence is a chain of timers, and it has to be cancellable. They
     are kept on a ref and cleared on teardown — a stage this long is easily
     left before the last beat has fired. */
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const play = useCallback(() => {
    const at = (ms: number, fn: () => void) =>
      timers.current.push(setTimeout(fn, ms));

    /* Asked for no motion: the finished answer, with no sequence at all. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(ASK.length);
      setStep(DONE);
      return;
    }
    let t = 260;
    for (let i = 1; i <= ASK.length; i++) at((t += TYPE), () => setTyped(i));
    at((t += SEND_HOLD), () => setStep(1));
    at((t += 180), () => setStep(2));
    at((t += THINK), () => setStep(3));
    at((t += BEAT), () => setStep(4));
    at((t += BEAT), () => setStep(DONE));
  }, []);

  useWhenShown(root, play);

  /* Keep the caret end of the typed line in view: slide it left by however
     much it is longer than the field. Measured after every character, before
     paint, so no frame shows the line spilling. */
  const line = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = line.current;
    const field = el?.parentElement;
    if (!el || !field) return;
    const over = Math.max(0, el.offsetWidth - field.clientWidth);
    el.style.setProperty("--field-shift", `${over}`);
  }, [typed]);

  const sent = step >= 1;

  return (
    <Handset>
      <div className="phone-glass" ref={root}>
        {/* status bar */}
        <div className="phone-status">
          <span className="phone-time">11:30</span>
          <span className="phone-meters">
            <svg viewBox="0 0 18 12" className="phone-meter"><path fill="currentColor" d="M1 9h2v3H1zm4-2h2v5H5zm4-3h2v8H9zm4-3h2v11h-2z"/></svg>
            <svg viewBox="0 0 16 12" className="phone-meter"><path fill="currentColor" d="M8 10.5 6 8.3a3 3 0 0 1 4 0zM8 6a5.6 5.6 0 0 0-4 1.6L2.6 6.2a7.6 7.6 0 0 1 10.8 0L12 7.6A5.6 5.6 0 0 0 8 6m0-4a9.6 9.6 0 0 0-6.8 2.8L0 3.6a11.2 11.2 0 0 1 16 0l-1.2 1.2A9.6 9.6 0 0 0 8 2"/></svg>
            <svg viewBox="0 0 26 12" className="phone-meter"><rect x="0.5" y="1.5" width="21" height="9" rx="2.5" fill="none" stroke="currentColor"/><rect x="2" y="3" width="18" height="6" rx="1.2" fill="currentColor"/><path fill="currentColor" d="M23 4.5a2.5 2.5 0 0 1 0 3z"/></svg>
          </span>
        </div>

        {/* app bar */}
        <div className="phone-bar">
          {/* the page the link opens, loading: fills as the press releases */}
          <i className="phone-load" />
          <span className="phone-pill phone-pill--icon">
            <svg viewBox="0 0 20 20" className="phone-glyph"><path fill="currentColor" d="M3 6h14v1.6H3zm0 4.2h10v1.6H3z"/></svg>
          </span>
          <span className="phone-pill">ChatGPT</span>
          <span className="phone-avatar" />
        </div>

        {/* the thread. It sits on its foot, so each new piece pushes the one
            before it up the screen the way a real thread does. */}
        <div className="phone-thread">
          {sent && <p className="phone-ask phone-in">{ASK}</p>}

          {step === 2 && (
            <p className="phone-think"><i /><i /><i /></p>
          )}

          {step >= 3 && (
            <div className="phone-answer">
              <p className="phone-in">
                Looking for <b>New York-style kosher bagels in Toronto</b>? Bubby’s is a great place to start, with kettle-boiled bagels and COR kosher certification.
              </p>

              {step >= 4 && <p className="phone-h phone-in">Best kosher bagel spots in Toronto</p>}

              {step >= DONE && (
                <div className="phone-card phone-in">
                  <div className="phone-thumb">
                    <Image
                      src="/photos/bubbys-storefront.webp"
                      alt=""
                      fill
                      sizes="92px"
                      /* The one piece of the mock that is a real file. It is the
                         hero's own photograph, cropped to the shop itself. */
                      style={{ objectFit: "cover", objectPosition: "92% 58%" }}
                    />
                  </div>

                  <div className="phone-entry">
                    <p className="phone-name">1. Bubby’s New York Bagels</p>
                    <span className="phone-chip">Best overall</span>
                    <p className="phone-addr">3030 Bathurst Street, Toronto</p>
                    <ul className="phone-points">
                      <li>Classic New York-style bagels</li>
                      <li>Hand-rolled and kettle-boiled</li>
                      <li>Over 20 varieties</li>
                      <li>COR certified and nut free</li>
                    </ul>
                    <p className="phone-link">
                      bubbysbagels.com
                      <svg viewBox="0 0 12 12" className="phone-out"><path fill="none" stroke="currentColor" strokeWidth="1.3" d="M3.4 8.6 8.6 3.4M4.6 3.4h4v4"/></svg>
                      {/* The pointer that opens it: drawn, like the one in
                          the builder's recording, and placed BY the link so
                          its rest position is the link wherever the layout
                          puts it. Driven by the stage's --click-p. */}
                      <i className="phone-tap" />
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* the composer: where the question is typed, and what the screen rests
            on once it has been sent. Without it the phone was an answer with a
            hand's width of blank white under it. */}
        <div className="phone-composer">
          <span className="phone-field">
            {sent ? (
              <span className="phone-ph">Ask anything</span>
            ) : (
              <span className="phone-typed" ref={line}>
                {ASK.slice(0, typed)}
                <i className="phone-caret" />
              </span>
            )}
          </span>
          <span className={`phone-send${sent ? "" : " on"}`}>
            <svg viewBox="0 0 20 20" className="phone-arrow"><path fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" d="M10 15.5v-11M5.2 9.3 10 4.5l4.8 4.8"/></svg>
          </span>
        </div>
      </div>
    </Handset>
  );
}
