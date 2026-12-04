export interface DriveFormFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
  owners?: Array<{ displayName?: string }>;
}

export type QuestionKind =
  | 'SHORT_TEXT'
  | 'PARAGRAPH'
  | 'MULTIPLE_CHOICE'
  | 'CHECKBOX'
  | 'DROPDOWN'
  | 'SCALE';

export interface GoogleFormChoiceOption {
  value: string;
}

export interface GoogleFormQuestion {
  questionId?: string;
  required?: boolean;
  textQuestion?: {
    paragraph?: boolean;
  };
  choiceQuestion?: {
    type?: 'RADIO' | 'CHECKBOX' | 'DROP_DOWN';
    options?: GoogleFormChoiceOption[];
    shuffle?: boolean;
  };
  scaleQuestion?: {
    low?: number;
    high?: number;
    lowLabel?: string;
    highLabel?: string;
  };
  dateQuestion?: {
    includeTime?: boolean;
    includeYear?: boolean;
  };
  timeQuestion?: {
    duration?: boolean;
  };
}

export interface GoogleFormItem {
  itemId?: string;
  title?: string;
  description?: string;
  questionItem?: {
    question?: GoogleFormQuestion;
  };
  pageBreakItem?: Record<string, unknown>;
  textItem?: Record<string, unknown>;
}

export interface GoogleForm {
  formId: string;
  info?: {
    title?: string;
    documentTitle?: string;
    description?: string;
  };
  responderUri?: string;
  revisionId?: string;
  items?: GoogleFormItem[];
}

export interface GoogleFormAnswer {
  questionId?: string;
  textAnswers?: {
    answers?: Array<{ value?: string }>;
  };
  fileUploadAnswers?: {
    answers?: Array<{ fileId?: string; fileName?: string; mimeType?: string }>;
  };
}

export interface GoogleFormResponse {
  responseId: string;
  createTime?: string;
  lastSubmittedTime?: string;
  respondentEmail?: string;
  answers?: Record<string, GoogleFormAnswer>;
}

export interface QuestionDraft {
  title: string;
  description: string;
  kind: QuestionKind;
  required: boolean;
  options: string[];
  scaleLow: number;
  scaleHigh: number;
  scaleLowLabel: string;
  scaleHighLabel: string;
}

export function detectQuestionKind(item: GoogleFormItem): QuestionKind {
  const q = item.questionItem?.question;
  if (!q) return 'SHORT_TEXT';
  if (q.textQuestion) {
    return q.textQuestion.paragraph ? 'PARAGRAPH' : 'SHORT_TEXT';
  }
  if (q.choiceQuestion) {
    if (q.choiceQuestion.type === 'CHECKBOX') return 'CHECKBOX';
    if (q.choiceQuestion.type === 'DROP_DOWN') return 'DROPDOWN';
    return 'MULTIPLE_CHOICE';
  }
  if (q.scaleQuestion) return 'SCALE';
  return 'SHORT_TEXT';
}

export function isEditableQuestionItem(item: GoogleFormItem): boolean {
  const q = item.questionItem?.question;
  if (!q) return false;
  return Boolean(q.textQuestion || q.choiceQuestion || q.scaleQuestion);
}

export function detectItemDisplayLabel(item: GoogleFormItem): string {
  if (item.pageBreakItem) return 'Section Break';
  if (item.textItem) return 'Title & Description';
  const q = item.questionItem?.question;
  if (!q) return 'Form Item';
  if (q.dateQuestion) return 'Date';
  if (q.timeQuestion) return 'Time';
  if (
    !q.textQuestion &&
    !q.choiceQuestion &&
    !q.scaleQuestion
  ) {
    return 'Read-Only Question';
  }
  return questionKindLabel(detectQuestionKind(item));
}

export function questionKindLabel(kind: QuestionKind): string {
  switch (kind) {
    case 'SHORT_TEXT':
      return 'Short Answer';
    case 'PARAGRAPH':
      return 'Paragraph';
    case 'MULTIPLE_CHOICE':
      return 'Multiple Choice';
    case 'CHECKBOX':
      return 'Checkboxes';
    case 'DROPDOWN':
      return 'Dropdown';
    case 'SCALE':
      return 'Linear Scale';
  }
}

export function itemToDraft(item: GoogleFormItem): QuestionDraft {
  const q = item.questionItem?.question;
  const kind = detectQuestionKind(item);
  const rawOptions =
    q?.choiceQuestion?.options
      ?.map((opt) => opt.value?.trim() ?? '')
      .filter(Boolean) ?? [];

  return {
    title: item.title ?? '',
    description: item.description ?? '',
    kind,
    required: Boolean(q?.required),
    options: rawOptions.length > 0 ? rawOptions : ['Option 1', 'Option 2'],
    scaleLow: q?.scaleQuestion?.low ?? 1,
    scaleHigh: q?.scaleQuestion?.high ?? 5,
    scaleLowLabel: q?.scaleQuestion?.lowLabel ?? 'Low',
    scaleHighLabel: q?.scaleQuestion?.highLabel ?? 'High',
  };
}

export function draftToGoogleItem(draft: QuestionDraft): GoogleFormItem {
  const cleanOptions = draft.options
    .map((o) => o.trim())
    .filter(Boolean);
  const safeOptions =
    cleanOptions.length > 0 ? cleanOptions : ['Option 1', 'Option 2'];

  let question: GoogleFormQuestion = {
    required: draft.required,
  };

  if (draft.kind === 'SHORT_TEXT') {
    question = { ...question, textQuestion: { paragraph: false } };
  } else if (draft.kind === 'PARAGRAPH') {
    question = { ...question, textQuestion: { paragraph: true } };
  } else if (draft.kind === 'MULTIPLE_CHOICE') {
    question = {
      ...question,
      choiceQuestion: {
        type: 'RADIO',
        options: safeOptions.map((value) => ({ value })),
      },
    };
  } else if (draft.kind === 'CHECKBOX') {
    question = {
      ...question,
      choiceQuestion: {
        type: 'CHECKBOX',
        options: safeOptions.map((value) => ({ value })),
      },
    };
  } else if (draft.kind === 'DROPDOWN') {
    question = {
      ...question,
      choiceQuestion: {
        type: 'DROP_DOWN',
        options: safeOptions.map((value) => ({ value })),
      },
    };
  } else if (draft.kind === 'SCALE') {
    question = {
      ...question,
      scaleQuestion: {
        low: draft.scaleLow,
        high: draft.scaleHigh,
        lowLabel: draft.scaleLowLabel.trim() || undefined,
        highLabel: draft.scaleHighLabel.trim() || undefined,
      },
    };
  }

  return {
    title: draft.title.trim() || 'Untitled Question',
    description: draft.description.trim() || undefined,
    questionItem: {
      question,
    },
  };
}

export function validateQuestionDraft(draft: QuestionDraft): string | null {
  if (!draft.title.trim()) {
    return 'Enter a question prompt before saving.';
  }

  const requiresChoices =
    draft.kind === 'MULTIPLE_CHOICE' ||
    draft.kind === 'CHECKBOX' ||
    draft.kind === 'DROPDOWN';

  if (requiresChoices) {
    const validOptions = draft.options.map((opt) => opt.trim()).filter(Boolean);
    if (validOptions.length < 1) {
      return 'Add at least one non-empty choice option.';
    }
    const seenOptions: Record<string, true> = {};
    for (const option of validOptions) {
      if (seenOptions[option]) {
        return `Duplicate option "${option}" is not allowed in Google Forms.`;
      }
      seenOptions[option] = true;
    }
  }

  if (
    draft.kind === 'SCALE' &&
    (draft.scaleLow < 0 || draft.scaleHigh > 10 || draft.scaleLow >= draft.scaleHigh)
  ) {
    return 'Scale must range between 0 and 10 with upper bound greater than lower bound.';
  }

  return null;
}

export function extractAnswerText(
  response: GoogleFormResponse,
  questionId?: string
): string {
  if (!questionId || !response.answers) return '';
  const entry = response.answers[questionId];
  const textValues = entry?.textAnswers?.answers
    ?.map((a) => a.value?.trim() ?? '')
    .filter(Boolean);
  if (textValues && textValues.length > 0) {
    return textValues.join(', ');
  }

  const fileValues = entry?.fileUploadAnswers?.answers
    ?.map((file) => file.fileName?.trim() || file.fileId?.trim() || '')
    .filter(Boolean);
  return fileValues && fileValues.length > 0 ? fileValues.join(', ') : '';
}

function escapeCsvCell(raw: string): string {
  // Neutralize spreadsheet formula triggers before quoting
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export function buildResponsesCsv(
  form: GoogleForm,
  responses: GoogleFormResponse[]
): string {
  const questionItems = (form.items ?? []).filter(
    (item) => Boolean(item.questionItem?.question?.questionId)
  );

  const headers = [
    'Response ID',
    'Submitted At',
    ...questionItems.map((item, idx) => item.title || `Question ${idx + 1}`),
  ];

  const rows = responses.map((resp) => {
    const submitted = resp.lastSubmittedTime || resp.createTime || '';
    const cells = [
      resp.responseId,
      submitted,
      ...questionItems.map((item) =>
        extractAnswerText(resp, item.questionItem?.question?.questionId)
      ),
    ];
    return cells.map(escapeCsvCell).join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export type FormStarterTemplate = 'blank' | 'booking' | 'feedback';

export function getTemplateRequests(template: FormStarterTemplate): {
  title: string;
  description: string;
  items: GoogleFormItem[];
} {
  if (template === 'booking') {
    return {
      title: 'Kangaroo Bar — Table & Group Booking',
      description:
        'Reserve a table or group corner at Kangaroo Bar, No. 58, Street 136, Phnom Penh.',
      items: [
        draftToGoogleItem({
          title: 'Your Name',
          description: 'Name for the table reservation',
          kind: 'SHORT_TEXT',
          required: true,
          options: [],
          scaleLow: 1,
          scaleHigh: 5,
          scaleLowLabel: '',
          scaleHighLabel: '',
        }),
        draftToGoogleItem({
          title: 'Party Size',
          description: 'How many guests are joining?',
          kind: 'MULTIPLE_CHOICE',
          required: true,
          options: ['1–2 guests', '3–5 guests', '6–10 guests', '10+ private group'],
          scaleLow: 1,
          scaleHigh: 5,
          scaleLowLabel: '',
          scaleHighLabel: '',
        }),
        draftToGoogleItem({
          title: 'Preferred Evening & Arrival Time',
          description: 'e.g., Friday around 20:30 ICT',
          kind: 'SHORT_TEXT',
          required: true,
          options: [],
          scaleLow: 1,
          scaleHigh: 5,
          scaleLowLabel: '',
          scaleHighLabel: '',
        }),
        draftToGoogleItem({
          title: 'Telegram / WhatsApp / Phone',
          description: 'Where we can confirm your table',
          kind: 'SHORT_TEXT',
          required: true,
          options: [],
          scaleLow: 1,
          scaleHigh: 5,
          scaleLowLabel: '',
          scaleHighLabel: '',
        }),
      ],
    };
  }

  if (template === 'feedback') {
    return {
      title: 'Kangaroo Bar — Guest Nightlife Feedback',
      description:
        'Tell us how your night went at No. 58, Street 136, Phnom Penh.',
      items: [
        draftToGoogleItem({
          title: 'How was the overall atmosphere?',
          description: '1 = Needs work, 5 = Unforgettable night',
          kind: 'SCALE',
          required: true,
          options: [],
          scaleLow: 1,
          scaleHigh: 5,
          scaleLowLabel: 'Needs work',
          scaleHighLabel: 'Great vibe',
        }),
        draftToGoogleItem({
          title: 'What did you order tonight?',
          description: 'Select all that apply',
          kind: 'CHECKBOX',
          required: false,
          options: [
            'Cold Draught / Beer',
            'House Mixers',
            'Evening Cocktails',
            'Zero-Proof Refreshers',
          ],
          scaleLow: 1,
          scaleHigh: 5,
          scaleLowLabel: '',
          scaleHighLabel: '',
        }),
        draftToGoogleItem({
          title: 'Anything we can make even better next visit?',
          description: 'Music, drinks, seating, or service notes',
          kind: 'PARAGRAPH',
          required: false,
          options: [],
          scaleLow: 1,
          scaleHigh: 5,
          scaleLowLabel: '',
          scaleHighLabel: '',
        }),
      ],
    };
  }

  return {
    title: 'Kangaroo Bar — Untitled Form',
    description: 'Created in Kangaroo Bar Forms Studio (No. 58, Street 136, Phnom Penh).',
    items: [],
  };
}
