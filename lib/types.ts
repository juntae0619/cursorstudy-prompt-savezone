export type PromptRow = {
  chapter: string;
  section: string;
  page: string;
  prompt: string;
};

export type PromptsApiOk = { rows: PromptRow[] };
export type PromptsApiErr = { error: string };
