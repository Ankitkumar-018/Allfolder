"""Fill group_type, topic and learning_objectives for a coming-week lecture CSV.

Usage: python3 fill_lo.py [comingweek_csv]
Defaults to the first CSV in comingweek/. Writes comingweek_filled.csv next to this script.
"""
import csv
import collections
import glob
import os
import re
import sys

W = os.path.dirname(os.path.abspath(__file__)) + '/'
D = W + 'Allbatchescsv/'

# coming-week batch code -> substring of the curriculum file to use
FILES = {
    'IITP-AIML-2604': 'IITP-AIML-2604',
    'IITP-AIML-KA-I-2608': 'IITP-AIML-KA-I-2609',
    'IITP-AIML-TA-III-2610': 'IITP-AIML-TE-IV-2609',
    'IITP-GenAI-TA-I2606': 'IITP-GenAI-TE-I-2608',
    'IITP-AIML-2601': 'IITP-AIML-2601',
    'IITP-AIML-TA-II-2607': 'IITP-AIML-TA-II-2607',
    'IITP-AIMLT-2606': 'IITP-AIMLT-2606',
    'IITR-AIML-TA-I-2606': 'IITR-AIML-TA-I-2606',
    'IITR-AIML-TE-I-2606': 'IITR-AIML-TE-I-2606',
    'IITP-AIML-TE-IV-2609': 'IITP-AIML-TE-IV-2609',
    'IITP-GenAI-TE-I-2608': 'IITP-GenAI-TE-I-2608',
    'IITH-AIMLX-EN-II-2607': 'IITH-AIMLX-EN-II-2607',
    'IITP-AIO-EN-I-2610': 'IITP-AIO-EN-I-2610',
    'WE-DA-TE-II-2609': 'WE_DA_TE_II_2609',
}


def col(h, *names):
    for n in names:
        for i, x in enumerate(h):
            if x.strip().lower() == n.lower():
                return i


def load(f):
    rows = list(csv.reader(open(D + f, encoding='utf-8-sig')))
    h = rows[0]
    t = col(h, 'Session Title', 'Title', 'Session Name')
    c = col(h, 'LO_code', 'LO Codes', 'LO_ID')
    s = col(h, 'LO_statement', 'LO Statements')
    out = []
    for r in rows[1:]:
        if len(r) <= max(t, c, s):
            continue
        out.append((r[t], r[c], r[s]))
    return out


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def strip_prefix(t):
    return re.sub(r'^(Academic|IM)\s+session\s*\d+\s*[-:]?\s*', '', t, flags=re.I)


def curriculum_file(key):
    return next(x for x in sorted(os.listdir(D)) if key in x)


sk = {r['code']: r for r in csv.DictReader(open(W + 'skill_areas.csv'))}
layers = []
for r in sk.values():
    if r['layer'] not in layers:
        layers.append(r['layer'])

src = sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob(W + 'comingweek/*.csv'))[0]
rows = list(csv.DictReader(open(src, encoding='utf-8-sig')))
cache = {}
out = []
for r in rows:
    b = r['batch_code']
    if b not in FILES:
        print('!! no curriculum file mapped for', b)
        continue
    f = curriculum_file(FILES[b])
    cache.setdefault(f, load(f))
    tt = norm(strip_prefix(r['lecture_title']))
    m = [x for x in cache[f] if norm(x[0]) == tt]
    if not m:
        m = [x for x in cache[f] if tt in norm(x[0]) or norm(x[0]) in tt]
    if len(m) != 1:
        print('!! match', b, r['lecture_title'], len(m))
        continue
    t, c, s = m[0]
    codes = [x for x in re.split(r'[\s;,]+', c) if x and x != '-']
    sts = [x.strip(' -•') for x in re.split(r'\n|;\s', s) if x.strip()]
    if len(codes) != len(sts):
        print('?? count', b, t, len(codes), len(sts))
    pre = [re.sub(r'-\d+$', '', x) for x in codes]
    cnt = collections.Counter(pre)
    order = []
    for p in pre:
        if p not in order:
            order.append(p)
    order.sort(key=lambda p: -cnt[p])
    miss = [p for p in order if p not in sk]
    if miss:
        print('!! unknown prefix', miss)
    topics = [sk[p]['name'] for p in order if p in sk]
    gs = {sk[p]['layer'] for p in order if p in sk}
    groups = [l for l in layers if l in gs]
    r2 = dict(r)
    r2['group_type'] = ';\n'.join(groups)
    r2['topic'] = ';\n'.join(topics)
    r2['learning_objectives'] = ';\n'.join(sts)
    out.append(r2)
    print(b, '|', t, '|', groups, topics, len(sts))

op = W + 'comingweek_filled.csv'
with open(op, 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(out)
print(len(out), 'rows written to', op)
