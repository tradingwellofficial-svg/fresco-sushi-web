import { useState } from 'react';
import { Instagram, MapPin, ShoppingBag } from 'lucide-react';
import { BUSINESS } from './data/config';
import { useCart } from './context/CartContext';
import { useFlow } from './context/FlowContext';
import { cartSignature, logCancellation, newFolio, STAGES } from './flow/orderFlow';
import { money } from './utils/format';
import Menu from './components/Menu';
import CartPanel from './components/CartPanel';
import CustomerForm from './components/CustomerForm';
import FAQ from './components/FAQ';
import Chatbot from './components/Chatbot';
import { CancelDialog, CancelledScreen, ConsultScreen, FinalScreen, PaymentScreen } from './components/FlowScreens';

function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#659B28" />
      <path d="M18 44c0-14 10-24 28-26-1 16-9 28-28 26z" fill="#1D421E" />
      <path d="M18 44c6-8 14-14 22-18" stroke="#D4E157" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function App() {
  const cart = useCart();
  const { flow, dispatch: flowDispatch } = useFlow();
  const [cartOpen, setCartOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [client, setClient] = useState(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  // Estado 1 -> 2: congela el pedido, genera el folio y pasa a la pantalla de consulta por WhatsApp.
  const startConsult = (f) => {
    setClient(f);
    flowDispatch({
      type: 'START_CONSULT',
      folio: newFolio(),
      sig: cartSignature(cart.items, cart.service),
      snapshot: {
        client: { name: f.name, doc: `${f.prefix}-${f.doc}`, phone: f.phone },
        service: { ...cart.service },
        items: cart.items.map((i) => ({ ...i })),
        totals: { ...cart.totals },
      },
    });
    setFormOpen(false); setCartOpen(false);
    window.scrollTo({ top: 0 });
  };

  const editOrder = () => {
    flowDispatch({ type: 'BACK_TO_DRAFT', notice: 'Puedes editar tu pedido. Para confirmar deberás consultar a WhatsApp de nuevo.' });
    setCartOpen(true);
  };

  const cancelOrder = (reason, detail) => {
    const at = new Date().toISOString();
    logCancellation({ folio: flow.folio, orderNumber: flow.order?.number || null, stage: flow.stage, reason, detail, at });
    flowDispatch({ type: 'CANCEL', reason, detail, at });
    setCancelOpen(false);
    window.scrollTo({ top: 0 });
  };

  const newOrder = () => {
    cart.dispatch({ type: 'CLEAR' });
    flowDispatch({ type: 'RESET' });
    setClient(null);
  };

  const dialog = cancelOpen && <CancelDialog flow={flow} onConfirm={cancelOrder} onClose={() => setCancelOpen(false)} />;

  if (flow.stage === STAGES.PENDING)
    return <><ConsultScreen flow={flow} dispatch={flowDispatch} onEdit={editOrder} onCancel={() => setCancelOpen(true)} />{dialog}</>;
  if (flow.stage === STAGES.FINAL)
    return <><FinalScreen flow={flow} dispatch={flowDispatch} onEdit={editOrder} onCancel={() => setCancelOpen(true)} />{dialog}</>;
  if (flow.stage === STAGES.PAYMENT)
    return <><PaymentScreen flow={flow} onCancel={() => setCancelOpen(true)} />{dialog}</>;
  if (flow.stage === STAGES.CANCELLED)
    return <CancelledScreen flow={flow} onNew={newOrder} />;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-brand-dark/10 bg-brand-cream/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <a href="#top" className="flex items-center gap-2 font-display font-extrabold"><Logo /> Fresco</a>
          <nav className="flex items-center gap-4 text-sm font-semibold">
            <a href="#menu">Carta</a><a href="#faq">Preguntas</a>
            <a href={BUSINESS.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="bg-brand-dark text-white">
          <div className="mx-auto max-w-5xl px-4 py-12">
            <h1 className="max-w-xl text-4xl font-extrabold leading-tight">{BUSINESS.slogan}</h1>
            <p className="mt-3 max-w-md text-base text-white/80">Sushi y ensaladas en Barquisimeto. Arma tu pedido, confírmalo con nosotros por WhatsApp y paga sin sorpresas.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href="#menu" className="btn bg-brand-lime text-brand-dark">Ver la carta</a>
              <button className="btn border border-white/30 text-white" onClick={() => setCartOpen(true)}>Ver mi pedido</button>
            </div>
            <p className="mt-6 flex items-start gap-2 text-sm text-white/70"><MapPin size={16} className="mt-0.5 shrink-0" /> {BUSINESS.addressShort}</p>
          </div>
        </section>

        <Menu />
        <FAQ />
      </main>

      <footer className="border-t border-brand-dark/10 bg-white px-4 py-8 pb-28 text-center text-sm">
        <p className="font-bold">{BUSINESS.name}</p>
        <p className="text-brand-dark/70">{BUSINESS.address}</p>
        <p className="mt-1"><a className="underline" href={`https://wa.me/${BUSINESS.whatsapp}`}>WhatsApp {BUSINESS.phoneDisplay}</a>, <a className="underline" href={BUSINESS.instagramUrl}>{BUSINESS.instagram}</a></p>
      </footer>

      {cart.count > 0 && !cartOpen && (
        <button onClick={() => setCartOpen(true)} className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md items-center justify-between rounded-2xl bg-brand px-5 py-4 text-white shadow-xl">
          <span className="flex items-center gap-2 font-bold"><ShoppingBag size={18} /> {cart.count} en tu pedido</span>
          <span className="font-extrabold">{money(cart.totals.total)}</span>
        </button>
      )}

      <Chatbot raised={cart.count > 0} />
      <CartPanel open={cartOpen} onClose={() => setCartOpen(false)} onConfirm={() => setFormOpen(true)} />
      {formOpen && <CustomerForm initial={client} onSubmit={startConsult} onClose={() => setFormOpen(false)} />}
    </>
  );
}
