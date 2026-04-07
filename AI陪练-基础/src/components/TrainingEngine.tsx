import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Send, 
  Paperclip, 
  Mic, 
  Brain, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ArrowLeft,
  Info,
  Lightbulb,
  Target as TargetIcon,
  MessageSquare,
  History,
  Sparkles,
  User,
  TrendingUp,
  Shield,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ai, SYSTEM_PROMPT, isMockMode } from '@/lib/gemini';
import { callQwenAPI, isQwenMockMode } from '@/lib/qwen';
import type { ScenarioConfig } from '@/data/scenarios';
import ReactMarkdown from 'react-markdown';

// 智能模拟回复生成器 - 根据场景和对话上下文生成真实回复
const generateSmartMockResponse = (
  scenario: ScenarioConfig,
  userMessage: string,
  messageCount: number,
  currentStage: any
): { content: string; feedback: string } => {
  const customer = scenario.training.customerProfile;
  const stageName = currentStage?.name || '开场';
  
  // 根据场景类型和客户画像生成回复
  const responses: Record<string, string[]> = {
    '银行理财产品销售': [
      '您说得有道理，我确实对股市有些担心。那您说的这个稳健型理财，收益率大概有多少呢？',
      '4.5%的收益听起来不错，比存款高多了。那这个产品有期限吗？我随时能取出来吗？',
      '我明白了。那我现在需要做什么手续呢？需要准备什么材料？',
      '好的，那我考虑一下。您能给我一些资料让我回去看看吗？',
      '这个风险真的不大吗？我可不想再亏钱了。',
    ],
    '客服投诉处理': [
      '你们银行太不负责任了！我根本没授权这笔扣款，你们这是盗窃！我要投诉到银保监会！',
      '我已经打过三次电话了，每次都说在处理，结果到现在还没解决！你们到底行不行？',
      '好吧，我就再信你们一次。如果3天内没到账，我一定投诉到底！',
      '你们这种服务态度，我以后再也不敢用你们银行的卡了！',
      '我要你们赔偿我的精神损失！这段时间我因为这个事情睡不着觉！',
    ],
    '保险产品咨询': [
      '我听说保险理赔很难，很多都不赔，是真的吗？',
      '那如果我现在买了，过两年想换更好的产品可以吗？',
      '好的，我觉得这个方案挺适合我的。那我需要提供什么材料呢？',
      '这个保费能不能再便宜点？我觉得有点贵。',
      '你们公司靠谱吗？会不会过几年就倒闭了？',
    ],
    '信用卡推销': [
      '我不需要信用卡，我用借记卡挺好的。',
      '年费多少？我可不想被坑。',
      '听起来还不错，那怎么申请呢？',
      '我信用记录不太好，能申请下来吗？',
      '这个卡有什么优惠活动吗？比如吃饭打折什么的。',
    ],
    '贷款业务咨询': [
      '月供9800元，那我们每个月还能剩多少钱生活？会不会压力太大了？',
      '等额本金和等额本息差别大吗？哪种更划算？',
      '好的，我们决定贷款了。需要准备什么材料？多久能批下来？',
      '利率还能再低点吗？我看其他银行有更优惠的。',
      '如果提前还款有违约金吗？',
    ],
    'VIP客户服务': [
      '我最近听说很多理财产品都暴雷了，你们的产品安全吗？',
      '你们和XX银行比有什么优势？我为什么要把资产放在你们这里？',
      '听起来不错，那就按你说的方案调整吧。我需要签什么文件？',
      '你们能帮我避税吗？我每年交的税太多了。',
      '我想把一部分资产转移到海外，你们能帮忙吗？',
    ],
  };
  
  // 根据用户输入的关键词生成更相关的回复
  const userLower = userMessage.toLowerCase();
  let content = '';
  let feedback = '';
  
  // 分析用户输入，给出相应回复
  if (userLower.includes('你好') || userLower.includes('您好') || userLower.includes('开场')) {
    content = `您好，我是${customer.name}。${customer.personality}，今天想了解一下你们的产品。`;
    feedback = '开场不错，建立了初步联系。建议接下来了解客户具体需求。';
  } else if (userLower.includes('收益') || userLower.includes('利率') || userLower.includes('多少钱')) {
    content = '这个收益率具体是多少？我比较关心实际能拿到多少收益。';
    feedback = '客户关心收益是正常的。建议清晰说明收益计算方式，不要过度承诺。';
  } else if (userLower.includes('风险') || userLower.includes('安全') || userLower.includes('保本')) {
    content = '我最担心的就是风险问题，之前在股市亏了不少钱。';
    feedback = '客户有风险顾虑。建议详细说明风险控制措施，提供历史业绩数据。';
  } else if (userLower.includes('材料') || userLower.includes('手续') || userLower.includes('办理')) {
    content = '办理这个需要准备什么材料？复杂吗？大概要多久？';
    feedback = '客户已经进入成交阶段！建议清晰列出材料清单，说明办理流程。';
  } else if (userLower.includes('考虑一下') || userLower.includes('想想') || userLower.includes('再')) {
    content = '我需要回去和家人商量一下，这个不是小数目。';
    feedback = '客户需要时间考虑。建议留下联系方式，约定跟进时间。';
  } else {
    // 使用预设回复
    const scenarioResponses = responses[scenario.title] || responses['银行理财产品销售'];
    const index = Math.min(messageCount, scenarioResponses.length - 1);
    content = scenarioResponses[index] || '好的，我明白了。您继续说。';
    feedback = '回复比较自然。建议根据客户反馈调整话术，推进对话。';
  }
  
  return { content, feedback };
};

// 获取首选模型
const getPreferredModel = (): 'gemini' | 'qwen' | 'mock' => {
  const preferred = import.meta.env.VITE_PREFERRED_MODEL;
  if (preferred === 'qwen' && !isQwenMockMode) {
    return 'qwen';
  }
  if (preferred === 'gemini' && !isMockMode) {
    return 'gemini';
  }
  // 自动选择可用的模型
  if (!isQwenMockMode) return 'qwen';
  if (!isMockMode) return 'gemini';
  return 'mock';
};

// 生成动态推荐回复
const generateDynamicRecommendations = async (
  scenario: ScenarioConfig,
  currentStage: any,
  conversationHistory: Message[],
  aiInstance: any
): Promise<string[]> => {
  const model = getPreferredModel();
  
  if (model === 'mock') {
    return getDefaultRecommendations(scenario, currentStage);
  }

  try {
    const historyText = conversationHistory
      .map(m => `${m.role === 'user' ? '用户' : 'AI教练'}: ${m.content}`)
      .join('\n');

    const prompt = `当前训练场景：${scenario.title}
客户姓名：${scenario.training.customerProfile.name}
客户年龄：${scenario.training.customerProfile.age}
客户职业：${scenario.training.customerProfile.occupation}
客户性格：${scenario.training.customerProfile.personality}
客户痛点：${scenario.training.customerProfile.painPoints.join('、')}
客户目标：${scenario.training.customerProfile.goals.join('、')}
当前训练阶段：${currentStage.name}
阶段目标：${currentStage.description}
阶段成功标准：${currentStage.successCriteria}

对话历史：
${historyText}

请根据以上信息，生成3-5个适合当前场景和阶段的推荐回复话术。这些回复应该：
1. 符合客户画像和性格特点
2. 能够推进当前阶段的训练目标
3. 包含专业的销售/服务话术技巧
4. 实际解决客户痛点，实现客户目标

请以JSON数组格式返回，每个元素是一句完整的回复话术（50-80字），只返回数组，不要包含其他内容。`;

    let text = '';
    
    if (model === 'gemini' && aiInstance) {
      const result = await aiInstance.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });
      text = result.text?.trim() || '';
    } else if (model === 'qwen') {
      text = await callQwenAPI(prompt, 'qwen-turbo');
    }

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    
    if (jsonMatch) {
      try {
        const recommendations = JSON.parse(jsonMatch[0]);
        if (Array.isArray(recommendations) && recommendations.length > 0) {
          return recommendations.slice(0, 5);
        }
      } catch (e) {
        const lines = text.split('\n').filter(line => line.trim() && !line.startsWith('```'));
        return lines.slice(0, 5).map(line => line.replace(/^\d+[.、:：]\s*/, '').trim());
      }
    }
    
    return getDefaultRecommendations(scenario, currentStage);
  } catch (error) {
    console.error('生成推荐回复失败:', error);
    return getDefaultRecommendations(scenario, currentStage);
  }
};

// 获取默认推荐回复（基于场景阶段）
const getDefaultRecommendations = (scenario: ScenarioConfig, currentStage: any): string[] => {
  const stageRecommendations: Record<string, string[]> = {
    '破冰': [
      '您好，我注意到您最近在关注理财产品。我是您的专属理财顾问，想和您分享一些适合您需求的方案。',
      '看到您对我们的服务感兴趣，我很乐意为您提供专业的理财建议。',
      '您好，请问有什么我可以帮您咨询的吗？'
    ],
    '开场破冰': [
      '您好，我是XX银行的专属客服。看到您经常使用我们的服务，今天特意为您介绍一些专属权益。',
      '您好，感谢您接听电话。我发现您是我们银行的优质客户，有些特别优惠想推荐给您。'
    ],
    '情绪安抚': [
      '我非常理解您现在的心情。换作是我遇到这种情况也会很着急。请放心，这个问题我一定帮您解决。',
      '请您先消消气，我这就为您核实情况，一定给您一个满意的答复。'
    ],
    '需求挖掘': [
      '您方便告诉我，您目前对理财有哪些具体的需求和期望吗？',
      '除了刚才提到的，您还有其他方面的考虑吗？',
      '请问您这笔资金预计会使用多长时间呢？'
    ],
    '需求了解': [
      '您想为孩子规划保险，非常有责任感。请问您对保障期限和预算有什么想法吗？',
      '为宝宝购买保险是很明智的决定。请问您希望重点保障哪些方面？'
    ],
    '需求分析': [
      '请问宝宝目前的身体状况如何？有没有住过院或者体检异常的情况？',
      '您家庭目前的年收入大概是多少？这样我可以帮您规划一个合理的保费预算。'
    ],
    '产品介绍': [
      '根据您的情况，我为您推荐这款产品，它的优势在于...',
      '这款产品最大的特点是...，非常适合您目前的需求。',
      '让我为您详细介绍一下这款产品的保障范围和亮点。'
    ],
    '价值传递': [
      '这款产品不仅收益稳定，而且风险控制做得非常好。',
      '与市场上同类产品相比，我们的优势在于...',
      '您选择的这款产品，过去五年的业绩表现都非常稳健。'
    ],
    '权益介绍': [
      '这张卡片有多重权益，包括机场贵宾厅、高额意外险、购物返现等。',
      '使用我们的信用卡，每月消费返现比例很高，而且积分可以兑换多种礼品。'
    ],
    '政策说明': [
      '关于您关心的问题，我来为您详细说明一下相关政策和规定。',
      '这是目前最新的政策，让我帮您分析一下对您的影响。'
    ],
    '方案提供': [
      '针对您的问题，我为您准备了几个解决方案，请您看一下...',
      '根据您的情况，我建议您可以考虑这个方案...'
    ],
    '方案推荐': [
      '综合考虑您的需求和预算，我为您推荐这个方案组合。',
      '根据您刚才提到的，我设计了一个专门的方案，您可以参考一下。'
    ],
    '方案呈现': [
      '刘总，根据您目前的资产配置情况，我为您准备了详细的调整方案。',
      '这是我专门为您定制的财富管理方案，请允许我为您详细讲解。'
    ],
    '方案对比': [
      '我们来对比一下两种方案的区别：等额本息每月固定还款，等额本金前期还款多但总利息少。',
      '两种方案各有优势，让我用具体数字为您分析一下。'
    ],
    '压力评估': [
      '根据您的家庭收入情况，月供占比在安全范围内。即使有突发情况，我们也有应对方案。',
      '您放心，我们有多种还款方式可以选择，可以根据您的情况灵活调整。'
    ],
    '疑虑消除': [
      '您可以放心，我们公司的理赔成功率超过98%，只要材料齐全，理赔很快的。',
      '关于理赔流程，我可以给您看一些真实的理赔案例，实际情况比您想象的要简单。'
    ],
    '信任建立': [
      '请您放心，我们银行有多重风险控制体系，所有产品都经过严格审核。',
      '我理解您的顾虑，让我为您详细介绍产品的底层资产和风控措施。'
    ],
    '价值展示': [
      '我们银行的优势在于专业的团队、专属的产品线和全方位的服务。',
      '作为私人银行客户，您享有我们最顶级的服务资源和专属权益。'
    ],
    '成交推进': [
      '您看您什么时候方便，我们可以帮您办理相关手续。',
      '如果您觉得满意的话，我现在就可以为您预约办理时间。'
    ],
    '促成申请': [
      '好的，申请流程很简单，只需几分钟就可以完成。我现在帮您操作。',
      '您准备好了吗？我来指导您完成申请，整个过程非常便捷。'
    ],
    '申请协助': [
      '好的，请您准备好身份证和银行卡，我为您详细列出需要准备的材料清单。',
      '别担心，我会全程协助您准备材料，确保申请顺利通过。'
    ],
    '投保协助': [
      '投保需要如实填写健康告知，这是保护您的权益。让我帮您逐项确认。',
      '材料准备好了吗？接下来我指导您完成投保流程。'
    ],
    '执行落地': [
      '好的，我现在就为您准备相关文件。请问您下周三下午方便来网点吗？',
      '方案确定后，我会安排专属客户经理协助您完成所有手续。'
    ],
    '执行确认': [
      '好的，文件我已经准备好了。请您确认一下方案细节，我们就可以开始执行了。',
      '方案确认无误后，我会第一时间为您安排执行。'
    ]
  };

  const stageName = currentStage?.name || '';
  return stageRecommendations[stageName] || [
    '请问您还有什么其他问题需要了解的吗？',
    '根据您的情况，我建议...',
    '让我为您详细解答这个问题。'
  ];
};

// 雷达图组件
interface RadarChartProps {
  dimensions: { name: string; weight: number }[];
}

const RadarChart: React.FC<RadarChartProps> = ({ dimensions }) => {
  const size = 140;
  const center = size / 2;
  const radius = 50;
  const angleStep = (2 * Math.PI) / dimensions.length;
  
  // 使用 useMemo 稳定分数，避免每次渲染都重新生成
  const scores = React.useMemo(() => {
    return dimensions.map(() => Math.round(50 + Math.random() * 40));
  }, [dimensions.length]);
  
  // 计算多边形顶点
  const points = dimensions.map((_, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const score = scores[i] / 100;
    const x = center + radius * score * Math.cos(angle);
    const y = center + radius * score * Math.sin(angle);
    return `${x},${y}`;
  }).join(' ');
  
  // 计算标签位置
  const labels = dimensions.map((dim, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const x = center + (radius + 15) * Math.cos(angle);
    const y = center + (radius + 15) * Math.sin(angle);
    return { x, y, name: dim.name.substring(0, 2) };
  });
  
  return (
    <svg width={size} height={size} className="overflow-visible">
      {/* 背景网格 */}
      {[0.2, 0.4, 0.6, 0.8, 1].map((scale, i) => (
        <polygon
          key={i}
          points={dimensions.map((_, j) => {
            const angle = j * angleStep - Math.PI / 2;
            const x = center + radius * scale * Math.cos(angle);
            const y = center + radius * scale * Math.sin(angle);
            return `${x},${y}`;
          }).join(' ')}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="0.5"
        />
      ))}
      
      {/* 轴线 */}
      {dimensions.map((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const x = center + radius * Math.cos(angle);
        const y = center + radius * Math.sin(angle);
        return (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={x}
            y2={y}
            stroke="#e5e7eb"
            strokeWidth="0.5"
          />
        );
      })}
      
      {/* 数据区域 */}
      <polygon
        points={points}
        fill="rgba(99, 102, 241, 0.2)"
        stroke="#6366f1"
        strokeWidth="1.5"
      />
      
      {/* 数据点 */}
      {dimensions.map((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const score = scores[i] / 100;
        const x = center + radius * score * Math.cos(angle);
        const y = center + radius * score * Math.sin(angle);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="3"
            fill="#6366f1"
          />
        );
      })}
      
      {/* 标签 */}
      {labels.map((label, i) => (
        <text
          key={i}
          x={label.x}
          y={label.y}
          textAnchor="middle"
          dominantBaseline="middle"
          className="text-[8px] fill-gray-500"
        >
          {label.name}
        </text>
      ))}
    </svg>
  );
};

interface Message {
  role: 'user' | 'assistant';
  content: string;
  feedback?: string;
}

interface TrainingEngineProps {
  scenario: ScenarioConfig;
  onBack: () => void;
}

export const TrainingEngine: React.FC<TrainingEngineProps> = ({ scenario, onBack }) => {
  const { training } = scenario;
  
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: training.openingMessage }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStage, setCurrentStage] = useState(0);
  const [recommendedAnswers, setRecommendedAnswers] = useState<string[]>([]);
  const [isGeneratingRecommendations, setIsGeneratingRecommendations] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // 用于存储稳定的能力评分分数
  const [abilityScores, setAbilityScores] = useState<number[]>([]);
  const [smallScores, setSmallScores] = useState<number[]>([]);
  
  // 初始化分数
  useEffect(() => {
    if (abilityScores.length === 0) {
      setAbilityScores(training.abilityDimensions.map((_, index) => 
        Math.max(40, Math.min(90, 50 + index * 10 + Math.random() * 20))
      ));
    }
    if (smallScores.length === 0) {
      setSmallScores(training.abilityDimensions.slice(0, 4).map(() => 
        Math.round(60 + Math.random() * 30)
      ));
    }
  }, [training.abilityDimensions.length]);

  // 获取当前阶段
  const getCurrentStage = useCallback(() => {
    if (currentStage < training.stages.length) {
      return training.stages[currentStage];
    }
    return training.stages[training.stages.length - 1];
  }, [currentStage, training.stages]);

  // 动态生成推荐回复
  const updateRecommendations = useCallback(async () => {
    if (isGeneratingRecommendations) return;
    
    setIsGeneratingRecommendations(true);
    try {
      const stage = getCurrentStage();
      const recommendations = await generateDynamicRecommendations(
        scenario,
        stage,
        messages,
        ai
      );
      setRecommendedAnswers(recommendations);
    } catch (error) {
      console.error('更新推荐回复失败:', error);
      // 使用默认推荐
      const stage = getCurrentStage();
      setRecommendedAnswers(getDefaultRecommendations(scenario, stage));
    } finally {
      setIsGeneratingRecommendations(false);
    }
  }, [scenario, messages, getCurrentStage, isGeneratingRecommendations]);

  // 当阶段变化或对话更新时，重新生成推荐回复
  useEffect(() => {
    updateRecommendations();
  }, [currentStage, messages.length, updateRecommendations]);

  // 使用场景配置的能力维度计算综合得分
  const calculateOverallScore = () => {
    // 模拟计算，实际应根据对话质量评估
    return Math.min(60 + messages.length * 5, 95);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 根据对话进度更新阶段
  useEffect(() => {
    const stageIndex = Math.min(Math.floor(messages.length / 2), training.stages.length - 1);
    setCurrentStage(stageIndex);
  }, [messages.length, training.stages.length]);

  const handleSend = async (text?: string) => {
    const messageToSend = text || input;
    if (!messageToSend.trim() || isLoading) return;

    const userMessage = messageToSend;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const model = getPreferredModel();
      
      // 模拟模式：使用智能模拟回复生成器
      if (model === 'mock') {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const messageCount = Math.floor(messages.length / 2);
        const smartResponse = generateSmartMockResponse(scenario, userMessage, messageCount, getCurrentStage());
        
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: smartResponse.content,
          feedback: smartResponse.feedback
        }]);
      } else {
        // AI模式：使用更详细的系统提示词增强
        const currentStageInfo = getCurrentStage();
        const customerProfile = training.customerProfile;
        
        const enhancedPrompt = `你现在是一个专业的AI陪练系统，负责模拟真实的客户对话并提供专业的销售/客服培训。

## 训练场景信息
场景名称：${scenario.title}
场景描述：${scenario.desc}
场景背景：${training.scenarioBackground}

## 客户画像
姓名：${customerProfile.name}
年龄：${customerProfile.age}
职业：${customerProfile.occupation}
性格特点：${customerProfile.personality}
痛点：${customerProfile.painPoints.join('、')}
目标：${customerProfile.goals.join('、')}

## 当前训练阶段
阶段名称：${currentStageInfo.name}
阶段描述：${currentStageInfo.description}
阶段成功标准：${currentStageInfo.successCriteria}

## 训练目标
${training.objectives.map((obj, idx) => `${idx + 1}. ${obj}`).join('\n')}

## 对话历史
${messages.map((m, idx) => {
  if (m.role === 'assistant' && idx === 0) {
    return `【系统提示】${m.content}`;
  }
  return `${m.role === 'user' ? '【用户（学员）】' : `【${customerProfile.name}】`}: ${m.content}`;
}).join('\n')}

## 用户最新输入
${userMessage}

## 你的任务
1. 首先，完全以"${customerProfile.name}"的身份回复用户，要符合其性格特点、职业和当前情绪状态
2. 回复要自然流畅，紧扣对话上下文，不要偏离当前训练阶段
3. 如果用户表达清晰，就正常回应；如果用户表达有问题，就表现出困惑或质疑
4. 回复后，用 [FEEDBACK] 开头给出对用户表现的专业反馈建议，包括：
   - 做得好的地方
   - 需要改进的地方
   - 具体的话术建议
   - 如何更好地推进当前阶段

请确保你的回复完全符合客户身份，不要暴露你是AI。回复长度控制在30-80字之间。`;
        
        let responseText = '';
        
        if (model === 'gemini' && ai) {
          const result = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: enhancedPrompt,
          });
          responseText = result.text || '';
        } else if (model === 'qwen') {
          responseText = await callQwenAPI(enhancedPrompt, 'qwen-turbo');
        }

        const [content, feedbackPart] = responseText.split('[FEEDBACK]');
        
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: content.trim(),
          feedback: feedbackPart?.trim()
        }]);
      }
    } catch (error) {
      console.error('对话处理错误:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      
      // API 调用失败时，自动使用智能模拟模式
      console.log('API 调用失败，自动切换到智能模拟模式');
      const messageCount = Math.floor(messages.length / 2);
      const smartResponse = generateSmartMockResponse(scenario, userMessage, messageCount, getCurrentStage());
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: smartResponse.content,
        feedback: `${smartResponse.feedback}\n\n【提示】AI 服务暂时不可用，已自动切换为模拟模式。`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 渲染能力评分维度
  const renderAbilityDimensions = () => {
    return training.abilityDimensions.map((dim, index) => {
      // 使用稳定的分数
      const score = abilityScores[index] || Math.max(40, Math.min(90, 50 + index * 10 + Math.random() * 20));
      const isStrong = score >= 75;
      const isWeak = score < 60;
      
      return (
        <div key={dim.name} className="ability-item">
          <div className={`ability-icon ${isWeak ? 'weak' : isStrong ? 'strong' : 'medium'}`}>
            {index === 0 ? <MessageSquare size={18} /> : 
             index === 1 ? <TargetIcon size={18} /> : 
             index === 2 ? <Sparkles size={18} /> : 
             index === 3 ? <Shield size={18} /> : 
             index === 4 ? <CheckCircle2 size={18} /> : 
             <Zap size={18} />}
          </div>
          <div className="ability-info">
            <div className="ability-name">{dim.name}</div>
            <div className="ability-bar">
              <div 
                className={`ability-fill ${isWeak ? 'weak' : isStrong ? 'strong' : 'medium'}`} 
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
          <div className="ability-score">{Math.round(score)}</div>
        </div>
      );
    });
  };

  return (
    <div className="flex h-full animate-in fade-in duration-500 overflow-hidden">
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-8 space-y-8 bg-brand-light-gray/10"
          >
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-brand-border">
                    {msg.role === 'user' ? (
                      <img 
                        src="https://picsum.photos/seed/user123/100/100" 
                        alt="avatar" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <img 
                        src={training.customerProfile.avatar}
                        alt="customer" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                  <div className={`max-w-[80%] space-y-2`}>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-brand-primary text-white rounded-tr-none' 
                        : 'bg-white text-brand-dark border border-brand-border rounded-tl-none'
                    }`}>
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    {msg.feedback && (
                      <div className="bg-brand-primary/[0.02] border border-brand-primary/10 p-4 rounded-xl space-y-2 mt-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-brand-primary">
                            <div className="w-5 h-5 bg-brand-primary/10 rounded-md flex items-center justify-center">
                              <Brain size={12} />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest">AI 专家实战建议</span>
                          </div>
                          <div className="flex gap-1">
                            <div className="w-1 h-1 bg-brand-primary/30 rounded-full" />
                            <div className="w-1 h-1 bg-brand-primary/30 rounded-full" />
                            <div className="w-1 h-1 bg-brand-primary/30 rounded-full" />
                          </div>
                        </div>
                        <p className="text-[12px] text-brand-gray leading-relaxed font-medium">
                          {msg.feedback}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-brand-border p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-brand-gray" />
                  <span className="text-xs text-brand-gray">{training.customerProfile.name} 正在输入...</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 bg-white shrink-0">
            <div className="max-w-3xl mx-auto">
              {/* Recommended Answers Chips */}
              <div className="mb-6">
                <div className="w-full flex items-center gap-2 mb-3">
                  <Sparkles size={14} className="text-brand-primary" />
                  <span className="text-[10px] font-bold text-brand-gray uppercase tracking-widest">推荐回复</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {recommendedAnswers.slice(0, 10).map((answer, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(answer)}
                      className="px-3 py-2 bg-brand-light-gray/50 hover:bg-brand-primary/10 hover:text-brand-primary border border-brand-border/50 rounded-xl text-xs font-medium transition-all text-brand-dark flex items-center gap-2 group text-left"
                      title={answer}
                    >
                      <MessageSquare size={12} className="text-brand-gray group-hover:text-brand-primary transition-colors shrink-0" />
                      <span className="truncate">{answer.length > 20 ? answer.substring(0, 20) + '...' : answer}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <textarea 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={`回复 ${training.customerProfile.name}...`}
                  className="input-minimal min-h-[80px] pr-24 resize-none"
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
                    disabled={!input.trim() || isLoading}
                    className="bg-brand-primary text-white p-2.5 rounded-xl disabled:opacity-50 transition-all hover:bg-brand-primary/90 shadow-sm"
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Rich Right Sidebar - 去掉白色背景 */}
        <aside className="w-80 flex flex-col gap-5 overflow-y-auto p-6 border-l border-brand-border/50 bg-gray-50/30">
          {/* Scenario Info - 无背景卡片 */}
          <div className="p-5">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-brand-border/50">
              <Info size={14} className="text-brand-primary" />
              <h3 className="text-xs font-medium text-brand-gray uppercase tracking-wider">场景背景</h3>
            </div>
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-brand-border shrink-0">
                <img 
                  src={training.customerProfile.avatar}
                  alt="customer" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="text-sm font-medium text-brand-dark">{training.customerProfile.name}</p>
                <p className="text-[11px] text-brand-gray">{training.customerProfile.occupation} · {training.customerProfile.age}</p>
              </div>
            </div>
            <div className="space-y-2 text-[11px] text-brand-gray leading-relaxed">
              <p><span className="text-brand-dark">客户画像：</span>{training.customerProfile.personality}</p>
              <p><span className="text-brand-dark">核心目标：</span>{training.customerProfile.goals.join('、')}</p>
            </div>
          </div>

          {/* 训练阶段与进度 - 简约样式 */}
          <div className="p-5">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-brand-border/50">
              <div className="flex items-center gap-2">
                <TrendingUp size={14} className="text-brand-primary" />
                <h3 className="text-xs font-medium text-brand-gray uppercase tracking-wider">训练阶段</h3>
              </div>
              <span className="text-[10px] text-brand-primary font-medium">{currentStage + 1}/{training.stages.length}</span>
            </div>
            
            {/* 当前阶段 */}
            <div className="mb-4 p-3 bg-brand-primary/5 rounded-lg border border-brand-primary/10">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse"></div>
                <span className="text-xs font-medium text-brand-primary">{getCurrentStage().name}</span>
              </div>
              <p className="text-[11px] text-brand-gray leading-relaxed">{getCurrentStage().description}</p>
            </div>
            
            {/* 阶段进度 */}
            <div className="space-y-1.5">
              {training.stages.map((stage, idx) => (
                <div 
                  key={idx} 
                  className={`flex items-center gap-2 py-1.5 px-2 rounded-md transition-all ${
                    idx === currentStage ? 'bg-brand-primary/10' : 
                    idx < currentStage ? 'opacity-60' : 'opacity-40'
                  }`}
                >
                  <span className={`text-[10px] w-4 ${
                    idx < currentStage ? 'text-green-500' :
                    idx === currentStage ? 'text-brand-primary font-medium' : 'text-gray-400'
                  }`}>
                    {idx < currentStage ? '✓' : idx + 1}
                  </span>
                  <span className={`text-[11px] truncate ${
                    idx === currentStage ? 'text-brand-dark font-medium' : 'text-brand-gray'
                  }`}>{stage.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time Score - 雷达图样式 */}
          <div className="p-5">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-brand-border/50">
              <div className="flex items-center gap-2">
                <TargetIcon size={14} className="text-brand-primary" />
                <h3 className="text-xs font-medium text-brand-gray uppercase tracking-wider">能力雷达</h3>
              </div>
              <span className="text-xs font-medium text-brand-primary">{calculateOverallScore()}分</span>
            </div>
            
            {/* 雷达图 */}
            <div className="flex justify-center py-2">
              <RadarChart dimensions={training.abilityDimensions} />
            </div>
            
            {/* 维度说明 - 弱化显示 */}
            <div className="mt-3 pt-3 border-t border-brand-border/30">
              <div className="grid grid-cols-2 gap-2">
                {training.abilityDimensions.slice(0, 4).map((dim, idx) => {
                  const score = smallScores[idx] || Math.round(60 + Math.random() * 30);
                  return (
                    <div key={idx} className="flex items-center justify-between text-[10px]">
                      <span className="text-brand-gray">{dim.name}</span>
                      <span className={`font-medium ${score >= 80 ? 'text-green-500' : score >= 60 ? 'text-yellow-500' : 'text-red-400'}`}>{score}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Key Phrases - 简约样式 */}
          <div className="p-5">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-brand-border/50">
              <Lightbulb size={14} className="text-brand-primary" />
              <h3 className="text-xs font-medium text-brand-gray uppercase tracking-wider">关键话术</h3>
            </div>
            <div className="space-y-2">
              {training.keyPhrases.slice(0, 3).map((phrase, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-[10px] text-brand-primary mt-0.5">·</span>
                  <p className="text-[11px] text-brand-gray leading-relaxed">{phrase}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Training Objectives - 简约样式 */}
          <div className="p-5">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-brand-border/50">
              <CheckCircle2 size={14} className="text-brand-primary" />
              <h3 className="text-xs font-medium text-brand-gray uppercase tracking-wider">训练目标</h3>
            </div>
            <div className="space-y-2">
              {training.objectives.slice(0, 3).map((obj, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-[10px] text-brand-primary font-medium">{idx + 1}.</span>
                  <p className="text-[11px] text-brand-gray leading-relaxed">{obj}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
