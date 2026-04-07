import React from 'react';
import { 
  Lock, 
  Check, 
  TrendingUp, 
  Verified, 
  Mic, 
  Trophy, 
  Layers, 
  Brain, 
  Users, 
  Lightbulb,
  ArrowRight,
  Medal,
  Stars
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export const GrowthPath: React.FC = () => {
  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-brand-dark">成长路径</h2>
          <p className="text-brand-gray mt-1">通过模拟实战演练，逐步解锁更高级别的职业技能。</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-brand-primary/10 rounded-full border border-brand-primary/20">
            <Medal size={16} className="text-brand-primary" />
            <span className="text-xs font-bold text-brand-primary">LEVEL 5</span>
          </div>
          <div className="flex items-center gap-2 text-brand-gray">
            <Stars size={20} className="text-brand-primary" />
            <span className="text-sm font-semibold">12,450 XP</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-12">
        {/* Left: Path Map (Vertical Hierarchy) */}
        <div className="col-span-12 lg:col-span-7 flex flex-col">
          <div className="relative pl-10 space-y-12">
            {/* Level 4: Advanced Expert (Locked) */}
            <div className="relative">
              <div className="absolute -left-[27px] top-10 bottom-[-48px] w-[2px] bg-brand-border"></div>
              <div className="absolute -left-[41px] top-0 w-[30px] h-[30px] rounded-full bg-brand-light-gray flex items-center justify-center border-2 border-white z-10">
                <Lock size={14} className="text-brand-gray" />
              </div>
              <div className="p-6 bg-brand-light-gray rounded-xl border border-brand-border opacity-60">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg font-bold text-brand-dark">高级专家</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-brand-border rounded text-brand-gray">尚未解锁</span>
                </div>
                <p className="text-sm text-brand-gray mb-4">掌握复杂商业场景下的决策与危机公关技巧。</p>
                <div className="flex gap-2">
                  {['危机公关', '导师制管理', '战略谈判'].map(tag => (
                    <span key={tag} className="text-[11px] px-2 py-1 bg-white rounded border border-brand-border">{tag}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Level 3: Senior Professional (In Progress) */}
            <div className="relative">
              <div className="absolute -left-[27px] top-10 bottom-[-48px] w-[2px] bg-brand-primary"></div>
              <div className="absolute -left-[45px] -top-1 w-[38px] h-[38px] rounded-full bg-white flex items-center justify-center border-2 border-brand-primary shadow-brand-soft z-10">
                <TrendingUp size={20} className="text-brand-primary" />
              </div>
              <div className="p-8 bg-white rounded-xl border-2 border-brand-primary/20 shadow-brand-soft relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3">
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-bold bg-brand-primary/10 text-brand-primary">进行中</span>
                </div>
                <div className="mb-4">
                  <h4 className="text-xl font-bold text-brand-dark">资深从业者</h4>
                  <p className="text-sm text-brand-gray mt-1">进阶销售技巧、大客户管理与跨部门协同。</p>
                </div>
                <div className="bg-brand-light-gray p-4 rounded-lg flex items-center justify-between mb-4 border border-brand-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                      <Mic size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-brand-gray uppercase tracking-tight">当前任务</p>
                      <p className="text-sm font-bold">异议处理实战</p>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-brand-primary text-white text-xs font-bold rounded-lg hover:opacity-90">立即开始</button>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-brand-gray">关卡进度</span>
                    <span className="text-brand-primary">65%</span>
                  </div>
                  <div className="w-full h-1.5 bg-brand-light-gray rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '65%' }}
                      className="h-full bg-brand-primary"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Level 2: Intermediate Employee (Completed) */}
            <div className="relative">
              <div className="absolute -left-[27px] top-10 bottom-[-48px] w-[2px] bg-brand-primary"></div>
              <div className="absolute -left-[41px] top-0 w-[30px] h-[30px] rounded-full bg-brand-primary flex items-center justify-center border-2 border-white z-10">
                <Check size={16} className="text-white" />
              </div>
              <div className="p-6 bg-white rounded-xl border border-brand-border">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg font-bold text-brand-dark">中级员工</h4>
                  <Verified size={20} className="text-brand-primary" />
                </div>
                <p className="text-sm text-brand-gray">产品深度研讨、基础异议处理与客户关系维护。</p>
              </div>
            </div>

            {/* Level 1: Junior Employee (Completed) */}
            <div className="relative">
              <div className="absolute -left-[41px] top-0 w-[30px] h-[30px] rounded-full bg-brand-primary flex items-center justify-center border-2 border-white z-10">
                <Check size={16} className="text-white" />
              </div>
              <div className="p-6 bg-white rounded-xl border border-brand-border">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg font-bold text-brand-dark">初级员工</h4>
                  <Verified size={20} className="text-brand-primary" />
                </div>
                <p className="text-sm text-brand-gray">基础话术掌握、产品基本知识与服务标准规范。</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Stats & Gamification */}
        <div className="col-span-12 lg:col-span-5 space-y-8">
          {/* Next Task Card */}
          <div className="bg-brand-light-gray p-6 rounded-xl border border-brand-border">
            <h5 className="text-sm font-bold text-brand-gray uppercase mb-4 tracking-wider">待解锁任务</h5>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white rounded-lg border border-brand-border">
                <Mic size={24} className="text-brand-gray" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-bold">价格谈判实战模拟</p>
                  <span className="text-[10px] px-2 py-0.5 bg-brand-border rounded">待解锁</span>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1 text-[11px] text-brand-gray">
                    <span className="text-brand-primary font-bold">+500 XP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Badges & Gamification */}
          <div className="bg-white p-6 rounded-xl border border-brand-border shadow-brand-soft">
            <div className="flex items-center justify-between mb-6">
              <h5 className="text-sm font-bold text-brand-dark uppercase tracking-wider">荣誉勋章</h5>
              <span className="text-xs text-brand-primary font-medium cursor-pointer">查看全部</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: '场景大师', desc: '完成10次高难模拟', icon: Trophy, active: true },
                { label: '全勤王者', desc: '连续学习30天', icon: Layers, active: true },
                { label: '逻辑专家', desc: '未解锁', icon: Brain, active: false },
                { label: '沟通达人', desc: '未解锁', icon: Users, active: false },
              ].map((badge, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "p-4 rounded-xl border flex flex-col items-center text-center transition-all",
                    badge.active ? "bg-brand-light-gray border-brand-border" : "bg-white border-dashed border-brand-border opacity-40 grayscale"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 mb-3 rounded-full flex items-center justify-center shadow-sm border",
                    badge.active ? "bg-white border-brand-primary/10" : "bg-white border-brand-border"
                  )}>
                    <badge.icon size={24} className={badge.active ? "text-brand-primary" : "text-brand-gray"} />
                  </div>
                  <p className="text-xs font-bold mb-1">{badge.label}</p>
                  <p className="text-[10px] text-brand-gray">{badge.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Growth Insight */}
          <div className="p-6 rounded-xl bg-brand-primary/5 border border-brand-primary/10 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-brand-primary/10 p-1 rounded-md">
                <Lightbulb size={18} className="text-brand-primary" />
              </div>
              <h5 className="text-sm font-bold text-brand-primary">AI 成长建议</h5>
            </div>
            <p className="text-sm text-brand-dark leading-relaxed mb-4">
              根据您的最近表现，我们在“异议处理”环节识别到您的应变速度极快，但在“共情深度”上还有提升空间。建议尝试专注“需求挖掘”模块。
            </p>
            <a href="#" className="text-xs font-bold text-brand-primary flex items-center gap-1 hover:underline">
              查看详细分析报告
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
