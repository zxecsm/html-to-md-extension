const htmlInput = document.getElementById('htmlInput');
const markdownOutput = document.getElementById('markdownOutput');
const convertBtn = document.getElementById('convertBtn');
const downloadBtn = document.getElementById('downloadBtn');

// 初始化 TurndownService
const turndownService = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
});
turndownService.use(turndownPluginGfm.gfm);
turndownService.addRule('ignoreScripts', {
  filter: ['script', 'style'],
  replacement: () => '',
});

// 获取当前网页 HTML 并填充到 textarea
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tabId = tabs[0].id;

  chrome.scripting.executeScript(
    {
      target: { tabId: tabId },
      func: () => document.documentElement.outerHTML,
    },
    (results) => {
      if (results && results[0] && results[0].result) {
        htmlInput.value = results[0].result;
      }
    }
  );
});

// 点击转换按钮
convertBtn.addEventListener('click', () => {
  const html = htmlInput.value;
  if (!html.trim()) {
    alert('请输入 HTML 内容！');
    return;
  }
  const markdown = turndownService.turndown(html);
  markdownOutput.value = markdown;
});

// 点击下载按钮
downloadBtn.addEventListener('click', () => {
  const markdown = markdownOutput.value;
  if (!markdown.trim()) {
    alert('请先转换 Markdown！');
    return;
  }

  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'content.md';
  a.click();

  URL.revokeObjectURL(url);
});
