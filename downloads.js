// 仅展示公开正式版本中的安装包，保留发行页入口以便限流时使用。
let loading = false;
async function loadDownloads() {
  if (loading) return;
  loading = true;
  const files = document.querySelector("#files");
  const status = document.querySelector('#status');
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch('https://api.github.com/repos/yjnovai/lingjing-video-download/releases/latest', {cache: 'no-store', signal: controller.signal});
    if (response.status === 404) {
      files.replaceChildren();
      status.textContent = '首个正式版本尚未发布。';
      return;
    }
    if (!response.ok) throw new Error('版本信息暂不可用');
    const release = await response.json();
    const packages = release.assets.filter(asset => asset.state === "uploaded" && /\.(dmg|exe|msi|appimage|deb|rpm)$/i.test(asset.name));
    status.textContent = release.tag_name + (packages.length ? ' · 正式版' : ' · 此版本尚未提供安装包。');
    const links = [];
    for (const asset of packages) {
      const link = document.createElement('a');
      link.href = asset.browser_download_url;
      if (/macos-(arm64|aarch64)\.dmg$/i.test(asset.name)) link.textContent = 'macOS · Apple 芯片';
      else if (/macos-(x64|x86_64)\.dmg$/i.test(asset.name)) link.textContent = 'macOS · Intel';
      else if (/windows-x64.*\.(exe|msi)$/i.test(asset.name)) link.textContent = 'Windows · x64';
      else link.textContent = asset.name;
      links.push(link);
    }
    files.replaceChildren(...links);
  } catch {
    files.replaceChildren();
    status.textContent = '暂时无法读取版本信息，请前往发行页下载。';
  } finally {
    window.clearTimeout(timeout);
    loading = false;
  }
}
loadDownloads();

document.querySelector('#year').textContent = new Date().getFullYear();
// 长时间打开的页面回到前台时，从公开正式版重新读取版本和附件。
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadDownloads(); });
window.setInterval(() => { if (!document.hidden) loadDownloads(); }, 15 * 60 * 1000);
