const ENTITY_MAP = {
  "&quot;": '"',
  "&#39;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&amp;": "&",
};

export function displayText(value = "") {
  return String(value).replace(/&quot;|&#39;|&lt;|&gt;|&amp;/g, (entity) => ENTITY_MAP[entity]);
}

export function formatDate(value, options = {}) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
    ...options,
  }).format(new Date(value));
}

