import React from 'react';
import { 
  Star, 
  Folder, 
  FileText, 
  MoreVertical, 
  Search, 
  Plus,
  Users,
  Clock,
  LayoutGrid,
  List,
  Upload,
  Cloud,
  Zap,
  Shield,
  MessageSquare,
  Banknote,
  CreditCard,
  UserCheck,
  BookOpen,
  Briefcase,
  AlertCircle,
  TrendingUp,
  Lock,
  Globe,
  Smartphone,
  Heart,
  Scale
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

const getKnowledgeIcon = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes('理财') || t.includes('财富') || t.includes('投资')) return { icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50' };
  if (t.includes('信用卡') || t.includes('分期')) return { icon: CreditCard, color: 'text-purple-500', bg: 'bg-purple-50' };
  if (t.includes('投诉') || t.includes('客服') || t.includes('服务') || t.includes('礼仪')) return { icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50' };
  if (t.includes('贷款') || t.includes('普惠')) return { icon: Banknote, color: 'text-emerald-500', bg: 'bg-emerald-50' };
  if (t.includes('保险')) return { icon: Shield, color: 'text-red-500', bg: 'bg-red-50' };
  if (t.includes('合规') || t.includes('反洗钱') || t.includes('法律') || t.includes('规范') || t.includes('安全')) return { icon: Lock, color: 'text-amber-600', bg: 'bg-amber-50' };
  if (t.includes('sop') || t.includes('总纲') || t.includes('流程') || t.includes('操作')) return { icon: Briefcase, color: 'text-indigo-500', bg: 'bg-indigo-50' };
  if (t.includes('数字化') || t.includes('电子') || t.includes('网点')) return { icon: Smartphone, color: 'text-cyan-500', bg: 'bg-cyan-50' };
  if (t.includes('外汇') || t.includes('全球')) return { icon: Globe, color: 'text-sky-500', bg: 'bg-sky-50' };
  if (t.includes('案例') || t.includes('预警')) return { icon: AlertCircle, color: 'text-orange-500', bg: 'bg-orange-50' };
  return { icon: FileText, color: 'text-gray-500', bg: 'bg-gray-50' };
};

export interface KnowledgeItem {
  title: string;
  type: string;
  count: number;
  members: number;
  description: string;
  chapters: string[];
}

interface KnowledgeBaseProps {
  onStartChat?: (item?: KnowledgeItem) => void;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ onStartChat }) => {
  const knowledgeItems: KnowledgeItem[] = [
    {
      title: '银行业务 SOP 总纲',
      type: '核心业务',
      count: 124,
      members: 12,
      description: '涵盖银行全业务线的标准操作流程，包括柜面业务、理财销售、信贷审批等核心环节的规范要求。',
      chapters: ['第一章：柜面业务操作规范', '第二章：理财销售合规流程', '第三章：客户身份识别与KYC', '第四章：风险评估与适当性管理', '第五章：投诉处理与危机应对']
    },
    {
      title: '信用卡分期业务手册',
      type: '销售话术',
      count: 45,
      members: 8,
      description: '信用卡分期产品的销售技巧、话术模板、客户异议处理及合规销售指南。',
      chapters: ['第一章：分期产品概述', '第二章：目标客户识别', '第三章：电话销售话术', '第四章：异议处理技巧', '第五章：合规销售要点']
    },
    {
      title: '客户关系维护指南',
      type: '服务标准',
      count: 32,
      members: 15,
      description: '客户分层管理、定期回访机制、客户满意度提升策略及VIP客户服务标准。',
      chapters: ['第一章：客户分层管理体系', '第二章：定期回访标准流程', '第三章：客户满意度调查', '第四章：VIP客户服务规范', '第五章：客户流失预警与挽回']
    },
    {
      title: '财富管理专家手册',
      type: '进阶实战',
      count: 89,
      members: 6,
      description: '高净值客户资产配置策略、复杂产品销售技巧、家族财富传承规划等进阶内容。',
      chapters: ['第一章：高净值客户画像分析', '第二章：资产配置理论与实践', '第三章：复杂产品销售技巧', '第四章：家族财富传承规划', '第五章：税务优化策略']
    },
    {
      title: '贷款业务流程规范',
      type: '操作规程',
      count: 67,
      members: 10,
      description: '个人及企业贷款业务的申请受理、尽职调查、审批放款、贷后管理等全流程规范。',
      chapters: ['第一章：贷款申请与受理', '第二章：尽职调查要点', '第三章：信用评估与审批', '第四章：合同签订与放款', '第五章：贷后管理与风险监控']
    },
    {
      title: '反洗钱合规手册',
      type: '法律法规',
      count: 156,
      members: 20,
      description: '反洗钱法律法规解读、可疑交易识别、客户尽职调查、大额交易报告等合规要求。',
      chapters: ['第一章：反洗钱法律法规', '第二章：客户身份识别', '第三章：可疑交易监测', '第四章：大额交易报告', '第五章：内部控制与培训']
    },
    {
      title: '私人银行服务标准',
      type: '高端业务',
      count: 42,
      members: 5,
      description: '私人银行业务的服务标准、专属产品设计、高端客户沟通技巧及隐私保护规范。',
      chapters: ['第一章：私行客户准入标准', '第二章：专属产品体系', '第三章：高端服务礼仪', '第四章：隐私保护与信息安全', '第五章：家族办公室服务']
    },
    {
      title: '保险产品知识库',
      type: '产品手册',
      count: 210,
      members: 18,
      description: '全险种产品知识、保险销售合规要求、理赔流程、客户异议处理及产品对比分析。',
      chapters: ['第一章：寿险产品详解', '第二章：健康险与重疾险', '第三章：意外险与年金险', '第四章：保险销售合规要求', '第五章：理赔流程与案例']
    },
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-4 flex-1">
          <div className="space-y-1">
            <h2 className="text-4xl font-bold text-brand-dark">AI陪练知识库 👋</h2>
          </div>
          {/* Search Box in Header */}
          <div className="relative max-w-2xl">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gray" />
            <input 
              type="text" 
              placeholder="搜索知识库、文档或话术..."
              className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl text-base focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all shadow-brand-soft"
            />
          </div>
        </div>
        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-brand-soft">
          <div className="w-10 h-10 bg-brand-primary/10 rounded-full flex items-center justify-center">
            <Cloud size={20} className="text-brand-primary" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-24 bg-brand-light-gray rounded-full overflow-hidden">
                <div className="h-full bg-brand-primary" style={{ width: '75%' }} />
              </div>
              <span className="text-xs font-bold text-brand-primary">75%</span>
            </div>
            <p className="text-[10px] font-bold text-brand-gray uppercase tracking-wider">Storage Used</p>
          </div>
        </div>
      </header>

      {/* Recommended Knowledge Base */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-brand-dark">推荐知识库</h3>
          <button className="text-sm font-bold text-brand-gray hover:text-brand-dark transition-colors">查看全部</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {knowledgeItems.map((item, i) => {
            const { icon: Icon, color, bg } = getKnowledgeIcon(item.title);
            return (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                onClick={() => onStartChat?.(item)}
                className="bg-white p-6 rounded-2xl hover:shadow-brand-soft transition-all cursor-pointer group"
              >
                <div className="mb-6">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center group-hover:bg-brand-primary/10 transition-colors mb-4",
                    bg
                  )}>
                    <Icon size={20} className={cn(color, "group-hover:text-brand-primary transition-colors")} />
                  </div>
                  <h4 className="font-bold text-brand-dark truncate mb-3 group-hover:text-brand-primary transition-colors">{item.title}</h4>
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 bg-brand-light-gray text-[9px] font-bold text-brand-gray rounded uppercase tracking-wider shrink-0">
                      {item.type}
                    </span>
                    <div className="flex items-center gap-1.5 text-brand-gray">
                      <FileText size={12} />
                      <span className="text-xs font-medium">{item.count} 份文档</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-brand-border">
                  <div className="flex items-center -space-x-2">
                    {[...Array(Math.min(item.members, 3))].map((_, j) => (
                      <img 
                        key={j}
                        src={`https://picsum.photos/seed/member${i}${j}/40/40`}
                        className="w-6 h-6 rounded-full border-2 border-white"
                        alt="member"
                        referrerPolicy="no-referrer"
                      />
                    ))}
                    {item.members > 3 && (
                      <div className="w-6 h-6 rounded-full border-2 border-white bg-brand-light-gray flex items-center justify-center text-[8px] font-bold text-brand-gray">
                        +{item.members - 3}
                      </div>
                    )}
                  </div>
                  <button className="p-1.5 text-brand-gray hover:text-brand-dark transition-colors">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
