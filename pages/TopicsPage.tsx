
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopicService } from '../services/topicService';
import { GradeRail } from '../components/GradeRail';
import { Topic } from '../types';
import { Button } from '../components/Button';

export const TopicsPage: React.FC = () => {
  const [selectedGrade, setSelectedGrade] = useState('K');
  const [topicsByCategory, setTopicsByCategory] = useState<Record<string, Topic[]>>({});
  const navigate = useNavigate();

  useEffect(() => {
    const data = TopicService.getByGrade(selectedGrade);
    setTopicsByCategory(data);
  }, [selectedGrade]);

  return (
    <div className="flex bg-white">
      <GradeRail selectedGrade={selectedGrade} onSelectGrade={setSelectedGrade} />
      
      <main className="flex-1 min-h-[calc(100vh-64px)] bg-slate-50 p-6">
        <div className="w-full px-4 md:px-6">
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">
              Grade {selectedGrade} <span className="text-green-600">Skills</span>
            </h1>
            <p className="text-slate-600 mt-2">
              Select a skill plan below to launch a personalized AI lab session.
            </p>
          </header>

          {Object.keys(topicsByCategory).length === 0 ? (
            <div className="text-center py-20 bg-white rounded-lg border border-slate-200 border-dashed">
              <p className="text-slate-500">No topics found for this grade. Try another grade or check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {Object.entries(topicsByCategory).map(([category, topics]) => (
                <div key={category} className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                  <div className="bg-sky-50 px-4 py-3 border-b border-sky-100">
                    <h2 className="font-semibold text-sky-900">{category}</h2>
                  </div>
                  <ul className="divide-y divide-slate-100 flex-1">
                    {(topics as Topic[]).map(topic => (
                      <li key={topic.topicId} className="group hover:bg-green-50 transition-colors">
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-medium text-slate-900 group-hover:text-green-700">
                                {topic.name}
                              </h3>
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                {topic.description}
                              </p>
                              {topic.subject !== 'Math' && (
                                <span className="inline-block mt-1.5 text-[10px] uppercase font-bold tracking-wider text-slate-400 border border-slate-200 rounded px-1.5 py-0.5">
                                  {topic.subject}
                                </span>
                              )}
                            </div>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                              onClick={() => navigate(`/lab/${topic.topicId}`)}
                            >
                              Practice
                            </Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="p-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500 text-center">
                    {(topics as Topic[]).length} skills available
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
