import { Section, Aside, CodeBlock, Raw } from "reacticle";
import { Figure } from "./Figure";

const diff = new URL("../assets/rnaseq2-diff-expression.jpg", import.meta.url).href;

export function SectionCountsDeseq() {
  return (
    <Section index="05" title="从 counts 到 DESeq2：不能直接比较原始读数">
      <p>
        一旦有了 BAM，下一步是统计每个注释基因收到多少 reads。PDF 教程提供两条路径：STAR 在 mapping 时直接输出 gene counts，或使用 featureCounts 对 BAM 文件重新计数。教程选择 featureCounts，因为它能更细地控制计数方式，例如最小 mapping quality、paired-end 是否按 fragment 计数、feature 类型和 gene identifier。
      </p>

      <CodeBlock
        language="text"
        title="featureCounts 的核心设置"
        code={`Alignment file: RNA STAR mapped.bam
Specify strand information: Unstranded
Gene annotation file: Drosophila_melanogaster.BDGP6.32.109_UCSC.gtf.gz
GFF feature type filter: exon
GFF gene identifier: gene_id
Output format: Gene-ID + read-count
Paired-end: count read pairs as one fragment
Minimum mapping quality per read: 10`}
      />

      <p>
        原始 counts 不能直接拿来比较。样本测序深度不同，基因长度不同，文库组成也可能不同。PDF 用一个例子说明：如果某个样本中一个基因极高表达，即使总 library size 相同，其他基因的 reads 分配也会被动改变；这不代表那些基因都真实差异表达。
      </p>

      <Raw title="为什么 DESeq2 不等同于 TPM/RPKM">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "var(--ra-space-3)",
          }}
        >
          {[
            ["测序深度", "样本 reads 总量不同，raw counts 会整体抬高或降低。"],
            ["文库组成", "少数高表达基因会改变其他基因的相对计数空间。"],
            ["重复变异", "差异表达需要估计 biological variance，而不是只看两列数值。"],
          ].map(([title, body]) => (
            <div key={title} style={{ borderTop: "1px solid var(--ra-color-border)", paddingTop: "var(--ra-space-3)" }}>
              <strong>{title}</strong>
              <p style={{ color: "var(--ra-color-muted)", marginBottom: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </Raw>

      <p>
        DESeq2 接收多个样本的 count files，合并为一个 genes × samples 的矩阵，并对 sequencing depth 和 library composition 做标准化。它不需要为了组间比较再按 gene length 标准化，因为比较的是同一个 gene 在不同样本组中的 counts。它还会利用 biological replicates 估计离散度和表达差异显著性。
      </p>

      <Figure
        src={diff}
        alt="差异表达分析柱状图"
        caption="差异表达分析之后才进入解释。"
        note="视频 2 展示了根据显著性和变化幅度筛选差异基因，再进入 GO、pathway 或剪接分析的思路。"
      />

      <Aside tone="principle" label="教程中的 DESeq2 设计">
        primary factor 是 Treatment：treated vs untreated；secondary factor 是 Sequencing：paired-end vs single-end。多因子设计的价值是评估 treatment 时同时控制已知技术因素。
      </Aside>
    </Section>
  );
}
