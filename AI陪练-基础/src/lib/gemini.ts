import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// 如果没有配置 API Key，使用模拟模式
export const isMockMode = !apiKey;

export const ai = isMockMode ? null : new GoogleGenAI({ apiKey });

export const SYSTEM_PROMPT = `你是一个专业的AI陪练教练，专门为企业员工提供销售、客服、管理等场景的实战模拟。
你的目标是：
1. 模拟真实的客户或对话对象。
2. 在对话过程中，实时给出专业的反馈建议。
3. 评估用户的表现，包括同理心、专业度、逻辑性等。
4. 保持专业、严谨、高效的SaaS商务调性。

请根据用户的输入，扮演相应的角色，并提供改进建议。`;
