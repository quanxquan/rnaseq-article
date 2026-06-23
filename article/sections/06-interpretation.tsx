import { Section, Aside, Raw } from "reacticle";
import { Figure } from "./Figure";

const go = new URL("../assets/rnaseq2-go-enrichment.jpg", import.meta.url).href;
const splicingModel = new URL("../assets/rnaseq2-splicing-model.jpg", import.meta.url).href;
const splicingChart = new URL("../assets/rnaseq2-splicing-chart.jpg", import.meta.url).href;

export function SectionInterpretation() {
  return (
    <Section index="06" title="解释层：GO、KEGG 与可变剪接">
      <p>
        差异表达基因表不是终点。真正有生物学意义的问题通常是：这些 genes 是否集中落在某些 biological processes、cellular components、molecular functions 或 KEGG pathways 上？教程使用 goseq 做 GO/KEGG 富集，因为 RNA-seq 中长转录本和高表达转录本更容易被检测为差异表达，标准富集方法可能产生长度偏倚。
      </p>

      <Figure
        src={go}
        alt="GO enrichment graph"
        caption="GO 富集把基因列表压缩成生物学主题。"
        note="goseq 需要两类输入：每个 gene 是否差异表达，以及 gene length，用于校正 RNA-seq 的长度偏倚。"
      />

      <Raw title="从 DEG 表到功能解释">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "var(--ra-space-3)" }}>
          {[
            ["DESeq2", "得到 log2FC、p-value、FDR。"],
            ["Filter", "筛选 padj < 0.05 且 |log2FC| > 1。"],
            ["goseq", "校正长度偏倚并做 GO/KEGG 富集。"],
            ["Pathview", "把 log2FC 叠加到 KEGG pathway 图上。"],
          ].map(([title, body], index) => (
            <div key={title} style={{ borderTop: "1px solid var(--ra-color-border)", paddingTop: "var(--ra-space-3)" }}>
              <span style={{ color: "var(--ra-color-muted)", fontSize: "var(--ra-text-xs)" }}>0{index + 1}</span>
              <strong style={{ display: "block", marginTop: "var(--ra-space-1)" }}>{title}</strong>
              <p style={{ color: "var(--ra-color-muted)", marginBottom: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </Raw>

      <p>
        视频 2 还强调了 RNA-seq 相比 microarray 的另一类优势：可变剪接分析。RNA-seq reads 可以跨越 exon-exon junction，因此能为 exon skipping、alternative 5' splice site、alternative 3' splice site、intron retention 等事件提供证据。microarray 可以做表达层面的很多分析，但很难完整替代这种结构层面的观测。
      </p>

      <Figure
        src={splicingModel}
        alt="可变剪接模式示意"
        caption="可变剪接是 RNA-seq 的结构信息优势。"
        note="当 reads 横跨剪接位点时，表达量之外的 transcript structure 信息开始进入分析。"
      />

      <Figure
        src={splicingChart}
        alt="可变剪接事件统计图"
        caption="剪接事件需要独立的证据标准。"
        note="junction saturation、跨 exon reads 和事件类型统计共同决定剪接结论是否稳健。"
      />

      <Aside tone="warning" label="不要把所有下游图都当作结论">
        PCA、heatmap、GO barplot、KEGG pathway 和 splicing chart 都是证据视图。它们需要回到样本设计、QC、比对质量、重复数和统计阈值中解释。
      </Aside>
    </Section>
  );
}
