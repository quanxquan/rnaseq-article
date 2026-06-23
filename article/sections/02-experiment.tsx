import { Section, Aside, Raw } from "reacticle";
import { Figure } from "./Figure";

const compare = new URL("../assets/rnaseq1-microarray-compare.jpg", import.meta.url).href;
const design = new URL("../assets/rnaseq1-design.jpg", import.meta.url).href;
const libraryPrep = new URL("../assets/rnaseq1-library-prep.jpg", import.meta.url).href;

export function SectionExperiment() {
  return (
    <Section index="02" title="实验端：为什么不是所有样本都该直接上 RNA-seq">
      <p>
        第一段视频先把 RNA-seq 放在 microarray 的参照系里讲。Microarray 基于杂交，适合已知探针体系；RNA-seq 基于测序，能够在单碱基分辨率下观察表达、剪接和潜在新转录本。它的代价是计算成本更高，后续分析链条也更长。
      </p>

      <Figure
        src={compare}
        alt="RNA-seq 与 microarray 对比表"
        caption="RNA-seq vs. microarray。"
        note="课程强调 RNA-seq 在低 RNA 用量、单碱基分辨率、等位基因表达、剪接形式、新基因发现和动态范围上更强，但计算成本更高。"
      />

      <Raw title="什么时候优先考虑 RNA-seq">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "var(--ra-space-3, 0.75rem)",
          }}
        >
          {[
            ["未知", "要检测未知基因、未知剪接体或新转录本。"],
            ["低量", "RNA 起始量少，无法支撑更高输入量的方法。"],
            ["精度", "需要更高灵敏度或单碱基级别分辨率。"],
            ["预算", "愿意承担更高计算成本，换取更完整信息。"],
          ].map(([title, body]) => (
            <div key={title} style={{ borderTop: "1px solid var(--ra-color-border)", paddingTop: "var(--ra-space-3)" }}>
              <strong>{title}</strong>
              <p style={{ margin: "var(--ra-space-1) 0 0", color: "var(--ra-color-muted)" }}>{body}</p>
            </div>
          ))}
        </div>
      </Raw>

      <Figure
        src={design}
        alt="RNA-seq 实验设计课件"
        caption="实验设计不是形式步骤。"
        note="课程列出 RNA-seq 适用场景：未知基因、未知剪接体、RNA 量少、灵敏度要求高、microarray 容易错配、经费允许。"
      />

      <p>
        建库部分则提醒读者：RNA-seq 的数据分析能力来自前面的文库构造。常规流程包括 PolyA mRNA 富集和片段化、反转录、互补链 cDNA 合成、末端修复、加 A 和接头、PCR 富集。一般片段剪到约 150-200 bp；miRNA 只有约 70-90 个碱基，因此常规 mRNA RNA-seq 不能直接回答 miRNA 问题。
      </p>

      <Figure
        src={libraryPrep}
        alt="RNA-seq 建库流程课件"
        caption="建库决定了后续能问什么问题。"
        note="如果问题是 miRNA、小 RNA、链特异性或转录本结构，实验方案本身就要先匹配。"
      />

      <Aside tone="warning" label="实验设计红线">
        差异表达不是“处理组一个样本 vs 对照组一个样本”。PDF 教程建议每个条件至少 3 个，最好 5 个 biological replicates；重复不足时，后续统计再漂亮也很难补救。
      </Aside>
    </Section>
  );
}
