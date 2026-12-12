# Proposal

## Why

学习者目前只能回放自己的录音，缺少一个可信的标准参照。歌词逐行展示后，用户需要两种练习方式：整行听一遍自然读法，以及点单字听准确的声调读音。现有系统没有标准发音数据，本变更补充这一能力。

## What Changes

- 引入 **jyutnet 离线粤语音节库**（5,358 个香港男声、按 Jyutping 命名、CC BY 4.0）：单字按歌词标注的读音精确播放；多音节/整行可拼接播放。
- 可选接入 **Azure Speech 粤语神经语音**（默认 `zh-HK-HiuMaanNeural`）：整行优先自然朗读；未配置 key 或调用失败时自动回退离线音节拼接。
- 新增“发音设置”弹窗：Azure key、region、音色（HiuMaan/WanLung/HiuGaai）、整行优先自然语音开关；key 仅存本机 localStorage。
- 学习页新增行级喇叭与逐字点击播放，和用户录音共用单播放器、互斥协调。
- 标准发音提供 1.0/1.15/1.3/1.45/1.6 固定语速档位，以用户确认的 1.3× 为“适中”默认；离线音节先裁掉首尾静音、拼接间隔缩短到约 15ms。
- 更新隐私说明、资源署名、ADR 与准备脚本；默认离线，Azure 是显式可选增强。

## Capabilities

### New Capabilities

- `standard-pronunciation`: 整行/单字标准粤语发音播放、离线优先与 Azure 可选自然语音、音色配置、隐私边界。

### Modified Capabilities

- `line-recording`: 与标准发音共享单播放器；开始录音时停止标准发音，播放标准发音时停止用户回放。

## Impact

- 新增 `src/domain/model/pronunciation.ts`、`PronunciationSource`/`SpeechSettingsStore` 端口。
- 新增 `src/application/pronunciation/`、`src/adapters/pronunciation/`、`src/adapters/settings/`。
- 修改 `usePlayback`、`JyutpingText`、`LyricLineCard`、`SongPage`，新增发音设置弹窗。
- 新增 `microsoft-cognitiveservices-speech-sdk`（MIT，懒加载）；新增 `scripts/fetch-jyutnet.mjs`。
- jyutnet 音频约 22.3 MB，不提交 Git，首次运行 `pnpm setup:audio` 下载。
- 不改 IndexedDB schema；标准发音缓存仅在内存。
