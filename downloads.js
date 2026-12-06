document.querySelector('#year').textContent = new Date().getFullYear();

// 已打开的页面回到前台时，从官网自身刷新下载区。网络故障时继续使用页面内的直链。
let refreshing = false;
async function refreshDownloads() {
  if (document.hidden || refreshing) return;
  refreshing = true;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch('./index.html', {cache: 'no-store', signal: controller.signal});
    if (!response.ok) return;
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const links = page.querySelectorAll('#files a');
    const status = page.querySelector('#status');
    if (links.length === 3 && status) {
      document.querySelector('#files').replaceChildren(...links);
      document.querySelector('#status').textContent = status.textContent;
    }
  } catch {
    // 当前页面已包含上一次发布成功的版本和安装包。
  } finally {
    window.clearTimeout(timeout);
    refreshing = false;
  }
}
document.addEventListener('visibilitychange', refreshDownloads);
window.setInterval(refreshDownloads, 15 * 60 * 1000);
// 兼容部署期间仍命中旧 HTML 的访客。
if (!document.querySelector('#files a')) refreshDownloads();
