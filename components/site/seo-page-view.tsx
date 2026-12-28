import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/site/cta-band";
import { JsonLd } from "@/components/site/json-ld";
import { Container, MonoLabel, PageHeader, Section, TextLink } from "@/components/site/primitives";
import { seoPageJsonLd } from "@/lib/seo";
import { type SeoPage, type SeoSection, seoPagePath, withoutTodos } from "@/lib/seo-pages";
import { SITE } from "@/site.config";

/**
 * An exam page, the exam hub or a comparison page from the content model
 * (lib/seo-pages.ts). Server-rendered, no client JavaScript of its own: the
 * FAQ is plain headings and paragraphs, so every word is in the HTML and
 * nothing shifts when the page loads. No plan facts are rendered here — the
 * page links to /pricing instead.
 */

const prose = "text-base leading-[1.7] text-pretty text-ink-soft";
const external = "underline decoration-[#c9c3b6] underline-offset-[3px] hover:text-ink";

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

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function SectionBody({ section }: { section: SeoSection }) {
  return (
    <>
      {section.body.map((paragraph) => (
        <p key={paragraph} className={prose}>
          {paragraph}
        </p>
      ))}
      {section.list ? (
        <ul className="flex flex-col gap-2.5">
          {section.list.map((item) => (
            <li key={item} className={`${prose} flex gap-2.5 before:text-ink-muted before:content-['·']`}>
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      {section.days ? (
        <ol className="flex flex-col gap-3">
          {section.days.map((day) => (
            <li key={day.label} className={prose}>
              <span className="font-medium text-ink">{day.label}: </span>
              {day.text}
            </li>
          ))}
        </ol>
      ) : null}
      {section.table ? (
        <table className="w-full border-collapse text-left text-small max-md:block">
          <caption className="sr-only">Socrate and {section.table.competitor}, compared</caption>
          <thead className="max-md:hidden">
            <tr className="border-b border-line-strong">
              <th scope="col" className="py-3 pr-4 font-medium text-ink-muted">
                <span className="sr-only">Feature</span>
              </th>
              <th scope="col" className="py-3 pr-4 font-medium text-ink">Socrate</th>
              <th scope="col" className="py-3 font-medium text-ink">{section.table.competitor}</th>
            </tr>
          </thead>
          <tbody className="max-md:block">
            {section.table.rows.map((row) => (
              <tr key={row.label} className="border-b border-line align-top max-md:block max-md:py-4">
                <th scope="row" className="py-3 pr-4 font-medium text-ink max-md:block max-md:py-0 md:w-[26%]">
                  {row.label}
                </th>
                <td className="py-3 pr-4 text-ink-soft max-md:block max-md:pb-0 max-md:pt-2">
                  <span className="font-medium text-ink md:hidden">Socrate: </span>
                  {row.socrate}
                </td>
                <td className="py-3 text-ink-soft max-md:block max-md:pb-0 max-md:pt-1">
                  <span className="font-medium text-ink md:hidden">{section.table!.competitor}: </span>
                  {row.them}
                  {row.source ? (
                    <>
                      {" "}
                      <a
                        href={row.source}
                        rel="noopener noreferrer"
                        target="_blank"
                        className={`whitespace-nowrap text-xs text-ink-muted ${external}`}
                      >
                        (source<span className="sr-only">: {section.table!.competitor}&apos;s page</span>)
                      </a>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </>
  );
}

export function SeoPageView({
  page: content,
  trail,
  eyebrow,
  listing,
  related,
  examLinks,
}: {
  page: SeoPage;
  /** Breadcrumbs after Home, ending with this page. */
  trail: { name: string; path: string }[];
  eyebrow: string;
  /** The hub's list of published exam pages. */
  listing?: SeoPage[];
  /** Published related pages and the study-tool link, resolved by the route. */
  related: { label: string; href: string }[];
  /** Published exam pages, for a comparison page's "exam guides" mention. */
  examLinks?: { label: string; href: string }[];
}) {
  // A draft's open TODO(founder) notes are for whoever is writing it.
  const page = process.env.NODE_ENV === "development" ? content : withoutTodos(content);
  const path = seoPagePath(page);
  const signupHref = `${SITE.signupPath}&utm_source=site&utm_medium=seo-page&utm_campaign=${encodeURIComponent(page.slug)}`;
  const faqs = page.faqs ?? [];

  return (
    <>
      <JsonLd
        data={seoPageJsonLd({
          path,
          kind: page.kind,
          title: page.h1,
          description: page.description,
          lastReviewed: page.lastReviewed,
          trail,
          faqs,
          mentions: listing?.map((item) => ({ name: item.h1, path: seoPagePath(item) })),
        })}
      />
      <Section>
        <Container>
          <PageHeader eyebrow={eyebrow} title={page.h1} lede={page.intro} className="pb-[clamp(1.75rem,3.5vw,2.5rem)]" />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pb-[clamp(2.5rem,5vw,3.75rem)]">
            <Button size="lg" className="h-[50px] rounded-lg px-[26px] text-[15px] tracking-[-0.008em]" asChild>
              <Link href={signupHref}>
                Start free
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <TextLink href="/pricing" className="text-small">
              See current plans
            </TextLink>
          </div>

          <div className="border-b border-line-strong">
            {listing ? (
              <Row title="Exam guides" id="exam-guides">
                <ul className="border-t border-line-strong">
                  {listing.map((item) => (
                    <li key={item.slug} className="border-b border-line-strong">
                      <Link
                        href={seoPagePath(item)}
                        className="group flex items-center justify-between gap-6 py-5 text-ink"
                      >
                        <span>
                          <span className="block text-title">{item.h1}</span>
                          <span className="mt-1.5 block text-small text-ink-soft">{item.description}</span>
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ease-calm group-hover:translate-x-1"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Row>
            ) : null}

            {page.sections.map((section, i) => (
              <Row key={section.heading} title={section.heading} id={`section-${i + 1}`}>
                <SectionBody section={section} />
                {section.examLinks && examLinks && examLinks.length > 0 ? (
                  <ul className="flex flex-col gap-2">
                    {examLinks.map((link) => (
                      <li key={link.href} className={prose}>
                        <TextLink href={link.href}>{link.label}</TextLink>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Row>
            ))}

            {faqs.length > 0 ? (
              <Row title="Questions" id="questions">
                <div className="flex flex-col gap-6">
                  {faqs.map((faq) => (
                    <div key={faq.q}>
                      <h3 className="font-medium text-ink">{faq.q}</h3>
                      <p className={`${prose} mt-1.5`}>{faq.a}</p>
                    </div>
                  ))}
                </div>
              </Row>
            ) : null}

            {page.sources && page.sources.length > 0 ? (
              <Row title="Sources" id="sources">
                <p className={prose}>
                  {page.kind === "comparison"
                    ? "Every claim about the other product comes from its own pages, checked on the dates below. Prices and features change, so check them there too."
                    : "Exam facts on this page come from these pages, checked on the dates below. Dates, syllabi and rules change, so check the current year's pages before you rely on them. Socrate isn't affiliated with any exam body or university."}
                </p>
                <ul className="flex flex-col gap-2">
                  {page.sources.map((source) => (
                    <li key={source.url} className="text-small text-ink-soft">
                      <a href={source.url} rel="noopener noreferrer" target="_blank" className={external}>
                        {source.label}
                      </a>{" "}
                      <span className="text-ink-muted">— checked {formatDate(source.checkedOn)}</span>
                    </li>
                  ))}
                </ul>
              </Row>
            ) : null}

            <Row title="Related" id="related">
              <ul className="flex flex-col gap-2">
                {related.map((link) => (
                  <li key={link.href} className={prose}>
                    <TextLink href={link.href}>{link.label}</TextLink>
                  </li>
                ))}
              </ul>
            </Row>
          </div>

          <p className="mt-5 text-xs text-ink-muted">Last reviewed: {formatDate(page.lastReviewed)}</p>
        </Container>
      </Section>
      <CtaBand action={{ label: "Start free", href: signupHref }} note="Free to start. No card required." />
    </>
  );
}
