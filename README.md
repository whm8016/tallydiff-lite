# TallyDiff Lite

Find missing payments, mismatched amounts and repeated IDs by order number. Compare two CSV or TSV exports locally in a browser or at a terminal. The hosted version also previews Excel workbooks on your device. The browser interface supports English and Chinese.

[Try it in your browser](https://tallydiff-lite.stirringquince16.chatgpt.site/?via=github) · [Download the free ZIP](https://github.com/whm8016/tallydiff-lite/releases/latest/download/TallyDiff-Lite-1.0.zip) · [中文说明](#中文说明)

| What do you have? | Free example | 中文入口 |
| --- | --- | --- |
| Shopify payouts and bank deposits | [Run the local Python check](#shopify-payout-reconciliation-skill) | [核对银行入账](#中文说明) |
| Amazon Flat File V2 settlement | [Find the missing $39.99 fee](https://tallydiff-lite.stirringquince16.chatgpt.site/amazon-settlement-report-v2?via=github) | [核对亚马逊 V2 文件并导出订单净额](https://tallydiff-lite.stirringquince16.chatgpt.site/amazon-jiesuan-v2?via=github) |
| One Excel file with two sheets | [Find eight short payments in 25,000 orders](#compare-two-worksheets) | [下载两万五千行样表并试算](#中文说明) |
| Two open spreadsheets | [Paste ID and amount from each](https://tallydiff-lite.stirringquince16.chatgpt.site/?lang=en&mode=paste&via=github#pastePanel) | [从 Excel 各粘贴两列](https://tallydiff-lite.stirringquince16.chatgpt.site/?lang=zh&mode=paste&via=github#pastePanel) |
| Orders and payment records | [Split payments, fees and refunds](https://tallydiff-lite.stirringquince16.chatgpt.site/excel-en?via=github) | [试算分笔、手续费与退款](https://tallydiff-lite.stirringquince16.chatgpt.site/excel-zh?via=github) |
| Shopify orders and individual transactions | [Check CSV files by order number](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-reconciliation?via=github) | [按订单号核对 Shopify 交易](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-duizhang?via=github) |
| Shopify Payments transactions for a bank deposit | [Print a PDF for one payout ID](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github) | [生成单笔结算单 PDF](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github) |
| A payout plus an Orders CSV from the same store | [Match billing names to orders](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github&example=names#billingPanel) · [Expected PDF](sample/payout-with-names-en.pdf) | [在结算单上加账单姓名](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github&example=names#billingPanel) · [看样单](sample/payout-with-names-zh.pdf) |
| Payout summaries and bank deposits | [Match unsorted lists by bank reference](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-reconciliation-excel-template?via=github&mode=bank#bankTool) | [粘贴乱序结算和入账记录](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-duizhang-moban?via=github&mode=bank#bankTool) |

[Download the free payout workbook · 免费结算对账表 (.xlsx)](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Check.xlsx)

![Sample comparison showing four exceptions even though both totals match](sample/compare.png)

## Compare two worksheets

1. [Download the fictional order workbook](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-25000-orders.xlsx). It contains 25,000 orders and 25,000 payments in a different order.
2. Open the [browser preview](https://tallydiff-lite.stirringquince16.chatgpt.site/?lang=en&via=github) on a desktop. Choose the workbook on the orders side and click **Use another sheet for payouts**.
3. Confirm **Order ID** and **Amount**, then select **Preview results**. Orders total $1,200,000.00. Payments total $1,199,988.00. Eight IDs account for the $12.00 shortfall.

To check it by hand, filter the payouts by ID. `OD-25000` is $5 short. Seven more are each $1 short. Try `OD-00041`, `OD-01238`, `OD-05771`, `OD-07724`, `OD-12345`, `OD-18499` and `OD-24371`.

The web preview shows totals and up to five details for XLSX or larger CSV and TSV files, up to 25,000 data rows and 8 MB per side. For the full five-sheet Excel report, see [the one-time offline edition](#other-formats). The [free CSV export](#use-the-browser) handles two CSV or TSV inputs up to 500 rows and 2 MB each.

## Paste two columns from Excel

Open [the paste tool](https://tallydiff-lite.stirringquince16.chatgpt.site/?lang=en&mode=paste&via=github#pastePanel), click **Fill an example**, then **Compare pasted rows**. To check your own sheets, copy just the ID and amount columns from each, in that order. Use the same currency and period. Keep IDs such as `001` as text. The web version checks up to 500 data rows and 2 MB per side in your browser. The downloadable Lite app uses files.

The [orders](sample/paste-orders.tsv) and [payments](sample/paste-payouts.tsv) both sum to 206.50. Payment `001` is 5.00 short. Order `003` has no payment for 32.00. Payment `004` adds 37.00 with no order. The two payments for `002` add to 126.50 and need to be checked before deduplication.

**Try a correction.** Change `004` to `003` on the payout side. The totals stay equal. Two single-sided exceptions turn into a 5.00 overpayment on `003`. There are now three IDs to review. A matching total cannot tell you which ID is right.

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

Try the [single-transaction net check](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-reconciliation?via=github#fee-check) with these [altered transactions](sample/shopify-transactions-fee-check.csv). For #1041, $84.00 less $2.40 in fees gives $81.60. The exported net says $81.63. Find the $0.03 discrepancy in cell H2 on the sixth sheet of the [sample report](https://tallydiff-lite.stirringquince16.chatgpt.site/TallyDiff-en-shopify.xlsx?via=github). The paid companion checks this arithmetic on your own files. It cannot verify the fee rate in your contract.

For your own store, keep the original English headers in the [order CSV](https://help.shopify.com/en/manual/fulfillment/managing-orders/exporting-orders) and the [transaction-level payout CSV](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/view-details). Filter to one currency and the same orders, payment channel and refund window. Use the transaction export rather than a payout summary.

## Print a Shopify payout statement

[Try 100 fictional payouts](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github&example=100) · [网页试算 100 笔虚构结算](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github&example=100). All 100 totals match, yet 20 rows need review. Compare rows 11 and 111, then [check the original CSV, 100 PDFs and index](100-payouts.md) · [中文核对步骤](100-payouts.md#中文核对步骤).

[See the worked example](shopify-payout-statement.md) or open the [seven-row CSV](sample/payout-statement.csv) and [expected PDF](sample/payout-en.pdf). In the second payout, two 0.03 differences cancel out. The free web page can export one PDF at a time. This separate web tool needs an English-header transaction export with Payout ID.

Before buying, [test all 100 PDF layouts on your device](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github&example=100#layoutTest). The test renders all 5,000 example rows locally. A single payout of up to 500 transaction rows is free to save.

[免费试排 100 份结算单](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github&example=100#layoutTest)。先在本机检查 5,000 行虚构交易能否完整排版。单笔不超过 500 行可免费保存，批量保存需买断版。

## Check a bank deposit

Try the [bank reference example](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-reconciliation-excel-template?via=github&mode=bank#bankTool). Both sample lists add up to $281.60. Only two references match. A $100 payout on BR-72 and a $100 credit on BR-74 still need separate checks. Edit BR-74 to BR-72 in the sample and compare again to see all three pairs match.

For posted records, copy three tab-separated columns per side, in order. Use the [Shopify payout summary](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/view-details) fields `Bank Reference`, `Total`, `Currency` and the corresponding reference, amount and currency from your statement. Omit names and account numbers. The web page checks 500 rows per side locally and exports CSV. It flags blank or repeated references and currency differences. Keep original records unchanged.

In the [payout workbook](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Check.xlsx), a payout and a bank deposit both show 82.13. Their references are BR-413 and BR-414. Compare the references before accepting this pair. A blank deposit is also different from an explicit 0.00.

The two blank sheets each accept 40 manually paired records. Enter the payout reference, currency and amount beside the bank's corresponding fields. Keep one-to-many deposits for a separate review. The workbook works offline without an account, macros or a bank connection.

## Shopify payout reconciliation skill

[See all five checks with source record numbers](skills/shopify-payout-reconciliation/README.md) · [查看五处待查记录](skills/shopify-payout-reconciliation/README.md#中文使用说明)

**Testing an agent that reads the result?** Run `python -I tests/test_handoff.py`. The [three-case test](tests/test_handoff.py) keeps both inputs at $160.00. With offsetting differences, the command succeeds but flags 14 items. The JSON preview shows 12 of them. The CSV has all 16 comparisons, including two that agree. A pending bank record stops the comparison. The test exercises the CLI, without invoking a model.

**Both sides total $415.60. Only one deposit agrees.** The [agent skill](skills/shopify-payout-reconciliation/SKILL.md) also runs as a standalone Python 3.9+ command. The script uses the standard library and needs no bank login or store connection.

[Download just the skill (ZIP)](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Skill-1.0.zip). Extract it, open the `shopify-payout-reconciliation` folder and run `python -I scripts/check_deposits.py --demo`. For an agent that supports local skills, use the extracted folder as the skill. Review the code and your agent's data access first.

If you downloaded this whole repository, run the following from its root. The demo reads no customer files.

```sh
python -I skills/shopify-payout-reconciliation/scripts/check_deposits.py --demo
```

| Bank reference | Eligible payout (USD) | Bank (USD) | What to check |
| --- | ---: | ---: | --- |
| BR-71 | 181.60 | 181.63 | +0.03 |
| BR-73 | 100.00 | 99.97 | −0.03 |
| BR-72 | 100.00 | — | Payout only |
| BR-75 | — | 100.00 | Bank only |
| 00076 | 34.00 | 34.00 | Agrees |

Both differences cancel, and the two unmatched $100 entries have different references. The example also contains a scheduled $55 payout. That record stays out of the total and appears separately for review.

**With your own files** use a Shopify Payments payouts summary with `Bank Reference`, `Total`, `Currency` and `Status`, plus a CSV of the relevant posted bank entries with `Bank Reference`, `Amount` and `Currency`. Each file can contain up to 500 records and 2 MB. Compare a single account, store and business entity. See the [column mapping options](skills/shopify-payout-reconciliation/SKILL.md#check-the-scope).

```sh
python -I skills/shopify-payout-reconciliation/scripts/check_deposits.py --payouts "payouts.csv" --bank "deposits.csv" --review-csv "review.csv"
```

The terminal shows counts and up to 12 review items by record number. The optional new CSV includes the signed differences and excludes the original references and balances. Keep it private. The script runs locally. When using a hosted agent, check what it can access or transmit before using real files.

### Agent review workflow

```mermaid
flowchart TD
    A["Shopify payout summary"] --> C["Local Python validation"]
    B["Posted bank deposits"] --> C
    C -->|Invalid inputs| D["Stop and explain the input error"]
    C -->|Valid inputs| E["Match bank references, check currencies and compare integer cents"]
    E --> F["Agent reads review_items and previews up to 12 exceptions"]
    E --> G["Optional local CSV with all comparisons"]
    F --> H["Review flagged records against the source files"]
    G --> H
```

**Try this with a local agent.** Ask it to run the [three test cases](tests/test_handoff.py), explain why a successful exit can still mean 14 items need review and identify which result includes all 16 comparisons. Use the synthetic fixtures only.

**用智能体试跑。** 只用仓库中的虚构样例运行 `python -I tests/test_handoff.py`。对照两组同为 160 美元的输入，一组全部相符，另一组有 14 条待查。终端只预览其中 12 条，完整 CSV 包含 16 条比对结果。第三组模拟银行记录尚未入账，程序停止，不能把它解读为差异数为零。

If you need a statement per payout, use the [free PDF tool](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github) with the separate **transactions** CSV. The [optional $9 bundle](https://howler16040.gumroad.com/l/kecfmm?utm_source=github&utm_medium=skillguide&utm_campaign=deposits) adds batch PDFs and Excel reporting. The Python check is free.

**Skill directories.** [Awesome ChatGPT](https://github.com/ai919/Awesome-ChatGPT/blob/588eb76c0d1942dc7bced2683df9987aa8c4b00a/docs/agents-mcp.md?plain=1#L51) and [AI-Compass](https://github.com/tingaicompass/AI-Compass/blob/b8d5873c7d82d4dec6aa6ffbf236c427537874e7/11.Skills/11.skills.md?plain=1#L2754) list this skill. The author retains copyright. For other automation tools, see [ToolIndex](https://toolindex.org/). This link is part of its submission process.

## Use the browser

Download this repository and open `TallyDiff-Lite.html` locally in current desktop Chrome or Edge. No additional software is required. Select two exports, confirm the suggested ID and amount columns and compare. Click any filter to narrow the view. CSV export always contains every group and the source record numbers.

## Use the CLI

Node.js 22 or newer. Install the pinned dependency once, then work offline. The report goes to stdout and the diagnostic summary goes to stderr.

```sh
npm ci --ignore-scripts
node compare.mjs sample/orders.csv sample/payouts.csv --review > review.csv
node compare.mjs sample/paste-orders.tsv sample/paste-payouts.tsv --review
npm test
```

If several headers could be the ID or amount, the CLI stops and asks for a choice. Use the exact header names below. Rename identical headers first.

```sh
node compare.mjs orders.csv payouts.csv --left-id Reference --left-amount Gross --right-id Ref --right-amount Payment
```

Diagnostics, including which columns were used and how many amounts were excluded, go to stderr. Check the exit code before consuming a redirected report. A nonzero exit means no valid report was generated.

## What the tests verify

Run `python -I tests/test_deposits.py` for the standalone bank check. The tests use the public command line, shuffled columns and records, an independent decimal comparison, repeated IDs, held payouts and output privacy checks.

- A reference implementation independently totals 180 pairs of generated exports. The comparison checks the number of distinct IDs, individual differences, totals and which pairs can be classified as matched.
- The comparison engine uses integer cents and a map of ID groups. Every source row retains its original record number. An unreadable amount prevents a group from being marked as matched.
- A separate precision test exercises the engine with 25,000 rows on each side, all IDs different. This is a synthetic boundary test. The offline Lite tool accepts 500 rows per side. The [hosted Excel preview](#compare-two-worksheets) can read 25,000 per side.
- The CLI tests run actual child processes to verify the example output, handling of ambiguous columns and rejected oversized input.

## Comparison rules

- The same trimmed, case-sensitive ID must be present on both sides. Preserve leading zeros. IDs that look like scientific notation are unsafe to compare.
- Sum all rows per ID in integer cents. Repeat IDs always require review. Unknown amounts do not pass as zero. An unavailable amount is excluded from the total and its group cannot pass.
- Keep amounts in the same currency, on the same gross or net basis. A comma groups thousands, a dot separates cents. Up to two decimals, with negative refunds. A missing side counts as zero only when calculating the difference.
- Limits per file are 500 rows, 120 columns and 2 MB. Use one header row and no subtotal or footer rows. Import the ID column as text if opening the result with a spreadsheet program. CSV text starting with formula-like characters is prefixed with an apostrophe.
- This tool cannot verify bank settlement or detect a shared mistake in both files. Check the original records before taking action. Do not put sensitive data or actual order exports in public issues.

## 中文说明

[亚马逊 V2 结算示例](https://tallydiff-lite.stirringquince16.chatgpt.site/amazon-jiesuan-v2?via=github)有 3 笔订单，净额合计 180.00 美元。另有 3 条没有订单号的明细，合计 −47.99 美元。报告总额为 132.01 美元。点击“模拟漏记一条费用”检查差额。核对范围仅限单份报告内的带符号金额。银行到账需要另外核实。

[下载虚构订单样表](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-25000-orders.xlsx)，在电脑上打开[在线预览](https://tallydiff-lite.stirringquince16.chatgpt.site/?lang=zh&via=github)。在订单一侧选择文件，点击「用另一张工作表作收款」。确认单号和金额对应 `Order ID` 和 `Amount`，点击「预览核对结果」。

订单和收款各 25,000 行，顺序不同。应收 1,200,000.00 美元，实收 1,199,988.00 美元。`OD-25000` 少收 5 美元，另有 7 笔各少收 1 美元。网页免费预览合计和最多 5 条明细，每侧上限 25,000 行、8 MB。完整的五页 Excel 报告可在[买断版](#other-formats)导出。

[单独下载免费技能包](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Skill-1.0.zip)，解压后进入 `shopify-payout-reconciliation` 文件夹，执行 `python -I scripts/check_deposits.py --demo`。只需要 Python 3.9 或更高版本，无需安装其他包。

[Shopify 结算与银行入账核对技能](skills/shopify-payout-reconciliation/SKILL.md)可独立运行。上方 Python 示例中两边都合计 415.60 美元。BR-71 多 0.03，BR-73 少 0.03。另有两笔 100 美元的参考号不同，需分别核实。计划结算的 55 美元单列，不计入合计。脚本按银行参考号查找，保留前导零，默认只显示统计和最多 12 条待查记录的序号。使用真实文件时请在可信设备上运行。结算汇总表和银行流水各限 500 条、2 MB。

查看[同日两笔结算的逐行核算](shopify-payout-statement.md#中文示例)和[预期 PDF](sample/payout-zh.pdf)。网页版支持免费逐笔保存结算单，需带 Payout ID 的交易 CSV。页面中的 100 美元示例故意放了两笔互相抵消的差错。

[从 Excel 直接粘贴](https://tallydiff-lite.stirringquince16.chatgpt.site/?lang=zh&mode=paste&via=github#pastePanel)，点“填入样例”，再点“核对粘贴的明细”。两张表都是 206.50 元，仍有 4 个编号要查。试着把右边的 `004` 改成 `003` 再核对，总额不变，待查变成 3 个，`003` 多收的 5 元和 `001` 少收的 5 元正好抵消。真实账单请回到原始流水查证单号。粘贴功能只在网页上提供。

用桌面新版 Chrome 或 Edge 打开 `TallyDiff-Lite.html`，选择订单表和收款表，核对编号与金额列，点击开始核对。每份 CSV 或 TSV 支持 500 行、120 列、2 MB。两份样表都是 569 元，实际有 4 个编号需要复核。工具按编号汇总，保留分笔记录提示。金额按分计算，不换汇。表格只在本机处理。请勿在公开反馈中附上真实账单或客户资料。

如果核对的是扣费后的净额，先[试算单笔 Shopify 交易](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-duizhang?via=github#fee-check)。84.00 减 2.40 应是 81.60，示例记录却是 81.63。第六张工作表 H2 标出两者相差 0.03。

用 [Shopify 专用网页](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-duizhang?via=github) 核对英文表头的订单与逐笔交易 CSV。示例两边均为 265.99 美元。#1043 少 2 美元，#1044 单边 32 美元，#1045 另一边多 34 美元。退款单和附加商品行须分别核实。[七页示例报告](https://tallydiff-lite.stirringquince16.chatgpt.site/TallyDiff-zh-shopify.xlsx?via=github) 另植入了 #1041 的净额误差 0.03 美元。此处不核验银行实际到账。

手里有结算汇总和银行流水时，先试[按参考号匹配乱序入账](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-duizhang-moban?via=github&mode=bank#bankTool)。两张示例表合计都是 281.60 美元，但 BR-72 和 BR-74 只能在各自一边找到。把虚构入账表的 BR-74 改成 BR-72 再试，才会全部匹配。用自己的记录时，按参考号、金额、币种的顺序从两张表各复制三列，每边最多 500 行。保留原始流水，勿为配平修改记录。

已经手工配对的记录可下载[免费中英 Excel 表](https://github.com/whm8016/tallydiff-lite/releases/download/v1.0.0/TallyDiff-Payout-Check.xlsx)。示例中有两笔 82.13，参考号相差一位，仍须复核。每张空表可填入 40 对记录。多笔合并入账要单独核实。

## Other formats

Lite is free for personal or business use. [TallyDiff Pro](https://howler16040.gumroad.com/l/kecfmm?utm_source=github&utm_medium=readme&utm_campaign=tallydiff) is a $9 one-time purchase from the same developer. It includes a general XLSX/CSV reader with a five-sheet Excel report and a separate Shopify CSV tool with a seven-sheet report. Those two run offline for up to 25,000 rows per file. A third offline tool can save a ZIP of individual payout PDFs and a CSV index for up to 100 payouts and 5,000 rows per file.

The author retains copyright in TallyDiff. You may run and study Lite and share its output. Third-party components retain their own licenses, included in THIRD-PARTY.txt.

