# Proposal

## Why

v1 的功能、行为规格和用户麦克风验收都已完成，需要一次可回溯的发布收口：文档与状态一致、构建通过、版本号确定，并打上 `v0.1.0` tag。

## What Changes

- 更新 README、STATUS、执行清单和 CHANGELOG，反映 v1 已完成。
- 记录用户完成浏览器与麦克风验收的结果。
- 将 `package.json` 版本设为 `0.1.0`，打 annotated tag `v0.1.0`。
- 不改变任何用户可见行为，因此 `skip_specs: true`。

## Capabilities

### New Capabilities

（无；这是发布收口，不改变行为契约。）

### Modified Capabilities

（无。）

## Impact

- 仅文档、版本号与 Git tag；无代码行为、依赖或数据格式变化。
