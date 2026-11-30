import { Armchair, Calculator, LayoutTemplate, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollProgressLine } from "./ScrollProgressLine";

const steps = [
  {
    title: "Choose your room",
    body: "Start from a living room, bedroom, kitchen or home office at true scale — or enter the dimensions of your own.",
    tags: ["Living", "Bedroom", "Kitchen", "Office"],
    Icon: LayoutTemplate,
  },
  {
    title: "Make it yours in 3D",
    body: "Place, move and rotate furniture, try wall colours, floors and fabrics, and look at the result from every angle.",
    tags: ["Move", "Rotate", "Recolour", "Resize"],
    Icon: Armchair,
  },
  {
    title: "Watch the budget as you go",
    body: "Every piece and finish carries a real price, so your estimate updates the moment you change something.",
    tags: ["Furniture", "Finishes", "Lighting"],
    Icon: Calculator,
  },
  {
    title: "Keep it, send it, get a quote",
    body: "Your design saves in your browser as you go. Download it as a file to keep or send, and ask our designers for a detailed quotation.",
    tags: ["Autosave", "Design file", "Quote"],
    Icon: Send,
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="bg-linen py-24 md:py-36">
      <Container className="grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title={<span id="how-title">From an empty room to a signed quote.</span>}
              description="No floor-plan software, no guesswork about scale or cost. Just the room, the pieces you love, and a number you can trust."
            />
            <Button href="/studio" arrow className="mt-10">
              Try the studio
            </Button>
          </Reveal>
        </div>

        <ol className="relative lg:col-span-6 lg:col-start-7">
          <ScrollProgressLine className="absolute bottom-6 left-[21px] top-6 w-px" />
          {steps.map(({ title, body, tags, Icon }, index) => (
            <li key={title} className="relative pb-14 pl-20 last:pb-0 md:pb-20">
              <span className="absolute left-0 top-0 grid size-11 place-items-center rounded-full border border-oak/40 bg-linen font-display text-lg text-oak">
                {String(index + 1).padStart(2, "0")}
              </span>
              <Reveal>
                <div className="flex items-start justify-between gap-6">
                  <h3 className="font-display text-display-sm text-ink">{title}</h3>
                  <Icon aria-hidden strokeWidth={1.25} className="mt-1 hidden size-7 shrink-0 text-oak sm:block" />
                </div>
                <p className="mt-4 max-w-md text-[16px] leading-relaxed text-stone">{body}</p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${title} — includes`}>
                  {tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-ink/10 px-3 py-1 text-xs font-medium text-ink/70">
                      {tag}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
