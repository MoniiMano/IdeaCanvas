import type { BoardTemplate } from "@/features/templates/types";
import {
  createDecisionNode,
  createEdge,
  createGroupNode,
  createIdeaNode,
  createMarkerNode,
  createNoteNode,
  createTaskNode,
  createTextNode,
} from "@/features/canvas/utils/node-factory";

const mindMap: BoardTemplate = {
  id: "mind-map",
  title: "Mind map",
  description: "A center topic with branches for audience, problem, solution, and open questions.",
  type: "mind-map",
  audience: "Founders and students",
  nodes: [
    createIdeaNode("center", { x: 420, y: 220 }, {
      title: "Portfolio site",
      description: "A quiet site that shows selected work and how I think.",
      tags: ["personal"],
      color: "indigo",
    }),
    createIdeaNode("audience", { x: 80, y: 40 }, {
      title: "Who it is for",
      description: "Hiring managers and collaborators who want a fast read.",
      color: "teal",
    }),
    createIdeaNode("problem", { x: 760, y: 40 }, {
      title: "What is missing",
      description: "Current page is a list of links with no story.",
      color: "amber",
    }),
    createIdeaNode("solution", { x: 80, y: 400 }, {
      title: "Selected work",
      description: "Three case studies, each with the constraint and the outcome.",
      tags: ["content"],
      color: "rose",
    }),
    createIdeaNode("question", { x: 760, y: 400 }, {
      title: "Open question",
      description: "Do I lead with writing or with the visual work?",
      color: "slate",
    }),
  ],
  edges: [
    createEdge("center", "audience", { id: "e1", label: "for" }),
    createEdge("center", "problem", { id: "e2", label: "because" }),
    createEdge("center", "solution", { id: "e3", label: "show" }),
    createEdge("center", "question", { id: "e4", label: "ask" }),
  ],
};

const projectPlanning: BoardTemplate = {
  id: "project-planning",
  title: "Project planning",
  description: "Phases, tasks, and dependencies for turning an idea into a launch.",
  type: "project-plan",
  audience: "Product teams",
  nodes: [
    createGroupNode("discover", { x: 40, y: 40 }, { title: "Discover", tint: "teal", width: 280, height: 340 }),
    createGroupNode("build", { x: 380, y: 40 }, { title: "Build", tint: "indigo", width: 280, height: 420 }),
    createGroupNode("launch", { x: 720, y: 40 }, { title: "Launch", tint: "amber", width: 280, height: 340 }),
    createTaskNode("interviews", { x: 64, y: 110 }, {
      title: "Talk to five readers",
      status: "done",
      priority: "high",
    }),
    createTaskNode("scope", { x: 64, y: 250 }, {
      title: "Cut the first version",
      status: "in-progress",
      priority: "high",
    }),
    createTaskNode("pages", { x: 404, y: 110 }, {
      title: "Draft case study pages",
      status: "todo",
      priority: "medium",
    }),
    createTaskNode("motion", { x: 404, y: 250 }, {
      title: "Add only useful motion",
      status: "todo",
      priority: "low",
    }),
    createTaskNode("perf", { x: 404, y: 390 }, {
      title: "Check load on a slow phone",
      status: "todo",
      priority: "high",
    }),
    createTaskNode("review", { x: 744, y: 110 }, {
      title: "Ask for a blunt review",
      status: "todo",
      priority: "medium",
    }),
    createTaskNode("ship", { x: 744, y: 250 }, {
      title: "Publish and note what changed",
      status: "todo",
      priority: "high",
    }),
  ],
  edges: [
    createEdge("interviews", "scope", { id: "p1" }),
    createEdge("scope", "pages", { id: "p2" }),
    createEdge("pages", "motion", { id: "p3", variant: "dashed" }),
    createEdge("pages", "perf", { id: "p4" }),
    createEdge("perf", "review", { id: "p5" }),
    createEdge("review", "ship", { id: "p6" }),
  ],
};

const productValidation: BoardTemplate = {
  id: "product-validation",
  title: "Product idea validation",
  description: "Problem, audience, assumption, experiment, and the signal that would change your mind.",
  type: "brainstorm",
  audience: "Founders",
  nodes: [
    createIdeaNode("habit", { x: 360, y: 40 }, {
      title: "Habit journal",
      description: "A weekly review that is shorter than a planning app.",
      color: "indigo",
      tags: ["idea"],
    }),
    createNoteNode("pain", { x: 40, y: 220 }, {
      title: "Problem",
      content: "People abandon trackers because daily entry feels like homework.",
    }),
    createNoteNode("who", { x: 360, y: 220 }, {
      title: "Audience",
      content: "Freelancers who already keep a messy notes doc and want a Sunday ritual.",
    }),
    createNoteNode("assumption", { x: 680, y: 220 }, {
      title: "Riskiest assumption",
      content: "They will answer three prompts if the review takes under ten minutes.",
    }),
    createTaskNode("experiment", { x: 200, y: 460 }, {
      title: "Run the review with eight people",
      priority: "high",
      status: "todo",
    }),
    createIdeaNode("signal", { x: 560, y: 460 }, {
      title: "Success signal",
      description: "Five of eight finish without a reminder and ask to do it again.",
      color: "teal",
    }),
  ],
  edges: [
    createEdge("habit", "pain", { id: "v1", label: "problem" }),
    createEdge("habit", "who", { id: "v2", label: "who" }),
    createEdge("habit", "assumption", { id: "v3", label: "risk" }),
    createEdge("assumption", "experiment", { id: "v4" }),
    createEdge("experiment", "signal", { id: "v5", label: "proves" }),
  ],
};

const architecture: BoardTemplate = {
  id: "application-architecture",
  title: "Application architecture",
  description: "A small system map of client, API boundary, and where data lives today.",
  type: "architecture",
  audience: "Developers",
  nodes: [
    createGroupNode("client", { x: 40, y: 60 }, { title: "Client", tint: "indigo", width: 300, height: 300 }),
    createGroupNode("boundary", { x: 400, y: 60 }, { title: "Boundary", tint: "teal", width: 300, height: 300 }),
    createGroupNode("data", { x: 760, y: 60 }, { title: "Data", tint: "amber", width: 300, height: 300 }),
    createIdeaNode("ui", { x: 70, y: 140 }, {
      title: "Workspace UI",
      description: "Server-rendered pages. The canvas is a client island.",
      color: "indigo",
    }),
    createIdeaNode("state", { x: 70, y: 280 }, {
      title: "Canvas store",
      description: "Nodes, edges, selection, and undo live beside the board record.",
      color: "slate",
    }),
    createIdeaNode("routes", { x: 430, y: 180 }, {
      title: "Route handlers",
      description: "AI requests stop here so a provider key never ships to the browser.",
      color: "teal",
      tags: ["api"],
    }),
    createNoteNode("local", { x: 790, y: 140 }, {
      title: "IndexedDB",
      content: "Boards persist on this device. The repository is the seam for a future database.",
    }),
    createTextNode("later", { x: 800, y: 300 }, "Later: accounts, shared boards, and a real model."),
  ],
  edges: [
    createEdge("ui", "state", { id: "a1", variant: "dashed" }),
    createEdge("ui", "routes", { id: "a2" }),
    createEdge("state", "local", { id: "a3", label: "save" }),
    createEdge("routes", "local", { id: "a4", variant: "dashed", label: "not yet" }),
  ],
};

const journey: BoardTemplate = {
  id: "user-journey",
  title: "User journey",
  description: "A flowchart from first visit through the moment a person creates something.",
  type: "journey",
  audience: "Designers",
  nodes: [
    createMarkerNode("start", "start", { x: 40, y: 180 }, "Arrives"),
    createIdeaNode("land", { x: 220, y: 160 }, {
      title: "Sees recent boards",
      description: "Sample work makes the product understandable before an account exists.",
      color: "indigo",
    }),
    createDecisionNode("choice", { x: 500, y: 150 }, {
      question: "Start from a template?",
      branches: [
        { id: "branch-1", label: "Yes" },
        { id: "branch-2", label: "Blank" },
      ],
    }),
    createNoteNode("template", { x: 820, y: 40 }, {
      title: "Template path",
      content: "They rename the board and delete the sample nodes they do not need.",
    }),
    createNoteNode("blank", { x: 820, y: 280 }, {
      title: "Blank path",
      content: "They drop one idea and connect a second before organizing.",
    }),
    createMarkerNode("end", "end", { x: 1120, y: 180 }, "Board saved"),
  ],
  edges: [
    createEdge("start", "land", { id: "j1" }),
    createEdge("land", "choice", { id: "j2" }),
    createEdge("choice", "template", { id: "j3", sourceHandle: "branch-1", label: "Yes" }),
    createEdge("choice", "blank", { id: "j4", sourceHandle: "branch-2", label: "Blank" }),
    createEdge("template", "end", { id: "j5" }),
    createEdge("blank", "end", { id: "j6" }),
  ],
};

const studyNotes: BoardTemplate = {
  id: "study-notes",
  title: "Study notes",
  description: "A study map that separates the sequence of a page load from the terms to remember.",
  type: "study",
  audience: "Students",
  nodes: [
    createIdeaNode("topic", { x: 380, y: 20 }, {
      title: "How a page loads",
      description: "Follow one request from the address bar to pixels.",
      color: "indigo",
      tags: ["web"],
    }),
    createNoteNode("dns", { x: 40, y: 200 }, {
      title: "Find the server",
      content: "DNS turns the name into an address. Caching can skip this on repeat visits.",
    }),
    createNoteNode("http", { x: 340, y: 200 }, {
      title: "Request the document",
      content: "The browser sends an HTTP request. The response includes HTML and headers.",
    }),
    createNoteNode("render", { x: 660, y: 200 }, {
      title: "Build the page",
      content: "HTML becomes a tree. CSS and images can block or stream in beside it.",
    }),
    createTextNode("remember", { x: 360, y: 430 }, "Remember: name lookup, request, then render. Not one single step."),
  ],
  edges: [
    createEdge("topic", "dns", { id: "s1", label: "1" }),
    createEdge("dns", "http", { id: "s2", label: "2" }),
    createEdge("http", "render", { id: "s3", label: "3" }),
    createEdge("render", "remember", { id: "s4", variant: "dashed" }),
  ],
};

const decisionTree: BoardTemplate = {
  id: "decision-tree",
  title: "Decision tree",
  description: "A choice with labeled branches and the consequence of each path.",
  type: "decision",
  audience: "Teams",
  nodes: [
    createDecisionNode("auth", { x: 360, y: 40 }, {
      question: "How should sign-in work for the first release?",
      branches: [
        { id: "branch-1", label: "Build" },
        { id: "branch-2", label: "Buy" },
        { id: "branch-3", label: "Wait" },
      ],
    }),
    createNoteNode("build", { x: 40, y: 280 }, {
      title: "Build it",
      content: "Full control, and a month of password, session, and recovery work.",
    }),
    createNoteNode("buy", { x: 380, y: 280 }, {
      title: "Use a provider",
      content: "Faster, with a vendor dependency and a migration later if pricing changes.",
    }),
    createNoteNode("wait", { x: 720, y: 280 }, {
      title: "Stay local",
      content: "Ship the canvas first. Accounts are a real project, not a checkbox.",
    }),
  ],
  edges: [
    createEdge("auth", "build", { id: "d1", sourceHandle: "branch-1", label: "Build" }),
    createEdge("auth", "buy", { id: "d2", sourceHandle: "branch-2", label: "Buy" }),
    createEdge("auth", "wait", { id: "d3", sourceHandle: "branch-3", label: "Wait", variant: "emphasis" }),
  ],
};

const brainstorming: BoardTemplate = {
  id: "brainstorming",
  title: "Brainstorming",
  description: "An open cluster for a workshop. Capture first, group after.",
  type: "brainstorm",
  audience: "Workshops",
  nodes: [
    createGroupNode("cluster", { x: 180, y: 40 }, {
      title: "Improve first-run",
      tint: "rose",
      width: 640,
      height: 420,
    }),
    createIdeaNode("sample", { x: 220, y: 120 }, {
      title: "Show a finished example",
      description: "People understand a canvas faster from a real board than from empty space.",
      color: "rose",
    }),
    createIdeaNode("one", { x: 520, y: 120 }, {
      title: "One next action",
      description: "The first screen should offer create, not a tour of every feature.",
      color: "amber",
    }),
    createIdeaNode("undo", { x: 220, y: 300 }, {
      title: "Make undo obvious",
      description: "Planning feels safer when a bad connection can be reversed.",
      color: "teal",
    }),
    createIdeaNode("mobile", { x: 520, y: 300 }, {
      title: "Say the canvas wants space",
      description: "Phones can browse boards. Drawing is happier on a laptop.",
      color: "slate",
    }),
  ],
  edges: [
    createEdge("sample", "one", { id: "b1" }),
    createEdge("one", "undo", { id: "b2", variant: "dashed" }),
    createEdge("sample", "mobile", { id: "b3", variant: "dashed" }),
  ],
};

export const boardTemplates: BoardTemplate[] = [
  mindMap,
  projectPlanning,
  productValidation,
  architecture,
  journey,
  studyNotes,
  decisionTree,
  brainstorming,
];

export function getTemplate(templateId: string): BoardTemplate | undefined {
  return boardTemplates.find((template) => template.id === templateId);
}
