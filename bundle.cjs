const fs = require('node:fs');
const read = file => fs.readFileSync(file, 'utf8');
const url = file => {
  const type = {ttf:'font/ttf', jpg:'image/jpeg', webp:'image/webp'}[file.split('.').pop()];
  return 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64');
};

function inlinePage(base) {
  return read(base + 'index.html')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => {
      const css = read(base + file).replace(/url\(([^)]+)\)/g, (_, asset) => 'url(' + url(base + asset) + ')');
      return '<style>' + css + '</style>';
    })
    .replace(/src="([^"]+\.jpg)"/g, (_, file) => 'src="' + url(base + file) + '"')
    .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => '<script>' + read(base + file) + '</script>');
}

// Keep each project page isolated from the portfolio styles, even when all
// documents travel in one file. The fragment keeps browser Back functional.
const escape = html => html.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
// In a srcdoc frame, "#section" would resolve against the portfolio's address
// and load it inside the frame, so in-page links scroll by script instead.
const inPageLinks = `<script>document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]:not([target])');if(!a)return;const t=document.getElementById(a.getAttribute('href').slice(1));e.preventDefault();t?t.scrollIntoView({behavior:'smooth'}):scrollTo({top:0,behavior:'smooth'})})</script>`;
const projects = [
  {id:'xiezuo', title:'写作工作台', dir:'projects/xiezuo/', background:'#0b0b0e'},
  {id:'zhijian', title:'纸间 · 公众号排版', dir:'projects/zhijian/', background:'white'},
  {id:'baida', title:'百搭剪辑', dir:'projects/baida/', background:'#0a0a0d', allow:'clipboard-write'},
  {id:'case-sales', title:'智能营销助手', dir:'cases/sales/', background:'#050609'},
  {id:'case-rag', title:'智能座舱知识库', dir:'cases/rag/', background:'#050609'},
  {id:'case-agent', title:'Amoo 个人助理 Agent', dir:'cases/agent/', background:'#050609'},
  {id:'note-ade', title:'同时开三个 AI 写代码，编辑器就不够用了', dir:'notes/ade/', background:'#050609'},
  {id:'note-agent', title:'2026 Personal Agent 全景拆解', dir:'notes/agent/', background:'#050609'},
  {id:'note-prompt', title:'提示词越长越专业？GPT-5.5 说不是', dir:'notes/prompt/', background:'#050609'},
  {id:'note-codex', title:'Codex 比 Claude Code 强在哪？', dir:'notes/codex/', background:'#050609'},
];
const frames = projects.map(({id, title, dir, background, allow}) => {
  const page = inlinePage(dir)
    .replace(/href="\.\.\/\.\.\/index\.html#(\w+)"/g, 'href="#$1"')
    // Case studies and notes link to siblings as ../<name>/index.html.
    .replace(/href="\.\.\/(\w+)\/index\.html"/g, (_, name) => `href="#${id.split('-')[0]}-${name}"`)
    .replace('</body>', () => inPageLinks + '\n</body>');
  return `<style>
#${id}{display:none}
#${id}:target{display:block;position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10;background:${background}}
body:has(#${id}:target){overflow:hidden}
body:has(#${id}:target)>:is(header,main){visibility:hidden}
</style>
<iframe id="${id}" title="${title}"${allow ? ` allow="${allow}"` : ''} srcdoc="${escape(page)}"></iframe>`;
}).join('\n');
const licenses = read('OFL.txt') + '\n' + read('projects/zhijian/vendor/LICENSES.txt');
let html = inlinePage('');
for (const {id, dir} of projects) html = html.replace(`href="${dir}index.html"`, `href="#${id}"`);
html = html
  .replace('</body>', () => frames + '\n</body>')
  .replace('</html>', () => '<!--\n' + licenses + '\n-->\n</html>');
fs.writeFileSync('Leo.html', html);
