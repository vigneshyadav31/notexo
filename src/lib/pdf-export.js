/**
 * Server-side PDF export using Puppeteer.
 * Renders Tiptap JSON → HTML and converts to a styled PDF.
 * Charts are rendered using Chart.js via CDN (executed in Puppeteer).
 */

export async function generatePdfFromHtml(htmlContent, slug) {
  // Dynamic import to avoid loading puppeteer on client
  const puppeteer = await import("puppeteer");
  const browser = await puppeteer.default.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

            * { margin: 0; padding: 0; box-sizing: border-box; }

            body {
              font-family: 'Inter', sans-serif;
              font-size: 14px;
              line-height: 1.7;
              color: #0d0d0d;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }

            h1 { font-size: 2em; font-weight: 800; margin: 1em 0 0.5em; }
            h2 { font-size: 1.6em; font-weight: 700; margin: 0.9em 0 0.4em; }
            h3 { font-size: 1.3em; font-weight: 700; margin: 0.8em 0 0.4em; }
            h4 { font-size: 1.1em; font-weight: 600; margin: 0.7em 0 0.3em; }
            h5 { font-size: 1em; font-weight: 600; margin: 0.6em 0 0.3em; }
            h6 { font-size: 0.9em; font-weight: 600; margin: 0.5em 0 0.3em; }

            p { margin-bottom: 0.75em; }

            ul { list-style-type: disc; padding-left: 1.5em; margin-bottom: 0.75em; }
            ol { list-style-type: decimal; padding-left: 1.5em; margin-bottom: 0.75em; }
            li { margin-bottom: 0.25em; }

            blockquote {
              border-left: 3px solid #7c3aed;
              padding-left: 1em;
              color: #555;
              font-style: italic;
              margin-bottom: 0.75em;
            }

            code {
              background: #f5f5f5;
              border: 1px solid #e2e2e2;
              border-radius: 4px;
              padding: 0.15em 0.35em;
              font-family: 'JetBrains Mono', monospace;
              font-size: 0.85em;
            }

            pre {
              background: #1e1e2e;
              color: #cdd6f4;
              border-radius: 8px;
              padding: 1rem;
              margin-bottom: 0.75em;
              overflow-x: auto;
              font-family: 'JetBrains Mono', monospace;
              font-size: 0.85rem;
            }

            pre code {
              background: none;
              border: none;
              padding: 0;
              color: inherit;
            }

            img {
              max-width: 100%;
              height: auto;
              border-radius: 8px;
              margin: 1em 0;
            }

            hr {
              border: none;
              border-top: 1px solid #e2e2e2;
              margin: 1.5em 0;
            }

            table {
              border-collapse: collapse;
              width: 100%;
              margin-bottom: 1em;
            }

            th, td {
              border: 1px solid #e2e2e2;
              padding: 0.5em 0.75em;
              text-align: left;
            }

            th {
              background: #f9fafb;
              font-weight: 600;
            }

            a {
              color: #7c3aed;
              text-decoration: underline;
            }

            .callout-block {
              display: flex;
              gap: 0.75rem;
              padding: 1rem;
              border-radius: 8px;
              background-color: #ede9fe;
              border: 1px solid rgba(124, 58, 237, 0.15);
              margin-bottom: 0.75em;
            }

            .callout-emoji {
              font-size: 1.25rem;
              flex-shrink: 0;
            }

            .callout-content {
              flex: 1;
            }

            .task-list {
              list-style: none;
              padding-left: 0;
            }

            .task-item {
              display: flex;
              align-items: flex-start;
              gap: 0.5rem;
              margin-bottom: 0.25em;
            }

            .task-checkbox {
              margin-top: 0.2em;
            }

            .task-checked {
              text-decoration: line-through;
              color: #9ca3af;
            }

            .chart-block {
              margin: 1em 0;
              border: 1px solid #e2e2e2;
              border-radius: 8px;
              padding: 1rem;
              background: #fff;
            }

            .chart-title {
              font-size: 0.85rem;
              font-weight: 600;
              color: #374151;
              margin-bottom: 0.5rem;
            }

            .chart-canvas-wrapper {
              width: 100%;
              height: 280px;
            }
          </style>
        </head>
        <body>
          ${htmlContent}
          <script>
            // Render all charts after DOM is loaded
            document.querySelectorAll('.chart-block[data-chart-config]').forEach((block) => {
              try {
                const config = JSON.parse(block.getAttribute('data-chart-config'));
                const canvas = block.querySelector('canvas');
                if (!canvas || !config) return;

                const COLORS = ['#7c3aed','#2563eb','#059669','#d97706','#dc2626','#8b5cf6','#0891b2','#65a30d'];

                let chartConfig;

                if (config.type === 'pie') {
                  chartConfig = {
                    type: 'pie',
                    data: {
                      labels: config.labels,
                      datasets: [{
                        data: config.datasets[0]?.data || [],
                        backgroundColor: config.labels.map((_, i) => COLORS[i % COLORS.length]),
                        borderWidth: 1,
                      }],
                    },
                    options: {
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'bottom', labels: { font: { size: 11 } } },
                        title: { display: false },
                      },
                    },
                  };
                } else {
                  chartConfig = {
                    type: config.type === 'line' ? 'line' : 'bar',
                    data: {
                      labels: config.labels,
                      datasets: config.datasets.map((ds, i) => ({
                        label: ds.label || 'Series ' + (i + 1),
                        data: ds.data,
                        backgroundColor: ds.color || COLORS[i % COLORS.length],
                        borderColor: ds.color || COLORS[i % COLORS.length],
                        borderWidth: config.type === 'line' ? 2 : 0,
                        borderRadius: config.type === 'bar' ? 4 : 0,
                        tension: 0.3,
                        fill: false,
                      })),
                    },
                    options: {
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'bottom', labels: { font: { size: 11 } } },
                        title: { display: false },
                      },
                      scales: {
                        x: { grid: { display: false }, ticks: { font: { size: 11 } } },
                        y: { grid: { color: '#f0f0f0' }, ticks: { font: { size: 11 } } },
                      },
                    },
                  };
                }

                new Chart(canvas, chartConfig);
              } catch (e) {
                console.error('Chart render error:', e);
              }
            });
          </script>
        </body>
      </html>
    `;

    await page.setContent(fullHtml, { waitUntil: "networkidle0" });

    // Wait for Chart.js to render (canvas needs a tick)
    await page.waitForFunction(() => {
      const canvases = document.querySelectorAll('.chart-block canvas');
      return canvases.length === 0 || Array.from(canvases).every(c => c.width > 0);
    }, { timeout: 5000 }).catch(() => {});

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        right: "15mm",
        bottom: "20mm",
        left: "15mm",
      },
    });

    return pdf;
  } finally {
    await browser.close();
  }
}

/**
 * Convert Tiptap JSON to HTML string.
 * This is a simplified renderer — extend for custom node types.
 */
export function tiptapJsonToHtml(json) {
  if (!json || !json.content) return "";

  return json.content.map(nodeToHtml).join("");
}

function nodeToHtml(node) {
  if (!node) return "";

  switch (node.type) {
    case "paragraph":
      return `<p>${renderContent(node)}</p>`;
    case "heading": {
      const level = Math.min(6, Math.max(1, parseInt(node.attrs?.level, 10) || 1));
      return `<h${level}>${renderContent(node)}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${renderContent(node)}</ul>`;
    case "orderedList":
      return `<ol>${renderContent(node)}</ol>`;
    case "listItem":
      return `<li>${renderContent(node)}</li>`;
    case "blockquote":
      return `<blockquote>${renderContent(node)}</blockquote>`;
    case "codeBlock":
      return `<pre><code>${renderContent(node)}</code></pre>`;
    case "image": {
      const src = safeUrl(node.attrs?.src, { image: true });
      if (!src) return "";
      return `<img src="${escapeAttr(src)}" alt="${escapeAttr(node.attrs?.alt || "")}" />`;
    }
    case "horizontalRule":
      return `<hr />`;
    case "table":
      return `<table>${renderContent(node)}</table>`;
    case "tableRow":
      return `<tr>${renderContent(node)}</tr>`;
    case "tableCell":
      return `<td>${renderContent(node)}</td>`;
    case "tableHeader":
      return `<th>${renderContent(node)}</th>`;
    case "taskList":
      return `<ul class="task-list">${renderContent(node)}</ul>`;
    case "taskItem": {
      const checked = node.attrs?.checked ? "checked" : "";
      const checkedClass = node.attrs?.checked ? " task-checked" : "";
      return `<li class="task-item"><input type="checkbox" class="task-checkbox" ${checked} disabled /><span class="${checkedClass}">${renderContent(node)}</span></li>`;
    }
    case "calloutBlock": {
      const emoji = node.attrs?.emoji || "💡";
      return `<div class="callout-block"><span class="callout-emoji">${emoji}</span><div class="callout-content">${renderContent(node)}</div></div>`;
    }
    case "chartBlock": {
      const config = node.attrs?.chartConfig;
      if (!config) return "";
      const configJson = JSON.stringify(config)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return `<div class="chart-block" data-chart-config="${configJson}"><div class="chart-title">${escapeHtml(config.title || "Chart")} <span style="color:#9ca3af;font-weight:400;font-size:0.75rem;text-transform:capitalize">(${escapeHtml(config.type || "bar")})</span></div><div class="chart-canvas-wrapper"><canvas></canvas></div></div>`;
    }
    case "hardBreak":
      return `<br />`;
    default:
      if (node.content) return renderContent(node);
      return "";
  }
}

function renderContent(node) {
  if (!node.content) {
    if (node.type === "text") return renderMarks(node);
    return "";
  }
  return node.content.map((child) => {
    if (child.type === "text") return renderMarks(child);
    return nodeToHtml(child);
  }).join("");
}

function renderMarks(textNode) {
  let text = textNode.text || "";

  // Escape HTML
  text = escapeHtml(text);

  if (!textNode.marks) return text;

  for (const mark of textNode.marks) {
    switch (mark.type) {
      case "bold":
        text = `<strong>${text}</strong>`;
        break;
      case "italic":
        text = `<em>${text}</em>`;
        break;
      case "underline":
        text = `<u>${text}</u>`;
        break;
      case "strike":
        text = `<s>${text}</s>`;
        break;
      case "code":
        text = `<code>${text}</code>`;
        break;
      case "link": {
        const href = safeUrl(mark.attrs?.href);
        text = `<a href="${escapeAttr(href || "#")}" rel="noopener noreferrer nofollow">${text}</a>`;
        break;
      }
      case "highlight": {
        const hlColor = safeColor(mark.attrs?.color) || "#fef08a";
        text = `<mark style="background-color:${hlColor}">${text}</mark>`;
        break;
      }
      case "textStyle": {
        const color = safeColor(mark.attrs?.color);
        if (color) {
          text = `<span style="color:${color}">${text}</span>`;
        }
        break;
      }
      case "subscript":
        text = `<sub>${text}</sub>`;
        break;
      case "superscript":
        text = `<sup>${text}</sup>`;
        break;
    }
  }

  return text;
}

function escapeHtml(str) {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Escape a value destined for an HTML attribute (also neutralises quotes). */
function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/**
 * Returns true for hostnames that must never be fetched server-side
 * (SSRF guard for Puppeteer image loading): loopback, link-local,
 * private ranges, cloud metadata, and bare/internal hostnames.
 */
function isBlockedHost(host) {
  const h = (host || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (!h) return true;
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (!h.includes(".") && !h.includes(":")) return true; // bare hostnames (e.g. "redis")
  if (h === "::1" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80")) return true;
  if (h === "169.254.169.254") return true; // cloud metadata
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [parseInt(m[1], 10), parseInt(m[2], 10)];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

/**
 * Validate a user-supplied URL before embedding it in generated HTML.
 * Only absolute http(s) (and mailto for links) are allowed — blocks
 * javascript:, data:, file: and SSRF targets for images.
 */
function safeUrl(url, { image = false } = {}) {
  if (typeof url !== "string" || !url.trim()) return null;
  let parsed;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  const proto = parsed.protocol.toLowerCase();
  const allowed = image ? ["http:", "https:"] : ["http:", "https:", "mailto:"];
  if (!allowed.includes(proto)) return null;
  if (image && isBlockedHost(parsed.hostname)) return null;
  return parsed.href;
}

/** Allow only well-formed CSS color values; reject anything that could break out of the style attribute. */
function safeColor(c) {
  if (typeof c !== "string") return null;
  const v = c.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(v)) return v;
  if (/^rgba?\([\d\s.,%]+\)$/.test(v)) return v;
  if (/^hsla?\([\d\s.,%]+\)$/.test(v)) return v;
  if (/^[a-zA-Z]{1,24}$/.test(v)) return v; // named colors
  return null;
}
