import React from 'react';
import { 
  Clock, 
  ArrowRight,
  Paperclip,
  Settings as SettingsIcon,
  Flame,
  Trophy
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface DashboardProps {
  onStartTraining?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onStartTraining }) => {
  return (
    <div className="space-y-16 animate-in fade-in duration-700 pb-20">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-10">
        <h2 className="text-5xl font-bold tracking-tight text-brand-dark">加速您的能力成长</h2>
        <p className="text-brand-gray text-xl max-w-2xl mx-auto leading-relaxed">
          通过实时 AI 反馈，在复杂的客户场景中磨练技能。
        </p>
        
        {/* AI Input Box */}
        <div className="max-w-3xl mx-auto mt-12">
          <div className="bg-white rounded-[24px] p-6 transition-all group border-2 border-transparent focus-within:border-brand-primary focus-within:ring-4 focus-within:ring-brand-primary/5">
            <div className="flex items-center gap-4 mb-6">
              <input 
                type="text" 
                placeholder="您今天想练习什么技能？" 
                className="flex-1 bg-transparent border-none outline-none text-lg placeholder:text-brand-border text-brand-dark font-medium"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button className="p-2 text-brand-gray hover:text-brand-dark transition-colors">
                  <Paperclip size={20} strokeWidth={1.5} />
                </button>
                <button className="p-2 text-brand-gray hover:text-brand-dark transition-colors">
                  <SettingsIcon size={20} strokeWidth={1.5} />
                </button>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono text-brand-border">v1.0</span>
                <button className="px-8 py-2.5 bg-brand-primary text-white font-bold rounded-xl hover:bg-brand-primary/90 transition-all">
                  发送指令
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { 
            label: '总训练时长', 
            value: '124.5 小时', 
            icon: Clock, 
            trend: '+12% 与上月对比', 
            color: 'text-brand-primary' 
          },
          { 
            label: '经验值', 
            value: '12,450 XP', 
            icon: Trophy, 
            progress: 65,
            level: '等级 5'
          },
          { 
            label: '当前连击', 
            value: '14 天', 
            icon: Flame, 
            desc: '保持专注，再接再厉！',
            color: 'text-orange-500'
          },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-brand-md hover:shadow-brand-soft transition-all group"
          >
            <div className="flex justify-between items-start mb-6">
              <span className="text-[10px] font-bold text-brand-gray uppercase tracking-widest">{stat.label}</span>
              <stat.icon size={18} strokeWidth={1.5} className={cn("text-brand-gray group-hover:text-brand-primary transition-colors", stat.color)} />
            </div>
            <div className="space-y-3">
              <span className="text-3xl font-bold text-brand-dark tracking-tight">{stat.value}</span>
              {stat.trend && <p className="text-[10px] font-bold text-green-500">{stat.trend}</p>}
              {stat.desc && <p className="text-[10px] font-bold text-brand-gray">{stat.desc}</p>}
              {stat.progress !== undefined && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[9px] font-bold text-brand-gray">
                    <span>{stat.level}</span>
                  </div>
                  <div className="h-1.5 bg-brand-light-gray rounded-full overflow-hidden">
                    <div className="h-full bg-brand-primary rounded-full" style={{ width: `${stat.progress}%` }} />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Expert Sets Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-brand-dark">专家实战套组</h3>
          <button className="text-sm font-bold text-brand-gray hover:text-brand-dark transition-colors">查看全部</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { title: '财富管理专家', level: 'L5', color: 'bg-blue-500/5', icon: '💎', textColor: 'text-blue-600' },
            { title: '私行顾问进阶', level: 'L4', color: 'bg-purple-500/5', icon: '👔', textColor: 'text-purple-600' },
            { title: '合规风控先锋', level: 'L3', color: 'bg-emerald-500/5', icon: '🛡️', textColor: 'text-emerald-600' },
            { title: '金牌话术大师', level: 'L2', color: 'bg-orange-500/5', icon: '🎤', textColor: 'text-orange-600' },
          ].map((set, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -4 }}
              onClick={onStartTraining}
              className={cn(
                "p-6 rounded-2xl bg-white cursor-pointer transition-all hover:shadow-brand-soft group relative overflow-hidden",
              )}
            >
              <div className={cn("absolute top-0 left-0 w-1 h-full", set.textColor.replace('text-', 'bg-'))} />
              <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">{set.icon}</div>
              <h4 className="text-base font-bold text-brand-dark mb-2">{set.title}</h4>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold text-brand-gray uppercase tracking-widest">等级要求: {set.level}</span>
                <ArrowRight size={14} className="text-brand-gray group-hover:text-brand-primary transition-colors" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};
