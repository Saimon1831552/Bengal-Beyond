import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import FaqAccordion from "@/components/public/FaqAccordion";
import { buildMetadata } from "@/lib/seo";
import { faqJsonLd } from "@/lib/jsonld";
import { getFaqs } from "@/services/content";

export const revalidate = 300;

export const metadata = buildMetadata({
  title: "Frequently Asked Questions — Bookings, Permits & Tours",
  description:
    "Answers to common questions about Bangladesh tour bookings, Sundarbans forest permits, Chittagong Hill Tracts clearances, payments, and private departures.",
  path: "/faqs",
});

export default async function FaqsPage() {
  const faqs = await getFaqs();
  const schemaItems = faqs
    .filter((f) => f.question && f.answer)
    .map((f) => ({ q: f.question, a: f.answer }));

  return (
    <Container as="main" className="py-12">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "FAQs", path: "/faqs" },
        ]}
      />
      <div className="mt-4 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">Help Center</p>
        <h1 className="mt-2 font-display text-4xl text-primary">Frequently asked questions</h1>
        <p className="mt-2 text-sm text-muted">
          Everything you need to know about bookings, permits, payments, and private tours.
        </p>
      </div>

      <FaqAccordion faqs={faqs} />
      {schemaItems.length > 0 && <JsonLd data={faqJsonLd(schemaItems)} />}
    </Container>
  );
}