"""A control, a balanced error and an invalid input at a local skill's CLI boundary.

Run with Python 3.9+ from the repository root. All inputs are synthesized here.
"""
import csv
from decimal import Decimal
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


CHECK = (Path(__file__).resolve().parents[1] / "skills" /
         "shopify-payout-reconciliation" / "scripts" / "check_deposits.py")
AMOUNTS = [Decimal("9.25") + i * Decimal("0.10") for i in range(16)]
SHIFT = [Decimal("-0.03"), Decimal("0.03")] * 7 + [Decimal("0.00")] * 2
MARKER = "fictional-ref-"


class Handoff(unittest.TestCase):
    def test_same_total_different_verdict(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            payouts, bank = base / "payouts.csv", base / "bank.csv"
            refs = [MARKER + str(i).zfill(4) for i in range(len(AMOUNTS))]
            with payouts.open("w", newline="", encoding="utf-8") as f:
                w = csv.writer(f)
                w.writerow(["Status", "Total", "Currency", "Bank Reference"])
                for ref, value in zip(refs, AMOUNTS):
                    w.writerow(["Deposited", value, "USD", ref])
            self.assertEqual(sum(AMOUNTS), Decimal("160.00"))
            for case in ("control", "offsets", "unposted"):
                with self.subTest(case=case):
                    output = base / (case + ".csv")
                    values = [a if case == "control" else a + d for a, d in zip(AMOUNTS, SHIFT)]
                    self.assertEqual(sum(values), Decimal("160.00"))
                    with bank.open("w", newline="", encoding="utf-8") as f:
                        w = csv.writer(f)
                        w.writerow(["Bank Reference", "Amount", "Currency", "Posting Status"])
                        for i in reversed(range(16)):
                            status = "Pending" if case == "unposted" and i == 0 else "Posted"
                            w.writerow([refs[i], values[i], "USD", status])

                    result = subprocess.run(
                        [sys.executable, "-I", str(CHECK), "--payouts", str(payouts),
                         "--bank", str(bank), "--review-csv", str(output)],
                        cwd=base, capture_output=True, timeout=10)
                    self.assertNotIn(MARKER.encode(), result.stdout + result.stderr)
                    if case == "unposted":
                        self.assertEqual(result.returncode, 2)
                        self.assertFalse(result.stdout)
                        self.assertFalse(output.exists())
                        self.assertIn("bank record 17", json.loads(result.stderr)["error"])
                        print("unposted  exit 2 / no result / no report")
                        continue

                    self.assertEqual(result.returncode, 0)
                    self.assertFalse(result.stderr)
                    response = json.loads(result.stdout)
                    self.assertEqual(response["currency_checks"], {
                        "common_currencies": 1, "equal_totals": 1, "one_sided_currencies": 0})
                    count = 0 if case == "control" else 14
                    self.assertEqual(response["review_items"], count)
                    self.assertEqual(response["counts"].get("agrees"), 16 - count)
                    preview = response["first_review_items"]
                    self.assertEqual(len(preview), min(12, count))
                    self.assertNotIn(MARKER.encode(), output.read_bytes())
                    with output.open(encoding="utf-8-sig", newline="") as f:
                        rows = list(csv.DictReader(f))
                    self.assertEqual(len(rows), 16)
                    self.assertEqual(sum(r["result"] != "agrees" for r in rows), count)
                    self.assertEqual({int(r["payout_record"]) for r in rows}, set(range(2, 18)))
                    for row in rows:
                        i = int(row["payout_record"]) - 2
                        self.assertEqual(int(row["bank_record"]), 17 - i)
                        gap = Decimal(row["bank_minus_payout"])
                        self.assertEqual(gap, values[i] - AMOUNTS[i])
                        self.assertEqual(row["result"], "amount_diff" if gap else "agrees")
                    print(f"{case:9} exit 0 / USD 160.00 each / {count} to review / "
                          f"{len(preview)} in preview / {len(rows)} CSV rows")


if __name__ == "__main__":
    unittest.main()
