"use client";
import { FormEvent, ReactNode, useRef, useState } from "react";
import { Building2, CalendarDays, Clock3, FileText, Mail, MessageSquare, Phone, UserRound } from "lucide-react";
import Link from "next/link";

export type RequestFormKind = "consulta" | "diligencia" | "institucional" | "contacto";

type ContactValues = { nome: string; email: string; telefone: string };

export default function RequestForm({ kind }: { kind: RequestFormKind }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const FieldIcon = ({ type }: { type: "person" | "email" | "phone" | "building" | "calendar" | "clock" | "document" | "message" }) => {
    const icons = { person: UserRound, email: Mail, phone: Phone, building: Building2, calendar: CalendarDays, clock: Clock3, document: FileText, message: MessageSquare };
    const Icon = icons[type];
    return <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#B69A62]" strokeWidth={1.4} />;
  };

  const field = (label: string, type: Parameters<typeof FieldIcon>[0]["type"], control: ReactNode, className = "") => (
    <label className={`field ${className}`}>
      {label}
      <span className="form-field-control relative block">{control && <FieldIcon type={type} />}{control}</span>
    </label>
  );

  const contactFields = (values?: Partial<ContactValues>) => (
    <>
      <div>{field("Nome *", "person", <input required name="nome" defaultValue={values?.nome} autoComplete="name" />)}</div>
      <div>{field("Correio electrónico", "email", <input type="email" name="email" defaultValue={values?.email} autoComplete="email" />)}</div>
      <div>{field("Telefone ou WhatsApp", "phone", <input name="telefone" defaultValue={values?.telefone} autoComplete="tel" />)}</div>
      <p className="sm:col-span-2 -mt-2 text-sm leading-6 text-slate-600">Indique o seu número de telefone ou o seu endereço de correio electrónico para podermos responder.</p>
    </>
  );

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const telefone = String(data.get("telefone") || "").trim();

    if (!form.checkValidity()) {
      setError("Verifique os campos assinalados.");
      form.reportValidity();
      return;
    }

    if (!email && !telefone) {
      setError("Indique o seu número de telefone ou o seu endereço de correio electrónico para podermos responder.");
      const contact = form.querySelector<HTMLInputElement>('[name="email"]');
      contact?.focus();
      return;
    }

    const recipient = kind === "consulta" ? "consultas@nhampule.com" : "geral@nhampule.com";
    const subject = kind === "consulta"
      ? "Pedido de consulta — NHAMPULE"
      : kind === "diligencia"
        ? "Pedido de diligência — NHAMPULE"
        : kind === "institucional"
          ? "Pedido institucional — NHAMPULE"
          : "Mensagem de contacto — NHAMPULE";

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(data.entries()),
          _subject: subject,
          _replyto: email || undefined,
          _template: "table",
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.success === false) throw new Error("submit_failed");
      setSubmitted(true);
    } catch {
      setError("Não foi possível confirmar o envio\n\nVerifique os dados indicados. Se a dificuldade persistir, contacte-nos para confirmar se o pedido chegou antes de o reenviar.\n\ngeral@nhampule.com");
    }
  }

  function scrollToForm() {
    document.getElementById("pedido-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (submitted) {
    const success = kind === "contacto"
      ? <> <strong>Pedido recebido</strong><br /><br />Recebemos a sua mensagem. Entraremos em contacto pelo meio indicado. A marcação ou a aceitação do assunto dependem de confirmação do escritório.</>
      : kind === "diligencia"
        ? <>Pedido recebido. O escritório entrará em contacto para confirmar os próximos passos.</>
        : kind === "consulta"
          ? <>Pedido recebido. O escritório entrará em contacto para confirmar a data, a hora e a forma de atendimento.</>
          : <>Pedido recebido. O escritório entrará em contacto para confirmar os próximos passos.</>;
    return <div className="border border-[#B69A62]/40 bg-white p-8 md:p-10"><p className="text-sm leading-7 text-[#172B46]">{success}</p></div>;
  }

  return (
    <>
      {kind !== "institucional" && (
        <button type="button" onClick={scrollToForm} className="mx-auto mb-8 flex flex-col items-center gap-2 text-[#172B46]" aria-label="Role para baixo até ao formulário">
          <svg className="h-12 w-12 text-[#B69A62] motion-safe:animate-[scrollHint_2.2s_ease-in-out_infinite]" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1.3" />
            <path d="M24 15v17m0 0-6-6m6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-xs text-[#172B46]">Role para baixo</span>
        </button>
      )}

      <form ref={formRef} id="pedido-form" onSubmit={submit} className="bg-white p-7 md:p-10">
        <div className="grid gap-5 sm:grid-cols-2">
          {kind === "consulta" ? <>
            <div className="sm:col-span-2 scroll-mt-24" id="primeiro-campo">{field("Tema da consulta *", "document", <textarea required name="tema" rows={4} className="resize-y" placeholder="Descreva a questão em poucas palavras, sem identificar as outras pessoas envolvidas." />)}</div>
            {contactFields()}
            {field("Como prefere ser atendido?", "message", <select name="atendimento"><option>Presencialmente, em Maputo</option><option>Por videoconferência</option><option>Sem preferência</option></select>)}
            <div className="sm:col-span-2">
              <label className="field">Quando está disponível?</label>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>{field("Data preferida", "calendar", <input type="date" name="data" />)}</div>
                <div>{field("Período preferido", "clock", <select name="periodo"><option>Manhã</option><option>Tarde</option><option>Horário a combinar</option></select>)}</div>
              </div>
              <p className="mt-3 text-sm text-slate-600">As horas indicadas correspondem à hora de Maputo.</p>
            </div>
            <div className="sm:col-span-2 text-sm leading-7 text-slate-600">
              <span>Antes de enviar o seu pedido, consulte a <Link href="/politica-de-privacidade" className="underline underline-offset-4">Política de Privacidade</Link>. Nesta fase, evite incluir documentos, dados de terceiros ou informações de natureza reservada.</span>
            </div>
          </> : kind === "diligencia" ? <>
            <div className="sm:col-span-2 scroll-mt-24" id="primeiro-campo">{field("Qual é a diligência pretendida? *", "document", <textarea required name="diligencia" rows={4} placeholder="Por exemplo, obter uma certidão predial ou acompanhar um pedido de registo." />)}</div>
            {contactFields()}
            <div><label className="field">Onde deve ser tratada?</label><div className="form-field-control relative block"><FieldIcon type="building" /><input name="entidade" placeholder="Entidade ou serviço, se conhecido" /></div></div>
            {field("Localidade", "building", <input name="localidade" />)}
            <div className="sm:col-span-2">{field("Já iniciou o procedimento?", "document", <select name="fase"><option>Ainda não</option><option>Sim, aguardo resposta</option><option>Recebi um pedido de correcção ou de documentos</option></select>)}</div>
            <div className="sm:col-span-2 text-sm leading-7 text-slate-600"><Link href="/politica-de-privacidade" className="underline underline-offset-4">Política de Privacidade</Link><p className="mt-3">Antes de enviar, evite nomes de terceiros, números de identificação, dados bancários, processos completos e outros dados reservados. Se forem necessários documentos, combinaremos consigo o meio de envio.</p></div>
          </> : kind === "institucional" ? <>
            <div className="sm:col-span-2">{field("Entidade requerente", "building", <input name="entidade" required placeholder="Nome da empresa ou instituição *" />)}</div>
            <div className="sm:col-span-2">{field("Nome *", "person", <input required name="nome" autoComplete="name" />)}</div>
            {field("Departamento ou área requerente", "building", <input name="departamento" />)}
            {field("Função de quem apresenta o pedido", "person", <input name="funcao" />)}
            {field("Correio electrónico", "email", <input type="email" name="email" autoComplete="email" />)}
            {field("Telefone ou WhatsApp", "phone", <input name="telefone" autoComplete="tel" />)}
            <p className="sm:col-span-2 -mt-2 text-sm leading-6 text-slate-600">Indique o nome e pelo menos um contacto da pessoa que deverá receber a resposta.</p>
            <div className="sm:col-span-2">{field("Tipo de acompanhamento", "document", <select name="tipo"><option>Diligência pontual</option><option>Acompanhamento regular por avença</option><option>A definir em conjunto</option></select>)}</div>
            <div className="sm:col-span-2">{field("Resultado pretendido *", "message", <textarea required name="resultado" rows={5} placeholder="Por exemplo, confirmar o estado de um registo de garantia ou preparar a documentação de uma deliberação social." />)}<p className="mt-3 text-sm text-slate-600">Reserve os dados de clientes, trabalhadores e operações para o canal que vier a ser acordado com o escritório.</p></div>
            <div className="sm:col-span-2 text-sm leading-7 text-slate-600"><Link href="/politica-de-privacidade" className="underline underline-offset-4">Política de Privacidade</Link><p className="mt-3">Antes de enviar, evite nomes de terceiros, números de identificação, dados bancários, processos completos e outros dados reservados. Se forem necessários documentos, combinaremos consigo o meio de envio.</p></div>
          </> : <>
            <div>{field("Nome *", "person", <input required name="nome" autoComplete="name" />)}</div>
            <div>{field("Correio electrónico", "email", <input type="email" name="email" autoComplete="email" />)}</div>
            <div>{field("Telefone ou WhatsApp", "phone", <input name="telefone" autoComplete="tel" />)}</div>
            <p className="sm:col-span-2 -mt-2 text-sm leading-6 text-slate-600">Indique o seu número de telefone ou o seu endereço de correio electrónico para podermos responder.</p>
            <div className="sm:col-span-2">{field("Assunto *", "document", <input required name="assunto" />)}</div>
            <div className="sm:col-span-2">{field("Mensagem breve *", "message", <textarea required name="mensagem" rows={5} placeholder="Se não souber em que área se enquadra a sua questão, descreva-a em poucas palavras." />)}</div>
            <div className="sm:col-span-2">
              <p className="border-l-2 border-[#B69A62] pl-4 text-sm leading-7 text-slate-600">Antes de enviar</p>
              <p className="mt-3 text-sm leading-7 text-slate-600">Se recebeu uma notificação, indique a data em que a recebeu e o prazo que dela consta. O envio deste formulário não suspende prazos nem assegura uma intervenção urgente.</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">{field("Data da notificação, se aplicável", "calendar", <input type="date" name="dataNotificacao" />)}{field("Prazo indicado, se conhecido", "clock", <input name="prazo" />)}</div>
              <p className="mt-5 text-sm leading-7 text-slate-600">Nesta fase, evite nomes de terceiros, números de identificação ou de contas bancárias e factos reservados. Se forem necessários documentos, combinaremos consigo o meio de envio.</p>
            </div>
          </>}
        </div>

        {kind === "contacto" && <label className="mt-7 flex items-start gap-3 text-sm leading-6 text-slate-600"><input required type="checkbox" name="privacidade" className="mt-1 h-4 w-4 accent-[#172B46]" /><span>Li a <Link href="/politica-de-privacidade" className="underline underline-offset-4">Política de Privacidade</Link> e autorizo a utilização dos dados indicados para análise e resposta ao meu pedido. *</span></label>}

        {kind !== "contacto" && <label className="mt-7 flex items-start gap-3 text-sm leading-6 text-slate-600"><input required type="checkbox" name="privacidade" className="mt-1 h-4 w-4 accent-[#172B46]" /><span>Li a <Link href="/politica-de-privacidade" className="underline underline-offset-4">Política de Privacidade</Link> e autorizo a utilização dos dados indicados para análise e resposta ao meu pedido. *</span></label>}

        {error && <p role="alert" className="mt-5 whitespace-pre-line text-sm text-red-700">{error}</p>}

        <button type="submit" className="mt-8 inline-flex bg-[#172B46] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#B69A62] hover:text-[#172B46]">
          {kind === "consulta" ? "Enviar pedido de consulta" : kind === "diligencia" ? "Enviar pedido de diligência" : kind === "institucional" ? "Enviar pedido institucional" : "Enviar mensagem"}
        </button>
      </form>
    </>
  );
}
