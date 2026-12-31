export function strings(L){return {
  orders:L('Order only','仅订单表'),payouts:L('Payout only','仅收款表'),gap:L('Amount gap','金额不符'),multi:L('Repeated ID','重复编号'),
  within:L('In tolerance','容差内'),invalid:L('Check input','数据待查'),match:L('Matched','一致'),
  badAmount:L('Missing or invalid amount','金额缺失或格式不符'),badFee:L('Missing or invalid fee','费用缺失或格式不符'),
  noID:L('Missing or unusable ID','编号缺失、过长或有控制字符'),scientific:L('Scientific-notation ID','科学计数法编号'),
  formula:L('Formula cell. Paste values instead.','公式单元格，请粘贴为值。'),cellType:L('Unsupported cell format','日期、百分比、布尔值或其他不支持的单元格'),
  numberRisk:L('Unsafe numeric precision. Use the original text.','数字精度不可靠，请使用原始文本。'),
  size:L('Too many rows or an empty table. Keep each file within the row limit.','表格为空或超过当前版本的行数限制。'),
  encoding:L('Cannot read this encoding. Try GB18030 or save the CSV as UTF-8.','编码无法读取，请切换 GB18030 或另存为 UTF-8。'),
  csv:L('Check quotes and delimiters. Use comma, tab, semicolon or pipe.','请检查引号和分隔符，支持英文逗号、制表符、分号和竖线。'),
  currency:L('Mixed currency markers. Compare one currency with the same prefix in both files.','检测到不同币种标记，请统一币种及符号后再核对。'),
  mapping:L('Choose distinct ID, amount and optional fee columns on both sides.','请分别选择编号、金额和可选的费用列，不能重复选择。'),
  empty:L('Include a header and at least one row.','需要表头和至少一行数据。'),
  shape:L('Some records have more values than the header. Check separators or export again.','有记录超出表头范围，请检查分隔符或重新导出。'),
  head:L('Use a plain first-row header with 2–120 columns. Remove the report title.','请用 2 到 120 列的普通表头作为首行，删除报表大标题。'),
  config:L('Use a nonnegative tolerance with up to two decimals.','容差必须是非负金额，最多两位小数。'),
  book:L('Use a standard, unencrypted .xlsx file with a visible sheet, or save as CSV.','请选择未加密、有可见工作表的标准 .xlsx，或另存为 CSV。'),
  format:L('Unsupported file. Choose one of the listed formats.','文件格式不支持，请选择提示的文件类型。'),
  bookLimit:L('Workbook too complex. Export only the columns you need as CSV.','工作簿过大或过于复杂，请仅导出所需列为 CSV。'),
  read:L('Could not read the file. Check it and try again.','读取失败，请检查文件后重试。'),
  ids:L('Order ID','订单号'),outcome:L('Result','结果'),A:L('Orders','订单'),B:L('Payouts','收款'),
  totalA:L('Order total','订单合计'),totalB:L('Payout total','收款合计'),delta:L('Difference','差额'),
  scope:L('Payouts less orders','收款减订单'),review:L('To review','待复核'),status:L('Review note','核对说明'),countA:L('Order rows','订单笔数'),countB:L('Payout rows','收款笔数'),
  details:L('Source records','原始记录序号'),row:L('Record','序号'),fee:L('Fee deducted','扣除费用'),raw:L('Original amount','原始金额'),net:L('Net amount','净额'),
  checks:L('Review','待查明细'),whole:L('All IDs','全部编号'),summary:L('Summary','汇总'),exceptions:L('Excluded amounts','未计入金额的记录数'),
  tolerance:L('Tolerance per ID','每个编号的容差'),onlyA:L('No payout with this ID','收款表没有此编号'),onlyB:L('No order with this ID','订单表没有此编号'),
  split:L('Check for split or duplicate entries','请判断是分笔还是重复记录'),good:L('Amounts agree','双方金额相同'),low:L('Payout below order','收款低于订单'),high:L('Payout above order','收款高于订单'),
  pick:L('Choose column','请选择列'),idLabel:L('ID column','编号列'),valLabel:L('Amount column','金额列'),feeLabel:L('Subtract fee column','扣减费用列'),none:L('None','不扣减'),
}}
export function reason(item,t) {
  const notes=[];
  if(item.status==='invalid'){
    for(const lines of item.lines)for(const line of lines)for(const issue of line.problems)if(!notes.includes(t[issue]))notes.push(t[issue]);
  }else if(item.status==='orders')notes.push(t.onlyA);
  else if(item.status==='payouts')notes.push(t.onlyB);
  else if(item.gap!==0)notes.push(item.gap<0?t.low:t.high);
  else if(!item.many)notes.push(t.good);
  if(item.many)notes.push(t.split);
  return notes.join(' · ');
}

