'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { type User } from 'firebase/auth';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderOpen,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildResponsesCsv,
  detectItemDisplayLabel,
  draftToGoogleItem,
  extractAnswerText,
  getTemplateRequests,
  isEditableQuestionItem,
  itemToDraft,
  questionKindLabel,
  validateQuestionDraft,
  type DriveFormFile,
  type FormStarterTemplate,
  type GoogleForm,
  type GoogleFormItem,
  type GoogleFormResponse,
  type QuestionDraft,
  type QuestionKind,
} from '@/lib/forms-types';
import { WorkspaceApiError, formsClient } from '@/lib/forms-client';
import {
  initWorkspaceAuth,
  signInWithGoogleWorkspace,
  signOutWorkspace,
} from '@/lib/workspace-auth';
import { ConfirmDialog } from './ConfirmDialog';
import { GoogleSignInButton } from './GoogleSignInButton';
import { Header } from './Header';
import { ResponseInspectorSheet } from './ResponseInspectorSheet';

type WorkspaceTab = 'editor' | 'responses' | 'preview';

interface PendingConfirmation {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  action: () => Promise<void>;
}

const EMPTY_QUESTION_DRAFT: QuestionDraft = {
  title: '',
  description: '',
  kind: 'SHORT_TEXT',
  required: false,
  options: ['Option 1', 'Option 2'],
  scaleLow: 1,
  scaleHigh: 5,
  scaleLowLabel: 'Low',
  scaleHighLabel: 'High',
};

const QUESTION_KINDS: QuestionKind[] = [
  'SHORT_TEXT',
  'PARAGRAPH',
  'MULTIPLE_CHOICE',
  'CHECKBOX',
  'DROPDOWN',
  'SCALE',
];

function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function FormsWorkspace() {
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [driveForms, setDriveForms] = useState<DriveFormFile[]>([]);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveSearch, setDriveSearch] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [activeForm, setActiveForm] = useState<GoogleForm | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [responses, setResponses] = useState<GoogleFormResponse[]>([]);
  const [responsesTruncated, setResponsesTruncated] = useState(false);
  const [responsesLoading, setResponsesLoading] = useState(false);
  const [responseFilter, setResponseFilter] = useState('');
  const [inspectedResponse, setInspectedResponse] =
    useState<GoogleFormResponse | null>(null);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('editor');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusConflict, setStatusConflict] = useState(false);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Create new form controls
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFormTemplate, setNewFormTemplate] =
    useState<FormStarterTemplate>('booking');
  const [newFormTitle, setNewFormTitle] = useState('');
  const [creatingForm, setCreatingForm] = useState(false);

  // Form header metadata editor
  const [titleDraft, setTitleDraft] = useState('');
  const [descriptionDraft, setDescriptionDraft] = useState('');

  // Question editor & creator state
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<QuestionDraft>(
    EMPTY_QUESTION_DRAFT
  );
  const [editValidationError, setEditValidationError] = useState<string | null>(
    null
  );
  const [newQuestionDraft, setNewQuestionDraft] = useState<QuestionDraft>(
    EMPTY_QUESTION_DRAFT
  );
  const [draftValidationError, setDraftValidationError] = useState<
    string | null
  >(null);
  const [showAddQuestion, setShowAddQuestion] = useState(false);

  // Confirmation modal state
  const [confirmState, setConfirmState] =
    useState<PendingConfirmation | null>(null);
  const [mutationPending, setMutationPending] = useState(false);

  const formDetailsAbortRef = useRef<AbortController | null>(null);
  const driveAbortRef = useRef<AbortController | null>(null);
  const successTimerRef = useRef<number | null>(null);
  const copyLinkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      formDetailsAbortRef.current?.abort();
      driveAbortRef.current?.abort();
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
      }
      if (copyLinkTimerRef.current !== null) {
        window.clearTimeout(copyLinkTimerRef.current);
      }
    };
  }, []);

  const notifySuccess = useCallback((message: string) => {
    setStatusError(null);
    setStatusConflict(false);
    setStatusSuccess(message);
    if (successTimerRef.current !== null) {
      window.clearTimeout(successTimerRef.current);
    }
    successTimerRef.current = window.setTimeout(() => {
      setStatusSuccess((prev) => (prev === message ? null : prev));
    }, 4000);
  }, []);

  const handleWorkspaceError = useCallback((err: unknown) => {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    if (err instanceof WorkspaceApiError) {
      if (err.code === 'UNAUTHORIZED') {
        setSessionExpired(true);
      }
      setStatusConflict(err.code === 'CONFLICT');
      setStatusError(err.message);
      return;
    }
    setStatusConflict(false);
    setStatusError(
      err instanceof Error ? err.message : 'Request failed. Please try again.'
    );
  }, []);

  const loadFormDetails = useCallback(
    async (formId: string) => {
      formDetailsAbortRef.current?.abort();
      const controller = new AbortController();
      formDetailsAbortRef.current = controller;

      setFormLoading(true);
      setResponsesLoading(true);
      setStatusError(null);
      setStatusConflict(false);
      setEditingIndex(null);
      setEditValidationError(null);
      setInspectedResponse(null);
      try {
        const [form, responsesData] = await Promise.all([
          formsClient.getForm(formId, controller.signal),
          formsClient.getResponses(formId, controller.signal),
        ]);
        if (controller.signal.aborted) return;

        setActiveForm(form);
        setTitleDraft(form.info?.title ?? '');
        setDescriptionDraft(form.info?.description ?? '');
        setResponses(responsesData.responses ?? []);
        setResponsesTruncated(Boolean(responsesData.truncated));
      } catch (err) {
        handleWorkspaceError(err);
      } finally {
        if (!controller.signal.aborted) {
          setFormLoading(false);
          setResponsesLoading(false);
        }
      }
    },
    [handleWorkspaceError]
  );

  const loadDriveForms = useCallback(
    async (searchTerm = '', autoSelectFirst = false) => {
      driveAbortRef.current?.abort();
      const controller = new AbortController();
      driveAbortRef.current = controller;

      setDriveLoading(true);
      setStatusError(null);
      try {
        const data = await formsClient.listDriveForms(
          searchTerm,
          controller.signal
        );
        if (controller.signal.aborted) return;

        const files = data.files ?? [];
        setDriveForms(files);
        if (autoSelectFirst && files.length > 0) {
          setSelectedFormId(files[0].id);
          await loadFormDetails(files[0].id);
        }
      } catch (err) {
        handleWorkspaceError(err);
      } finally {
        if (!controller.signal.aborted) {
          setDriveLoading(false);
        }
      }
    },
    [handleWorkspaceError, loadFormDetails]
  );

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
        setSessionExpired(false);
        void loadDriveForms('', true);
      },
      () => {
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, [loadDriveForms]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setStatusError(null);
    const prevUid = user?.uid ?? null;
    const wasActiveSession = !needsAuth;
    try {
      const { user: signedInUser } = await signInWithGoogleWorkspace();
      const isSameAccountReconnect =
        wasActiveSession && (!prevUid || prevUid === signedInUser.uid);

      setUser(signedInUser);
      setNeedsAuth(false);
      setSessionExpired(false);

      if (isSameAccountReconnect) {
        notifySuccess(
          'Google Workspace session reconnected. Your drafts are intact.'
        );
      } else {
        setSelectedFormId(null);
        setActiveForm(null);
        setResponses([]);
        setResponsesTruncated(false);
        setEditingIndex(null);
        setShowAddQuestion(false);
        await loadDriveForms('', true);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not complete Google sign-in.';
      setStatusError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    formDetailsAbortRef.current?.abort();
    driveAbortRef.current?.abort();
    await signOutWorkspace();
    setUser(null);
    setNeedsAuth(true);
    setSessionExpired(false);
    setDriveForms([]);
    setSelectedFormId(null);
    setActiveForm(null);
    setResponses([]);
    setResponsesTruncated(false);
  };

  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingForm(true);
    setStatusError(null);
    try {
      const starter = getTemplateRequests(newFormTemplate);
      const created = await formsClient.createForm({
        title: newFormTitle.trim() || starter.title,
        description: starter.description,
        items: starter.items,
      });

      setShowCreateForm(false);
      setNewFormTitle('');
      setSelectedFormId(created.formId);
      setActiveForm(created);
      setResponses([]);
      setResponsesTruncated(false);
      setTitleDraft(created.info?.title ?? '');
      setDescriptionDraft(created.info?.description ?? '');
      setActiveTab('editor');
      await loadDriveForms(driveSearch, false);
      notifySuccess(`Created "${created.info?.title || 'New Form'}" in Drive.`);
    } catch (err) {
      handleWorkspaceError(err);
    } finally {
      setCreatingForm(false);
    }
  };

  const executeBatchUpdate = async (
    formId: string,
    requests: Record<string, unknown>[],
    successMsg: string
  ) => {
    setMutationPending(true);
    try {
      const result = await formsClient.batchUpdateForm(
        formId,
        requests,
        activeForm?.revisionId
      );
      if (result.form) {
        setActiveForm(result.form);
        setTitleDraft(result.form.info?.title ?? '');
        setDescriptionDraft(result.form.info?.description ?? '');
      } else {
        await loadFormDetails(formId);
      }
      await loadDriveForms(driveSearch);
      notifySuccess(successMsg);
    } catch (err) {
      handleWorkspaceError(err);
      throw err;
    } finally {
      setMutationPending(false);
      setConfirmState(null);
    }
  };

  const requestSaveFormInfo = () => {
    if (!activeForm) return;
    const nextTitle = titleDraft.trim() || 'Untitled Form';
    const nextDesc = descriptionDraft.trim();
    setConfirmState({
      title: 'Update form title and description?',
      description: `This will update "${activeForm.info?.title || 'this form'}" on Google Forms to "${nextTitle}".`,
      confirmLabel: 'Save Changes',
      action: async () => {
        await executeBatchUpdate(
          activeForm.formId,
          [
            {
              updateFormInfo: {
                info: {
                  title: nextTitle,
                  description: nextDesc,
                },
                updateMask: 'title,description',
              },
            },
          ],
          'Form title and description updated.'
        );
      },
    });
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeForm) return;

    const validationError = validateQuestionDraft(newQuestionDraft);
    if (validationError) {
      setDraftValidationError(validationError);
      return;
    }
    setDraftValidationError(null);

    const newItem = draftToGoogleItem(newQuestionDraft);
    const nextIndex = activeForm.items?.length ?? 0;

    try {
      await executeBatchUpdate(
        activeForm.formId,
        [
          {
            createItem: {
              item: newItem,
              location: { index: nextIndex },
            },
          },
        ],
        `Added question "${newItem.title}".`
      );
      setNewQuestionDraft(EMPTY_QUESTION_DRAFT);
      setShowAddQuestion(false);
    } catch {
      // Error surfaced via executeBatchUpdate -> handleWorkspaceError
    }
  };

  const requestSaveQuestionEdit = (index: number) => {
    if (!activeForm) return;
    const validationError = validateQuestionDraft(editDraft);
    if (validationError) {
      setEditValidationError(validationError);
      return;
    }
    setEditValidationError(null);

    const updatedItem = draftToGoogleItem(editDraft);
    setConfirmState({
      title: 'Overwrite existing question?',
      description: `Save updated wording and options for "${updatedItem.title}" in "${activeForm.info?.title || 'this form'}"?`,
      confirmLabel: 'Update Question',
      action: async () => {
        await executeBatchUpdate(
          activeForm.formId,
          [
            {
              updateItem: {
                item: updatedItem,
                location: { index },
                updateMask: 'title,description,questionItem',
              },
            },
          ],
          `Updated question "${updatedItem.title}".`
        );
        setEditingIndex(null);
      },
    });
  };

  const moveQuestionDirectly = async (fromIndex: number, toIndex: number) => {
    if (!activeForm || !activeForm.items) return;
    const itemTitle =
      activeForm.items[fromIndex]?.title || `Question ${fromIndex + 1}`;
    try {
      await executeBatchUpdate(
        activeForm.formId,
        [
          {
            moveItem: {
              originalLocation: { index: fromIndex },
              newLocation: { index: toIndex },
            },
          },
        ],
        `Moved "${itemTitle}" to position ${toIndex + 1}.`
      );
      setEditingIndex((prev) => {
        if (prev === null) return null;
        if (prev === fromIndex) return toIndex;
        if (fromIndex < toIndex && prev > fromIndex && prev <= toIndex) {
          return prev - 1;
        }
        if (fromIndex > toIndex && prev >= toIndex && prev < fromIndex) {
          return prev + 1;
        }
        return prev;
      });
    } catch {
      // Error surfaced via handleWorkspaceError
    }
  };

  const requestDeleteQuestion = (index: number, item: GoogleFormItem) => {
    if (!activeForm) return;
    setConfirmState({
      title: 'Delete question from Google Form?',
      description: `Remove "${item.title || `Question ${index + 1}`}" from "${activeForm.info?.title || 'this form'}"? Existing submitted answers remain in Google Forms history, but the question will no longer appear to respondents.`,
      confirmLabel: 'Delete Question',
      destructive: true,
      action: async () => {
        await executeBatchUpdate(
          activeForm.formId,
          [
            {
              deleteItem: {
                location: { index },
              },
            },
          ],
          `Deleted question "${item.title || `Question ${index + 1}`}".`
        );
        setEditingIndex((prev) => {
          if (prev === null) return null;
          if (prev === index) return null;
          return prev > index ? prev - 1 : prev;
        });
      },
    });
  };

  const requestTrashForm = () => {
    if (!activeForm) return;
    const targetId = activeForm.formId;
    const targetTitle = activeForm.info?.title || 'this form';
    setConfirmState({
      title: 'Move form to Google Drive Trash?',
      description: `"${targetTitle}" will be moved to your Google Drive Trash and removed from this workspace list.`,
      confirmLabel: 'Move to Trash',
      destructive: true,
      action: async () => {
        setMutationPending(true);
        try {
          await formsClient.trashForm(targetId);
          setActiveForm(null);
          setSelectedFormId(null);
          setResponses([]);
          setResponsesTruncated(false);
          await loadDriveForms(driveSearch);
          notifySuccess(`Moved "${targetTitle}" to Google Drive Trash.`);
        } catch (err) {
          handleWorkspaceError(err);
        } finally {
          setMutationPending(false);
          setConfirmState(null);
        }
      },
    });
  };

  const hasUnsavedInfoChanges = Boolean(
    activeForm &&
      (titleDraft !== (activeForm.info?.title ?? '') ||
        descriptionDraft !== (activeForm.info?.description ?? '') ||
        editingIndex !== null ||
        (showAddQuestion &&
          Boolean(
            newQuestionDraft.title.trim() ||
              newQuestionDraft.description.trim()
          )))
  );

  const handleSelectDriveForm = (fileId: string) => {
    if (fileId === selectedFormId) {
      setMobileSidebarOpen(false);
      return;
    }

    const switchForm = () => {
      setSelectedFormId(fileId);
      setMobileSidebarOpen(false);
      void loadFormDetails(fileId);
    };

    if (hasUnsavedInfoChanges) {
      setConfirmState({
        title: 'Discard unsaved form edits?',
        description:
          'You have unsaved edits in the current form. Switching forms will discard your local draft.',
        confirmLabel: 'Discard & Switch',
        destructive: true,
        action: async () => {
          setConfirmState(null);
          switchForm();
        },
      });
      return;
    }

    switchForm();
  };

  const questionItems = useMemo(
    () =>
      (activeForm?.items ?? []).filter((item) =>
        Boolean(item.questionItem?.question?.questionId)
      ),
    [activeForm]
  );

  const filteredResponses = useMemo(() => {
    const q = responseFilter.trim().toLowerCase();
    if (!q) return responses;
    return responses.filter((resp) => {
      if (resp.responseId.toLowerCase().includes(q)) return true;
      return questionItems.some((item) =>
        extractAnswerText(resp, item.questionItem?.question?.questionId)
          .toLowerCase()
          .includes(q)
      );
    });
  }, [responses, responseFilter, questionItems]);

  const handleExportCsv = () => {
    if (!activeForm) return;
    const csv = buildResponsesCsv(activeForm, filteredResponses);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = (activeForm.info?.title || 'kangaroo-form')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${slug || 'kangaroo-form'}-responses.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyResponderUrl = async () => {
    if (!activeForm?.responderUri) return;
    try {
      await navigator.clipboard.writeText(activeForm.responderUri);
      setCopiedLink(true);
      if (copyLinkTimerRef.current !== null) {
        window.clearTimeout(copyLinkTimerRef.current);
      }
      copyLinkTimerRef.current = window.setTimeout(
        () => setCopiedLink(false),
        2400
      );
    } catch {
      setCopiedLink(false);
    }
  };

  const latestSubmission = useMemo(() => {
    if (responses.length === 0) return '—';
    const sorted = [...responses].sort((a, b) =>
      (b.lastSubmittedTime || b.createTime || '').localeCompare(
        a.lastSubmittedTime || a.createTime || ''
      )
    );
    return formatShortDate(
      sorted[0]?.lastSubmittedTime || sorted[0]?.createTime
    );
  }, [responses]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Header />

      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[var(--line)] bg-[var(--surface-elevated)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted)]">
            <Link href="/" className="hover:text-[var(--text)]">
              Kangaroo Bar
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[var(--text)]">
              Forms Studio
            </span>
            {activeForm?.info?.title && (
              <>
                <span aria-hidden="true">/</span>
                <span className="max-w-[200px] truncate text-[var(--accent)] sm:max-w-xs">
                  {activeForm.info.title}
                </span>
              </>
            )}
          </div>

          {!needsAuth && user && (
            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-xs text-[var(--muted)] sm:inline">
                {user.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-10 items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Non-destructive Session Reconnect Banner (preserves unsaved drafts) */}
      {!needsAuth && sessionExpired && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-10">
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 border px-4 py-3 text-sm"
            style={{
              borderColor: 'var(--warning-border)',
              backgroundColor: 'var(--warning-surface)',
              color: 'var(--warning)',
            }}
          >
            <span>
              Your Google Workspace session expired. Reconnect now without
              losing your unsaved form drafts.
            </span>
            <button
              type="button"
              onClick={() => void handleSignIn()}
              disabled={authLoading}
              className="min-h-10 shrink-0 bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-60"
            >
              {authLoading ? 'Reconnecting…' : 'Reconnect Google'}
            </button>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {(statusError || statusSuccess) && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-10">
          {statusError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-4 border px-4 py-3 text-sm font-medium"
              style={{
                borderColor: 'var(--danger-border)',
                backgroundColor: 'var(--danger-surface)',
                color: 'var(--danger)',
              }}
            >
              <span className="min-w-0 flex-1">{statusError}</span>
              <div className="flex items-center gap-2">
                {statusConflict && activeForm && (
                  <button
                    type="button"
                    onClick={() => void loadFormDetails(activeForm.formId)}
                    disabled={formLoading}
                    className="inline-flex min-h-9 items-center gap-1.5 bg-[var(--accent)] px-3 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${formLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Reload Latest Form</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setStatusError(null);
                    setStatusConflict(false);
                  }}
                  aria-label="Dismiss error"
                  className="p-1 hover:opacity-75"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
          {statusSuccess && (
            <div
              role="status"
              className="flex items-center justify-between gap-4 border px-4 py-3 text-sm font-medium"
              style={{
                borderColor: 'var(--success-border)',
                backgroundColor: 'var(--success-surface)',
                color: 'var(--success)',
              }}
            >
              <span>{statusSuccess}</span>
              <button
                type="button"
                onClick={() => setStatusSuccess(null)}
                aria-label="Dismiss message"
                className="p-1 hover:opacity-75"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Auth Gate vs Workspace */}
      {needsAuth ? (
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-8 sm:p-12">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              Google Workspace · Forms &amp; Drive
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Connect Google Forms for Kangaroo Bar.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
              Sign in with your Google account to browse Drive forms, build
              table booking and feedback forms, edit questions, and inspect
              submitted responses. Your session token stays strictly in memory
              and is never saved to browser storage.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <GoogleSignInButton
                onClick={handleSignIn}
                disabled={authLoading}
                label={authLoading ? 'Connecting...' : 'Sign in with Google'}
              />
              <Link
                href="/"
                className="inline-flex min-h-11 items-center border border-[var(--line)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
              >
                Back to Landing Page
              </Link>
            </div>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10">
          {/* Mobile Drive Sidebar Toggle */}
          <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((v) => !v)}
              className="inline-flex min-h-11 items-center gap-2 border border-[var(--line)] bg-[var(--surface-elevated)] px-4 text-xs font-semibold"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>{mobileSidebarOpen ? 'Hide Forms List' : 'Browse Drive Forms'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex min-h-11 items-center gap-1.5 bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Form</span>
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Sidebar: Drive Forms Browser */}
            <aside
              aria-label="Google Drive Forms"
              className={`lg:col-span-4 xl:col-span-3 ${
                mobileSidebarOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold tracking-tight">
                    Your Google Forms
                  </h2>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void loadDriveForms(driveSearch)}
                      aria-label="Refresh Google Drive forms"
                      className="inline-flex min-h-10 min-w-10 items-center justify-center border border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${
                          driveLoading ? 'animate-spin' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm((v) => !v)}
                      className="hidden min-h-10 items-center gap-1 bg-[var(--accent)] px-3 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] lg:inline-flex"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>New</span>
                    </button>
                  </div>
                </div>

                {/* New Form Creator Panel */}
                {showCreateForm && (
                  <form
                    onSubmit={handleCreateForm}
                    className="mt-4 space-y-3 border border-[var(--line)] bg-[var(--bg)] p-3"
                  >
                    <p className="text-xs font-bold text-[var(--text)]">
                      Create Google Form
                    </p>
                    <div>
                      <label
                        htmlFor="new-form-template"
                        className="block text-xs text-[var(--muted)]"
                      >
                        Starter Template
                      </label>
                      <select
                        id="new-form-template"
                        value={newFormTemplate}
                        onChange={(e) =>
                          setNewFormTemplate(
                            e.target.value as FormStarterTemplate
                          )
                        }
                        className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--surface-elevated)] px-2.5 text-xs text-[var(--text)]"
                      >
                        <option value="booking">
                          Kangaroo Bar Table Booking
                        </option>
                        <option value="feedback">
                          Guest Nightlife Feedback
                        </option>
                        <option value="blank">Blank Form</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="new-form-title"
                        className="block text-xs text-[var(--muted)]"
                      >
                        Custom Title (optional)
                      </label>
                      <input
                        id="new-form-title"
                        type="text"
                        value={newFormTitle}
                        onChange={(e) => setNewFormTitle(e.target.value)}
                        placeholder="Uses template title if blank"
                        className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--surface-elevated)] px-2.5 text-xs text-[var(--text)]"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCreateForm(false)}
                        className="min-h-10 border border-[var(--line)] px-3 text-xs font-semibold text-[var(--muted)]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={creatingForm}
                        className="min-h-10 bg-[var(--accent)] px-3 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-60"
                      >
                        {creatingForm ? 'Creating...' : 'Create'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Search Drive Forms */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void loadDriveForms(driveSearch);
                  }}
                  className="relative mt-4"
                >
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={driveSearch}
                    onChange={(e) => setDriveSearch(e.target.value)}
                    placeholder="Search Drive forms..."
                    aria-label="Search Google Drive forms"
                    className="min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] pl-9 pr-3 text-xs text-[var(--text)] placeholder:text-[var(--muted)]"
                  />
                </form>

                {/* Form List */}
                <div className="mt-4 space-y-1.5">
                  {driveLoading ? (
                    <div className="space-y-2" aria-label="Loading forms">
                      {[1, 2, 3, 4].map((row) => (
                        <div
                          key={row}
                          className="h-14 animate-pulse border border-[var(--line)] bg-[var(--surface)]"
                        />
                      ))}
                    </div>
                  ) : driveForms.length === 0 ? (
                    <div className="border border-dashed border-[var(--line)] p-5 text-center">
                      <FolderOpen
                        className="mx-auto h-5 w-5 text-[var(--muted)]"
                        aria-hidden="true"
                      />
                      <p className="mt-2 text-xs font-semibold text-[var(--text)]">
                        No Google Forms found
                      </p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Create a booking or feedback form to get started.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowCreateForm(true)}
                        className="mt-3 min-h-10 bg-[var(--accent)] px-3 text-xs font-bold text-[var(--accent-ink)]"
                      >
                        Create First Form
                      </button>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[var(--line)] border border-[var(--line)]">
                      {driveForms.map((file) => {
                        const selected = selectedFormId === file.id;
                        return (
                          <li key={file.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectDriveForm(file.id)}
                              className={`flex w-full flex-col items-start gap-1 px-3 py-3 text-left transition-colors ${
                                selected
                                  ? 'bg-[var(--accent)]/12 text-[var(--text)]'
                                  : 'bg-[var(--bg)] text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
                              }`}
                            >
                              <span className="line-clamp-1 text-xs font-bold text-[var(--text)]">
                                {file.name}
                              </span>
                              <span className="font-mono text-[11px] tabular-nums text-[var(--muted)]">
                                Updated {formatShortDate(file.modifiedTime)}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </aside>

            {/* Right Main Workspace */}
            <section
              aria-label="Form editor and response workspace"
              className="lg:col-span-8 xl:col-span-9"
            >
              {!selectedFormId ? (
                <div className="flex min-h-[420px] flex-col items-center justify-center border border-[var(--line)] bg-[var(--surface-elevated)] p-8 text-center">
                  <FileText
                    className="h-8 w-8 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 text-xl font-bold">
                    Select or create a Google Form
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-[var(--muted)]">
                    Pick a form from Google Drive on the left, or start from a
                    Kangaroo Bar booking or guest feedback template.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(true)}
                    className="mt-6 min-h-11 bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-ink)]"
                  >
                    Create New Form
                  </button>
                </div>
              ) : formLoading && !activeForm ? (
                <div className="space-y-4 border border-[var(--line)] bg-[var(--surface-elevated)] p-6">
                  <div className="h-8 w-2/3 animate-pulse bg-[var(--surface)]" />
                  <div className="h-24 w-full animate-pulse bg-[var(--surface)]" />
                  <div className="h-32 w-full animate-pulse bg-[var(--surface)]" />
                </div>
              ) : activeForm ? (
                <div className="space-y-6">
                  {/* Workspace Toolbar & Tabs */}
                  <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div
                        role="tablist"
                        aria-label="Form workspace sections"
                        className="flex flex-wrap items-center gap-1 bg-[var(--bg)] p-1"
                      >
                        {(
                          [
                            { id: 'editor', label: 'Builder & Editor', icon: Edit3 },
                            {
                              id: 'responses',
                              label: `Responses (${responses.length})`,
                              icon: BarChart3,
                            },
                            { id: 'preview', label: 'Share & Preview', icon: Eye },
                          ] as const
                        ).map((tab) => {
                          const Icon = tab.icon;
                          const isSelected = activeTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              id={`workspace-tab-${tab.id}`}
                              type="button"
                              role="tab"
                              aria-selected={isSelected}
                              onClick={() => setActiveTab(tab.id)}
                              className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap px-3.5 text-xs font-semibold transition-colors ${
                                isSelected
                                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                  : 'text-[var(--muted)] hover:text-[var(--text)]'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void loadFormDetails(activeForm.formId)}
                          disabled={formLoading}
                          aria-label="Reload latest form revision"
                          className="inline-flex min-h-10 items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-60"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${formLoading ? 'animate-spin' : ''}`}
                            aria-hidden="true"
                          />
                          <span>Reload</span>
                        </button>
                        {activeForm.responderUri && (
                          <a
                            href={activeForm.responderUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                          >
                            <span>Live Form</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={requestTrashForm}
                          className="inline-flex min-h-10 items-center gap-1.5 border px-3 text-xs font-semibold transition-opacity hover:opacity-85"
                          style={{
                            borderColor: 'var(--danger-border)',
                            backgroundColor: 'var(--danger-surface)',
                            color: 'var(--danger)',
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Trash Form</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* TAB 1: BUILDER & EDITOR */}
                  {activeTab === 'editor' && (
                    <div className="space-y-6">
                      {/* Form Info Editor */}
                      <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-5 sm:p-6">
                        <div className="grid gap-4">
                          <div>
                            <label
                              htmlFor="form-title-input"
                              className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--muted)]"
                            >
                              Form Title
                            </label>
                            <input
                              id="form-title-input"
                              type="text"
                              value={titleDraft}
                              onChange={(e) => setTitleDraft(e.target.value)}
                              className="mt-1.5 min-h-11 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-lg font-bold text-[var(--text)]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="form-desc-input"
                              className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--muted)]"
                            >
                              Description
                            </label>
                            <textarea
                              id="form-desc-input"
                              rows={2}
                              value={descriptionDraft}
                              onChange={(e) =>
                                setDescriptionDraft(e.target.value)
                              }
                              placeholder="Add instructions or venue context for respondents..."
                              className="mt-1.5 w-full border border-[var(--line)] bg-[var(--bg)] p-3 text-sm text-[var(--text)]"
                            />
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={requestSaveFormInfo}
                              disabled={mutationPending}
                              className="min-h-11 bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
                            >
                              Save Title &amp; Description
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Questions List */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="text-base font-bold">
                            Questions ({activeForm.items?.length ?? 0})
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowAddQuestion((v) => !v)}
                            className="inline-flex min-h-11 items-center gap-1.5 bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Add Question</span>
                          </button>
                        </div>

                        {/* Add Question Drawer */}
                        {showAddQuestion && (
                          <form
                            onSubmit={handleAddQuestion}
                            className="space-y-4 border border-[var(--accent)] bg-[var(--surface-elevated)] p-5"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-bold text-[var(--accent)]">
                                New Question
                              </h4>
                              <button
                                type="button"
                                onClick={() => setShowAddQuestion(false)}
                                className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
                              >
                                Cancel
                              </button>
                            </div>

                            <QuestionDraftFields
                              draft={newQuestionDraft}
                              onChange={(next) => {
                                setNewQuestionDraft(next);
                                if (draftValidationError) {
                                  setDraftValidationError(
                                    validateQuestionDraft(next)
                                  );
                                }
                              }}
                              idPrefix="new-q"
                            />

                            {draftValidationError && (
                              <p
                                role="alert"
                                className="text-xs font-semibold"
                                style={{ color: 'var(--danger)' }}
                              >
                                {draftValidationError}
                              </p>
                            )}

                            <div className="flex justify-end gap-2">
                              <button
                                type="submit"
                                disabled={mutationPending}
                                className="min-h-11 bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-60"
                              >
                                {mutationPending
                                  ? 'Adding...'
                                  : 'Add Question to Form'}
                              </button>
                            </div>
                          </form>
                        )}

                        {(activeForm.items?.length ?? 0) === 0 ? (
                          <div className="border border-dashed border-[var(--line)] bg-[var(--surface-elevated)] p-8 text-center">
                            <p className="text-sm font-semibold">
                              This form has no questions yet.
                            </p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              Click &ldquo;Add Question&rdquo; above to build
                              your first field.
                            </p>
                          </div>
                        ) : (
                          (activeForm.items ?? []).map((item, idx) => {
                            const itemTypeLabel = detectItemDisplayLabel(item);
                            const canEditItem = isEditableQuestionItem(item);
                            const isEditing = editingIndex === idx;
                            const totalItems = activeForm.items?.length ?? 0;

                            return (
                              <div
                                key={item.itemId || idx}
                                className="border border-[var(--line)] bg-[var(--surface-elevated)] p-5"
                              >
                                {isEditing ? (
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                                        Editing Question {idx + 1}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setEditingIndex(null)}
                                        className="text-xs text-[var(--muted)] hover:text-[var(--text)]"
                                      >
                                        Cancel
                                      </button>
                                    </div>

                                    <QuestionDraftFields
                                      draft={editDraft}
                                      onChange={(next) => {
                                        setEditDraft(next);
                                        if (editValidationError) {
                                          setEditValidationError(
                                            validateQuestionDraft(next)
                                          );
                                        }
                                      }}
                                      idPrefix={`edit-q-${idx}`}
                                    />

                                    {editValidationError && (
                                      <p
                                        role="alert"
                                        className="text-xs font-semibold"
                                        style={{ color: 'var(--danger)' }}
                                      >
                                        {editValidationError}
                                      </p>
                                    )}

                                    <div className="flex justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          requestSaveQuestionEdit(idx)
                                        }
                                        disabled={mutationPending}
                                        className="min-h-11 bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-ink)]"
                                      >
                                        Update Question
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="space-y-2">
                                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--muted)]">
                                        <span className="font-semibold text-[var(--accent)]">
                                          {String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span>{itemTypeLabel}</span>
                                        {item.questionItem?.question
                                          ?.required && (
                                          <>
                                            <span aria-hidden="true">·</span>
                                            <span className="font-semibold text-[var(--text)]">
                                              Required
                                            </span>
                                          </>
                                        )}
                                      </div>

                                      <h4 className="text-base font-bold text-[var(--text)]">
                                        {item.title || 'Untitled item'}
                                      </h4>
                                      {item.description && (
                                        <p className="text-sm text-[var(--muted)]">
                                          {item.description}
                                        </p>
                                      )}

                                      {item.questionItem?.question
                                        ?.choiceQuestion?.options && (
                                        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                                          {item.questionItem.question.choiceQuestion.options.map(
                                            (opt, oIdx) => (
                                              <li key={oIdx}>
                                                • {opt.value}
                                              </li>
                                            )
                                          )}
                                        </ul>
                                      )}
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={idx === 0 || mutationPending}
                                        onClick={() =>
                                          void moveQuestionDirectly(idx, idx - 1)
                                        }
                                        aria-label="Move question up"
                                        className="inline-flex min-h-10 min-w-10 items-center justify-center border border-[var(--line)] bg-[var(--bg)] text-[var(--text)] disabled:opacity-40"
                                      >
                                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={
                                          idx === totalItems - 1 ||
                                          mutationPending
                                        }
                                        onClick={() =>
                                          void moveQuestionDirectly(idx, idx + 1)
                                        }
                                        aria-label="Move question down"
                                        className="inline-flex min-h-10 min-w-10 items-center justify-center border border-[var(--line)] bg-[var(--bg)] text-[var(--text)] disabled:opacity-40"
                                      >
                                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                      {canEditItem && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingIndex(idx);
                                            setEditValidationError(null);
                                            setEditDraft(itemToDraft(item));
                                          }}
                                          aria-label="Edit question"
                                          className="inline-flex min-h-10 items-center gap-1 border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                                        >
                                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span>Edit</span>
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          requestDeleteQuestion(idx, item)
                                        }
                                        aria-label="Delete question"
                                        className="inline-flex min-h-10 min-w-10 items-center justify-center border transition-opacity hover:opacity-85"
                                        style={{
                                          borderColor: 'var(--danger-border)',
                                          backgroundColor: 'var(--danger-surface)',
                                          color: 'var(--danger)',
                                        }}
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: RESPONSES & ANALYTICS */}
                  {activeTab === 'responses' && (
                    <div className="space-y-6">
                      {/* Metric Strip */}
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-4">
                          <p className="text-xs text-[var(--muted)]">
                            Total Responses
                          </p>
                          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--accent)]">
                            {responses.length}
                          </p>
                        </div>
                        <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-4">
                          <p className="text-xs text-[var(--muted)]">
                            Active Questions
                          </p>
                          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text)]">
                            {questionItems.length}
                          </p>
                        </div>
                        <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-4">
                          <p className="text-xs text-[var(--muted)]">
                            Latest Submission
                          </p>
                          <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--text)]">
                            {latestSubmission}
                          </p>
                        </div>
                      </div>

                      {/* Filter + CSV Export */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--line)] bg-[var(--surface-elevated)] p-4">
                        <div className="relative min-w-[220px] flex-1">
                          <Search
                            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={responseFilter}
                            onChange={(e) => setResponseFilter(e.target.value)}
                            placeholder="Filter answers or response ID..."
                            aria-label="Filter form responses"
                            className="min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] pl-9 pr-3 text-xs text-[var(--text)]"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void loadFormDetails(activeForm.formId)}
                            className="inline-flex min-h-10 items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold"
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${
                                responsesLoading ? 'animate-spin' : ''
                              }`}
                              aria-hidden="true"
                            />
                            <span>Refresh</span>
                          </button>
                          <button
                            type="button"
                            disabled={filteredResponses.length === 0}
                            onClick={handleExportCsv}
                            className="inline-flex min-h-10 items-center gap-1.5 bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)] disabled:opacity-50"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Export CSV</span>
                          </button>
                        </div>
                      </div>

                      {/* Response Table / Empty State */}
                      {responsesLoading ? (
                        <div className="space-y-2 border border-[var(--line)] bg-[var(--surface-elevated)] p-4">
                          {[1, 2, 3].map((n) => (
                            <div
                              key={n}
                              className="h-11 animate-pulse bg-[var(--surface)]"
                            />
                          ))}
                        </div>
                      ) : filteredResponses.length === 0 ? (
                        <div className="border border-dashed border-[var(--line)] bg-[var(--surface-elevated)] p-10 text-center">
                          <BarChart3
                            className="mx-auto h-6 w-6 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <p className="mt-3 text-sm font-semibold">
                            {responses.length === 0
                              ? 'No responses submitted yet'
                              : 'No responses match your filter'}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            Share the live responder link so guests or staff can
                            submit answers.
                          </p>
                          {activeForm.responderUri && (
                            <button
                              type="button"
                              onClick={handleCopyResponderUrl}
                              className="mt-4 min-h-11 bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)]"
                            >
                              {copiedLink
                                ? 'Share Link Copied'
                                : 'Copy Share Link'}
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="overflow-x-auto border border-[var(--line)] bg-[var(--surface-elevated)]">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="border-b border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]">
                                <th className="px-4 py-3 font-semibold">
                                  Submitted
                                </th>
                                {questionItems.slice(0, 2).map((q, i) => (
                                  <th
                                    key={q.itemId || i}
                                    className="px-4 py-3 font-semibold"
                                  >
                                    {q.title || `Question ${i + 1}`}
                                  </th>
                                ))}
                                <th className="px-4 py-3 text-right font-semibold">
                                  Action
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--line)]">
                              {filteredResponses.map((resp) => (
                                <tr
                                  key={resp.responseId}
                                  className="hover:bg-[var(--surface)]/60"
                                >
                                  <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-[var(--muted)]">
                                    {formatShortDate(
                                      resp.lastSubmittedTime || resp.createTime
                                    )}
                                  </td>
                                  {questionItems.slice(0, 2).map((q, i) => (
                                    <td
                                      key={q.itemId || i}
                                      className="max-w-[220px] truncate px-4 py-3 text-[var(--text)]"
                                    >
                                      {extractAnswerText(
                                        resp,
                                        q.questionItem?.question?.questionId
                                      ) || '—'}
                                    </td>
                                  ))}
                                  <td className="px-4 py-3 text-right">
                                    <button
                                      type="button"
                                      onClick={() => setInspectedResponse(resp)}
                                      className="font-semibold text-[var(--accent)] hover:underline"
                                    >
                                      Inspect
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {responsesTruncated && (
                        <p
                          role="status"
                          className="border px-4 py-2.5 text-xs font-medium"
                          style={{
                            borderColor: 'var(--warning-border)',
                            backgroundColor: 'var(--warning-surface)',
                            color: 'var(--warning)',
                          }}
                        >
                          Showing the first 500 responses from Google Forms. Open the
                          form in Google Forms to view older archived submissions.
                        </p>
                      )}

                      <ResponseInspectorSheet
                        response={inspectedResponse}
                        questionItems={questionItems}
                        formatDate={formatShortDate}
                        onClose={() => setInspectedResponse(null)}
                      />
                    </div>
                  )}

                  {/* TAB 3: SHARE & PREVIEW */}
                  {activeTab === 'preview' && (
                    <div className="space-y-6">
                      <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-6">
                        <h3 className="text-base font-bold">
                          Shareable Respondent Link
                        </h3>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          Send this URL to Kangaroo Bar guests or staff to collect
                          live Google Forms submissions.
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <input
                            type="text"
                            readOnly
                            value={
                              activeForm.responderUri ||
                              'Responder link unavailable'
                            }
                            aria-label="Google Form responder URL"
                            className="min-h-11 flex-1 border border-[var(--line)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--text)]"
                          />
                          <button
                            type="button"
                            onClick={handleCopyResponderUrl}
                            className="inline-flex min-h-11 items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-semibold hover:border-[var(--accent)]"
                          >
                            {copiedLink ? (
                              <>
                                <Check
                                  className="h-3.5 w-3.5 text-[var(--accent)]"
                                  aria-hidden="true"
                                />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>
                          {activeForm.responderUri && (
                            <a
                              href={activeForm.responderUri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)]"
                            >
                              <span>Open Form</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-6">
                        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                          Structure Preview
                        </p>
                        <h3 className="mt-2 text-2xl font-bold">
                          {activeForm.info?.title || 'Untitled Form'}
                        </h3>
                        {activeForm.info?.description && (
                          <p className="mt-2 text-sm text-[var(--muted)]">
                            {activeForm.info.description}
                          </p>
                        )}

                        <div className="mt-6 space-y-4 border-t border-[var(--line)] pt-6">
                          {(activeForm.items ?? []).map((item, idx) => (
                            <div
                              key={item.itemId || idx}
                              className="border border-[var(--line)] bg-[var(--bg)] p-4"
                            >
                              <p className="text-sm font-semibold">
                                {idx + 1}. {item.title || 'Untitled'}{' '}
                                {item.questionItem?.question?.required && (
                                  <span className="text-[var(--accent)]">*</span>
                                )}
                              </p>
                              {item.description && (
                                <p className="mt-1 text-xs text-[var(--muted)]">
                                  {item.description}
                                </p>
                              )}
                              <p className="mt-2 font-mono text-xs text-[var(--muted)]">
                                Input: {detectItemDisplayLabel(item)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </section>
          </div>
        </main>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        destructive={confirmState?.destructive}
        pending={mutationPending}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (confirmState) {
            void confirmState.action().catch(() => {});
          }
        }}
      />
    </div>
  );
}

interface QuestionDraftFieldsProps {
  draft: QuestionDraft;
  onChange: (next: QuestionDraft) => void;
  idPrefix: string;
}

function QuestionDraftFields({
  draft,
  onChange,
  idPrefix,
}: QuestionDraftFieldsProps) {
  const hasChoices =
    draft.kind === 'MULTIPLE_CHOICE' ||
    draft.kind === 'CHECKBOX' ||
    draft.kind === 'DROPDOWN';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-title`}
            className="block text-xs font-semibold text-[var(--muted)]"
          >
            Question Title
          </label>
          <input
            id={`${idPrefix}-title`}
            type="text"
            required
            value={draft.title}
            onChange={(e) => onChange({ ...draft, title: e.target.value })}
            placeholder="e.g., Preferred seating area"
            className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-kind`}
            className="block text-xs font-semibold text-[var(--muted)]"
          >
            Question Type
          </label>
          <select
            id={`${idPrefix}-kind`}
            value={draft.kind}
            onChange={(e) =>
              onChange({ ...draft, kind: e.target.value as QuestionKind })
            }
            className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          >
            {QUESTION_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {questionKindLabel(kind)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-desc`}
          className="block text-xs font-semibold text-[var(--muted)]"
        >
          Helper Text (optional)
        </label>
        <input
          id={`${idPrefix}-desc`}
          type="text"
          value={draft.description}
          onChange={(e) => onChange({ ...draft, description: e.target.value })}
          placeholder="Short prompt or hint shown under the question"
          className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
        />
      </div>

      {hasChoices && (
        <div className="space-y-2 border border-[var(--line)] bg-[var(--bg)] p-3">
          <p className="text-xs font-semibold text-[var(--text)]">Options</p>
          {draft.options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={opt}
                aria-label={`Option ${idx + 1}`}
                onChange={(e) => {
                  const nextOpts = [...draft.options];
                  nextOpts[idx] = e.target.value;
                  onChange({ ...draft, options: nextOpts });
                }}
                className="min-h-10 flex-1 border border-[var(--line)] bg-[var(--surface-elevated)] px-3 text-xs text-[var(--text)]"
              />
              {draft.options.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...draft,
                      options: draft.options.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label={`Remove option ${idx + 1}`}
                  className="inline-flex min-h-10 min-w-10 items-center justify-center border border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                ...draft,
                options: [...draft.options, `Option ${draft.options.length + 1}`],
              })
            }
            className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Option</span>
          </button>
        </div>
      )}

      {draft.kind === 'SCALE' && (
        <div className="grid gap-3 border border-[var(--line)] bg-[var(--bg)] p-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${idPrefix}-scale-low`}
              className="block text-xs text-[var(--muted)]"
            >
              Start Value
            </label>
            <select
              id={`${idPrefix}-scale-low`}
              value={draft.scaleLow}
              onChange={(e) =>
                onChange({
                  ...draft,
                  scaleLow: Number.parseInt(e.target.value, 10),
                })
              }
              className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--surface-elevated)] px-3 text-xs text-[var(--text)]"
            >
              <option value={0}>0</option>
              <option value={1}>1</option>
            </select>
          </div>
          <div>
            <label
              htmlFor={`${idPrefix}-scale-high`}
              className="block text-xs text-[var(--muted)]"
            >
              End Value
            </label>
            <select
              id={`${idPrefix}-scale-high`}
              value={draft.scaleHigh}
              onChange={(e) =>
                onChange({
                  ...draft,
                  scaleHigh: Number.parseInt(e.target.value, 10),
                })
              }
              className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--surface-elevated)] px-3 text-xs text-[var(--text)]"
            >
              {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
                <option key={val} value={val}>
                  {val}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor={`${idPrefix}-low`}
              className="block text-xs text-[var(--muted)]"
            >
              Low Label ({draft.scaleLow})
            </label>
            <input
              id={`${idPrefix}-low`}
              type="text"
              value={draft.scaleLowLabel}
              onChange={(e) =>
                onChange({ ...draft, scaleLowLabel: e.target.value })
              }
              className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--surface-elevated)] px-3 text-xs text-[var(--text)]"
            />
          </div>
          <div>
            <label
              htmlFor={`${idPrefix}-high`}
              className="block text-xs text-[var(--muted)]"
            >
              High Label ({draft.scaleHigh})
            </label>
            <input
              id={`${idPrefix}-high`}
              type="text"
              value={draft.scaleHighLabel}
              onChange={(e) =>
                onChange({ ...draft, scaleHighLabel: e.target.value })
              }
              className="mt-1 min-h-10 w-full border border-[var(--line)] bg-[var(--surface-elevated)] px-3 text-xs text-[var(--text)]"
            />
          </div>
        </div>
      )}

      <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--text)]">
        <input
          type="checkbox"
          checked={draft.required}
          onChange={(e) => onChange({ ...draft, required: e.target.checked })}
          className="h-4 w-4 accent-[var(--accent)]"
        />
        <span>Required question</span>
      </label>
    </div>
  );
}
