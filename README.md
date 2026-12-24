<p align="center">
  <a href="https://zditor.com/en"><img src="assets/zditor.png" width="64" height="64" alt="Zditor"></a>
</p>
<h1 align="center">Zditor Documentation</h1>
<p align="center">
  A local-first Markdown editor with a visual canvas and a native Agent.
</p>
<p align="center">
  <a href="https://github.com/zditor/zditor-docs/actions/workflows/release.yml"><img alt="Build" src="https://github.com/zditor/zditor-docs/actions/workflows/release.yml/badge.svg"></a>
  <a href="https://github.com/zditor/zditor-docs/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/zditor/zditor-docs"></a>
  <a href="https://github.com/zditor/zditor-docs/issues"><img alt="Issues" src="https://img.shields.io/github/issues/zditor/zditor-docs"></a>
</p>
<p align="center">
  <a href="https://discord.gg/ney3J4r3M"><img src="assets/social/discord.svg" height="28" alt="Discord"></a>
  <a href="https://www.youtube.com/@SeeLeyWang"><img src="assets/social/youtube.svg" height="28" alt="YouTube · @SeeLeyWang"></a>
  <a href="https://x.com/zzzdlp"><img src="assets/social/x.svg" height="28" alt="X · @zzzdlp"></a>
  <a href="https://space.bilibili.com/1448262500/"><img src="assets/social/bilibili.svg" height="28" alt="Bilibili · 哔哩哔哩"></a>
  <a href="https://xhslink.com/o/AvAtVl4cFwp"><img src="assets/social/xiaohongshu.svg" height="28" alt="小红书 · RedNote"></a>
  <a href="https://zditor.com/wechat"><img src="assets/social/wechat.svg" height="28" alt="微信 · WeChat"></a>
</p>
<p align="center">
  <strong>English</strong> &nbsp;·&nbsp; <a href="中文/README.md">简体中文</a> &nbsp;·&nbsp; <a href="japanese/README.md">日本語</a> &nbsp;·&nbsp; <a href="german/README.md">Deutsch</a>
</p>
<p align="center">
  <a href="https://zditor.com/en/docs"><strong>User guide</strong></a> &nbsp;·&nbsp; <a href="https://zditor.com/en/download"><strong>Get Zditor</strong></a> &nbsp;·&nbsp; <a href="https://github.com/zditor/zditor-docs/archive/refs/heads/main.zip"><strong>Download workspace ZIP</strong></a>
</p>
<p align="center">
  <video src="https://github.com/user-attachments/assets/a06deb59-7c05-4b76-9573-3d4409b5a504" controls playsinline preload="metadata" width="850"></video>
</p>
<p align="center">
  <sub>English audio and captions · 5:34</sub> &nbsp;·&nbsp; <a href="https://assets.zditor.com/docs/snowline-be064713d9b1/Zditor-Snowline-EN-4K.mp4">Watch in 4K</a>
</p>

## Contents

[Getting started](#getting-started) · [User guides and examples](#user-guides-and-examples) · [Agent and Remote](#agent-and-remote) · [Skills](#skills)

## Getting started

1. [Download the ZIP](https://github.com/zditor/zditor-docs/archive/refs/heads/main.zip) and extract it. In Zditor, [open the folder](https://zditor.com/en/docs/quickstart) that contains this README and `assets`.
2. Browse the journals in [English](english/README.md), [简体中文](中文/README.md), [日本語](japanese/README.md) or [Deutsch](german/README.md). Open a journal’s `.md` file and the matching `.excalidraw` file side by side.
3. To reuse a journal, copy its entire folder, including the images, document theme and canvas style. Keep the shared `assets` folder in place for the PDF and film library.

## User guides and examples

| Topic | Online guide | In this workspace |
| --- | --- | --- |
| **Writing** | [Text formatting](https://zditor.com/en/docs/text-marks) · [Revisions](https://zditor.com/en/docs/revisions) | [Review a draft](english/Zditor%20Annotations%20and%20Revisions%20Guide.md) |
| **Canvas** | [Drawing tools](https://zditor.com/en/docs/canvas) · [Notes to slides](https://zditor.com/en/docs/writing-canvas) | [Snowline](english/Journals/Snowline/Snowline.md) · [Canvas](english/Journals/Snowline/Snowline.excalidraw) |
| **Research** | [PDF annotations](https://zditor.com/en/docs/pdf-annotations) · [Math formulas](https://zditor.com/en/docs/math-formulas) | [Paper notes](english/Transformer%20Paper%20Notes.md) · [PDF](assets/library/papers/attention.pdf) · [Equations](english/mathematics/README.md) |
| **Diagrams and code** | [Mermaid](https://zditor.com/en/docs/mermaid) · [Code blocks](https://zditor.com/en/docs/code-blocks) | [Diagrams](english/Mermaid%20Guide.md) · [Code samples](english/Code%20Examples.md) |
| **Collections** | [SuperTag](https://zditor.com/en/docs/supertag) · [Data views](https://zditor.com/en/docs/data-views) | [Film list](english/Viewing%20Guide.md) · [Tag setup](english/SuperTag%20Guide.md) |

## Agent and Remote

- [Agent](https://zditor.com/en/docs/agent-guide) can work with files in the open folder. Learn how to [add a skill](https://zditor.com/en/docs/agent-skills) for a recurring task.
- [Remote](https://zditor.com/en/docs/remote) lets you edit files and continue Agent conversations on your desktop from another device. Keep Zditor running on the host computer.

## Skills

| Runtime | Skills |
| --- | --- |
| Codex and Zditor Native Agent | `zditor-syntax`, `import-excel` |
| Zditor Native Agent only | `img-gen`, `music-gen`, `speech-gen`, `video-gen` |

<details>
<summary>Install skills from a Git clone</summary>

Clone the repository to install skills. The workspace ZIP includes only the documents and their assets.

```sh
git clone --depth 1 https://github.com/zditor/zditor-docs.git
cd zditor-docs
```

**Zditor Native Agent** · `./scripts/install-skills.sh --target zditor`

**Codex** · `./scripts/install-skills.sh --target codex`

[Installation guide](https://github.com/zditor/zditor-docs/blob/main/AGENTS.md) · [manifest.json](https://github.com/zditor/zditor-docs/blob/main/skills/manifest.json)

</details>
