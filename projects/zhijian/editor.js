(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const editor = $('#markdown');
  const output = $('#output');
  const copy = $('#copy-button');
  const templates = [...document.querySelectorAll('button[data-template]')];
  const size = $('#font-size'), leading = $('#line-height'), theme = $('#theme-color');
  const draftKey = 'leo.zhijian.draft.v1';
  const sample = `# 写到一半，先问一个好问题

> 「你想说服谁？」有时，写作工具只需要问这一句。

我在文档里打下「独居」两个字，光标闪了半分钟。助手很快列出一份提纲，从自由到孤独，最后落在自我成长。读完一遍，我还是不知道第一句该怎么写。

## 01 / 从一顿晚饭写起

我把提纲收起来，换了个问题：**第一次觉得屋里只剩自己，是什么时候？**

那天晚上，我洗了两杯米。等锅里的蒸汽爬上窗户，才想起来，从今天起只需要一个碗。

## 02 / 把问题留在手边

后来做「追问」时，我给自己留了三个问题。

- 想写下什么？
- 希望谁读到这段话？
- 哪个瞬间让你想写这件事？

### 一次写作练习

| 起点 | 追问 | 细节 |
| --- | --- | --- |
| 搬家 | 什么还没变？ | 量米的习惯 |
| 旅行 | 最想记住什么？ | 末班船的汽笛 |

## 03 / 再读一遍

1. 找到最想留下的那句话。
2. 试着把它放到开头。
3. 读给一个具体的人听。

---

*耀霖 Leo · 写作随笔*`;

  const md = window.markdownit({html:false, breaks:true});
  // Imported drafts must never load remote media. Keep image descriptions as text.
  md.renderer.rules.image = (tokens, index) =>
    md.utils.escapeHtml(tokens[index].content || '［图片］');

  let noticeTimer, renderTimer;
  function notice(message) {
    clearTimeout(noticeTimer);
    $('#notice').textContent = message;
    noticeTimer = setTimeout(() => { $('#notice').textContent = ''; }, 5000);
  }

  function applyStyle(template) {
    const active = templates.find(button => button.dataset.template === template) || templates[0];
    for (const button of templates) button.setAttribute('aria-pressed', String(button === active));
    output.dataset.template = active.dataset.template;
    $('#template-name').textContent = active.textContent;
    $('#color-value').textContent = theme.value.toUpperCase();
    output.style.setProperty('--size', size.value + 'px');
    output.style.setProperty('--leading', leading.value);
    output.style.setProperty('--theme', theme.value);
  }

  function save() {
    try {
      localStorage.setItem(draftKey, JSON.stringify({
        markdown:editor.value, template:output.dataset.template,
        fontSize:size.value, lineHeight:leading.value, color:theme.value
      }));
      $('#save-state').textContent = '已保存 ' + new Date().toLocaleTimeString('zh-CN', {hour:'2-digit',minute:'2-digit'});
    } catch {
      $('#save-state').textContent = '保存失败，请导出备份';
    }
  }

  function restore() {
    editor.value = sample;
    let template = 'essay';
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw !== null) {
        const draft = JSON.parse(raw);
        if (typeof draft?.markdown !== 'string') throw new Error('Invalid draft');
        editor.value = draft.markdown;
        for (const [select, value] of [[size, draft.fontSize], [leading, draft.lineHeight]]) {
          if ([...select.options].some(option => option.value === value)) select.value = value;
        }
        if (/^#[0-9a-f]{6}$/i.test(draft.color)) theme.value = draft.color;
        template = draft.template;
        $('#save-state').textContent = '已恢复本地草稿';
      }
    } catch {
      $('#save-state').textContent = '无法读取草稿，请导出备份';
    }
    applyStyle(template);
  }

  function render() {
    clearTimeout(renderTimer);
    $('#word-count').textContent = editor.value.replace(/\s/g, '').length.toLocaleString('zh-CN') + ' 字符';
    try {
      output.innerHTML = md.render(editor.value);
      copy.disabled = !editor.value.trim();
    } catch {
      output.textContent = '预览失败，请检查 Markdown。原文仍可导出。';
      copy.disabled = true;
    }
  }

  const styleKeys = [
    'color','background-color','font-family','font-size','font-weight','font-style',
    'line-height','letter-spacing','text-align','text-decoration','white-space',
    'overflow-wrap','word-break','display','border-top','border-right','border-bottom',
    'border-left','border-radius','padding','margin','list-style-type','list-style-position',
    'border-collapse','table-layout','vertical-align'
  ];
  function formattedHTML() {
    const article = document.createElement('section');
    article.innerHTML = output.innerHTML;
    const copies = [article, ...article.querySelectorAll('*')];
    // Freeze the preview's computed styles so a paste doesn't depend on this page's CSS.
    [output, ...output.querySelectorAll('*')].forEach((node, i) => {
      const style = getComputedStyle(node);
      const clone = copies[i];
      clone.removeAttribute('class');
      for (const key of styleKeys) clone.style.setProperty(key, style.getPropertyValue(key));
      if (node.tagName === 'TABLE') clone.style.width = '100%';
    });
    return article.outerHTML;
  }

  function legacyCopy(html, text) {
    let copied = false;
    function onCopy(event) {
      if (!event.clipboardData) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', text);
      event.clipboardData.setData('text/html', html);
      copied = true;
    }
    document.addEventListener('copy', onCopy);
    try { return document.execCommand('copy') && copied; }
    finally { document.removeEventListener('copy', onCopy); }
  }
  copy.onclick = async () => {
    render();
    if (copy.disabled) return;
    const html = formattedHTML(), text = output.innerText;
    try {
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/html':new Blob([html], {type:'text/html'}),
          'text/plain':new Blob([text], {type:'text/plain'})
        })]);
      } else if (!legacyCopy(html, text)) {
        throw new Error('Clipboard unavailable');
      }
      notice('富文本已复制。粘贴到公众号编辑器后，请预览确认。');
    } catch {
      notice('复制失败，请允许剪贴板访问，或选中预览内容手动复制。');
    }
  };

  $('#export-button').onclick = () => {
    const title = editor.value.match(/^#[ \t]+(.+)$/m)?.[1] || '';
    const link = document.createElement('a');
    link.download = (title.replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim().slice(0,64) || '未命名文章') + '.md';
    link.href = URL.createObjectURL(new Blob([editor.value], {type:'text/markdown;charset=utf-8'}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  function replaceDraft(content, action) {
    if (editor.value.trim() && !confirm(action + '将替换当前草稿。请先导出需要保留的内容，继续吗？')) return;
    editor.value = content;
    render();
    save();
    editor.scrollTop = $('.preview-scroll').scrollTop = 0;
  }
  $('#import-button').onclick = () => $('#import-file').click();
  $('#import-file').onchange = async event => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    if (!/\.(md|markdown|txt)$/i.test(file.name)) return notice('请选择 .md、.markdown 或 .txt 文件。');
    if (file.size > 1024 * 1024) return notice('文件超过 1 MB，请拆分后导入。');
    try {
      replaceDraft((await file.text()).replace(/^\uFEFF/, ''), '导入文件');
    } catch {
      notice('文件读取失败，请检查文件后重试。');
    }
  };
  $('#sample-button').onclick = () => replaceDraft(sample, '载入示例');
  output.onclick = event => {
    if (!event.target.closest('a')) return;
    event.preventDefault();
    notice('预览中的链接不跳转，复制富文本时会保留链接。');
  };
  editor.oninput = () => {
    save();
    clearTimeout(renderTimer);
    renderTimer = setTimeout(render, 120);
  };
  for (const button of templates) button.onclick = () => {
    applyStyle(button.dataset.template);
    save();
  };
  for (const control of [size, leading, theme]) control.oninput = () => {
    applyStyle(output.dataset.template);
    save();
  };
  restore();
  render();
})();
