"""QC gate for the weekly LO files. Read-only on LOcsv. Usage: python3 QC/qc_lo.py [week_file.csv]"""
import csv,re,os,sys,glob,collections
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def rd(f): return list(csv.DictReader(open(D+f,encoding='utf-8-sig')))
bank={r['id']:r for r in rd('Lo&verb/lo_bank (5).csv')}
areas={r['code']:r for r in rd('Lo&verb/skill_areas (1).csv')}
def split(s): return [x.strip() for x in s.split(';\n') if x.strip()]
def codes_for(f,title):
    r=list(csv.reader(open(D+f,encoding='utf-8-sig'))); h=[c.strip().lower() for c in r[0]]
    ti=next(h.index(x) for x in ('session title','title','session name') if x in h)
    li=next(h.index(x) for x in ('lo_id','lo_code','lo codes') if x in h)
    m=[re.findall(r'[A-Z]+-\d+',x[li]) for x in r[1:] if len(x)>max(ti,li) and x[ti].strip()==title]
    return m
reg=rd('QC/lecture_register.csv')
out=[]
def add(r,level,issue,detail=''):
    out.append(dict(severity=level,week_file=r['week_file'],lecture_id=r['lecture_id'],batch=r.get('batch',''),
        lecture_title=r.get('lecture_title',''),issue=issue,detail=detail))
paths=sorted(glob.glob(D+'LOcsv/*.csv'))
paths=[p for p in paths if not os.path.isfile(D+'QC/runs/'+os.path.basename(p)[len('lecture_LO_'):-4]+'/register.csv')]  # pipeline files are verified at publish time
if len(sys.argv)>1: paths=[p for p in paths if os.path.basename(p)==os.path.basename(sys.argv[1])]
checked=0; seen=collections.defaultdict(dict)
for p in paths:
    wk=os.path.basename(p); data=rd('LOcsv/'+wk); ids=[x['lecture_id'] for x in data]
    for i,n in collections.Counter(ids).items():
        if n>1: add(dict(week_file=wk,lecture_id=i),'FAIL','Lecture ID repeated in file')
    for x in data:
        checked+=1; i=x['lecture_id']
        r=next((g for g in reg if g['week_file']==wk and g['lecture_id']==i),None)
        if not r: add(dict(week_file=wk,lecture_id=i),'FAIL','Not in lecture register (batch/title unknown)'); continue
        have=split(x['learning_objectives']); seen[i][wk]=frozenset(have)
        if len(have)!=len(set(have)): add(r,'FAIL','Duplicate LO line')
        if r['source']!='own': add(r,'FAIL','No curriculum for this batch: LOs not verifiable',"compared with stand-in "+r['curriculum_file'])
        elif r['status']!='OK': add(r,'REVIEW','Session match needs a human check',"matched '%s' (score %s)"%(r['curriculum_session'],r['title_score']))
        m=codes_for(r['curriculum_file'],r['curriculum_session'])
        if len(m)!=1: add(r,'REVIEW','Session title found %d times in curriculum'%len(m))
        if not m: continue
        exp=[];grp=[];top=[]
        for c in m[0]:
            b=bank.get(c)
            while b and b['superseded_by']: b=bank.get(b['superseded_by'])
            if not b: add(r,'FAIL','Curriculum LO code missing from LO bank',c); continue
            exp.append(b['statement'].strip())
        if not m[0]: add(r,'REVIEW','Curriculum session has no LO codes')
        missing=[s for s in exp if s not in have]; extra=sorted(set(have)-set(exp))
        if exp and (missing or extra):
            add(r,'FAIL' if r['source']=='own' else 'REVIEW','LOs differ from curriculum',
                'missing %d: %s || extra %d: %s'%(len(missing),' | '.join(missing),len(extra),' | '.join(extra)))
        for s in have:
            hit=[b for b in bank.values() if b['statement'].strip()==s]
            if not hit: add(r,'FAIL','LO text not in LO bank',s); continue
            a=areas[hit[0]['area']]; top.append(a['name']); grp.append(a['layer'])
        if set(split(x['topic']))!=set(top) or set(split(x['group_type']))!=set(grp):
            add(r,'FAIL','topic/group_type do not match the LOs')
for i,w in seen.items():
    if len(set(w.values()))>1:
        r=next(g for g in reg if g['lecture_id']==i)
        add(r,'FAIL','Same lecture has different LOs in two files',', '.join(w))
cols=['severity','week_file','lecture_id','batch','lecture_title','issue','detail']
with open(D+'QC/qc_report.csv','w',newline='') as o:
    w=csv.DictWriter(o,fieldnames=cols);w.writeheader();w.writerows(sorted(out,key=lambda z:(z['severity'],z['week_file'],z['lecture_id'])))
print('rows checked',checked)
bad={(o['week_file'],o['lecture_id']) for o in out}
fail={(o['week_file'],o['lecture_id']) for o in out if o['severity']=='FAIL'}
for p in paths:
    wk=os.path.basename(p);n=len(rd('LOcsv/'+wk))
    f=sum(k[0]==wk for k in fail);v=sum(k[0]==wk for k in bad-fail)
    print(wk,'rows',n,'pass',n-f-v,'fail',f,'review',v)
for k,n in collections.Counter((o['severity'],o['issue']) for o in out).most_common(): print(n,k)
print('RESULT:','BLOCKED' if fail else 'REVIEW NEEDED' if bad else 'PASS')
sys.exit(1 if fail else 0)
