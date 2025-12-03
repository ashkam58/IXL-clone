
export interface User {
  id: string;
  email: string;
  name: string;
  subscriptionActive: boolean;
  role: 'user' | 'admin';
}

export interface Topic {
  topicId: string;
  name: string;
  subject: 'Math' | 'Language Arts' | 'Science' | 'Social Studies' | 'Python';
  grade: string; // "PK", "K", "1", "2", ... "12"
  description: string;
  basePrompt: string;
  category: string; // e.g., "Addition", "Geometry"
  order: number;
}

export interface Lab {
  id: string;
  topicId: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  numQuestions: number;
  code: {
    html: string;
    css: string;
    js: string;
    lessonHtml: string;
  };
  createdAt: string;
}

export interface LabGenerationParams {
  topic: Topic;
  difficulty: string;
  numQuestions: number;
}
