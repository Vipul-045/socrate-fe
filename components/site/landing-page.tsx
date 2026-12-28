import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/site/cta-band";
import { FaqList } from "@/components/site/faq-list";
import { JsonLd } from "@/components/site/json-ld";
import { Container, MonoLabel, PageHeader, Section, TextLink } from "@/components/site/primitives";
import type { FaqItem } from "@/lib/content";
import { paidPlansPhrase } from "@/lib/content";
import type { Comparison, Section as ContentSection, Step } from "@/lib/landing-pages";
import { FREE_ALLOWANCE, PLAN_PRICES } from "@/lib/landing-pages";
import { allowanceSentence, freePlan, freeTierNote, type SitePlan } from "@/lib/plans";
import { landingJsonLd } from "@/lib/seo";
import { PAGE_REFERENCES, UPLOADS, UPLOADS_IN_PROGRESS } from "@/lib/uploads";
import { SITE } from "@/site.config";

/**
 * The study-tool, comparison and exam pages: an answer-first header, how it
 * works, what you can do, honest limits, a FAQ (marked up from the same
 * items), related links and the date the page was last reviewed. Plan facts
 * — the free allowance, prices — are added here from the live plans, never
 * written into the content.
 */

export type LandingView = {
  path: string;
  /** utm_campaign on the sign-up link. */
  campaign: string;
  /** Breadcrumbs after Home; shown above the headline and in the JSON-LD. */
  trail: { name: string; path: string }[];
  title: string;
  description: string;
  h1: string;
  answer: string;
  intro: string[];
  steps: Step[];
  canDo: Step[];
  plan?: { day: string; body: string }[];
  sections?: ContentSection[];
  comparison?: Comparison;
  goodToKnow: string[];
  faqs: FaqItem[];
  related: { label: string; href: string }[];
  lastReviewed: string;
};

const prose = "text-base leading-[1.7] text-pretty text-ink-soft";

function Row({ title, id, children }: { title: string; id: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-4 border-t border-line-strong py-[clamp(1.75rem,3.4vw,2.5rem)] lg:grid-cols-12 lg:gap-10"
    >
      <h2 id={id} className="text-[clamp(1.1875rem,2vw,1.4375rem)] font-medium leading-tight tracking-[-0.022em] lg:col-span-4">
        {title}
      </h2>
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-7 lg:col-start-6">{children}</div>
    </section>
  );
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Facts every page shares, from lib/uploads.ts and the plans. */
function sharedFacts(plans: SitePlan[]) {
  const free = freePlan(plans);
  const paid = paidPlansPhrase(plans);
  const uploads = `Socrate supports ${UPLOADS}; ${UPLOADS_IN_PROGRESS}. ${PAGE_REFERENCES}.`;
  const freeLine = free ? `The Free plan includes ${allowanceSentence(free)}, with no card required.` : null;
  const paidLine = paid ? `${paid} raise those limits. Prices include taxes, and plans don't renew automatically.` : null;
  const faq: FaqItem | null = free
    ? {
        q: "Is Socrate free?",
        a: `Socrate is free to start: the Free plan includes ${allowanceSentence(free)}, with no card required.${paid ? ` ${paid} raise those limits.` : ""}`,
      }
    : null;
  return {
    goodToKnow: [uploads, freeLine, paidLine].filter((line): line is string => !!line),
    faq,
    freeCell: free ? `Yes: ${allowanceSentence(free)}` : "Yes",
    pricesCell: paid ? `${paid}; INR, no auto-renew` : "Free only",
  };
}

/** The FAQ as rendered — the page's own questions plus the shared one. Also feeds the FAQPage markup. */
export function landingFaqs(view: Pick<LandingView, "faqs">, plans: SitePlan[]): FaqItem[] {
  const { faq } = sharedFacts(plans);
  return faq ? [...view.faqs, faq] : view.faqs;
}

function ComparisonTable({ comparison, cells }: { comparison: Comparison; cells: { free: string; prices: string } }) {
  const sources = comparison.rows
    .map((row) => row.source)
    .filter((source, i, all) => all.findIndex((s) => s.url === source.url) === i);
  const columnLabel = comparison.columnLabel ?? comparison.competitor;
  const socrateCell = (value: string) =>
    value === FREE_ALLOWANCE ? cells.free : value === PLAN_PRICES ? cells.prices : value;

  return (
    <div>
      <table className="w-full border-collapse text-left text-small max-md:block">
        <caption className="sr-only">Socrate and {comparison.competitor}, compared</caption>
        <thead className="max-md:hidden">
          <tr className="border-b border-line-strong">
            <th scope="col" className="py-3 pr-4 font-medium text-ink-muted">&nbsp;</th>
            <th scope="col" className="py-3 pr-4 font-medium text-ink">Socrate</th>
            <th scope="col" className="py-3 font-medium text-ink">{columnLabel}</th>
          </tr>
        </thead>
        <tbody className="max-md:block">
          {comparison.rows.map((row) => (
            <tr key={row.label} className="border-b border-line align-top max-md:block max-md:py-4">
              <th scope="row" className="py-3 pr-4 font-medium text-ink max-md:block max-md:py-0 md:w-[26%]">
                {row.label}
              </th>
              <td className="py-3 pr-4 text-ink-soft max-md:block max-md:pb-0 max-md:pt-2">
                <span className="font-medium text-ink md:hidden">Socrate: </span>
                {socrateCell(row.socrate)}
              </td>
              <td className="py-3 text-ink-soft max-md:block max-md:pb-0 max-md:pt-1">
                <span className="font-medium text-ink md:hidden">{columnLabel}: </span>
                {row.them}{" "}
                <a
                  href={row.source.url}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="whitespace-nowrap text-xs text-ink-muted underline decoration-[#c9c3b6] underline-offset-[3px] hover:text-ink"
                >
                  (source)
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs leading-relaxed text-ink-muted">
        Last checked: {formatDate(comparison.lastChecked)}. {comparison.competitor}&apos;s details are
        from its own pages:{" "}
        {sources.map((source, i) => (
          <span key={source.url}>
            {i > 0 ? ", " : null}
            <a
              href={source.url}
              rel="noopener noreferrer"
              target="_blank"
              className="underline decoration-[#c9c3b6] underline-offset-[3px] hover:text-ink"
            >
              {source.label}
            </a>
          </span>
        ))}
        .
      </p>
    </div>
  );
}

function PointList({ points }: { points: string[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {points.map((point) => (
        <li key={point} className={`${prose} flex gap-2.5 before:text-ink-muted before:content-['·']`}>
          {point}
        </li>
      ))}
    </ul>
  );
}

export function LandingPage({ view, plans }: { view: LandingView; plans: SitePlan[] }) {
  const facts = sharedFacts(plans);
  const faqs = landingFaqs(view, plans);
  const signupHref = `${SITE.signupPath}&utm_source=site&utm_medium=landing&utm_campaign=${encodeURIComponent(view.campaign)}`;

  return (
    <>
      <JsonLd
        data={landingJsonLd({
          path: view.path,
          title: view.title,
          description: view.description,
          lastReviewed: view.lastReviewed,
          trail: view.trail,
          faqs,
        })}
      />
      <Section>
        <Container>
          <PageHeader
            trail={view.trail}
            title={view.h1}
            lede={view.answer}
            className="pb-[clamp(1.75rem,3.5vw,2.5rem)]"
          />
          <div className="flex flex-col items-start gap-3 pb-[clamp(2.5rem,5vw,3.75rem)]">
            <Button size="lg" className="h-[50px] rounded-lg px-[26px] text-[15px] tracking-[-0.008em]" asChild>
              <Link href={signupHref}>
                Start free
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <p className="text-xs text-ink-muted">{freeTierNote(plans)}</p>
          </div>

          <div className="border-b border-line-strong">
            <Row title="Overview" id="overview">
              {view.intro.map((paragraph) => (
                <p key={paragraph} className={prose}>
                  {paragraph}
                </p>
              ))}
            </Row>

            {view.comparison ? (
              <Row title={`Socrate and ${view.comparison.competitor}, side by side`} id="comparison">
                <ComparisonTable
                  comparison={view.comparison}
                  cells={{ free: facts.freeCell, prices: facts.pricesCell }}
                />
              </Row>
            ) : null}

            <Row title="How it works" id="how-it-works">
              <ol className="flex flex-col gap-4">
                {view.steps.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <MonoLabel as="span" className="pt-1 text-ink-muted">
                      {String(i + 1).padStart(2, "0")}
                    </MonoLabel>
                    <div>
                      <h3 className="font-medium text-ink">{step.title}</h3>
                      <p className={`${prose} mt-1`}>{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Row>

            <Row title="What you can do with it" id="what-you-can-do">
              <ul className="flex flex-col gap-4">
                {view.canDo.map((item) => (
                  <li key={item.title}>
                    <h3 className="font-medium text-ink">{item.title}</h3>
                    <p className={`${prose} mt-1`}>{item.body}</p>
                  </li>
                ))}
              </ul>
            </Row>

            {view.plan ? (
              <Row title="A one-week revision plan" id="one-week-plan">
                <ol className="flex flex-col gap-3">
                  {view.plan.map((day) => (
                    <li key={day.day} className={prose}>
                      <span className="font-medium text-ink">{day.day}: </span>
                      {day.body}
                    </li>
                  ))}
                </ol>
              </Row>
            ) : null}

            {view.comparison ? (
              <>
                <Row title={view.comparison.theyFit.heading} id="they-fit">
                  <PointList points={view.comparison.theyFit.points} />
                </Row>
                <Row title={view.comparison.weFit.heading} id="we-fit">
                  <PointList points={view.comparison.weFit.points} />
                </Row>
              </>
            ) : null}

            {view.sections?.map((section, i) => (
              <Row key={section.heading} title={section.heading} id={`section-${i + 1}`}>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className={prose}>
                    {paragraph}
                  </p>
                ))}
                {section.links && section.links.length > 0 ? (
                  <ul className="flex flex-col gap-2">
                    {section.links.map((link) => (
                      <li key={link.href} className={prose}>
                        <TextLink href={link.href}>{link.label}</TextLink>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Row>
            ))}

            <Row title="Good to know" id="good-to-know">
              <PointList points={[...view.goodToKnow, ...facts.goodToKnow]} />
            </Row>

            <Row title="Questions" id="questions">
              <FaqList items={faqs} />
            </Row>

            <Row title="Related" id="related">
              <ul className="flex flex-col gap-2">
                {view.related.map((link) => (
                  <li key={link.href} className={prose}>
                    <TextLink href={link.href}>{link.label}</TextLink>
                  </li>
                ))}
              </ul>
            </Row>
          </div>

          <p className="mt-5 text-xs text-ink-muted">Last reviewed: {formatDate(view.lastReviewed)}</p>
        </Container>
      </Section>
      <CtaBand
        action={{ label: "Start free", href: signupHref }}
        note="Free to start. No card required."
      />
    </>
  );
}
