import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/data/projects";
import { rooms } from "@/lib/data/rooms";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tilt } from "@/components/ui/Tilt";

// Editorial grid: one wide feature, one tall, then a row of three.
const layout = [
  { span: "lg:col-span-7", aspect: "aspect-[4/3]", sizes: "(min-width: 1024px) 58vw, 100vw" },
  { span: "lg:col-span-5", aspect: "aspect-[4/3] lg:aspect-auto lg:h-full", sizes: "(min-width: 1024px) 42vw, 100vw" },
  { span: "lg:col-span-4", aspect: "aspect-[4/5]", sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" },
  { span: "lg:col-span-4", aspect: "aspect-[4/5]", sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" },
  { span: "lg:col-span-4", aspect: "aspect-[4/5]", sizes: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" },
];

const roomName = (id: string) => rooms.find((room) => room.id === id)?.name ?? id;

export function Portfolio() {
  return (
    <section aria-labelledby="portfolio-title" className="border-t border-line bg-ivory py-section md:py-section-lg">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Selected projects"
            title={
              <span id="portfolio-title">
                Rooms we&rsquo;ve brought <em className="text-walnut">to life.</em>
              </span>
            }
            description="Every project starts as a design in the studio. These are a few that made it from the screen to the street."
            action={
              <Button href="/projects" variant="ghost" arrow>
                View all projects
              </Button>
            }
          />
        </Reveal>

        <Reveal stagger={0.1} className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-20 lg:grid-cols-12 lg:gap-y-16">
          {projects.slice(0, layout.length).map((project, index) => {
            const cell = layout[index];
            return (
              <article key={project.id} data-reveal className={cn("group flex flex-col", index < 2 && "sm:col-span-2", cell.span)}>
                <Tilt className="flex flex-1 flex-col">
                  <Link
                    href={`/projects#${project.id}`}
                    className="tilt-frame relative block flex-1 overflow-hidden rounded-card bg-sand"
                    aria-label={`${project.title}, ${project.location}`}
                  >
                    <div className={cn("relative w-full", cell.aspect)}>
                      <Image
                        src={project.image}
                        alt={`${project.title} — ${roomName(project.roomType).toLowerCase()} in ${project.location}`}
                        fill
                        sizes={cell.sizes}
                        className="tilt-media object-cover"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-[linear-gradient(0deg,rgb(29_25_21/0.62),rgb(29_25_21/0))] p-6 pt-24 text-ivory opacity-0 transition-[opacity,transform] duration-500 ease-luxe group-hover:translate-y-0 group-hover:opacity-100">
                      <p className="max-w-sm text-sm leading-relaxed">{project.summary}</p>
                    </div>
                    <span aria-hidden className="glare" />
                  </Link>
                  <div className="lift mt-5 flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-title leading-none text-ink">{project.title}</h3>
                    <span className="eyebrow shrink-0 text-tiny text-oak">{roomName(project.roomType)}</span>
                  </div>
                  <p className="mt-2 text-sm text-stone">
                    {project.location} · {project.style} · {project.areaSqm} m²
                  </p>
                </Tilt>
              </article>
            );
          })}
        </Reveal>
      </Container>
    </section>
  );
}
