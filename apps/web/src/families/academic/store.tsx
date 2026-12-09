/**
 * Academic Workspace state.
 *
 * - Context selection (academic year / term / class / subject) persisted in
 *   sessionStorage. Pages scope their queries to this selection.
 * - Sample assessment targets + results: in-memory demo state used ONLY for
 *   targets whose id is not a UUID (see BACKEND_DEPENDENCIES.targetList).
 *   Live targets are created through POST /assessment-targets and added to
 *   this list so Planning/Review render one coherent queue.
 * - Toasts: tiny local notification system (design-system Toast components).
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ToastContainer, type ToastProps } from '../../components/ui';
import { SAMPLE_TARGETS, sampleResultsFor } from './sample';
import type { AssessmentResultRow, AssessmentTargetRow, TargetStatus } from './types';

export interface AcademicContextValue {
  yearId: string;
  termId: string;
  classId: string;
  subjectId: string;
  setYearId: (v: string) => void;
  setTermId: (v: string) => void;
  setClassId: (v: string) => void;
  setSubjectId: (v: string) => void;
  /** All targets shown in Planning/Review: live (API-created) + labelled sample. */
  targets: AssessmentTargetRow[];
  addTarget: (t: AssessmentTargetRow) => void;
  setTargetStatus: (id: string, status: TargetStatus) => void;
  getTarget: (id: string) => AssessmentTargetRow | undefined;
  sampleResults: Record<string, AssessmentResultRow[]>;
  setSampleResults: (targetId: string, results: AssessmentResultRow[]) => void;
  notify: (message: string, variant?: ToastProps['variant']) => void;
}

const Ctx = createContext<AcademicContextValue | null>(null);
const STORAGE_KEY = 'hsms-academic-context';

function readStored(): { yearId: string; termId: string; classId: string; subjectId: string } {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      return {
        yearId: parsed.yearId ?? '',
        termId: parsed.termId ?? '',
        classId: parsed.classId ?? '',
        subjectId: parsed.subjectId ?? '',
      };
    }
  } catch {
    /* storage unavailable */
  }
  return { yearId: '', termId: '', classId: '', subjectId: '' };
}

export function AcademicProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState(readStored);
  const [liveTargets, setLiveTargets] = useState<AssessmentTargetRow[]>([]);
  const [targets, setTargets] = useState<AssessmentTargetRow[]>(SAMPLE_TARGETS);
  const [sampleResults, setSampleResultsState] = useState<Record<string, AssessmentResultRow[]>>(() =>
    Object.fromEntries(SAMPLE_TARGETS.map((t) => [t.id, sampleResultsFor(t)])),
  );
  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const toastSeq = useRef(0);

  const persist = useCallback((next: typeof selection) => {
    setSelection(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const notify = useCallback((message: string, variant: ToastProps['variant'] = 'success') => {
    toastSeq.current += 1;
    const id = `toast-${toastSeq.current}`;
    setToasts((prev) => [...prev, { id, message, variant, onClose: (tid) => setToasts((p) => p.filter((t) => t.id !== tid)) }]);
  }, []);

  const value = useMemo<AcademicContextValue>(
    () => ({
      ...selection,
      setYearId: (yearId) => persist({ ...selection, yearId, termId: '', classId: '' }),
      setTermId: (termId) => persist({ ...selection, termId }),
      setClassId: (classId) => persist({ ...selection, classId }),
      setSubjectId: (subjectId) => persist({ ...selection, subjectId }),
      targets: [...liveTargets, ...targets],
      addTarget: (t) => {
        setLiveTargets((prev) => [t, ...prev.filter((x) => x.id !== t.id)]);
      },
      setTargetStatus: (id, status) => {
        setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
        setLiveTargets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      },
      getTarget: (id) => [...liveTargets, ...targets].find((t) => t.id === id),
      sampleResults,
      setSampleResults: (targetId, results) =>
        setSampleResultsState((prev) => ({ ...prev, [targetId]: results })),
      notify,
    }),
    [selection, liveTargets, targets, sampleResults, persist, notify],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onClose={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </Ctx.Provider>
  );
}

export function useAcademic(): AcademicContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAcademic must be used inside <AcademicProvider>');
  return v;
}
