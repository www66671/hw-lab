# HW-Lab 部署与跨端云同步指南

> 面向个人的系统化硬件工程学习终端：支持本地离线运行、PWA 手机端安装，以及基于 GitHub 私有 Gist 的零后端跨设备同步。

---

## 1. 本地开发与生产构建

### 环境要求
- **Node.js 18+**（推荐 Node 20 LTS）与配套 `npm`

### 常用命令

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器（支持热更新）
npm run dev

# 3. 执行 TypeScript 严格检查并打包生产静态资源到 dist/
npm run build

# 4. 本地预览生产构建产物（含 PWA Service Worker 验证）
npm run preview
```

---

## 2. 零成本免费部署到公网（手机随时访问）

HW-Lab 是纯前端静态单页应用（数据存储在本地 IndexedDB），无需购买云服务器或数据库，可直接免费托管到以下平台：

### 方案 A：Vercel 一键部署
1. 将本项目代码推送到你的 GitHub 仓库（可设为 Private 私有仓库）。
2. 登录 [Vercel](https://vercel.com/) → **Add New Project** → 导入该 GitHub 仓库。
3. 确认构建配置（Vercel 通常会自动识别 Vite）：
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. 点击 **Deploy**，约 1 分钟即可获得 `https://xxx.vercel.app` 公网地址。

> 也可直接使用 CLI 部署：
> ```bash
> npx vercel --prod
> ```

### 方案 B：Cloudflare Pages 部署（国内访问更稳定）
1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. 选择你的仓库，填写构建设置：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variables**（可选）：`NODE_VERSION = 20`
3. 点击 **Save and Deploy**，部署完成后即可通过 `https://xxx.pages.dev`（或绑定自定义域名）访问。

### 手机端 PWA 安装为独立 App（支持离线使用）
应用内置 `vite-plugin-pwa` Service Worker 缓存，安装到桌面后可全屏运行，**断网状态下仍可离线刷题、阅读 L1–L5 课程与使用计算器/仿真器**：

- **iOS (Safari)**：
  1. 用 Safari 打开部署后的网址。
  2. 点击底部工具栏的 **「分享」** 按钮（方框向上箭头图标）。
  3. 向下滑动并点击 **「添加到主屏幕」** → 确认添加。
- **Android (Chrome / Edge)**：
  1. 用 Chrome 打开部署后的网址。
  2. 点击右上角菜单 `⋮` → 选择 **「安装应用」** 或 **「添加到主屏幕」**。

---

## 3. GitHub Gist 电脑 + 手机无缝同步配置

通过 GitHub 私有 Gist，你可以在零服务器成本的前提下同步：**节点学习进度、SM-2 闪卡记忆曲线、错题本、工程笔记、学习日志与自定义扩展课程**。

### 第一步：申请仅包含 Gist 权限的 Token
登录 GitHub → 右上角头像 **Settings** → 最下方 **Developer settings** → **Personal access tokens**：

- **方式 1：Classic Token（最简便）**
  1. 选择 **Tokens (classic)** → **Generate new token (classic)**。
  2. 填写备注（如 `hw-lab-sync`），设置过期时间。
  3. **仅勾选 `gist`** 权限（无需勾选 repo 等其他任何权限）。
  4. 生成后立即复制 `ghp_...` 开头的 Token。
- **方式 2：Fine-grained Token（更细粒度）**
  1. 选择 **Fine-grained tokens** → **Generate new token**。
  2. 在 **Permissions → Account permissions** 中找到 **Gists**，设置为 **Read and write**。
  3. 生成并复制 `github_pat_...` 开头的 Token。

> **安全说明**：Token 仅保存在当前设备浏览器的本地 IndexedDB 中，不会发送到任何第三方服务器，仅在同步时直接请求 GitHub 官方 API。

### 第二步：双端绑定同步
1. **第一台设备（如电脑）**：
   - 进入应用底部/顶部导航的 **「我的 / 同步」** 页面 → 找到 **GitHub Gist 双向云同步**。
   - 粘贴刚才生成的 Token，**Gist ID 保持留空**。
   - 点击 **「双向智能同步」**，系统会自动创建一个私有 Gist 并自动回填生成的 **Gist ID**（32 位字符串）。
2. **第二台设备（如手机）**：
   - 同样进入 **「我的 / 同步」** → 填入**同一个 Token** 与刚才生成的 **Gist ID**。
   - 点击 **「双向智能同步」**，即可按各条记录最新时间戳智能合并学习进度、闪卡曲线、错题与笔记。

> 日常也可随时使用 **「一键导出完整 JSON 备份」** 下载离线 `.json` 快照作为双保险。

---

## 4. 长期扩展课程库指南

随着硬件工程实战深入，你可以按以下两种方式持续扩充自己的专属知识库：

### 方式一：应用内免改代码导入（推荐日常笔记沉淀）
1. 在应用顶部/左侧进入 **「路线」** → 点击 **「导入 / 新建扩展课程」**。
2. 直接上传本地 `.md` Markdown 文件，或在线编写标题、归属 Stage（L1–L5）与正文内容（支持 LaTeX 公式 `$...$` / `$$...$$` 与代码块）。
3. 导入后立即保存在本地 IndexedDB，支持全局搜索与 GitHub Gist 跨端同步。

### 方式二：源码级结构化扩展（适合新增完整工程模块）
若需内置带有交互式仿真预设、矢量原理图与配套 SM-2 闪卡/题库的标准节点，可按 `src/types/index.ts` 中的 `KnowledgeNode` 接口定义进行扩展：

1. **新增课程节点**：在 `src/data/curriculum/` 对应的 `stage1.ts` ~ `stage5.ts` 中追加符合 `KnowledgeNode` 类型的对象，并在 `src/types/index.ts` 的 `NodeId` 联合类型与对应 `STAGE_X_META.nodeIds` 中注册节点 ID。
2. **补充配套题库**：在 `src/data/quizzes/` 中添加关联该 `nodeId` 的 `QuizQuestion`（支持单选、多选、数值计算、波形分析与故障排查）。
3. **补充原理图与波形**：如需专用 SVG 原理图，可在 `src/components/diagrams/CircuitDiagrams.tsx` 中注册对应的绘制分支，最后运行 `npm run build` 验证类型并重新部署即可。
