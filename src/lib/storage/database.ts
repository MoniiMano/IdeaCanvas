import { openDB, type DBSchema, type IDBPDatabase } from "idb";

import type { Board } from "@/features/boards/types/board";

interface IdeaCanvasDatabase extends DBSchema {
  boards: {
    key: string;
    value: Board;
  };
  meta: {
    key: string;
    value: string;
  };
}

const DATABASE_NAME = "ideacanvas";
const DATABASE_VERSION = 1;

let databasePromise: Promise<IDBPDatabase<IdeaCanvasDatabase>> | null = null;

export function getDatabase(): Promise<IDBPDatabase<IdeaCanvasDatabase>> {
  if (!databasePromise) {
    databasePromise = openDB<IdeaCanvasDatabase>(DATABASE_NAME, DATABASE_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains("boards")) {
          database.createObjectStore("boards", { keyPath: "id" });
        }
        if (!database.objectStoreNames.contains("meta")) {
          database.createObjectStore("meta");
        }
      },
    });
  }

  return databasePromise;
}
