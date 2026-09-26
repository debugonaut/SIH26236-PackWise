import { Container } from "@/components/ui/section";
import { TaglineReveal } from "@/components/effects/backdrop";
import { project } from "@/lib/content";

/**
 * The tagline moment (.agents/skills/landing-page-design §B11). It is its own
 * beat, not stacked under the hero, and the words resolve one at a time.
 */
export function TaglineBand() {
  return (
    <section className="relative border-y border-line bg-bg-subtle py-24 sm:py-32">
      <Container>
        <p className="num mb-8 text-[11px] tracking-[0.18em] text-fg-subtle uppercase">
          The one sentence version
        </p>
        <TaglineReveal
          text={project.thesis}
          className="max-w-4xl text-3xl leading-[1.15] font-semibold tracking-tight text-fg sm:text-4xl lg:text-5xl"
        />
        <p className="mt-8 max-w-2xl text-base text-fg-muted">
          Everything below this line is the working out: what we compute, where every number comes
          from, and what we still cannot do.
        </p>
      </Container>
    </section>
  );
}
