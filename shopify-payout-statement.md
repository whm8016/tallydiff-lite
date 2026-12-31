# How to print separate Shopify payout statements for the same date

[Try it with the built-in example](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github) · [Example CSV](sample/payout-statement.csv) · [Expected PDF](sample/payout-en.pdf) · [中文示例](#中文示例)

The bank shows two amounts for December 18, 181.60 and 100.00 USD. A spreadsheet grouped by date produces a single total of 281.60. Which transactions belong to each payout? The seven fictional records in this folder are enough to reproduce the problem.

## Reproduce the two payouts

1. In the example CSV, keep the Payout ID column as text. Only the six records with a paid status enter this example. The pending record for order #1045 has no payout ID yet.
2. Group the included rows by Payout ID. Verify the currency and the payout date within each group. If one ID has conflicting currencies or dates, stop and check the source.
3. Sum the listed Net column including refunds and adjustments. Compare each group with the original payout. Before treating an amount as a bank match, check the bank's reference and currency.
4. In the [free tool](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-payout-statement-pdf?via=github), choose a payout and click **Save PDF**. The sample starts on the one with exceptions. Switch to 38071 to see the refund and the orderless adjustment.

| Payout ID | Source records | Amount | Fee | Listed net | What to check |
| --- | --- | ---: | ---: | ---: | --- |
| 38071 | 2–5 | 187.60 | 6.00 | 181.60 | Keep the −20.00 refund and the +3.60 adjustment |
| 38072 | 6–7 | 103.00 | 3.00 | 100.00 | Check both order lines even though the totals agree |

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

## Prepare your own file

Follow [Shopify's transaction export instructions](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/view-details). In Finance → Payouts, open the date and the specific payout. Clear filters before exporting its transactions. With a range export, include all the rows belonging to each payout. A list of payout totals lacks the transaction-level detail for this check.

Use English headers including Payout ID. Confirm the excluded count. The web version accepts up to 500 data rows and 2 MB, processes the CSV on your device and saves individual PDFs. The two example bank fields are manually entered. **Do not post real store data in GitHub issues.** This independent tool has no connection to your store or bank.

## 中文示例

[在线复现](https://tallydiff-lite.stirringquince16.chatgpt.site/shopify-jiesuan-pdf?via=github) · [查看中文样张](sample/payout-zh.pdf) · [Shopify 官方导出说明](https://help.shopify.com/zh-CN/manual/payments/shopify-payments/payouts/view-details)

1. 同一天可能有多笔结算。打开上面的虚构样表，按 Payout ID 分组，分别得到 181.60 和 100.00 美元。日期分组会将两笔合为 281.60 美元。
2. 38071 中要保留退款 −20.00 和没有订单号的调整 +3.60。文件最后一行仍待结算，不计入这两笔。
3. 38072 中第 6、7 条按表头为第 1 条计数。所列净额分别比金额减手续费多 0.03 和少 0.03。合计相等，仍需逐行核对。上方 Excel 公式只适用于本样例的列顺序。
4. 选择编号后下载 PDF。实际使用请核实状态、币种、参考号和文件完整性。不要向公开仓库提交真实订单或流水。

The free PDF page and the downloadable Lite CSV comparator are separate tools. The paid [TallyDiff Pro bundle](https://howler16040.gumroad.com/l/kecfmm?utm_source=github&utm_medium=guide&utm_campaign=statements) includes batch PDF output for up to 100 payout IDs and 5,000 data rows per 8 MB CSV. It costs $9 once.
