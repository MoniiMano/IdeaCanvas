import { hoursAgo } from "@/lib/helpers/dates";
import { createId } from "@/lib/helpers/id";
import { defaultBoardSettings, type Board } from "@/features/boards/types/board";
import { getTemplate } from "@/features/templates/data/templates";
import { instantiateTemplate } from "@/features/templates/utils/instantiate";

interface SeedSpec {
  templateId: string;
  title: string;
  description: string;
  starred?: boolean;
  hours: number;
}

const specs: SeedSpec[] = [
  {
    templateId: "mind-map",
    title: "Portfolio website",
    description: "Shape the story, the audience, and the work that should be on the first screen.",
    starred: true,
    hours: 2,
  },
  {
    templateId: "application-architecture",
    title: "Notes app architecture",
    description: "Where the interface, the API boundary, and the saved boards live.",
    starred: true,
    hours: 20,
  },
  {
    templateId: "user-journey",
    title: "First board journey",
    description: "What a new person does between opening IdeaCanvas and saving a plan.",
    hours: 30,
  },
  {
    templateId: "study-notes",
    title: "Page load study map",
    description: "A short revision map for how a browser turns an address into a page.",
    hours: 50,
  },
  {
    templateId: "project-planning",
    title: "Quiet launch plan",
    description: "Tasks and dependencies for shipping a small personal site.",
    hours: 70,
  },
  {
    templateId: "decision-tree",
    title: "Auth: build, buy, or wait",
    description: "A decision record for whether accounts belong in the first release.",
    hours: 96,
  },
];

export function createSeedBoards(): Board[] {
  return specs.flatMap((spec) => {
    const template = getTemplate(spec.templateId);
    if (!template) return [];

    const graph = instantiateTemplate(template);
    const opened = hoursAgo(spec.hours);
    const updated = hoursAgo(Math.max(spec.hours - 1, 0));

    const board: Board = {
      id: createId("board"),
      title: spec.title,
      description: spec.description,
      type: template.type,
      nodes: graph.nodes,
      edges: graph.edges,
      templateId: template.id,
      starred: spec.starred ?? false,
      trashed: false,
      createdAt: opened,
      updatedAt: updated,
      lastOpenedAt: opened,
      settings: { ...defaultBoardSettings },
    };

    return [board];
  });
}
