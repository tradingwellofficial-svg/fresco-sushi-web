import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ as ITEMS } from '../data/faqData';

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-10">
      <h2 className="text-2xl font-extrabold">Preguntas frecuentes</h2>
      <div className="mt-4 divide-y divide-brand-dark/10 rounded-2xl border border-brand-dark/10 bg-white">
        {ITEMS.map((it, i) => (
          <div key={it.q}>
            <button className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              {it.q}<ChevronDown size={18} className={`shrink-0 transition ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <p id={`faq-${i}`} className="px-4 pb-4 text-sm text-brand-dark/80">{it.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
