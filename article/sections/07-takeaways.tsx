import { Section, Raw } from "reacticle";

export function SectionTakeaways() {
  return (
    <Section index="07" title="把三份材料合成一张操作地图">
      <p>
        两个视频提供了“为什么这样做”的课程骨架：RNA-seq 的原理、实验流程、样品 QC、数据分析、差异表达、GO/pathway 和可变剪接。PDF transcript 提供了“怎么在 Galaxy 中做”的操作细节：导入 FASTQ、Falco/MultiQC、Cutadapt、STAR、IGV/JBrowse2、strandness、featureCounts、DESeq2、goseq 和 Pathview。
      </p>

      <Raw title="最小可信路径">
        <ol
          style={{
            display: "grid",
            gap: "var(--ra-space-2)",
            paddingLeft: "var(--ra-space-5)",
          }}
        >
          {[
            "明确实验设计：条件、重复、文库类型、是否需要链特异性或剪接分析。",
            "检查原始 FASTQ：质量分布、adapter、read length、异常样本。",
            "必要时用 Cutadapt 修剪低质量碱基和接头。",
            "用 STAR 这类 spliced mapper 比对到匹配版本的参考基因组和 GTF 注释。",
            "检查 BAM、唯一比对率、区域分布、gene body coverage 和 junction saturation。",
            "用 featureCounts 或 STAR gene counts 得到每个 gene 的 count 矩阵。",
            "用 DESeq2 建立包含 treatment 和技术因素的设计，筛选 padj 与 log2FC。",
            "用 heatmap/PCA 检查样本层面的结构，再用 goseq/Pathview/剪接分析解释生物学含义。",
          ].map((item) => (
            <li key={item} style={{ paddingLeft: "var(--ra-space-2)" }}>{item}</li>
          ))}
        </ol>
      </Raw>

      <p>
        这条路线的关键不是记住所有工具名字，而是保持每一步的证据边界：FASTQ 说明原始测序质量，BAM 说明 reads 从哪里来，counts 矩阵说明基因层面的观测量，DESeq2 说明组间差异是否超过重复内变异，GO/KEGG/剪接图说明这些差异可能指向什么生物学机制。
      </p>
    </Section>
  );
}
