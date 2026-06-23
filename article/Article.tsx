import { Article, Hero, Lead, Raw, Summary } from "reacticle";
import { SectionOpening } from "./sections/01-opening";
import { SectionExperiment } from "./sections/02-experiment";
import { SectionQualityControl } from "./sections/03-qc";
import { SectionReferenceWorkflow } from "./sections/04-reference-workflow";
import { SectionCountsDeseq } from "./sections/05-counts-deseq";
import { SectionInterpretation } from "./sections/06-interpretation";
import { SectionTakeaways } from "./sections/07-takeaways";

// Article.tsx is the ASSEMBLER, owned by the main agent. It imports and orders
// Section components — it must NOT contain Section bodies inline.
//
// 铁律：每个 Section 是独立组件文件（article/sections/NN-*.tsx），坚决不允许把
// 多个 Section 直接写进这里。这样多个 Agent 才能并行各写一个 section 文件，主 Agent
// 在这里负责合并与稳定性。详见 references/section-build.md。
//
// width (narrow/regular/wide/full) + toc 在 Plan Checkpoint 确认，与主题解耦
// （见 references/layout.md）。
export function ArticleDoc() {
  return (
    <Article toc width="wide">
      <Hero
        eyebrow="RNA-seq integrated notes"
        title="RNA-seq 从实验到解释：两节视频与 Galaxy 教程合读"
        subtitle="把课程视频中的实验直觉、关键画格和 Reference-based RNA-Seq transcript 串成一条可执行的分析路径。"
        meta={[
          { label: "素材", value: "2 个视频 + 1 份 PDF transcript" },
          { label: "主题", value: "RNA-seq 实验与参考基因组分析" },
          { label: "输出", value: "含关键画格的单文件 HTML" },
        ]}
      />
      <Lead>
        本文把三份材料合成一张学习地图：视频 1 解释 RNA-seq 原理、实验设计、建库和基础 QC；视频 2 进入比对后样品分析、差异表达、GO/pathway 和可变剪接；PDF transcript 则把这些概念落实到 Galaxy 中的 Reference-based RNA-Seq hands-on 工作流。
      </Lead>

      <Summary
        title="读完先带走这五件事"
        points={[
          "RNA-seq 的信息优势来自测序：它比 microarray 更适合低 RNA 量、单碱基分辨率、剪接形式、新基因发现和大动态范围场景。",
          "实验端决定问题边界：mRNA 建库、片段长度、链特异性和是否做小 RNA，都必须在上机前想清楚。",
          "样品分析先回答“数据可不可用”：FASTQ 质量、adapter、唯一比对率、区域分布、gene body coverage 和 junction saturation 都是闸门。",
          "reference-based 分析的骨架是 Falco/MultiQC、Cutadapt、STAR、featureCounts、DESeq2、goseq 和 Pathview。",
          "差异表达表只是中间产物；最终解释要回到 GO/KEGG、通路图、可变剪接和实验设计本身。",
        ]}
      />

      <SectionOpening />
      <SectionExperiment />
      <SectionQualityControl />
      <SectionReferenceWorkflow />
      <SectionCountsDeseq />
      <SectionInterpretation />
      <SectionTakeaways />

      {/*
        ─── Colophon ───
        每篇 Beautiful Article 必须保留这一段，位置在 </Article> 之前、所有 Section /
        Conclusion 之后。它是文章的"印记"，告诉读者文章是用什么工作流生成的。

        约束：
          • 不要删除。不要移到 Hero 旁边或浮动到角落。
          • 文本格式固定：Made with beautiful-article（带链接到 github 仓库）· <主题> theme
          • 主题名（下方 tufte 占位）由 scaffold 写入；切换主题时同步更新这里和
            main.tsx 的 <ThemeProvider theme="...">。
          • 样式只能用 --ra-* token，跟随主题自适应；保持低对比、小字、居中。
      */}
      <Raw title="">
        <footer
          style={{
            marginTop: "var(--ra-space-7, 3rem)",
            paddingTop: "var(--ra-space-4, 1rem)",
            borderTop: "1px solid var(--ra-color-border, currentColor)",
            color: "var(--ra-color-muted, inherit)",
            fontSize: "var(--ra-text-xs, 0.78rem)",
            textAlign: "center",
            letterSpacing: "0.02em",
            opacity: 0.85,
          }}
        >
          Made with{" "}
          <a
            href="https://github.com/ConardLi/garden-skills"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "inherit",
              textDecoration: "underline",
              textUnderlineOffset: "0.2em",
            }}
          >
            beautiful-article
          </a>{" "}
          · tufte theme
        </footer>
      </Raw>
    </Article>
  );
}
