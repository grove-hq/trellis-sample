// The demo data src/db/tenant-db.ts loads when the database opens. Data only.

export const organisations = [
  { id: "acme", name: "Acme" },
  { id: "globex", name: "Globex" },
];

export const users = [
  { id: "alice", name: "Alice", orgId: "acme" },
  { id: "carol", name: "Carol", orgId: "acme" },
  { id: "bob", name: "Bob", orgId: "globex" },
  { id: "dave", name: "Dave", orgId: "globex" },
];

// The org of each note is its author's.
export const notes = [
  {
    authorId: "alice",
    title: "Launch checklist",
    body: "Final QA pass on Thursday\nPress kit to the PR team by Friday\nStatus page ready before 9am",
    color: "yellow",
    pinned: true,
    minutesAgo: 12,
  },
  {
    authorId: "carol",
    title: "Customer call",
    body: "Wants SSO before the rollout.\nAsked about data residency in the EU.\nSend the security overview.",
    color: "default",
    pinned: false,
    minutesAgo: 95,
  },
  {
    authorId: "alice",
    title: "Q3 roadmap themes",
    body: "Faster onboarding\nShared workspaces\nAudit log export",
    color: "blue",
    pinned: false,
    minutesAgo: 60 * 26,
  },
  {
    authorId: "carol",
    title: "Offsite ideas",
    body: "Lake cabin or city loft?\n40 people, two nights.",
    color: "green",
    pinned: false,
    minutesAgo: 60 * 24 * 4,
  },
  {
    authorId: "bob",
    title: "Pricing review",
    body: "Draft the new tiers by Monday\nCompare an annual discount of 15% against 20%",
    color: "pink",
    pinned: true,
    minutesAgo: 30,
  },
  {
    authorId: "dave",
    title: "Support rotation",
    body: "Week 1: platform\nWeek 2: billing\nWeek 3: integrations",
    color: "yellow",
    pinned: false,
    minutesAgo: 60 * 5,
  },
  {
    authorId: "bob",
    title: "Hiring plan",
    body: "Two backend engineers\nOne designer, starting in Q2",
    color: "default",
    pinned: false,
    minutesAgo: 60 * 24 * 2,
  },
];
