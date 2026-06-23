import { Section, Aside, CodeBlock, Formula, Raw } from "reacticle";
import { Figure } from "./Figure";

const principle = new URL("../assets/rnaseq1-principle.jpg", import.meta.url).href;

// One Section per file. In parallel builds a single subagent owns this file and
// must not touch Article.tsx or other section files. See references/section-build.md.
//
// Rules of thumb (references/component-policy.md + raw-policy.md):
//   - Prose is the body. Write paragraphs as <Section> children.
//   - Semantic components (Aside / Quote / Table / RiskList ...) are accents.
//   - Raw is freely used but hand-authored for THIS section, token-driven.
export function SectionOpening() {
  return (
    <Section index="01" title="先把 RNA-seq 看成一条证据链">
      <p>
        RNA-seq，也就是 RNA 测序，是对细胞或组织中的 RNA 分子进行高通量测序的技术。它的直接目标，是在全基因组范围内定量每个基因的表达水平；进一步的分析目标，是比较不同条件下哪些基因表达发生了显著变化，并解释这些变化落在哪些功能、通路或剪接事件上。
      </p>
      <p>
        两个课程视频给出了实验端的直觉：提取 mRNA，反转录成 cDNA，片段化、加接头、扩增、上机测序，再把短 reads 回贴到基因或基因组位置上。PDF transcript 则把这条直觉落成 Galaxy 中可执行的流程：FASTQ 质控、Cutadapt 修剪、STAR 比对、featureCounts 计数、DESeq2 差异分析、goseq/Pathview 做功能解释。
      </p>

      <Figure
        src={principle}
        alt="RNA-seq 原理课件：提取 mRNA、转成 cDNA、片段化并测序"
        caption="视频 1 的核心原理图。"
        note="它把 RNA-seq 的抽象概念压缩成一条实验链：RNA 分子先变成可测序的 cDNA 文库，测序 reads 再被用于估计基因表达。"
      />

      <Aside tone="principle" label="先抓住主线">
        RNA-seq 分析不是一次统计检验，而是一条证据链：前一步的实验质量和参数选择，会直接影响后一步的统计可信度。
      </Aside>

      <Raw title="从 RNA 分子到表达矩阵的最短直觉">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: "var(--ra-space-3, 0.75rem)",
            alignItems: "stretch",
          }}
        >
          {[
            ["RNA", "细胞或组织中的转录本"],
            ["Reads", "测序得到的短片段"],
            ["Counts", "每个基因收到多少 reads"],
            ["DEG", "组间显著变化的基因"],
          ].map(([label, body], index) => (
            <div
              key={label}
              style={{
                borderTop: "1px solid var(--ra-color-border)",
                paddingTop: "var(--ra-space-3, 0.75rem)",
                minHeight: "7rem",
                position: "relative",
              }}
            >
              <div
                style={{
                  fontSize: "var(--ra-text-xs)",
                  color: "var(--ra-color-muted)",
                  marginBottom: "var(--ra-space-2, 0.5rem)",
                }}
              >
                0{index + 1}
              </div>
              <strong
                style={{
                  display: "block",
                  fontSize: "var(--ra-text-xl)",
                  lineHeight: 1.1,
                  marginBottom: "var(--ra-space-2, 0.5rem)",
                }}
              >
                {label}
              </strong>
              <span style={{ color: "var(--ra-color-muted)", fontSize: "var(--ra-text-sm)" }}>
                {body}
              </span>
            </div>
          ))}
        </div>
      </Raw>

      <p>
        测序仪下机后，最常见的原始数据是 FASTQ。一个 read 由四行组成：第一行是 read 名称，第二行是碱基序列，第三行是分隔符，第四行是每个碱基对应的质量值。
      </p>

      <CodeBlock
        language="text"
        title="FASTQ 中一个 read 的四行结构"
        code={`@SEQ_ID                          <- read 名称
GATCGGAAGAGCACACGTCTGAAC         <- 碱基序列
+                                <- 分隔符
IIIIIIIIIIIIIIIIIIIIIIII         <- 质量值（Phred 编码）`}
      />

      <p>
        Phred 质量值把测序错误率压缩成一个便于比较的数字。常用公式是：
      </p>

      <Formula tex="Q = -10 \\times \\log_{10}(\\text{错误率})" block caption="Phred 质量值定义" />

      <p>
        在实践中，Q30 常被当作一个容易记住的质量下限：它对应约 0.1% 的碱基错误率。后面的 FastQC 和 MultiQC 会把每个样本的质量分布可视化，让你判断是否需要修剪低质量碱基或接头序列。
      </p>
    </Section>
  );
}
