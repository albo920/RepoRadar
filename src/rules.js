export const SEVERITY = Object.freeze({ error: "error", warning: "warning", info: "info" });

export function issue(rule, severity, title, message, file = null, suggestion = null) {
  return { rule, severity, title, message, file, suggestion };
}

export const SECRET_PATTERNS = [
  { rule: "secret.private-key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { rule: "secret.aws-access-key", pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { rule: "secret.generic-token", pattern: /(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*["'`][A-Za-z0-9_\-/+=]{20,}["'`]/i }
];

export const TEXT_EXTENSIONS = new Set([
  ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".json", ".yml", ".yaml",
  ".toml", ".ini", ".cfg", ".py", ".go", ".rs", ".java", ".kt", ".rb",
  ".php", ".sh", ".bash", ".zsh", ".html", ".css", ".scss", ".vue",
  ".svelte", ".md", ".txt", ".xml", ".properties", ".env"
]);
