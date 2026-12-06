// 发布时读取经过认证的 Release 数据。三个安装包齐备后才替换线上下载区。
import { readFileSync, writeFileSync } from 'node:fs';

const release = JSON.parse(readFileSync(0, 'utf8'));
const tag = release.tag_name;
if (release.draft || release.prerelease || !/^v\d+\.\d+\.\d+$/.test(tag)) {
  throw new Error('需要正式版本的 Release 数据');
}
const prefix = 'LingJing-' + tag.slice(1) + '-';
const base = 'https://github.com/yjnovai/lingjing-video-download/releases/download/' + tag + '/';
const platforms = [
  ['macOS · Apple 芯片', 'macOS-arm64.dmg'],
  ['macOS · Intel', 'macOS-x64.dmg'],
  ['Windows · x64', 'Windows-x64-setup.exe'],
];
const links = platforms.map(([label, suffix]) => {
  const name = prefix + suffix;
  const asset = release.assets.find(item => item.name === name && item.state === 'uploaded');
  if (!asset || asset.browser_download_url !== base + name) {
    throw new Error('缺少正式安装包：' + name);
  }
  return '        <a href="' + asset.browser_download_url + '">' + label + '</a>';
});
const path = new URL('../index.html', import.meta.url);
const html = readFileSync(path, 'utf8');
const section = /<!-- release-downloads -->[\s\S]*?<!-- end-release-downloads -->/g;
if (Array.from(html.matchAll(section)).length !== 1) throw new Error('无法定位下载区');
const block = [
  '<!-- release-downloads -->', '      <div id="files">', ...links, '      </div>',
  '      <p id="status" role="status">' + tag + ' · 正式版</p>', '      <!-- end-release-downloads -->',
];
writeFileSync(path, html.replace(section, block.join('\n')));
