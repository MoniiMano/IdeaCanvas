"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GalleryVerticalEnd, LayoutDashboard, LayoutTemplate, PanelLeft, Settings, Star, Trash2 } from "lucide-react";

import { BrandMark } from "@/components/layout/BrandMark";
import { Tooltip } from "@/components/ui/Tooltip";
import { useBoards } from "@/features/boards/hooks/use-boards";
import { useProfileStore } from "@/features/profile/profile-store";
import { cn } from "@/lib/helpers/cn";
import { useUiStore } from "@/store/ui-store";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/boards", label: "My Boards", icon: GalleryVerticalEnd },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/starred", label: "Starred", icon: Star },
  { href: "/trash", label: "Trash", icon: Trash2 },
];

export function AppSidebar() {
  const pathname = usePathname();
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const mobileOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const displayName = useProfileStore((state) => state.displayName);
  const boards = useBoards();
  const recent = (boards.data ?? [])
    .filter((board) => !board.trashed)
    .sort((left, right) => right.lastOpenedAt.localeCompare(left.lastOpenedAt))
    .slice(0, 4);

  const content = (
    <div className="flex h-full flex-col">
      <div className={cn("flex items-center gap-2 px-3 py-4", collapsed && "lg:justify-center")}>
        <BrandMark />
        <div className={cn("min-w-0", collapsed && "lg:hidden")}>
          <p className="truncate text-sm font-semibold tracking-tight">IdeaCanvas</p>
          <p className="truncate text-xs text-muted">Personal workspace</p>
        </div>
      </div>

      <div className={cn("px-3", collapsed && "lg:hidden")}>
        <div className="rounded-xl border border-border bg-surface-muted px-3 py-2">
          <p className="text-xs font-medium text-muted">Workspace</p>
          <p className="text-sm">Personal</p>
          <p className="mt-1 text-xs leading-5 text-muted">Team workspaces arrive with accounts. This one stays on this device.</p>
        </div>
      </div>

      <nav className="mt-4 flex flex-col gap-1 px-2" aria-label="Workspace">
        {nav.map((item) => {
          const active = pathname === item.href;
          const link = (
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setMobileNavOpen(false)}
              className={cn(
                "flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm",
                active ? "bg-accent-soft font-medium text-accent" : "text-foreground hover:bg-surface-muted",
                collapsed && "lg:justify-center lg:px-0",
              )}
            >
              <item.icon size={18} />
              <span className={cn(collapsed && "lg:hidden")}>{item.label}</span>
            </Link>
          );
          return collapsed ? (
            <Tooltip key={item.href} label={item.label}>
              {link}
            </Tooltip>
          ) : (
            <div key={item.href}>{link}</div>
          );
        })}
      </nav>

      <div className={cn("mt-6 px-3", collapsed && "lg:hidden")}>
        <p className="px-1 text-xs font-medium uppercase tracking-wide text-subtle">Recent</p>
        <div className="mt-2 flex flex-col gap-1">
          {recent.length === 0 ? <p className="px-1 text-xs text-muted">No boards yet.</p> : null}
          {recent.map((board) => (
            <Link
              key={board.id}
              href={`/editor/${board.id}`}
              onClick={() => setMobileNavOpen(false)}
              className="truncate rounded-lg px-2 py-1.5 text-sm text-muted hover:bg-surface-muted hover:text-foreground"
            >
              {board.title}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-auto border-t border-border p-3">
        <Link
          href="/settings"
          onClick={() => setMobileNavOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-surface-muted",
            collapsed && "lg:justify-center",
          )}
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
            {(displayName || "User").slice(0, 1).toUpperCase()}
          </span>
          <span className={cn("min-w-0", collapsed && "lg:hidden")}>
            <span className="block truncate text-sm font-medium">{displayName || "User Profile"}</span>
            <span className="block text-xs text-muted">Settings</span>
          </span>
        </Link>
        <button
          type="button"
          className="mt-2 hidden h-8 w-full items-center justify-center gap-2 rounded-lg text-xs text-muted hover:bg-surface-muted lg:flex"
          onClick={toggleSidebar}
        >
          <PanelLeft size={14} />
          <span className={cn(collapsed && "lg:hidden")}>Collapse</span>
        </button>
        <Link href="/settings" className={cn("mt-2 flex items-center gap-2 px-1 text-xs text-muted lg:hidden")}>
          <Settings size={14} /> Settings
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-border bg-surface lg:block",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        {content}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-foreground/30" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative h-full w-72 border-r border-border bg-surface">{content}</aside>
        </div>
      ) : null}
    </>
  );
}
