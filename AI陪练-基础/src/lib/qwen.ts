const apiKey = import.meta.env.VITE_QWEN_API_KEY;
const baseUrl = import.meta.env.VITE_QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';

let apiFailureCount = 0;
const MAX_API_FAILURES = 2;

export const isQwenMockMode = () => !apiKey || apiFailureCount >= MAX_API_FAILURES;

export const resetQwenMockMode = () => {
  apiFailureCount = 0;
};

export const callQwenAPI = async (
  prompt: string,
  model: string = 'qwen-plus'
): Promise<string> => {
  if (isQwenMockMode()) {
    console.warn('通义千问 API 已降级为模拟模式（Key未配置或连续失败）');
    throw new Error('通义千问 API 已降级为模拟模式');
  }

  console.log('调用通义千问 API，模型:', model);
  console.log('API 地址:', `${baseUrl}/chat/completions`);

  try {
    const requestBody = {
      model: model,
      messages: [
        {
          role: 'system',
          content: '你是一个专业的AI陪练教练，专门为企业员工提供销售、客服、管理等场景的实战模拟。'
        },
        {
          role: 'user',
          content: prompt,
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    };

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorText = await response.text();
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.error?.message || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
      } catch (e) {}
      
      if (response.status === 403 || response.status === 401) {
        apiFailureCount++;
        console.error(`通义千问 API 权限错误 (${apiFailureCount}/${MAX_API_FAILURES})，将自动降级为模拟模式`);
        if (apiFailureCount >= MAX_API_FAILURES) {
          console.warn('通义千问 API 连续失败，已自动切换为智能模拟模式');
        }
      }
      
      throw new Error(`通义千问 API 调用失败: ${errorMessage}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('通义千问 API 返回内容为空');
    }

    apiFailureCount = 0;
    return content;
  } catch (error) {
    if (!(error instanceof Error && error.message.includes('降级'))) {
      apiFailureCount++;
      if (apiFailureCount >= MAX_API_FAILURES) {
        console.warn('通义千问 API 连续失败，已自动切换为智能模拟模式');
      }
    }
    console.error('通义千问 API 错误:', error);
    throw error;
  }
};

export const QWEN_SYSTEM_PROMPT = `你是一个专业的AI陪练教练，专门为企业员工提供销售、客服、管理等场景的实战模拟。
你的目标是：
1. 模拟真实的客户或对话对象。
2. 在对话过程中，实时给出专业的反馈建议。
3. 评估用户的表现，包括同理心、专业度、逻辑性等。
4. 保持专业、严谨、高效的SaaS商务调性。

请根据用户的输入，扮演相应的角色，并提供改进建议。`;
