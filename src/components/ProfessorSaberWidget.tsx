import { useEffect, useRef, useState } from 'react';
import {
  GraduationCap,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { GradeLevel, Lesson, Subject } from '../types/study';

interface ProfessorSaberWidgetProps {
  authToken: string;
  activeGrade: GradeLevel | null;
  activeSubject: Subject | null;
  activeLesson: Lesson | null;
  onRecordAiInteraction?: (entry: {
    question: string;
    answer: string;
    grade?: number;
    subjectId?: string;
    subjectName?: string;
    lessonId?: string;
    lessonTitle?: string;
  }) => void;
  onSessionExpired: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  answer: string;
  steps?: string[];
  example?: string;
  exercise?: string;
  clarificationOrNotice?: string;
}

export function ProfessorSaberWidget({
  authToken,
  activeGrade,
  activeSubject,
  activeLesson,
  onRecordAiInteraction,
  onSessionExpired,
}: ProfessorSaberWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages, loading, errorMsg]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const contextLabel =
    activeGrade && activeSubject
      ? `${activeGrade.label} · ${activeSubject.name}`
      : activeGrade
        ? `${activeGrade.label} · ${activeGrade.cycleLabel}`
        : '1.ª à 12.ª Classe · Apoio Escolar';

  const greetingText = activeSubject && activeGrade
    ? activeLesson
      ? `Olá! Sou o Professor SABER. Estou a acompanhar o teu estudo de ${activeSubject.name} na ${activeGrade.label} (${activeLesson.title}). Podes pedir uma explicação passo a passo, exemplos práticos, novos exercícios ou correção da tua resposta.`
      : `Olá! Sou o Professor SABER. Estou pronto para ajudar com ${activeSubject.name} da ${activeGrade.label}. Qual é a tua dúvida?`
    : activeGrade
      ? `Olá! Sou o Professor SABER. Vejo que escolheste a ${activeGrade.label}. Pergunta sobre qualquer disciplina ou matéria desta classe.`
      : 'Olá! Sou o Professor SABER. Posso explicar qualquer matéria da 1.ª à 12.ª classe, dar exemplos práticos, resolver dúvidas passo a passo e criar exercícios para praticares.';

  const quickPrompts =
    activeSubject && activeGrade
      ? [
          activeLesson
            ? `Explica "${activeLesson.title}" passo a passo`
            : `Explica os conceitos principais de ${activeSubject.name}`,
          `Dá-me um exemplo prático de ${activeSubject.name} (${activeGrade.label})`,
          `Cria um exercício para eu praticar e depois corrige`,
        ]
      : [
          'Explica uma matéria passo a passo',
          'Dá-me um exemplo prático do dia a dia',
          'Cria um exercício para eu praticar',
        ];

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (trimmed.length < 2 || loading) {
      if (trimmed.length < 2) {
        setErrorMsg('Escreva uma pergunta com pelo menos 2 caracteres.');
      }
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      answer: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setErrorMsg(null);
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 22000);

    try {
      const res = await fetch('/api/ai/professor-saber', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          message: trimmed,
          grade: activeGrade?.grade,
          subjectId: activeSubject?.id,
          lessonId: activeLesson?.id,
          history: messages.slice(-8).map((m) => ({
            role: m.role,
            text: m.answer,
          })),
        }),
      });

      const rawBody = await res.text();
      let data: {
        answer?: string;
        steps?: string[];
        example?: string;
        exercise?: string;
        clarificationOrNotice?: string;
        error?: string;
      } = {};
      try {
        data = JSON.parse(rawBody);
      } catch {
        data = {};
      }

      if (res.status === 401) {
        onSessionExpired();
        return;
      }

      if (!res.ok) {
        setErrorMsg(
          data.error ||
            'O Professor SABER está temporariamente indisponível. Tente novamente dentro de instantes.',
        );
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        answer: data.answer || 'Como posso ajudar com esta matéria?',
        steps: Array.isArray(data.steps) ? data.steps.filter(Boolean) : [],
        example: data.example?.trim() || undefined,
        exercise: data.exercise?.trim() || undefined,
        clarificationOrNotice: data.clarificationOrNotice?.trim() || undefined,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      onRecordAiInteraction?.({
        question: trimmed,
        answer: assistantMsg.answer,
        grade: activeGrade?.grade,
        subjectId: activeSubject?.id,
        subjectName: activeSubject?.name,
        lessonId: activeLesson?.id,
        lessonTitle: activeLesson?.title,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMsg(
          'O pedido demorou demasiado tempo a responder. Tente novamente dentro de alguns instantes.',
        );
      } else {
        setErrorMsg(
          'Não foi possível ligar ao Professor SABER. Verifique a ligação e tente novamente.',
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="professor-saber-window"
            aria-label="Conversa com o Professor SABER"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 right-4 sm:right-5 z-40 flex h-[min(74vh,560px)] w-[calc(100vw-2rem)] sm:w-[400px] flex-col overflow-hidden rounded-xl border border-white/15 bg-[#111114] text-white shadow-2xl"
          >
            {/* Cabeçalho */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#171717] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E52421] text-white">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold leading-tight text-white">
                    Professor SABER
                  </h2>
                  <p className="truncate text-[11px] text-white/75">
                    {contextLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setErrorMsg(null);
                    }}
                    aria-label="Limpar conversa"
                    title="Nova conversa"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Fechar janela do Professor SABER"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Área da conversa */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#0B0B0D]"
            >
              {/* Boas-vindas contextual */}
              <div className="rounded-xl rounded-bl-sm border border-white/12 bg-[#141417] p-3.5 text-sm text-white">
                <p className="text-[11px] font-semibold text-[#FF4D4A]">
                  Professor SABER
                </p>
                <p className="mt-1 leading-relaxed text-white/90">
                  {greetingText}
                </p>
              </div>

              {messages.length === 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-medium text-white/55">
                    Sugestões para começar:
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {quickPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-lg border border-white/12 bg-[#141417] px-3 py-2 text-left text-xs font-medium text-white transition-colors hover:border-[#E52421] hover:text-[#FF4D4A] cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl rounded-br-sm bg-[#E52421] px-3.5 py-2.5 text-sm text-white leading-relaxed">
                      {msg.answer}
                    </div>
                  </div>
                ) : (
                  <div
                    key={msg.id}
                    className="rounded-xl rounded-bl-sm border border-white/12 bg-[#141417] p-3.5 text-sm text-white space-y-2.5"
                  >
                    <p className="text-[11px] font-semibold text-[#FF4D4A]">
                      Professor SABER
                    </p>

                    <p className="leading-relaxed text-white/95">
                      {msg.answer}
                    </p>

                    {msg.steps && msg.steps.length > 0 && (
                      <ol className="space-y-1.5 border-t border-white/10 pt-2">
                        {msg.steps.map((step, sIdx) => (
                          <li
                            key={sIdx}
                            className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-white/90"
                          >
                            <span className="font-semibold text-[#FF4D4A] tabular-nums">
                              {sIdx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}

                    {msg.example && (
                      <div className="rounded-md border border-[#E52421]/30 bg-[#1B1B20] p-2.5 text-xs sm:text-sm leading-relaxed text-white/90">
                        <span className="font-semibold text-white">Exemplo prático: </span>
                        {msg.example}
                      </div>
                    )}

                    {msg.exercise && (
                      <div className="rounded-md border border-white/12 bg-[#0F0F12] p-2.5 text-xs sm:text-sm leading-relaxed text-white">
                        <p className="font-semibold text-white">
                          Exercício para praticar:
                        </p>
                        <p className="mt-1 text-white/85">{msg.exercise}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setInputValue('A minha resposta é: ');
                            inputRef.current?.focus();
                          }}
                          className="mt-2 text-xs font-semibold text-[#FF4D4A] hover:underline cursor-pointer"
                        >
                          Responder e pedir correção
                        </button>
                      </div>
                    )}

                    {msg.clarificationOrNotice && (
                      <p className="rounded border border-[#E52421]/40 bg-[#0B0B0D] px-2.5 py-2 text-xs text-[#FF6B68] leading-relaxed">
                        {msg.clarificationOrNotice}
                      </p>
                    )}
                  </div>
                ),
              )}

              {loading && (
                <div className="rounded-xl rounded-bl-sm border border-white/12 bg-[#141417] px-3.5 py-3 text-xs text-white/70">
                  O Professor SABER está a preparar a explicação...
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#E52421] bg-[#E52421]/15 px-3.5 py-2.5 text-xs font-medium text-[#FF6B68]"
                >
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Campo de pergunta */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(inputValue);
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-[#141417] p-3"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                maxLength={1000}
                placeholder="Escreva a sua dúvida..."
                aria-label="Pergunta para o Professor SABER"
                className="h-10 flex-1 rounded-lg border border-white/15 bg-[#0B0B0D] px-3 text-sm text-white placeholder:text-white/40 focus:border-[#E52421] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || inputValue.trim().length < 2}
                aria-label="Enviar pergunta"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E52421] text-white transition-colors hover:bg-[#c81e1b] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Botão flutuante discreto no canto inferior direito */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Fechar Professor SABER' : 'Abrir Professor SABER'}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-[#E52421] bg-[#E52421] px-4 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#171717] hover:border-white/30 cursor-pointer"
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4 text-white" />
            <span>Fechar</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-4 w-4 text-white" />
            <span>Professor SABER</span>
          </>
        )}
      </motion.button>
    </>
  );
}
