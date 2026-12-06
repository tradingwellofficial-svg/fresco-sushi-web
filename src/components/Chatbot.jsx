import { useEffect, useRef, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import { askFresco, QUICK_QUESTIONS } from '../utils/ai';

export default function Chatbot({ raised }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: '¡Hola! Soy Fresco AI. Te ayudo con la carta, ingredientes, precios, delivery y pagos.' }]);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, open]);

  const send = async (text) => {
    const t = text.trim();
    if (!t || busy) return;
    const next = [...msgs, { role: 'user', content: t }];
    setMsgs(next); setInput(''); setBusy(true);
    const reply = await askFresco(next.filter((m, i) => i > 0));
    setMsgs([...next, { role: 'assistant', content: reply }]); setBusy(false);
  };

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Abrir asistente Fresco AI"
          className={`fixed left-4 z-40 flex items-center gap-2 rounded-full bg-brand-dark px-4 py-3 text-sm font-bold text-white shadow-lg ${raised ? 'bottom-24' : 'bottom-5'}`}>
          <Bot size={18} /> Fresco AI
        </button>
      )}
      {open && (
        <div className="fixed inset-x-3 bottom-3 z-50 flex h-[70vh] max-w-sm flex-col overflow-hidden rounded-2xl border border-brand-dark/20 bg-white shadow-2xl sm:left-4 sm:inset-x-auto sm:w-96" role="dialog" aria-label="Asistente Fresco AI">
          <header className="flex items-center justify-between bg-brand-dark px-4 py-3 text-white">
            <span className="flex items-center gap-2 font-bold"><Bot size={18} /> Fresco AI</span>
            <button aria-label="Cerrar asistente" onClick={() => setOpen(false)}><X size={18} /></button>
          </header>
          <div className="flex-1 space-y-2 overflow-y-auto p-3" aria-live="polite">
            {msgs.map((m, i) => (
              <p key={i} className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'ml-auto bg-brand text-white' : 'bg-brand-mist'}`}>{m.content}</p>
            ))}
            {busy && <p className="text-xs text-brand-dark/60">Escribiendo...</p>}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_QUESTIONS.map((q) => <button key={q} onClick={() => send(q)} className="rounded-full border border-brand-dark/20 px-3 py-1.5 text-xs font-semibold">{q}</button>)}
              </div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-brand-dark/10 p-2">
            <input className="field" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Escribe tu pregunta" aria-label="Mensaje para Fresco AI" />
            <button className="btn btn-primary !px-3" aria-label="Enviar"><Send size={16} /></button>
          </form>
        </div>
      )}
    </>
  );
}
