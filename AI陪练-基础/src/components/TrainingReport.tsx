import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Award, 
  Lightbulb,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface DimensionScore {
  name: string;
  score: number;
  weight: number;
}

interface TrainingReportProps {
  scenarioTitle: string;
  overallScore: number;
  dimensionScores: DimensionScore[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  completedStages: string[];
  totalStages: number;
  duration: string;
  conversationCount: number;
}

export const TrainingReport: React.FC<TrainingReportProps> = ({
  scenarioTitle,
  overallScore,
  dimensionScores,
  strengths,
  weaknesses,
  suggestions,
  completedStages,
  totalStages,
  duration,
  conversationCount
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 80) return 'text-brand-primary';
    if (score >= 70) return 'text-yellow-500';
    return 'text-orange-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-50 border-green-100';
    if (score >= 80) return 'bg-brand-primary/5 border-brand-primary/10';
    if (score >= 70) return 'bg-yellow-50 border-yellow-100';
    return 'bg-orange-50 border-orange-100';
  };

  return (
    <div className="h-full overflow-y-auto p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-brand-dark">培训评估报告</h2>
          <p className="text-brand-gray text-sm mt-1">{scenarioTitle}</p>
        </div>
        <div className="flex items-center gap-4 text-sm text-brand-gray">
          <span>训练时长: {duration}</span>
          <span>对话轮数: {conversationCount}</span>
        </div>
      </div>

      {/* Overall Score */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "p-8 rounded-2xl border-2",
          getScoreBg(overallScore)
        )}
      >
        <div className="flex items-center gap-8">
          <div className="relative">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-white/50"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={`${(overallScore / 100) * 351.86} 351.86`}
                strokeLinecap="round"
                className={getScoreColor(overallScore)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn("text-4xl font-bold", getScoreColor(overallScore))}>
                {overallScore}
              </span>
              <span className="text-xs text-brand-gray">综合评分</span>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-brand-dark mb-2">
              {overallScore >= 90 ? '优秀！表现非常出色' : 
               overallScore >= 80 ? '良好！继续保持' : 
               overallScore >= 70 ? '及格！还有提升空间' : '需要加强练习'}
            </h3>
            <p className="text-brand-gray text-sm">
              已完成 {completedStages.length}/{totalStages} 个训练阶段，
              {overallScore >= 80 ? '掌握了核心技能要点' : '建议针对薄弱环节进行强化训练'}
            </p>
            <div className="flex gap-2 mt-4">
              {completedStages.map((stage, idx) => (
                <span 
                  key={idx}
                  className="px-3 py-1 bg-white rounded-full text-xs font-medium text-brand-dark border border-brand-border"
                >
                  {stage}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Dimension Scores */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-6 rounded-2xl border border-brand-border"
      >
        <div className="flex items-center gap-2 mb-6">
          <Target size={20} className="text-brand-primary" />
          <h3 className="text-lg font-bold text-brand-dark">能力维度分析</h3>
        </div>
        <div className="space-y-4">
          {dimensionScores.map((dim, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <span className="text-sm font-medium text-brand-dark w-24">{dim.name}</span>
              <div className="flex-1 h-2 bg-brand-light-gray rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${dim.score}%` }}
                  transition={{ delay: 0.3 + idx * 0.1, duration: 0.5 }}
                  className={cn(
                    "h-full rounded-full",
                    dim.score >= 80 ? "bg-brand-primary" : 
                    dim.score >= 60 ? "bg-yellow-400" : "bg-orange-400"
                  )}
                />
              </div>
              <span className={cn("text-sm font-bold w-12 text-right", getScoreColor(dim.score))}>
                {dim.score}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-green-50 p-6 rounded-2xl border border-green-100"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={20} className="text-green-500" />
            <h3 className="text-lg font-bold text-green-700">优点亮点</h3>
          </div>
          <ul className="space-y-3">
            {strengths.map((strength, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 size={16} className="text-green-500 mt-0.5 shrink-0" />
                <span className="text-sm text-green-800">{strength}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Weaknesses */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-orange-50 p-6 rounded-2xl border border-orange-100"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown size={20} className="text-orange-500" />
            <h3 className="text-lg font-bold text-orange-700">待改进</h3>
          </div>
          <ul className="space-y-3">
            {weaknesses.map((weakness, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <AlertCircle size={16} className="text-orange-500 mt-0.5 shrink-0" />
                <span className="text-sm text-orange-800">{weakness}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Suggestions */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-brand-primary/5 p-6 rounded-2xl border border-brand-primary/10"
      >
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb size={20} className="text-brand-primary" />
          <h3 className="text-lg font-bold text-brand-dark">下一步建议</h3>
        </div>
        <div className="space-y-3">
          {suggestions.map((suggestion, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-brand-primary text-white flex items-center justify-center text-xs font-bold shrink-0">
                {idx + 1}
              </div>
              <div className="flex-1">
                <p className="text-sm text-brand-dark">{suggestion}</p>
              </div>
              <ChevronRight size={16} className="text-brand-gray mt-0.5" />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button className="flex-1 py-3 bg-brand-primary text-white rounded-xl font-bold text-sm hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-2">
          <Award size={18} />
          分享成绩单
        </button>
        <button className="flex-1 py-3 bg-white border border-brand-border text-brand-dark rounded-xl font-bold text-sm hover:bg-brand-light-gray transition-all flex items-center justify-center gap-2">
          <ArrowRight size={18} />
          再次练习
        </button>
      </div>
    </div>
  );
};
