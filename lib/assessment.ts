/**
 * 320 BATHURST — BUSINESS GROWTH ASSESSMENT (client deck, 2026-12-09; the
 * questions and answers re-set from the client's second deck the same day).
 *
 * EVERY STRING IN THIS FILE IS THE DECK'S, VERBATIM. Nothing is written here.
 * The one mechanical change: each statistic is split into its FIGURE and the
 * rest of its sentence ("92%" + "of consumers read…"), so the figure can sit
 * in the build's stat tile. Join the two with a space and you have the deck's
 * sentence back.
 *
 * THE STATISTICS ARE RESEARCH REFERENCES PENDING SOURCE VERIFICATION (the
 * deck's own instruction). They are never live measurements and never a
 * reading of the reader's business. Each carries its source as the deck gave
 * it; none has been checked against its primary document yet.
 *
 * IDs drive behaviour, never labels (G06): an answer is recorded by its
 * question id and its letter.
 */

export type Letter = "A" | "B" | "C" | "D";

export type Stat = { figure: string; rest: string; source: string };

export type Answer = {
  letter: Letter;
  label: string;
  stat: Stat;
  insight: string;
};

export type Question = {
  id: "discovered" | "storefront" | "online" | "growing";
  /** The deck's section name, e.g. "Getting Discovered". */
  topic: string;
  question: string;
  answers: [Answer, Answer, Answer, Answer];
};

/* The six statistics the deck uses, each said once here and reused, exactly
   as the deck reuses them. */
const REVIEWS_92: Stat = {
  figure: "92%",
  rest: "of consumers read online reviews before choosing a local business.",
  source: "BrightLocal, Local Consumer Review Survey 2024.",
};
const SEARCH_76: Stat = {
  figure: "76%",
  rest: "of Canadians frequently use search engines to find company or brand information.",
  source: "Page-Harris Poll, 2026.",
};
const CREDIBLE_53_HAVING: Stat = {
  figure: "53%",
  rest: "of Canadians say having a website makes a business look more credible.",
  source: "CIRA, Canada's Internet Factbook 2024.",
};
/* Q2 A words it without "having"; kept as the deck wrote it. */
const CREDIBLE_53: Stat = {
  figure: "53%",
  rest: "of Canadians say a website makes a business look more credible.",
  source: "CIRA, Canada's Internet Factbook 2024.",
};
const RESEARCH_83_PHYSICAL: Stat = {
  figure: "83%",
  rest: "of Canadian retail shoppers research products online before visiting a physical store.",
  source: "Canadian Chamber of Commerce, Business Data Lab, 2024.",
};
const RESEARCH_83: Stat = {
  figure: "83%",
  rest: "of Canadian retail shoppers research products online before visiting stores.",
  source: "Canadian Chamber of Commerce, Business Data Lab, 2024.",
};
const REVIEWS_86: Stat = {
  figure: "86%",
  rest: "of Canadian shoppers consider reviews essential to purchase decisions.",
  source: "Caddle and WorldSync, 2025.",
};

export const INTRO = {
  /* The band's heading (client, 2026-12-09). It replaced the deck's first
     intro headline, "Your storefront shouldn't close when you do." */
  headline: "Find out what's holding your business back.",
  /* Second sentence removed (client, 2026-12-09). */
  description:
    "Your next customer could be searching for a business like yours right now.",
  cta: "Assess My Business",
  meta: "Free assessment · 2 minutes · Personalized recommendations",
} as const;

/** The deck's core message, "throughout the experience". */
export const CORE =
  "Your physical storefront brings people through the door. Your digital storefront gets you considered before they arrive.";

export const QUESTIONS: Question[] = [
  {
    id: "discovered",
    topic: "Getting discovered",
    question: "How do new customers usually find your business?",
    answers: [
      {
        letter: "A",
        label: "Word of mouth and personal referrals.",
        stat: REVIEWS_92,
        insight:
          "Referrals are valuable, but customers may still look you up online before trusting a recommendation.",
      },
      {
        letter: "B",
        label: "Facebook, Instagram, or other social media.",
        stat: SEARCH_76,
        insight:
          "Social media isn't the only place customers look. Your business needs to be discoverable beyond social platforms.",
      },
      {
        letter: "C",
        label: "Google Search, Google Maps, or online listings.",
        stat: CREDIBLE_53_HAVING,
        insight:
          "You're already reaching people through search. Give them a professional destination to explore your business.",
      },
      {
        letter: "D",
        label: "Walk-ins, storefront traffic, or I'm just starting out.",
        stat: RESEARCH_83_PHYSICAL,
        insight:
          "Your physical location is only one way customers can discover you. Reach customers before they arrive.",
      },
    ],
  },
  {
    id: "storefront",
    topic: "Your digital storefront",
    question: "What can customers currently find when they look up your business online?",
    answers: [
      {
        letter: "A",
        label: "A professional website showcasing our business.",
        stat: CREDIBLE_53,
        insight:
          "You have a foundation. Make sure your storefront showcases your full offering and makes it easy to take action.",
      },
      {
        letter: "B",
        label: "A social media page with basic business information.",
        stat: SEARCH_76,
        insight:
          "Your social pages aren't a substitute for a dedicated destination customers can explore and find through search.",
      },
      {
        letter: "C",
        label: "A Google Business Profile or online directory listing.",
        stat: RESEARCH_83,
        insight:
          "Being listed is a start. Give customers somewhere to browse your products, services, and pricing.",
      },
      {
        letter: "D",
        label: "Little to nothing. We don't have an established online presence.",
        stat: CREDIBLE_53_HAVING,
        insight:
          "Customers need somewhere to learn about your business before deciding to contact or visit you.",
      },
    ],
  },
  {
    id: "online",
    topic: "Doing business online",
    question: "How can customers currently explore your offerings and take action?",
    answers: [
      {
        letter: "A",
        label: "Browse products or services, book, or order through our website.",
        stat: RESEARCH_83,
        insight:
          "You already offer digital convenience. Make your storefront work harder with better presentation and simpler customer journeys.",
      },
      {
        letter: "B",
        label: "Message us directly to ask questions or place orders.",
        stat: SEARCH_76,
        insight:
          "Messaging is convenient, but customers need to discover and understand your offer before starting a conversation.",
      },
      {
        letter: "C",
        label: "Call us or visit our physical location to inquire.",
        stat: RESEARCH_83,
        insight:
          "Customers may want to compare options before contacting you. Let them explore your offering first.",
      },
      {
        letter: "D",
        label: "We don't have a defined process for handling customer inquiries.",
        stat: REVIEWS_86,
        insight:
          "A clear digital presence can help establish trust and guide customers toward their next step.",
      },
    ],
  },
  {
    id: "growing",
    topic: "Growing your business",
    question: "What's the single biggest improvement your business needs right now?",
    answers: [
      {
        letter: "A",
        label: "Become easier to find by local customers.",
        stat: SEARCH_76,
        insight:
          "Make sure your business is present when local customers are actively looking for what you offer.",
      },
      {
        letter: "B",
        label: "Establish a professional digital storefront.",
        stat: CREDIBLE_53_HAVING,
        insight:
          "Your digital storefront should communicate the same quality and professionalism as your physical business.",
      },
      {
        letter: "C",
        label: "Generate more inquiries, bookings, and sales.",
        stat: RESEARCH_83,
        insight:
          "Give interested customers a place to explore your products, understand your offer, and take action.",
      },
      {
        letter: "D",
        label: "Simplify customer interactions and reduce manual work.",
        stat: REVIEWS_86,
        insight:
          "Build a better customer experience with clearer information, easier inquiries, and more organized follow-ups.",
      },
    ],
  },
];

export type PriorityId = "visibility" | "storefront" | "showcase" | "action";

/** The deck's four recommended priorities, in the deck's order. */
export const PRIORITIES: { id: PriorityId; text: string }[] = [
  { id: "visibility", text: "Improve your visibility on Google." },
  { id: "storefront", text: "Establish a professional digital storefront." },
  { id: "showcase", text: "Showcase your products, services, and pricing." },
  { id: "action", text: "Make it easier for customers to inquire, book, or buy." },
];

export const RESULTS = {
  headline: "Your business has potential. Let's build on it.",
  description:
    "Based on your answers, we've identified opportunities to improve how customers discover your business, explore your offerings, and do business with you.",
  prioritiesHead: "Recommended priorities",
  cta: "Book a Consultation",
  secondary: "Take the next step toward a stronger digital presence with Talkerstein.",
} as const;

/**
 * THE FINAL ASSESSMENT, DERIVED — never written.
 *
 * The deck gives one results screen and four priorities, and asks for "a
 * final assessment based on all four answers". Nothing new is said to do
 * that: the four priorities are ORDERED by the answers, and each answer below
 * points at the priority its own insight already argues for, by matching the
 * insight's words to the priority's words:
 *
 *   visibility  "discoverable", "reach customers before they arrive",
 *               "found through search", "present when local
 *               customers are actively looking"
 *   storefront  "a professional destination",
 *               "somewhere to learn", "quality and professionalism"
 *   showcase    "showcases your full offering", "browse your products,
 *               services, and pricing", "explore your offering"
 *   action      "easy to take action", "guide customers toward their next
 *               step", "easier inquiries", "take action"
 *
 * Question 04 asks what the reader most wants, so its answer counts double.
 * Ties keep the deck's order. All four priorities are always shown — the deck
 * lists four — only their order changes.
 */
const POINTS_AT: Record<Question["id"], Record<Letter, PriorityId>> = {
  discovered: { A: "visibility", B: "visibility", C: "storefront", D: "visibility" },
  storefront: { A: "action", B: "visibility", C: "showcase", D: "storefront" },
  online: { A: "showcase", B: "showcase", C: "showcase", D: "action" },
  growing: { A: "visibility", B: "storefront", C: "action", D: "action" },
};

export type Answers = Partial<Record<Question["id"], Letter>>;

export function rankPriorities(answers: Answers) {
  const score: Record<PriorityId, number> = {
    visibility: 0,
    storefront: 0,
    showcase: 0,
    action: 0,
  };
  for (const q of QUESTIONS) {
    const l = answers[q.id];
    if (!l) continue;
    score[POINTS_AT[q.id][l]] += q.id === "growing" ? 2 : 1;
  }
  return PRIORITIES.map((p, i) => ({ ...p, i, s: score[p.id] }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map(({ id, text }) => ({ id, text }));
}
