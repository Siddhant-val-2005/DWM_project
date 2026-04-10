// ============================================================
// Shared TypeScript Types — University Educational Platform
// ============================================================

export type UserRole = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  email: string;
  firstName: string;
  first_name: string;
  lastName: string;
  last_name: string;
  role: UserRole;
  avatarUrl?: string;
  department?: string;
  studentId?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface Course {
  id: string;
  title: string;
  code: string;
  description: string;
  teacherId: string;
  teacher_id: string;
  teacherName?: string;
  department: string;
  credits: number;
  thumbnailUrl?: string;
  status: 'draft' | 'active' | 'archived';
  maxStudents: number;
  enrolledCount?: number;
  startDate?: string;
  endDate?: string;
  progressPercent?: number;
  enrollmentStatus?: string;
  createdAt: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content?: string;
  videoUrl?: string;
  fileUrls: string[];
  orderIndex: number;
  durationMinutes?: number;
  isPublished: boolean;
  completed?: boolean;
}

export interface Quiz {
  id: string;
  courseId: string;
  lessonId?: string;
  title: string;
  description?: string;
  timeLimitMinutes?: number;
  maxAttempts: number;
  passingScore: number;
  isPublished: boolean;
  dueDate?: string;
  attemptCount?: number;
}

export interface Question {
  id: string;
  quizId: string;
  questionText: string;
  questionType: 'mcq' | 'true_false' | 'short_answer' | 'multi_select';
  options?: { id: string; text: string }[];
  correctAnswers?: string[];
  explanation?: string;
  points: number;
  orderIndex: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentId: string;
  answers: Record<string, string | string[]>;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  startedAt: string;
  submittedAt?: string;
  timeTakenSeconds?: number;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  dueDate?: string;
  maxPoints: number;
  submissionType: 'file' | 'text' | 'url' | 'canva' | 'padlet';
  rubric?: RubricItem[];
  isPublished: boolean;
  submissionStatus?: string;
  score?: number;
  submittedAt?: string;
  submissionCount?: number;
}

export interface RubricItem {
  criterion: string;
  maxPoints: number;
  description: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName?: string;
  content?: string;
  fileUrls: string[];
  externalUrl?: string;
  canvaDesignId?: string;
  padletBoardId?: string;
  score?: number;
  feedback?: string;
  status: 'draft' | 'submitted' | 'graded' | 'returned';
  submittedAt: string;
  gradedAt?: string;
}

export interface Grade {
  id: string;
  studentId: string;
  courseId: string;
  courseTitle?: string;
  courseCode?: string;
  category: 'quiz' | 'assignment' | 'midterm' | 'final';
  pointsEarned: number;
  pointsPossible: number;
  percentage: number;
  letterGrade?: string;
  recordedAt: string;
}

export interface ToolEmbed {
  id: string;
  courseId: string;
  lessonId?: string;
  toolType: 'kahoot' | 'padlet' | 'canva';
  embedUrl: string;
  title: string;
  createdByName?: string;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  ownerId: string;
  originalUrl: string;
  processedUrl?: string;
  thumbnailUrl?: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  context?: string;
  createdAt: string;
}

export interface DashboardStats {
  enrollments?: { total: number; completed: number; avg_progress: number };
  quizStats?: { total: number; avg_score: number; passed: number };
  assignments?: { total: number; graded: number };
  recentGrades?: Grade[];
  courseStats?: { total_courses: number; active_courses: number };
  studentStats?: { total_students: number; avg_progress: number };
  submissionStats?: { total: number; pending_grade: number };
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  errors?: { msg: string }[];
}
