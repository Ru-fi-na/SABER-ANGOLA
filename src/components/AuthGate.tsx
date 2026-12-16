import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AuthUser, StudyProgressState } from '../types/study';

interface AuthGateProps {
  initialNotice?: string | null;
  onAuthenticated: (
    token: string,
    user: AuthUser,
    progress: StudyProgressState,
  ) => void;
}

export function AuthGate({ initialNotice, onAuthenticated }: AuthGateProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredGrade, setPreferredGrade] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialNotice ?? null);
  const [flagError, setFlagError] = useState(false);
  const [emblemError, setEmblemError] = useState(false);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint =
        mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : {
              name: name.trim(),
              email: email.trim(),
              password,
              preferredGrade: preferredGrade
                ? Number(preferredGrade)
                : undefined,
            };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        token?: string;
        user?: AuthUser;
        progress?: StudyProgressState;
        error?: string;
      };

      if (!response.ok || !data.token || !data.user) {
        setError(
          data.error ||
            'Não foi possível concluir a autenticação. Verifique os dados.',
        );
        return;
      }

      onAuthenticated(
        data.token,
        data.user,
        data.progress ?? {
          completedLessons: [],
          bookmarkedLessons: [],
          notesByLesson: {},
          quizHistory: [],
        },
      );
    } catch {
      setError('Erro de ligação ao servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0B0D] text-white">
      <header className="w-full border-b border-white/10 bg-[#111114]">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            {!flagError ? (
              <img
                src="/assets/aistudio/image_64c0cd0b.png"
                alt="Bandeira da República de Angola"
                referrerPolicy="no-referrer"
                onError={() => setFlagError(true)}
                className="h-6 w-9 rounded-[3px] border border-white/15 object-cover shrink-0"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-6 w-9 flex-col overflow-hidden rounded-[3px] border border-white/15 shrink-0"
              >
                <span className="h-1/2 w-full bg-[#E52421]" />
                <span className="flex h-1/2 w-full items-center justify-center bg-[#171717]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F5C400]" />
                </span>
              </span>
            )}
            <span className="font-display text-lg font-bold tracking-tight text-white">
              SABER ANGOLA
            </span>
          </div>

          <span className="text-xs font-medium text-white/55 whitespace-nowrap shrink-0">
            1.ª à 12.ª Classe
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="text-center">
            {!emblemError && (
              <img
                src="/assets/aistudio/image_ad9e0789.png"
                alt="Insígnia da República de Angola"
                referrerPolicy="no-referrer"
                onError={() => setEmblemError(true)}
                className="mx-auto mb-4 h-16 w-auto object-contain"
              />
            )}
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
              Aprender hoje, construir o amanhã.
            </h1>
            <p className="mt-2 text-sm text-white/65">
              Entre na sua conta ou crie um acesso gratuito para estudar e guardar o seu progresso.
            </p>
          </div>

          <div className="mt-8 rounded-lg border border-white/12 bg-[#141417] p-6 sm:p-7">
            <div
              role="tablist"
              aria-label="Modo de acesso"
              className="grid grid-cols-2 gap-1 rounded-lg bg-[#0B0B0D] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`min-h-[40px] rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#E52421] text-white'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`min-h-[40px] rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#E52421] text-white'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Criar conta
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <AnimatePresence mode="wait">
                {mode === 'register' && (
                  <motion.div
                    key="name-field"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                  >
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold text-white/90"
                    >
                      Nome completo
                    </label>
                    <div className="mt-1.5 flex h-11 items-center rounded-lg border border-white/15 bg-[#0B0B0D] px-3 focus-within:border-[#E52421]">
                      <User className="h-4 w-4 shrink-0 text-white/45" aria-hidden="true" />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Ana Mateus"
                        className="w-full bg-transparent px-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-white/90"
                >
                  Email
                </label>
                <div className="mt-1.5 flex h-11 items-center rounded-lg border border-white/15 bg-[#0B0B0D] px-3 focus-within:border-[#E52421]">
                  <Mail className="h-4 w-4 shrink-0 text-white/45" aria-hidden="true" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="estudante@exemplo.ao"
                    className="w-full bg-transparent px-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-white/90"
                >
                  Palavra-passe
                </label>
                <div className="mt-1.5 flex h-11 items-center rounded-lg border border-white/15 bg-[#0B0B0D] px-3 focus-within:border-[#E52421]">
                  <Lock className="h-4 w-4 shrink-0 text-white/45" aria-hidden="true" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'register'
                        ? 'Mínimo 6 caracteres'
                        : 'Introduza a sua palavra-passe'
                    }
                    className="w-full bg-transparent px-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Ocultar palavra-passe'
                        : 'Mostrar palavra-passe'
                    }
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/50 hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-grade"
                    className="block text-xs font-semibold text-white/90"
                  >
                    Classe atual (opcional)
                  </label>
                  <select
                    id="auth-grade"
                    value={preferredGrade}
                    onChange={(e) => setPreferredGrade(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#0B0B0D] px-3 text-sm text-white"
                  >
                    <option value="">Selecionar mais tarde</option>
                    {Array.from({ length: 12 }, (_, idx) => idx + 1).map((g) => (
                      <option key={g} value={g}>
                        {g}.ª Classe
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <AnimatePresence>
                {error && (
                  <motion.p
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="rounded-md border border-[#E52421] bg-[#E52421]/15 px-3.5 py-2.5 text-xs font-medium text-[#FF6B68]"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={loading}
                whileTap={{ scale: 0.985 }}
                className="mt-2 h-11 w-full rounded-lg bg-[#E52421] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#c81e1b] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {loading
                  ? 'A processar...'
                  : mode === 'login'
                    ? 'Entrar'
                    : 'Criar conta'}
              </motion.button>
            </form>
          </div>
        </motion.div>
      </main>

      <footer className="border-t border-white/10 py-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-white/55">
          <span>SABER ANGOLA</span>
          <span>Ensino Geral · 1.ª à 12.ª Classe</span>
        </div>
      </footer>
    </div>
  );
}
