"""One-time seeding of lecture_register.csv from the lecture lists pasted in past threads.
Every auto match below 0.90 title similarity is marked REVIEW."""
import csv,json,re,glob,difflib,os
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
T=os.path.expanduser('~/.claude/projects/-Users-inno-Desktop-ALL-BATCHES/*.jsonl')
pat=re.compile(r'^\s*(\d{6})\s+(.+?)\s+(\d{4}-\d\d-\d\d \d\d:\d\d)\s+((?:IIT|IIIT|WE)[A-Za-z0-9\-]+)',re.M)
pat2=re.compile(r'^\s*(\d{6})\s+(\d{4}-\d\d-\d\d \d\d:\d\d)\s+((?:IIT|IIIT|WE)[A-Za-z0-9\-]+)\s+(.+)$')
L={}
for f in sorted(glob.glob(T),key=os.path.getmtime):
    for line in open(f,errors='ignore'):
        d=json.loads(line)
        if d.get('type')!='user': continue
        c=d['message']['content']
        t=c if isinstance(c,str) else '\n'.join(b.get('text','') for b in c if b.get('type')=='text')
        for ln in t.split('\n'):
            a=pat.match(ln); b=pat2.match(ln)
            if a and a[2].strip(): L[a[1]]=(a[2].strip(),a[3],a[4])
            elif b: L[b[1]]=(re.split(r'\t|\s{3,}',b[4].strip())[0],b[2],b[3])
def rd(f): return list(csv.reader(open(D+f,encoding='utf-8-sig')))
files={}
for p in sorted(glob.glob(D+'*.csv')):
    f=os.path.basename(p)
    for b in re.findall(r'(?:IIITD|IITP|IITR|IITH|WE)[-_][A-Za-z0-9_\-]*?\d{4}',f):
        files.setdefault(b.replace('_','-'),f)
def sessions(f):
    r=rd(f); h=[c.strip().lower() for c in r[0]]
    ti=next(h.index(x) for x in ('session title','title','session name') if x in h)
    li=next(h.index(x) for x in ('lo_id','lo_code','lo codes') if x in h)
    return [(x[ti].strip(),re.findall(r'[A-Z]+-\d+',x[li])) for x in r[1:] if len(x)>max(ti,li) and x[ti].strip()]
def norm(t):
    t=re.sub(r'^\W*(academic session|im session|master ?class|session)\s*\d*\s*[-:]?\s*','',t.strip(),flags=re.I)
    return ' '.join(re.sub(r'[^a-z0-9]+',' ',t.lower()).split())
def sim(a,b): return difflib.SequenceMatcher(None,norm(a),norm(b)).ratio()
rows=[]
for p in sorted(glob.glob(D+'LOcsv/*.csv')):
    wk=os.path.basename(p)
    for r in csv.DictReader(open(p,encoding='utf-8-sig')):
        i=r['lecture_id']; title,date,batch=L[i]
        f=files.get(batch); source='own'
        if not f:
            source='proxy'
            f=files['IITP-AIML-KA-I-2609'] if batch=='IITP-AIML-KA-I-2608' else files['IITP-AIAG-TA-I-2610']
        best=max(sessions(f),key=lambda s:sim(title,s[0]))
        sc=sim(title,best[0])
        status='OK' if sc>=0.9 and source=='own' else 'REVIEW'
        rows.append(dict(week_file=wk,lecture_id=i,date=date,batch=batch,lecture_title=title,curriculum_file=f,
            curriculum_session=best[0],source=source,title_score=round(sc,2),status=status))
with open(D+'QC/lecture_register.csv','w',newline='') as o:
    w=csv.DictWriter(o,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
inf={r['lecture_id'] for r in rows}
print('register rows',len(rows))
print('batches with files:',sorted(files))
print('listed lectures not in any LO file:')
for i,v in L.items():
    if i not in inf: print('  ',i,v[1][:10],v[2],v[0])
