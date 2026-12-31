"""Check one of the published, fictional TallyDiff examples. Standard library only."""
from collections import Counter, defaultdict
import csv
from decimal import Decimal
from hashlib import sha256
from io import BytesIO, StringIO
from pathlib import Path
import sys
from zipfile import BadZipFile, ZipFile


DIGESTS = {
    'f9404de2f753ac6d24c11f18c3e8fdeab01a1c9c4949e8bf12b5702798f8d77b': 'en',
    '4fe5cd6c5debdca2bb9d5391880694ff5dd8978782d351239792e175f02fc4a8': 'zh',
}
INPUT = 'fictional-transactions.csv'
INDEX = 'output/payout-index.csv'
GUIDE = '00-Start-Here.pdf'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check(path):
    # Never extract a file. Refuse unknown archives before parsing.
    if not path.is_file() or path.stat().st_size > 4_000_000:
        raise ValueError('Provide one unmodified example ZIP, up to 4 MB.')
    data = path.read_bytes()
    lang = DIGESTS.get(sha256(data).hexdigest())
    require(lang, 'Unrecognized ZIP. Use the original download. Do not supply merchant records.')
    with ZipFile(BytesIO(data)) as z:
        names = {f'output/{i:03}-payout-{i:06}-USD.pdf' for i in range(1, 101)}
        require(len(z.namelist()) == 103 and set(z.namelist()) == names | {GUIDE, INDEX, INPUT}, 'File list')
        require(z.testzip() is None, 'ZIP integrity')
        for name in names | {GUIDE}:
            pdf = z.read(name)
            require(pdf.startswith(b'%PDF-') and pdf.rstrip().endswith(b'%%EOF'), name)
        source = StringIO(z.read(INPUT).decode('utf-8-sig'), newline='')
        index = list(csv.reader(StringIO(z.read(INDEX).decode('utf-8-sig'), newline='')))
    require(len(index) == 101 and index[0][8] == ('Net issues' if lang == 'en' else '净额差异行数'), 'Index')
    sums = defaultdict(Counter)
    statuses = Counter()
    flags = {}
    for line, row in enumerate(csv.DictReader(source), 2):
        ident = row['Payout ID']
        require((row['Currency'], row['Payout Date']) == ('USD', '2026-12-18'), f'Record {line}')
        statuses[row['Payout Status']] += 1
        s = sums[ident]
        amount, fee, net = (Decimal(row[k]) for k in ('Amount', 'Fee', 'Net'))
        s['amount'] += amount
        s['fee'] += fee
        s['net'] += net
        s['refunds'] += int(row['Type'] == 'refund')
        s['rows'] += 1
        error = net - (amount - fee)
        if error:
            flags[line] = error
            s['flags'] += 1
    require(statuses == {'deposited': 2500, 'paid': 2500}, 'Status counts')
    require(len(sums) == 100 and len(flags) == 20, 'Counts')
    require(flags[11] == Decimal('0.03') and flags[111] == Decimal('-0.03'), 'Example differences')
    for i, row in enumerate(index[1:], 1):
        ident = f'{i:06}'
        s = sums[ident]
        require(s['rows'] == 50 and s['refunds'] == 1, ident)
        require(s['amount'] - s['fee'] == s['net'], f'Payout total {ident}')
        require(s['flags'] == (2 if i % 10 == 0 else 0), f'Issues {ident}')
        expected = [f'{i:03}-payout-{ident}-USD.pdf', 'ID-' + ident,
                    '2026-12-18', 'USD', '50', str(s['amount']), str(s['fee']),
                    str(s['net']), str(s['flags']), '0', '', '', '0']
        require(row == expected, f'Index row {i+1}')
    totals = [sum(s[k] for s in sums.values()) for k in ('amount', 'fee', 'net')]
    require(totals == list(map(Decimal, ['52125.50', '1248.00', '50877.50'])), 'Totals')
    print(f'{lang} / 5,000 records / 100 payout PDFs / 100 refunds / 20 flagged rows in 10 payouts')
    print('USD 52,125.50 less 1,248.00 in fees = 50,877.50. All 100 CSV index rows match.')
    print('PDF names and file signatures checked. Page text and bank deposits are outside this check.')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python -I tests/verify_batch_example.py path/to/example.zip')
    try:
        check(Path(sys.argv[1]))
    except (ValueError, OSError, BadZipFile) as exc:
        sys.exit(f'Check failed. {exc}')
