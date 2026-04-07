/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GEMINI_API_KEY?: string;
  readonly VITE_QWEN_API_KEY?: string;
  readonly VITE_QWEN_BASE_URL?: string;
  readonly VITE_PREFERRED_MODEL?: 'gemini' | 'qwen';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}