/**
 * Shared context and helpers for the Tone form system on NSH:
 * - `ToneFormContext` — the nearest `ToneForm`: error lookup, registered
 *   control values, validity getters, submit and submission state.
 * - `ToneFieldContext` — the nearest `ToneField`: name, control id,
 *   error/description lookup and invalid/disabled/required state for child
 *   controls (ToneInput / ToneTextarea).
 * - `ToneFieldsetContext` — the nearest `ToneFieldset` disabled state.
 * - `ToneFormErrorsContext` — the raw `errors` map (Tone API parity).
 *
 * NSH has no DOM form element, FormData or id references; controls register
 * `() => value` getters with the form by `name` so `onFormSubmit(values)`
 * receives live values without serializing anywhere.
 */
import { cleanup, context } from "nsh";
import type { ToneFormValidationMode } from "../looks";

export type ToneFormErrorsMap = Record<string, string | string[] | undefined>;

/** What `onSubmit` receives (NSH's form submit event, replacing the DOM event). */
export interface ToneFormSubmitEvent {
  /** Current form values (registered controls + explicit `values`). */
  readonly values: Record<string, unknown>;
  /** The current errors map, as passed to the form. */
  readonly errors: ToneFormErrorsMap;
  /** Prevents `onFormSubmit` from running for this submission. */
  preventDefault(): void;
  readonly defaultPrevented: boolean;
}

export interface ToneFormContextValue {
  errors: () => ToneFormErrorsMap | undefined;
  errorFor: (name?: string) => string | null;
  validationMode: () => ToneFormValidationMode;
  submitted: () => boolean;
  registerValue: (name: string, getter: () => unknown) => () => void;
  registerValidity: (getter: () => boolean) => () => void;
  submit: () => void;
  values: () => Record<string, unknown>;
}

export interface ToneFieldContextValue {
  controlId: string;
  name?: string;
  hasLabel: () => boolean;
  errorMessage: () => string | undefined;
  description: () => string | undefined;
  invalid: () => boolean;
  disabled: () => boolean;
  required: () => boolean;
}

export interface ToneFieldsetContextValue {
  disabled: () => boolean;
}

export const ToneFormErrorsContext = context<ToneFormErrorsMap | undefined>(undefined);
export const ToneFormContext = context<ToneFormContextValue | null>(null);
export const ToneFieldContext = context<ToneFieldContextValue | null>(null);
export const ToneFieldsetContext = context<ToneFieldsetContextValue | null>(null);

/** Extracts the first non-empty message from a form errors map entry. */
export function resolveToneFormError(
  errors: ToneFormErrorsMap | undefined,
  name?: string
): string | null {
  if (!errors || !name) return null;
  const entry = errors[name];
  if (typeof entry === "string" && entry.length > 0) return entry;
  if (Array.isArray(entry)) {
    const first = entry.find((item) => typeof item === "string" && item.length > 0);
    return typeof first === "string" ? first : null;
  }
  return null;
}

/** Drops undefined entries from a ToneForm errors map (Tone's BaseForm normalization). */
export function normalizeToneFormErrors(
  errors: ToneFormErrorsMap | undefined
): Record<string, string | string[]> | undefined {
  if (!errors) return undefined;
  const out: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(errors)) {
    if (value !== undefined) out[key] = value;
  }
  return out;
}

/** Whether any entry of an errors map carries a non-empty message. */
export function toneFormErrorsHaveAny(errors: ToneFormErrorsMap | undefined): boolean {
  if (!errors) return false;
  for (const value of Object.values(errors)) {
    if (typeof value === "string" && value.trim().length > 0) return true;
    if (Array.isArray(value) && value.some((item) => typeof item === "string" && item.trim().length > 0)) {
      return true;
    }
  }
  return false;
}

/** The nearest ToneForm context (null outside a form). */
export function useToneFormContext(): ToneFormContextValue | null {
  return ToneFormContext();
}

/** The nearest ToneField context (null outside a field). */
export function useToneFieldContext(): ToneFieldContextValue | null {
  return ToneFieldContext();
}

/** Resolves the validation message for `name` from the nearest ToneForm or errors context. */
export function useToneFormError(name?: string): string | null {
  const form = ToneFormContext();
  if (form) return form.errorFor(name);
  return resolveToneFormError(ToneFormErrorsContext(), name);
}

/**
 * Registers a control's live value getter under `name` with the nearest
 * ToneForm while the component is mounted. Does nothing outside a form.
 */
export function useToneFormValue(name: string | undefined, getter: () => unknown): void {
  const form = ToneFormContext();
  if (form && name) {
    const unregister = form.registerValue(name, getter);
    cleanup(unregister);
  }
}
