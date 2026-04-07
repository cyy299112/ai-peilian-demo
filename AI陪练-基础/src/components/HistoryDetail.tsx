import React from 'react';
import { ArrowLeft, MessageSquare, Clock, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { TrainingReport } from './TrainingReport';
import type { Message } from './TrainingEngine';

interface HistoryDetailProps {
  title: string;
  date: string;
  duration: string;
  messages: Message[];
  reportData: {
    overallScore: number;
    dimensionScores: { name: string; score: number; weight: number }[];
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    completedStages: string[];
    totalStages: number;
    conversationCount: number;
  };
  onBack: () => void;
}

export const HistoryDetail: React.FC<HistoryDetailProps> = ({
  title,
  date,
  duration,
  messages,
  reportData,
  onBack
}) => {
  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <header className="px-6 py-4 border-b border-brand-border flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-brand-light-gray rounded-lg transition-colors"
        >
          <ArrowLeft size={20} className="text-brand-gray" />
        </button>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-brand-dark">{title}</h2>
          <div className="flex items-center gap-4 text-xs text-brand-gray mt-1">
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {date}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {duration}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare size={12} />
              {reportData.conversationCount} 轮对话
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Conversation */}
        <div className="w-1/2 border-r border-brand-border flex flex-col">
          <div className="px-6 py-3 bg-brand-light-gray/50 border-b border-brand-border">
            <h3 className="text-sm font-bold text-brand-dark">对话记录</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[80%] p-4 rounded-2xl ${
                    msg.role === 'user' 
                      ? 'bg-brand-primary text-white rounded-br-md' 
                      : 'bg-brand-light-gray text-brand-dark rounded-bl-md'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  {msg.feedback && (
                    <div className={`mt-3 pt-3 border-t text-xs ${
                      msg.role === 'user' 
                        ? 'border-white/20 text-white/80' 
                        : 'border-brand-border text-brand-gray'
                    }`}>
                      <span className="font-bold">反馈：</span>{msg.feedback}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right: Report */}
        <div className="w-1/2 flex flex-col bg-brand-light-gray/30">
          <TrainingReport
            scenarioTitle={title}
            overallScore={reportData.overallScore}
            dimensionScores={reportData.dimensionScores}
            strengths={reportData.strengths}
            weaknesses={reportData.weaknesses}
            suggestions={reportData.suggestions}
            completedStages={reportData.completedStages}
            totalStages={reportData.totalStages}
            duration={duration}
            conversationCount={reportData.conversationCount}
          />
        </div>
      </div>
    </div>
  );
};
