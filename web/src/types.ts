export type Difficulty = "Easy" | "Medium" | "Hard" | "Concept" | "Unrated";

export interface Question {
  id: string;
  sourceId: number;
  order: number;
  topicNumber: number;
  topic: string;
  subtopicOrder: number;
  subtopic: string;
  topicQuestionOrder: number;
  title: string;
  kind: "practice" | "learning";
  difficulty: Difficulty;
  difficultySource: string;
  duration?: string | null;
  tags?: string[];
  patterns?: string[];
  companies?: string[];
  practiceLink: string | null;
  practicePlatform: string;
  articleLink: string | null;
  videoLink: string | null;
  links: {
    leetcode?: string;
    gfg?: string;
    tuf?: string;
  };
}

export interface QuestionProgress {
  solvedAt?: string;
  starred?: boolean;
  note?: string;
}

export type ProgressMap = Record<string, QuestionProgress>;

export interface TopicMeta {
  topicNumber: number;
  shortTitle: string;
  accent: string;
  intro: string;
  prerequisites: string[];
  patterns: string[];
  subtopicNotes: Record<string, string>;
}

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  sheet: "strivers-a2z-dsa";
  progress: ProgressMap;
}
