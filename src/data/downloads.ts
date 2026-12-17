import type { Locale, ProductId } from './products';
import type { Release } from './site';

export function releaseDownloads(id: ProductId, release: Release, lang: Locale) {
  const ru = lang === 'ru';
  return release.assets.flatMap<{ name: string; url: string; os: string; label: string; preferred?: boolean }>(file => {
    if (/\.apk$/i.test(file.name)) {
      if (id === 'weather') return [{ ...file, os: 'Android', label: 'Android · APK' }];
      if (id === 'connect' && /universal/i.test(file.name)) {
        return [{ ...file, os: 'Android', preferred: true, label: ru ? 'Универсальный APK' : 'Universal APK' }];
      }
      if (id === 'connect' && /arm64-v8a/i.test(file.name)) return [{ ...file, os: 'Android', label: 'APK · ARM64' }];
    }
    if (id === 'cone' && /\.exe$/i.test(file.name)) return [{ ...file, os: 'Windows', preferred: true, label: ru ? 'Windows · установщик' : 'Windows installer' }];
    if (id === 'cone' && /\.zip$/i.test(file.name)) return [{ ...file, os: 'Windows', label: ru ? 'Windows · переносимая сборка' : 'Windows portable build' }];
    if (id === 'cone' && /\.AppImage$/i.test(file.name)) return [{ ...file, os: 'Linux', preferred: true, label: ru ? 'Linux · экспериментальная AppImage' : 'Linux · experimental AppImage' }];
    if (id === 'presence' && /\.zip$/i.test(file.name)) return [{ ...file, os: 'Windows', label: 'Windows x64 · ZIP' }];
    return [];
  });
}

export function preferredDownload<T extends { os: string; preferred?: boolean }>(files: T[], os: string) {
  const matches = files.filter(file => file.os === os);
  return matches.find(file => file.preferred) ?? matches[0];
}
