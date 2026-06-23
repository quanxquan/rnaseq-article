type FigureProps = {
  src: string;
  alt: string;
  caption: string;
  note?: string;
};

export function Figure({ src, alt, caption, note }: FigureProps) {
  return (
    <figure
      style={{
        margin: "var(--ra-space-5, 1.5rem) 0",
        border: "1px solid var(--ra-color-border)",
        background: "var(--ra-color-surface, transparent)",
        padding: "var(--ra-space-3, 0.75rem)",
      }}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          border: "1px solid var(--ra-color-border)",
        }}
      />
      <figcaption
        style={{
          marginTop: "var(--ra-space-2, 0.5rem)",
          color: "var(--ra-color-muted)",
          fontSize: "var(--ra-text-sm)",
          lineHeight: 1.55,
        }}
      >
        <strong style={{ color: "var(--ra-color-fg)" }}>{caption}</strong>
        {note ? <span> {note}</span> : null}
      </figcaption>
    </figure>
  );
}
