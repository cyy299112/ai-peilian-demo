const apiKey = import.meta.env.VITE_QWEN_API_KEY;
const baseUrl = import.meta.env.VITE_QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';

// 如果没有配置 API Key，使用模拟模式
export const isQwenMockMode = !apiKey;

// 通义千问 API 调用函数（使用 OpenAI 兼容模式）
// 可用模型：qwen-turbo, qwen-plus, qwen-max
// qwen-turbo: 速度快，适合大多数场景
// qwen-plus: 质量更高，但可能需要权限
// qwen-max: 最高质量，需要权限
export const callQwenAPI = async (
  prompt: string,
  model: string = 'qwen-turbo'
): Promise<string> => {
  if (isQwenMockMode) {
    console.warn('通义千问 API Key 未配置，使用模拟模式');
    throw new Error('通义千问 API Key 未配置');
  }

  console.log('调用通义千问 API，模型:', model);
  console.log('API 地址:', `${baseUrl}/chat/completions`);
  console.log('API Key 前10位:', apiKey?.substring(0, 10) + '...');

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
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    };

    console.log('请求体:', JSON.stringify(requestBody, null, 2));

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    console.log('通义千问 API 响应状态:', response.status);

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorText = await response.text();
        console.error('通义千问 API 错误响应文本:', errorText);
        try {
          const errorData = JSON.parse(errorText);
          console.error('通义千问 API 错误数据:', errorData);
          errorMessage = errorData.message || errorData.error?.message || errorMessage;
        } catch (e) {
          console.error('无法解析错误响应为 JSON');
          errorMessage = errorText || errorMessage;
        }
      } catch (e) {
        console.error('无法读取错误响应');
      }
      throw new Error(`通义千问 API 调用失败: ${errorMessage}`);
    }

    const data = await response.json();
    console.log('通义千问 API 响应数据:', data);
    
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('通义千问 API 返回内容为空');
    }
    
    return content;
  } catch (error) {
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
