import React, { useState, useRef } from 'react';
import { 
  Clock, 
  ArrowRight,
  Paperclip,
  Settings as SettingsIcon,
  Flame,
  Trophy,
  Send,
  Loader2,
  Sparkles,
  BookOpen,
  Target,
  ChevronRight,
  Bot,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { callQwenAPI } from '@/lib/qwen';
import { scenarios, ScenarioConfig } from '@/data/scenarios';

interface DashboardProps {
  onStartTraining?: (scenarioId?: string) => void;
  onStartKnowledgeChat?: () => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ onStartTraining, onStartKnowledgeChat }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const getSmartReply = (question: string): string => {
    const q = question.toLowerCase();
    
    if (q.includes('理财') || q.includes('收益') || q.includes('投资')) {
      return '关于理财业务，我推荐您尝试「银行理财产品销售」实战训练场景。该场景覆盖从破冰、需求挖掘到成交推进的全流程话术练习，特别适合提升您的理财产品营销能力。\n\n💡 **推荐操作**：点击右侧「银行理财产品销售」场景开始实战练习';
    }
    if (q.includes('投诉') || q.includes('客服') || q.includes('不满')) {
      return '投诉处理是银行服务中的关键技能！我推荐您体验「客服投诉处理」训练场景，该场景模拟真实客户投诉情境，帮助您掌握情绪安抚、问题解决和信任重建的完整技巧。\n\n💡 **推荐操作**：点击右侧「客服投诉处理」场景开始练习';
    }
    if (q.includes('信用卡') || q.includes('分期')) {
      return '信用卡营销需要掌握产品权益介绍、异议处理和促成技巧。「信用卡推销」场景专门针对这些能力设计，包含多种客户类型和拒绝理由的应对训练。\n\n💡 **推荐操作**：点击右侧「信用卡推销」场景开始练习';
    }
    if (q.includes('保险') || q.includes('保障')) {
      return '保险咨询涉及需求分析、产品说明和疑虑消除等多个环节。「保险产品咨询」场景能帮您系统性地提升保险销售的专业话术和沟通技巧。\n\n💡 **推荐操作**：点击右侧「保险产品咨询」场景开始练习';
    }
    if (q.includes('贷款') || q.includes('房贷') || q.includes('利率')) {
      return '贷款业务咨询需要专业的金融知识储备和良好的沟通能力。「贷款业务咨询」场景涵盖等额本息/本金对比、压力评估、方案推荐等核心内容。\n\n💡 **推荐操作**：点击右侧「贷款业务咨询」场景开始练习';
    }
    if (q.includes('VIP') || q.includes('私行') || q.includes('高端')) {
      return 'VIP客户服务要求更高的专业素养和服务意识。「VIP客户关系维护」场景模拟高净值客户的复杂需求，帮助您掌握财富管理方案设计和高端服务技巧。\n\n💡 **推荐操作**：点击右侧「VIP客户服务」场景开始练习';
    }
    if (q.includes('合规') || q.includes('反洗钱') || q.includes('风控')) {
      return '合规经营是银行业务的生命线！建议您查看知识库中的「银行合规操作规范手册」，同时可以通过实战训练加深对合规要求的理解。\n\n💡 **推荐操作**：点击右侧知识库条目浏览相关资料';
    }
    
    return `您好！我是AI陪练助手。关于"${question}"，我们提供以下资源：\n\n📌 **推荐训练场景**：根据您的提问，我为您精选了相关的陪练场景（见右侧），点击即可开始实战练习。\n\n📚 **知识库资料**：右侧还有相关的培训文档和话术模板可供参考。\n\n💡 **建议**：选择一个场景开始实战训练，在真实对话中提升您的业务能力！`;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput('');
    
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);
    
    if (!showChat) setShowChat(true);

    try {
      const prompt = `你是AI陪练系统的智能助手，专门帮助银行从业人员提升业务能力。
用户的问题是："${userMessage}"

请用简洁、专业、友好的语气回答，控制在100-200字。如果用户的问题与银行业务培训相关，可以适当推荐相关的训练场景或知识内容。`;

      const response = await callQwenAPI(prompt);
      setMessages(prev => [...prev, { role: 'assistant', content: response.trim() }]);
      
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      const smartReply = getSmartReply(userMessage);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: smartReply
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getRecommendedScenarios = (): ScenarioConfig[] => {
    if (messages.length === 0) return scenarios.slice(0, 3);
    const lastUserMsg = messages.filter(m => m.role === 'user').pop()?.content.toLowerCase() || '';
    const keywordMap: Record<string, string[]> = {
      '理财': ['finance-sales', 'vip-service'],
      '保险': ['insurance-consult'],
      '信用卡': ['credit-card-sales'],
      '贷款': ['loan-consult'],
      '投诉': ['complaint-handling'],
      'VIP': ['vip-service'],
      '合规': ['compliance-audit'],
      '开户': ['loan-consult'],
      '产品': ['finance-sales', 'credit-card-sales'],
      '销售': ['finance-sales', 'credit-card-sales', 'insurance-consult'],
      '服务': ['complaint-handling', 'vip-service'],
    };
    let matchedIds: string[] = [];
    for (const [keyword, ids] of Object.entries(keywordMap)) {
      if (lastUserMsg.includes(keyword)) {
        matchedIds = matchedIds.concat(ids);
      }
    }
    const uniqueIds = [...new Set(matchedIds)];
    const matched = uniqueIds.map(id => scenarios.find(s => s.id === id)).filter(Boolean) as ScenarioConfig[];
    return matched.length > 0 ? matched.slice(0, 3) : scenarios.slice(0, 3);
  };

  const recommendedScenarios = getRecommendedScenarios();

  if (showChat) {
    return (
      <div className="flex h-full animate-in fade-in duration-500 overflow-hidden">
        {/* 左侧/中间 - AI对话区 */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
          {/* 对话消息区域 */}
          <div className="flex-1 overflow-y-auto p-8 space-y-6">
            {/* 欢迎消息 */}
            <div className="text-center py-12 space-y-3">
              <div className="w-16 h-16 mx-auto bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-4">
                <Bot size={28} className="text-brand-primary" />
              </div>
              <h2 className="text-xl font-bold text-brand-dark">AI 智能助手</h2>
              <p className="text-sm text-brand-gray max-w-md mx-auto">我是您的AI陪练助手，可以回答银行业务问题，为您推荐适合的训练场景和知识内容。</p>
            </div>

            <AnimatePresence>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex gap-3", msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
                >
                  <div className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center shrink-0",
                    msg.role === 'user' ? 'bg-brand-primary text-white' : 'bg-brand-primary/10 text-brand-primary'
                  )}>
                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={cn(
                    "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                    msg.role === 'user' 
                      ? 'bg-brand-primary text-white rounded-tr-none' 
                      : 'bg-brand-light-gray/50 text-brand-dark border border-brand-border/50 rounded-tl-none'
                  )}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div className="w-9 h-9 rounded-full bg-brand-primary/10 flex items-center justify-center shrink-0">
                    <Bot size={16} className="text-brand-primary" />
                  </div>
                  <div className="bg-brand-light-gray/50 border border-brand-border/50 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-brand-primary" />
                    <span className="text-xs text-brand-gray">正在思考...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={chatEndRef} />
          </div>

          {/* 输入框 */}
          <div className="p-6 border-t border-brand-border/50 shrink-0">
            <div className="max-w-3xl mx-auto flex items-center gap-3 bg-brand-light-gray/30 rounded-2xl px-5 py-3 border border-transparent focus-within:border-brand-primary focus-within:bg-white transition-all">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="继续提问..."
                className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-brand-gray text-brand-dark"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-2 bg-brand-primary text-white rounded-lg disabled:opacity-50 hover:bg-brand-primary/90 transition-all"
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>

        {/* 右侧 - 推荐区域 */}
        <aside className="w-80 shrink-0 border-l border-brand-border/50 bg-gray-50/30 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* 推荐陪练场景 */}
            <div>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-brand-border/50">
                <Target size={14} className="text-brand-primary" />
                <h3 className="text-xs font-bold text-brand-gray uppercase tracking-wider">推荐陪练场景</h3>
              </div>
              <div className="space-y-3">
                {recommendedScenarios.map((scenario) => (
                  <button
                    key={scenario.id}
                    onClick={() => onStartTraining?.(scenario.id)}
                    className="w-full text-left p-4 bg-white rounded-xl border border-brand-border/50 hover:border-brand-primary/30 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="text-sm font-semibold text-brand-dark group-hover:text-brand-primary transition-colors line-clamp-1">{scenario.title}</h4>
                      <ChevronRight size={14} className="text-brand-gray group-hover:text-brand-primary shrink-0 mt-0.5 transition-colors" />
                    </div>
                    <p className="text-[11px] text-brand-gray line-clamp-2 leading-relaxed">{scenario.desc}</p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 bg-brand-primary/5 text-brand-primary text-[9px] font-medium rounded">{scenario.category}</span>
                      <span className="text-[9px] text-brand-gray">{scenario.training.stages.length} 个阶段</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 推荐知识库 */}
            <div>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-brand-border/50">
                <BookOpen size={14} className="text-brand-primary" />
                <h3 className="text-xs font-bold text-brand-gray uppercase tracking-wider">相关知识库</h3>
              </div>
              <div className="space-y-2">
                {[
                  { title: '理财产品销售话术大全', type: '话术模板', count: 28 },
                  { title: '客户异议处理技巧指南', type: '培训资料', count: 15 },
                  { title: '银行合规操作规范手册', type: '政策文件', count: 42 },
                  { title: 'VIP客户关系维护策略', type: '实战案例', count: 19 },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => onStartKnowledgeChat?.()}
                    className="w-full text-left p-3 bg-white rounded-lg border border-brand-border/50 hover:border-brand-accent/30 hover:bg-brand-accent/5 transition-all group flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-brand-accent/10 flex items-center justify-center shrink-0">
                      <BookOpen size={14} className="text-brand-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-brand-dark truncate group-hover:text-brand-primary transition-colors">{item.title}</p>
                      <p className="text-[10px] text-brand-gray">{item.type} · {item.count}份文档</p>
                    </div>
                    <ChevronRight size={12} className="text-brand-gray/40 group-hover:text-brand-primary shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            {/* 快捷入口 */}
            <div className="pt-4 border-t border-brand-border/50">
              <button
                onClick={() => setShowChat(false)}
                className="w-full text-center py-2.5 text-xs text-brand-gray hover:text-brand-primary transition-colors"
              >
                ← 返回首页
              </button>
            </div>
          </div>
        </aside>
      </div>
    );
  }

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
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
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
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="px-8 py-2.5 bg-brand-primary text-white font-bold rounded-xl hover:bg-brand-primary/90 transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {isLoading ? <Loader2 size={16} className="animate-spin" /> : null}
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
    </div>
  );
};
