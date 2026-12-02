function showMessage(element, message, kind = "info") {
  element.textContent = message;
  element.className = `notice ${kind === "error" ? "is-error" : kind === "success" ? "is-success" : ""}`.trim();
  element.hidden = !message;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
}
