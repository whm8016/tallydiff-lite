# TallyDiff Lite

Find missing payments, mismatched amounts and repeated IDs across two CSV or TSV exports. Work locally in your browser or at a terminal. Includes an English and Chinese interface.

[Try it in your browser](https://tallydiff-lite.stirringquince16.chatgpt.site/?via=github) · [Download the free ZIP](https://github.com/whm8016/tallydiff-lite/releases/latest/download/TallyDiff-Lite-1.0.zip) · [中文说明](#中文说明)

| What do you have? | Free example | 中文入口 |
| --- | --- | --- |
| Orders and payment records | [Split payments, fees and refunds](https://tallydiff-lite.stirringquince16.chatgpt.site/excel-en?via=github) | [试算分笔、手续费与退款](https://tallydiff-lite.stirringquince16.chatgpt.site/excel-zh?via=github) |
| Shopify orders and individual transactions | [Check CSV files by order number](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-reconciliation?via=github) | [按订单号核对 Shopify 交易](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-duizhang?via=github) |
| Payout summaries and bank deposits | [Compare bank references in Excel](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-reconciliation-excel-template?via=github) | [按银行参考号核对入账](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-duizhang-moban?via=github) |

[Download the free payout workbook · 免费结算对账表 (.xlsx)](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Check.xlsx)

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

## Worked example for Shopify Payments

Open the [free Shopify checker](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-reconciliation?via=github). The built-in example uses these fictional [orders](sample/shopify-orders.csv) and [transactions](sample/shopify-transactions.csv). Use the dedicated web page for this example. The generic Lite CLI has no Shopify import rules.

Both eligible totals are $265.99 before fees. These rows show why a difference of $0.00 still needs a review.

| Order | What happened | Check |
| --- | --- | --- |
| #1041 | Two line items, one $84.00 total | Count the total once. |
| #1042 | A $120.00 charge and a $20.00 refund | Keep both rows. Their sum equals the $100.00 remaining on the order. |
| #1043 | The charge is $47.99 against $49.99 | Inspect the $2.00 shortfall. |
| #1044 | $32.00 order with no matching charge | Check the payment method and payout date. |
| #1045 | $34.00 charge without a matching order | Check whether the order export is complete. |

A separate −$4.00 adjustment has no order ID. Keep it separate when tying out a deposit. These matched order totals cannot establish what arrived at the bank.

To check a fee manually, try the [altered transactions](sample/shopify-transactions-fee-check.csv). For #1041, amount $84.00 less fee $2.40 gives $81.60. The exported net says $81.63. Find the $0.03 discrepancy in the [seven-sheet sample report](https://tallydiff-lite.stirringquince16.chatgpt.site/TallyDiff-en-shopify.xlsx?via=github). The paid companion checks this arithmetic on your own data. It cannot verify the fee rate in your contract.

For your own store, keep the original English headers in the [order CSV](https://help.shopify.com/en/manual/fulfillment/managing-orders/exporting-orders) and the [transaction-level payout CSV](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/view-details). Filter to one currency and the same orders, payment channel and refund window. Use the transaction export rather than a payout summary.

## Check a bank deposit

In the [payout workbook](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Check.xlsx), a payout and a bank deposit both show 82.13. Their references are BR-413 and BR-414. Compare the references before accepting this pair. A blank deposit is also different from an explicit 0.00.

The two blank sheets each accept 40 manually paired records. Enter the payout reference, currency and amount beside the bank's corresponding fields. Keep one-to-many deposits for a separate review. The workbook works offline without an account, macros or a bank connection.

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

用 [Shopify 专用网页](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-duizhang?via=github) 核对英文表头的订单与逐笔交易 CSV。示例两边均为 265.99 美元。#1043 少 2 美元，#1044 单边 32 美元，#1045 另一边多 34 美元。退款单和附加商品行须分别核实。[七页示例报告](https://tallydiff-lite.stirringquince16.chatgpt.site/TallyDiff-zh-shopify.xlsx?via=github) 另植入了 #1041 的净额误差 0.03 美元。此处不核验银行实际到账。

只有结算汇总和银行流水时，可直接下载[免费中英 Excel 表](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Check.xlsx)。示例中有两笔 82.13，参考号相差一位，仍须复核。每张空表可手工填入 40 对记录。多笔合并入账要单独核实。

## Other formats

Lite is free for personal or business use. [TallyDiff Pro](https://howler16040.gumroad.com/l/kecfmm?utm_source=github&utm_medium=readme&utm_campaign=tallydiff) is a $9 one-time purchase from the same developer. It includes a general XLSX/CSV reader with a five-sheet Excel report and a separate Shopify CSV tool with a seven-sheet report. Both run offline for up to 25,000 rows per file.

The author retains copyright in TallyDiff. You may run and study Lite and share its output. Third-party components retain their own licenses, included in THIRD-PARTY.txt.

