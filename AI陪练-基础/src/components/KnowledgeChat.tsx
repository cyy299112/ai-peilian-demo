import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  BookOpen,
  Sparkles,
  Bot,
  User,
  ChevronRight,
  MessageSquare,
  Zap,
  Shield,
  Briefcase,
  FileText,
  CheckCircle2,
  AlertCircle,
  Paperclip,
  Mic,
  TrendingUp,
  CreditCard,
  Heart,
  Banknote,
  Lock,
  UserCheck,
  Eye,
  X,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ai, isMockMode } from '@/lib/gemini';
import { cn } from '@/lib/utils';
import type { KnowledgeItem } from './KnowledgeBase';
import { searchKnowledge, allBankKnowledge, BankKnowledgeDoc } from '@/data/bankKnowledge';

const getIconByTitle = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes('理财') || t.includes('金融') || t.includes('投资') || t.includes('资产配置')) return Zap;
  if (t.includes('风险') || t.includes('合规') || t.includes('风控') || t.includes('测评')) return Shield;
  if (t.includes('异议') || t.includes('技巧') || t.includes('话术') || t.includes('沟通') || t.includes('销售')) return MessageSquare;
  if (t.includes('服务') || t.includes('售后') || t.includes('标准') || t.includes('客户关系')) return CheckCircle2;
  if (t.includes('保险')) return BookOpen;
  if (t.includes('投诉')) return AlertCircle;
  if (t.includes('sop') || t.includes('总纲') || t.includes('流程') || t.includes('操作规程')) return Briefcase;
  if (t.includes('信用卡') || t.includes('分期')) return CreditCard;
  if (t.includes('贷款') || t.includes('普惠')) return Banknote;
  if (t.includes('私行') || t.includes('私人银行')) return UserCheck;
  if (t.includes('反洗钱') || t.includes('尽职调查')) return Lock;
  return FileText;
};

const formatText = (text: string): string => {
  return text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>');
};

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface KnowledgeChatProps {
  onBack: () => void;
  initialQuery?: string;
  knowledgeItem?: KnowledgeItem;
}

// 根据知识库标题获取相关文档
const getRelatedDocsByKnowledgeBase = (item: KnowledgeItem): BankKnowledgeDoc[] => {
  const title = item.title.toLowerCase();
  
  // 定义关键词映射
  const keywordMap: Record<string, string[]> = {
    '银行业务 SOP 总纲': ['sop', '总纲', '理财销售', '合规', '风险测评', '适当性'],
    '信用卡分期业务手册': ['信用卡', '分期', '账单', '消费分期', '现金分期', '话术'],
    '客户关系维护指南': ['客户', '服务', '分层', '回访', 'VIP', '投诉'],
    '财富管理专家手册': ['理财', '财富管理', '资产配置', '高净值', 'TREE', '私银'],
    '贷款业务流程规范': ['贷款', '房贷', '住房贷款', '普惠', '惠农e贷', '微捷贷'],
    '反洗钱合规手册': ['反洗钱', '合规', '尽职调查', '可疑交易', '大额交易', '身份识别'],
    '私人银行服务标准': ['私人银行', '家族信托', '企业家', '家业传承', '私行'],
    '保险产品知识库': ['保险', '寿险', '重疾险', '医疗险', '意外险', '年金险']
  };

  // 获取匹配的关键词
  let keywords: string[] = [];
  for (const [key, vals] of Object.entries(keywordMap)) {
    if (title.includes(key.toLowerCase())) {
      keywords = [...keywords, ...vals];
    }
  }

  // 如果没有找到精确匹配，使用通用关键词匹配
  if (keywords.length === 0) {
    if (title.includes('sop') || title.includes('总纲')) keywords = ['sop', '总纲', '理财', '合规', '流程'];
    else if (title.includes('信用卡') || title.includes('分期')) keywords = ['信用卡', '分期', '账单'];
    else if (title.includes('客户') || title.includes('服务')) keywords = ['客户', '服务', '投诉'];
    else if (title.includes('理财') || title.includes('财富')) keywords = ['理财', '财富', '资产配置'];
    else if (title.includes('贷款')) keywords = ['贷款', '房贷', '普惠'];
    else if (title.includes('合规') || title.includes('反洗钱')) keywords = ['合规', '反洗钱', '尽职调查'];
    else if (title.includes('私行') || title.includes('私人银行')) keywords = ['私人银行', '家族信托'];
    else if (title.includes('保险')) keywords = ['保险', '寿险', '重疾险'];
  }

  // 过滤匹配的文档
  const matchedDocs = allBankKnowledge.filter(doc => {
    const docText = `${doc.title} ${doc.category}`.toLowerCase();
    return keywords.some(kw => docText.includes(kw));
  });

  // 如果没有匹配到文档，返回前8个文档
  return matchedDocs.length > 0 ? matchedDocs : allBankKnowledge.slice(0, 8);
};

// 根据知识库获取推荐问题
const getRecommendedQuestionsByKnowledgeBase = (item: KnowledgeItem): { title: string; description: string; questions: string[] } => {
  const title = item.title.toLowerCase();
  
  const configMap: Record<string, { title: string; description: string; questions: string[] }> = {
    '银行业务 SOP 总纲': {
      title: '银行业务 SOP 总纲',
      description: item.description || '涵盖银行全业务线的标准操作流程',
      questions: [
        '柜面业务的标准操作流程是什么？',
        '理财销售需要遵循哪些合规要求？',
        '客户身份识别(KYC)的具体步骤有哪些？',
        '风险评估与适当性管理如何执行？'
      ]
    },
    '信用卡分期业务手册': {
      title: '信用卡分期业务手册',
      description: item.description || '信用卡分期产品的销售技巧和话术模板',
      questions: [
        '信用卡分期产品的优势有哪些？',
        '如何识别信用卡分期的目标客户？',
        '客户拒绝分期时应该如何应对？',
        '分期业务的合规销售要点是什么？'
      ]
    },
    '客户关系维护指南': {
      title: '客户关系维护指南',
      description: item.description || '客户分层管理和满意度提升策略',
      questions: [
        '如何进行有效的客户分层管理？',
        '定期回访的标准流程是什么？',
        'VIP客户服务有哪些特殊规范？',
        '客户流失预警指标有哪些？'
      ]
    },
    '财富管理专家手册': {
      title: '财富管理专家手册',
      description: item.description || '高净值客户资产配置策略和销售技巧',
      questions: [
        '如何向高净值客户推荐 R2 级理财？',
        '资产配置的基本原则是什么？',
        '家族财富传承有哪些常用工具？',
        '复杂产品销售时需要注意什么？'
      ]
    },
    '贷款业务流程规范': {
      title: '贷款业务流程规范',
      description: item.description || '个人及企业贷款业务全流程规范',
      questions: [
        '贷款申请的受理条件有哪些？',
        '尽职调查需要关注哪些要点？',
        '信用评估的主要维度是什么？',
        '贷后管理包括哪些内容？'
      ]
    },
    '反洗钱合规手册': {
      title: '反洗钱合规手册',
      description: item.description || '反洗钱法律法规解读和操作指引',
      questions: [
        '可疑交易的识别标准是什么？',
        '大额交易报告的阈值是多少？',
        '客户尽职调查的深度要求有哪些？',
        '反洗钱内部控制的关键环节是什么？'
      ]
    },
    '私人银行服务标准': {
      title: '私人银行服务标准',
      description: item.description || '私人银行业务的服务标准和专属产品设计',
      questions: [
        '私人银行客户的准入标准是什么？',
        '家族信托服务的类型有哪些？',
        '企业家伙伴银行服务体系包含什么？',
        '高端客户沟通技巧有哪些要点？'
      ]
    },
    '保险产品知识库': {
      title: '保险产品知识库',
      description: item.description || '全险种产品知识和销售合规要求',
      questions: [
        '重疾险和医疗险有什么区别？',
        '保险销售时的合规要求有哪些？',
        '理赔流程一般需要多长时间？',
        '犹豫期退保如何操作？'
      ]
    }
  };

  for (const [key, config] of Object.entries(configMap)) {
    if (title.includes(key.toLowerCase())) {
      return config;
    }
  }
  
  return {
    title: item.title,
    description: item.description || '专业银行业务知识库',
    questions: [
      '这个知识库的核心内容是什么？',
      '有哪些关键的业务要点需要注意？',
      '如何将这些知识应用到实际工作中？',
      '相关的合规要求有哪些？'
    ]
  };
};

export const KnowledgeChat: React.FC<KnowledgeChatProps> = ({ onBack, initialQuery, knowledgeItem }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(initialQuery || '');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<BankKnowledgeDoc | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 根据当前知识库获取相关的银行知识文档
  const relatedDocs = knowledgeItem ? getRelatedDocsByKnowledgeBase(knowledgeItem) : allBankKnowledge.slice(0, 8);

  // 获取推荐问题配置
  const welcomeConfig = knowledgeItem ? getRecommendedQuestionsByKnowledgeBase(knowledgeItem) : {
    title: 'AI陪练知识助手',
    description: '我已深度学习了全行最新的业务 SOP、理财产品库及合规风控指南。',
    questions: [
      'R2级理财产品如何销售？',
      '信用卡分期的费率是多少？',
      '客户投诉如何处理？',
      '反洗钱的重点是什么？'
    ]
  };

  const handlePreviewDoc = (doc: BankKnowledgeDoc) => {
    setSelectedDoc(doc);
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
    setSelectedDoc(null);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const generateDynamicResponse = (question: string): string => {
    const relevantDocs = searchKnowledge(question);
    const lowerQuestion = question.toLowerCase();
    
    // 如果找到相关文档，基于文档内容生成回答
    if (relevantDocs.length > 0) {
      // 选择最相关的1-3篇文档
      const selectedDocs = relevantDocs.slice(0, 2);
      
      let response = `关于您提出的"${question}"问题，我为您查询了相关资料：\n\n`;
      
      selectedDocs.forEach((doc, idx) => {
        response += `### ${idx + 1}. ${doc.title}\n`;
        response += `**来源：${doc.source} | 分类：${doc.category}**\n\n`;
        
        // 提取与问题相关的关键内容
        const contentLines = doc.content.split('\n').filter(line => line.trim());
        let relevantContent = '';
        
        // 尝试匹配关键词
        const keywords = lowerQuestion.replace(/[？?。,，]/g, '').split(/\s+/).filter(w => w.length >= 2);
        
        for (const line of contentLines) {
          if (keywords.some(kw => line.toLowerCase().includes(kw)) || 
              line.includes('**') || line.startsWith('-') || line.startsWith('|')) {
            relevantContent += line + '\n';
            if (relevantContent.length > 300) break;
          }
        }
        
        if (!relevantContent) {
          // 如果没有匹配到，取前几行
          relevantContent = contentLines.slice(0, 8).join('\n');
        }
        
        response += relevantContent + '\n\n';
      });
      
      response += `---\n**核心要点总结：**\n`;
      const allKeyPoints = [...new Set(selectedDocs.flatMap(d => d.keyPoints))];
      allKeyPoints.slice(0, 4).forEach(point => {
        response += `- ${point}\n`;
      });
      
      return response;
    }
    
    // 没有找到相关文档时，根据知识库和问题类型生成通用回答
    if (knowledgeItem) {
      return `## 关于「${question}」的专业解答\n\n` +
        `根据《**${knowledgeItem.title}》**知识库的相关内容，为您提供以下解答：\n\n` +
        `**背景说明：**\n${knowledgeItem.description}\n\n` +
        `**建议操作：**\n` +
        `1. 首先确认客户的风险承受能力等级\n` +
        `2. 根据客户需求匹配合适的产品或服务\n` +
        `3. 充分揭示产品风险和收益特点\n` +
        `4. 确保销售过程符合合规要求\n\n` +
        `如需更详细的操作指引，建议查阅左侧文档列表中的相关资料。`;
    }
    
    // 完全没有上下文时的兜底回答
    return `感谢您的提问！关于"**${question}**"这个问题：\n\n` +
      `作为专业的银行业务知识助手，我建议您从以下几个方面考虑：\n\n` +
      `1. **业务流程**：确认具体的业务场景和操作步骤\n` +
      `2. **合规要求**：确保符合监管规定和内部制度\n` +
      `3. **风险提示**：充分告知客户相关风险\n` +
      `4. **客户需求**：根据客户的实际情况提供个性化方案\n\n` +
      `您可以点击左侧的文档列表查看更详细的内容，或继续向我提问具体问题。`;
  };

  const handleSend = async (text?: string) => {
    const userMessage = text || input.trim();
    if (!userMessage || isLoading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const prompt = `你是一个专业的银行业务知识助手。
      ${knowledgeItem ? `当前正在查询《${knowledgeItem.title}》知识库，该知识库简介：${knowledgeItem.description}` : ''}
      请根据以下用户问题提供准确、专业、简洁的回答。
      如果问题涉及业务流程，请尽量以步骤形式展示。
      如果问题涉及产品，请强调风险与收益。

      用户问题: ${userMessage}`;

      if (!isMockMode && ai) {
        try {
          const result = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: prompt,
          });
          const assistantMessage = result.text || '';
          setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
        } catch (apiError) {
          console.error('AI API Error:', apiError);
          setMessages(prev => [...prev, { role: 'assistant', content: generateDynamicResponse(userMessage) }]);
        }
      } else {
        await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));
        const mockResponse = generateDynamicResponse(userMessage);
        setMessages(prev => [...prev, { role: 'assistant', content: mockResponse }]);
      }
    } catch (error) {
      console.error('Knowledge Chat Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，我现在无法获取知识库信息，请稍后再试。' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full animate-in fade-in duration-500 overflow-hidden">
      {/* Left Sidebar: Document List - 简化版 */}
      <aside className="w-80 border-r border-brand-border flex flex-col bg-brand-light-gray/30 shrink-0">
        {/* Document List - 直接显示文档列表 */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="flex items-center justify-between text-xs text-brand-gray mb-3 px-1">
            <span className="font-bold">相关文档</span>
            <span className="text-[10px] bg-brand-primary/10 px-2 py-0.5 rounded-full text-brand-primary">{relatedDocs.length} 篇</span>
          </div>
          
          {relatedDocs.map((doc, index) => {
            const Icon = getIconByTitle(doc.title);
            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-white rounded-xl p-3 border border-transparent hover:border-brand-primary/30 hover:shadow-sm transition-all cursor-pointer"
                onClick={() => handlePreviewDoc(doc)}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center shrink-0">
                    <Icon size={16} className="text-brand-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-brand-dark truncate group-hover:text-brand-primary transition-colors">
                      {doc.title}
                    </h4>
                    <p className="text-[10px] text-brand-gray mt-0.5 truncate">
                      来源：{doc.source}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[9px] px-1.5 py-0.5 bg-brand-light-gray rounded text-brand-gray">
                        {doc.category}
                      </span>
                      <button 
                        className="flex items-center gap-1 text-[10px] text-brand-primary opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePreviewDoc(doc);
                        }}
                      >
                        <Eye size={12} />
                        预览
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer Stats - 简化版 */}
        <div className="p-3 border-t border-brand-border bg-white">
          <div className="bg-brand-primary/5 p-3 rounded-xl border border-brand-primary/10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-brand-primary uppercase tracking-wider">知识库状态</span>
              <span className="text-xs font-bold text-brand-dark">{allBankKnowledge.length} 篇文档</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Document Preview Modal */}
      <AnimatePresence>
        {isPreviewOpen && selectedDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={closePreview}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Preview Header */}
              <div className="flex items-center justify-between p-4 border-b border-brand-border bg-brand-light-gray/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center">
                    {React.createElement(getIconByTitle(selectedDoc.title), { size: 20, className: "text-brand-primary" })}
                  </div>
                  <div>
                    <h3 className="font-bold text-brand-dark">{selectedDoc.title}</h3>
                    <p className="text-xs text-brand-gray">来源：{selectedDoc.source} · {selectedDoc.category}</p>
                  </div>
                </div>
                <button 
                  onClick={closePreview}
                  className="p-2 hover:bg-brand-light-gray rounded-lg transition-colors"
                >
                  <X size={20} className="text-brand-gray" />
                </button>
              </div>

              {/* Preview Content */}
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <div className="prose prose-sm max-w-none">
                  <div className="bg-brand-light-gray/30 p-4 rounded-xl mb-6">
                    <h4 className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-2">核心要点</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedDoc.keyPoints.map((point, idx) => (
                        <span 
                          key={idx}
                          className="px-2.5 py-1 bg-white rounded-full text-xs text-brand-dark border border-brand-border"
                        >
                          {point}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-sm text-brand-dark leading-relaxed whitespace-pre-line">
                    {selectedDoc.content}
                  </div>
                </div>
              </div>

              {/* Preview Footer */}
              <div className="p-4 border-t border-brand-border bg-brand-light-gray/30 space-y-3">
                {selectedDoc.sourceUrl && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-brand-gray">官方文档：</span>
                    <a 
                      href={selectedDoc.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-primary hover:underline flex items-center gap-1 truncate max-w-md"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <FileText size={12} />
                      查看原文
                    </a>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-brand-gray">
                    <span className="flex items-center gap-1">
                      <FileText size={14} />
                      文档编号：{selectedDoc.id}
                    </span>
                    {selectedDoc.publishDate && (
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        发布日期：{selectedDoc.publishDate}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={closePreview}
                      className="px-4 py-2 text-sm font-medium text-brand-gray hover:text-brand-dark transition-colors"
                    >
                      关闭
                    </button>
                    <button 
                      onClick={() => {
                        handleSend(`请详细讲解一下"${selectedDoc.title}"的内容`);
                        closePreview();
                      }}
                      className="px-4 py-2 bg-brand-primary text-white text-sm font-medium rounded-xl hover:bg-brand-primary/90 transition-colors"
                    >
                      向AI提问
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden">
        {/* Messages Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-3"
        >
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto mt-8 space-y-6">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-brand-dark text-white rounded-xl flex items-center justify-center mx-auto shadow-lg">
                  <Bot size={24} />
                </div>
                <h2 className="text-xl font-bold text-brand-dark">{welcomeConfig.title}</h2>
                <p className="text-brand-gray leading-relaxed max-w-lg mx-auto text-sm">
                  {welcomeConfig.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {welcomeConfig.questions.map((q, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSend(q)}
                    className="p-4 bg-white hover:bg-brand-primary/5 border border-brand-border hover:border-brand-primary/20 rounded-xl text-left transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Sparkles size={12} className="text-brand-primary" />
                        <span className="text-[9px] font-bold text-brand-gray uppercase tracking-widest">推荐提问</span>
                      </div>
                      <ChevronRight size={12} className="text-brand-gray opacity-0 group-hover:opacity-100 transition-all" />
                    </div>
                    <p className="text-xs font-medium text-brand-dark leading-relaxed">{q}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-3 max-w-2xl mx-auto",
                    msg.role === 'user' ? "flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border text-sm",
                    msg.role === 'assistant' ? "bg-brand-dark text-white border-brand-dark" : "bg-white text-brand-dark border-brand-border"
                  )}>
                    {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div className={cn(
                    "p-3 rounded-xl text-[13px] leading-relaxed min-w-0 flex-1 overflow-hidden",
                    msg.role === 'assistant' 
                      ? "bg-brand-light-gray/50 text-brand-dark border border-brand-border" 
                      : "bg-brand-primary text-white"
                  )}>
                    {msg.role === 'assistant' ? (
                      <div className="space-y-2">
                        {msg.content.split('\n').map((line, idx) => {
                          const trimmedLine = line.trim();
                          if (!trimmedLine) return <br key={idx} />;
                          
                          if (trimmedLine.startsWith('### ')) {
                            return <h4 key={idx} className="font-bold text-sm mt-3 mb-1 text-brand-primary">{trimmedLine.replace('### ', '')}</h4>;
                          }
                          if (trimmedLine.startsWith('## ')) {
                            return <h3 key={idx} className="font-bold text-base mt-3 mb-2">{trimmedLine.replace('## ', '')}</h3>;
                          }
                          if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
                            return <strong key={idx}>{trimmedLine.slice(2, -2)}</strong>;
                          }
                          if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
                            return (
                              <div key={idx} className="flex gap-2 ml-2">
                                <span className="text-brand-primary shrink-0">•</span>
                                <span dangerouslySetInnerHTML={{ __html: formatText(trimmedLine.slice(2)) }} />
                              </div>
                            );
                          }
                          if (/^\d+\./.test(trimmedLine)) {
                            return (
                              <div key={idx} className="flex gap-2 ml-2">
                                <span className="text-brand-primary shrink-0 font-medium">{trimmedLine.match(/^\d+/)?.[0]}.</span>
                                <span dangerouslySetInnerHTML={{ __html: formatText(trimmedLine.replace(/^\d+\.\s*/, '')) }} />
                              </div>
                            );
                          }
                          if (trimmedLine.startsWith('---')) {
                            return <hr key={idx} className="my-2 border-brand-border" />;
                          }
                          if (trimmedLine.startsWith('> ')) {
                            return <blockquote key={idx} className="pl-3 border-l-2 border-brand-primary bg-brand-primary/5 py-1 px-2 rounded-r italic text-xs">{formatText(trimmedLine.slice(2))}</blockquote>;
                          }
                          
                          return <p key={idx} dangerouslySetInnerHTML={{ __html: formatText(trimmedLine) }} />;
                        })}
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          {isLoading && (
            <div className="flex gap-3 max-w-2xl mx-auto">
              <div className="w-8 h-8 rounded-lg bg-brand-dark text-white flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="p-3 rounded-xl bg-brand-light-gray/50 border border-brand-border flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-brand-gray rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-brand-gray rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-brand-gray rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white shrink-0">
          <div className="max-w-2xl mx-auto relative">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="输入你想查询的业务知识或话术..."
              className="input-minimal min-h-[60px] pr-28 resize-none"
            />
            <div className="absolute right-4 bottom-4 flex items-center gap-3">
              <button className="p-2 text-brand-gray hover:text-brand-dark transition-colors">
                <Paperclip size={20} strokeWidth={1.5} />
              </button>
              <button className="p-2 text-brand-gray hover:text-brand-dark transition-colors">
                <Mic size={20} strokeWidth={1.5} />
              </button>
              <button 
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="bg-brand-primary text-white p-2.5 rounded-xl disabled:opacity-50 transition-all hover:bg-brand-primary/90 shadow-sm"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
