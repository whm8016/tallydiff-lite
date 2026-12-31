"""Exercise the distributed Python skill via its public command line."""

import csv
import io
import json
import random
import subprocess
import sys
import tempfile
import unittest
from decimal import Decimal
from pathlib import Path

SCRIPT = (Path(__file__).resolve().parents[1] / "skills" /
          "shopify-payout-reconciliation" / "scripts" / "check_deposits.py")
P = "Payout Date,Bank Reference,Status,Total,Currency\n"
B = "Bank Reference,Amount,Currency\n"


class ReconciliationTests(unittest.TestCase):
    def setUp(self):
        parent = tempfile.TemporaryDirectory(prefix="TallyDiff test ")
        self.addCleanup(parent.cleanup)
        self.root = Path(parent.name)
        self.p, self.b = self.root / "test p.csv", self.root / "test b.csv"
        self.out = self.root / "report.csv"

    def cli(self, *args, ok=True):
        p = subprocess.run([sys.executable, "-I", str(SCRIPT), *map(str, args)],
                           cwd=self.root, capture_output=True, timeout=12)
        self.assertEqual(p.returncode, 0 if ok else 2, p.stderr[:180])
        self.assertFalse(p.stderr if ok else p.stdout)
        raw = p.stdout or p.stderr
        for forbidden in (b"Secret", b"884521", b"PrivateRef", b".csv.test", b"Traceback"):
            self.assertNotIn(forbidden, raw)
        result = json.loads(raw)
        self.assertEqual("error" in result, not ok)
        return result

    def check(self, p, b, *args, ok=True):
        bodies = [v if isinstance(v, bytes) else v.encode("utf-8-sig") for v in (p, b)]
        for path, data in zip((self.p, self.b), bodies):
            path.write_bytes(data)
        res = self.cli("--payouts", self.p, "--bank", self.b, *args, ok=ok)
        self.assertEqual([self.p.read_bytes(), self.b.read_bytes()], bodies)
        return res

    def report(self):
        with self.out.open(encoding="utf-8-sig", newline="") as stream:
            return list(csv.DictReader(stream))

    def test_demo_cancelling_errors(self):
        result = self.cli("--demo", "--review-csv", self.out)
        self.assertTrue(result["demo"])
        self.assertEqual(result["counts"], {"agrees": 1, "amount_diff": 2, "bank_only": 1,
                                            "payout_only": 1, "status_review": 1})
        self.assertEqual(result["currency_checks"]["equal_totals"], 1)
        pairs = {(x["payout_record"], x["bank_record"]): x["bank_minus_payout"]
                 for x in self.report() if x["bank_minus_payout"]}
        self.assertEqual(pairs, {("2", "3"): "0.03", ("4", "2"): "-0.03", ("5", "5"): "0.00"})

    def test_distinct_references_and_case(self):
        rows = ["0001", "1", "a", "A", "PrivateRef", "12345678901234567890"]
        pp = P + "".join(f"2026-01-01,{r},paid,884521.99,USD\n" for r in rows)
        bb = B + "".join(f"{r},884521.99,usd\n" for r in reversed(rows))
        result = self.check(pp, bb)
        self.assertEqual(result["counts"], {"agrees": 6})
        self.assertEqual(len(list(self.root.iterdir())), 2)

    def test_never_pair_by_total_or_date(self):
        p = P + "2026-03-02,PrivateRef,paid,89.10,USD\n"
        result = self.check(p, B + "privateref,89.1,USD\n")
        self.assertEqual(result["counts"], {"bank_only": 1, "payout_only": 1})
        self.assertEqual(result["currency_checks"]["equal_totals"], 1)

    def test_repeated_ids_block_all_sides_and_unsettled(self):
        p = P + ",X,paid,50,USD\n,X,failed,1,USD\n,Y,paid,45,USD\n,Z,scheduled,44,USD\n"
        b = B + "X,50,USD\nY,45,USD\nY,45,USD\nZ,44,USD\n"
        result = self.check(p, b, "--review-csv", self.out)
        self.assertEqual(result["counts"], {"ambiguous_reference": 6, "status_review": 2})
        self.assertEqual(result["payouts_outside_status"], 2)
        self.assertTrue(all(bool(r["bank_record"]) != bool(r["payout_record"]) for r in self.report()))

    def test_missing_and_foreign_currency_are_held(self):
        result = self.check(P + ",,Paid,3,USD\n,N/A,paid,1,USD\n,B,Paid,10,EUR\n",
                            B + ",3,USD\nN/A,1,USD\nB,10,GBP\n", "--review-csv", self.out)
        self.assertEqual(result["counts"], {"currency_diff": 1, "missing_reference": 4})
        self.assertEqual(result["currency_checks"]["one_sided_currencies"], 2)
        self.assertTrue(all(r["bank_minus_payout"] == "" for r in self.report()))

    def test_custom_bank_headers_and_formula_text_are_never_echoed(self):
        p = P + ',=PrivateRef,paid,-1.20,JPY\n,"Secret,10",paid,0.00,CAD\n'
        b = 'Credit,CCY,Ref,Other\n-1.19,JPY,=PrivateRef,"Secret\nPrivate"\n0,CAD,"Secret,10",x\n'
        result = self.check(p, b, "--bank-amount", "Credit", "--bank-currency", "CCY",
                            "--bank-reference", "Ref", "--review-csv", self.out)
        self.assertEqual(result["counts"], {"amount_diff": 1, "agrees": 1})
        self.assertEqual(self.report()[0]["bank_minus_payout"], "0.01")
        self.assertEqual(self.report()[1]["bank_record"], "3")
        self.assertNotRegex(self.out.read_text("utf-8-sig"), r"Secret|PrivateRef|=|-1\.19|-1\.20")

    def test_bad_input_never_writes_a_report(self):
        p = P + ",PrivateRef,Paid,10,USD\n"
        b = B + "PrivateRef,10,USD\n"
        for invalid in [p.replace("10,", token + ",") for token in
                        ("1e1", "0.001", "$10", "NaN", "Secret", "½", "Inf", "")] + [
                p.replace("PrivateRef", "1.23e+16"), p.replace("USD", "12"),
                p.replace("Currency", "Total"), p.replace("Total", "Net"), P,
                p + ",extra\n", p + '"Secret\n', p.replace("PrivateRef", "A\u200bB"), b"\xff\xff"]:
            self.check(invalid, b, "--review-csv", self.out, ok=False)
        self.assertFalse(self.out.exists())

    def test_no_overwrites_and_bad_arguments(self):
        self.out.write_bytes(b"keep")
        self.cli("--demo", "--review-csv", self.out, ok=False)
        self.assertEqual(self.out.read_bytes(), b"keep")
        self.cli("--demo", "--review-csv", "report.txt", ok=False)
        self.cli("--demo", "--payouts", "Secret", ok=False)
        self.cli("--demo", "--Secret", ok=False)
        self.cli("--bank", self.out, "--payouts", self.out, ok=False)
        self.cli("--bank", self.out, "--payouts", self.root / "Secret", ok=False)

    def test_entity_and_bank_status(self):
        p = "Business Entity ID,Bank Reference,Status,Total,Currency\n"
        self.check(p + "1,X,paid,2,USD\n2,Y,paid,1,USD\n", B + "X,2,USD\n", ok=False)
        head = "Status," + B
        for state in ("Pending", "Failed", ""):
            self.check(p + "1,X,paid,2,USD\n", head + state + ",X,2,USD\n", ok=False)
        r = self.check(p + "1,X,paid,2,USD\n", head + "Posted,X,2,USD\n")
        self.assertEqual(r["counts"], {"agrees": 1})

    def test_cutoffs_and_privacy(self):
        p = P + ",X,Paid,1,USD\n"
        b = B + "X,1,USD\n"
        self.check(p, b + " " * 2_000_000, ok=False)
        self.check(p, B + "Secret,1,USD\n" * 501, ok=False)
        r = self.check(p, B + "Secret,1,USD\n" * 500)
        self.assertEqual(r["review_items"], 501)
        self.assertEqual(len(r["first_review_items"]), 12)

    def test_random_permutations_against_independent_decimal_reference(self):
        rng = random.Random(1728)
        columns = ["Payout Date", "Status", "Charges", "Refunds", "Adjustments",
                   "Marketplace Sales Tax", "Advances", "Reserved Funds", "Fees",
                   "Retried Amount", "Total", "Currency", "Bank Reference"]
        rng.shuffle(columns)
        payout_csv, bank_csv = io.StringIO(), io.StringIO()
        generator = csv.DictWriter(payout_csv, fieldnames=columns)
        generator.writeheader()
        bank = csv.writer(bank_csv)
        bank.writerow(B.strip().split(","))
        expected, order = {}, list(range(500))
        rng.shuffle(order)
        for i in range(500):
            total = Decimal(rng.randint(0, 10**8)) / 100
            cc = rng.choice(["USD", "CAD", "AUD"])
            gap = Decimal(rng.choice([0, 0, 0, 3, -5])) / 100
            generator.writerow({"Bank Reference": f"Ref-{i}", "Status": "Deposited",
                                "Total": str(total), "Currency": cc, "Payout Date": "2026-12-18"})
            expected[i] = total, cc, gap
        for i in order:
            total, cc, gap = expected[i]
            bank.writerow([f"Ref-{i}", f"{total + gap:.2f}", cc])
        result = self.check(payout_csv.getvalue(), bank_csv.getvalue(), "--review-csv", self.out)
        self.assertEqual(result["review_items"], sum(bool(v[2]) for v in expected.values()))
        rows = self.report()
        self.assertEqual(len(rows), 500)
        self.assertEqual({int(r["payout_record"]) for r in rows}, set(range(2, 502)))
        for row in rows:
            i = int(row["payout_record"]) - 2
            self.assertEqual(order[int(row["bank_record"]) - 2], i)
            self.assertEqual(row["currency"], expected[i][1])
            self.assertEqual(Decimal(row["bank_minus_payout"]), expected[i][2])


if __name__ == "__main__":
    unittest.main()
