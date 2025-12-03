import React from 'react';
import { GRADES } from '../constants';

interface GradeRailProps {
  selectedGrade: string;
  onSelectGrade: (id: string) => void;
}

export const GradeRail: React.FC<GradeRailProps> = ({ selectedGrade, onSelectGrade }) => {
  return (
    <div className="w-20 md:w-32 flex-shrink-0 bg-white border-r border-slate-200 h-[calc(100vh-64px)] overflow-y-auto no-scrollbar sticky top-16">
      <div className="flex flex-col py-4">
        <h3 className="px-2 pb-2 text-xs font-bold text-slate-400 uppercase tracking-wider text-center md:text-left md:px-4">Grades</h3>
        {GRADES.map((grade) => (
          <button
            key={grade.id}
            onClick={() => onSelectGrade(grade.id)}
            className={`
              relative px-4 py-3 text-sm font-medium transition-colors border-l-4
              flex items-center justify-center md:justify-start
              ${selectedGrade === grade.id 
                ? 'border-green-600 bg-green-50 text-green-700' 
                : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
            `}
          >
            <span className="inline-block w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-xs flex items-center justify-center mr-0 md:mr-2">
              {grade.id}
            </span>
            <span className="hidden md:inline">{grade.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
