import React from 'react';
import { 
  User, 
  Settings, 
  Award, 
  Clock, 
  Target, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2,
  BarChart3,
  History,
  BookOpen
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface ProfileProps {
  onViewHistory?: (title: string) => void;
}

export const Profile: React.FC<ProfileProps> = ({ onViewHistory }) => {
  const stats = [
    { label: '累计训练时长', value: '42.5h', icon: Clock, color: 'text-white', bg: 'bg-gradient-to-br from-blue-500 to-blue-600' },
    { label: '平均能力评分', value: '88.2', icon: Target, color: 'text-white', bg: 'bg-gradient-to-br from-brand-primary to-brand-primary/80' },
    { label: '任务完成率', value: '94%', icon: CheckCircle2, color: 'text-white', bg: 'bg-gradient-to-br from-green-500 to-green-600' },
    { label: '获得勋章', value: '12', icon: Award, color: 'text-white', bg: 'bg-gradient-to-br from-orange-500 to-orange-600' },
  ];

  const practiceRecords = [
    { title: '银行理财产品销售', date: '2024-03-20 14:30', score: 92, status: '已完成' },
    { title: '信用卡分期推销', date: '2024-03-19 10:15', score: 85, status: '已完成' },
    { title: '客服投诉处理', date: '2024-03-18 16:45', score: 78, status: '已完成' },
    { title: '贷款业务咨询', date: '2024-03-17 09:00', score: 88, status: '已完成' },
  ];

  const wrongQuestions = [
    { title: 'R2级理财产品风险等级定义', category: '产品知识', difficulty: '中', errorRate: '15%' },
    { title: '反洗钱尽职调查核心三要素', category: '合规要点', difficulty: '高', errorRate: '22%' },
    { title: '信用卡分期手续费折算年化利率', category: '业务计算', difficulty: '高', errorRate: '30%' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      {/* User Info Header */}
      <header className="bg-white p-8 rounded-3xl border border-brand-border flex flex-col md:flex-row items-center gap-8">
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-4 border-brand-primary/10 overflow-hidden">
            <img 
              src="https://picsum.photos/seed/user123/200/200" 
              alt="Avatar" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <button className="absolute bottom-0 right-0 p-1.5 bg-brand-primary text-white rounded-full border-2 border-white">
            <Settings size={14} />
          </button>
        </div>
        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <h2 className="text-2xl font-bold text-brand-dark">张晓明</h2>
            <span className="px-3 py-1 bg-brand-primary/10 text-brand-primary text-[10px] font-bold rounded-full uppercase tracking-wider w-fit mx-auto md:mx-0">
              高级理财经理
            </span>
          </div>
          <p className="text-brand-gray text-sm">工号：CN882934 | 所属机构：华东分行营业部</p>
          <div className="flex items-center justify-center md:justify-start gap-4 pt-2">
            <div className="flex items-center gap-1.5 text-xs text-brand-gray">
              <BookOpen size={14} />
              <span>加入于 2023-10-12</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-brand-gray">
              <History size={14} />
              <span>最近在线：1小时前</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-2.5 bg-brand-primary text-white rounded-xl font-bold text-sm hover:bg-brand-primary/90 transition-all">
            编辑资料
          </button>
          <button className="p-2.5 bg-white border border-brand-border text-brand-gray rounded-xl hover:bg-brand-light-gray transition-all">
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-brand-border flex items-center gap-4"
          >
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", stat.bg)}>
              <stat.icon size={22} strokeWidth={2} className={stat.color} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-brand-gray uppercase tracking-wider mb-1">{stat.label}</p>
              <h3 className="text-xl font-bold text-brand-dark">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Practice Records */}
        <section className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 size={20} className="text-brand-primary" />
              <h3 className="text-xl font-bold text-brand-dark">练习记录</h3>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-brand-border overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-brand-light-gray/50 border-bottom border-brand-border">
                  <th className="px-6 py-4 text-xs font-bold text-brand-gray uppercase tracking-wider">训练场景</th>
                  <th className="px-6 py-4 text-xs font-bold text-brand-gray uppercase tracking-wider">日期</th>
                  <th className="px-6 py-4 text-xs font-bold text-brand-gray uppercase tracking-wider">得分</th>
                  <th className="px-6 py-4 text-xs font-bold text-brand-gray uppercase tracking-wider">状态</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {practiceRecords.map((record, i) => (
                  <tr 
                    key={i} 
                    onClick={() => onViewHistory?.(record.title)}
                    className="hover:bg-brand-light-gray/30 transition-colors group cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-brand-dark group-hover:text-brand-primary transition-colors">{record.title}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-brand-gray">{record.date}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-sm font-bold",
                        record.score >= 90 ? "text-green-500" : record.score >= 80 ? "text-brand-primary" : "text-orange-500"
                      )}>
                        {record.score}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded border border-green-100">
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-1.5 text-brand-gray hover:text-brand-dark">
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Wrong Questions / Error Bank */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} className="text-orange-500" />
              <h3 className="text-xl font-bold text-brand-dark">错题集</h3>
            </div>
          </div>
          <div className="space-y-4">
            {wrongQuestions.map((item, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-brand-border hover:border-orange-200 transition-all group cursor-pointer">
                <div className="flex justify-between items-start mb-3">
                  <span className="px-2 py-0.5 bg-orange-50 text-orange-600 text-[10px] font-bold rounded border border-orange-100">
                    {item.category}
                  </span>
                  <span className="text-[10px] font-bold text-brand-gray">错误率: {item.errorRate}</span>
                </div>
                <h4 className="text-sm font-bold text-brand-dark mb-4 group-hover:text-orange-600 transition-colors">
                  {item.title}
                </h4>
                <div className="flex items-center justify-between text-[10px] font-bold text-brand-gray uppercase tracking-wider">
                  <span>难度: {item.difficulty}</span>
                  <span className="text-brand-gray hover:text-brand-primary transition-colors flex items-center gap-1 cursor-pointer">
                    重新练习 <ChevronRight size={10} />
                  </span>
                </div>
              </div>
            ))}
            <div className="bg-brand-light-gray/50 border-2 border-dashed border-brand-border rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-2">
              <BookOpen size={24} className="text-brand-gray/50" />
              <p className="text-xs font-bold text-brand-gray">更多知识点正在收录中</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
