import { DifficultyLevel, QuestionFormat } from '@prepforge/shared';
import {
  BookOpen,
  Brain,
  Calculator,
  Code2,
  Cpu,
  Database,
  Layers,
  MessageSquareText,
  Network,
  Terminal,
} from 'lucide-react';

export const CATEGORY_ICONS: Record<string, typeof Layers> = {
  all: Layers,
  aptitude: Calculator,
  'logical-reasoning': Brain,
  'verbal-ability': BookOpen,
  programming: Terminal,
  dsa: Code2,
  'database-sql': Database,
  'cs-fundamentals': Cpu,
  'technical-interview': MessageSquareText,
  'system-design': Network,
};

export const DIFFICULTY_OPTIONS = [
  { value: DifficultyLevel.BEGINNER, label: 'Easy' },
  { value: DifficultyLevel.INTERMEDIATE, label: 'Medium' },
  { value: DifficultyLevel.ADVANCED, label: 'Hard' },
] as const;

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  BEGINNER: 'Easy',
  INTERMEDIATE: 'Medium',
  ADVANCED: 'Hard',
};

export const TOPIC_FILTER_OPTIONS = [
  { slug: 'arrays', label: 'Arrays' },
  { slug: 'strings', label: 'Strings' },
  { slug: 'linked-lists', label: 'Linked Lists' },
  { slug: 'stack-queue', label: 'Stack & Queue' },
  { slug: 'trees', label: 'Trees' },
  { slug: 'graphs', label: 'Graphs' },
  { slug: 'dynamic-programming', label: 'Dynamic Programming' },
  { slug: 'searching-sorting', label: 'Searching & Sorting' },
  { slug: 'recursion', label: 'Recursion' },
  { slug: 'oop', label: 'OOP' },
  { slug: 'dbms', label: 'DBMS' },
  { slug: 'operating-systems', label: 'Operating Systems' },
  { slug: 'computer-networks', label: 'Computer Networks' },
] as const;

export const QUESTION_TYPE_OPTIONS = [
  { value: QuestionFormat.MCQ, label: 'MCQ' },
  { value: QuestionFormat.CODING, label: 'Coding' },
  { value: QuestionFormat.OUTPUT_PREDICTION, label: 'Output Prediction' },
  { value: QuestionFormat.DEBUGGING, label: 'Debugging' },
  { value: QuestionFormat.SQL_QUERY, label: 'SQL' },
  { value: QuestionFormat.INTERVIEW, label: 'Interview Questions' },
  { value: QuestionFormat.SYSTEM_DESIGN, label: 'System Design' },
] as const;

export const FORMAT_LABELS: Record<QuestionFormat, string> = {
  MCQ: 'MCQ',
  MSQ: 'MSQ',
  TRUE_FALSE: 'True / False',
  FILL_BLANK: 'Fill Blank',
  OUTPUT_PREDICTION: 'Output Prediction',
  SQL_QUERY: 'SQL',
  CODING: 'Coding',
  DEBUGGING: 'Debugging',
  TECHNICAL_CONCEPT: 'Concept',
  SCENARIO_BASED: 'Scenario',
  SYSTEM_DESIGN: 'System Design',
  INTERVIEW: 'Interview',
  APTITUDE: 'Aptitude',
  LOGICAL_REASONING: 'Logical Reasoning',
  VERBAL_ABILITY: 'Verbal Ability',
};

export const COMPANY_FILTER_OPTIONS = [
  { slug: 'tcs', label: 'TCS' },
  { slug: 'infosys', label: 'Infosys' },
  { slug: 'wipro', label: 'Wipro' },
  { slug: 'hcltech', label: 'HCLTech' },
  { slug: 'accenture', label: 'Accenture' },
  { slug: 'google', label: 'Google' },
  { slug: 'microsoft', label: 'Microsoft' },
  { slug: 'amazon', label: 'Amazon' },
  { slug: 'cognizant', label: 'Cognizant' },
] as const;

export const STATUS_FILTER_OPTIONS = [
  { value: 'UNSOLVED', label: 'Unsolved' },
  { value: 'ATTEMPTED', label: 'Attempted' },
  { value: 'SOLVED', label: 'Solved' },
  { value: 'BOOKMARKED', label: 'Bookmarked' },
] as const;

export interface PracticeFilterState {
  difficulty: string[];
  topics: string[];
  types: string[];
  companies: string[];
  status: string[];
}

export const EMPTY_FILTERS: PracticeFilterState = {
  difficulty: [],
  topics: [],
  types: [],
  companies: [],
  status: [],
};
