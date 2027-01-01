import registry from './registry.json';
import type WebSocket from 'ws';

export type AnswerMap = Record<string, number>;
export type NoteMap = Record<string, string>;
type LessonInfo = (typeof registry.lessons)[keyof typeof registry.lessons];

export interface Student {
  id: string;
  name: string;
  ws: WebSocket | null;
  joined_at: string;
  submitted: boolean;
  submitted_at?: string;
  answers: AnswerMap;
  notes: NoteMap;
  score: number;
  is_mock: boolean;
}

const clock = () => new Date().toLocaleTimeString('en-GB', { hour12: false });
const round = (value: number, decimals: number) => Number(value.toFixed(decimals));
const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export class LessonSession {
  readonly teachers = new Set<WebSocket>();
  readonly students = new Map<string, Student>();
  quizUnlocked = false;
  quizAccepting = true;
  latestSim: unknown = null;
  private nextId = 1;

  constructor(readonly lessonId: string, readonly info: LessonInfo | undefined) {}

  addStudent(ws: WebSocket, name: string) {
    const id = `${this.lessonId}_${this.nextId++}`;
    const student: Student = {
      id, name: name.trim() || `Học sinh ${this.students.size + 1}`, ws,
      joined_at: clock(), submitted: false, answers: {}, notes: {}, score: 0, is_mock: false
    };
    this.students.set(id, student);
    return student;
  }

  submitQuiz(id: string, answers: AnswerMap, notes: NoteMap) {
    const student = this.students.get(id);
    if (!student) return null;
    student.answers = Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, Number(value)]));
    student.notes = Object.fromEntries(Object.entries(notes).map(([key, value]) => [key, String(value)]));
    student.submitted = true;
    student.submitted_at = clock();
    student.score = Object.entries(this.info?.correct_answers ?? {}).reduce(
      (score, [question, answer]) => score + (student.answers[question] === answer ? 1 : 0), 0
    );
    return student;
  }

  generateMockStudents(count = 25) {
    const names = [...registry.sampleNames].sort(() => Math.random() - 0.5).slice(0, Math.max(0, Math.min(count, registry.sampleNames.length)));
    for (const name of names) {
      const id = `mock_${this.lessonId}_${this.nextId++}`;
      const answers: AnswerMap = {};
      const notes: NoteMap = {};
      for (let question = 1; question <= 5; question++) {
        const key = String(question);
        const correct = Number((this.info?.correct_answers as AnswerMap | undefined)?.[key] ?? 0);
        answers[key] = Math.random() < 0.72 ? correct : pick([0, 1, 2, 3].filter((value) => value !== correct));
        const candidates = (this.info?.sample_notes as Record<string, string[]> | undefined)?.[key] ?? [];
        if (candidates.length && Math.random() < 0.65) notes[key] = pick(candidates);
      }
      const score = Object.entries(this.info?.correct_answers ?? {}).reduce(
        (total, [question, answer]) => total + (answers[question] === answer ? 1 : 0), 0
      );
      this.students.set(id, { id, name, ws: null, joined_at: clock(), submitted: true, submitted_at: clock(), answers, notes, score, is_mock: true });
    }
  }

  reset() {
    for (const [id, student] of this.students) {
      if (student.is_mock || !student.ws) this.students.delete(id);
      else Object.assign(student, { submitted: false, submitted_at: '', answers: {}, notes: {}, score: 0 });
    }
    this.quizUnlocked = false;
    this.quizAccepting = true;
  }

  stats() {
    const students = [...this.students.values()];
    const submitted = students.filter((student) => student.submitted);
    const correct = this.info?.correct_answers as AnswerMap | undefined;
    const topics = this.info?.topics as Record<string, string> | undefined;
    const questions_stats = Array.from({ length: 5 }, (_, index) => {
      const id = index + 1;
      const key = String(id);
      const counts: AnswerMap = { 0: 0, 1: 0, 2: 0, 3: 0 };
      const right = correct?.[key] ?? 0;
      for (const student of submitted) {
        const answer = student.answers[key];
        if (answer >= 0 && answer <= 3) counts[answer]++;
      }
      const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
      const correct_count = submitted.filter((student) => student.answers[key] === right).length;
      return {
        id, topic: topics?.[key] ?? `Câu ${id}`, correct: right, counts,
        percentages: Object.fromEntries(Object.entries(counts).map(([option, count]) => [option, total ? round(count / total * 100, 1) : 0])),
        correct_count, correct_percentage: total ? round(correct_count / total * 100, 1) : 0
      };
    });
    const score_distribution: AnswerMap = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const student of submitted) score_distribution[student.score]++;
    return {
      lesson_id: this.lessonId, lesson_title: this.info?.title ?? '', total_students: students.length,
      submitted_count: submitted.length, avg_score: submitted.length ? round(submitted.reduce((sum, student) => sum + student.score, 0) / submitted.length, 2) : 0,
      quiz_unlocked: this.quizUnlocked, quiz_accepting: this.quizAccepting, questions_stats, score_distribution,
      students_list: students.map(({ ws: _ws, joined_at: _joined, ...student }) => student).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'vi'))
    };
  }
}

export class Classroom {
  private sessions = new Map<string, LessonSession>();
  get(lessonId: string) {
    let session = this.sessions.get(lessonId);
    if (!session) {
      session = new LessonSession(lessonId, registry.lessons[lessonId as keyof typeof registry.lessons]);
      this.sessions.set(lessonId, session);
    }
    return session;
  }
}

export const classroom = new Classroom();
export const lessons = registry.lessons;
