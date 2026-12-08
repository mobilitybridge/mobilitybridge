import type { DataBackend } from './backend';
import { demoBackend } from './demoBackend';
import { supabaseBackend } from './supabaseBackend';

/** VITE_DATA_MODE=demo runs on fake data in the browser; anything else uses Supabase. */
export const backend: DataBackend = import.meta.env.VITE_DATA_MODE === 'demo' ? demoBackend : supabaseBackend;
export const isDemo = backend.mode === 'demo';
export type { DataBackend, ImportResult, SessionUser } from './backend';

// What the public alumni form needs, from one import.
export { validateAlumniForm } from './alumniForm';
export { FormSubmissionError, type AlumniFormMobility, type AlumniFormSubmission, type FormRejection } from './backend';
