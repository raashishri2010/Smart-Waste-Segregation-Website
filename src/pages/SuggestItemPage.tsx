import {
  AlertCircle,
  CheckCircle2,
  Database,
  Loader2,
  LogIn,
  LogOut,
  Trash2,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { CornerLeafDetail } from '../components/BotanicalBackdrop';
import { SuggestedItem } from '../data/wasteData';
import { NavigateOptions, PageId } from '../types/navigation';

interface SuggestItemPageProps {
  initialItemName?: string;
  suggestions: SuggestedItem[];
  suggestionsLoading: boolean;
  suggestionsError: string | null;
  onRetrySuggestions: () => void;
  onAddSuggestion: (
    itemName: string,
    notes: string
  ) => Promise<SuggestedItem>;
  onRemoveSuggestion: (id: string) => Promise<void>;
  reviewerEmail: string | null;
  onSignInReviewer: () => Promise<void>;
  onSignOutReviewer: () => Promise<void>;
  onNavigate: (page: PageId, options?: NavigateOptions) => void;
}

export function SuggestItemPage({
  initialItemName = '',
  suggestions,
  suggestionsLoading,
  suggestionsError,
  onRetrySuggestions,
  onAddSuggestion,
  onRemoveSuggestion,
  reviewerEmail,
  onSignInReviewer,
  onSignOutReviewer,
  onNavigate,
}: SuggestItemPageProps) {
  const [itemName, setItemName] = useState(initialItemName);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (initialItemName) {
      setItemName(initialItemName);
      setErrorMsg('');
    }
  }, [initialItemName]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = itemName.trim();
    const trimmedNotes = notes.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter an item name before submitting.');
      setLastSubmitted(null);
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setErrorMsg('Item name must be between 2 and 120 characters.');
      setLastSubmitted(null);
      return;
    }

    if (trimmedNotes.length > 600) {
      setErrorMsg('Notes must be 600 characters or fewer.');
      setLastSubmitted(null);
      return;
    }

    setErrorMsg('');
    setSubmitError('');
    setIsSubmitting(true);

    try {
      await onAddSuggestion(trimmedName, trimmedNotes);
      setLastSubmitted(trimmedName);
      setItemName('');
      setNotes('');
    } catch (error) {
      setLastSubmitted(null);
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not save suggestion to Firestore.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteError('');
    setDeletingId(id);
    try {
      await onRemoveSuggestion(id);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Unable to delete saved suggestion.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleAuthAction = async () => {
    setDeleteError('');
    setAuthLoading(true);
    try {
      if (reviewerEmail) {
        await onSignOutReviewer();
      } else {
        await onSignInReviewer();
      }
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Google sign-in failed. Please try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="pt-8 sm:pt-10 space-y-8">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#D5E0D9]">
        <p className="text-xs font-semibold text-[#15613D] mb-1.5">
          Community Item Feedback
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1A221E]">
          Suggest an Item
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#38443E] max-w-2xl">
          Found an item on campus that is missing from the guide or has confusing packaging? Submit it below so it is saved persistently in Cloud Firestore for volunteer review.
        </p>
      </div>

      {/* Main Two-Column Form & Persistent Firestore List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <section
          aria-label="Suggest a waste item form"
          className="lg:col-span-7 relative overflow-hidden surface-3d border border-[#D4E2D8] rounded-2xl p-6 sm:p-8"
        >
          <CornerLeafDetail position="top-right" tone="mint" />
          <div className="relative z-10">
            {/* Persistence Disclosure */}
            <div className="mb-6 bg-[#F3F8F4] border border-[#D5E0D9] rounded-xl p-4 flex items-start gap-3">
              <Database
                className="w-5 h-5 text-[#15613D] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-xs sm:text-sm text-[#38443E] leading-relaxed">
                <span className="font-bold text-[#1A221E]">
                  Saved persistently in Cloud Firestore.
                </span>{' '}
                Submitted items are validated on the server and remain available across reloads until reviewed.
              </div>
            </div>

            {/* Confirmation Banner */}
            {lastSubmitted && (
              <div
                role="status"
                aria-live="polite"
                className="mb-6 bg-[#EAF3EC] border border-[#9AB8A6] rounded-xl p-4 flex items-start gap-3"
              >
                <CheckCircle2
                  className="w-5 h-5 text-[#15613D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1 text-sm text-[#1A221E]">
                  <p className="font-bold">
                    Suggestion saved for &ldquo;{lastSubmitted}&rdquo;
                  </p>
                  <p className="text-xs text-[#38443E]">
                    Stored in Cloud Firestore with status &ldquo;pending&rdquo; and shown in the Saved Suggestions list.
                  </p>
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mb-6 bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex items-start gap-3 text-sm text-[#991B1B]"
              >
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="suggest-item-name"
                  className="block text-sm font-semibold text-[#1A221E] mb-1.5"
                >
                  Item name <span className="text-[#92400E]">(required)</span>
                </label>
                <input
                  id="suggest-item-name"
                  type="text"
                  required
                  maxLength={120}
                  value={itemName}
                  onChange={(e) => {
                    setItemName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                    if (submitError) setSubmitError('');
                  }}
                  aria-invalid={Boolean(errorMsg)}
                  aria-describedby={errorMsg ? 'suggest-item-error' : undefined}
                  placeholder="e.g. Foil-lined burger wrapper, Cold brew cup, Marker pen"
                  className={`w-full h-12 px-4 rounded-xl bg-white border text-sm sm:text-base text-[#1A221E] placeholder:text-[#6C7B73] focus:outline-none focus:ring-2 ${
                    errorMsg
                      ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
                      : 'border-[#C3D4C9] focus:border-[#15613D] focus:ring-[#15613D]/20'
                  }`}
                />
                {errorMsg && (
                  <p
                    id="suggest-item-error"
                    role="alert"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5B6962]">
                  <span>Examples:</span>
                  {[
                    'Foil-lined burger wrapper',
                    'Cold brew cup lid',
                    'Empty whiteboard marker',
                  ].map((example, idx) => (
                    <span
                      key={example}
                      className="inline-flex items-center gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setItemName(example);
                          setErrorMsg('');
                        }}
                        className="font-medium text-[#15613D] hover:underline cursor-pointer"
                      >
                        {example}
                      </button>
                      {idx < 2 && (
                        <span aria-hidden="true" className="text-[#9DB0A5]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="suggest-item-notes"
                    className="block text-sm font-semibold text-[#1A221E]"
                  >
                    Optional notes
                  </label>
                  <span className="text-[11px] font-mono text-[#5B6962]">
                    {notes.trim().length}/600
                  </span>
                </div>
                <textarea
                  id="suggest-item-notes"
                  rows={4}
                  maxLength={600}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Where on campus was it found, what material does it look like, or why is the disposal bin unclear?"
                  className="w-full p-4 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] placeholder:text-[#6C7B73] focus:outline-none focus:border-[#15613D] focus:ring-2 focus:ring-[#15613D]/20 resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 rounded-xl text-white text-sm font-semibold btn-3d-primary disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {isSubmitting && (
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {isSubmitting ? 'Saving...' : 'Submit Suggestion'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('search')}
                  className="text-xs font-semibold text-[#145337] hover:underline cursor-pointer"
                >
                  Back to Search Waste
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Persistent Suggestions Column */}
        <aside
          aria-label="Saved community suggestions"
          className="lg:col-span-5 surface-3d border border-[#D4E2D8] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EBF1ED]">
            <h2 className="text-base font-bold text-[#1A221E]">
              Saved Suggestions
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#5B6962]">
              {suggestionsLoading
                ? 'Loading...'
                : `${suggestions.length} item${
                    suggestions.length === 1 ? '' : 's'
                  }`}
            </span>
          </div>

          {/* Reviewer moderation bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6962]">
            <span>
              {reviewerEmail
                ? `Reviewer: ${reviewerEmail}`
                : 'Volunteer moderation (reviewer sign-in)'}
            </span>
            <button
              type="button"
              onClick={() => void handleAuthAction()}
              disabled={authLoading}
              className="inline-flex items-center gap-1 font-semibold text-[#15613D] hover:underline disabled:opacity-60 cursor-pointer"
            >
              {reviewerEmail ? (
                <>
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reviewer sign in</span>
                </>
              )}
            </button>
          </div>

          {deleteError && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]"
            >
              {deleteError}
            </div>
          )}

          {suggestionsLoading ? (
            <div className="rounded-xl bg-[#F3F8F4] border border-[#EBF1ED] p-6 flex items-center justify-center gap-2 text-xs text-[#5B6962]">
              <Loader2
                className="w-4 h-4 animate-spin text-[#15613D]"
                aria-hidden="true"
              />
              <span>Loading saved suggestions from Firestore...</span>
            </div>
          ) : suggestionsError ? (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 space-y-2 text-xs text-[#991B1B]"
            >
              <p>{suggestionsError}</p>
              <button
                type="button"
                onClick={onRetrySuggestions}
                className="px-3 py-1 rounded-lg bg-white border border-[#FCA5A5] font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="rounded-xl bg-[#F3F8F4] border border-[#EBF1ED] p-5 text-center">
              <p className="text-sm font-semibold text-[#38443E]">
                No suggestions saved yet
              </p>
              <p className="mt-1 text-xs text-[#5B6962]">
                Submit an item using the form to store it in Cloud Firestore for volunteer review.
              </p>
            </div>
          ) : (
            <ul className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {suggestions.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-[#D5E0D9] bg-[#FAFCFB] p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-bold text-[#1A221E] break-words">
                      {entry.itemName}
                    </p>
                    {entry.notes ? (
                      <p className="text-xs text-[#38443E] leading-relaxed break-words">
                        {entry.notes}
                      </p>
                    ) : (
                      <p className="text-xs text-[#6C7B73] italic">
                        No notes provided
                      </p>
                    )}
                    <p className="text-[11px] text-[#5B6962] pt-1">
                      Submitted {entry.submittedAt} · Status: {entry.status}
                    </p>
                  </div>

                  {reviewerEmail && (
                    <button
                      type="button"
                      disabled={deletingId === entry.id}
                      onClick={() => void handleDelete(entry.id)}
                      aria-label={`Remove ${entry.itemName}`}
                      className="p-1.5 rounded-lg text-[#5B6962] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/50 disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
                    >
                      {deletingId === entry.id ? (
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
