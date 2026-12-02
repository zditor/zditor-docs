import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export function stableVersion(version) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) throw new Error('Expected a stable major.minor.patch version');
  return version;
}
export function validatePlan({ sourceVersion, configVersion, requestedVersion = '', desktop, ios, android, publish, cloudflare, androidMode = 'release' }) {
  const version = stableVersion(requestedVersion.trim() || sourceVersion);
  if (version !== sourceVersion || version !== configVersion) throw new Error('Version must match package.json and tauri.conf.json; update the application source first');
  const deliveryOnly = !desktop && !ios && !android;
  if (deliveryOnly && !(publish && cloudflare)) throw new Error('Select a platform, or use publish + cloudflare to retry R2 delivery only');
  if (cloudflare && (!publish || (!desktop && !android && !deliveryOnly))) throw new Error('R2 requires publish and desktop/Android assets');
  if (android) {
    if (!['release', 'debug'].includes(androidMode) || (publish && androidMode !== 'release')) throw new Error('Android publishing requires release mode');
    const [major, minor, patch] = version.split('.').map(Number);
    const code = major * 1_000_000 + minor * 1000 + patch;
    if (minor > 999 || patch > 999 || !Number.isSafeInteger(code) || code < 1 || code > 2_100_000_000) throw new Error('Version cannot be encoded as an Android versionCode');
  }
  return { version, desktop, ios, android, publish, cloudflare, deliveryOnly };
}
export function resolveDependencyPins(root, { ios, tauriRepository, excalidrawRepository }) {
  function readPin(filename) {
    const revision = fs.readFileSync(path.join(root, filename), 'utf8').trim();
    if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error('Expected a full commit SHA in ' + filename);
    return revision;
  }
  const repositoryName = /^[\w.-]+\/[\w.-]+$/;
  const vendoredTauri = fs.existsSync(path.join(root, 'vendor/tauri/crates/tauri/Cargo.toml'));
  const tauriRef = vendoredTauri ? '' : readPin('tauri-cef.ref');
  if (tauriRef && !repositoryName.test(tauriRepository)) throw new Error('Invalid TAURI_CEF_REPO');
  const vendoredExcalidraw = fs.existsSync(path.join(root, 'vendor/excalidraw/package.json'));
  const externalExcalidrawRef = vendoredExcalidraw ? '' : readPin('zditor-excalidraw.ref');
  if (externalExcalidrawRef && !repositoryName.test(excalidrawRepository)) {
    throw new Error('Configure EXCALIDRAW_REPO with the owner/repository for this application revision');
  }
  if (ios && (tauriRef || externalExcalidrawRef)) {
    const dependencies = JSON.parse(fs.readFileSync(path.join(root, 'scripts/testflight/dependencies.json'), 'utf8'));
    if (tauriRef && (dependencies.tauri?.revision !== tauriRef || dependencies.tauri?.repository !== tauriRepository)) {
      throw new Error('iOS Tauri pin and repository must match desktop and Android');
    }
    if (vendoredExcalidraw && dependencies.excalidraw) throw new Error('iOS must use the vendored Excalidraw workspace');
    if (externalExcalidrawRef && (dependencies.excalidraw?.revision !== externalExcalidrawRef
      || dependencies.excalidraw?.repository !== excalidrawRepository)) {
      throw new Error('iOS Excalidraw pin and repository must match desktop and Android');
    }
  }
  return { tauriRef, externalExcalidrawRef };
}
export function releaseNotes(root, version) {
  const sections = [];
  for (const [file, language] of [
    ['CHANGELOG.md', 'English'],
    ['CHANGELOG.zh-CN.md', '中文'],
    ['CHANGELOG.de-DE.md', 'Deutsch'],
    ['CHANGELOG.ja-JP.md', '日本語'],
  ]) {
    if (!fs.existsSync(path.join(root, file))) continue;
    const lines = fs.readFileSync(path.join(root, file), 'utf8').split('\n');
    const start = lines.findIndex(line => line.trim() === `## v${version}`);
    if (start < 0) continue;
    const tail = lines.slice(start + 1);
    const end = tail.findIndex(line => /^## /.test(line));
    const body = tail.slice(0, end < 0 ? undefined : end).join('\n').trim();
    if (body) sections.push(`## ${language}\n\n${body}`);
  }
  return sections.join('\n\n') || `Zditor v${version}`;
}
function updaterNotes(releaseBody) {
  const notes = releaseBody?.replace(/^<!-- zditor-release:[^\r\n]* -->[ \t]*\r?$/gm, '').trim();
  if (!notes) throw new Error('Missing desktop release notes');
  return notes;
}
export function assertDraft(release, marker) {
  if (!release.draft) throw new Error('This version is already public. Choose a new version or retry R2 with all platforms unchecked');
  if (!release.body?.includes(marker)) throw new Error('Existing draft has a different source/platform selection. Use the same selection or remove the obsolete draft explicitly');
}
export function rewriteUpdater(updater, { version, repository, filenames, baseUrl }) {
  stableVersion(version);
  if (updater.version?.replace(/^v/, '') !== version || !updater.platforms || !Object.keys(updater.platforms).length) throw new Error('Missing updater platforms or incorrect version');
  const base = new URL(baseUrl);
  if (base.protocol !== 'https:' || base.search || base.hash || base.pathname !== '/') throw new Error('Download base must be an HTTPS origin');
  const prefix = `https://github.com/${repository}/releases/download/zditor-v${version}/`;
  const result = structuredClone(updater);
  for (const [key, platform] of Object.entries(updater.platforms)) {
    if (typeof platform.signature !== 'string' || !platform.signature.trim() || !platform.url?.startsWith(prefix)) throw new Error('Invalid updater signature or release URL');
    const encoded = platform.url.slice(prefix.length);
    const filename = decodeURIComponent(encoded);
    if (!filenames.includes(filename) || encoded.includes('/') || filename.includes('/') || filename.includes('\\')) throw new Error(`Updater asset missing: ${filename}`);
    result.platforms[key] = { ...platform, url: `${base.origin}/zditor-v${version}/${encodeURIComponent(filename)}` };
  }
  return result;
}
// CEF installers are uploaded as zditor_cef_<version>_<os>_<arch>_<bundle><ext> (assetNamePattern in release.yml).
const CEF_ASSET = /^zditor_cef_(\d+\.\d+\.\d+)_(darwin|linux|windows)_(aarch64|x64|amd64|x86_64)_(app|appimage|deb|rpm|msi|nsis)\.(?:app\.tar\.gz|AppImage|deb|rpm|msi|exe)$/;
const CEF_ARCH = { aarch64: 'aarch64', x64: 'x86_64', amd64: 'x86_64', x86_64: 'x86_64' };
// The plain <os>-<arch>-cef entry mirrors Tauri's default <os>-<arch> entry for the Wry build.
const CEF_DEFAULT_BUNDLE = { darwin: 'app', linux: 'appimage', windows: 'msi' };
// CEF builds update from <os>-<arch>-cef-<bundle> (see src-tauri/src/updater_target.rs in the app),
// so they never receive the Wry build that the default <os>-<arch> keys point to.
export function cefUpdaterPlatforms(filenames, { version, repository, signature }) {
  const platforms = {};
  for (const filename of filenames) {
    const match = filename.match(CEF_ASSET);
    if (!match || match[1] !== version || !filenames.includes(`${filename}.sig`)) continue;
    const [, , system, arch, bundle] = match;
    const key = `${system}-${CEF_ARCH[arch]}-cef`;
    const entry = { signature: signature(`${filename}.sig`), url: `https://github.com/${repository}/releases/download/zditor-v${version}/${encodeURIComponent(filename)}` };
    platforms[`${key}-${bundle}`] = entry;
    if (bundle === CEF_DEFAULT_BUNDLE[system]) platforms[key] = entry;
  }
  return platforms;
}
export function mergeUpdaters(fragments, options) {
  const systems = ['darwin-aarch64', 'darwin-x86_64', 'linux-x86_64', 'windows-x86_64'];
  const required = [...systems, ...systems.map(system => `${system}-cef`)];
  const platforms = {};
  for (const fragment of [...fragments, { version: options.version, platforms: options.cefPlatforms }]) {
    if (fragment.version?.replace(/^v/, '') !== options.version) throw new Error('Updater fragment version mismatch');
    for (const [key, value] of Object.entries(fragment.platforms || {})) {
      if (platforms[key] && JSON.stringify(platforms[key]) !== JSON.stringify(value)) throw new Error(`Conflicting updater entry: ${key}`);
      platforms[key] = value;
    }
  }
  for (const key of required) if (!platforms[key]) throw new Error(`Missing desktop updater platform: ${key}`);
  const updater = { ...fragments[0], notes: updaterNotes(options.releaseBody), platforms };
  rewriteUpdater(updater, { ...options, baseUrl: 'https://download.zditor.com' });
  return updater;
}
export function assertNoDowngrade(currentVersion, nextVersion) {
  const current = stableVersion(currentVersion.replace(/^v/, '')).split('.').map(Number);
  const next = stableVersion(nextVersion).split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (next[i] > current[i]) return;
    if (next[i] < current[i]) throw new Error('Refusing to downgrade the R2 updater');
  }
}
export function githubCommand(args) {
  const result = spawnSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 });
  if (result.error) throw new Error(`GitHub command failed (${result.error.code || 'process error'}); API response omitted`);
  if (result.status !== 0) {
    const status = result.stderr?.match(/\(HTTP (\d{3})\)/)?.[1];
    throw new Error(`GitHub command failed (${status ? `HTTP ${status}` : `exit ${result.status}`}); API response omitted`);
  }
  return result.stdout.trim();
}
const gh = githubCommand;
export function findRelease(repository, tag) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) throw new Error('Invalid release repository');
  const [owner, name] = repository.split('/');
  // GraphQL supports both published releases and drafts with a pending tag.
  // Request only this release's metadata, never historical releases or assets.
  const query = 'query($owner:String!,$name:String!,$tag:String!){repository(owner:$owner,name:$name){release(tagName:$tag){databaseId tagName isDraft description}}}';
  const { release } = JSON.parse(gh(['api', 'graphql', '-f', `query=${query}`, '-f', `owner=${owner}`, '-f', `name=${name}`, '-f', `tag=${tag}`, '--jq', '{release: .data.repository.release}']));
  return release === null ? null : { id: release.databaseId, tag_name: release.tagName, draft: release.isDraft, body: release.description || '' };
}
function output(values) { for (const [key, value] of Object.entries(values)) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`); }
function required(names) { for (const name of names) if (!process.env[name]) throw new Error(`Configure ${name} before running this selection`); }
function main() {
  const command = process.argv[2];
  if (command === 'prepare') {
    const selected = Object.fromEntries(['desktop', 'ios', 'android', 'publish', 'cloudflare'].map(key => [key, process.env[key.toUpperCase()] === 'true']));
    const pkg = JSON.parse(fs.readFileSync('zditor/package.json', 'utf8'));
    const config = JSON.parse(fs.readFileSync('zditor/src-tauri/tauri.conf.json', 'utf8'));
    const plan = validatePlan({ sourceVersion: pkg.version, configVersion: config.version, requestedVersion: process.env.RELEASE_VERSION, androidMode: process.env.ANDROID_MODE, ...selected });
    if (plan.desktop || (plan.android && plan.publish) || plan.deliveryOnly) required(['GH_TOKEN']);
    if (plan.android && plan.publish) required(['ANDROID_KEYSTORE_BASE64', 'ANDROID_KEYSTORE_PASSWORD']);
    if (plan.cloudflare) required(['R2_ACCOUNT_ID', 'R2_BUCKET_NAME', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']);
    const source = execFileSync('git', ['-C', 'zditor', 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    if (!plan.deliveryOnly) {
      const pins = resolveDependencyPins('zditor', {
        ios: plan.ios,
        tauriRepository: process.env.TAURI_CEF_REPO || 'zizdlp/tauri-cef',
        excalidrawRepository: process.env.EXCALIDRAW_REPO,
      });
      output({ tauri_ref: pins.tauriRef, external_excalidraw_ref: pins.externalExcalidrawRef });
    }
    const tag = `zditor-v${plan.version}`;
    let releaseId = '';
    if (plan.desktop || (plan.android && plan.publish) || plan.deliveryOnly) {
      const repository = process.env.GITHUB_REPOSITORY;
      const existing = findRelease(repository, tag);
      const marker = `<!-- zditor-release:${JSON.stringify({ source, desktop: plan.desktop, ios: plan.ios, android: plan.android })} -->`;
      if (plan.deliveryOnly) {
        if (!existing || existing.draft) throw new Error('R2 retry requires an already published GitHub Release');
        if (!existing.body?.includes(`"source":"${source}"`)) throw new Error('R2 retry source_ref does not match the published release');
        output({ promote_latest: existing.body.includes('"desktop":true') });
      } else if (existing) {
        assertDraft(existing, marker);
        releaseId = String(existing.id);
      } else {
        fs.writeFileSync('release-notes.md', `${releaseNotes('zditor', plan.version)}\n\n${marker}\n`);
        gh(['release', 'create', tag, '--repo', repository, '--target', process.env.GITHUB_SHA, '--title', `Zditor v${plan.version}`, '--notes-file', 'release-notes.md', '--draft']);
        releaseId = String(findRelease(repository, tag)?.id || '');
        if (!/^\d+$/.test(releaseId)) throw new Error('Failed to resolve prepared release');
      }
    }
    output({ version: plan.version, source, tag, release_id: releaseId, delivery_only: plan.deliveryOnly });
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Release plan\n\nVersion: ${plan.version}\n\nApplication commit: ${source}\n\nDesktop: ${plan.desktop}; iOS: ${plan.ios}; Android: ${plan.android}; publish: ${plan.publish}; R2: ${plan.cloudflare}\n`);
  } else if (command === 'finalize') {
    const version = stableVersion(process.env.RELEASE_VERSION);
    const tag = `zditor-v${version}`;
    const repository = process.env.GITHUB_REPOSITORY;
    const release = JSON.parse(gh(['release', 'view', tag, '--repo', repository, '--json', 'isDraft,assets,body']));
    if (!release.isDraft || !release.body.includes(`"source":"${process.env.SOURCE_COMMIT}"`)) throw new Error('Expected the prepared draft and source');
    const filenames = release.assets.filter(asset => asset.size > 0).map(asset => asset.name);
    if (process.env.ANDROID === 'true') {
      const prefix = `Zditor_${version}_android_${process.env.ANDROID_TARGET}`;
      for (const suffix of ['.apk', '.aab', '.build-info.json', '.SHA256SUMS']) {
        if (!filenames.includes(prefix + suffix)) throw new Error(`Missing signed Android asset: ${prefix + suffix}`);
      }
    }
    if (process.env.DESKTOP === 'true') {
      const fragments = fs.readdirSync('desktop-updaters').map(directory => JSON.parse(fs.readFileSync(path.join('desktop-updaters', directory, 'platform-updater.json'), 'utf8')));
      const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'zditor-updater-'));
      try {
        // CEF jobs do not write updater JSON; their entries come from the signed CEF assets.
        gh(['release', 'download', tag, '--repo', repository, '--dir', temporary, '--pattern', 'zditor_cef_*.sig']);
        const cefPlatforms = cefUpdaterPlatforms(filenames, {
          version, repository, signature: name => fs.readFileSync(path.join(temporary, name), 'utf8'),
        });
        const updater = mergeUpdaters(fragments, { version, repository, filenames, releaseBody: release.body, cefPlatforms });
        const file = path.join(temporary, 'latest.json');
        fs.writeFileSync(file, `${JSON.stringify(updater, null, 2)}\n`);
        gh(['release', 'upload', tag, '--repo', repository, '--clobber', file]);
      } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
    }
    gh(['release', 'edit', tag, '--repo', repository, '--draft=false', `--latest=${process.env.DESKTOP === 'true'}`]);
  } else if (command === 'rewrite-updater') {
    const root = process.env.RELEASE_ASSETS_DIR;
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'latest.json'), 'utf8'));
    if (!manifest.notes?.trim()) {
      const release = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
      manifest.notes = updaterNotes(release.body);
    }
    const updater = rewriteUpdater(manifest, {
      version: process.env.RELEASE_VERSION, repository: process.env.GITHUB_REPOSITORY,
      filenames: fs.readdirSync(root), baseUrl: process.env.RELEASE_DOWNLOAD_BASE_URL,
    });
    fs.writeFileSync(path.join(root, 'latest.json'), `${JSON.stringify(updater, null, 2)}\n`);
  } else if (command === 'check-updater') {
    assertNoDowngrade(JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).version, process.env.RELEASE_VERSION);
  } else throw new Error('Expected prepare, finalize, rewrite-updater or check-updater');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); }
  catch (error) {
    // Child-process Error objects include stdout/stderr buffers: never dump them.
    console.error(`Release failed: ${error.message}`);
    process.exitCode = 1;
  }
}
