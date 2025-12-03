
import React, { useState, useEffect } from 'react';
import { TopicService } from '../services/topicService';
import { AuthService } from '../services/authService';
import { Topic } from '../types';
import { Button } from '../components/Button';
import { useNavigate } from 'react-router-dom';

export const AdminPage: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const navigate = useNavigate();
  
  // Dummy form state
  const [formData, setFormData] = useState<Partial<Topic>>({});

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (!user || user.role !== 'admin') {
      // For demo, we just allow anyone who logged in as "admin" to see this, 
      // but in real app, we'd redirect.
      if (!user?.email?.includes('admin')) {
         navigate('/topics');
         return;
      }
    }
    loadTopics();
  }, [navigate]);

  const loadTopics = () => {
    setTopics(TopicService.getAll());
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure?')) {
      TopicService.deleteTopic(id);
      loadTopics();
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.topicId || !formData.name) return;
    
    TopicService.saveTopic(formData as Topic);
    setEditingTopic(null);
    setFormData({});
    loadTopics();
  };

  const startEdit = (topic?: Topic) => {
    if (topic) {
      setEditingTopic(topic);
      setFormData(topic);
    } else {
      setEditingTopic({ topicId: 'new' } as Topic); // Dummy marker
      setFormData({
        topicId: `custom-${Date.now()}`,
        name: '',
        subject: 'Math',
        grade: 'K',
        category: 'Custom',
        description: '',
        basePrompt: '',
        order: 99
      });
    }
  };

  return (
    <div className="w-full px-6 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Topic Administration</h1>
        <Button onClick={() => startEdit()}>+ New Topic</Button>
      </div>

      {editingTopic && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4">{formData.topicId?.startsWith('custom') ? 'Create Topic' : 'Edit Topic'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">ID</label>
                  <input className="w-full border rounded p-2 text-sm" value={formData.topicId} readOnly />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Subject</label>
                  <select 
                    className="w-full border rounded p-2 text-sm"
                    value={formData.subject}
                    onChange={e => setFormData({...formData, subject: e.target.value as any})}
                  >
                    <option>Math</option>
                    <option>Language Arts</option>
                    <option>Science</option>
                    <option>Social Studies</option>
                    <option>Python</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input 
                  className="w-full border rounded p-2 text-sm" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Grade</label>
                  <select 
                     className="w-full border rounded p-2 text-sm"
                     value={formData.grade}
                     onChange={e => setFormData({...formData, grade: e.target.value})}
                  >
                    {['PK','K','1','2','3','4','5','6','7','8'].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <input 
                    className="w-full border rounded p-2 text-sm"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea 
                  className="w-full border rounded p-2 text-sm"
                  rows={2}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Base Prompt (AI Instructions)</label>
                <textarea 
                  className="w-full border rounded p-2 text-sm bg-slate-50 font-mono"
                  rows={3}
                  value={formData.basePrompt}
                  onChange={e => setFormData({...formData, basePrompt: e.target.value})}
                />
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <Button variant="ghost" onClick={() => setEditingTopic(null)} type="button">Cancel</Button>
                <Button type="submit">Save Topic</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white shadow rounded-lg overflow-hidden border border-slate-200">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 font-medium text-slate-900">
            <tr>
              <th className="px-6 py-3">Grade</th>
              <th className="px-6 py-3">Category</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Subject</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {topics.map((topic) => (
              <tr key={topic.topicId} className="hover:bg-slate-50">
                <td className="px-6 py-3 font-medium">{topic.grade}</td>
                <td className="px-6 py-3">{topic.category}</td>
                <td className="px-6 py-3">{topic.name}</td>
                <td className="px-6 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${topic.subject === 'Math' ? 'bg-blue-100 text-blue-800' : 
                      topic.subject === 'Language Arts' ? 'bg-purple-100 text-purple-800' :
                      topic.subject === 'Science' ? 'bg-green-100 text-green-800' :
                      topic.subject === 'Python' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-orange-100 text-orange-800' // Social Studies
                    }`}>
                    {topic.subject}
                  </span>
                </td>
                <td className="px-6 py-3 text-right space-x-2">
                  <button onClick={() => startEdit(topic)} className="text-blue-600 hover:text-blue-800">Edit</button>
                  <button onClick={() => handleDelete(topic.topicId)} className="text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
