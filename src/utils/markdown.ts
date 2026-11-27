import katex from 'katex';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderKatexSafe(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false
    });
  } catch {
    return `<code>${escapeHtml(tex)}</code>`;
  }
}

function renderInline(line: string): string {
  // Stash inline code and inline math before escaping/formatting
  const tokens: string[] = [];
  const stash = (html: string) => {
    const idx = tokens.length;
    tokens.push(html);
    return `\u0000TOK${idx}\u0000`;
  };

  let work = line.replace(/`([^`]+)`/g, (_m, code) =>
    stash(`<code class="px-1.5 py-0.5 rounded bg-panel border border-line font-mono text-[0.85em] text-amber">${escapeHtml(code)}</code>`)
  );

  work = work.replace(/\$([^$\n]+?)\$/g, (_m, tex) =>
    stash(renderKatexSafe(tex, false))
  );

  work = escapeHtml(work);

  // Links [text](url) — allow only safe http(s)/relative links
  work = work.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text, url) => {
    const cleanUrl = url.trim();
    if (/^(https?:\/\/|\/|#)/i.test(cleanUrl)) {
      return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" class="text-cyan underline hover:text-amber">${text}</a>`;
    }
    return text;
  });

  // Bold & italic
  work = work.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-ink">$1</strong>');
  work = work.replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>');

  // Restore tokens
  work = work.replace(/\u0000TOK(\d+)\u0000/g, (_m, idx) => tokens[Number(idx)] ?? '');
  return work;
}

export function renderMarkdownToHtml(markdown: string): string {
  if (!markdown.trim()) return '';

  const blockTokens: string[] = [];
  const stashBlock = (html: string) => {
    const idx = blockTokens.length;
    blockTokens.push(html);
    return `\n\u0000BLK${idx}\u0000\n`;
  };

  // Extract fenced code blocks first
  let src = markdown.replace(/\r\n/g, '\n');
  src = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_m, lang, code) => {
    const langTag = lang ? `<div class="text-[10px] uppercase tracking-wider text-muted px-3 py-1 border-b border-line bg-canvas/50">${escapeHtml(lang)}</div>` : '';
    return stashBlock(
      `<div class="my-3 rounded-lg border border-line bg-panel overflow-hidden">${langTag}<pre class="p-3 overflow-x-auto text-xs font-mono text-ink leading-relaxed"><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre></div>`
    );
  });

  // Extract block math $$...$$
  src = src.replace(/\$\$([\s\S]*?)\$\$/g, (_m, tex) =>
    stashBlock(`<div class="my-3 overflow-x-auto">${renderKatexSafe(tex, true)}</div>`)
  );

  const lines = src.split('\n');
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    const blkMatch = trimmed.match(/^\u0000BLK(\d+)\u0000$/);
    if (blkMatch) {
      out.push(blockTokens[Number(blkMatch[1])] ?? '');
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      out.push('<hr class="my-4 border-line" />');
      i++;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const clsMap: Record<number, string> = {
        1: 'text-xl font-bold text-ink mt-5 mb-2.5 border-b border-line pb-1.5',
        2: 'text-lg font-bold text-ink mt-4 mb-2',
        3: 'text-base font-semibold text-amber mt-3 mb-1.5',
        4: 'text-sm font-semibold text-cyan mt-2.5 mb-1'
      };
      out.push(`<h${level} class="${clsMap[level]}">${renderInline(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      out.push(
        `<blockquote class="my-3 pl-3.5 border-l-2 border-amber bg-panel/60 py-2 pr-3 rounded-r text-sm text-muted">${quoteLines
          .map((q) => renderInline(q))
          .join('<br/>')}</blockquote>`
      );
      continue;
    }

    // Markdown table
    if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr class="bg-panel border-b border-line">${headers
        .map((h) => `<th class="px-3 py-2 text-left text-xs font-semibold text-amber">${renderInline(h)}</th>`)
        .join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map(
          (r) =>
            `<tr class="border-b border-line/60 hover:bg-panel/40">${headers
              .map((_, idx) => `<td class="px-3 py-2 text-xs text-ink">${renderInline(r[idx] ?? '')}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody>`;
      out.push(
        `<div class="my-3 overflow-x-auto rounded-lg border border-line"><table class="w-full border-collapse text-left">${thead}${tbody}</table></div>`
      );
      continue;
    }

    // Unordered list (including task checklists - [ ] / - [x])
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const rawItem = lines[i].trim().replace(/^[-*+]\s+/, '');
        const taskMatch = rawItem.match(/^\[( |x|X)\]\s+(.*)$/);
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === 'x';
          items.push(
            `<li class="flex items-start gap-2 list-none"><span class="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
              checked
                ? 'border-green bg-green/20 text-green'
                : 'border-line bg-panel text-transparent'
            } text-[10px] font-bold">✓</span><span>${renderInline(taskMatch[2])}</span></li>`
          );
        } else {
          items.push(`<li class="ml-4 list-disc">${renderInline(rawItem)}</li>`);
        }
        i++;
      }
      out.push(`<ul class="my-2 space-y-1.5 text-sm leading-relaxed text-ink">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const rawItem = lines[i].trim().replace(/^\d+\.\s+/, '');
        items.push(`<li class="ml-5 list-decimal">${renderInline(rawItem)}</li>`);
        i++;
      }
      out.push(`<ol class="my-2 space-y-1.5 text-sm leading-relaxed text-ink">${items.join('')}</ol>`);
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^\u0000BLK\d+\u0000$/.test(lines[i].trim()) &&
      !/^(#{1,4}\s+|>\s?|[-*+]\s+|\d+\.\s+|(-{3,}|\*{3,})$)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    out.push(`<p class="my-2 text-sm leading-relaxed text-ink">${paraLines.map(renderInline).join(' ')}</p>`);
  }

  return out.join('\n');
}
