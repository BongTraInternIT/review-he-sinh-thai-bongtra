// Dựng index.html từ README.md + các file NN-*.md trong thư mục cha. Không cần thư viện ngoài.
// Chạy: node _build/build-html.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = ["README.md", ...readdirSync(root).filter((f) => /^\d\d-.*\.md$/.test(f)).sort()];
const chapterId = (file) => (file === "README.md" ? "gioi-thieu" : file.replace(/\.md$/, ""));

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slug = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function rewriteHref(href) {
  if (/^(https?:|#)/.test(href)) return href;
  const m = href.match(/^([^/#]+\.md)(#.*)?$/);
  if (m && files.includes(m[1])) return m[2] || `#${chapterId(m[1])}`;
  if (href === "index.html") return "#gioi-thieu";
  return href; // đường dẫn tương đối khác (v1…) giữ nguyên
}

function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(escapeHtml(c)) - 1}\u0000`);
  s = escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => `<a href="${rewriteHref(h)}">${t}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}

function splitRow(line) {
  const cells = [];
  let cur = "", tick = false;
  const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (const ch of body) {
    if (ch === "`") tick = !tick;
    if (ch === "|" && !tick) { cells.push(cur.trim()); cur = ""; } else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

const isRaw = (l) => /^\s*<\/?(details|summary|a |a>|div|br)/.test(l);
const listRe = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

function render(md, toc, chapter) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const buf = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) buf.push(lines[i]);
      i++;
      out.push(`<pre class="code${lang ? " lang-" + lang : ""}"><code>${escapeHtml(buf.join("\n"))}</code></pre>`);
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const id = level === 1 ? chapter : `${chapter}--${slug(h[2])}`;
      if (level === 2 && toc) toc.push({ id, text: h[2] });
      out.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`);
      i++; continue;
    }
    if (/^---+\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
    if (isRaw(line)) {
      const l = line.trim();
      out.push(/^<summary>/.test(l) ? l.replace(/<summary>(.*)<\/summary>/, (_, t) => `<summary>${inline(t)}</summary>`) : l);
      i++; continue;
    }
    if (/^>/.test(line)) {
      const buf = [];
      for (; i < lines.length && /^>/.test(lines[i]); i++) buf.push(lines[i].replace(/^> ?/, ""));
      const first = buf.find((l) => l.trim()) || "";
      const kind = /⚠️/.test(first) ? "warn" : /^\*\*(Trong code|Cạm bẫy|Mobile)/.test(first) ? "code" : "note";
      out.push(`<blockquote class="${kind}">${render(buf.join("\n"), null, chapter)}</blockquote>`);
      continue;
    }
    if (/^\|/.test(line)) {
      const rows = [];
      for (; i < lines.length && /^\|/.test(lines[i]); i++) rows.push(lines[i]);
      const head = splitRow(rows[0]);
      const body = rows.slice(2).map(splitRow);
      out.push(`<div class="table"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${
        body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (listRe.test(line)) {
      const items = [];
      for (; i < lines.length; i++) {
        const l = lines[i];
        const m = l.match(listRe);
        if (m) items.push({ indent: m[1].length, ordered: /\d/.test(m[2]), text: m[3] });
        else if (l.trim() && /^\s{2,}/.test(l) && items.length) items[items.length - 1].text += " " + l.trim();
        else break;
      }
      out.push(renderList(items));
      continue;
    }
    const buf = [];
    for (; i < lines.length && lines[i].trim() && !/^(#|```|>|\||---)/.test(lines[i]) && !listRe.test(lines[i]) && !isRaw(lines[i]); i++) buf.push(lines[i].trim());
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }
  return out.join("\n");
}

function renderList(items) {
  let html = "";
  const stack = [];
  for (const it of items) {
    while (stack.length && it.indent < stack[stack.length - 1].indent) html += `</li></${stack.pop().tag}>`;
    const top = stack[stack.length - 1];
    if (!top || it.indent > top.indent) {
      const tag = it.ordered ? "ol" : "ul";
      stack.push({ indent: it.indent, tag });
      html += `<${tag}><li>`;
    } else html += "</li><li>";
    html += inline(it.text);
  }
  while (stack.length) html += `</li></${stack.pop().tag}>`;
  return html;
}

const chapters = files.map((file) => {
  const md = readFileSync(join(root, file), "utf8");
  const toc = [];
  const id = chapterId(file);
  const html = render(md, toc, id);
  const title = (md.match(/^#\s+(.*)$/m) || [, file])[1];
  return { id, title: file === "README.md" ? "Giới thiệu & lộ trình đọc" : title, html, toc };
});

const nav = chapters.map((c) => `<li><a href="#${c.id}">${inline(c.title)}</a>${
  c.toc.length ? `<ul>${c.toc.map((t) => `<li><a href="#${t.id}">${inline(t.text)}</a></li>`).join("")}</ul>` : ""}</li>`).join("\n");

const page = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Chuyển đổi đo lường — Tài liệu v2 cho dev tiếp quản</title>
<style>
:root { --bg:#fbfaf7; --fg:#1f2328; --muted:#5d646d; --line:#e3e1db; --side:#f3f1ec; --accent:#2f6f4f;
  --code-bg:#f1efe9; --warn:#b4541a; --warn-bg:#fdf1e7; --note-bg:#eef4f0; --codebox-bg:#eef1f6; --codebox:#3a5a8c; }
@media (prefers-color-scheme: dark) { :root { --bg:#16181b; --fg:#e6e3dc; --muted:#9aa0a6; --line:#2d3136; --side:#1c1f23;
  --accent:#7cc4a0; --code-bg:#22262b; --warn:#f0a56b; --warn-bg:#2a2019; --note-bg:#1b2621; --codebox-bg:#1c2230; --codebox:#8fb0e6; } }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 16px; }
body { margin:0; background:var(--bg); color:var(--fg); font:16px/1.65 -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
nav { position:fixed; top:0; left:0; bottom:0; width:300px; overflow-y:auto; background:var(--side); border-right:1px solid var(--line); padding:20px 16px 40px; font-size:14px; }
nav .brand { font-weight:700; font-size:15px; margin:0 0 4px; }
nav .sub { color:var(--muted); font-size:12.5px; margin:0 0 16px; }
nav ul { list-style:none; margin:0; padding:0; }
nav > ul > li { margin:0 0 10px; }
nav > ul > li > a { font-weight:600; }
nav ul ul { margin:4px 0 0 10px; padding-left:10px; border-left:1px solid var(--line); }
nav ul ul li { margin:2px 0; }
nav a { color:var(--fg); text-decoration:none; display:block; padding:1px 4px; border-radius:4px; }
nav ul ul a { color:var(--muted); }
nav a:hover, nav a.active { color:var(--accent); background:rgba(47,111,79,.08); }
main { margin-left:300px; padding:32px 48px 120px; }
.chapter { max-width:880px; padding-bottom:40px; margin-bottom:48px; border-bottom:2px solid var(--line); }
h1 { font-size:30px; line-height:1.25; margin:8px 0 20px; }
h2 { font-size:22px; margin:40px 0 12px; padding-top:8px; border-top:1px solid var(--line); }
h3 { font-size:18px; margin:28px 0 8px; }
h4 { font-size:16px; margin:20px 0 6px; }
a { color:var(--accent); }
p, li { margin:8px 0; }
code { font:13.5px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background:var(--code-bg); padding:1px 5px; border-radius:4px; }
pre { background:var(--code-bg); border:1px solid var(--line); border-radius:8px; padding:14px 16px; overflow-x:auto; }
pre code { background:none; padding:0; font-size:13px; line-height:1.5; }
.table { overflow-x:auto; margin:12px 0; }
table { border-collapse:collapse; width:100%; font-size:14.5px; }
th, td { border:1px solid var(--line); padding:7px 10px; text-align:left; vertical-align:top; }
th { background:var(--side); font-weight:600; }
tbody tr:nth-child(even) td { background:rgba(127,127,127,.04); }
blockquote { margin:14px 0; padding:10px 16px; border-left:4px solid var(--accent); background:var(--note-bg); border-radius:0 8px 8px 0; }
blockquote.warn { border-color:var(--warn); background:var(--warn-bg); }
blockquote.code { border-color:var(--codebox); background:var(--codebox-bg); }
blockquote > :first-child { margin-top:0; } blockquote > :last-child { margin-bottom:0; }
blockquote pre { background:var(--bg); }
details { margin:12px 0; padding:10px 14px; border:1px dashed var(--line); border-radius:8px; }
summary { cursor:pointer; font-weight:600; color:var(--accent); }
hr { border:0; border-top:1px solid var(--line); margin:28px 0; }
.toggle { display:none; }
@media (max-width: 900px) {
  nav { position:static; width:auto; border-right:0; border-bottom:1px solid var(--line); max-height:none; }
  main { margin-left:0; padding:20px; }
}
@media print { nav { display:none; } main { margin:0; padding:0; } .chapter { page-break-after:always; border:0; } details { display:block; } }
</style>
</head>
<body>
<nav>
  <p class="brand">Chuyển đổi đo lường · v2</p>
  <p class="sub">Tài liệu cho dev tiếp quản · kiểm với code 16-12-2026</p>
  <ul>
${nav}
  </ul>
</nav>
<main>
${chapters.map((c) => `<section class="chapter">\n${c.html}\n</section>`).join("\n")}
</main>
<script>
// Tô sáng mục lục theo phần đang đọc.
const links = [...document.querySelectorAll("nav a")];
const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
const heads = [...document.querySelectorAll("h1[id], h2[id]")];
const onScroll = () => {
  let cur = heads[0];
  for (const h of heads) { if (h.getBoundingClientRect().top < 120) cur = h; else break; }
  links.forEach((a) => a.classList.remove("active"));
  const a = byId.get(cur.id); if (a) a.classList.add("active");
};
document.addEventListener("scroll", onScroll, { passive: true }); onScroll();
</script>
</body>
</html>
`;

writeFileSync(join(root, "index.html"), page);
console.log(`Đã ghi index.html (${chapters.length} chương, ${Math.round(page.length / 1024)} KB)`);
