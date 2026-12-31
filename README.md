# TallyDiff Lite

Find missing payments, mismatched amounts and repeated IDs across two CSV or TSV exports. Work locally in your browser or at a terminal. Includes an English and Chinese interface.

[Try it in your browser](https://tallydiff-lite.stirringquince16.chatgpt.site/?via=github) · [Download the free ZIP](https://github.com/whm8016/tallydiff-lite/releases/latest/download/TallyDiff-Lite-1.0.zip) · [中文说明](#中文说明)

[Try the Excel example](https://tallydiff-lite.stirringquince16.chatgpt.site/excel-en) · [试算手续费、分笔和退款](https://tallydiff-lite.stirringquince16.chatgpt.site/excel-zh)

![Sample comparison showing four exceptions even though both totals match](sample/compare.png)

## The two 569.00 totals

Try the included [orders](sample/orders.csv) and [payouts](sample/payouts.csv). Both add up to 569.00. Four IDs need a closer look.

| ID | Order | Paid | Paid less order | What to check |
| --- | ---: | ---: | ---: | --- |
| OD-004 | 32.00 | — | −32.00 | No payout with this ID |
| OD-009 | — | 37.00 | +37.00 | No order with this ID |
| OD-003 | 48.00 | 43.00 | −5.00 | Order paid short |
| OD-002 | 126.50 | 126.50 | 0.00 | Two payments of 100.00 and 26.50 |

The first three cancel each other out. The fourth shows why automatically dropping duplicates can change the answer. These are synthetic records.

## When gross and net disagree

The [second worked example](https://tallydiff-lite.stirringquince16.chatgpt.site/excel-en) pairs four orders with six payout entries. Gross orders total 219.00 and the paid amount is 211.99. Subtracting 7.00 in order fees leaves a 0.01 gap. There is still a 14.00 order and a 14.00 payout with different IDs. You can switch the fee and tolerance settings for those sample records, then inspect the corresponding report without signing up.

To try the same source data in Lite, save each sheet as a separate CSV and compare the gross amounts. Calculate net amounts in your spreadsheet first if you need to subtract fees. Avoid subtracting fees a second time from a net export.

## Use the browser

Download this repository and open `TallyDiff-Lite.html` locally in current desktop Chrome or Edge. No additional software is required. Select two exports, confirm the suggested ID and amount columns and compare. Click any filter to narrow the view. CSV export always contains every group and the source record numbers.

## Use the CLI

Node.js 22 or newer. Install the pinned dependency once, then work offline. The report goes to stdout and the diagnostic summary goes to stderr.

```sh
npm ci --ignore-scripts
node compare.mjs sample/orders.csv sample/payouts.csv --review > review.csv
npm test
```

If several headers could be the ID or amount, the CLI stops and asks for a choice. Use the exact header names below. Rename identical headers first.

```sh
node compare.mjs orders.csv payouts.csv --left-id Reference --left-amount Gross --right-id Ref --right-amount Payment
```

Diagnostics, including which columns were used and how many amounts were excluded, go to stderr. Check the exit code before consuming a redirected report. A nonzero exit means no valid report was generated.

## What the tests verify

- A reference implementation independently totals 180 pairs of generated exports. The comparison checks the number of distinct IDs, individual differences, totals and which pairs can be classified as matched.
- The comparison engine uses integer cents and a map of ID groups. Every source row retains its original record number. An unreadable amount prevents a group from being marked as matched.
- A separate precision test exercises the engine with 25,000 rows on each side, all IDs different. This is a synthetic boundary test. Lite file input stays limited to 500 rows per side.
- The CLI tests run actual child processes to verify the example output, handling of ambiguous columns and rejected oversized input.

## Comparison rules

- The same trimmed, case-sensitive ID must be present on both sides. Preserve leading zeros. IDs that look like scientific notation are unsafe to compare.
- Sum all rows per ID in integer cents. Repeat IDs always require review. Unknown amounts do not pass as zero. An unavailable amount is excluded from the total and its group cannot pass.
- Keep amounts in the same currency, on the same gross or net basis. A comma groups thousands, a dot separates cents. Up to two decimals, with negative refunds. A missing side counts as zero only when calculating the difference.
- Limits per file are 500 rows, 120 columns and 2 MB. Use one header row and no subtotal or footer rows. Import the ID column as text if opening the result with a spreadsheet program. CSV text starting with formula-like characters is prefixed with an apostrophe.
- This tool cannot verify bank settlement or detect a shared mistake in both files. Check the original records before taking action. Do not put sensitive data or actual order exports in public issues.

## 中文说明

用桌面新版 Chrome 或 Edge 打开 `TallyDiff-Lite.html`，选择订单表和收款表，核对编号与金额列，点击开始核对。每份 CSV 或 TSV 支持 500 行、120 列、2 MB。两份样表都是 569 元，实际有 4 个编号需要复核。工具按编号汇总，保留分笔记录提示。金额按分计算，不换汇。表格只在本机处理。请勿在公开反馈中附上真实账单或客户资料。

## Other formats

Lite is free for personal or business use. For native XLSX import, fee deductions, per-ID tolerance, larger files and a five-sheet Excel report, the same developer offers [TallyDiff Pro](https://howler16040.gumroad.com/l/kecfmm?utm_source=github&utm_medium=readme&utm_campaign=tallydiff).

The author retains copyright in TallyDiff. You may run and study Lite and share its output. Third-party components retain their own licenses, included in THIRD-PARTY.txt.

