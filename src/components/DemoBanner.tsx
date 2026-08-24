export default function DemoBanner() {
  return (
    <div className="flex items-center justify-center gap-2 bg-muted py-1.5 text-xs text-muted-foreground border-b">
      <span className="font-semibold uppercase tracking-wider">Demo</span>
      <span className="text-muted-foreground/50">·</span>
      <span>Pre-generated analysis</span>
      <span className="text-muted-foreground/50">·</span>
      <a
        href="https://github.com/aaditya-desigan/finance-agent"
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-foreground"
      >
        GitHub
      </a>
    </div>
  );
}
