import type { AiAssistant, AiIdea, AiRequest, AiResult, AiTask } from "@/features/ai-assistant/types/ai";
import type { TaskPriority } from "@/features/canvas/types/flow";

const categoryRules = [
  { name: "Design", keywords: ["design", "animation", "visual", "responsive", "layout", "style", "motion", "mobile"] },
  { name: "Engineering", keywords: ["performance", "api", "architecture", "code", "test", "bug", "database", "auth", "speed"] },
  { name: "Content", keywords: ["write", "copy", "story", "experience", "about", "content", "essay", "notes"] },
  { name: "Product", keywords: ["user", "launch", "feature", "portfolio", "page", "project", "audience", "goal"] },
  { name: "Research", keywords: ["research", "interview", "compare", "study", "learn", "question"] },
];

const phaseRules = [
  { name: "Discover", keywords: ["research", "interview", "problem", "audience", "why", "learn"] },
  { name: "Define", keywords: ["design", "scope", "decide", "architecture", "flow", "structure"] },
  { name: "Build", keywords: ["add", "create", "build", "write", "page", "include", "make"] },
  { name: "Refine", keywords: ["improve", "performance", "responsive", "test", "polish", "fix", "animation"] },
];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function sentenceCase(value: string): string {
  const trimmed = value.trim().replace(/[.]+$/, "");
  if (!trimmed) return "Untitled";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function splitNotes(notes: string): string[] {
  const parts = notes
    .split(/\n+|(?<=[.!?])\s+|;\s+|,\s+|\s+\band\b\s+/i)
    .map((part) => part.replace(/^[-*•]\s*/, "").trim())
    .filter((part) => part.length > 2);
  const seen = new Set<string>();
  return parts.filter((part) => {
    const key = part.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function inferTopic(notes: string, fragments: string[]): string {
  const want = notes.match(/i want to\s+([^.,]+)/i);
  if (want?.[1]) return sentenceCase(want[1]);
  return sentenceCase(fragments[0] ?? "Untitled topic");
}

function matchName(text: string, rules: Array<{ name: string; keywords: string[] }>, fallback: string): string {
  const haystack = text.toLowerCase();
  let best = fallback;
  let score = 0;
  for (const rule of rules) {
    const hits = rule.keywords.filter((keyword) => haystack.includes(keyword)).length;
    if (hits > score) {
      score = hits;
      best = rule.name;
    }
  }
  return best;
}

function priorityFor(text: string): TaskPriority {
  const value = text.toLowerCase();
  if (/(performance|launch|critical|auth|security)/.test(value)) return "high";
  if (/(later|maybe|animation|nice)/.test(value)) return "low";
  return "medium";
}

function ideasFrom(fragments: string[]): AiIdea[] {
  return fragments.slice(0, 12).map((fragment, index) => ({
    id: `idea-${index + 1}`,
    title: sentenceCase(fragment),
    description: fragment,
    category: matchName(fragment, categoryRules, "Ideas"),
  }));
}

function tasksFrom(ideas: AiIdea[]): AiTask[] {
  const tasks = ideas.map((idea) => ({
    id: `task-${idea.id}`,
    title: idea.title,
    priority: priorityFor(idea.title),
    phase: matchName(idea.title, phaseRules, "Build"),
    dependsOn: [] as string[],
  }));

  const byPhase = new Map<string, AiTask[]>();
  for (const task of tasks) {
    const group = byPhase.get(task.phase) ?? [];
    group.push(task);
    byPhase.set(task.phase, group);
  }

  for (const group of byPhase.values()) {
    group.forEach((task, index) => {
      const previous = group[index - 1];
      if (previous) task.dependsOn = [previous.id];
    });
  }

  return tasks;
}

function emptyResult(action: AiResult["action"], topic: string, summary: string): AiResult {
  return { action, mainTopic: topic, summary, categories: [], ideas: [], connections: [], tasks: [] };
}

export const mockAiService: AiAssistant = {
  async run(request: AiRequest): Promise<AiResult> {
    await wait(550);

    if (request.action === "summarize") {
      const counts = new Map<string, number>();
      for (const node of request.board.nodes) {
        counts.set(node.type, (counts.get(node.type) ?? 0) + 1);
      }
      const breakdown = [...counts.entries()].map(([type, count]) => `${count} ${type}`).join(", ");
      const titles = request.board.nodes.slice(0, 6).map((node) => node.title).filter(Boolean);
      const summary = request.board.nodes.length
        ? `${request.board.title} has ${request.board.nodes.length} nodes${breakdown ? ` (${breakdown})` : ""}. It covers ${titles.join(", ")}.`
        : `${request.board.title} is still empty.`;
      return emptyResult("summarize", request.board.title, summary);
    }

    if (request.action === "related") {
      const blob = request.board.nodes.map((node) => node.title).join(" ").toLowerCase();
      const suggestions = [
        blob.includes("portfolio") ? "Choose three projects and leave the rest off the page." : "Name the person this is for.",
        blob.includes("performance") ? "Measure the slow screen before changing it." : "Write the smallest version that would still be useful.",
        blob.includes("responsive") ? "Check the same flow on a narrow screen." : "Note the risk that would make you stop.",
        "Decide what done means for the first pass.",
      ];
      const ideas = suggestions.map((title, index) => ({
        id: `related-${index + 1}`,
        title,
        description: "Suggested because it is missing from the current board.",
        category: "Related",
      }));
      return {
        ...emptyResult("related", request.board.title, "These are adjacent ideas. They are not already written on the board."),
        categories: ["Related"],
        ideas,
        connections: ideas.map((idea) => ({ sourceId: "topic", targetId: idea.id, label: "consider" })),
      };
    }

    const fragments = splitNotes(request.notes);
    const topic = inferTopic(request.notes, fragments);
    const ideas = ideasFrom(fragments);
    const categories = [...new Set(ideas.map((idea) => idea.category))];
    const connections = [
      ...categories.map((category) => ({
        sourceId: "topic",
        targetId: `category-${category}`,
        label: "includes",
      })),
      ...ideas.map((idea) => ({
        sourceId: `category-${idea.category}`,
        targetId: idea.id,
        label: "",
      })),
    ];
    const tasks = request.action === "project-plan" ? tasksFrom(ideas) : [];
    const summary =
      ideas.length === 0
        ? "There was not enough text to organize."
        : `${topic} breaks into ${categories.join(", ") || "one group"}, with ${ideas.length} ideas${tasks.length ? ` and ${tasks.length} tasks` : ""}.`;

    return {
      action: request.action,
      mainTopic: topic,
      summary,
      categories,
      ideas,
      connections,
      tasks,
    };
  },
};
