# First Spread Review

> 无 SubAgent 执行：当前可见的 multi-agent 工具要求“用户明确要求子代理”才可调用；本轮用户未要求子代理。为遵守工具边界，本文件由主 Agent 兜底完成。

## 结论

pass

## 检查范围

- `article/Cover.tsx`
- `article/Article.tsx`
- `article/sections/01-opening.tsx`
- `plan/plan.md`
- `source/source.md`
- 主题：`tufte`
- 浏览器预览：`http://127.0.0.1:5173/`

## 证据

- 构建：`npm run typecheck` 通过；`npm run html` 通过，已生成 `article/article.html`。
- 桌面视口 1280x720：封面存在，封面尺寸约 444 x 592，完整在首屏内；页面包含标题、目录、Hero、Lead、Summary 和第 01 节。
- 移动视口 390x844：封面存在，封面尺寸约 374 x 499，完整显示；标题正常换行。
- 控制台：无 error / warning。
- 信息保真：第 01 节保留 RNA-seq 定义、典型应用、FASTQ 四行结构、Phred 质量公式和 Q30 解释。

## 封面检查

- 图文并茂：通过。封面同时有标题、副题、流程标签和内联 SVG 管线 / reads 视觉。
- 主题忠实：通过。颜色、边框、字号、间距均使用 `--ra-*` token 或相对单位；未使用远程图片。
- 内容忠实：通过。视觉主体直接呼应“FASTQ -> QC -> BAM -> Counts -> DESeq2 -> DEG”。
- 比例自适应：通过。桌面和移动端均保持 3:4 书封式题图并完整显示。
- 不与 Hero 重复：通过。封面使用短标题“从 FASTQ 到差异表达基因”，Hero 使用完整教程标题和元信息。

## 首屏与第一节检查

- 首屏像文章，不像 landing page：通过。封面之后是目录、Hero、Lead、Summary 和正文节，不是营销式功能展示。
- 第一节阅读节奏：通过。正文为主体，Aside 和 Raw 只服务概念理解。
- Raw 目的明确：通过。“从 RNA 分子到表达矩阵”的四步图解服务第一节概念建立。
- 版式宽度：通过。`Article toc width="wide"` 与已确认决策一致，适合代码和表格密集教程。
- 移动端可读：通过。代码块内部横向溢出属于代码滚动内容；页面主体和封面未发现整体错位。

## 后续必须注意

- 全篇开发时保持一个 Section 一个文件，`Article.tsx` 只做组装。
- 代码块需要继续保持可复制、完整、无省略号。
- 后续 Raw 不要重复第一节的四格布局，应按每节主题即时设计。
- 每个 Section 完成后仍需按 Section 自检清单检查信息保留和序号自洽。
