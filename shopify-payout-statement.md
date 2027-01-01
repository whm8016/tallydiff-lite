# How to print separate Shopify payout statements for the same date

[See a full batch with 100 payouts and 5,000 transactions](100-payouts.md) · [下载 100 份中文样单和原始 CSV](100-payouts.md#中文核对步骤)

[Try it with the built-in example](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github) · [Example CSV](sample/payout-statement.csv) · [Expected PDF](sample/payout-en.pdf) · [中文示例](#中文示例)

The bank shows two amounts for December 18, 181.60 and 100.00 USD. A spreadsheet grouped by date produces a single total of 281.60. Which transactions belong to each payout? The seven fictional records in this folder are enough to reproduce the problem.

![Two same-day payouts. In payout 38072, orders 1043 and 1044 have equal and opposite differences of three cents.](sample/payout-batch-preview.png)

For a monthly balance report, Shopify Payments has a built-in [activity report with PDF export](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/payouts-activity-report). Pick a period and a payout currency. Use the [month-end checklist](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-monthly-statement?via=github) to prepare a handoff. The steps below cover individual transfers.

## Reproduce the two payouts

1. In the example CSV, keep the Payout ID column as text. Only the six records with a paid status enter this example. The pending record for order #1045 has no payout ID yet.
2. Group the included rows by Payout ID. Verify the currency and the payout date within each group. If one ID has conflicting currencies or dates, stop and check the source.
3. Sum the listed Net column including refunds and adjustments. Compare each group with the original payout. Before treating an amount as a bank match, check the bank's reference and currency.
4. In the [free tool](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github), choose a payout and click **Save PDF**. The sample starts on the one with exceptions. Switch to 38071 to see the refund and the orderless adjustment.

| Payout ID | Source records | Amount | Fee | Listed net | What to check |
| --- | --- | ---: | ---: | ---: | --- |
| 38071 | 2–5 | 187.60 | 6.00 | 181.60 | Keep the −20.00 refund and the +3.60 adjustment |
| 38072 | 6–7 | 103.00 | 3.00 | 100.00 | Check both order lines even though the totals agree |

## How to add customer billing names to a Shopify payout PDF

[Open the fictional two-file example](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github&example=names#billingPanel) · [Sample Orders CSV](sample/payout-orders.csv) · [Expected PDF with names](sample/payout-with-names-en.pdf)

The transaction export tells you the order number. To show the billing name as well, load an [Orders export](https://help.shopify.com/en/manual/orders/export-orders) from the same store and include older orders associated with refunds. Match the transaction's `Order` to the order's `Name` exactly, including the # sign. The optional `Billing Name` goes under that transaction when you check the box.

| Check in the example | What to expect |
| --- | --- |
| #1043 in payout 38072 | Transaction record 6 points to Robin Lane in Orders record 5. Record 1 contains the headers. |
| #1044 in payout 38072 | The quoted comma in “West, Casey” stays inside one cell. |
| #1042 in payout 38071 | The charge and the refund both use Alex Gray in Orders record 3. The extra line item has no second name. |
| Adjustment without an order number | The line stays in the total with no name. |

Try changing a copy of Orders record 4 to give #1042 a different name. The tool flags the conflict and omits both names for that order. A billing name alone cannot verify who paid. Uncheck the box for a fresh PDF without names. Keep previously saved copies private. The bulk CSV index never includes the matched names.

## Check the result independently in Excel

These column letters apply only to the supplied example. Amount is in G, Fee in H and Net in I. With those columns imported as numbers, put this in K6 and copy it to K7.

```excel
=(ROUND(I6*100,0)-ROUND(G6*100,0)+ROUND(H6*100,0))/100
```

The expression uses [Excel ROUND](https://support.microsoft.com/en-us/excel/functions/round-function) to compare integer cents. Format K as a number with two decimals. Only use this check for values with at most two decimal places.

| Record | Order | Amount less fee | Listed net | Listed less expected |
| ---: | --- | ---: | ---: | ---: |
| 6 | #1043 | 84.00 − 2.40 = 81.60 | 81.63 | +0.03 |
| 7 | #1044 | 19.00 − 0.60 = 18.40 | 18.37 | −0.03 |

Both the listed and expected amounts sum to 100.00. The two discrepancies cancel. A flag is a reason to inspect the original record. It doesn't establish a loss or check the rate in a processor contract.

## Read the batch output

[Download the worked example](https://tallydiff-lite.stirringquince16.chatgpt.site/TallyDiff-batch-example-en.zip?via=github) and open `00-Start-Here.pdf`. We added this guide to the sample. The other three files are the two statements and `payout-index.csv` generated by the paid version. All amounts and bank entries are fictional.

1. Open the index and filter **Net issues** to values above zero. The row labeled `ID-38072` has two flagged records. Open the PDF named in the first column and trace orders #1043 and #1044 back to records 6 and 7.
2. **Deposit less net** is zero for both payouts. It compares the hand-entered deposit with the total of the listed Net values. An equal deposit can coexist with errors on individual lines.
3. **File rows excluded by status** repeats a single count for the input file. Read it once. The two groups contain 4 + 2 records, plus the one pending record, accounting for all 7.

For a real deposit, confirm its bank reference and currency against the payout details before entering the amount. Never infer a Payout ID from a matching date or amount alone. If the export lacks an ID, first identify the payout in Shopify and verify which transactions belong to it. The sample index is a review aid and does not query a bank.

## Prepare your own file

Follow [Shopify's transaction export instructions](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/view-details). In Finance → Payouts, open the date and the specific payout. Clear filters before exporting its transactions. With a range export, include all the rows belonging to each payout. A list of payout totals lacks the transaction-level detail for this check.

Use English headers including Payout ID. [Check your file locally before buying](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github). Confirm the excluded count and keep each payout together when splitting an export.

| What you need | What to do |
| --- | --- |
| One PDF at a time, up to 500 data rows and 2 MB per CSV | Choose a payout and save it free. Repeat for the next payout. |
| A larger file, up to 5,000 data rows and 8 MB | The website checks the CSV format and counts the payouts for free. For individual free PDFs, split the file by whole payout IDs and keep each part within the smaller limits. |
| All PDFs together, plus a CSV index | The $9 offline bundle handles up to 100 payout IDs per batch within the larger input limits. The exporter checks layout and the 48 MB total PDF limit when it creates the files. |

The two example bank fields are manually entered. **Do not post real store data in GitHub issues.** This independent tool has no connection to your store or bank.

## 中文示例

[在线复现](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github) · [查看中文样张](sample/payout-zh.pdf) · [Shopify 官方导出说明](https://help.shopify.com/zh-CN/manual/payments/shopify-payments/payouts/view-details)

只需要月度资金变动报告时，可从 Shopify 后台的「财务 → 文档」打开 [Shopify Payments 活动报告](https://help.shopify.com/zh-CN/manual/payments/shopify-payments/payouts/payouts-activity-report)，按月份和结算币种直接导出 PDF。可配合[月末交接清单](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-yuedu-duizhang?via=github)使用。以下示例说明如何按结算编号核对单笔明细。

1. 同一天可能有多笔结算。打开上面的虚构样表，按 Payout ID 分组，分别得到 181.60 和 100.00 美元。日期分组会将两笔合为 281.60 美元。
2. 38071 中要保留退款 −20.00 和没有订单号的调整 +3.60。文件最后一行仍待结算，不计入这两笔。
3. 38072 中第 6、7 条按表头为第 1 条计数。所列净额分别比金额减手续费多 0.03 和少 0.03。合计相等，仍需逐行核对。上方 Excel 公式只适用于本样例的列顺序。
4. 选择编号后下载 PDF。实际使用请核实状态、币种、参考号和文件完整性。不要向公开仓库提交真实订单或流水。

### 在 Shopify 结算单上加账单姓名

[用虚构订单试算](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github&example=names#billingPanel) · [配套订单 CSV](sample/payout-orders.csv) · [中文样单](sample/payout-with-names-zh.pdf)

载入交易明细后，选同一家店的订单 CSV。交易的 `Order` 要与订单表的 `Name` 完全一致，保留 # 号。确认匹配行数，再勾选显示姓名。表头算第 1 条，交易记录 6 的 #1043 对应订单记录 5 的 Robin Lane。另一笔结算里，#1042 的扣款与退款共用订单记录 3 的姓名。调整项没有订单号，照常计入金额，姓名留空。

试着在订单记录 4 的 `Billing Name` 填另一个虚构姓名。出现冲突时，#1042 的两笔交易均不会填姓名。账单姓名仅供核对订单，不能确认付款人身份。取消勾选后重新导出即可取得无姓名版本，已保存的文件仍需妥善保管。批量索引不会写入匹配姓名。

### 用批量输出复核

[下载示例 ZIP](https://tallydiff-lite.stirringquince16.chatgpt.site/TallyDiff-batch-example-zh.zip?via=github)，解压后先读 `00-Start-Here.pdf`。这份说明只附在示例包里。其余两份结算单 PDF 和 `payout-index.csv` 由付费版实际生成，银行入账金额均为手填演示值。

1. 打开索引，筛选「净额差异行数」大于 0 的记录。找到 `ID-38072`，按第一列文件名打开对应 PDF，回查订单 #1043 和 #1044。
2. 两行「入账减净额」都是 0，说明手填入账与所列净额合计一致。第二份 PDF 里仍有两行要核对。
3. 「文件按状态排除行数」是整个源文件的数字，每一行都显示 1，只数一次。4 行明细加 2 行明细，再加 1 行待结算，刚好对应原来的 7 行。

拿真实账单核对时，先查明银行参考号和结算币种。仅凭日期相同、金额相等，无法判定属于哪一笔结算。若缺少 Payout ID，先回到店铺核实对应的结算和交易。手填金额的比较结果无法证明实际到账。

### 我的文件需要付费吗？

保留英文表头和 Payout ID，先[在本机检查文件](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github)。核实有多少行因状态被排除。

- 每份 CSV 最多 500 行数据、2 MB 时，可以逐笔免费下载 PDF。
- 超出上述范围，但在 5,000 行、8 MB 内时，网页可免费检查格式和结算笔数。按完整的结算编号拆成小文件，就能继续逐笔免费导出。
- 需要一次生成多份 PDF 和索引时，9 美元买断版每批最多处理 100 个结算编号、5,000 行、8 MB。导出时还会检查排版和 PDF 合计 48 MB 的上限。

The free PDF page and the downloadable Lite CSV comparator are separate tools. The paid [TallyDiff Pro bundle](https://howler16040.gumroad.com/l/kecfmm?utm_source=github&utm_medium=guide&utm_campaign=statements) includes batch PDF output for up to 100 payout IDs and 5,000 data rows per 8 MB CSV. It costs $9 once.
