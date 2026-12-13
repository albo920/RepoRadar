const COLORS = {
  reset: "\u001b[0m", red: "\u001b[31m", yellow: "\u001b[33m",
  blue: "\u001b[34m", gray: "\u001b[90m", bold: "\u001b[1m", green: "\u001b[32m"
};

function paint(text, color, enabled) {
  return enabled ? `${COLORS[color]}${text}${COLORS.reset}` : text;
}

export function formatTerminal(report, options = {}) {
  const color = options.color ?? Boolean(process.stdout.isTTY && !process.env.NO_COLOR);
  const lines = [
    "",
    paint("  RepoRadar", "bold", color) + paint(" · repository health scan", "gray", color),
    paint(`  ${report.project}  |  ${report.scannedFiles} files scanned`, "gray", color),
    "",
    `  ${paint(String(report.counts.error), "red", color)} errors  ${paint(String(report.counts.warning), "yellow", color)} warnings  ${paint(String(report.counts.info), "blue", color)} info`,
    ""
  ];
  if (!report.issues.length) lines.push(paint("  ✓ No issues found. Nice work!", "green", color));
  for (const item of report.issues) {
    const tag = item.severity.toUpperCase().padEnd(7);
    const tint = item.severity === "error" ? "red" : item.severity === "warning" ? "yellow" : "blue";
    lines.push(`  ${paint(tag, tint, color)} ${paint(item.rule, "gray", color)}  ${item.title}`);
    lines.push(`          ${item.message}`);
    if (item.file) lines.push(`          ${paint(item.file, "gray", color)}`);
    if (item.suggestion) lines.push(`          ${paint("→ " + item.suggestion, "gray", color)}`);
  }
  if (report.truncated) lines.push(paint(`\n  Scan limit reached (${report.totalFiles} files).`, "yellow", color));
  lines.push("");
  return lines.join("\n");
}
