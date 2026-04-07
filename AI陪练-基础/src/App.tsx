import { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { TrainingEngine } from './components/TrainingEngine';
import { Profile } from './components/Profile';
import { KnowledgeBase, KnowledgeItem } from './components/KnowledgeBase';
import { KnowledgeChat } from './components/KnowledgeChat';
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
  Zap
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

  const handleStartNewTraining = () => {
    const firstScenario = scenarios[0];
    if (firstScenario) {
      setActiveTab('engine');
      setCurrentScenario(firstScenario);
      setIsTraining(true);
      setEngineCategory(firstScenario.category);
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
      return <TrainingEngine scenario={currentScenario} onBack={handleBackFromTraining} />;
    }

    if (isHistory) {
      // 历史记录页面，使用默认场景或第一个场景
      const defaultScenario = scenarios[0];
      return <TrainingEngine scenario={defaultScenario} onBack={handleBackFromTraining} />;
    }

    if (isKnowledgeChatting) {
      return <KnowledgeChat onBack={() => setIsKnowledgeChatting(false)} initialQuery={knowledgeQuery} knowledgeItem={selectedKnowledgeItem} />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onStartTraining={() => {
          // 默认选择第一个场景
          setCurrentScenario(scenarios[0]);
          setIsTraining(true);
        }} />;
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
              <div className="flex bg-brand-light-gray p-1 rounded-xl border border-brand-border">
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
                        : "text-brand-gray hover:text-brand-dark"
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
