/**
 * THE ASSESSMENT'S RESULT — client condition archetypes (client brief,
 * 2026-12-10). Replaces `rankPriorities`, which gave every reader the same
 * four recommendations in a different order.
 *
 * EVERY STRING HERE IS THE BRIEF'S, except where a line says otherwise:
 *   · the twelve archetypes — name, tag, the three condition bullets and the
 *     diagnosis — verbatim;
 *   · the scoring matrix and the assignment rules — verbatim, as data;
 *   · the priority lines — the brief's own worked example ("Build a digital
 *     storefront", "Showcase your offerings", "Simplify customer
 *     inquiries"), its conditional rules for Q2 ("establishing an online
 *     presence", "moving beyond social media", "a proper digital
 *     storefront", "improving the existing website", set as imperatives),
 *     and the deck's own lines for the two it does not cover (visibility:
 *     the deck's priority; operations: the deck's Q4 D answer).
 *
 * NOTHING NUMERIC IS SHOWN to the reader ("Don't show visitors their
 * numerical scores"). The scores go to the team with the lead.
 *
 * Every one of the 256 combinations lands on exactly one archetype: see
 * `diagnose`, which carries the brief's tie-break and two gaps the brief's
 * table leaves open, each closed as noted there.
 */

import type { Answers, Letter, Question } from "./assessment";

export type Condition = "visibility" | "storefront" | "conversion" | "operations";
/** Order used when nothing else separates two conditions. */
const CONDITIONS: Condition[] = ["visibility", "storefront", "conversion", "operations"];

type Points = [number, number, number, number]; // V, S, C, O

/** The brief's scoring matrix. Q4 already counts double in it. */
const MATRIX: Record<Question["id"], Record<Letter, Points>> = {
  discovered: { A: [1, 0, 0, 0], B: [1, 1, 0, 0], C: [0, 0, 0, 0], D: [2, 0, 0, 0] },
  storefront: { A: [0, 0, 0, 0], B: [1, 2, 0, 0], C: [1, 1, 0, 0], D: [2, 2, 0, 0] },
  online: { A: [0, 0, 0, 0], B: [0, 1, 1, 1], C: [0, 0, 2, 1], D: [0, 0, 2, 2] },
  growing: { A: [2, 0, 0, 0], B: [0, 2, 0, 0], C: [0, 0, 2, 0], D: [0, 0, 0, 2] },
};

export type ArchetypeId =
  | "hidden" | "social" | "local"
  | "missing" | "unpresented" | "underperforming"
  | "message" | "offline" | "unstructured"
  | "referral" | "overextended" | "ready";

export type Archetype = {
  id: ArchetypeId;
  name: string;
  tag: string;
  condition: string[];
  diagnosis: string;
};

export const ARCHETYPES: Record<ArchetypeId, Archetype> = {
  hidden: {
    id: "hidden",
    name: "The Hidden Business",
    tag: "Critical visibility gap",
    condition: [
      "Relies on referrals, walk-ins, or personal networks.",
      "Has little to no online presence.",
      "Customers have difficulty verifying or discovering the business.",
    ],
    diagnosis:
      "The business may be good, but people who don't already know it have difficulty finding it.",
  },
  social: {
    id: "social",
    name: "The Social-Dependent Business",
    tag: "Platform dependency",
    condition: [
      "Customers primarily find the business through social media.",
      "Its online identity is limited to social profiles.",
      "Customers must message to learn more.",
    ],
    diagnosis:
      "The business has an audience, but lacks a proper destination where customers can explore and take action.",
  },
  local: {
    id: "local",
    name: "The Locally Invisible Business",
    tag: "Local discovery gap",
    condition: [
      "Has some online presence, possibly a directory listing.",
      "Wants more customers from Google Search and Maps.",
      "Has not fully developed its local search presence.",
    ],
    diagnosis:
      "Potential customers are searching, but the business is not doing enough to capture that demand.",
  },
  missing: {
    id: "missing",
    name: "The Missing Storefront",
    tag: "Digital infrastructure gap",
    condition: [
      "No professional website.",
      "Customers depend on social media or directories.",
      "No central place to understand the business.",
    ],
    diagnosis:
      "The business has no dedicated digital storefront to establish credibility and present its offerings.",
  },
  unpresented: {
    id: "unpresented",
    name: "The Unpresented Business",
    tag: "Product presentation gap",
    condition: [
      "Customers can find the business.",
      "Products, services, or pricing are not properly presented.",
      "Customers need to ask questions before understanding what's available.",
    ],
    diagnosis: "The business is making customers work too hard to understand what it sells.",
  },
  underperforming: {
    id: "underperforming",
    name: "The Underperforming Storefront",
    tag: "Digital experience gap",
    condition: [
      "Already has a website.",
      "The website isn't generating enough inquiries or sales.",
      "The experience may not adequately guide visitors toward action.",
    ],
    diagnosis:
      "Having a website isn't the same as having a website that helps the business grow.",
  },
  message: {
    id: "message",
    name: "The Message-Dependent Business",
    tag: "Manual conversion",
    condition: [
      "Customers must send messages to inquire or order.",
      "Information is exchanged manually.",
      "The customer journey depends on someone being available to respond.",
    ],
    diagnosis:
      "The business is generating interest but relying on conversations to complete basic customer transactions.",
  },
  offline: {
    id: "offline",
    name: "The Offline-Dependent Business",
    tag: "Limited accessibility",
    condition: [
      "Customers must call or physically visit.",
      "Information isn't readily accessible online.",
      "Sales opportunities are restricted by business hours and availability.",
    ],
    diagnosis:
      "Customers cannot conveniently move forward without direct contact or a physical visit.",
  },
  unstructured: {
    id: "unstructured",
    name: "The Unstructured Business",
    tag: "Process gap",
    condition: [
      "No defined inquiry-handling process.",
      "Customer requests may be scattered across different channels.",
      "No consistent journey from inquiry to sale.",
    ],
    diagnosis:
      "The business lacks a reliable system for turning customer interest into completed transactions.",
  },
  referral: {
    id: "referral",
    name: "The Referral-Limited Business",
    tag: "Acquisition bottleneck",
    condition: [
      "Relies heavily on word of mouth.",
      "Has existing customers but limited predictable acquisition.",
      "Growth depends on existing relationships.",
    ],
    diagnosis:
      "The business has built trust, but lacks a repeatable way to attract new customers.",
  },
  overextended: {
    id: "overextended",
    name: "The Overextended Operator",
    tag: "Operational bottleneck",
    condition: [
      "Customer interactions are manually managed.",
      "The owner or staff handle repetitive inquiries and tasks.",
      "Time spent on administration limits capacity for growth.",
    ],
    diagnosis:
      "The business needs better systems to handle customer activity without increasing its manual workload.",
  },
  ready: {
    id: "ready",
    name: "The Growth-Ready Business",
    tag: "Optimization opportunity",
    condition: [
      "Already has an established website or online presence.",
      "Customers can explore and take action.",
      "Wants more inquiries, sales, or operational efficiency.",
    ],
    diagnosis:
      "The foundations are in place. The next step is improving performance and building systems that support growth.",
  },
};

export type Priority = { title: string; body?: string };

/** One priority per condition; the storefront one follows Q2, per the
 *  brief's "make the recommendations conditional". */
function priorityFor(c: Condition, a: Answers): Priority {
  switch (c) {
    case "visibility":
      return { title: "Improve your visibility on Google." };
    case "storefront": {
      const body = "Give customers one professional place to explore your business.";
      switch (a.storefront) {
        case "A": return { title: "Improve your existing website." };
        case "B": return { title: "Move beyond social media.", body };
        case "C": return { title: "Build a proper digital storefront.", body };
        default: return { title: "Establish an online presence.", body };
      }
    }
    case "conversion":
      return {
        title: "Simplify customer inquiries",
        body: "Make it easier to book, order, or contact your business.",
      };
    case "operations":
      return { title: "Simplify customer interactions and reduce manual work." };
  }
}

/** The condition an answer leans on most (its largest column; ties go to
 *  the earlier column). Null for an answer that scores nothing. */
function leanOf(p: Points): Condition | null {
  const max = Math.max(...p);
  return max ? CONDITIONS[p.indexOf(max)] : null;
}

/* ===========================================================================
   THE SCORED REPORT (client, 2026-12-11), after owner.com's website grader.

   REVERSES "Don't show visitors their numerical scores" — the client's own
   call on seeing Owner's report, where the 0-100 ring and the Good/Fair
   tiles ARE the thing that earns the reader's details. The scores still go
   to the team with the lead; they are now also drawn for the reader.

   NOTHING NEW IS INVENTED TO DRAW THEM. The matrix above is the brief's and
   is already the only thing that decides the archetype; these functions only
   read it a second way. A condition's points are a DEFICIT — the higher the
   score the more that condition needs work, which is why the primary
   condition is the highest one — so a HEALTH mark is its deficit taken off
   the worst that condition can score. `MAX` is derived from the matrix, so a
   change to the brief's points moves the denominators with it and no number
   here is ever typed out by hand.

   WHAT OWNER DOES AND THIS DOES NOT: a dollar figure. "It's costing you
   $1,065 in lost sales every month" is footnoted on their own page as a
   model-derived estimate; from four self-reported answers and no reading of
   the business at all, the same line here would be a fabricated claim about
   a real company. There is no money on this report.
   =========================================================================== */

/** The worst each condition can score across the four questions: the sum of
 *  that column's largest answer per question. Read off MATRIX, never typed. */
export const MAX: Record<Condition, number> = (() => {
  const m: Record<Condition, number> = {
    visibility: 0, storefront: 0, conversion: 0, operations: 0,
  };
  for (const q of Object.keys(MATRIX) as Question["id"][]) {
    const rows = Object.values(MATRIX[q]);
    CONDITIONS.forEach((c, i) => (m[c] += Math.max(...rows.map((p) => p[i]))));
  }
  return m;
})();

export type Band = "Good" | "Fair" | "Poor";

/** Owner's own three words, on the share of the mark that is healthy. ONE
 *  banding for both routes: the questionnaire's conditions and the listing
 *  grade (lib/assessment-grade.ts) read the same thresholds. */
export function bandOf(score: number, of: number): Band {
  const r = of ? score / of : 1;
  return r >= 0.8 ? "Good" : r >= 0.5 ? "Fair" : "Poor";
}

export type Mark = {
  condition: Condition;
  /** The reader's mark: the deficit taken off the worst possible. */
  score: number;
  of: number;
  band: Band;
};

/** What the four condition names are called on the report. The brief names
 *  the conditions; these are the reader-facing nouns for them. */
export const CONDITION_LABEL: Record<Condition, string> = {
  visibility: "Being found",
  storefront: "Your storefront",
  conversion: "Turning interest into action",
  operations: "Running day to day",
};

export type Health = {
  /** 0-100, the whole assessment. Higher is healthier. */
  overall: number;
  marks: Mark[];
  /** Conditions carrying any deficit at all — the report's "N gaps". */
  gaps: number;
};

export function healthOf(scores: Record<Condition, number>): Health {
  const marks = CONDITIONS.map((c) => {
    const of = MAX[c];
    const score = Math.max(0, of - scores[c]);
    return { condition: c, score, of, band: bandOf(score, of) };
  });
  const got = marks.reduce((n, m) => n + m.score, 0);
  const all = marks.reduce((n, m) => n + m.of, 0);
  return {
    overall: all ? Math.round((got / all) * 100) : 100,
    marks,
    gaps: CONDITIONS.filter((c) => scores[c] > 0).length,
  };
}

export type Diagnosis = {
  archetype: Archetype;
  priorities: Priority[];
  /** For the team, and now for the reader's report too. */
  scores: Record<Condition, number>;
  health: Health;
};

export function diagnose(a: Answers): Diagnosis {
  const scores: Record<Condition, number> = {
    visibility: 0, storefront: 0, conversion: 0, operations: 0,
  };
  const lean: Partial<Record<Question["id"], Condition | null>> = {};
  for (const q of Object.keys(MATRIX) as Question["id"][]) {
    const l = a[q];
    if (!l) continue;
    const p = MATRIX[q][l];
    CONDITIONS.forEach((c, i) => (scores[c] += p[i]));
    lean[q] = leanOf(p);
  }

  /* THE BRIEF'S TIE-BREAK: Q4 decides; then Q3, Q2, Q1. An answer's
     "condition" is the one it scores highest on (leanOf). Past all four,
     the matrix's own column order. */
  const top = Math.max(...CONDITIONS.map((c) => scores[c]));
  let tied = CONDITIONS.filter((c) => scores[c] === top);
  for (const q of ["growing", "online", "storefront", "discovered"] as const) {
    if (tied.length === 1) break;
    const c = lean[q];
    if (c && tied.includes(c)) tied = [c];
  }
  const primary = tied[0];

  const id = ((): ArchetypeId => {
    switch (primary) {
      case "visibility":
        if (a.storefront === "D") return "hidden";
        if (a.discovered === "B" && a.storefront === "B") return "social";
        if (a.discovered === "A") return "referral";
        return "local";
      case "storefront":
        if (a.storefront === "D") return "missing";
        if (a.storefront === "A") return "underperforming";
        return "unpresented";
      case "conversion":
        if (a.online === "B") return "message";
        if (a.online === "C") return "offline";
        if (a.online === "D") return "unstructured";
        /* GAP IN THE BRIEF'S TABLE: conversion can lead with Q3 = A (Q4 = C
           and nothing else scoring). Customers can already act on the site
           and the reader wants more sales — the brief's own description of
           the Growth-Ready Business. */
        return "ready";
      case "operations":
        if (a.online === "D") return "unstructured";
        if (a.online === "A") return "ready";
        return "overextended";
    }
  })();

  /* The primary condition, then the next two highest ("secondary
     opportunities"), one priority each. */
  const order = [
    primary,
    ...CONDITIONS.filter((c) => c !== primary).sort((x, y) => scores[y] - scores[x]),
  ];
  return {
    archetype: ARCHETYPES[id],
    priorities: order.slice(0, 3).map((c) => priorityFor(c, a)),
    scores,
    health: healthOf(scores),
  };
}

export const RESULT_COPY = {
  head: "Your business assessment",
  conditionHead: "Your business condition",
  prioritiesHead: "Your three priorities",
  nextHead: "Your next step",
  next: "Let's identify what your business needs.",
  nextBody: "Book a consultation with our team to discuss your next steps.",
  cta: "Book a Consultation",
} as const;
