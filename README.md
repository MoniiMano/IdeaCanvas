# IdeaCanvas

IdeaCanvas is a visual thinking workspace. You capture a rough thought, place it on an infinite canvas, connect it to related ideas, and turn the useful parts into a project plan.

This document explains the product from the first screen to the last saved board: what it is, how the code is organized, how each feature behaves, and where a future backend or model would plug in.

## Who it is for

- Developers mapping an application before they write it
- Designers arranging a flow
- Students building a study map
- Founders pressure-testing a product idea
- Anyone turning a messy note into a plan they can reopen tomorrow

## What you can do

1. Open the dashboard and see sample boards already stored in this browser.
2. Create a blank board or start from a template.
3. Pan, zoom, drag nodes, and connect them.
4. Edit ideas, notes, tasks, decisions, groups, and start/end markers.
5. Undo a mistake and let the board save itself.
6. Paste messy notes into the assistant and add the suggested structure to the canvas.
7. Convert selected ideas into a phased task plan, then confirm before anything is added.
8. Export PNG, SVG, or JSON, and copy a local link that does not pretend to be public.

Boards never leave the browser in this version. The assistant never calls an external model.

## Run it

```bash
cd ideacanvas
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home route redirects to `/dashboard`.

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js development server |
| `npm run typecheck` | TypeScript with `strict` enabled |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

## A walk through the product

### Dashboard

`/dashboard` greets you by the User Profile name when one exists. It shows recently opened boards, starred boards, four templates, and a hint you can dismiss. The hint explains that the sample boards live only in this browser.

If IndexedDB fails, the page says so and offers a retry. If every board has been trashed, the empty state offers to create one.

### Boards, starred, and trash

`/boards` lists active boards. You can search by title or description, filter by board type, sort by last modified, title, or node count, and page through the list twelve at a time.

Each card shows a small schematic of the node positions, the type, the node count, and the last edit. The menu can rename, duplicate, star, or move the board to trash.

`/starred` is the same list filtered to starred boards. `/trash` can restore a board or delete it from this browser. Deleting forever is confirmed first, and the copy says it cannot be undone.

Import JSON sits on the boards page. The file must match the `ideacanvas-board` version 1 schema. Invalid files show the validation message and do not create a board.

### Templates

`/templates` lists eight starters: mind map, project planning, product validation, application architecture, user journey, study notes, decision tree, and brainstorming. Choosing one opens the create dialog with the title, description, and type filled in. Creating the board copies the template nodes and gives every node and edge a new id, so later edits do not change the template.

### Canvas editor

`/editor/[boardId]` is a full-screen editor. It is loaded only in the browser, so the dashboard does not download the canvas library.

The top bar renames the board, shows `Saving…`, `Saved`, or `Save failed`, and offers undo, redo, star, share, and export. A failed save can be retried from that status.

The left toolbar switches tools:

| Tool | Shortcut | What it does |
| --- | --- | --- |
| Select | V | Drag on empty space to multi-select. Scroll pans. Ctrl/Cmd + scroll zooms. |
| Pan | H | Drag to move the canvas. |
| Connect | C | Click one node, then another. You can also drag from a handle. |
| Idea, note, task | I, N, K | Click the canvas to place one. |
| Decision, group, text | D, G, T | Click the canvas to place one. |

Escape returns to select. Delete or Backspace removes the selection when focus is not in a field. Ctrl/Cmd+D duplicates. Ctrl/Cmd+Z undoes. Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y redoes. Ctrl/Cmd+S saves immediately.

Nodes can be dragged together after a multi-select. Right-click a node to duplicate, delete, or recolor an idea. The minimap, grid, and snap settings live in the properties panel when nothing is selected.

On a phone, the canvas still pans and edits, the toolbar sits along the bottom, and the properties or assistant open as a lower panel. A note on the canvas says planning is easier on a wide screen.

### Node types

Each kind is its own component. They share selection chrome and connection handles, not one large conditional block.

- **Idea** — title, description, tags, and a color.
- **Note** — title and text. `**bold**`, `*italic*`, and lines that start with `-` render in the node. The body can collapse.
- **Task** — title, status, priority, and an optional due label. Clicking the status cycles it.
- **Decision** — a question and labeled outgoing handles.
- **Group** — a tinted frame you can resize. It sits behind other nodes.
- **Start / End** — flowchart markers.
- **Text** — a short label on the canvas.

The properties panel edits the selected node or the selected connection. Connection labels, solid/dashed/emphasis styles, and smooth, curved, or straight routes are stored on the edge.

### Save, undo, and reopen

The first visit seeds sample boards into IndexedDB and sets a flag so later visits do not seed again. Reset, in Settings, clears that flag and loads the samples once more.

Edits update a canvas store. About 700ms after the last change, the board is written back. Dragging does not save on every pointer move; the save runs when the drag ends. Leaving the editor flushes a pending save.

Undo stores snapshots of nodes and edges, capped at 40. A drag, a resize, or a typing session counts as one step because the snapshot is taken when the gesture starts.

Opening a board updates `lastOpenedAt` so it returns to the top of Recent. The editor does not reload the canvas from the server cache on every save, so your caret and selection are not reset mid-edit.

### Assistant

The assistant panel sends notes to `POST /api/ai`. The route validates the body and calls a mock service. The response includes `provider: "mock"`. The panel says that no external model was called.

From notes, the mock service can:

- organize fragments into categories and connections
- lay those out as a mind map
- turn them into phased tasks
- summarize the open board
- suggest related ideas that are not already titles on the board

Nothing is added until you press **Add to board** or **Add summary note**. The new nodes are placed to the right of the current diagram.

The mock service is the only implementation of the `AiAssistant` interface. A real provider would replace that class behind the same route. The browser never receives a provider key, because the route is the boundary.

### Idea to project

**Convert ideas to a plan** looks at the selection, or the whole board if nothing is selected. Ideas, notes, and existing tasks become tasks. Keyword rules assign Discover, Define, Build, or Refine, plus a priority. The dialog shows the phases and dependencies. **Add plan to board** places the plan beside the current nodes and leaves the originals in place. Cancel adds nothing.

This path is separate from the assistant so the rules can be replaced without rewriting the dialog.

### Export and share

Export prepares a file and reports a failure in the menu if the canvas is not ready.

- **PNG** and **SVG** capture the current React Flow viewport.
- **JSON** downloads an `ideacanvas-board` version 1 document. Import reads that same shape and assigns new ids.

Share shows the board title, a local editor URL, and view/comment/edit choices. The dialog says this is not a public link. Copying it copies the local address. The permission is saved on the board for later, and it is not enforced, because there is no sharing backend.

### Profile and settings

`/login` and `/register` save a display name in this browser. They do not create an account, and the pages say that. Settings can change the name or reset local boards after a confirmation.

The sidebar labels the workspace **Personal** and says team workspaces need accounts. It does not pretend you switched teams.

## Stack

| Piece | Role |
| --- | --- |
| Next.js App Router | Routes, server layout, and the AI route handler |
| React and TypeScript strict | UI and domain types |
| Tailwind CSS | Light, calm visual system |
| Geist | Typeface |
| `@xyflow/react` | Pan, zoom, nodes, edges, minimap |
| Zustand | Canvas document, undo stacks, sidebar, User Profile |
| TanStack Query | Board list and board detail cache over IndexedDB |
| React Hook Form and Zod | Create board, profile, assistant notes, and import validation |
| `idb` | IndexedDB access |
| Framer Motion | Dialogs, toasts, and a small card hover |
| Lucide | Icons |
| `html-to-image` | PNG and SVG export |

The canvas package is imported only by the editor chunk.

## How the code is split

```text
src/app
  (workspace)     dashboard, boards, templates, starred, trash, settings
  (auth)          User Profile screens
  editor/[boardId]
  api/ai          mock assistant boundary

src/features
  boards          cards, filters, queries, seed data
  canvas          editor, nodes, edges, store, shortcuts, autosave
  templates       template graphs and id remapping
  ai-assistant    types, mock service, client, suggestion layout
  project-conversion
  export          json, png, svg, share dialog
  profile

src/components    buttons, dialogs, sidebar, page header
src/lib           ids, dates, IndexedDB, Zod import schema
src/providers     query client and toasts
```

Feature code stays in its feature. Shared components are the ones used by more than one area: buttons, dialogs, the sidebar, and the board preview.

## Data model

A board has an id, title, description, type, nodes, edges, optional template id, starred and trashed flags, timestamps, and settings.

A canvas node is a discriminated union on `data.kind`: `idea`, `note`, `task`, `decision`, `group`, `start`, `end`, or `text`. React Flow also stores `type`, `position`, and, for groups, width and height.

A canvas edge stores a label, a route (`smooth`, `curve`, `straight`), and a variant (`solid`, `dashed`, `emphasis`).

Domain types live next to the feature that owns them. The import schema in `src/lib/validation/board-schema.ts` is the runtime check for files people bring back in.

## Where a backend would connect

`BoardRepository` in `src/lib/storage/board-repository.ts` is the seam. The IndexedDB class is the current implementation. A network implementation can replace it without changing node components. TanStack Query already treats list and detail as server state, even though the server is this browser today.

The AI seam is `AiAssistant.run` plus `POST /api/ai`. Keep the provider call in that route.

Share permissions are stored but not enforced. A real share link should be created by a route that returns an id only after the board exists on a server. Do not reuse the local URL as if it were public.

## Design choices

The interface is light: off-white background, white surfaces, charcoal text, and an indigo accent. Motion is limited to dialogs, toasts, and a slight card lift, and it backs off when the system asks for reduced motion.

Sample content is real planning material (a portfolio, a page-load study map, an auth decision) so the product is understandable before you create anything.

The editor does not use the default React Flow control chrome. Zoom, fit, the toolbar, and the properties panel are part of IdeaCanvas.

## Limits

- There is no account, no multiplayer, and no public share link.
- The assistant and the project converter are rule-based.
- Very large boards are still a single document in memory. The board list is paged; the canvas is not virtualized beyond what React Flow does.
- Group frames organize visually. Nodes are not locked inside them as children.
- PNG and SVG export the current viewport, not a guaranteed full-diagram poster.

## Keyboard and storage notes

Profile and sidebar preferences use `localStorage` (`ideacanvas-profile`, `ideacanvas-ui`). Boards use the IndexedDB database `ideacanvas`. Clearing site data removes both.
