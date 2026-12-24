# loop-prompt.md — 推荐的持续开发 loop

在 omarchy 上：

```sh
cd ~/Code/nsh-tonenote
claude
```

然后粘贴下面整段（**动态模式**：不写间隔，由模型用 `ScheduleWakeup` 自定下一次唤醒，适合长任务连续推进）：

```text
/loop 你是 NSH Tone 的持续开发代理，当前目录 ~/Code/nsh-tonenote。严格按 CLAUDE.md 的续跑协议与 PLAN.md 的当前阶段执行：读档（PLAN.md → STATUS.md → docs/decisions.md 最新条目）→ 跑 `node scripts/progress.mjs --next 5` 取第一项 → `--set <id> in_progress` → 实现并真实验证 → 填 TSV 证据并通过 `node scripts/progress.mjs --check` → `--set <id> done` → 更新 STATUS.md → git commit → 继续下一项。

规则：
- 每轮只推进一个完整条目/子任务；大任务（W-02 fork、W-03 theme 管线等）拆成小步，每完成一小步就更新 STATUS.md 并 commit，再继续。
- 只要还有可做项，结束本轮前调用 ScheduleWakeup 自定下一次唤醒（delaySeconds 60–300，reason 写明下一项是什么），不要停。
- 全部完成（`--check --strict` 0 违规）或所有剩余条目均为 blocked 时，调用 ScheduleWakeup(stop:true) 停止并汇报最终进度与未决项。
- 需要用户拍板的问题写入 STATUS.md「NEEDS INPUT」与 docs/decisions.md 的 Pending，条目置 blocked；还有其它可做项就继续，没有就停止并说明。
- 环境：已有 nsh、node、bun、git、gh；cargo/rustc 缺失，需要 Rust（W-02 fork NSH）时用 rustup 或 mise 安装并记入 STATUS.md。首次运行先 `git init`（分支 work/p0）并初始提交；不 push、不 force-push。
- 绝不伪造证据：文件/测试/截图不存在不得置 done。范围以 PLAN.md 与 docs/decisions.md 为准，不自行扩张或缩减。
```

如果更喜欢固定节奏，可以用定时版本（注意：模型仍会在每轮结束时自行安排下一次，定时版本只是保底心跳）：

```text
/loop 30m 继续 NSH Tone：按 CLAUDE.md 执行一轮（读档 → progress --next 第一项 → 实现验证 → 证据/门禁 → STATUS → commit），完成后继续下一轮直到 `--check --strict` 为 0 违规。
```
