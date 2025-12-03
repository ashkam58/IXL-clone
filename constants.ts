import { Topic } from './types';

export const GRADES = [
  { id: 'PK', label: 'Pre-K' },
  { id: 'K', label: 'K' },
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' },
  { id: '4', label: '4' },
  { id: '5', label: '5' },
  { id: '6', label: '6' },
  { id: '7', label: '7' },
  { id: '8', label: '8' },
];

export const MOCK_TOPICS: Topic[] = [
  // Kindergarten Addition
  {
    topicId: 'math-k-add-1',
    name: 'Add with pictures - sums up to 5',
    subject: 'Math',
    grade: 'K',
    category: 'Addition',
    description: 'Learn to add numbers using visual aids.',
    basePrompt: 'Create a counting game where the user adds two groups of fruit images.',
    order: 1
  },
  {
    topicId: 'math-k-add-2',
    name: 'Add two numbers - sums up to 5',
    subject: 'Math',
    grade: 'K',
    category: 'Addition',
    description: 'Simple numeric addition practice.',
    basePrompt: 'Simple addition quiz 1-5.',
    order: 2
  },
  // Grade 1 Addition
  {
    topicId: 'math-1-add-1',
    name: 'Addition facts - sums up to 20',
    subject: 'Math',
    grade: '1',
    category: 'Addition',
    description: 'Drill basic addition facts.',
    basePrompt: 'Rapid fire addition questions.',
    order: 1
  },
  // Grade 2 Geometry
  {
    topicId: 'math-2-geo-1',
    name: 'Identify 2D shapes',
    subject: 'Math',
    grade: '2',
    category: 'Geometry',
    description: 'Recognize circles, squares, triangles, and rectangles.',
    basePrompt: 'Show shapes and ask the user to click the correct name.',
    order: 1
  },
  // Grade 7 Core
  {
    topicId: 'math-7-ratio-1',
    name: 'Understanding ratios',
    subject: 'Math',
    grade: '7',
    category: 'Ratios & Proportions',
    description: 'Introduction to ratio language and concepts.',
    basePrompt: 'Word problems involving ratios of colored marbles.',
    order: 1
  }
];
