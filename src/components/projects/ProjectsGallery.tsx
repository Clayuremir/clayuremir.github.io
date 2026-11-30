"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Project, RoomType } from "@/types";
import { projects } from "@/lib/data/projects";
import { ROOM_LABELS } from "@/lib/data/catalog";
import { cn } from "@/lib/utils/cn";

const ROOMS = Object.keys(ROOM_LABELS) as RoomType[];
const roomFrom = (value: string | null) => (ROOMS as string[]).includes(value ?? "") ? (value as RoomType) : null;

/** `eager`: the first cards are above the fold on phones (often the largest paint), so they load first. */
function ProjectCard({ project, eager = false }: { project: Project; eager?: boolean }) {
  return (
    <article id={project.id} className="scroll-mt-28">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-sand">
        <Image src={project.image} alt={project.title} fill preload={eager} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw" className="object-cover" />
        <span className="eyebrow absolute left-4 top-4 rounded-full bg-ivory/85 px-3 py-1.5 text-[10px] text-ink backdrop-blur-sm">
          {ROOM_LABELS[project.roomType]}
        </span>
      </div>
      <h3 className="mt-5 font-display text-[28px] leading-tight text-ink">{project.title}</h3>
      <p className="mt-1 text-[13px] text-stone">
        {project.location} · {project.year}
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-stone">{project.summary}</p>
      <dl className="mt-4 flex gap-6 border-t border-line pt-4 text-[13px]">
        <div>
          <dt className="text-stone">Style</dt>
          <dd className="font-semibold text-ink">{project.style}</dd>
        </div>
        <div>
          <dt className="text-stone">Area</dt>
          <dd className="font-semibold tabular-nums text-ink">{project.areaSqm} m²</dd>
        </div>
      </dl>
      <Link href={`/studio?room=${project.roomType}`} className="link-underline mt-4 inline-block pb-0.5 text-[13px] font-semibold text-oak">
        Start a {ROOM_LABELS[project.roomType].toLowerCase()} like this in 3D
      </Link>
    </article>
  );
}

/** Portfolio with a room filter mirrored to the URL (`/projects?room=kitchen`). */
export function ProjectsGallery() {
  // A fresh link to this (kept-alive) page restarts from its URL; see FurnitureCatalog.
  const { bfcacheId } = useRouter();
  return <Gallery key={bfcacheId} />;
}

function Gallery() {
  const pathname = usePathname();
  // Prerendered with every project and hydrated as is; a ?room= filter applies right after.
  const [room, setRoom] = useState<RoomType | null>(null);
  useEffect(() => {
    const fromUrl = roomFrom(new URLSearchParams(window.location.search).get("room"));
    // Syncing from an external source (the URL) once, after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromUrl) setRoom(fromUrl);
  }, []);
  const shown = room ? projects.filter((p) => p.roomType === room) : projects;

  const choose = (next: RoomType | null) => {
    setRoom(next);
    window.history.replaceState(null, "", next ? `${pathname}?room=${next}` : pathname);
  };

  return (
    <>
      <div role="tablist" aria-label="Filter projects by room" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {[null, ...ROOMS].map((id) => {
          const count = id ? projects.filter((p) => p.roomType === id).length : projects.length;
          const selected = room === id;
          return (
            <button
              key={id ?? "all"}
              type="button"
              role="tab"
              aria-selected={selected}
              disabled={count === 0}
              onClick={() => choose(id)}
              className={cn(
                "flex h-10 shrink-0 items-center gap-2 rounded-full border px-5 text-[13px] font-semibold transition-colors duration-300 disabled:opacity-35",
                selected ? "border-ink bg-ink text-ivory" : "border-ink/15 text-ink/75 hover:border-ink/50 hover:text-ink",
              )}
            >
              {id ? ROOM_LABELS[id] : "All projects"}
              <span className={cn("text-[11px] tabular-nums", selected ? "text-ivory/70" : "text-stone")}>{count}</span>
            </button>
          );
        })}
      </div>
      <ul className="mt-10 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((project, index) => (
          <li key={project.id}>
            <ProjectCard project={project} eager={index < 2} />
          </li>
        ))}
      </ul>
    </>
  );
}
