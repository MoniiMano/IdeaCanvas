import type { NodeTypes } from "@xyflow/react";

import { DecisionNode } from "@/features/canvas/nodes/DecisionNode";
import { GroupNode } from "@/features/canvas/nodes/GroupNode";
import { IdeaNode } from "@/features/canvas/nodes/IdeaNode";
import { NoteNode } from "@/features/canvas/nodes/NoteNode";
import { StartEndNode } from "@/features/canvas/nodes/StartEndNode";
import { TaskNode } from "@/features/canvas/nodes/TaskNode";
import { TextNode } from "@/features/canvas/nodes/TextNode";

export const canvasNodeTypes = {
  idea: IdeaNode,
  note: NoteNode,
  task: TaskNode,
  decision: DecisionNode,
  group: GroupNode,
  start: StartEndNode,
  end: StartEndNode,
  text: TextNode,
} satisfies NodeTypes;
