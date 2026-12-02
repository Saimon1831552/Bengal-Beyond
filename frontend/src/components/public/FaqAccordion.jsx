"use client";

import { useState } from "react";
import { Empty } from "@/components/account/State";

export default function FaqAccordion({ faqs }) {
  const [openId, setOpenId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");

  if (!faqs?.length) {
    return <div className="mt-8"><Empty>FAQs are being updated. Check back soon!</Empty></div>;
  }

  const categories = ["All", ...new Set(faqs.map((faq) => faq.category))];
  const filtered = faqs.filter((faq) => activeCategory === "All" || faq.category === activeCategory);

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeCategory === category
                ? "bg-primary text-white"
                : "border border-border bg-white text-primary hover:bg-primary/5"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-6 divide-y divide-border rounded-2xl border border-border bg-white">
        {filtered.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id} className="p-5">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-accent">{faq.category}</span>
                  <h2 className="mt-0.5 text-base font-semibold text-primary">{faq.question}</h2>
                </div>
                <span className="text-lg font-bold text-primary">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{faq.answer}</p>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
