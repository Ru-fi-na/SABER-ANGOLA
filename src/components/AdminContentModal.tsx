import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AuthUser,
  CognitiveSkill,
  ContentOverrides,
  DifficultyLevel,
  GradeLevel,
  Lesson,
  ReviewStatus,
  Trimester,
} from '../types/study';

interface AdminContentModalProps {
  open: boolean;
  authToken: string;
  authUser: AuthUser;
  curriculum: GradeLevel[];
  onClose: () => void;
  onAdminAuthenticated: (token: string, user: AuthUser) => void;
  onOverridesUpdated: (overrides: ContentOverrides) => void;
}

type ModalSectionTab = 'review' | 'editor' | 'teachers';

const STATUS_LABELS: Record<ReviewStatus, string> = {
  aprovado: 'Aprovado para alunos',
  em_revisao: 'Em revisão',
  rascunho: 'Rascunho',
};

export function AdminContentModal({
  open,
  authToken,
  authUser,
  curriculum,
  onClose,
  onAdminAuthenticated,
  onOverridesUpdated,
}: AdminContentModalProps) {
  const [statusLoading, setStatusLoading] = useState(false);
  const [hasClaimedAdmin, setHasClaimedAdmin] = useState(true);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [teacherPasscodeConfigured, setTeacherPasscodeConfigured] = useState(false);
  const [teacherEmails, setTeacherEmails] = useState<string[]>([]);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<ModalSectionTab>('review');

  const [selectedGrade, setSelectedGrade] = useState<number>(1);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedTrimester, setSelectedTrimester] = useState<Trimester>(1);

  const [reviewNotesByLesson, setReviewNotesByLesson] = useState<Record<string, string>>({});
  const [reviewBusyId, setReviewBusyId] = useState<string | null>(null);

  // Editor state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [conceptsText, setConceptsText] = useState('');
  const [explanationText, setExplanationText] = useState('');
  const [exampleTitle, setExampleTitle] = useState('Exemplo resolvido passo a passo');
  const [exampleProblem, setExampleProblem] = useState('');
  const [exampleStepsText, setExampleStepsText] = useState('');
  const [exampleSolution, setExampleSolution] = useState('');
  const [keyPointsText, setKeyPointsText] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [optionsText, setOptionsText] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [questionDifficulty, setQuestionDifficulty] = useState<DifficultyLevel>('medio');
  const [questionSkill, setQuestionSkill] = useState<CognitiveSkill>('compreensao');
  const [questionConceptTag, setQuestionConceptTag] = useState('');
  const [questionExplanation, setQuestionExplanation] = useState('');
  const [finalQuestionText, setFinalQuestionText] = useState('');
  const [finalOptionsText, setFinalOptionsText] = useState('');
  const [finalCorrectIndex, setFinalCorrectIndex] = useState(0);
  const [finalExplanation, setFinalExplanation] = useState('');
  const [formReviewStatus, setFormReviewStatus] = useState<ReviewStatus>('em_revisao');

  // Teacher authorization management (admin-only)
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [teacherActionBusy, setTeacherActionBusy] = useState(false);

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isAdmin = authUser.role === 'admin';
  const isReviewer = authUser.role === 'admin' || authUser.role === 'teacher';

  useEffect(() => {
    if (!open) return;
    let active = true;
    setStatusLoading(true);
    setAuthError(null);
    fetch('/api/admin/status', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => res.json())
      .then(
        (data: {
          hasClaimedAdmin?: boolean;
          envPasscodeConfigured?: boolean;
          teacherPasscodeConfigured?: boolean;
          teacherEmails?: string[];
        }) => {
          if (!active) return;
          setHasClaimedAdmin(Boolean(data.hasClaimedAdmin));
          setEnvPasscodeConfigured(Boolean(data.envPasscodeConfigured));
          setTeacherPasscodeConfigured(Boolean(data.teacherPasscodeConfigured));
          if (Array.isArray(data.teacherEmails)) {
            setTeacherEmails(data.teacherEmails);
          }
        },
      )
      .catch(() => {
        // Ignore transient status errors
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, authToken]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', handleKey);
    }
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const gradeLevel = useMemo(
    () => curriculum.find((g) => g.grade === selectedGrade) ?? curriculum[0],
    [curriculum, selectedGrade],
  );

  useEffect(() => {
    if (!gradeLevel) return;
    if (!gradeLevel.subjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId(gradeLevel.subjects[0]?.id ?? '');
    }
  }, [gradeLevel, selectedSubjectId]);

  const activeSubject = useMemo(
    () =>
      gradeLevel?.subjects.find((s) => s.id === selectedSubjectId) ??
      gradeLevel?.subjects[0],
    [gradeLevel, selectedSubjectId],
  );

  const trimesterLessons = useMemo(
    () =>
      (activeSubject?.lessons ?? []).filter(
        (l) => l.trimester === selectedTrimester,
      ),
    [activeSubject, selectedTrimester],
  );

  const resetForm = () => {
    setEditingLessonId(null);
    setTitle('');
    setSummary('');
    setObjectivesText('');
    setConceptsText('');
    setExplanationText('');
    setExampleTitle('Exemplo resolvido passo a passo');
    setExampleProblem('');
    setExampleStepsText('');
    setExampleSolution('');
    setKeyPointsText('');
    setQuestionText('');
    setOptionsText('');
    setCorrectIndex(0);
    setQuestionDifficulty('medio');
    setQuestionSkill('compreensao');
    setQuestionConceptTag('');
    setQuestionExplanation('');
    setFinalQuestionText('');
    setFinalOptionsText('');
    setFinalCorrectIndex(0);
    setFinalExplanation('');
    setFormReviewStatus(isAdmin ? 'aprovado' : 'em_revisao');
    setSaveError(null);
  };

  const loadLessonIntoForm = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setSelectedTrimester(lesson.trimester);
    setTitle(lesson.title);
    setSummary(lesson.summary);
    setObjectivesText(
      (lesson.objectives && lesson.objectives.length > 0
        ? lesson.objectives
        : [lesson.objective]
      ).join('\n'),
    );
    setConceptsText(
      (lesson.concepts ?? [])
        .map((c) => `${c.term}: ${c.definition}`)
        .join('\n'),
    );
    setExplanationText(lesson.explanation.join('\n\n'));
    const ex = lesson.workedExamples?.[0] ?? lesson.workedExample;
    if (ex) {
      setExampleTitle(ex.title || 'Exemplo resolvido passo a passo');
      setExampleProblem(ex.problem || '');
      setExampleStepsText((ex.steps ?? []).join('\n'));
      setExampleSolution(ex.solution || '');
    } else {
      setExampleTitle('Exemplo resolvido passo a passo');
      setExampleProblem('');
      setExampleStepsText('');
      setExampleSolution('');
    }
    setKeyPointsText(lesson.keyPoints.join('\n'));

    const firstQ = lesson.questions[0];
    if (firstQ) {
      setQuestionText(firstQ.question);
      setOptionsText(firstQ.options.join('\n'));
      setCorrectIndex(firstQ.correctIndex);
      setQuestionDifficulty(firstQ.difficulty ?? 'medio');
      setQuestionSkill(firstQ.skill ?? 'compreensao');
      setQuestionConceptTag(firstQ.conceptTag ?? '');
      setQuestionExplanation(firstQ.explanation);
    } else {
      setQuestionText('');
      setOptionsText('');
      setCorrectIndex(0);
      setQuestionDifficulty('medio');
      setQuestionSkill('compreensao');
      setQuestionConceptTag('');
      setQuestionExplanation('');
    }

    const firstFinal = lesson.finalAssessment?.[0];
    if (firstFinal) {
      setFinalQuestionText(firstFinal.question);
      setFinalOptionsText(firstFinal.options.join('\n'));
      setFinalCorrectIndex(firstFinal.correctIndex);
      setFinalExplanation(firstFinal.explanation);
    } else {
      setFinalQuestionText('');
      setFinalOptionsText('');
      setFinalCorrectIndex(0);
      setFinalExplanation('');
    }

    setFormReviewStatus(lesson.reviewStatus ?? 'aprovado');
    setSaveMessage(null);
    setSaveError(null);
    setActiveTab('editor');
  };

  const handleAdminAuth = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);

    const needsClaim = !envPasscodeConfigured && !hasClaimedAdmin;
    const endpoint = needsClaim ? '/api/admin/claim' : '/api/admin/verify';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ passcode }),
      });

      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Não foi possível validar o acesso.');
        return;
      }

      setPasscode('');
      setHasClaimedAdmin(true);
      onAdminAuthenticated(data.token, data.user);
    } catch {
      setAuthError('Erro de ligação ao servidor.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleReviewStatus = async (
    lesson: Lesson,
    status: ReviewStatus,
  ) => {
    if (!activeSubject) return;
    setReviewBusyId(lesson.id);
    setSaveError(null);
    setSaveMessage(null);
    const reviewNotes = (reviewNotesByLesson[lesson.id] ?? '').trim();

    try {
      const res = await fetch(
        `/api/review/lessons/${selectedGrade}/${encodeURIComponent(
          activeSubject.id,
        )}/${encodeURIComponent(lesson.id)}/status`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            status,
            reviewNotes: reviewNotes || undefined,
          }),
        },
      );
      const data = (await res.json()) as {
        overrides?: ContentOverrides;
        error?: string;
      };
      if (!res.ok || !data.overrides) {
        setSaveError(data.error || 'Não foi possível registar a revisão.');
        return;
      }
      onOverridesUpdated(data.overrides);
      setSaveMessage(
        `Estado de "${lesson.title}" atualizado para: ${STATUS_LABELS[status]}.`,
      );
    } catch {
      setSaveError('Erro de ligação ao atualizar revisão.');
    } finally {
      setReviewBusyId(null);
    }
  };

  const handleSaveLesson = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeSubject) return;
    setSaveError(null);
    setSaveMessage(null);
    setSaving(true);

    const explanationParagraphs = explanationText
      .split(/\n{2,}|\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const objectives = objectivesText
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);

    const concepts = conceptsText
      .split('\n')
      .map((line) => {
        const sepIdx = line.indexOf(':');
        if (sepIdx <= 0) return null;
        const term = line.slice(0, sepIdx).trim();
        const definition = line.slice(sepIdx + 1).trim();
        return term && definition ? { term, definition } : null;
      })
      .filter((c): c is { term: string; definition: string } => Boolean(c));

    const keyPoints = keyPointsText
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);

    const parsedOptions = optionsText
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);

    const questions =
      questionText.trim().length > 0 && parsedOptions.length >= 2
        ? [
            {
              id: editingLessonId ? `${editingLessonId}-q1` : `q-${Date.now()}`,
              question: questionText.trim(),
              options: parsedOptions,
              correctIndex: Math.max(
                0,
                Math.min(parsedOptions.length - 1, correctIndex),
              ),
              explanation:
                questionExplanation.trim() ||
                'Reveja a explicação do conteúdo para confirmar.',
              difficulty: questionDifficulty,
              skill: questionSkill,
              conceptTag: questionConceptTag.trim() || title.trim(),
            },
          ]
        : [];

    const parsedFinalOptions = finalOptionsText
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);

    const finalAssessment =
      finalQuestionText.trim().length > 0 && parsedFinalOptions.length >= 2
        ? [
            {
              id: editingLessonId
                ? `${editingLessonId}-final-1`
                : `final-${Date.now()}`,
              question: finalQuestionText.trim(),
              options: parsedFinalOptions,
              correctIndex: Math.max(
                0,
                Math.min(parsedFinalOptions.length - 1, finalCorrectIndex),
              ),
              explanation:
                finalExplanation.trim() ||
                'Considere o conceito central estudado e o raciocínio do exemplo.',
              difficulty: 'medio' as DifficultyLevel,
              skill: 'compreensao' as CognitiveSkill,
              conceptTag: title.trim(),
            },
          ]
        : undefined;

    const exampleSteps = exampleStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const workedExample =
      exampleProblem.trim() && exampleSolution.trim()
        ? {
            title: exampleTitle.trim() || 'Exemplo resolvido passo a passo',
            problem: exampleProblem.trim(),
            steps: exampleSteps.length > 0 ? exampleSteps : undefined,
            solution: exampleSolution.trim(),
          }
        : undefined;

    try {
      const res = await fetch('/api/admin/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          grade: selectedGrade,
          subjectId: activeSubject.id,
          lesson: {
            id: editingLessonId ?? undefined,
            trimester: selectedTrimester,
            title: title.trim(),
            summary: summary.trim(),
            objective: objectives[0] ?? summary.trim(),
            objectives: objectives.length > 0 ? objectives : undefined,
            concepts: concepts.length > 0 ? concepts : undefined,
            explanation:
              explanationParagraphs.length > 0
                ? explanationParagraphs
                : [summary.trim()],
            workedExample,
            keyPoints: keyPoints.length > 0 ? keyPoints : [summary.trim()],
            questions,
            finalAssessment,
            reviewStatus: formReviewStatus,
          },
        }),
      });

      const data = (await res.json()) as {
        overrides?: ContentOverrides;
        error?: string;
      };

      if (!res.ok || !data.overrides) {
        setSaveError(data.error || 'Erro ao guardar o conteúdo.');
        return;
      }

      onOverridesUpdated(data.overrides);
      setSaveMessage(
        editingLessonId
          ? 'Conteúdo atualizado e enviado para revisão/aprovação.'
          : 'Novo conteúdo registado com sucesso.',
      );
      resetForm();
    } catch {
      setSaveError('Erro de ligação ao guardar o conteúdo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!activeSubject || !isAdmin) return;
    setSaveError(null);
    setSaveMessage(null);

    try {
      const res = await fetch(
        `/api/admin/lessons/${selectedGrade}/${encodeURIComponent(
          activeSubject.id,
        )}/${encodeURIComponent(lessonId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        },
      );
      const data = (await res.json()) as {
        overrides?: ContentOverrides;
        error?: string;
      };
      if (!res.ok || !data.overrides) {
        setSaveError(data.error || 'Não foi possível remover o conteúdo.');
        return;
      }
      onOverridesUpdated(data.overrides);
      if (editingLessonId === lessonId) {
        resetForm();
      }
      setSaveMessage('Conteúdo removido.');
    } catch {
      setSaveError('Erro ao remover o conteúdo.');
    }
  };

  const handleTeacherMutation = async (
    email: string,
    action: 'add' | 'remove',
  ) => {
    if (!isAdmin) return;
    setTeacherActionBusy(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/admin/teachers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ email, action }),
      });
      const data = (await res.json()) as {
        teacherEmails?: string[];
        error?: string;
      };
      if (!res.ok || !data.teacherEmails) {
        setSaveError(data.error || 'Não foi possível atualizar a lista de professores.');
        return;
      }
      setTeacherEmails(data.teacherEmails);
      if (action === 'add') setNewTeacherEmail('');
      setSaveMessage(
        action === 'add'
          ? `Professor ${email} autorizado para rever conteúdos.`
          : `Permissão de revisão removida para ${email}.`,
      );
    } catch {
      setSaveError('Erro de ligação ao atualizar professores.');
    } finally {
      setTeacherActionBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="admin-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Revisão e gestão de conteúdos curriculares"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            key="admin-modal-panel"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-lg border border-[#171717]/15 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#171717]/10 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#E52421]" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#171717]">
                    Revisão e Curadoria Curricular
                  </h2>
                  {isReviewer && (
                    <p className="text-xs text-[#171717]/60">
                      Perfil ativo: {isAdmin ? 'Administrador' : 'Professor Revisor'}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela de revisão"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#171717]/70 hover:bg-[#171717]/5 hover:text-[#171717] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {!isReviewer ? (
                <div className="mx-auto max-w-md py-4">
                  {statusLoading ? (
                    <p className="text-sm text-[#171717]/65">
                      A verificar estado de revisão e administração...
                    </p>
                  ) : (
                    <form onSubmit={handleAdminAuth} className="space-y-4">
                      <p className="text-sm text-[#171717]/80 leading-relaxed">
                        {!envPasscodeConfigured && !hasClaimedAdmin
                          ? 'Defina o código inicial de administrador (mínimo 6 caracteres) para gerir e aprovar os conteúdos das classes e trimestres.'
                          : teacherPasscodeConfigured
                            ? 'Introduza o código de administrador ou de professor revisor para rever, editar e aprovar conteúdos.'
                            : 'Introduza o código de administrador para rever, editar e aprovar conteúdos (ou peça autorização ao administrador pelo seu email).'}
                      </p>

                      <div>
                        <label
                          htmlFor="admin-passcode-input"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          {!envPasscodeConfigured && !hasClaimedAdmin
                            ? 'Criar código de administrador'
                            : 'Código de acesso (Admin ou Professor)'}
                        </label>
                        <input
                          id="admin-passcode-input"
                          type="password"
                          required
                          minLength={6}
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#171717]/20 bg-white px-3 text-sm text-[#171717] focus:border-[#171717] focus:outline-none"
                        />
                      </div>

                      {authError && (
                        <p
                          role="alert"
                          className="rounded-md border border-[#E52421] bg-[#E52421]/10 px-3 py-2 text-xs font-medium text-[#E52421]"
                        >
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="h-11 w-full rounded-lg bg-[#171717] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#E52421] disabled:opacity-50 cursor-pointer"
                      >
                        {authSubmitting
                          ? 'A validar...'
                          : !envPasscodeConfigured && !hasClaimedAdmin
                            ? 'Definir código e entrar'
                            : 'Validar acesso'}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Section tabs */}
                  <div
                    role="tablist"
                    className="flex flex-wrap items-center gap-2 border-b border-[#171717]/10 pb-3"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'review'}
                      onClick={() => setActiveTab('review')}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === 'review'
                          ? 'bg-[#171717] text-white'
                          : 'text-[#171717]/75 hover:bg-[#171717]/5'
                      }`}
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>Rever e Aprovar</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === 'editor'}
                      onClick={() => setActiveTab('editor')}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === 'editor'
                          ? 'bg-[#171717] text-white'
                          : 'text-[#171717]/75 hover:bg-[#171717]/5'
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>
                        {editingLessonId ? 'Editar Conteúdo' : 'Novo Conteúdo'}
                      </span>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'teachers'}
                        onClick={() => setActiveTab('teachers')}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          activeTab === 'teachers'
                            ? 'bg-[#171717] text-white'
                            : 'text-[#171717]/75 hover:bg-[#171717]/5'
                        }`}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Professores Revisores</span>
                      </button>
                    )}
                  </div>

                  {saveError && (
                    <p
                      role="alert"
                      className="rounded-md border border-[#E52421] bg-[#E52421]/10 px-3 py-2 text-xs font-medium text-[#E52421]"
                    >
                      {saveError}
                    </p>
                  )}

                  {saveMessage && (
                    <p className="rounded-md bg-[#F5C400]/25 px-3 py-2 text-xs font-medium text-[#171717]">
                      {saveMessage}
                    </p>
                  )}

                  {activeTab !== 'teachers' && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="adm-grade"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Classe
                        </label>
                        <select
                          id="adm-grade"
                          value={selectedGrade}
                          onChange={(e) => {
                            setSelectedGrade(Number(e.target.value));
                            resetForm();
                          }}
                          className="mt-1 h-10 w-full rounded-lg border border-[#171717]/20 bg-white px-3 text-sm text-[#171717]"
                        >
                          {curriculum.map((g) => (
                            <option key={g.grade} value={g.grade}>
                              {g.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-subject"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Disciplina
                        </label>
                        <select
                          id="adm-subject"
                          value={activeSubject?.id ?? ''}
                          onChange={(e) => {
                            setSelectedSubjectId(e.target.value);
                            resetForm();
                          }}
                          className="mt-1 h-10 w-full rounded-lg border border-[#171717]/20 bg-white px-3 text-sm text-[#171717]"
                        >
                          {gradeLevel?.subjects.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-trimester"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Trimestre
                        </label>
                        <select
                          id="adm-trimester"
                          value={selectedTrimester}
                          onChange={(e) => {
                            setSelectedTrimester(Number(e.target.value) as Trimester);
                            resetForm();
                          }}
                          className="mt-1 h-10 w-full rounded-lg border border-[#171717]/20 bg-white px-3 text-sm text-[#171717]"
                        >
                          <option value={1}>1.º Trimestre</option>
                          <option value={2}>2.º Trimestre</option>
                          <option value={3}>3.º Trimestre</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* TAB 1: REVIEW & APPROVE */}
                  {activeTab === 'review' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-[#171717]/75">
                          Conteúdos do {selectedTrimester}.º Trimestre
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            resetForm();
                            setActiveTab('editor');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#E52421] hover:underline cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Adicionar conteúdo</span>
                        </button>
                      </div>

                      {trimesterLessons.length === 0 ? (
                        <p className="rounded-lg border border-[#171717]/10 p-4 text-xs text-[#171717]/60">
                          Sem conteúdos neste trimestre.
                        </p>
                      ) : (
                        <ul className="space-y-3">
                          {trimesterLessons.map((lesson) => {
                            const status = lesson.reviewStatus ?? 'aprovado';
                            const busy = reviewBusyId === lesson.id;
                            return (
                              <li
                                key={lesson.id}
                                className="rounded-lg border border-[#171717]/15 p-4 space-y-3"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div>
                                    <p className="text-sm font-semibold text-[#171717]">
                                      {lesson.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#171717]/60">
                                      <span
                                        className={`font-semibold ${
                                          status === 'aprovado'
                                            ? 'text-[#171717]'
                                            : 'text-[#E52421]'
                                        }`}
                                      >
                                        {STATUS_LABELS[status]}
                                      </span>
                                      {lesson.reviewedBy
                                        ? ` · Revisto por ${lesson.reviewedBy}`
                                        : ''}
                                    </p>
                                    {lesson.reviewNotes && (
                                      <p className="mt-1 text-xs text-[#171717]/70">
                                        Nota de revisão: {lesson.reviewNotes}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={busy || status === 'aprovado'}
                                      onClick={() => handleReviewStatus(lesson, 'aprovado')}
                                      className="inline-flex h-8 items-center gap-1 rounded bg-[#171717] px-2.5 text-xs font-medium text-white hover:bg-[#E52421] disabled:opacity-40 cursor-pointer"
                                    >
                                      <CheckCircle2 className="h-3 w-3" />
                                      <span>Aprovar</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busy || status === 'em_revisao'}
                                      onClick={() => handleReviewStatus(lesson, 'em_revisao')}
                                      className="inline-flex h-8 items-center gap-1 rounded border border-[#171717]/20 px-2.5 text-xs font-medium text-[#171717] hover:border-[#E52421] hover:text-[#E52421] disabled:opacity-40 cursor-pointer"
                                    >
                                      <span>Em revisão</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => loadLessonIntoForm(lesson)}
                                      className="inline-flex h-8 items-center gap-1 rounded border border-[#171717]/20 px-2.5 text-xs text-[#171717] hover:border-[#171717] cursor-pointer"
                                    >
                                      <Pencil className="h-3 w-3" />
                                      <span>Editar</span>
                                    </button>
                                    {isAdmin && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteLesson(lesson.id)}
                                        aria-label={`Remover ${lesson.title}`}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#171717]/20 text-[#E52421] hover:border-[#E52421] cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <input
                                  type="text"
                                  value={reviewNotesByLesson[lesson.id] ?? ''}
                                  onChange={(e) =>
                                    setReviewNotesByLesson((prev) => ({
                                      ...prev,
                                      [lesson.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Observação pedagógica opcional para esta revisão..."
                                  className="h-9 w-full rounded border border-[#171717]/15 px-3 text-xs text-[#171717] placeholder:text-[#171717]/40 focus:border-[#171717] focus:outline-none"
                                />
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* TAB 2: FULL PEDAGOGICAL LESSON EDITOR */}
                  {activeTab === 'editor' && (
                    <form
                      onSubmit={handleSaveLesson}
                      className="space-y-4 border-t border-[#171717]/10 pt-5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-semibold text-[#171717]">
                          {editingLessonId ? 'Editar conteúdo completo' : 'Novo conteúdo pedagógico'}
                        </h3>
                        {editingLessonId && (
                          <button
                            type="button"
                            onClick={resetForm}
                            className="text-xs font-medium text-[#E52421] hover:underline cursor-pointer"
                          >
                            Limpar e criar novo
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="adm-title"
                            className="block text-xs font-semibold text-[#171717]"
                          >
                            Título do conteúdo
                          </label>
                          <input
                            id="adm-title"
                            type="text"
                            required
                            maxLength={160}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex: Equações do 1.º Grau"
                            className="mt-1 h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="adm-status"
                            className="block text-xs font-semibold text-[#171717]"
                          >
                            Estado de publicação
                          </label>
                          <select
                            id="adm-status"
                            value={formReviewStatus}
                            onChange={(e) =>
                              setFormReviewStatus(e.target.value as ReviewStatus)
                            }
                            className="mt-1 h-10 w-full rounded-lg border border-[#171717]/20 bg-white px-3 text-sm text-[#171717]"
                          >
                            <option value="aprovado">Aprovado (visível a alunos)</option>
                            <option value="em_revisao">Em revisão</option>
                            <option value="rascunho">Rascunho</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-objectives"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Objetivos de aprendizagem (um por linha)
                        </label>
                        <textarea
                          id="adm-objectives"
                          rows={2}
                          value={objectivesText}
                          onChange={(e) => setObjectivesText(e.target.value)}
                          placeholder={'Compreender o conceito central\nAplicar o método na resolução de problemas'}
                          className="mt-1 w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-explanation"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Explicação simples e correta (separe parágrafos com Enter)
                        </label>
                        <textarea
                          id="adm-explanation"
                          required
                          rows={4}
                          value={explanationText}
                          onChange={(e) => setExplanationText(e.target.value)}
                          placeholder="Explicação rigorosa, clara e adaptada à classe..."
                          className="mt-1 w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-concepts"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Conceitos importantes (formato: Termo: Definição, um por linha)
                        </label>
                        <textarea
                          id="adm-concepts"
                          rows={2}
                          value={conceptsText}
                          onChange={(e) => setConceptsText(e.target.value)}
                          placeholder={'Incógnita: Valor desconhecido representado por uma letra numa equação.'}
                          className="mt-1 w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                      </div>

                      <div className="rounded-lg border border-[#171717]/15 p-4 space-y-3">
                        <p className="text-xs font-semibold text-[#171717]">
                          Exemplo resolvido passo a passo
                        </p>
                        <input
                          type="text"
                          value={exampleTitle}
                          onChange={(e) => setExampleTitle(e.target.value)}
                          placeholder="Título do exemplo"
                          className="h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                        />
                        <textarea
                          rows={2}
                          value={exampleProblem}
                          onChange={(e) => setExampleProblem(e.target.value)}
                          placeholder="Enunciado do exemplo..."
                          className="w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                        <textarea
                          rows={3}
                          value={exampleStepsText}
                          onChange={(e) => setExampleStepsText(e.target.value)}
                          placeholder={'Passo 1: ...\nPasso 2: ...'}
                          className="w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                        <input
                          type="text"
                          value={exampleSolution}
                          onChange={(e) => setExampleSolution(e.target.value)}
                          placeholder="Conclusão final da resolução"
                          className="h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-summary"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Resumo da matéria
                        </label>
                        <textarea
                          id="adm-summary"
                          required
                          rows={2}
                          maxLength={1200}
                          value={summary}
                          onChange={(e) => setSummary(e.target.value)}
                          placeholder="Síntese clara dos pontos essenciais..."
                          className="mt-1 w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-keypoints"
                          className="block text-xs font-semibold text-[#171717]"
                        >
                          Pontos-chave do resumo (um por linha)
                        </label>
                        <textarea
                          id="adm-keypoints"
                          rows={2}
                          value={keyPointsText}
                          onChange={(e) => setKeyPointsText(e.target.value)}
                          placeholder={'Ponto 1\nPonto 2'}
                          className="mt-1 w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                      </div>

                      <div className="rounded-lg border border-[#171717]/15 p-4 space-y-3">
                        <p className="text-xs font-semibold text-[#171717]">
                          Exercício graduado (opcional)
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <select
                            value={questionDifficulty}
                            onChange={(e) =>
                              setQuestionDifficulty(e.target.value as DifficultyLevel)
                            }
                            aria-label="Nível de dificuldade"
                            className="h-10 rounded-lg border border-[#171717]/20 bg-white px-3 text-sm text-[#171717]"
                          >
                            <option value="facil">Nível Fácil</option>
                            <option value="medio">Nível Médio</option>
                            <option value="dificil">Nível Difícil</option>
                          </select>
                          <select
                            value={questionSkill}
                            onChange={(e) =>
                              setQuestionSkill(e.target.value as CognitiveSkill)
                            }
                            aria-label="Competência avaliada"
                            className="h-10 rounded-lg border border-[#171717]/20 bg-white px-3 text-sm text-[#171717]"
                          >
                            <option value="compreensao">Compreensão</option>
                            <option value="aplicacao">Aplicação</option>
                            <option value="analise">Análise e Raciocínio</option>
                          </select>
                          <input
                            type="text"
                            value={questionConceptTag}
                            onChange={(e) => setQuestionConceptTag(e.target.value)}
                            placeholder="Conceito associado"
                            className="h-10 rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                          />
                        </div>
                        <input
                          type="text"
                          value={questionText}
                          onChange={(e) => setQuestionText(e.target.value)}
                          placeholder="Pergunta do exercício"
                          className="h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                        />
                        <textarea
                          rows={3}
                          value={optionsText}
                          onChange={(e) => setOptionsText(e.target.value)}
                          placeholder={'Opção A (uma por linha)\nOpção B\nOpção C'}
                          className="w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="adm-correct"
                              className="block text-xs text-[#171717]/70"
                            >
                              Opção correta (1, 2, 3...)
                            </label>
                            <input
                              id="adm-correct"
                              type="number"
                              min={1}
                              max={6}
                              value={correctIndex + 1}
                              onChange={(e) =>
                                setCorrectIndex(Math.max(0, Number(e.target.value) - 1))
                              }
                              className="mt-1 h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="adm-qexp"
                              className="block text-xs text-[#171717]/70"
                            >
                              Correção explicativa
                            </label>
                            <input
                              id="adm-qexp"
                              type="text"
                              value={questionExplanation}
                              onChange={(e) => setQuestionExplanation(e.target.value)}
                              placeholder="Explique o raciocínio correto"
                              className="mt-1 h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-lg border border-[#171717]/15 p-4 space-y-3">
                        <p className="text-xs font-semibold text-[#171717]">
                          Questão de Avaliação Final de Compreensão (opcional)
                        </p>
                        <input
                          type="text"
                          value={finalQuestionText}
                          onChange={(e) => setFinalQuestionText(e.target.value)}
                          placeholder="Pergunta que testa compreensão ou análise (não memorização)"
                          className="h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                        />
                        <textarea
                          rows={3}
                          value={finalOptionsText}
                          onChange={(e) => setFinalOptionsText(e.target.value)}
                          placeholder={'Opção A (uma por linha)\nOpção B\nOpção C'}
                          className="w-full rounded-lg border border-[#171717]/20 p-3 text-sm text-[#171717]"
                        />
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="number"
                            min={1}
                            max={6}
                            value={finalCorrectIndex + 1}
                            onChange={(e) =>
                              setFinalCorrectIndex(Math.max(0, Number(e.target.value) - 1))
                            }
                            aria-label="Índice correto da avaliação final"
                            className="h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                          />
                          <input
                            type="text"
                            value={finalExplanation}
                            onChange={(e) => setFinalExplanation(e.target.value)}
                            placeholder="Correção explicativa da avaliação"
                            className="h-10 w-full rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="min-h-[42px] rounded-lg bg-[#E52421] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#171717] disabled:opacity-50 cursor-pointer"
                        >
                          {saving
                            ? 'A guardar...'
                            : editingLessonId
                              ? 'Guardar alterações'
                              : 'Guardar conteúdo'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* TAB 3: TEACHER REVIEWERS (ADMIN ONLY) */}
                  {activeTab === 'teachers' && isAdmin && (
                    <div className="space-y-4">
                      <p className="text-sm text-[#171717]/75 leading-relaxed">
                        Adicione o email de professores autorizados a rever, editar e aprovar conteúdos curriculares antes de ficarem disponíveis para os estudantes.
                      </p>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (newTeacherEmail.trim()) {
                            handleTeacherMutation(newTeacherEmail.trim(), 'add');
                          }
                        }}
                        className="flex flex-col gap-2 sm:flex-row"
                      >
                        <input
                          type="email"
                          required
                          value={newTeacherEmail}
                          onChange={(e) => setNewTeacherEmail(e.target.value)}
                          placeholder="professor@escola.ao"
                          className="h-10 flex-1 rounded-lg border border-[#171717]/20 px-3 text-sm text-[#171717]"
                        />
                        <button
                          type="submit"
                          disabled={teacherActionBusy}
                          className="h-10 rounded-lg bg-[#171717] px-4 text-xs font-semibold text-white hover:bg-[#E52421] disabled:opacity-50 cursor-pointer"
                        >
                          Autorizar professor
                        </button>
                      </form>

                      {teacherEmails.length === 0 ? (
                        <p className="text-xs text-[#171717]/60">
                          Ainda não existem professores autorizados por email.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#171717]/10 rounded-lg border border-[#171717]/15">
                          {teacherEmails.map((email) => (
                            <li
                              key={email}
                              className="flex items-center justify-between px-4 py-2.5 text-sm"
                            >
                              <span className="text-[#171717]">{email}</span>
                              <button
                                type="button"
                                disabled={teacherActionBusy}
                                onClick={() => handleTeacherMutation(email, 'remove')}
                                className="text-xs font-medium text-[#E52421] hover:underline cursor-pointer"
                              >
                                Remover
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
