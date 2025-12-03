import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TopicService } from '../services/topicService';
import { AuthService } from '../services/authService';
import { GeminiService } from '../services/geminiService';
import { Topic, Lab } from '../types';
import { Button } from '../components/Button';

export const LabPage: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  const user = AuthService.getCurrentUser();
  
  const [topic, setTopic] = useState<Topic | null>(null);
  const [lab, setLab] = useState<Lab | null>(null);
  
  const [difficulty, setDifficulty] = useState('Easy');
  const [numQuestions, setNumQuestions] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Tabs: 'learn' shows the infographic, 'play' shows the game
  const [activeTab, setActiveTab] = useState<'learn' | 'play'>('learn');

  // Session Progress
  const [sessionProgress, setSessionProgress] = useState({ score: 0, currentQuestion: 0, total: 0 });
  const [initialProgress, setInitialProgress] = useState<{ score: number; currentQuestion: number } | null>(null);

  // Helper to get cache keys
  const getCacheKey = useCallback((dif: string, num: number) => {
    if (!user || !topicId) return null;
    return `ais_lab_${user.id}_${topicId}_${dif}_${num}`;
  }, [user, topicId]);

  const getProgressKey = useCallback((labId: string) => {
    return `ais_progress_${labId}_${user?.id}`;
  }, [user]);

  useEffect(() => {
    if (!AuthService.isAuthenticated()) {
      navigate('/');
      return;
    }

    if (topicId) {
      const t = TopicService.getById(topicId);
      if (t) setTopic(t);
      else setError("Topic not found");
    }
  }, [topicId, navigate]);

  // Load from Cache when params change
  useEffect(() => {
    if (!topicId || !user) return;
    
    const key = getCacheKey(difficulty, numQuestions);
    if (!key) return;

    const cachedLabStr = localStorage.getItem(key);
    if (cachedLabStr) {
      try {
        const cachedLab = JSON.parse(cachedLabStr);
        
        // Validation: Ensure the cached lab has the new lessonHtml field
        // If not (e.g., from an old cache), invalidate it.
        if (!cachedLab.code || typeof cachedLab.code.lessonHtml === 'undefined') {
          console.warn("Cached lab is outdated (missing lessonHtml). Clearing cache.");
          localStorage.removeItem(key);
          setLab(null);
          setSessionProgress({ score: 0, currentQuestion: 0, total: numQuestions });
          setInitialProgress(null);
        } else {
          setLab(cachedLab);
          
          // Load associated progress
          const pKey = getProgressKey(cachedLab.id);
          const cachedProgressStr = localStorage.getItem(pKey);
          if (cachedProgressStr) {
            const p = JSON.parse(cachedProgressStr);
            setSessionProgress(p);
            setInitialProgress(p);
          } else {
            setSessionProgress({ score: 0, currentQuestion: 0, total: numQuestions });
            setInitialProgress({ score: 0, currentQuestion: 0 });
          }
        }
      } catch (e) {
        console.error("Failed to parse cached lab", e);
        // If corrupt, clear it
        localStorage.removeItem(key);
      }
    } else {
      // No cache for this config
      setLab(null);
      setSessionProgress({ score: 0, currentQuestion: 0, total: numQuestions });
      setInitialProgress(null);
    }
  }, [difficulty, numQuestions, topicId, user, getCacheKey, getProgressKey]);

  // Message Listener for Iframe Communication
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      // Validate event structure
      if (event.data && event.data.type === 'IXL_LAB_PROGRESS') {
        const newProgress = {
          score: event.data.score || 0,
          currentQuestion: event.data.currentQuestion || 0,
          total: event.data.total || numQuestions
        };

        setSessionProgress(newProgress);

        // Persist progress to local storage
        if (lab) {
          localStorage.setItem(getProgressKey(lab.id), JSON.stringify(newProgress));
        }
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [lab, numQuestions, getProgressKey]);


  const handleGenerate = async () => {
    if (!topic) return;
    
    setIsGenerating(true);
    setError(null);
    setLab(null); // Clear current lab while generating
    setInitialProgress({ score: 0, currentQuestion: 0 }); // Reset initial progress
    setSessionProgress({ score: 0, currentQuestion: 0, total: numQuestions });

    try {
      const newLab = await GeminiService.generateLab({
        topic,
        difficulty,
        numQuestions
      });
      
      setLab(newLab);
      setActiveTab('learn'); // Auto-switch to learn mode

      // Save to Cache
      const key = getCacheKey(difficulty, numQuestions);
      if (key) {
        localStorage.setItem(key, JSON.stringify(newLab));
      }
      // Initialize empty progress
      localStorage.setItem(getProgressKey(newLab.id), JSON.stringify({ score: 0, currentQuestion: 0, total: numQuestions }));

    } catch (err: any) {
      setError(err.message || "Failed to generate lab. Please check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Content for the Game Iframe - Memoized to prevent reloads on progress updates
  const gameContent = useMemo(() => {
    if (!lab) return '';
    return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #fff; box-sizing: border-box; }
          * { box-sizing: inherit; }
          .container { max-width: 100% !important; width: 100% !important; margin: 0 auto; }
          ${lab.code.css}
        </style>
        <script>
          // Inject saved state
          window.IXL_LAB_STATE = ${JSON.stringify(initialProgress || {})};
        </script>
      </head>
      <body>
        ${lab.code.html}
        <script>
          try {
            ${lab.code.js}
          } catch(e) {
            document.body.innerHTML += '<div style="color:red; margin-top:20px;">Error in generated script: ' + e.message + '</div>';
          }
        </script>
      </body>
    </html>
  `}, [lab, initialProgress]);

  // Content for the Lesson/Infographic Iframe
  const lessonContent = useMemo(() => {
    if (!lab) return '';
    return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          body { font-family: 'Inter', system-ui, sans-serif; padding: 20px; }
          ::-webkit-scrollbar { width: 8px; }
          ::-webkit-scrollbar-track { background: #f1f1f1; }
          ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
          ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        </style>
      </head>
      <body class="bg-white">
        ${lab.code.lessonHtml}
      </body>
    </html>
  `}, [lab]);

  if (!topic) {
    return (
      <div className="p-8 text-center">
        {error ? <p className="text-red-500">{error}</p> : <p>Loading topic...</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-slate-50 w-full">
      {/* Sub-header for Lab Controls */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <span>Grade {topic.grade}</span>
            <span>&rsaquo;</span>
            <span className="font-medium text-slate-700">{topic.subject}</span>
            <span>&rsaquo;</span>
            <span>{topic.category}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">{topic.name}</h1>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200">
          <select 
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="text-sm border-slate-300 rounded-md focus:ring-green-500 focus:border-green-500 py-1.5"
            disabled={isGenerating}
          >
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>

          <select
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
            className="text-sm border-slate-300 rounded-md focus:ring-green-500 focus:border-green-500 py-1.5"
            disabled={isGenerating}
          >
            <option value={5}>5 Questions</option>
            <option value={10}>10 Questions</option>
            <option value={20}>20 Questions</option>
          </select>

          <Button 
            onClick={handleGenerate} 
            disabled={isGenerating}
            variant={lab ? 'secondary' : 'primary'}
            size="sm"
          >
            {isGenerating ? 'Generating...' : lab ? 'Regenerate Lab' : 'Start Lab'}
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col items-center justify-center w-full relative">
        {error && (
           <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 max-w-2xl text-center absolute top-10 z-20">
             {error}
           </div>
        )}

        {!lab && !isGenerating && !error && (
          <div className="text-center max-w-lg p-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Ready to Learn?</h2>
            <p className="text-slate-600 mb-6">
              Our AI will generate a <strong>fun cartoon guide</strong> to help you learn, followed by a game to practice <strong>{topic.name}</strong>.
            </p>
            <Button onClick={handleGenerate} size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
              Start Learning Session
            </Button>
          </div>
        )}

        {isGenerating && (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mb-4"></div>
            <p className="text-slate-600 font-medium animate-pulse">Creating your lesson and game...</p>
          </div>
        )}

        {lab && !isGenerating && (
          <div className="w-full h-full bg-white shadow-lg overflow-hidden relative flex flex-col">
            {/* Tab Navigation & Progress Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4">
              <div className="flex space-x-1">
                <button
                  onClick={() => setActiveTab('learn')}
                  className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                    activeTab === 'learn' 
                      ? 'border-green-600 text-green-700 bg-white' 
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  📚 Study Guide
                </button>
                <button
                  onClick={() => setActiveTab('play')}
                  className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                    activeTab === 'play' 
                      ? 'border-green-600 text-green-700 bg-white' 
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  🎮 Practice Game
                </button>
              </div>
              
              {/* Progress Display */}
              {activeTab === 'play' && (
                <div className="flex items-center gap-4 text-sm font-medium text-slate-600 mr-2">
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-slate-400 uppercase tracking-wider">Score</span>
                    <span className="text-green-600 font-bold text-lg">{sessionProgress.score}</span>
                  </div>
                  <div className="h-8 w-px bg-slate-300"></div>
                  <div className="flex flex-col items-end">
                     <span className="text-xs text-slate-400 uppercase tracking-wider">Progress</span>
                     <span>{sessionProgress.currentQuestion} / {sessionProgress.total}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Content Area */}
            <div className="flex-1 relative bg-white w-full">
              <iframe 
                srcDoc={activeTab === 'learn' ? lessonContent : gameContent}
                className="w-full h-full border-none absolute inset-0"
                title={activeTab === 'learn' ? "Lesson Infographic" : "Interactive Lab"}
                sandbox="allow-scripts allow-modals allow-same-origin"
              />
            </div>
            
            {activeTab === 'learn' && (
              <div className="absolute bottom-8 right-8 z-10">
                <Button 
                  onClick={() => setActiveTab('play')} 
                  size="lg" 
                  className="shadow-xl animate-bounce"
                >
                  Play Game &rarr;
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};