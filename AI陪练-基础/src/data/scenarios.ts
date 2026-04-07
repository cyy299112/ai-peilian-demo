// 训练场景配置数据
export interface ScenarioConfig {
  id: string;
  title: string;
  desc: string;
  type: string;
  level: '初级' | '中级' | '高级' | '专家';
  category: string;
  duration: string;
  participants: number;
  rating: number;
  tags: string[];
  
  // 实战训练配置
  training: {
    // 开场白
    openingMessage: string;
    
    // 客户画像
    customerProfile: {
      name: string;
      avatar: string;
      age: string;
      occupation: string;
      personality: string;
      painPoints: string[];
      goals: string[];
    };
    
    // 场景背景
    scenarioBackground: string;
    
    // 训练目标
    objectives: string[];
    
    // 推荐回复
    recommendedAnswers: string[];
    
    // 关键话术提示
    keyPhrases: string[];
    
    // 能力评分维度
    abilityDimensions: {
      name: string;
      weight: number;
      description: string;
    }[];
    
    // 模拟对话回复
    mockResponses: {
      content: string;
      feedback: string;
      stage: string;
    }[];
    
    // 阶段划分
    stages: {
      name: string;
      description: string;
      successCriteria: string;
      // 每个阶段的推荐回复（可选，现在由AI动态生成）
      recommendedAnswers?: string[];
    }[];
  };
}

export const scenarios: ScenarioConfig[] = [
  {
    id: 'finance-sales',
    title: '银行理财产品销售',
    desc: '模拟高净值客户咨询，练习产品推荐与异议处理。',
    type: '销售类',
    level: '中级',
    category: 'finance',
    duration: '15-20分钟',
    participants: 1234,
    rating: 4.8,
    tags: ['产品推荐', '异议处理', '需求挖掘'],
    training: {
      openingMessage: '您好！我是您的 AI 陪练教练。今天我们将进行"银行理财产品销售"实战模拟。\n\n**当前场景：** 您正面对一位对近期股市波动感到担忧的退休教师。客户目前持有 50 万到期资金，风险偏好较低。\n\n请开始您的开场白，尝试建立信任并引导需求。',
      
      customerProfile: {
        name: '张老师',
        avatar: 'https://picsum.photos/seed/teacher/100/100',
        age: '55岁',
        occupation: '退休教师',
        personality: '谨慎保守，注重资金安全',
        painPoints: ['近期股市亏损', '担心资金贬值', '对理财产品不了解'],
        goals: ['资产保值增值', '保证本金安全', '获得稳定收益']
      },
      
      scenarioBackground: '客户张老师是一位退休教师，近期因股市波动导致部分投资亏损，对风险产生恐惧。目前手上有50万定期存款到期，希望寻找更稳健的理财方式，但又担心收益太低无法跑赢通胀。',
      
      objectives: [
        '建立客户信任，缓解投资焦虑',
        '准确识别客户风险偏好和投资目标',
        '推荐合适的R2级稳健型理财产品',
        '处理客户对收益率和流动性的异议'
      ],
      
      recommendedAnswers: [
        "您好，张老师。看到您最近对股市波动比较关注，我非常理解您的心情。很多像您这样的客户都在寻找更稳健的投资方式...",
        "张老师，理财的首要原则是资产配置。针对您的情况，我们有一些R2级的稳健型理财产品，历史业绩比较稳定...",
        "最近市场确实波动较大，但对于退休资金来说，安全性始终是第一位的。我们的这款理财产品...",
      ],
      
      keyPhrases: [
        'R2级理财产品 - 风险较低，适合保守型投资者',
        '业绩比较基准 - 非承诺收益，仅供参考',
        '风险测评 - 购买前必须完成',
        '资产配置 - 分散投资，降低风险'
      ],
      
      abilityDimensions: [
        { name: '开场能力', weight: 15, description: '破冰成功率、首句话术规范性' },
        { name: '需求挖掘', weight: 20, description: '提问质量、信息获取完整度' },
        { name: '产品讲解', weight: 20, description: '卖点传达清晰度、专业度' },
        { name: '异议处理', weight: 25, description: '应对策略、转化率' },
        { name: '成交推进', weight: 15, description: '关单技巧、行动承诺获取' },
        { name: '情绪管理', weight: 5, description: '语气稳定性、压力应对' }
      ],
      
      mockResponses: [
        {
          content: '您说得很有道理，我确实对股市有些担心。那您说的这个稳健型理财，收益率大概有多少呢？',
          feedback: '很好的开场！您成功建立了同理心，并引导了客户需求。建议接下来详细介绍产品特点，并强调风险控制。',
          stage: '需求挖掘'
        },
        {
          content: '4.5%的收益听起来不错，比存款高多了。那这个产品有期限吗？我随时能取出来吗？',
          feedback: '客户表现出兴趣，这是很好的信号。建议清晰说明产品期限和流动性，避免过度承诺。',
          stage: '产品介绍'
        },
        {
          content: '我明白了。那我现在需要做什么手续呢？需要准备什么材料？',
          feedback: '客户已经进入成交阶段！建议引导客户进行风险评估，并准备相关材料清单。',
          stage: '成交推进'
        }
      ],
      
      stages: [
        { 
          name: '破冰', 
          description: '建立信任，获得对话机会', 
          successCriteria: '客户愿意继续交流',
          recommendedAnswers: [
            "您好，张老师。看到您最近对股市波动比较关注，我非常理解您的心情。很多像您这样的客户都在寻找更稳健的投资方式...",
            "张老师，理财的首要原则是资产配置。针对您的情况，我们有一些R2级的稳健型理财产品，历史业绩比较稳定...",
            "最近市场确实波动较大，但对于退休资金来说，安全性始终是第一位的。我们的这款理财产品..."
          ]
        },
        { 
          name: '需求挖掘', 
          description: '了解客户财务状况和理财目标', 
          successCriteria: '获取至少2个关键信息',
          recommendedAnswers: [
            "张老师，除了这50万，您还有其他投资吗？比如存款、基金或者保险？",
            "您之前提到过股市亏损，大概损失了多少比例？这对您的心理影响大吗？",
            "您这笔资金大概什么时候会用到？是短期备用还是长期养老？"
          ]
        },
        { 
          name: '价值传递', 
          description: '介绍产品优势，匹配客户需求', 
          successCriteria: '客户表现出兴趣',
          recommendedAnswers: [
            "根据您的情况，我推荐这款R2级理财产品，预期年化收益4.5%，主要投资于国债和优质企业债...",
            "这款产品最大的优势是稳健，过去5年每年都实现了正收益，而且流动性好，T+1就能赎回...",
            "您担心的收益问题，我可以给您看看历史业绩，同时提醒您业绩比较基准不代表承诺收益..."
          ]
        },
        { 
          name: '成交推进', 
          description: '获取客户联系方式/预约面谈', 
          successCriteria: '客户同意下一步行动',
          recommendedAnswers: [
            "张老师，如果您感兴趣，我可以帮您预约一次风险评估，大概10分钟就能完成...",
            "您看明天上午或者下午，哪个时间方便来网点详细了解一下？",
            "这是我的名片，您有任何问题随时联系我。我们先把风险评估做了，这样您就能购买了..."
          ]
        }
      ]
    }
  },
  
  {
    id: 'complaint-handling',
    title: '客服投诉处理',
    desc: '面对愤怒客户，练习情绪安抚与问题解决方案。',
    type: '客服类',
    level: '高级',
    category: 'service',
    duration: '20-30分钟',
    participants: 2156,
    rating: 4.9,
    tags: ['情绪管理', '问题解决', '服务意识'],
    training: {
      openingMessage: '您好！我是您的 AI 陪练教练。今天我们将进行"客服投诉处理"实战模拟。\n\n**当前场景：** 您接到一位愤怒客户的电话，他因信用卡被莫名扣款5000元而情绪激动，要求立即退款并投诉。\n\n请开始您的应对，首先安抚客户情绪。',
      
      customerProfile: {
        name: '李先生',
        avatar: 'https://picsum.photos/seed/angry/100/100',
        age: '42岁',
        occupation: '企业中层管理',
        personality: '急躁易怒，维权意识强',
        painPoints: ['信用卡被莫名扣款', '多次致电未解决', '对银行失去信任'],
        goals: ['立即退款', '得到合理解释', '银行道歉']
      },
      
      scenarioBackground: '客户李先生发现信用卡被扣款5000元，经查询是一笔他从未授权的自动续费服务。客户已多次致电客服但问题未解决，情绪非常激动，威胁要投诉到银保监会和媒体。',
      
      objectives: [
        '快速安抚客户情绪，建立沟通基础',
        '准确识别问题原因和扣款来源',
        '提供明确的解决方案和时间节点',
        '恢复客户对银行的信任'
      ],
      
      recommendedAnswers: [
        "李先生，我非常理解您现在的心情。换作是我发现账户被莫名扣款，也会非常着急和生气。请您放心，这个问题我一定帮您查清楚...",
        "首先我为给您带来的困扰深表歉意。让我马上为您查询这笔扣款的具体情况，请您提供一下卡号后四位...",
        "感谢您的耐心。经过查询，这笔扣款是XX服务的自动续费。我现在就为您申请退款，预计3个工作日内到账...",
      ],
      
      keyPhrases: [
        '先处理情绪，再处理问题',
        '我理解您的感受',
        '这个问题我一定帮您解决',
        '给您带来的不便深表歉意'
      ],
      
      abilityDimensions: [
        { name: '情绪安抚', weight: 30, description: '同理心表达、情绪降温能力' },
        { name: '问题诊断', weight: 20, description: '快速定位问题、信息收集' },
        { name: '解决方案', weight: 25, description: '方案可行性、时效承诺' },
        { name: '沟通技巧', weight: 15, description: '语气语调、表达清晰度' },
        { name: '服务闭环', weight: 10, description: '跟进确认、满意度回访' }
      ],
      
      mockResponses: [
        {
          content: '你们银行太不负责任了！我根本没授权这笔扣款，你们这是盗窃！我要投诉到银保监会！',
          feedback: '客户情绪非常激动。建议首先真诚道歉，表达理解，然后立即承诺解决问题。不要辩解或推卸责任。',
          stage: '情绪安抚'
        },
        {
          content: '我已经打过三次电话了，每次都说在处理，结果到现在还没解决！你们到底行不行？',
          feedback: '客户对处理进度不满。建议承认之前的不足，给出明确的时间节点，并提供临时解决方案。',
          stage: '进度说明'
        },
        {
          content: '好吧，我就再信你们一次。如果3天内没到账，我一定投诉到底！',
          feedback: '客户态度有所软化，但仍存疑虑。建议再次确认承诺，留下联系方式，并主动提出后续跟进。',
          stage: '信任重建'
        }
      ],
      
      stages: [
        { name: '情绪安抚', description: '平息客户怒火，建立沟通', successCriteria: '客户愿意说明问题' },
        { name: '问题诊断', description: '查询核实，定位原因', successCriteria: '明确问题根源' },
        { name: '方案提供', description: '给出解决方案和时间', successCriteria: '客户接受方案' },
        { name: '信任重建', description: '跟进确认，恢复关系', successCriteria: '客户满意度提升' }
      ]
    }
  },
  
  {
    id: 'insurance-consult',
    title: '保险产品咨询',
    desc: '解答客户关于保险产品的各类问题，提升专业知识和解答能力。',
    type: '咨询类',
    level: '初级',
    category: 'insurance',
    duration: '10-15分钟',
    participants: 876,
    rating: 4.6,
    tags: ['保险知识', '需求分析', '专业解答'],
    training: {
      openingMessage: '您好！我是您的 AI 陪练教练。今天我们将进行"保险产品咨询"实战模拟。\n\n**当前场景：** 一位30岁的年轻妈妈想为宝宝购买重疾险，但对保险条款和理赔流程不太了解，希望获得专业建议。\n\n请开始您的咨询，了解客户需求并提供专业建议。',
      
      customerProfile: {
        name: '王女士',
        avatar: 'https://picsum.photos/seed/mother/100/100',
        age: '30岁',
        occupation: '全职妈妈',
        personality: '细心谨慎，为孩子着想',
        painPoints: ['对保险不了解', '担心理赔困难', '预算有限'],
        goals: ['给孩子全面保障', '了解理赔流程', '控制预算在5000元/年']
      },
      
      scenarioBackground: '王女士是一位全职妈妈，宝宝刚满1岁。她意识到需要为孩子购买保险，但面对市面上众多的保险产品感到困惑。她希望了解重疾险、医疗险、意外险的区别，以及如何选择适合自己家庭的产品。',
      
      objectives: [
        '了解客户家庭情况和保障需求',
        '清晰解释不同保险产品的功能和区别',
        '根据预算推荐合适的保险组合',
        '说明理赔流程和注意事项'
      ],
      
      recommendedAnswers: [
        "王女士您好，为宝宝规划保险是非常明智的决定。让我先了解一下您家庭的基本情况和保障需求...",
        "针对1岁宝宝，我建议考虑'重疾险+医疗险+意外险'的组合。重疾险主要解决大病风险，医疗险覆盖住院费用...",
        "关于理赔，我们支持线上报案，资料齐全的话一般3-5个工作日就能到账。让我详细为您介绍一下流程...",
      ],
      
      keyPhrases: [
        '重疾险 - 确诊即赔，解决大病风险',
        '医疗险 - 报销住院费用，补充社保',
        '犹豫期 - 15天内可无条件退保',
        '健康告知 - 投保时必须如实告知'
      ],
      
      abilityDimensions: [
        { name: '需求分析', weight: 25, description: '家庭情况了解、需求识别' },
        { name: '产品讲解', weight: 25, description: '条款解释、产品对比' },
        { name: '方案设计', weight: 20, description: '组合搭配、预算控制' },
        { name: '专业度', weight: 20, description: '知识准确性、行业规范' },
        { name: '亲和力', weight: 10, description: '沟通态度、耐心程度' }
      ],
      
      mockResponses: [
        {
          content: '我听说保险理赔很难，很多都不赔，是真的吗？',
          feedback: '客户对理赔有疑虑。建议用数据和案例说明理赔率，强调如实告知的重要性，消除客户顾虑。',
          stage: '疑虑消除'
        },
        {
          content: '那如果我现在买了，过两年想换更好的产品可以吗？',
          feedback: '客户关心灵活性。建议说明犹豫期政策，以及退保和加保的规则，帮助客户做出决策。',
          stage: '政策说明'
        },
        {
          content: '好的，我觉得这个方案挺适合我的。那我需要提供什么材料呢？',
          feedback: '客户已接受方案。建议清晰列出投保所需材料，说明健康告知的重要性，并协助完成投保流程。',
          stage: '成交推进'
        }
      ],
      
      stages: [
        { name: '需求了解', description: '了解家庭情况和保障需求', successCriteria: '明确保障目标' },
        { name: '产品介绍', description: '解释不同保险功能和区别', successCriteria: '客户理解产品' },
        { name: '方案推荐', description: '根据预算推荐合适组合', successCriteria: '客户认可方案' },
        { name: '投保协助', description: '协助完成投保流程', successCriteria: '成功投保' }
      ]
    }
  },
  
  {
    id: 'credit-card-sales',
    title: '信用卡推销',
    desc: '学习信用卡产品的特点和优势，掌握电话销售技巧和话术。',
    type: '销售类',
    level: '初级',
    category: 'card',
    duration: '10-15分钟',
    participants: 654,
    rating: 4.5,
    tags: ['产品知识', '销售技巧', '话术运用'],
    training: {
      openingMessage: '您好！我是您的 AI 陪练教练。今天我们将进行"信用卡推销"实战模拟。\n\n**当前场景：** 您正在电话拜访一位经常使用借记卡消费的白领客户，希望推荐我行新推出的白金信用卡。\n\n请在30秒内完成开场，引起客户兴趣。',
      
      customerProfile: {
        name: '陈先生',
        avatar: 'https://picsum.photos/seed/office/100/100',
        age: '28岁',
        occupation: '互联网公司产品经理',
        personality: '理性务实，注重性价比',
        painPoints: ['经常出差', '消费较多但无积分', '担心信用卡年费'],
        goals: ['获得出行便利', '享受消费优惠', '建立信用记录']
      },
      
      scenarioBackground: '陈先生是一位互联网公司的产品经理，月收入15000元，经常出差。他习惯使用借记卡消费，对信用卡持谨慎态度，担心年费和逾期问题。需要让他了解信用卡的优势和便利。',
      
      objectives: [
        '在30秒内引起客户兴趣，避免被挂断',
        '挖掘客户消费习惯和痛点',
        '突出白金卡的出行和消费权益',
        '处理客户对年费和安全的顾虑'
      ],
      
      recommendedAnswers: [
        "陈先生您好，我是XX银行信用卡中心的。注意到您是我们银行的优质客户，今天特意为您推荐一款非常适合您这种经常出差的白领的信用卡...",
        "我们的白金卡有机场贵宾厅、酒店升级等权益，一年下来能帮您省几千块。而且首年免年费，消费满12次就免次年年费...",
        "您现在用借记卡消费，钱一样要花，但用信用卡还能享受50天免息期和各种优惠，相当于白送您一笔流动资金...",
      ],
      
      keyPhrases: [
        '50天免息期 - 相当于白送流动资金',
        '首年免年费 - 消费12次免次年',
        '机场贵宾厅 - 出差人士的刚需',
        '积分兑换 - 消费越多回报越多'
      ],
      
      abilityDimensions: [
        { name: '开场能力', weight: 25, description: '30秒吸引注意力' },
        { name: '需求挖掘', weight: 20, description: '消费习惯了解' },
        { name: '产品卖点', weight: 25, description: '权益介绍清晰度' },
        { name: '异议处理', weight: 20, description: '年费、安全顾虑' },
        { name: '促成技巧', weight: 10, description: '关单能力' }
      ],
      
      mockResponses: [
        {
          content: '我不需要信用卡，我用借记卡挺好的。',
          feedback: '客户直接拒绝。建议不要放弃，快速抛出一个能打动他的权益（如机场贵宾厅），引起兴趣后再深入。',
          stage: '开场破冰'
        },
        {
          content: '年费多少？我可不想被坑。',
          feedback: '客户关心费用。建议清晰说明年费政策，强调免年费条件，并计算实际收益，让客户觉得划算。',
          stage: '费用说明'
        },
        {
          content: '听起来还不错，那怎么申请呢？',
          feedback: '客户已产生兴趣。建议简化申请流程说明，强调线上申请的便利性，并承诺快速审批。',
          stage: '促成申请'
        }
      ],
      
      stages: [
        { name: '开场破冰', description: '30秒吸引注意力', successCriteria: '客户未挂断' },
        { name: '需求挖掘', description: '了解消费习惯', successCriteria: '找到痛点' },
        { name: '权益介绍', description: '突出产品优势', successCriteria: '客户感兴趣' },
        { name: '促成申请', description: '引导完成申请', successCriteria: '提交申请' }
      ]
    }
  },
  
  {
    id: 'loan-consult',
    title: '贷款业务咨询',
    desc: '解答客户关于贷款利率、还款方式、申请流程等问题。',
    type: '咨询类',
    level: '中级',
    category: 'finance',
    duration: '15-20分钟',
    participants: 1432,
    rating: 4.7,
    tags: ['贷款产品知识', '风险评估', '客户沟通'],
    training: {
      openingMessage: '您好！我是您的 AI 陪练教练。今天我们将进行"贷款业务咨询"实战模拟。\n\n**当前场景：** 一对年轻夫妻准备购买首套房，对房贷政策和还款方式不太了解，前来咨询。\n\n请开始您的咨询，了解客户需求并提供专业建议。',
      
      customerProfile: {
        name: '赵先生夫妇',
        avatar: 'https://picsum.photos/seed/couple/100/100',
        age: '30岁/28岁',
        occupation: 'IT工程师/教师',
        personality: '谨慎理性，注重性价比',
        painPoints: ['首付压力大', '不了解贷款政策', '担心还款压力'],
        goals: ['获得最优利率', '选择合适还款方式', '减轻还款压力']
      },
      
      scenarioBackground: '赵先生夫妇准备购买一套总价300万的房子，首付100万，需要贷款200万。两人月收入合计25000元，希望了解当前房贷政策、利率水平、还款方式选择等问题。',
      
      objectives: [
        '了解客户购房情况和资金需求',
        '解释当前房贷政策和利率',
        '对比等额本息和等额本金的区别',
        '评估还款能力，给出合理建议'
      ],
      
      recommendedAnswers: [
        "赵先生您好，恭喜您准备购房！让我先了解一下您的具体情况，包括房屋总价、首付比例、贷款金额等，这样我能给您更准确的建议...",
        "目前首套房贷款利率是LPR+基点，大概在4.2%左右。以您贷款200万30年计算，月供大概在9800元左右...",
        "关于还款方式，等额本息每月还款固定，适合收入稳定的家庭；等额本金前期还款多但总利息少。根据您的情况，我建议...",
      ],
      
      keyPhrases: [
        'LPR利率 - 贷款市场报价利率',
        '等额本息 - 每月还款固定',
        '等额本金 - 前期还款多，总利息少',
        '月供收入比 - 建议不超过50%'
      ],
      
      abilityDimensions: [
        { name: '政策解读', weight: 25, description: '房贷政策、利率说明' },
        { name: '方案设计', weight: 25, description: '还款方式、期限选择' },
        { name: '风险评估', weight: 20, description: '还款能力评估' },
        { name: '专业度', weight: 20, description: '计算准确性、流程熟悉度' },
        { name: '服务意识', weight: 10, description: '耐心解答、主动跟进' }
      ],
      
      mockResponses: [
        {
          content: '月供9800元，那我们每个月还能剩多少钱生活？会不会压力太大了？',
          feedback: '客户担心还款压力。建议计算家庭收支，说明月供收入比在安全范围内，并提供一些节省开支的建议。',
          stage: '压力评估'
        },
        {
          content: '等额本金和等额本息差别大吗？哪种更划算？',
          feedback: '客户关心还款方式选择。建议用具体数字对比两种方式的总利息和月供差异，根据客户收入特点推荐合适方案。',
          stage: '方案对比'
        },
        {
          content: '好的，我们决定贷款了。需要准备什么材料？多久能批下来？',
          feedback: '客户已决定贷款。建议清晰列出材料清单，说明审批流程和时间，并承诺协助准备材料。',
          stage: '申请协助'
        }
      ],
      
      stages: [
        { name: '需求了解', description: '了解购房情况和资金需求', successCriteria: '明确贷款金额' },
        { name: '政策说明', description: '解释利率和还款方式', successCriteria: '客户理解政策' },
        { name: '方案推荐', description: '根据情况推荐最优方案', successCriteria: '客户认可方案' },
        { name: '申请协助', description: '协助准备材料和申请', successCriteria: '提交贷款申请' }
      ]
    }
  },
  
  {
    id: 'vip-service',
    title: 'VIP客户服务',
    desc: '为高净值客户提供专业的金融服务，提升客户满意度和忠诚度。',
    type: '客服类',
    level: '高级',
    category: 'service',
    duration: '25-30分钟',
    participants: 567,
    rating: 4.9,
    tags: ['高端服务意识', '专业素养', '客户关系维护'],
    training: {
      openingMessage: '您好！我是您的 AI 陪练教练。今天我们将进行"VIP客户服务"实战模拟。\n\n**当前场景：** 您正在接待一位资产过亿的私行客户，他对近期的市场波动表示担忧，希望调整资产配置方案。\n\n请开始您的服务，展现专业素养和高端服务意识。',
      
      customerProfile: {
        name: '刘总',
        avatar: 'https://picsum.photos/seed/vip/100/100',
        age: '52岁',
        occupation: '企业家',
        personality: '决策果断，时间宝贵',
        painPoints: ['资产配置不合理', '担心财富缩水', '缺乏专业建议'],
        goals: ['资产保值增值', '家族财富传承', '税务优化']
      },
      
      scenarioBackground: '刘总是一位成功的企业家，在我行资产过亿。近期市场波动让他对现有资产配置产生疑虑，希望获得专业的财富管理建议。他对服务效率和隐私保护要求很高。',
      
      objectives: [
        '展现高端服务礼仪和专业形象',
        '深入了解客户资产配置现状和需求',
        '提供个性化的财富管理建议',
        '建立长期信任关系'
      ],
      
      recommendedAnswers: [
        "刘总您好，非常感谢您抽出宝贵时间。我已经为您准备了专属的资产配置分析报告，让我们先看看您目前的资产分布情况...",
        "针对您提到的市场波动担忧，我建议适当降低权益类资产比例，增加固收+产品和另类投资，这样既能控制风险又能获得稳定收益...",
        "关于家族财富传承，我们可以考虑家族信托和保险组合的方案，既能实现资产隔离，又能优化税务结构...",
      ],
      
      keyPhrases: [
        '资产配置 - 分散投资，降低风险',
        '家族信托 - 财富传承和资产保护',
        '税务优化 - 合法合规降低税负',
        '专属服务 - 一对一私人银行服务'
      ],
      
      abilityDimensions: [
        { name: '服务礼仪', weight: 20, description: '高端服务意识和礼仪' },
        { name: '专业度', weight: 25, description: '财富管理知识、市场分析' },
        { name: '需求洞察', weight: 20, description: '深度挖掘客户需求' },
        { name: '方案设计', weight: 20, description: '个性化资产配置方案' },
        { name: '关系维护', weight: 15, description: '长期关系建立和维护' }
      ],
      
      mockResponses: [
        {
          content: '我最近听说很多理财产品都暴雷了，你们的产品安全吗？',
          feedback: '客户对安全性有顾虑。建议强调银行的风控体系和产品的合规性，提供产品底层资产说明，增强客户信心。',
          stage: '信任建立'
        },
        {
          content: '你们和XX银行比有什么优势？我为什么要把资产放在你们这里？',
          feedback: '客户在比较不同银行。建议突出我行的私行服务特色、专属产品优势和团队专业度，避免贬低竞争对手。',
          stage: '价值展示'
        },
        {
          content: '听起来不错，那就按你说的方案调整吧。我需要签什么文件？',
          feedback: '客户已认可方案。建议准备完整的文件清单，说明每项文件的作用，并安排专属时间协助办理。',
          stage: '方案确认'
        }
      ],
      
      stages: [
        { name: '接待礼仪', description: '展现高端服务形象', successCriteria: '客户感受尊重' },
        { name: '需求分析', description: '深度了解资产和需求', successCriteria: '全面掌握情况' },
        { name: '方案呈现', description: '提供专业建议和方案', successCriteria: '客户认可方案' },
        { name: '执行落地', description: '协助完成资产配置调整', successCriteria: '方案执行完成' }
      ]
    }
  }
];

// 根据ID获取场景配置
export const getScenarioById = (id: string): ScenarioConfig | undefined => {
  return scenarios.find(s => s.id === id);
};

// 根据标题获取场景配置
export const getScenarioByTitle = (title: string): ScenarioConfig | undefined => {
  return scenarios.find(s => s.title === title);
};
