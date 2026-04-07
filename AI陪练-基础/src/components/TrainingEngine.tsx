import React, { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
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
  Zap,
  Award,
  TrendingUp as TrendingUpIcon,
  TrendingDown,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ai, SYSTEM_PROMPT, isMockMode } from '@/lib/gemini';
import { callQwenAPI, isQwenMockMode } from '@/lib/qwen';
import type { ScenarioConfig } from '@/data/scenarios';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';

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

// 使用AI大模型生成推荐回复（只返回1个最相关的）
const generateAIRecommendations = async (
  scenario: ScenarioConfig,
  currentStage: any,
  conversationHistory: Message[],
  customerResponse: string,
  aiInstance: any
): Promise<string[]> => {
  const model = getPreferredModel();
  
  if (model === 'mock') {
    const defaults = getDefaultRecommendations(scenario, currentStage);
    return [defaults[0] || '好的，请继续。'];
  }

  try {
    // 构建完整的对话历史（排除开场白）
    const actualDialogue = conversationHistory
      .slice(1) // 跳过开场白
      .map((m, idx) => {
        const speaker = m.role === 'user' ? '银行员工（我）' : `客户（${scenario.training.customerProfile.name}）`;
        return `${speaker}：${m.content}`;
      })
      .join('\n\n');

    // 判断是否为投诉场景，添加特定指导
    const isComplaintScene = scenario.title.includes('投诉') || scenario.title.includes('客服');
    const complaintGuidance = isComplaintScene ? `
## 投诉处理专项指导
这是投诉处理场景，客户情绪激动。回复必须：
1. **先处理情绪，再处理问题**：先安抚情绪，表达理解和歉意
2. **承认问题，不推诿**：承认银行服务存在问题，不找借口
3. **给出具体解决方案**：明确告知如何处理、何时解决
4. **建立信任**：通过具体行动承诺重建客户信任
` : '';

    // 分析客户最新回复的核心关切点，给出1个最佳回复话术
    const prompt = `你是资深银行业务培训专家。请根据完整对话上下文，给出最恰当的回复话术。

## 场景信息
场景类型：${scenario.title}
场景背景：${scenario.training.scenarioBackground}

## 客户画像
- 姓名：${scenario.training.customerProfile.name}
- 年龄：${scenario.training.customerProfile.age}
- 职业：${scenario.training.customerProfile.occupation}
- 性格特点：${scenario.training.customerProfile.personality}
- 核心痛点：${scenario.training.customerProfile.painPoints.join('、')}
- 核心目标：${scenario.training.customerProfile.goals.join('、')}

## 当前训练阶段
阶段名称：${currentStage.name}
阶段目标：${currentStage.description}
成功标准：${currentStage.successCriteria}
${complaintGuidance}

## 完整对话历史（按时间顺序）
${actualDialogue || '（对话刚开始）'}

## 客户最新回复（必须针对此回复做出回应）
"${customerResponse}"

## 回复话术要求
1. **直接回应**：必须针对客户最新回复中的具体问题和情绪做出回应
2. **结合上下文**：要理解整个对话的来龙去脉，不要孤立看待最新回复
3. **符合场景**：使用${scenario.title}场景的专业话术和技巧
4. **个性化**：符合${scenario.training.customerProfile.name}的年龄、职业、性格特点
5. **推进目标**：推动对话向"${currentStage.successCriteria}"的方向发展
6. **格式要求**：
   - 使用第一人称"我"
   - 称呼客户为"${scenario.training.customerProfile.name}"
   - 长度50-100字
   - 自然流畅，像真人说话

请直接输出1条完整的话术，不要加序号、引号或任何格式标记：`;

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

    // 清理响应文本，提取有效内容
    if (text) {
      let cleanedText = text.trim()
        .replace(/^["'`]|["'`]$/g, '')  // 去掉首尾引号
        .replace(/^\d+[.、\-\*]\s*/, '')   // 去掉序号
        .replace(/^[推荐回复话术[:：]\s*/i, '')
        .trim();

      if (cleanedText.length > 10 && cleanedText.length < 200) {
        return [cleanedText];
      }
      
      // 如果太长或太短，截取第一句
      const firstSentence = cleanedText.split(/[。！？\n]/)[0].trim();
      if (firstSentence.length > 15) {
        return [firstSentence];
      }
    }
    
    // 如果AI生成失败，使用默认推荐
    const defaults = getDefaultRecommendations(scenario, currentStage);
    return [defaults[0] || '好的，请问还有什么可以帮您的吗？'];
  } catch (error) {
    console.error('AI生成推荐回复失败:', error);
    const defaults = getDefaultRecommendations(scenario, currentStage);
    return [defaults[0] || '好的，请问还有什么可以帮您的吗？'];
  }
};

// 生成动态推荐回复（初始化时使用）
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

请根据以上信息，生成3个适合当前场景和阶段的推荐回复话术。这些回复应该：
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
          return recommendations.slice(0, 3);
        }
      } catch (e) {
        const lines = text.split('\n').filter(line => line.trim() && !line.startsWith('```'));
        return lines.slice(0, 3).map(line => line.replace(/^\d+[.、:：]\s*/, '').trim());
      }
    }
    
    return getDefaultRecommendations(scenario, currentStage);
  } catch (error) {
    console.error('生成推荐回复失败:', error);
    return getDefaultRecommendations(scenario, currentStage);
  }
};

// 客户意图分析 - 深度理解客户问题
const analyzeCustomerIntent = (customerResponse: string): {
  intent: string;
  concerns: string[];
  emotions: string[];
  stage: string;
} => {
  const response = customerResponse.toLowerCase();
  
  // 意图识别
  const intents: Record<string, string[]> = {
    '询问收益': ['收益', '利率', '多少钱', '回报', '利息', '赚多少', '收益率'],
    '担心风险': ['风险', '安全', '担心', '怕', '亏', '损失', '保本', '稳妥'],
    '了解产品': ['产品', '什么', '怎么样', '介绍一下', '说说', '讲讲'],
    '询问流程': ['手续', '材料', '办理', '流程', '怎么买', '怎么申请', '需要什么'],
    '犹豫考虑': ['考虑', '想想', '商量', '犹豫', '再', '迟点', '以后', '暂时'],
    '质疑不信任': ['真的吗', '靠谱', '可信', '骗', '忽悠', '不信', '怀疑'],
    '比较选择': ['对比', '比较', '其他', '别家', '别的银行', '有没有更好的'],
    '拒绝': ['不需要', '不用', '没兴趣', '别打', '挂了', '不买'],
    '同意成交': ['好的', '可以', '行', '办吧', '申请', '买了', '定了'],
    '询问细节': ['具体', '详细', '多少', '多久', '几个点', '百分比'],
    '表达不满': ['投诉', '不满', '生气', '愤怒', '太差', '服务不好', '不满意'],
    '寻求保障': ['保障', '保险', '理赔', '赔付', '保什么', '保多久'],
    '关注费用': ['费用', '手续费', '管理费', '年费', '收费', '多少钱'],
    '关注期限': ['期限', '多久', '时间', '几年', '到期', '赎回'],
    '关注流动性': ['取', '拿出来', '赎回', '变现', '急用', '用钱'],
  };
  
  let detectedIntent = '一般咨询';
  for (const [intent, keywords] of Object.entries(intents)) {
    if (keywords.some(k => response.includes(k))) {
      detectedIntent = intent;
      break;
    }
  }
  
  // 情绪分析
  const emotions: string[] = [];
  if (['生气', '愤怒', '投诉', '不满', '太差'].some(e => response.includes(e))) {
    emotions.push('愤怒');
  }
  if (['担心', '怕', '犹豫', '考虑'].some(e => response.includes(e))) {
    emotions.push('担忧');
  }
  if (['怀疑', '不信', '真的吗', '靠谱'].some(e => response.includes(e))) {
    emotions.push('怀疑');
  }
  if (['好的', '可以', '行', '谢谢'].some(e => response.includes(e))) {
    emotions.push('满意');
  }
  if (emotions.length === 0) {
    emotions.push('中性');
  }
  
  // 关注点提取
  const concerns: string[] = [];
  if (response.includes('收益') || response.includes('利率')) concerns.push('收益水平');
  if (response.includes('风险') || response.includes('安全')) concerns.push('资金安全');
  if (response.includes('期限') || response.includes('多久')) concerns.push('投资期限');
  if (response.includes('取') || response.includes('赎回')) concerns.push('流动性');
  if (response.includes('费用') || response.includes('手续费')) concerns.push('费用成本');
  if (response.includes('手续') || response.includes('材料')) concerns.push('办理便捷性');
  if (response.includes('保障') || response.includes('保险')) concerns.push('保障范围');
  
  // 阶段判断
  let stage = '需求挖掘';
  if (emotions.includes('愤怒')) stage = '情绪安抚';
  else if (detectedIntent === '同意成交') stage = '成交推进';
  else if (detectedIntent === '拒绝') stage = '异议处理';
  else if (detectedIntent === '询问产品' || detectedIntent === '了解产品') stage = '产品介绍';
  else if (detectedIntent === '询问流程') stage = '成交推进';
  
  return { intent: detectedIntent, concerns, emotions, stage };
};

// 智能推荐问题生成器 - 根据客户回答生成高度相关的推荐
const generateSmartRecommendations = (
  scenario: ScenarioConfig,
  customerResponse: string,
  currentStage: any,
  conversationHistory: Message[]
): string[] => {
  const customer = scenario.training.customerProfile;
  const { intent, concerns, emotions } = analyzeCustomerIntent(customerResponse);
  
  // 场景特定的推荐话术库
  const scenarioSpecificRecommendations: Record<string, Record<string, string[]>> = {
    '银行理财产品销售': {
      '询问收益': [
        `${customer.name}，这款产品预期年化收益4.2%-4.8%，以您50万计算，一年大概能多赚1万多，比定期高不少。`,
        `收益是浮动的，但过去3年每年都达到了业绩基准，最低也有4%以上，您可以查看历史数据。`,
        `除了固定收益，还有季度分红，整体回报比单一存款要可观，我给您算个具体数字？`,
      ],
      '担心风险': [
        `${customer.name}，我完全理解您的担心。这款产品R2级稳健型，90%投国债和AAA级企业债，和您之前亏的股市完全不同。`,
        `您看，这是过去5年的净值曲线，每年都是正收益，即使2022年股市大跌时也有3.8%收益。`,
        `我们有严格的风控，产品资金由银行托管，而且您随时可以看到持仓情况，透明度高。`,
      ],
      '了解产品': [
        `这款产品主要投资国债、金融债和优质企业债，不投股票，所以波动很小，非常适合您这种保守型投资者。`,
        `特点是收益稳定、流动性好，T+1就能赎回。而且起点只要1万，您可以先少买点试试。`,
        `我们银行自己发行的，不是代销的，风控更严格。您之前买过我们其他产品吗？体验如何？`,
      ],
      '询问流程': [
        `很简单，只需要您身份证和银行卡，我帮您做个风险评估，大概5分钟，然后就能购买了。`,
        `您看是今天办理还是约个时间？现在手机银行也能买，我可以教您操作，更方便。`,
        `需要先做个风险测评，确保产品适合您。然后填个申请表，资金从您账户直接扣，很安全。`,
      ],
      '犹豫考虑': [
        `理解，毕竟50万不是小数目。这样，我给您一份产品说明书带回去看，有任何问题随时微信我。`,
        `没问题，您考虑清楚是对的。不过最近额度比较紧张，我先帮您预留一个名额，您3天内决定就好。`,
        `要不这样，您先买10万试试，感受一下，觉得好再追加。很多客户都是这么开始的。`,
      ],
      '质疑不信任': [
        `您的谨慎是对的。我是银行正式员工，工号您记一下。我们产品都在银保监会备案，您可以官网查询。`,
        `这样，我给您看看其他客户的持仓情况（脱敏处理），很多像您这样的老师都买了，反馈很好。`,
        `我们银行成立30年了，管理资产上万亿，这款理财发了3年多，从没出过问题，您可以放心。`,
      ],
      '比较选择': [
        `确实应该多比较。相比其他银行，我们的优势是收益稳定、赎回快，而且是我们自营产品，风控更严。`,
        `其他银行的产品我也了解，有的收益看着高但风险也大。我们这款是稳健型，适合您现在的需求。`,
        `您对比的时候注意看风险等级和投资范围，同样是4.5%收益，底层资产可能差别很大。`,
      ],
      '关注流动性': [
        `T+1就能赎回，工作日申请，第二天资金就到账了，比定期灵活多了。`,
        `急用钱的时候随时可以取，不像定期提前支取要损失利息。这个按持有天数算收益，很公平。`,
        `您可以根据用钱计划分几笔买，比如10万买3个月的，20万买6个月的，既灵活收益又高。`,
      ],
      '关注期限': [
        `期限很灵活，有3个月、6个月、1年的，您这50万可以分开买，一部分短期备用，一部分长期赚收益。`,
        `没有固定期限，您想持有多久都行，最短1天也有收益。不过建议至少持有一个月，收益更稳定。`,
        `如果您确定3年内不用这笔钱，我们还有一款3年期的，收益能到5.2%，您可以了解一下？`,
      ],
    },
    '客服投诉处理': {
      '表达不满': [
        `${customer.name}，我非常理解您现在的心情，换作是我发现被莫名扣款也会很愤怒。请您先消消气，我这就为您核实。`,
        `首先为给您带来的困扰深表歉意，这确实是我们服务不到位。请您放心，这个问题我一定帮您解决到底。`,
        `您生气是应该的，我代表银行向您道歉。现在最重要的是解决问题，我马上查这笔扣款的详细情况。`,
      ],
      '质疑不信任': [
        `您的担心我完全理解，毕竟涉及5000块钱。我是客服主管，工号9527，我的承诺代表银行，一定负责到底。`,
        `这样，我现在就为您申请退款，同时把处理进度短信实时发给您，您可以随时监督。`,
        `我理解您的不信任，毕竟之前没解决好。这次我亲自跟进，每天下午5点前给您汇报进度，直到问题解决。`,
      ],
      '询问流程': [
        `退款申请已经提交，财务审核需要1个工作日，到账再需1-2个工作日。我加急处理，最晚3天内一定到账。`,
        `需要您提供一下交易流水号，我这边立即发起退款。同时我会把扣款原因和退款进度短信通知您。`,
        `我现在就为您操作退款，大概需要2分钟。完成后我会给您一个工单号，您可以随时查询进度。`,
      ],
      '要求赔偿': [
        `除了退款，我会为您申请相应的补偿，具体金额需要按流程审批，但我会尽力争取。`,
        `您的要求合理，我会向上级申请适当的补偿。同时这次事件我会记录在案，避免其他客户遇到同样问题。`,
        `退款是肯定的，关于补偿我需要请示主管，但请您放心，我们会给出让您满意的方案。`,
      ],
    },
    '保险产品咨询': {
      '询问保障': [
        `这款重疾险涵盖120种重大疾病，包括癌症、心梗、脑中风等，确诊即赔50万，不用先垫付医疗费。`,
        `除了重疾，还包含30种轻症，赔15万，而且赔完轻症后重疾保障继续有效，非常人性化。`,
        `保障终身，只要交了前10年，后面即使不交钱也保一辈子。而且保额每年3%复利增长，对抗通胀。`,
      ],
      '担心风险': [
        `理赔一点都不难，只要医院确诊证明和病历资料齐全，我们3-5个工作日就赔付，成功率98%以上。`,
        `您担心的理赔问题，我可以给您看看最近的真实理赔案例。而且我们有专人协助准备材料，很省心。`,
        `理赔时您只需要打客服电话，我们会派专员上门服务，协助准备材料，全程不用您跑。`,
      ],
      '关注费用': [
        `这款保险年缴5000，缴20年保终身，平均每天13块钱，也就是一杯奶茶钱，换来50万保障。`,
        `保费是根据年龄定的，宝宝现在1岁买最划算。如果等到30岁再买，同样保障每年要交1万多。`,
        `我们有15天犹豫期，这期间您如果不满意可以无条件退保，全额退款，没有任何损失。`,
      ],
      '犹豫考虑': [
        `买保险确实要慎重。这样，我先帮您做个预核保，看看宝宝能不能标准体承保，能的话再决定买不买。`,
        `理解，毕竟要交20年。不过保险越早买越划算，而且宝宝现在健康，核保容易通过。`,
        `要不这样，您先少买点，比如保额30万，年缴3000，先有个基础保障，以后再加保？`,
      ],
    },
    '信用卡推销': {
      '拒绝': [
        `理解，很多客户一开始也这么想。不过我们这张卡首年免年费，消费12次就免次年，基本等于免费。`,
        `您用借记卡消费的钱一样要花，但用信用卡有50天免息期，还能积分换礼品，相当于白送您好处。`,
        `不急着办，我先给您介绍一下权益，您听完觉得有用再办，没用就当了解一下，好吗？`,
      ],
      '关注费用': [
        `首年完全免费，次年消费满12次就免年费，平时买个菜、充个话费都算，很容易达到。`,
        `没有任何隐形费用，只要不逾期就没有利息。而且我们APP会提醒还款，不会让您逾期的。`,
        `相比其他银行，我们的年费政策很宽松。而且新户首刷还送100元话费券，相当于首年还赚100块。`,
      ],
      '询问权益': [
        `这张卡有机场贵宾厅、高额意外险、购物返现等权益。您经常出差，贵宾厅一年能省几千块。`,
        `消费积分可以换话费、加油卡、视频会员，比例很高。而且和很多商家合作，吃饭看电影都有折扣。`,
        `最重要的是建立信用记录，以后买房贷款、申请高额度信用卡都有帮助，这是借记卡做不到的。`,
      ],
      '担心资质': [
        `您月收入15000，申请白金卡完全没问题，额度大概3-5万。而且用卡记录良好还能提额。`,
        `申请很简单，手机银行就能操作，2分钟填资料，秒批。我现场教您，现在就能知道结果。`,
        `即使这次额度不高，用卡3个月后可以申请提额。很多客户一开始1万额度，半年后提到5万。`,
      ],
    },
    '贷款业务咨询': {
      '询问还款': [
        `月供9800元，占您家庭收入40%左右，在安全范围内。而且您收入稳定，公积金还能对冲一部分。`,
        `我们算一下，您月收入25000，扣除月供还有15000生活，加上您太太的收入，生活质量不会受影响。`,
        `建议留足6个月的月供作为应急资金，大概6万块，这样即使遇到突发情况也能应对。`,
      ],
      '比较选择': [
        `等额本息每月固定还9800，适合收入稳定的家庭；等额本金首月还12500，之后每月递减，总利息少8万。`,
        `如果您收入稳定，建议等额本息，月供压力小；如果预期收入增长快，可以选等额本金，总利息少。`,
        `以您的情况，我建议等额本息，月供固定好规划。而且通胀下，未来的9800比现在轻松多了。`,
      ],
      '询问利率': [
        `目前首套房利率4.2%，是历史低位了。而且LPR每年调整一次，如果市场利率降，您的月供也会降。`,
        `相比去年5.2%的利率，现在贷款200万30年，总利息能省40多万，现在买房很划算。`,
        `我们可以帮您申请利率优惠，如果您是我们银行贵宾客户，还能再减10个基点。`,
      ],
      '询问流程': [
        `需要您和太太的身份证、户口本、结婚证、收入证明、银行流水。资料齐全的话，3-5个工作日就能批下来。`,
        `我先帮您预审，看看能贷多少、利率多少，您满意再正式申请，不浪费您时间。`,
        `审批通过后，我们会派专员协助您办理抵押登记，全程陪同，您不用自己跑腿。`,
      ],
    },
    'VIP客户服务': {
      '询问产品': [
        `刘总，针对您资产过亿的情况，我们有专属的家族信托产品，能实现资产隔离、税务优化和代际传承。`,
        `目前推荐配置40%固收+、30%权益类、20%另类投资、10%现金管理，这个组合过去5年年化收益8.5%，最大回撤仅5%。`,
        `我们私行专属产品有优先认购权，比如最近的一支私募股权基金，门槛1000万，预期年化15%，只对我们客户开放。`,
      ],
      '担心风险': [
        `刘总，我们所有产品都经过严格风控，底层资产透明，您可以随时查看。而且我们有止损机制，单产品回撤超10%自动预警。`,
        `建议分散配置，不把鸡蛋放一个篮子。我们帮您配5-8个不同策略的产品，降低整体风险。`,
        `我们有专业的投研团队，每天监控市场，有风吹草动会第一时间调整，您不用操心。`,
      ],
      '比较选择': [
        `相比其他银行，我们的优势是投研能力强、专属产品多、服务响应快。您的专属团队7×24小时待命。`,
        `XX银行我也了解，他们的产品我们有同款，而且费率更低。另外我们还有独家产品，外面买不到。`,
        `最重要的是服务，您有任何需求，我一个电话就能协调全行资源，这是其他银行做不到的。`,
      ],
      '询问税务': [
        `税务优化我们有专业的方案，比如通过家族信托、保险等工具，合法合规降低税负，这个需要详细面谈。`,
        `我们有合作的税务师事务所，可以为您提供税务筹划服务，确保合法合规，这个包含在私行服务里。`,
        `资产配置时会考虑税务因素，比如选择税收效率高的产品，长期下来能节省不少。`,
      ],
    },
  };
  
  // 获取场景特定的推荐
  const scenarioRecs = scenarioSpecificRecommendations[scenario.title] || {};
  let recommendations: string[] = [];
  
  // 根据意图获取推荐
  if (scenarioRecs[intent]) {
    recommendations = scenarioRecs[intent];
  } else if (concerns.length > 0) {
    // 根据关注点组合推荐
    for (const concern of concerns.slice(0, 2)) {
      const concernIntent = concern === '收益水平' ? '询问收益' :
                           concern === '资金安全' ? '担心风险' :
                           concern === '投资期限' ? '关注期限' :
                           concern === '流动性' ? '关注流动性' :
                           concern === '费用成本' ? '关注费用' :
                           concern === '办理便捷性' ? '询问流程' :
                           concern === '保障范围' ? '询问保障' : intent;
      if (scenarioRecs[concernIntent]) {
        recommendations.push(...scenarioRecs[concernIntent].slice(0, 2));
      }
    }
  }
  
  // 如果还是没有找到合适的推荐，使用通用推荐
  if (recommendations.length === 0) {
    // 基于情绪调整话术
    if (emotions.includes('愤怒')) {
      recommendations = [
        `${customer.name}，我非常理解您的心情，换作是我也会很生气。请您放心，这个问题我一定帮您解决。`,
        `首先为给您带来的困扰深表歉意，我这就为您核实情况，一定给您满意答复。`,
        `您生气是应该的，我代表银行向您道歉。现在最重要的是解决问题，我马上处理。`,
      ];
    } else if (emotions.includes('担忧')) {
      recommendations = [
        `${customer.name}，您的担心很正常，很多客户一开始也有顾虑。让我详细为您解答。`,
        `理解您的谨慎，毕竟是大事。我可以给您一些资料带回去看，有任何问题随时问我。`,
        `要不这样，您先少投一点试试，感受一下，觉得好再追加。`,
      ];
    } else if (emotions.includes('怀疑')) {
      recommendations = [
        `您的谨慎是对的，毕竟涉及资金安全。我可以给您看看相关资质和其他客户的反馈。`,
        `完全理解您的怀疑，市场上确实有些不靠谱的产品。我们银行是正规金融机构，受银保监会监管。`,
        `这样，我给您一份详细的产品说明书，您可以带回去研究，也可以咨询专业人士。`,
      ];
    } else {
      // 基于阶段的默认推荐
      const stageRecommendations: Record<string, string[]> = {
        '破冰': [
          `您好${customer.name}，我是您的专属顾问。看到您的情况，我有些专业建议想和您分享。`,
          `${customer.name}，感谢您抽时间见我。我想先了解一下您目前的需求和想法。`,
        ],
        '需求挖掘': [
          `您方便告诉我，您目前最关心的问题是什么吗？`,
          `除了刚才提到的，您还有其他方面的考虑吗？`,
          `请问您希望达到什么样的目标呢？`,
        ],
        '产品介绍': [
          `根据您的情况，我为您推荐这个方案，它的优势在于...`,
          `这款产品最大的特点是...，非常适合您目前的需求。`,
        ],
        '成交推进': [
          `您看您什么时候方便，我们可以开始办理？`,
          `如果您觉得满意的话，我现在就可以为您安排。`,
        ],
      };
      
      recommendations = stageRecommendations[currentStage?.name] || [
        `请问您还有什么其他问题需要了解的吗？`,
        `根据您的情况，我建议...`,
        `让我为您详细解答这个问题。`,
      ];
    }
  }
  
  // 去重并返回前3个
  return [...new Set(recommendations)].slice(0, 3);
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

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  feedback?: string;
}

interface TrainingEngineProps {
  scenario: ScenarioConfig;
  onBack: () => void;
}

export interface TrainingEngineHandle {
  completeTraining: () => void;
}

export const TrainingEngine = forwardRef<TrainingEngineHandle, TrainingEngineProps>(({ scenario, onBack }, ref) => {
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
  const completeTrainingRef = useRef<() => void>(() => {});
  
  // 用于存储稳定的能力评分分数
  const [abilityScores, setAbilityScores] = useState<number[]>([]);
  const [smallScores, setSmallScores] = useState<number[]>([]);
  
  // 训练完成后的报告状态
  const [showReport, setShowReport] = useState(false);
  const [trainingReport, setTrainingReport] = useState<{
    overallScore: number;
    dimensionScores: { name: string; score: number; weight: number }[];
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    completedStages: string[];
    duration: string;
  } | null>(null);
  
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

  // 生成培训评估报告
  const generateTrainingReport = () => {
    const overallScore = calculateOverallScore();
    
    // 生成能力维度分数
    const dimensionScores = training.abilityDimensions.map((dim, index) => ({
      name: dim.name,
      score: abilityScores[index] || Math.max(40, Math.min(90, 50 + index * 10 + Math.random() * 20)),
      weight: dim.weight
    }));

    // 分析对话内容生成优缺点
    const userMessages = messages.filter(m => m.role === 'user');
    const assistantMessages = messages.filter(m => m.role === 'assistant');
    
    // 根据对话轮数和内容生成优缺点
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    
    if (userMessages.length >= 3) {
      strengths.push('能够主动引导对话，保持与客户的良好互动');
    }
    if (userMessages.length >= 5) {
      strengths.push('对话节奏把控得当，能够逐步推进销售流程');
    }
    
    // 检查是否有反馈中提到的好评
    const positiveFeedback = assistantMessages
      .map(m => m.feedback)
      .filter(f => f && (f.includes('不错') || f.includes('好') || f.includes('专业')));
    
    if (positiveFeedback.length > 0) {
      strengths.push('话术表达专业，能够准确传达产品价值');
    }
    
    // 生成改进建议
    if (userMessages.length < 4) {
      weaknesses.push('对话轮数较少，可以进一步挖掘客户需求');
    }
    
    const negativeFeedback = assistantMessages
      .map(m => m.feedback)
      .filter(f => f && (f.includes('改进') || f.includes('建议') || f.includes('可以')));
    
    if (negativeFeedback.length > 0) {
      weaknesses.push('部分回应可以更加精准，需要加强对客户痛点的把握');
    }
    
    // 确保至少有一些内容
    if (strengths.length === 0) {
      strengths.push('态度友好，能够积极回应客户问题');
    }
    if (weaknesses.length === 0) {
      weaknesses.push('可以更深入地了解客户的实际需求');
    }
    
    // 生成建议
    const suggestions = [
      '建议在开场时多了解客户的具体需求和背景情况',
      '可以准备更多客户案例，增强说服力',
      '针对客户的常见疑虑，提前准备好应对话术',
      '建议练习更多异议处理技巧',
      '可以尝试使用SPIN销售法深入了解客户需求'
    ].slice(0, Math.min(3 + Math.floor(userMessages.length / 3), 5));

    // 获取已完成的阶段
    const completedStages = training.stages
      .slice(0, currentStage + 1)
      .map(s => s.name);

    // 计算训练时长（模拟）
    const duration = `${Math.max(5, messages.length * 2)}分钟`;

    return {
      overallScore,
      dimensionScores,
      strengths: strengths.slice(0, 4),
      weaknesses: weaknesses.slice(0, 3),
      suggestions,
      completedStages,
      duration
    };
  };

  // 完成训练
  const handleCompleteTraining = () => {
    console.log('handleCompleteTraining called');
    const report = generateTrainingReport();
    console.log('Generated report:', report);
    setTrainingReport(report);
    setShowReport(true);
    console.log('showReport set to true');
    
    // 保存到本地存储（模拟保存到历史记录）
    const historyRecord = {
      id: Date.now(),
      title: scenario.title,
      date: new Date().toLocaleString('zh-CN'),
      duration: report.duration,
      score: report.overallScore,
      messages: messages,
      report: report
    };
    
    const existingHistory = JSON.parse(localStorage.getItem('trainingHistory') || '[]');
    localStorage.setItem('trainingHistory', JSON.stringify([historyRecord, ...existingHistory]));
  };

  completeTrainingRef.current = handleCompleteTraining;

  useImperativeHandle(ref, () => ({
    completeTraining: () => completeTrainingRef.current()
  }), []);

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
        const customerResponse = content.trim();
        
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: customerResponse,
          feedback: feedbackPart?.trim()
        }]);
        
        // 使用AI大模型生成推荐回复
        const updatedMessages: Message[] = [
          ...messages, 
          { role: 'user', content: userMessage }, 
          { role: 'assistant', content: customerResponse }
        ];
        const aiRecommendations = await generateAIRecommendations(
          scenario,
          getCurrentStage(),
          updatedMessages,
          customerResponse,
          ai
        );
        setRecommendedAnswers(aiRecommendations);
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
      
      // API 失败时也生成智能推荐
      const smartRecommendations = generateSmartRecommendations(
        scenario, 
        smartResponse.content, 
        getCurrentStage(),
        [...messages, { role: 'user', content: userMessage }, { role: 'assistant', content: smartResponse.content }]
      );
      setRecommendedAnswers(smartRecommendations);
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

  // 渲染培训报告
  console.log('Checking showReport:', showReport, 'trainingReport:', trainingReport);
  if (showReport && trainingReport) {
    console.log('Rendering training report');
    return (
      <div className="flex h-full animate-in fade-in duration-500 overflow-hidden bg-white">
        {/* 左侧：对话记录 */}
        <div className="w-1/2 border-r border-brand-border flex flex-col">
          <div className="px-6 py-4 border-b border-brand-border flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-brand-dark">训练完成</h2>
              <p className="text-brand-gray text-sm">{scenario.title}</p>
            </div>
            <button 
              onClick={onBack}
              className="p-2 hover:bg-brand-light-gray rounded-lg transition-colors"
            >
              <X size={20} className="text-brand-gray" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[80%] p-4 rounded-2xl ${
                      msg.role === 'user' 
                        ? 'bg-brand-primary text-white rounded-br-md' 
                        : 'bg-brand-light-gray text-brand-dark rounded-bl-md'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    {msg.feedback && (
                      <div className={`mt-3 pt-3 border-t text-xs ${
                        msg.role === 'user' 
                          ? 'border-white/20 text-white/80' 
                          : 'border-brand-border text-brand-gray'
                      }`}>
                        <span className="font-bold">反馈：</span>{msg.feedback}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* 右侧：培训报告 */}
        <div className="w-1/2 flex flex-col bg-brand-light-gray/30 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-brand-dark">培训评估报告</h2>
                <p className="text-brand-gray text-sm mt-1">{scenario.title}</p>
              </div>
              <div className="flex items-center gap-4 text-sm text-brand-gray">
                <span>训练时长: {trainingReport.duration}</span>
                <span>对话轮数: {Math.floor(messages.length / 2)}</span>
              </div>
            </div>

            {/* Overall Score */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "p-8 rounded-2xl border-2",
                trainingReport.overallScore >= 80 ? "bg-brand-primary/5 border-brand-primary/10" :
                trainingReport.overallScore >= 70 ? "bg-yellow-50 border-yellow-100" :
                "bg-orange-50 border-orange-100"
              )}
            >
              <div className="flex items-center gap-8">
                <div className="relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/50" />
                    <circle 
                      cx="64" cy="64" r="56" 
                      stroke="currentColor" strokeWidth="8" fill="transparent"
                      strokeDasharray={`${(trainingReport.overallScore / 100) * 351.86} 351.86`}
                      strokeLinecap="round"
                      className={cn(
                        trainingReport.overallScore >= 90 ? "text-green-500" :
                        trainingReport.overallScore >= 80 ? "text-brand-primary" :
                        trainingReport.overallScore >= 70 ? "text-yellow-500" :
                        "text-orange-500"
                      )}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={cn("text-4xl font-bold",
                      trainingReport.overallScore >= 90 ? "text-green-500" :
                      trainingReport.overallScore >= 80 ? "text-brand-primary" :
                      trainingReport.overallScore >= 70 ? "text-yellow-500" :
                      "text-orange-500"
                    )}>
                      {trainingReport.overallScore}
                    </span>
                    <span className="text-xs text-brand-gray">综合评分</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-brand-dark mb-2">
                    {trainingReport.overallScore >= 90 ? '优秀！表现非常出色' : 
                     trainingReport.overallScore >= 80 ? '良好！继续保持' : 
                     trainingReport.overallScore >= 70 ? '及格！还有提升空间' : '需要加强练习'}
                  </h3>
                  <p className="text-brand-gray text-sm">
                    已完成 {trainingReport.completedStages.length}/{training.stages.length} 个训练阶段
                  </p>
                  <div className="flex gap-2 mt-4">
                    {trainingReport.completedStages.map((stage, idx) => (
                      <span key={idx} className="px-3 py-1 bg-white rounded-full text-xs font-medium text-brand-dark border border-brand-border">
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
                <TargetIcon size={20} className="text-brand-primary" />
                <h3 className="text-lg font-bold text-brand-dark">能力维度分析</h3>
              </div>
              <div className="space-y-4">
                {trainingReport.dimensionScores.map((dim, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <span className="text-sm font-medium text-brand-dark w-24">{dim.name}</span>
                    <div className="flex-1 h-2 bg-brand-light-gray rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${dim.score}%` }}
                        transition={{ delay: 0.3 + idx * 0.1, duration: 0.5 }}
                        className={cn("h-full rounded-full",
                          dim.score >= 80 ? "bg-brand-primary" : 
                          dim.score >= 60 ? "bg-yellow-400" : "bg-orange-400"
                        )}
                      />
                    </div>
                    <span className={cn("text-sm font-bold w-12 text-right",
                      dim.score >= 90 ? "text-green-500" :
                      dim.score >= 80 ? "text-brand-primary" :
                      dim.score >= 70 ? "text-yellow-500" :
                      "text-orange-500"
                    )}>
                      {Math.round(dim.score)}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 gap-6">
              {/* Strengths */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-green-50 p-6 rounded-2xl border border-green-100"
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUpIcon size={20} className="text-green-500" />
                  <h3 className="text-lg font-bold text-green-700">优点亮点</h3>
                </div>
                <ul className="space-y-3">
                  {trainingReport.strengths.map((strength, idx) => (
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
                  {trainingReport.weaknesses.map((weakness, idx) => (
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
                {trainingReport.suggestions.map((suggestion, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-brand-primary text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {idx + 1}
                    </div>
                    <p className="text-sm text-brand-dark">{suggestion}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Action Buttons */}
            <div className="flex gap-4 pb-8">
              <button 
                onClick={onBack}
                className="flex-1 py-3 bg-brand-primary text-white rounded-xl font-bold text-sm hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-2"
              >
                <ArrowLeft size={18} />
                返回场景列表
              </button>
              <button 
                onClick={() => {
                  setShowReport(false);
                  setMessages([{ role: 'assistant', content: training.openingMessage }]);
                  setCurrentStage(0);
                }}
                className="flex-1 py-3 bg-white border border-brand-border text-brand-dark rounded-xl font-bold text-sm hover:bg-brand-light-gray transition-all flex items-center justify-center gap-2"
              >
                <Award size={18} />
                再次练习
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
                <div className="w-full flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-brand-primary" />
                    <span className="text-[10px] font-bold text-brand-gray uppercase tracking-widest">推荐回复</span>
                  </div>
                  {/* 刷新推荐按钮 */}
                  <button
                    onClick={async () => {
                      if (messages.length < 2) return;
                      setIsGeneratingRecommendations(true);
                      try {
                        const lastMessage = messages[messages.length - 1];
                        const newRecommendations = await generateAIRecommendations(
                          scenario,
                          getCurrentStage(),
                          messages,
                          lastMessage.content,
                          ai
                        );
                        setRecommendedAnswers(newRecommendations);
                      } catch (error) {
                        console.error('刷新推荐失败:', error);
                      } finally {
                        setIsGeneratingRecommendations(false);
                      }
                    }}
                    disabled={isGeneratingRecommendations || messages.length < 2}
                    className="flex items-center gap-1 px-2 py-1 text-[10px] text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-all disabled:opacity-50"
                  >
                    {isGeneratingRecommendations ? (
                      <>
                        <Loader2 size={12} className="animate-spin" />
                        生成中...
                      </>
                    ) : (
                      <>
                        <Sparkles size={12} />
                        换一批
                      </>
                    )}
                  </button>
                </div>
                <div className="space-y-2">
                  {recommendedAnswers.length > 0 ? (
                    <button
                      key="recommendation"
                      onClick={() => handleSend(recommendedAnswers[0])}
                      className="w-full px-4 py-3 min-h-[52px] bg-gradient-to-r from-brand-primary/10 to-brand-accent/10 hover:from-brand-primary/20 hover:to-brand-accent/20 border border-brand-primary/30 hover:border-brand-primary/50 rounded-xl text-sm font-medium transition-all text-brand-dark flex items-center gap-3 group text-left"
                      title={recommendedAnswers[0]}
                    >
                      <Sparkles size={16} className="text-brand-primary group-hover:text-brand-accent transition-colors shrink-0" />
                      <span className="flex-1">{recommendedAnswers[0]}</span>
                      <ChevronRight size={14} className="text-brand-gray group-hover:text-brand-primary transition-colors shrink-0" />
                    </button>
                  ) : (
                    <div className="w-full px-4 py-3 min-h-[52px] bg-brand-light-gray/30 rounded-xl text-sm text-brand-gray flex items-center gap-3">
                      <Sparkles size={16} className="text-brand-gray/40 shrink-0" />
                      <span className="flex-1">发送消息后生成推荐回复</span>
                    </div>
                  )}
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
});
