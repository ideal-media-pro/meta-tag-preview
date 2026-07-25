const vscode = require('vscode');

function activate(context) {
  const provider = vscode.languages.registerHoverProvider(
    { scheme: 'file', language: 'html' },
    {
      provideHover(document, position) {
        const line = document.lineAt(position.line).text;
        const meta = buildMetaPreview(line);
        if (meta) return new vscode.Hover(meta);
        const title = buildTitlePreview(line);
        if (title) return new vscode.Hover(title);
        return null;
      }
    }
  );
  context.subscriptions.push(provider);
}

function buildMetaPreview(line) {
  const m = line.match(/<meta\s+([^>]+)>/i);
  if (!m) return null;
  const a = m[1];
  const name = extract(a, 'name') || extract(a, 'property') || extract(a, 'http-equiv') || '';
  const content = extract(a, 'content') || '';
  const charset = extract(a, 'charset');
  if (charset) return md(`**Charset**  \n\`${charset}\``);
  if (!name) return null;
  const k = name.toLowerCase();

  if (k === 'description') {
    const snippet = content.length > 160 ? content.slice(0, 157) + '...' : content;
    return md(`## Search Preview  \n**Title**  \n\`https://yoursite.com/page/\`  \n${snippet}`);
  }
  if (k.startsWith('og:')) {
    return md(`## Open Graph  \n**${k.replace('og:', '')}**  \n${content || '*empty*'}`);
  }
  if (k === 'robots') {
    return md(`## Robots  \n**Directive:** \`${content || 'index, follow'}\``);
  }
  if (k === 'viewport') {
    return md(`## Viewport  \n\`${content}\``);
  }
  if (k === 'keywords') {
    return md(`## Keywords  \n${content}`);
  }
  if (k.startsWith('twitter:')) {
    return md(`## Twitter Card  \n**${k.replace('twitter:', '')}**  \n${content || '*empty*'}`);
  }
  return md(`**${name}**  \n${content || '*empty*'}`);
}

function buildTitlePreview(line) {
  const m = line.match(/<title[^>]*>([^<]*)<\/title>/i);
  if (!m || !m[1].trim()) return null;
  return md(`## Search Preview  \n**${m[1].trim()}**  \n\`https://yoursite.com/page/\`  \nPage description appears here.`);
}

function extract(attrs, key) {
  const q = new RegExp(`${key}\\s*=\\s*"([^"]*)"`, 'i').exec(attrs);
  if (q) return q[1];
  const s = new RegExp(`${key}\\s*=\\s*'([^']*)'`, 'i').exec(attrs);
  return s ? s[1] : null;
}

function md(content) {
  const s = new vscode.MarkdownString(content);
  s.isTrusted = false;
  return s;
}

function deactivate() {}

module.exports = { activate, deactivate };
