# Plan

## Brief

- 目标读者：有基本 Linux 命令行基础、准备第一次跑通 bulk RNA-seq 分析流程的生物信息学初学者。
- 目标语言：中文，跟随源语言；不需要翻译。
- 文章类型：用户已确认 `tutorial`，因为源材料是从 FASTQ 到 DEG 的上手流程，读者需要按步骤理解工具、命令、参数和验收点。
- 信息保留比例：90%（走 `tutorial` 标配范围，用户已确认）。代码、关键表格、质量阈值、统计解释和常见坑必须保留；可压缩少量重复性的过场句。
- 必须保留的信息：
  - `source/source.md` 1-2 节：RNA-seq 定义、典型应用、FASTQ 四行结构、Phred Q30 解释、整体流程图、关键文件类型表。
  - `source/source.md` 3-4 节：FastQC / MultiQC 安装与运行命令、报告关注点、Trim Galore 双端 / 单端命令、修剪目标和修剪后复查。
  - `source/source.md` 5 节：参考基因组和 GTF 下载、STAR 建索引、STAR 比对、samtools 建索引、比对质量指标表和内存提示。
  - `source/source.md` 6 节：featureCounts 命令、`-p` / `-B` / `-s` 参数含义、strandedness 风险、count matrix 示例。
  - `source/source.md` 7 节：DESeq2 安装、读入 count matrix、构建 sample_info 和 DESeqDataSet、低表达过滤、运行 DESeq2、导出结果、结果列说明、DEG 筛选标准。
  - `source/source.md` 8 节：PCA、火山图、热图、GO / KEGG 富集分析代码与解释。
  - `source/source.md` 9-10 节：生物学重复数表、归一化方法、多重检验、批次效应、链特异性错误、推荐工具汇总和学习资源。
- 可删减的信息：
  - 原目录中的锚点细节可重排为自动 TOC，不必逐字保留原 Markdown 目录。
  - 少量重复的“推荐 / 最常用”表述可合并，避免每节开头节奏重复。
  - 文末“如需扩展”可保留为下一步学习方向，但不需要扩写为新章节。
- 语气：清晰、克制、可操作的中文技术教程；解释术语时照顾初学者，但不弱化命令和参数的准确性。
- 主要观点：
  1. RNA-seq 分析是一条环环相扣的流水线，每一步都要有 QC 或验收指标。
  2. 从 FASTQ 到 DEG 的最小可运行路径是 QC、修剪、比对、计数、差异分析、可视化与注释。
  3. 初学者最应警惕的是重复数不足、strandedness 设置错误、错误使用 RPKM/FPKM 做 DEG、忽略批次效应和只看原始 p-value。
- 阅读目标：读者读完后能理解 bulk RNA-seq 标准分析流程，知道每一步用什么工具、输入输出是什么、如何运行示例命令、如何判断是否可进入下一步。
- 版式宽度：`wide`（用户已确认），因为文章包含多段 Bash / R 代码和多个表格，较宽版式能减少横向滚动。
- TOC：开。教程较长，章节导航有助于读者按步骤定位。
- 配图策略：`none`（用户已确认）。不使用外部 Image，靠正文、表格、代码块和 Raw 图解表达；Raw 不受配图策略影响。
- 封面：开（用户已确认）。构图想法：模板 C 上下分屏，上方为克制标题和元信息，下方用内联 SVG 表现 FASTQ reads 进入流程管线并汇入差异表达结果表，呼应“从 FASTQ 到 DEG”的主线。

## Outline

- Hero：标题保持“RNA-seq 分析入门：从 FASTQ 到差异表达基因”，副标题强调“最小可运行路径、关键命令与验收点”，meta 使用“面向生物信息学初学者 · 更新 2026-05 · 中文教程”。
- Lead：用 1-2 段说明本文不是工具清单，而是一条从原始 reads 到 DEG 结果的可复查流水线。
- Summary：需要。放一个“流程鸟瞰 + 每一步输入输出 + 主要验收点”的摘要，帮助读者先建立全局地图。

### Sections

1. 01 RNA-seq 要回答什么问题
   - 保留信息：RNA-seq 定义、典型应用、FASTQ 四行结构、Phred Q30 解释。
   - 需要的组件：正文、CodeBlock（FASTQ 示例）、Formula（Phred 质量值）、Aside（Q30 直觉）。
   - 是否需要 Raw：是。用一个小型线性图解把“RNA 分子 -> reads -> 基因表达量”串起来，服务概念建立。

2. 02 从 FASTQ 到 DEG 的流水线
   - 保留信息：原流程图、六步路径、关键文件类型表。
   - 需要的组件：正文、Table（关键文件类型）、Raw 流程图。
   - 是否需要 Raw：是。重绘为克制的流程管线，标注每一步的输入 / 输出 / 验收点。

3. 03 第一步：原始数据质控
   - 保留信息：FastQC / MultiQC 作用、安装命令、单样本和多样本命令、报告关注点。
   - 需要的组件：正文、CodeBlock（bash）、Table 或 Checkpoint（报告指标）。
   - 是否需要 Raw：否。用清晰的检查清单即可，避免过度图解。

4. 04 第二步：reads 修剪
   - 保留信息：修剪目标、Trim Galore 安装、双端与单端命令、`--fastqc` 提示、修剪后复查。
   - 需要的组件：正文、CodeBlock（bash）、Aside（修剪前后都要 MultiQC）。
   - 是否需要 Raw：是。小型 before / after 图解，说明 adapter、低质量尾部和过短 reads 被过滤。

5. 05 第三步：比对到参考基因组
   - 保留信息：STAR / HISAT2 选择、参考基因组与 GTF 下载、STAR 建索引、STAR 比对、samtools index、比对质量指标表。
   - 需要的组件：正文、CodeBlock（bash）、Table（比对质量指标）、Aside（人类基因组内存提示）。
   - 是否需要 Raw：是。用参考基因组轨道 + reads 对齐的示意图解释 BAM 的含义。

6. 06 第四步：reads 计数
   - 保留信息：featureCounts / HTSeq-count 作用、featureCounts 命令、`-p` / `-B` / `-s` 参数、strandedness 风险、count matrix 示例。
   - 需要的组件：正文、CodeBlock（bash + matrix）、Aside warning（链特异性）。
   - 是否需要 Raw：是。用“read 落入 gene feature 后变成矩阵单元格”的图解服务理解。

7. 07 第五步：DESeq2 差异表达分析
   - 保留信息：DESeq2 安装、读入 count matrix、构建 `sample_info`、构建 `DESeqDataSet`、低表达过滤、运行 DESeq2、提取结果、导出 CSV、结果列说明、DEG 筛选标准。
   - 需要的组件：正文、CodeBlock（R）、Table（结果列说明）、Formula / Aside（log2FC 与 FDR 直觉）。
   - 是否需要 Raw：是。用一个小型“counts -> normalization -> dispersion -> test -> DEG table”的统计流程图。

8. 08 第六步：可视化与功能注释
   - 保留信息：PCA、火山图、热图、GO / KEGG 富集分析代码与解释。
   - 需要的组件：正文、CodeBlock（R）、Table 或 Aside（每种图回答的问题）。
   - 是否需要 Raw：是。用简化的 PCA / 火山图 / 热图 / dotplot 四联图作为视觉索引。

9. 09 常见问题：决定结果是否可信
   - 保留信息：重复数建议表、median of ratios、不要用 RPKM/FPKM 做 DEG、多重检验、批次效应、链特异性错误和 RSeQC 命令。
   - 需要的组件：正文、Table（重复数）、Aside warning（高风险错误）、CodeBlock（RSeQC 命令）。
   - 是否需要 Raw：是。用“风险雷达 / 决策检查表”突出五个最常见坑。

10. 10 工具地图与下一步学习
   - 保留信息：推荐工具汇总表、学习资源链接、文末小结和扩展方向。
   - 需要的组件：正文、Table（工具汇总）、Link list、Conclusion。
   - 是否需要 Raw：否。表格和结尾路线图足够。

- 结尾方式：Conclusion + 下一步学习方向。收束为“每步结束都检查 QC 指标；日志和官方 vignette 是第一手资料”。

## Theme

- 选定主题：`tufte`（用户已确认）。
- 理由：这是一篇密度较高的技术教程，包含命令、表格、阈值、统计解释和质量指标；`tufte` 的低装饰、数据墨水、发丝线和正文优先风格适合让读者专注于流程和证据。
- 与源材料的冲突：无明显冲突。需要注意避免把教程做成营销式卡片；Raw 只用于解释关键步骤，不喧宾夺主。
- 当前信息密度下的表现建议：正文和代码块为主体，Raw 仅在流程、质量判断、比对、计数、统计检验和结果可视化处点亮关键概念；表格保留原始信息密度，样式克制。

## Assets

- 策略：推荐 `none`。
- 一句话说明：不使用外部图片；本文更适合靠正文、代码、表格和内联 Raw 图解表达，避免泛化的科研插画或库存图削弱可信度。Raw 自由层照常使用，不受 `none` 影响。

## Plan 自查

1. Brief / Outline 自洽：通过。10 个 Section 覆盖源文 1-10 节，推荐 `tutorial` 90% 与“保留代码、表格、阈值、常见坑，压缩过场句”一致。
2. 信息取舍有据：通过。必须保留项逐条指向 `source/source.md` 章节；可删减项仅限原目录锚点、重复过场句和未展开的扩展说明。
3. 没有过度组件化：通过。正文、代码和表格为主体，Aside / Raw 仅服务关键理解或风险提示。
4. Raw / 图片有目的：通过。每个 Raw 都绑定具体学习目标；配图策略为 `none`，不使用外部 Image。
5. 章节序号合理：通过。Outline 使用 01-10 连续编号；第 08 章下可对应 8.1-8.4 子节，序号前缀一致。
