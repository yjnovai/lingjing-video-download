// 仅展示公开正式版本中的安装包，保留发行页入口以便限流时使用。
async function loadDownloads() {
  const status = document.querySelector('#status');
  try {
    const response = await fetch('https://api.github.com/repos/yjnovai/lingjing-video-download/releases/latest');
    if (response.status === 404) {
      status.textContent = '首个正式版本尚未发布。';
      return;
    }
    if (!response.ok) throw new Error('版本信息暂不可用');
    const release = await response.json();
    const packages = release.assets.filter(asset => /\.(dmg|exe|msi|appimage|deb|rpm)$/i.test(asset.name));
    status.textContent = packages.length ? release.tag_name + ' · 正式版' : '此版本尚未提供安装包。';
    for (const asset of packages) {
      const link = document.createElement('a');
      link.href = asset.browser_download_url;
      link.textContent = asset.name.endsWith('-macOS-arm64.dmg') ? '下载 macOS 版（Apple 芯片）' : asset.name;
      document.querySelector('#files').append(link);
    }
  } catch {
    status.textContent = '暂时无法读取版本信息，请前往发行页下载。';
  }
}
loadDownloads();
