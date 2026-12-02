# 统一构建与发布

所有应用平台共用 **Actions → Release Zditor → Run workflow** 一个入口：
`.github/workflows/release.yml`。桌面、iOS、Android 和 R2 已合并为同一个 workflow 内的任务，不再保留独立 workflow 文件或入口。
Actions 侧栏保留发布入口与 `Check release tooling` 自动检查。推送 `v*` 标签不单独触发构建。
一次性的文档媒体迁移 workflow 已归档到 `docs/maintenance/upload-doc-assets.yml`，
使用不同的 bucket 和清单；恢复资源可按 [文档资源说明](r2-assets.md) 执行本地 CLI。

## 使用方式

| 输入 | 默认值 | 用途 |
| --- | --- | --- |
| `source_ref` | `main` | 应用仓库的分支、标签或完整提交；预检后固定为同一个 SHA |
| `version` | 留空 | 沿用源码版本；填写时必须与 `package.json`、`tauri.conf.json` 一致 |
| `desktop` | 开 | macOS ARM64/Intel、Windows、Linux，分别构建 Wry 与 CEF，共 8 个任务 |
| `ios` | 开 | 签名归档并校验 iOS；发布时上传 TestFlight |
| `android` | 开 | 构建所选架构的 APK 和 AAB |
| `android_target` | `aarch64` | 也支持 `armv7`、`i686`、`x86_64`，每次一个 ABI |
| `android_mode` | `release` | `debug` 可安装测试；正式发布要求 `release` |
| `publish` | 关 | 开启后上传 TestFlight、签名 Android，并在所选任务全部成功后公开 GitHub Release |
| `cloudflare` | 关 | 发布成功后同步 Release 安装包至现有 R2 下载 bucket；必须同时开启 `publish` |
| `what_to_test` | 留空 | TestFlight 简体中文测试说明 |

建议先关闭 `publish` / `cloudflare` 跑一次构建：桌面产物保存在 GitHub **草稿** Release，
Android 保存未签名的 Actions artifacts，iOS 完成签名归档与 IPA 内容校验但不上传。
构建模式仍需要各平台签名/校验凭据，且桌面暂存草稿需要 `RELEASE_TOKEN`。

正式发布时，选择需要的平台，开启 `publish` 和 `cloudflare`（仅发布 iOS 时关闭 `cloudflare`）。
三端使用源码中的同一个版本，先在应用仓库更新版本、changelog 并合并，再运行此入口。
桌面/Android 统一使用 `zditor-vVERSION` Release 标签。iOS 的构建号由 run number / attempt 自动生成，
内部测试组从 `TESTFLIGHT_INTERNAL_GROUP_IDS` 读取。iOS 不提交 App Store 正式审核；Android 渠道是 GitHub Release＋R2。

## 流程与失败恢复

1. **预检**会检查平台选择、版本和 Android/R2 凭据，并锁定应用提交。`vendor/tauri` 和 `vendor/excalidraw`
   随应用一起构建。旧版源码的外部依赖从 `tauri-cef.ref` 或 `zditor-excalidraw.ref` 读取完整提交。
   选择 iOS 时还会核对这些外部依赖的 TestFlight 清单。Release 说明取自应用 changelog，并记录来源及平台选择。
2. **平台任务**：并行运行 8 项桌面构建、iOS 构建/上传、Android 构建/签名。桌面与已签名 Android 文件先上传草稿。
3. **公开 Release**：所有所选任务成功后，汇总各桌面目标独立保存的 updater 元数据，检查 4 个目标的签名和安装包及 Android 签名产物齐全，再将草稿转为正式 Release。Android 单独发布不会改变 GitHub 的桌面 latest 标记。
   CEF 版写入同一个 `latest.json`，但使用独立的 `<os>-<arch>-cef[-<安装包类型>]` 条目（如 `darwin-aarch64-cef-app`、`windows-x86_64-cef-nsis`），由带签名的 `zditor_cef_*` 文件生成；
   应用的 CEF 构建只查这些条目，因此更新后仍是 CEF 版。4 个目标的 CEF 条目缺一不可。
4. **R2**：认证下载并核对所有 Release 文件，安装包全部上传成功后才写版本目录及根目录 `latest.json`。
   更新器 URL 必须指向当前 Release 中实际存在、带签名的文件；拒绝将 R2 更新器降级。
   Android 单独发布只上传版本目录，不修改桌面更新器。
   保留原有 R2 multipart 修复：1 GiB 以下单次 PUT、classic 传输客户端、请求重试及整文件重试。
5. **汇总**：Actions summary 显示锁定的源码、版本和各阶段结果。

运行失败可使用 GitHub 的 **Re-run failed jobs**，保留原运行的输入与成功任务。
也可以使用同一源码 SHA、版本与平台选择重新运行整个流程：只复用相同来源/平台的草稿，拒绝往已公开 Release 覆盖构建。
已有旧流程草稿没有来源标记时会被拒绝，需要先手动确认并删除过时草稿，或使用新版本。

iOS 上传是独立的外部操作：如果 iOS 已成功而其他平台失败，TestFlight 构建会保留；草稿与 R2 不会提前发布。
重新运行**全部**任务会生成新的 iOS 构建号。优先只重跑失败任务。

若 GitHub Release 已公开，只有 R2 阶段失败，可只重跑失败任务；也可在相同入口中：
取消所有平台、开启 `publish` 与 `cloudflare`，填写该 Release 的版本和原应用 SHA。
此时只同步已公开的 Release，根据来源记录决定是否更新桌面 updater，不重新构建或重新上传 TestFlight。

发布运行共用一个 concurrency group，不取消正在运行的发布；GitHub concurrency 最多保留一个 pending 运行，
请等待前一次结束后再发起下一次发布，避免连续提交导致旧的 pending 运行被替换。

## 公开构建与 fork 限制

当前按项目选择继续在公开的 `zditor-docs` 构建，使用标准 GitHub-hosted runner。
不会将应用 `.git` 或整仓源码作为发布附件上传；发布说明、版本、提交标识、安装包和构建结果是公开信息。
公开构建日志在编译失败时仍可能出现代码片段；安装包也不提供防逆向保证，不能把本方案当作严格的源码保密环境。

原生构建任务仅允许在 `zditor/zditor-docs` 的手动发布上下文运行，fork 中会跳过这些任务。
禁用私有应用构建的 npm、Gradle、Rust 和 iOS target/Frameworks 缓存，保留不含应用代码的系统 apt 包缓存。
维护时需要同时删除此前生成的这类缓存，避免旧内容继续保留。取消缓存会增加依赖下载和编译时间。

GitHub **不允许公开仓库关闭 fork**；`allow_forking=false` 仅适用于组织拥有的私有仓库。
可通过仓库 Actions 设置要求所有外部贡献者的 fork PR 工作流经维护者审批，但这不禁止 fork/clone 本身，
也不改变公开日志、artifacts 和安装包的访问范围。

Release 预检按目标 tag 查询少量元数据（兼容尚未创建 tag 的草稿），不读取历史 Release 的全部附件，
避免历史增长导致 `ENOBUFS`。GitHub 命令错误只报告错误码，不将响应缓冲区打印到日志。

## 构建成本与其他云服务

公开仓库的标准 GitHub-hosted runner 免费。若将来改用私有仓库，按 2026-11-07 的官方标准单价
（Linux $0.006/分钟、Windows $0.010/分钟、macOS $0.062/分钟），以及 11 月 1 日成功作业耗时折算：

| 部分 | 计费分钟 | 未扣套餐额度的同耗时估算 |
| --- | --- | --- |
| 桌面 8 个任务 | macOS 186、Windows 102、Linux 87 | $13.07/次 |
| iOS | macOS 44 | $2.73/次 |
| Android（耗时假设） | Linux 60–120 | $0.36–0.72/次 |

合计约 $16–17/次，不含存储、重试；实际机器规格、缓存命中与构建耗时会改变结果。
当前已禁用应用缓存，不能将旧运行耗时视为后续耗时保证。
参考 [GitHub runner 单价](https://docs.github.com/en/billing/reference/actions-runner-pricing) 和
[计费说明](https://docs.github.com/en/actions/concepts/billing-and-usage)。

Cloudflare Workflows 可以编排触发、等待和重试任务，但不提供 Xcode/macOS 或 Windows 构建环境，
把编排迁过去不会自动免除外部 runner 的编译成本。Cloudflare Containers 提供 Linux 环境，不能直接承接 Xcode 构建。
参考 [Workflows](https://developers.cloudflare.com/workflows/get-started/guide/) 和
[Containers 环境](https://developers.cloudflare.com/containers/concepts/architecture/)。

Xcode Cloud 支持 Apple 平台构建，Apple Developer 会员包含每月 25 个计算小时；
100 小时套餐为 $49.99/月。按旧 iOS 作业 44 分钟粗估，25 小时理论上覆盖约 34 次，接入后需重新测量。
iOS 已有 Xcode 工程及共享 scheme，可优先评估接入；当前桌面 Tauri/Rust/CEF 构建还需额外适配。
本流程尚未启用 Xcode Cloud，也不会自动购买套餐。
参考 [Apple 额度和价格](https://developer.apple.com/xcode-cloud/get-started/)。

## 凭据与配置

沿用现有仓库配置，不读取或提交真实密钥：

| 范围 | Secrets / Variables |
| --- | --- |
| 源码与依赖 | `REPO`、`DEPLOY_TOKEN`。使用外部 Tauri 的旧版源码可配置 `TAURI_CEF_REPO`（默认 `zizdlp/tauri-cef`），使用独立 Excalidraw 仓库时需 `EXCALIDRAW_REPO` |
| GitHub Release | `RELEASE_TOKEN`：对本仓库 Release 的写权限 |
| 桌面更新器签名 | `TAURI_SIGNING_PRIVATE_KEY`、`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` |
| macOS 签名/公证 | 现有 `APPLE_CERTIFICATE`、`APPLE_CERTIFICATE_PASSWORD`、`APPLE_KEYCHAIN_PASSWORD`、`APPLE_SIGNING_IDENTITY`、`APPLE_ID`、`APPLE_ID_PASSWORD`、`APPLE_TEAM_ID`、Apple API 配置 |
| iOS | `APPLE_TEAM_ID`、`APPLE_API_KEY`、`APPLE_API_ISSUER`、`APPLE_API_KEY_P8`；变量 `IOS_BUNDLE_ID`、`IOS_USES_NON_EXEMPT_ENCRYPTION`、`TESTFLIGHT_INTERNAL_GROUP_IDS` |
| Android 正式签名（新增，必需） | Secrets：`ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD` |
| Android 签名（可选覆盖） | 变量 `ANDROID_KEY_ALIAS`（默认 `upload`，兼容同名旧 secret）；secret `ANDROID_KEY_PASSWORD`（默认复用 keystore 密码） |
| R2 下载 bucket | `R2_ACCOUNT_ID`、`R2_BUCKET_NAME`、`R2_ACCESS_KEY_ID`、`R2_SECRET_ACCESS_KEY` |
| CDN 清缓存（可选，成对配置） | `CLOUDFLARE_ZONE_ID`、`CLOUDFLARE_API_TOKEN` |
| 下载域名（可选变量） | `RELEASE_DOWNLOAD_BASE_URL`，默认 `https://download.zditor.com`，必须是 HTTPS origin |

R2、Cloudflare、GitHub 和 Apple 凭据直接复用仓库现有 secrets，无需新增或复制。
新增的两项仅在 Android 正式发布时必需：Android 必须使用长期保持一致的签名密钥，
R2 的访问凭据不能替代 APK 签名文件；旧 Android workflow 仅构建未签名文件，因此没有这类凭据。
只构建 Android（包括 debug 安装测试）、发布桌面/iOS 或同步 R2 都不要求 Android 签名 secrets。

Android keystore 的 base64 内容应在本机生成并保存为 Actions secret；使用现有发布签名密钥，
保持后续版本可覆盖安装。签名步骤先 zipalign，再 apksigner；AAB 使用 jarsigner，校验失败不会上传。
密钥只在临时目录解码并自动删除，密码通过环境参数传递。
别名默认 `upload`；已有 keystore 使用其他别名时设置普通仓库变量 `ANDROID_KEY_ALIAS`，无需把别名保存为 secret。
私钥密码默认沿用 `ANDROID_KEYSTORE_PASSWORD`；只有已有密钥的两种密码不同时才额外设置 `ANDROID_KEY_PASSWORD`。
已有同名 alias/password secrets 继续生效，不覆盖已有签名身份。

iOS 仍只保存 JSON 发布结果，不在公开仓库上传 IPA、证书或 dSYM。更多配置见
[iOS 文档](ios-testflight.md) 和 [Android 文档](android-build.md)。R2 仍使用应用下载 bucket，
不与 [文档资源 bucket](r2-assets.md) 混用。Cloudflare 清缓存只清理 `latest.json`，不全站清缓存；
未配置清缓存凭据时，旧缓存最多持续原有 TTL，请在域名上让 `latest.json` 遵循源站 `no-cache`。

## 本地校验

```sh
node --test scripts/release-core.test.mjs
bash -n scripts/release-android.sh scripts/release-r2.sh
actionlint -shellcheck= .github/workflows/*.yml
```

本地测试模拟 GitHub/R2 CLI，不触发真实构建、上传或发布。
