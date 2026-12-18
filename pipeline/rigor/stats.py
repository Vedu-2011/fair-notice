"""Plain statistics for the AI rigor check: agreement with a 95% Wilson interval, Cohen's kappa, confusion tables.

Pure functions, no files. A "pair" is (first_label, second_label); None means "could not tell" and counts as its own
category unless a function says otherwise.
"""
import math
from collections import Counter

Z95 = 1.96
NO_ANSWER = "(can't tell)"


def pct(k, n):
    return round(100 * k / n, 1) if n else None


def wilson(k, n, z=Z95):
    """95% Wilson score interval for k successes in n tries, in percent, or None when n is 0."""
    if n == 0:
        return None
    p = k / n
    d = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / d
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [round(100 * max(0.0, centre - half), 1), round(100 * min(1.0, centre + half), 1)]


def cohen_kappa(pairs):
    """Cohen's kappa for two raters over the same items. None when there are no pairs or when chance agreement is 1.

    kappa = (observed - expected) / (1 - expected), expected from each rater's own label frequencies.
    """
    n = len(pairs)
    if n == 0:
        return None
    observed = sum(a == b for a, b in pairs) / n
    first = Counter(a for a, _ in pairs)
    second = Counter(b for _, b in pairs)
    expected = sum(first[c] * second[c] for c in first) / (n * n)
    if expected >= 1:
        return None
    return round((observed - expected) / (1 - expected), 3)


def agreement(pairs):
    """Agreement over every pair (both "can't tell" counts as agreeing) and over pairs where both gave an answer."""
    n = len(pairs)
    agree = sum(a == b for a, b in pairs)
    both = [(a, b) for a, b in pairs if a is not None and b is not None]
    both_agree = sum(a == b for a, b in both)
    return dict(
        n=n, agree=agree, agreementPct=pct(agree, n), wilson95=wilson(agree, n), kappa=cohen_kappa(pairs),
        bothAnswered=len(both), bothAgree=both_agree, bothAgreementPct=pct(both_agree, len(both)),
        bothWilson95=wilson(both_agree, len(both)), bothKappa=cohen_kappa(both),
    )


def correctness(labels_and_truth):
    """How often a label matches what the text itself says. Pairs are (label, text_answer); text_answer None = skip."""
    rows = [(a, t) for a, t in labels_and_truth if t is not None]
    ok = sum(a == t for a, t in rows)
    return dict(n=len(rows), match=ok, matchPct=pct(ok, len(rows)), wilson95=wilson(ok, len(rows)))


def confusion(pairs, min_total=1):
    """Table of first label (rows) against second label (columns). Labels seen fewer than min_total times go to "other"."""
    label = lambda x: NO_ANSWER if x is None else x  # noqa: E731
    totals = Counter()
    for a, b in pairs:
        totals[label(a)] += 1
        totals[label(b)] += 1
    keep = lambda x: label(x) if totals[label(x)] >= min_total else "(other)"  # noqa: E731
    table = {}
    for a, b in pairs:
        row = table.setdefault(keep(a), {})
        row[keep(b)] = row.get(keep(b), 0) + 1
    labels = sorted({*table, *(c for r in table.values() for c in r)}, key=lambda x: (-totals.get(x, 0), x))
    return dict(labels=labels, rows={a: {b: table[a][b] for b in labels if b in table[a]} for a in labels if a in table})
