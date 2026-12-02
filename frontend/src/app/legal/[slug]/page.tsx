import { notFound } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { legalDocuments } from "./content";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const doc = legalDocuments[slug];
  return doc
    ? { title: `${doc.title} | Gathoni Mwai`, description: doc.description }
    : { title: "Page not found" };
}

export default async function LegalPage({ params }: Params) {
  const { slug } = await params;
  const doc = legalDocuments[slug];

  if (!doc) {
    notFound();
  }

  const { title, description, icon: Icon, draft, lastUpdated, sections } = doc;

  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="max-w-3xl mx-auto px-6">
        <Link href="/">
          <Button variant="ghost" className="mb-10 h-10 px-0 hover:bg-transparent text-brand text-[13px] font-bold flex items-center gap-2">
            <ArrowLeft size={16} /> Back to home
          </Button>
        </Link>

        <header className="mb-10">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 text-brand flex items-center justify-center mb-6">
            <Icon size={26} aria-hidden="true" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-4">{title}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-4">{description}</p>
          <p className="text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
        </header>

        {draft && (
          <div role="note" className="mb-10 flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Draft.</strong> This document is still being finalised. Highlighted items are being confirmed,
              and the text has not yet been reviewed by a lawyer.
            </p>
          </div>
        )}

        <nav aria-label="On this page" className="mb-12 rounded-2xl border border-border bg-muted/30 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">On this page</p>
          <ol className="grid gap-1.5 sm:grid-cols-2 text-sm">
            {sections.map((section, i) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-foreground/80 hover:text-brand transition-colors">
                  {i + 1}. {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-12">
          {sections.map((section, i) => (
            <section key={section.id} id={section.id} className="scroll-mt-32">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                {i + 1}. {section.heading}
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-foreground/80 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_strong]:text-foreground">
                {section.body}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-16 pt-8 border-t border-border text-sm text-muted-foreground">
          Questions about this page? <Link href="/contact" className="font-semibold text-brand underline underline-offset-4 hover:no-underline">Contact us</Link>.
        </p>
      </div>
    </div>
  );
}
