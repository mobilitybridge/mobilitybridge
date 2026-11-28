import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { backend, type ImportResult } from '../../backend';
import { buildRecords } from './buildRecords';
import { guessMapping, type ColumnMapping } from './columns';
import { findMatches, sortForReview, toImportPayload, type Decision } from './dedupe';
import MappingStep from './MappingStep';
import type { UniversityRef } from './normalize';
import PickStep from './PickStep';
import { readSheet, type Sheet } from './readSheet';
import ReviewStep from './ReviewStep';
import Stepper, { type Step } from './Stepper';

export default function ImportPage() {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>('upload');
  const [fileName, setFileName] = useState('');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [universities, setUniversities] = useState<UniversityRef[]>([]);
  const [existingCount, setExistingCount] = useState(0);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    backend.listUniversities().then(setUniversities, () => setError(t('import.errors.loadFailed')));
  }, [t]);

  const built = useMemo(
    () => (sheet && mapping ? buildRecords(sheet, mapping, universities) : null),
    [sheet, mapping, universities],
  );

  async function openFile(file: File) {
    setError(null);
    setBusy(true);
    try {
      const read = await readSheet(file);
      if (read.rows.length === 0) throw new Error('empty');
      setFileName(file.name);
      setSheet(read);
      setMapping(guessMapping(read.headers));
      setStep('map');
    } catch {
      setError(t('import.errors.unreadable'));
    } finally {
      setBusy(false);
    }
  }

  async function review() {
    if (!built) return;
    setBusy(true);
    setError(null);
    try {
      const existing = await backend.listAlumniForMatching();
      setExistingCount(existing.length);
      setDecisions(sortForReview(findMatches(built.people, existing)));
      setStep('review');
    } catch {
      setError(t('import.errors.loadFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      setResult(await backend.importBatch(fileName, toImportPayload(decisions)));
      setStep('done');
    } catch {
      setError(t('import.errors.saveFailed'));
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setStep('upload');
    setSheet(null);
    setMapping(null);
    setDecisions([]);
    setResult(null);
    setError(null);
  }

  return (
    <section className="space-y-6">
      <header className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">{t('import.title')}</h1>
          <p className="max-w-2xl text-muted">{t('import.intro')}</p>
        </div>
        <Stepper current={step} />
      </header>

      {error && (
        <p className="rounded-md bg-error-tint px-4 py-3 text-sm text-error" role="alert">
          {error}
        </p>
      )}

      {step === 'upload' && <PickStep onFile={(f) => void openFile(f)} busy={busy} />}

      {step === 'map' && sheet && mapping && (
        <MappingStep
          sheet={sheet}
          fileName={fileName}
          mapping={mapping}
          onChange={setMapping}
          onBack={reset}
          onNext={() => void review()}
          busy={busy}
        />
      )}

      {step === 'review' && built && (
        <ReviewStep
          decisions={decisions}
          errors={built.errors}
          warningCount={built.warnings.length}
          universities={universities}
          existingCount={existingCount}
          onChange={setDecisions}
          onBack={() => setStep('map')}
          onSave={() => void save()}
          busy={busy}
        />
      )}

      {step === 'done' && result && (
        <div className="max-w-xl space-y-5 rounded-xl border bg-white p-6" data-testid="done" role="status">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-olive text-white" aria-hidden="true">
              ✓
            </span>
            <h2 className="text-lg font-semibold">{t('import.done.title')}</h2>
          </div>
          <p className="text-sm text-muted" dir="auto">
            {fileName}
          </p>
          <dl className="grid grid-cols-2 gap-4">
            {(
              [
                ['inserted', result.inserted],
                ['merged', result.merged],
                ['mobilities', result.mobilities_added],
                ['skipped', result.skipped],
              ] as const
            ).map(([key, value]) => (
              <div key={key}>
                <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
                <dt className="text-sm text-muted">{t(`import.done.${key}`)}</dt>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin" className="btn-primary">
              {t('import.done.toDirectory')}
            </Link>
            <button className="btn-quiet" onClick={reset}>
              {t('import.done.again')}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
