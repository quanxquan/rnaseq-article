# RNA-seq 分析入门：从 FASTQ 到差异表达基因

> 作者：面向生物信息学初学者 | 更新：2026-05
>
> 本文覆盖 RNA-seq 数据分析的核心流程，适合有基本 Linux 命令行基础的读者。

---

## 目录

1. [RNA-seq 是什么？为什么要做？](#1-rna-seq-是什么为什么要做)
2. [整体流程概览](#2-整体流程概览)
3. [Step 1：原始数据质控（FastQC / MultiQC）](#3-step-1原始数据质控)
4. [Step 2：reads 修剪（Trim Galore / Trimmomatic）](#4-step-2reads-修剪)
5. [Step 3：比对到参考基因组（STAR / HISAT2）](#5-step-3比对到参考基因组)
6. [Step 4：reads 计数（featureCounts / HTSeq）](#6-step-4reads-计数)
7. [Step 5：差异表达分析（DESeq2 / edgeR）](#7-step-5差异表达分析)
8. [Step 6：结果可视化与功能注释](#8-step-6结果可视化与功能注释)
9. [常见问题与注意事项](#9-常见问题与注意事项)
10. [推荐工具汇总](#10-推荐工具汇总)

---

## 1. RNA-seq 是什么？为什么要做？

**RNA-seq（RNA 测序）** 是对细胞或组织中 RNA 分子进行高通量测序的技术，目的是在全基因组范围内定量每个基因的表达水平。

**典型应用场景：**

- 比较两种条件下（如：处理组 vs. 对照组、患者 vs. 健康人）哪些基因表达量发生了显著变化
- 发现新的转录本或可变剪接事件
- 重建细胞类型特异性的转录组（与 scRNA-seq 结合）

**数据的基本单位：FASTQ 文件**

测序仪下机后产出的原始文件是 FASTQ 格式。每个 read 由四行组成：

```
@SEQ_ID                          ← read 名称
GATCGGAAGAGCACACGTCTGAAC         ← 碱基序列
+                                ← 分隔符
IIIIIIIIIIIIIIIIIIIIIIII         ← 质量值（Phred 编码）
```

Phred 质量值 Q = -10 × log₁₀(错误率)，Q30 代表 0.1% 的碱基错误率，是普遍接受的质量下限。

---

## 2. 整体流程概览

```
原始测序数据
    │
    ▼
[FASTQ 文件]
    │
    ├─① 质量控制（FastQC）
    │      ↓ 发现低质量、接头污染？
    ├─② 读段修剪（Trim Galore）
    │
    ├─③ 比对到参考基因组（STAR / HISAT2）
    │      ↓ 产出 BAM 文件
    ├─④ reads 计数（featureCounts）
    │      ↓ 产出 count matrix
    ├─⑤ 差异表达分析（DESeq2）
    │      ↓ 产出 DEG 列表（log2FC + padj）
    └─⑥ 可视化 + 功能注释（GO / KEGG）
```

**关键文件类型速览：**

| 文件类型 | 说明 |
|---------|------|
| `.fastq.gz` | 原始测序 reads，通常压缩 |
| `.bam` | 比对后的二进制比对文件 |
| `.bam.bai` | BAM 的索引文件 |
| `count_matrix.txt` | 基因 × 样本的表达计数矩阵 |
| `DEG_results.csv` | 差异表达基因结果表 |

---

## 3. Step 1：原始数据质控

### 工具：FastQC + MultiQC

**FastQC** 是最常用的 reads 质控工具，会生成一份 HTML 报告，涵盖：

- 每碱基质量分布（Per base sequence quality）
- GC 含量分布
- 序列重复程度
- 接头序列污染（Adapter content）

```bash
# 安装（conda 环境推荐）
conda install -c bioconda fastqc multiqc

# 对单个样本运行
fastqc sample_R1.fastq.gz sample_R2.fastq.gz -o ./fastqc_results/ -t 4

# 多样本汇总报告
multiqc ./fastqc_results/ -o ./multiqc_report/
```

**看报告时重点关注：**

- ✅ Per base quality：大部分碱基 Q ≥ 28 为合格
- ⚠️ Adapter content 偏高 → 需要修剪步骤
- ⚠️ Sequence duplication 极高 → 可能是 PCR 过扩增，注意 library 质量
- ⚠️ GC content 分布异常 → 可能存在污染

---

## 4. Step 2：reads 修剪

### 工具：Trim Galore（推荐）或 Trimmomatic

修剪的目的是去除：
1. **测序接头（adapter）** — 如果 insert 片段短，接头序列会被测入
2. **低质量碱基** — 通常去除尾部 Q < 20 的碱基
3. **过短 reads** — 通常过滤掉 < 20 bp 的 reads

```bash
# 安装
conda install -c bioconda trim-galore

# 双端测序（Paired-end）
trim_galore \
    --paired \
    --quality 20 \
    --length 20 \
    --cores 4 \
    --fastqc \
    -o ./trimmed/ \
    sample_R1.fastq.gz sample_R2.fastq.gz

# 单端测序（Single-end）
trim_galore \
    --quality 20 \
    --length 20 \
    --fastqc \
    -o ./trimmed/ \
    sample.fastq.gz
```

> **提示：** Trim Galore 内置 FastQC，`--fastqc` 参数会在修剪后自动做一次 QC，省去手动操作。

**修剪后应再次用 MultiQC 确认质量有所提升。**

---

## 5. Step 3：比对到参考基因组

### 工具：STAR（推荐用于有参比对）或 HISAT2

比对（Alignment）是将每条 read 定位到参考基因组上的过程。输出文件为 **BAM 格式**（Binary Alignment Map）。

### 5.1 准备参考基因组和注释文件

从 Ensembl 或 NCBI 下载：

```bash
# 以人类 GRCh38 为例（Ensembl）
wget https://ftp.ensembl.org/pub/release-111/fasta/homo_sapiens/dna/Homo_sapiens.GRCh38.dna.primary_assembly.fa.gz
wget https://ftp.ensembl.org/pub/release-111/gtf/homo_sapiens/Homo_sapiens.GRCh38.111.gtf.gz

gunzip *.gz
```

### 5.2 建立 STAR 索引（只需做一次）

```bash
conda install -c bioconda star

STAR \
    --runMode genomeGenerate \
    --genomeDir ./star_index/ \
    --genomeFastaFiles Homo_sapiens.GRCh38.dna.primary_assembly.fa \
    --sjdbGTFfile Homo_sapiens.GRCh38.111.gtf \
    --sjdbOverhang 99 \          # read 长度 - 1，150bp reads 设 149
    --runThreadN 8
```

> 建立索引需要较大内存（人类基因组约需 32 GB RAM）。如果资源有限，可考虑 HISAT2（索引更小）。

### 5.3 执行比对

```bash
# 双端测序
STAR \
    --runThreadN 8 \
    --genomeDir ./star_index/ \
    --readFilesIn trimmed/sample_R1_trimmed.fq.gz trimmed/sample_R2_trimmed.fq.gz \
    --readFilesCommand zcat \
    --outSAMtype BAM SortedByCoordinate \
    --outSAMattributes NH HI AS NM \
    --outFileNamePrefix ./aligned/sample_ \
    --quantMode GeneCounts               # 顺便输出计数，可选
```

### 5.4 为 BAM 建立索引

```bash
conda install -c bioconda samtools

samtools index ./aligned/sample_Aligned.sortedByCoord.out.bam
```

**评估比对质量：**

| 指标 | 说明 | 参考值 |
|------|------|--------|
| Uniquely mapped reads % | 唯一比对率 | ≥ 75% |
| Multi-mapping reads % | 多点比对率 | 通常 < 10% |
| Unmapped reads % | 未比对率 | < 10% 为佳 |

STAR 日志文件 `*_Log.final.out` 中包含上述统计信息。

---

## 6. Step 4：reads 计数

### 工具：featureCounts（推荐）或 HTSeq-count

计数（Counting）是统计每个基因区域内有多少 reads 落入的过程，产出的是一个 **count matrix**（基因 × 样本矩阵）。

```bash
conda install -c bioconda subread  # featureCounts 包含在 subread 中

featureCounts \
    -T 8 \                          # 线程数
    -p \                            # 双端测序（paired-end）
    -B \                            # 只计双端都比对的 reads
    -s 0 \                          # 链特异性：0=非特异，1=正链，2=反链
    -a Homo_sapiens.GRCh38.111.gtf \
    -o count_matrix.txt \
    aligned/sample1_*.bam aligned/sample2_*.bam aligned/sample3_*.bam
```

> **关于链特异性（strandedness）：** 这是初学者最常踩的坑之一。如果建库时使用了链特异性试剂盒（如 dUTP 法），`-s` 参数必须设置正确，否则计数结果会严重偏差。可用 `RSeQC` 的 `infer_experiment.py` 来判断。

输出的 `count_matrix.txt` 格式（前几行为注释，需跳过）：

```
Geneid   Chr   Start   End   Strand   Length   Sample1   Sample2   Sample3
ENSG...  chr1  11869   14409  +       2541      123       98        145
ENSG...  chr1  29554   31109  +       1555       0         2          1
...
```

---

## 7. Step 5：差异表达分析

### 工具：DESeq2（R 包，推荐）或 edgeR

这一步在 **R 语言环境**中进行。DESeq2 是目前最主流、最被广泛引用的差异表达分析工具。

### 7.1 安装与导入

```r
# 安装（Bioconductor）
if (!require("BiocManager")) install.packages("BiocManager")
BiocManager::install("DESeq2")

library(DESeq2)
library(tidyverse)
```

### 7.2 读入数据并构建 DESeqDataSet

```r
# 读入 count matrix（跳过前 1 行注释）
counts <- read.table("count_matrix.txt",
                     header = TRUE,
                     skip = 1,
                     row.names = 1)

# 只保留样本列（去掉 Chr、Start、End、Strand、Length 这几列元信息）
counts <- counts[, 6:ncol(counts)]

# 构建样本信息（colData）
sample_info <- data.frame(
    row.names = colnames(counts),
    condition = c("control", "control", "control",
                  "treatment", "treatment", "treatment")
)

# 构建 DESeqDataSet 对象
dds <- DESeqDataSetFromMatrix(
    countData = counts,
    colData   = sample_info,
    design    = ~ condition          # 统计模型：按 condition 分组
)
```

### 7.3 过滤低表达基因

```r
# 去除几乎不表达的基因（至少有 10 个 reads 在 >= 3 个样本中）
keep <- rowSums(counts(dds) >= 10) >= 3
dds <- dds[keep, ]
```

### 7.4 运行 DESeq2

```r
dds <- DESeq(dds)   # 自动完成：归一化 → 离散度估计 → 负二项检验
```

### 7.5 提取差异表达结果

```r
res <- results(dds,
               contrast = c("condition", "treatment", "control"),
               alpha = 0.05)

# 查看结果摘要
summary(res)

# 按 padj 排序
res_df <- as.data.frame(res) %>%
    rownames_to_column("gene_id") %>%
    arrange(padj)

# 导出为 CSV
write.csv(res_df, "DEG_results.csv", row.names = FALSE)
```

**结果列说明：**

| 列名 | 含义 |
|------|------|
| `baseMean` | 所有样本的平均表达量（归一化后） |
| `log2FoldChange` | 处理组相对对照组的 log₂ 倍数变化 |
| `lfcSE` | log2FC 的标准误 |
| `stat` | Wald 检验统计量 |
| `pvalue` | 原始 p 值 |
| `padj` | 校正后 p 值（Benjamini-Hochberg FDR 校正） |

**筛选 DEG 的常用标准：**

```r
# 典型 DEG 筛选条件
degs <- res_df %>%
    filter(!is.na(padj),
           padj < 0.05,
           abs(log2FoldChange) > 1)   # 至少 2 倍差异

cat("上调基因数：", sum(degs$log2FoldChange > 0), "\n")
cat("下调基因数：", sum(degs$log2FoldChange < 0), "\n")
```

---

## 8. Step 6：结果可视化与功能注释

### 8.1 主成分分析（PCA）— 检查样本聚类

```r
vsd <- vst(dds, blind = TRUE)   # 方差稳定化转换（VST）
plotPCA(vsd, intgroup = "condition")
```

PCA 图中，同组样本应紧密聚在一起；若某样本明显偏离，需检查该样本数据质量。

### 8.2 火山图（Volcano Plot）

```r
library(ggplot2)

res_df %>%
    mutate(
        significance = case_when(
            padj < 0.05 & log2FoldChange >  1 ~ "Up",
            padj < 0.05 & log2FoldChange < -1 ~ "Down",
            TRUE                               ~ "NS"
        )
    ) %>%
    ggplot(aes(x = log2FoldChange, y = -log10(padj), color = significance)) +
    geom_point(alpha = 0.6, size = 1) +
    scale_color_manual(values = c("Up" = "#E41A1C", "Down" = "#377EB8", "NS" = "grey60")) +
    geom_vline(xintercept = c(-1, 1), linetype = "dashed") +
    geom_hline(yintercept = -log10(0.05), linetype = "dashed") +
    labs(title = "Volcano Plot", x = "log2 Fold Change", y = "-log10(padj)") +
    theme_bw()
```

### 8.3 热图（Heatmap）

```r
library(pheatmap)

top50_genes <- head(degs$gene_id, 50)
mat <- assay(vsd)[top50_genes, ]
mat <- mat - rowMeans(mat)   # Z-score 化

pheatmap(mat,
         annotation_col = sample_info,
         show_rownames   = TRUE,
         show_colnames   = TRUE,
         scale           = "none",
         clustering_distance_rows = "euclidean",
         clustering_distance_cols = "euclidean")
```

### 8.4 GO / KEGG 富集分析

```r
library(clusterProfiler)
library(org.Hs.eg.db)   # 人类注释数据库（小鼠用 org.Mm.eg.db）

# 将 Ensembl ID 转为 Entrez ID
gene_list <- bitr(degs$gene_id,
                  fromType = "ENSEMBL",
                  toType   = "ENTREZID",
                  OrgDb    = org.Hs.eg.db)

# GO 富集
go_result <- enrichGO(gene         = gene_list$ENTREZID,
                      OrgDb        = org.Hs.eg.db,
                      ont          = "BP",        # BP / MF / CC
                      pAdjustMethod = "BH",
                      qvalueCutoff  = 0.05,
                      readable      = TRUE)

dotplot(go_result, showCategory = 20)

# KEGG 通路富集
kegg_result <- enrichKEGG(gene         = gene_list$ENTREZID,
                           organism     = "hsa",   # 人类；小鼠用 "mmu"
                           pAdjustMethod = "BH",
                           qvalueCutoff  = 0.05)

dotplot(kegg_result, showCategory = 20)
```

---

## 9. 常见问题与注意事项

### ① 实验设计：生物学重复数量

| 重复数 | 建议 |
|--------|------|
| n < 3  | 不建议做 DEG 分析，统计功效严重不足 |
| n = 3  | 最低要求，适合初步探索 |
| n ≥ 6  | 检测效果更好，尤其当效应量小时 |

### ② 归一化方法的选择

DESeq2 使用的是 **median of ratios** 归一化方法，对样本间的系统偏差（测序深度差异）有较好的校正。**不要**用 RPKM/FPKM 做差异表达检验，这类方法在基因计数数据上的统计假设不成立。

### ③ 多重检验校正（Multiple Testing）

RNA-seq 同时对数万个基因做检验，5% 显著性水平下预计有大量假阳性。必须使用 **FDR 校正后的 padj**（而非原始 p-value）作为筛选依据。

### ④ 批次效应（Batch Effect）

如果样本在不同时间、不同实验室、不同测序批次采集，可能存在批次效应。可用：
- **PCA 图**初步检查（同批次样本是否聚在一起）
- **ComBat** 或 **limma::removeBatchEffect** 校正
- 在 DESeq2 的 `design` 公式中加入批次变量：`~ batch + condition`

### ⑤ 链特异性设置错误

这是初学者最容易犯的错误。用错 strandedness 参数会导致 80-90% 的基因计数为 0 或极低。可用以下命令推断：

```bash
pip install RSeQC
infer_experiment.py -r genome.bed -i sample.bam
```

---

## 10. 推荐工具汇总

| 步骤 | 工具 | 语言 | 说明 |
|------|------|------|------|
| 质控 | FastQC | Java | 单样本 QC |
| 质控汇总 | MultiQC | Python | 多样本汇总 |
| 修剪 | Trim Galore | Python/Perl | 自动检测接头 |
| 比对 | STAR | C++ | 速度快，支持新颖剪接 |
| 比对 | HISAT2 | C++ | 内存占用更小 |
| 计数 | featureCounts | C | 速度快，功能强 |
| DEG 分析 | DESeq2 | R | 最主流，文档完善 |
| DEG 分析 | edgeR | R | 小样本量时表现好 |
| 富集分析 | clusterProfiler | R | GO/KEGG 一站式 |
| 可视化 | ggplot2 / pheatmap | R | 发表级图形 |

### 推荐学习资源

- **Bioconductor 官方教程：** https://bioconductor.org/packages/DESeq2/
- **HBC Training RNA-seq 教程（英文）：** https://hbctraining.github.io/DGE_workshop/
- **Galaxy Platform：** https://usegalaxy.org （无代码图形界面，适合入门体验）
- **Bioinformatics Data Skills（书籍）：** Vince Buffalo 著，O'Reilly 出版

---

> **小结：** RNA-seq 分析是一条环环相扣的流水线。每个步骤的质量都会影响后续结果，建议养成在每步结束后检查 QC 指标的习惯。遇到问题时，STAR/DESeq2 的日志文件和 Bioconductor 的 vignette 是最好的第一手参考资料。

---

*文档结束 | 如需针对特定物种、特殊建库方法（如 SLAM-seq、Ribo-seq）或单细胞 RNA-seq 的分析流程，可进一步扩展本文档。*
