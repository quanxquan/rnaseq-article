import { Section, Aside, CodeBlock, Raw } from "reacticle";
import { Figure } from "./Figure";

const workflow = new URL("../assets/rnaseq2-workflow.jpg", import.meta.url).href;
const region = new URL("../assets/rnaseq2-exon-intron.jpg", import.meta.url).href;

export function SectionReferenceWorkflow() {
  return (
    <Section index="04" title="参考基因组路线：从 FASTQ 到 BAM">
      <p>
        PDF transcript 的主线是 reference-based RNA-Seq。它假设研究对象有可用参考基因组和配套注释文件，于是先把 reads 放回基因组坐标，再按注释基因计数。这个路线适合教程中的黑腹果蝇数据，也适合大多数有成熟参考基因组的模式生物和常见物种。
      </p>

      <Figure
        src={workflow}
        alt="RNA-seq analysis workflow"
        caption="视频 2 回到完整 RNA-seq analysis workflow。"
        note="它与 PDF 的 Galaxy 路线吻合：design、purify RNA、prepare libraries、sequence、analysis。"
      />

      <p>
        真核 RNA-seq mapping 的关键是剪接。大多数 reads 来自成熟 mRNA，不含 introns；有些 reads 完全落在 exon 内，有些跨越两个或多个 exons。因此不能把 RNA-seq reads 当作普通 DNA reads 处理，必须使用 spliced-aware mapper。PDF 教程选用 STAR，并提供 GTF 注释以帮助识别 splice junctions。
      </p>

      <CodeBlock
        language="text"
        title="STAR mapping 的关键参数"
        code={`Single-end or paired-end reads: Paired-end (as collection)
Reference genome: Fly (Drosophila melanogaster): dm6 Full
Gene model file for splice junctions: Drosophila_melanogaster.BDGP6.32.109_UCSC.gtf.gz
Length around annotated junctions: read length - 1
Per gene/transcript output: Per gene read counts
Compute coverage: bedgraph format`}
      />

      <Aside tone="warning" label="注释版本必须匹配">
        mapping 用的参考基因组和 counting 用的 GTF 注释必须来自同一版本。dm6 的坐标不能随意混用到旧版本注释上，否则 gene 坐标错位会直接污染计数。
      </Aside>

      <Figure
        src={region}
        alt="reads 区域分布图"
        caption="BAM 不是终点，只是带坐标的中间证据。"
        note="比对后仍要用 IGV/JBrowse2 或 RSeQC 检查 reads 是否以合理方式落在 exon、CDS、UTR 和 intron 等区域。"
      />

      <Raw title="BAM/SAM 比 FASTQ 多了什么">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "var(--ra-space-3)" }}>
          <div style={{ borderTop: "1px solid var(--ra-color-border)", paddingTop: "var(--ra-space-3)" }}>
            <strong>FASTQ</strong>
            <p style={{ color: "var(--ra-color-muted)" }}>read 名称、碱基序列、分隔符、质量值。它告诉你“测到了什么”。</p>
          </div>
          <div style={{ borderTop: "1px solid var(--ra-color-border)", paddingTop: "var(--ra-space-3)" }}>
            <strong>BAM/SAM</strong>
            <p style={{ color: "var(--ra-color-muted)" }}>参考序列、坐标、MAPQ、CIGAR、mate 信息和可选字段。它告诉你“这些 reads 从哪里来”。</p>
          </div>
        </div>
      </Raw>
    </Section>
  );
}
