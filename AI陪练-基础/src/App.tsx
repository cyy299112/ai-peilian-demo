import { useState, useMemo, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { TrainingEngine, TrainingEngineHandle } from './components/TrainingEngine';
import { Profile } from './components/Profile';
import { KnowledgeBase, KnowledgeItem } from './components/KnowledgeBase';
import { KnowledgeChat } from './components/KnowledgeChat';
import { HistoryDetail } from './components/HistoryDetail';
import { cn } from './lib/utils';
import {
  Banknote,
  CreditCard,
  MessageSquare,
  Shield,
  UserCheck,
  LifeBuoy,
  FileText,
  TrendingUp,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { scenarios, getScenarioById, ScenarioConfig } from './data/scenarios';

const getScenarioIcon = (title: string) => {
  if (title.includes('理财') || title.includes('资产')) return <TrendingUp className="text-blue-500" />;
  if (title.includes('信用卡') || title.includes('分期')) return <CreditCard className="text-purple-500" />;
  if (title.includes('投诉') || title.includes('客服')) return <MessageSquare className="text-orange-500" />;
  if (title.includes('贷款') || title.includes('开户')) return <Banknote className="text-green-500" />;
  if (title.includes('保险')) return <Shield className="text-red-500" />;
  if (title.includes('VIP') || title.includes('关系')) return <UserCheck className="text-indigo-500" />;
  if (title.includes('合规') || title.includes('反洗钱')) return <Zap className="text-yellow-600" />;
  return <FileText className="text-gray-500" />;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [isHistory, setIsHistory] = useState(false);
  const [historyTitle, setHistoryTitle] = useState('');
  const [isKnowledgeChatting, setIsKnowledgeChatting] = useState(false);
  const [knowledgeQuery, setKnowledgeQuery] = useState<string | undefined>(undefined);
  const [selectedKnowledgeItem, setSelectedKnowledgeItem] = useState<KnowledgeItem | undefined>(undefined);
  const [engineCategory, setEngineCategory] = useState('all');
  const [currentScenario, setCurrentScenario] = useState<ScenarioConfig | null>(null);
  const trainingEngineRef = useRef<TrainingEngineHandle>(null);

  const filteredScenarios = useMemo(() => {
    if (engineCategory === 'all') return scenarios;
    return scenarios.filter(s => s.category === engineCategory);
  }, [engineCategory]);

  const handleStartKnowledgeChat = (item?: KnowledgeItem) => {
    setSelectedKnowledgeItem(item);
    setKnowledgeQuery(item?.title);
    setIsKnowledgeChatting(true);
  };

  const handleSetActiveTab = (tab: string) => {
    setActiveTab(tab);
    setIsTraining(false);
    setIsHistory(false);
    setIsKnowledgeChatting(false);
  };

  const handleViewHistory = (title: string) => {
    setHistoryTitle(title);
    setIsHistory(true);
  };

  const handleStartTraining = (scenario: ScenarioConfig) => {
    setCurrentScenario(scenario);
    setIsTraining(true);
  };

  const handleStartNewTraining = (scenarioId?: string) => {
    if (scenarioId) {
      // 根据ID查找对应场景
      const scenario = scenarios.find(s => s.id === scenarioId);
      if (scenario) {
        setActiveTab('engine');
        setCurrentScenario(scenario);
        setIsTraining(true);
        setEngineCategory(scenario.category);
      }
    } else {
      // 默认使用第一个场景
      const firstScenario = scenarios[0];
      if (firstScenario) {
        setActiveTab('engine');
        setCurrentScenario(firstScenario);
        setIsTraining(true);
        setEngineCategory(firstScenario.category);
      }
    }
  };

  const handleBackFromTraining = () => {
    setIsTraining(false);
    setIsHistory(false);
    setCurrentScenario(null);
  };

  const getTopBarProps = () => {
    if (isTraining && currentScenario) {
      const currentStage = currentScenario.training.stages[0];
      return {
        showBack: true,
        onBack: handleBackFromTraining,
        title: `${currentScenario.title}实战`,
        subtitle: `阶段 1: ${currentStage.name}`,
        badge: (
          <div className="flex items-center gap-2 px-2 py-0.5 bg-green-50 text-green-600 rounded-full border border-green-100">
            <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[9px] font-bold uppercase tracking-wider">训练进行中</span>
          </div>
        ),
        actions: (
          <button
            onClick={() => trainingEngineRef.current?.completeTraining()}
            className="px-3 py-1.5 bg-green-500 text-white text-xs font-medium rounded-lg hover:bg-green-600 transition-all flex items-center gap-1.5"
          >
            <CheckCircle2 size={14} />
            完成训练
          </button>
        )
      };
    }
    if (isHistory) {
      return {
        showBack: true,
        onBack: handleBackFromTraining,
        title: `${historyTitle} - 对话记录`,
        subtitle: '查看历史训练详情'
      };
    }
    if (isKnowledgeChatting) {
      return {
        showBack: true,
        onBack: () => setIsKnowledgeChatting(false),
        title: selectedKnowledgeItem?.title || 'AI陪练知识助手',
        subtitle: selectedKnowledgeItem ? `${selectedKnowledgeItem.type} · ${selectedKnowledgeItem.count} 份文档` : '智能银行业务知识库'
      };
    }
    const tabLabels: Record<string, string> = {
      dashboard: '工作台',
      engine: '陪练场景',
      knowledge: '知识库',
      profile: '个人中心',
    };
    return {
      title: tabLabels[activeTab] || 'AI陪练'
    };
  };

  const renderContent = () => {
    if (isTraining && currentScenario) {
      return <TrainingEngine ref={trainingEngineRef} scenario={currentScenario} onBack={handleBackFromTraining} />;
    }

    if (isHistory) {
      // 历史记录页面，展示对话记录和培训报告
      // 模拟历史数据
      const mockMessages = [
        { role: 'assistant' as const, content: '您好，我是您的专属理财顾问。看到您最近在关注理财产品，想和您分享一些适合您需求的方案。', feedback: '开场白专业，建立了良好的第一印象' },
        { role: 'user' as const, content: '你好，我想了解一下你们银行的理财产品。', feedback: '' },
        { role: 'assistant' as const, content: '当然可以！根据您的风险承受能力，我为您推荐我们最新推出的稳健型理财产品。', feedback: '主动了解客户需求，推荐合适的产品' },
        { role: 'user' as const, content: '这个收益怎么样？风险大吗？', feedback: '' },
        { role: 'assistant' as const, content: '这款产品预期年化收益4.5%，风险等级R2，属于稳健型。主要投资于国债和优质企业债，历史业绩稳定。', feedback: '清晰说明收益和风险，提供具体数据' },
        { role: 'user' as const, content: '听起来不错，那我需要准备什么材料？', feedback: '' },
        { role: 'assistant' as const, content: '办理很简单，只需要身份证和银行卡，大概10分钟就能完成。您看明天上午方便来网点吗？', feedback: '推进成交，提出具体时间建议' },
      ];
      
      const mockReportData = {
        overallScore: 88,
        dimensionScores: [
          { name: '专业度', score: 92, weight: 25 },
          { name: '沟通力', score: 85, weight: 25 },
          { name: '同理心', score: 88, weight: 20 },
          { name: '逻辑性', score: 90, weight: 20 },
          { name: '应变力', score: 82, weight: 10 },
        ],
        strengths: [
          '开场白专业，建立了良好的第一印象',
          '能够清晰说明产品收益和风险',
          '主动推进成交，提出具体时间建议',
          '对客户问题回应及时，态度友好'
        ],
        weaknesses: [
          '在客户需求挖掘方面可以更深入',
          '对于客户担忧的回应可以更具体',
          '产品介绍时可以更多结合客户实际情况'
        ],
        suggestions: [
          '建议在开场时多了解客户的具体理财目标和资金情况',
          '可以准备更多客户案例，增强说服力',
          '针对客户的风险担忧，可以提供历史业绩数据',
          '建议练习更多异议处理话术',
          '可以尝试使用SPIN销售法深入了解客户需求'
        ],
        completedStages: ['破冰', '需求挖掘', '产品介绍', '成交推进'],
        totalStages: 4,
        conversationCount: 7
      };
      
      return (
        <HistoryDetail
          title={historyTitle}
          date="2024-03-20 14:30"
          duration="15分钟"
          messages={mockMessages}
          reportData={mockReportData}
          onBack={handleBackFromTraining}
        />
      );
    }

    if (isKnowledgeChatting) {
      return <KnowledgeChat onBack={() => setIsKnowledgeChatting(false)} initialQuery={knowledgeQuery} knowledgeItem={selectedKnowledgeItem} />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard 
          onStartTraining={() => {
            setCurrentScenario(scenarios[0]);
            setIsTraining(true);
          }}
          onStartKnowledgeChat={handleStartKnowledgeChat}
        />;
      case 'knowledge':
        return <KnowledgeBase onStartChat={handleStartKnowledgeChat} />;
      case 'profile':
        return <Profile onViewHistory={handleViewHistory} />;
      case 'engine':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-brand-dark">陪练场景</h2>
                <p className="text-brand-gray mt-2">选择适合您的训练场景，提升专业能力</p>
              </div>
              <div className="flex p-1 rounded-xl border border-brand-border">
                {[
                  { id: 'all', label: '全部' },
                  { id: 'finance', label: '理财' },
                  { id: 'card', label: '信用卡' },
                  { id: 'service', label: '客服' },
                  { id: 'insurance', label: '保险' },
                  { id: 'compliance', label: '合规' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setEngineCategory(cat.id)}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                      engineCategory === cat.id 
                        ? "bg-white text-brand-primary shadow-sm" 
                        : "text-brand-gray hover:text-brand-dark bg-transparent"
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
              {filteredScenarios.map((scenario, i) => (
                <div key={scenario.id} className="bg-white rounded-2xl p-6 group cursor-pointer hover:shadow-brand-soft transition-all flex flex-col h-full border border-transparent hover:border-brand-primary/20">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-brand-light-gray/30 rounded-xl border border-brand-border flex items-center justify-center transition-colors group-hover:bg-brand-primary/10">
                      {getScenarioIcon(scenario.title)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-1 bg-brand-light-gray rounded text-brand-gray">
                        {scenario.type}
                      </span>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <span className="text-xs">⭐</span>
                        <span className="text-[10px] font-bold">{scenario.rating}</span>
                      </div>
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-brand-dark mb-2 transition-colors group-hover:text-brand-primary">
                    {scenario.title}
                  </h3>
                  <p className="text-[13px] text-brand-gray leading-relaxed mb-4 flex-1">
                    {scenario.desc}
                  </p>
                  
                  {/* 训练目标标签 */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {scenario.tags.slice(0, 3).map((tag, idx) => (
                      <span key={idx} className="text-[9px] px-2 py-1 bg-brand-light-gray/50 rounded text-brand-gray">
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-brand-border">
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider shrink-0",
                        scenario.level === '初级' ? 'bg-green-50 text-green-600' :
                        scenario.level === '中级' ? 'bg-yellow-50 text-yellow-600' :
                        scenario.level === '高级' ? 'bg-red-50 text-red-600' :
                        'bg-purple-50 text-purple-600'
                      )}>
                        {scenario.level}
                      </span>
                      <span className="text-[9px] text-brand-gray">
                        ⏱️ {scenario.duration}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleStartTraining(scenario)}
                      className="text-sm font-medium text-brand-gray group-hover:bg-brand-primary group-hover:text-white px-4 py-2 rounded-xl flex items-center gap-1 transition-all"
                    >
                      进入实战
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-brand-gray">
            <p className="text-lg font-medium">该模块正在开发中...</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC] relative">
      {/* Diffused Gradient Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-brand-primary/5 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] -left-[5%] w-[30%] h-[30%] bg-purple-500/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-[10%] right-[20%] w-[25%] h-[25%] bg-blue-500/5 rounded-full blur-[80px]" />
      </div>

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleSetActiveTab} 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed}
        onStartTraining={handleStartNewTraining}
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <TopBar {...getTopBarProps()} />
        <main className={cn(
          "flex-1",
          (isTraining || isHistory || isKnowledgeChatting) ? "p-0 overflow-hidden bg-white" : "p-8 lg:p-12 overflow-y-auto"
        )}>
          <div className={cn(
            "mx-auto h-full",
            (isTraining || isHistory || isKnowledgeChatting) ? "max-w-none bg-white" : "max-w-7xl"
          )}>
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
