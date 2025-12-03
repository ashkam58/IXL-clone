import { Topic } from '../types';
import { MOCK_TOPICS } from '../constants';

const TOPICS_KEY = 'ais_topics';

export const TopicService = {
  initialize: () => {
    if (!localStorage.getItem(TOPICS_KEY)) {
      localStorage.setItem(TOPICS_KEY, JSON.stringify(MOCK_TOPICS));
    }
  },

  getAll: (): Topic[] => {
    TopicService.initialize();
    const data = localStorage.getItem(TOPICS_KEY);
    return data ? JSON.parse(data) : [];
  },

  getByGrade: (grade: string): Record<string, Topic[]> => {
    const topics = TopicService.getAll();
    const filtered = topics.filter(t => t.grade === grade);
    
    // Group by category
    const grouped: Record<string, Topic[]> = {};
    filtered.forEach(t => {
      if (!grouped[t.category]) {
        grouped[t.category] = [];
      }
      grouped[t.category].push(t);
    });
    
    // Sort categories alphabetically or by specific logic
    return grouped;
  },

  getById: (topicId: string): Topic | undefined => {
    return TopicService.getAll().find(t => t.topicId === topicId);
  },

  saveTopic: (topic: Topic) => {
    const topics = TopicService.getAll();
    const index = topics.findIndex(t => t.topicId === topic.topicId);
    if (index >= 0) {
      topics[index] = topic;
    } else {
      topics.push(topic);
    }
    localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
  },

  deleteTopic: (topicId: string) => {
    const topics = TopicService.getAll().filter(t => t.topicId !== topicId);
    localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
  }
};
