import { Section, Aside, Raw } from "reacticle";
import { Figure } from "./Figure";

const sampleWorkflow = new URL("../assets/rnaseq1-sample-analysis-workflow.jpg", import.meta.url).href;
const perBase = new URL("../assets/rnaseq1-qc-per-base.jpg", import.meta.url).href;
const chrStat = new URL("../assets/rnaseq2-chr-stat.jpg", import.meta.url).href;
const exonIntron = new URL("../assets/rnaseq2-exon-intron.jpg", import.meta.url).href;
const junction = new URL("../assets/rnaseq2-junction-saturation.jpg", import.meta.url).href;

export function SectionQualityControl() {
  return (
    <Section index="03" title="样品分析：先判断数据可不可用">
      <p>
        两个视频都把“样品分析”和“数据分析”分开。样品分析回答的是：这批数据能不能用？数据分析回答的是：这批数据能解释什么？这一区分很重要，因为不合格的 reads、污染、错误的参考基因组或异常的区域分布，都会把后续差异表达分析带偏。
      </p>

      <Figure
        src={sampleWorkflow}
        alt="RNA-seq 样品分析与数据分析流程图"
        caption="样品分析是闸门。"
        note="视频将原始数据质控、与参考基因组比对、样本表达量计算和后续差异分析分层处理。"
      />

      <p>
        PDF 教程在 Galaxy 中使用 Falco 生成质量报告，MultiQC 汇总多个样本，Cutadapt 剪去低质量碱基和接头序列。它特别提醒：测序错误可能带来分析偏差；adapter 残留会影响比对率；如果 reads 末端质量差，就应该先修剪，而不是直接进入 mapping。
      </p>

      <Figure
        src={perBase}
        alt="per base quality score distribution"
        caption="每个碱基位置的质量分布。"
        note="视频中的 per_base_quality 图对应 Falco/FastQC 的核心 QC 直觉：read 末端质量下降时，trimming 不是可选装饰。"
      />

      <Raw title="QC 不是只看一张图">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "var(--ra-space-3)" }}>
          {[
            ["序列质量", "per base quality、per sequence quality、adapter 内容。"],
            ["比对质量", "唯一比对率、多重比对率、BAM/SAM 中的 mapping quality。"],
            ["区域分布", "reads 是否主要落在 CDS/exon，gene body coverage 是否均一。"],
          ].map(([title, body]) => (
            <div key={title} style={{ borderLeft: "3px solid var(--ra-color-accent)", paddingLeft: "var(--ra-space-3)" }}>
              <strong>{title}</strong>
              <p style={{ color: "var(--ra-color-muted)", margin: "var(--ra-space-1) 0 0" }}>{body}</p>
            </div>
          ))}
        </div>
      </Raw>

      <Figure
        src={chrStat}
        alt="reads 在染色体上的序列数统计图"
        caption="比对后还要检查 reads 的基因组分布。"
        note="染色体上的 reads 数量分布可以暴露样本异常、参考基因组错误或污染线索。"
      />

      <Figure
        src={exonIntron}
        alt="reads 在 exon intron UTR 等区域的分布饼图"
        caption="区域分布帮助判断文库是否符合预期。"
        note="RNA-seq reads 若大量落在 intron 或非预期区域，可能提示前处理、注释版本或文库类型需要复查。"
      />

      <Figure
        src={junction}
        alt="junction saturation plot"
        caption="junction saturation 评估剪接位点发现是否趋于饱和。"
        note="如果新增 reads 仍不断带来大量新 junction，说明当前测序深度可能还不足以支撑剪接层面的结论。"
      />

      <Aside tone="principle" label="可用性判断">
        PDF 教程给出的经验线是：STAR 唯一比对率约 80% 时可以继续；如果低于约 70%，应排查污染、参考基因组、样本或参数问题。
      </Aside>
    </Section>
  );
}
