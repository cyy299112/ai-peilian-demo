# AI 陪练 - 企业能力训练操作系统

一个基于 React + Vite + Tailwind CSS 构建的 AI 陪练应用，用于企业能力训练和模拟练习。

## 🚀 在线预览

访问地址：https://[你的用户名].github.io/ai-peilian-demo/

## 📁 项目结构

```
AI陪练-demo/
├── AI陪练-基础/          # 主要应用代码
│   ├── src/
│   │   ├── components/   # React 组件
│   │   ├── data/         # 数据文件
│   │   └── lib/          # 工具函数
│   ├── dist/             # 构建输出
│   └── package.json
├── .github/workflows/    # GitHub Actions 配置
└── README.md
```

## 🛠️ 本地开发

```bash
# 进入项目目录
cd AI陪练-基础

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 📝 技术栈

- **前端框架**: React 19
- **构建工具**: Vite 6
- **样式**: Tailwind CSS 4
- **UI 组件**: Lucide React
- **AI 集成**: Google Gemini API

## 🚀 部署

本项目使用 GitHub Actions 自动部署到 GitHub Pages。

每次推送到 `main` 分支时，会自动触发构建和部署流程。

## 📄 License

MIT
