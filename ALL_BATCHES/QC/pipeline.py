#!/usr/bin/env python3
"""Weekly LO pipeline: parse -> match -> gate -> generate -> verify -> publish.

  python3 QC/pipeline.py QC/input/week.txt --name 2026-11-30_to_12-06

Nothing is guessed. A lecture is generated only if its session is an exact title
match, or a person approved it in QC/approvals.csv.
Options: --partial  publish the passing rows even if some lectures are pending
         --replace  overwrite an existing weekly file (old one is backed up)
         --include-masterclass
         --out-dir DIR  publish somewhere else (for trial runs)
"""
import argparse,csv,difflib,re,shutil,sys,datetime
from pathlib import Path
QC=Path(__file__).resolve().parent; ROOT=QC.parent
HEADER='lecture_id,title,type,category,module,Date,tags,primary_host,secondary_host,batch,section,associated_lecture,group_type,topic,learning_objectives,batch_title'.split(',')
SEP=';\n'
DATE=r'(\d{4}-\d\d-\d\d \d\d:\d\d)'; BATCH=r'((?:IIT|IIIT|WE)[A-Za-z0-9\-]+)'
FMT_A=re.compile(r'^(\d{6})\s+(.+?)\s+'+DATE+r'\s+'+BATCH+r'(?:\s.*)?$')   # id title date batch
FMT_B=re.compile(r'^(\d{6})\s+'+DATE+r'\s+'+BATCH+r'\s+(.+)$')             # id date batch title

def table(path):
    with open(path,encoding='utf-8-sig',newline='') as f: return list(csv.DictReader(f))
def write(path,cols,rows):
    with open(path,'w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=cols,extrasaction='ignore'); w.writeheader(); w.writerows(rows)

def only(pattern):
    hit=sorted((ROOT/'Lo&verb').glob(pattern))
    if len(hit)!=1: sys.exit(f'STOP: expected one file for Lo&verb/{pattern}, found {len(hit)}')
    return hit[0]
BANK={r['id']:r for r in table(only('lo_bank*.csv'))}
AREAS={r['code']:r for r in table(only('skill_areas*.csv'))}

def parse(path):
    lectures,bad,seen=[],[],set()
    if str(path).lower().endswith('.csv'):          # LMS export
        for n,r in enumerate(table(path),2):
            v={k:(r.get(c) or '').strip() for k,c in [('lecture_id','Lecture ID'),('lecture_title','Title'),('date','Scheduled'),('batch','Batch')]}
            if not all(v.values()) or not v['lecture_id'].isdigit(): bad.append(f'row {n}: missing ID, Title, Batch or Scheduled'); continue
            if v['lecture_id'] in seen: bad.append(f"row {n}: lecture {v['lecture_id']} listed twice")
            seen.add(v['lecture_id']); v['date']=v['date'][:16]; lectures.append(v)
    else:
      for n,line in enumerate(Path(path).read_text(encoding='utf-8-sig').splitlines(),1):
        line=line.strip()
        if not re.match(r'\d',line): continue
        a,b=FMT_A.match(line),FMT_B.match(line)
        if b: i,date,batch,title=b[1],b[2],b[3],re.split(r'\t|\s{3,}',b[4])[0]
        elif a: i,title,date,batch=a[1],a[2],a[3],a[4]
        else: bad.append(f'line {n}: cannot read: {line[:80]}'); continue
        if i in seen: bad.append(f'line {n}: lecture {i} listed twice')
        seen.add(i); lectures.append(dict(lecture_id=i,lecture_title=title.strip(),date=date,batch=batch))
    if bad: sys.exit('STOP: fix the lecture list first\n  '+'\n  '.join(bad))
    if not lectures: sys.exit('STOP: no lectures found in the input')
    return lectures

def sessions(name):
    with open(ROOT/name,encoding='utf-8-sig',newline='') as f: r=list(csv.reader(f))
    h=[c.strip().lower() for c in r[0]]
    def col(*names):
        for x in names:
            if x in h: return h.index(x)
        sys.exit(f'STOP: {name} has no column named any of {names}')
    t=col('session title','title','session name'); c=col('lo_id','lo_code','lo codes')
    return [(x[t].strip(),tuple(re.findall(r'[A-Z]+-\d+',x[c]))) for x in r[1:] if len(x)>max(t,c) and x[t].strip()]

def norm(t):
    t=re.sub(r'^\W*(academic session|im session|master ?class|session)\s*\d*\s*[-:]?\s*','',t.strip(),flags=re.I)
    return ' '.join(re.sub(r'[^a-z0-9]+',' ',t.lower().replace('&',' and ')).split())

def resolve(code):
    seen=set()
    while code in BANK and BANK[code]['superseded_by'] and code not in seen:
        seen.add(code); code=BANK[code]['superseded_by'].strip()
    r=BANK.get(code)
    return r if r and r['status']!='retired' else None

def match(lec,batch_map,approvals):
    """Return the register row with status OK / PENDING."""
    row=dict(lec,curriculum_file='',curriculum_session='',source='',status='PENDING',reason='',suggestions='',approved_by='')
    ap=approvals.get(lec['lecture_id'])
    own=batch_map.get(lec['batch'],'')
    if ap:
        if not ap['approved_by'].strip(): row['reason']='Approval has no approved_by name'; return row,[]
        f=ap['curriculum_file'].strip() or own; wanted=ap['curriculum_session'].strip()
        row['approved_by']=ap['approved_by'].strip()
    else: f,wanted=own,None
    if not f: row['reason']='No curriculum file for this batch (add it to batch_map.csv)'; return row,[]
    if not (ROOT/f).is_file(): row['reason']=f'Curriculum file not found: {f}'; return row,[]
    row.update(curriculum_file=f,source='own' if f==own else 'proxy')
    all_s=sessions(f)
    key=norm(lec['lecture_title'])
    hits=[s for s in all_s if (s[0]==wanted if wanted else norm(s[0])==key)]
    if not hits or len({s[1] for s in hits})>1:
        best=sorted(all_s,key=lambda s:-difflib.SequenceMatcher(None,key,norm(s[0])).ratio())[:3]
        row['suggestions']=' | '.join(s[0] for s in best)
        row['reason']='Approved session not found in curriculum' if wanted else ('No exact title match' if not hits else 'Same title appears twice with different LOs')
        return row,[]
    row['curriculum_session']=hits[0][0]; codes=hits[0][1]
    if not codes: row['reason']='Curriculum session has no LO codes'; return row,[]
    bad=[c for c in codes if not resolve(c)]
    if bad and not (ap and ap['allow_missing_codes'].strip().lower()=='yes'):
        row['reason']='LO codes missing or retired in LO bank: '+', '.join(bad); return row,[]
    los=[]
    for c in codes:
        r=resolve(c)
        if r and r['id'] not in [x['id'] for x in los]: los.append(r)
    if not los: row['reason']='No usable LO codes'; return row,[]
    row['status']='OK'
    if bad: row['reason']='Approved without: '+', '.join(bad)
    return row,los

def out_row(i,los,label):
    top,grp=[],[]
    for r in los:
        a=AREAS[r['area']]
        if a['name'] not in top: top.append(a['name'])
        if a['layer'] not in grp: grp.append(a['layer'])
    row=dict.fromkeys(HEADER,'')
    row.update(lecture_id=i,batch_title=label,group_type=SEP.join(grp),topic=SEP.join(top),learning_objectives=SEP.join(r['statement'].strip() for r in los))
    return row

def verify(path,expected,other_files):
    """Re-read the written file and check it independently of the objects that made it."""
    errors=[]; data=table(path)
    ids=[r['lecture_id'] for r in data]
    if sorted(ids)!=sorted(expected): errors.append('Lecture IDs in file differ from the approved list')
    if len(ids)!=len(set(ids)): errors.append('Repeated lecture ID')
    text={r['statement'].strip():r for r in BANK.values() if r['status']!='retired'}
    for r in data:
        los=r['learning_objectives'].split(SEP); i=r['lecture_id']
        if len(los)!=len(set(los)): errors.append(f'{i}: duplicate LO line')
        if any(x not in text for x in los): errors.append(f'{i}: LO not in the active LO bank'); continue
        areas=[AREAS[text[x]['area']] for x in los]
        if set(r['topic'].split(SEP))!={a['name'] for a in areas} or set(r['group_type'].split(SEP))!={a['layer'] for a in areas}:
            errors.append(f'{i}: topic/group_type do not match LOs')
    mine={r['lecture_id']:set(r['learning_objectives'].split(SEP)) for r in data}
    for f in other_files:
        for r in table(f):
            i=r['lecture_id']
            if i in mine and set(r['learning_objectives'].split(SEP))!=mine[i]:
                errors.append(f'{i}: LOs conflict with {f.name}')
    return errors

ACTIONS={'No curriculum file':'Share the curriculum CSV for this batch',
         'No exact title match':'Confirm the curriculum session or share the updated curriculum',
         'LO codes missing':'Add the code to the LO bank, correct the curriculum, or approve leaving it out'}

def write_flags(path,register):
    """Datewise list of every lecture that is not in the LO file."""
    rows=[]
    for g in sorted((g for g in register if g['status']!='OK'),key=lambda g:(g['date'],g['batch'],g['lecture_id'])):
        skip=g['status']=='SKIPPED'
        rows.append(dict(date=g['date'][:10],time=g['date'][11:],lecture_id=g['lecture_id'],batch=g['batch'],lecture_title=g['lecture_title'],
            batch_title=f"{g['batch']} | {g['lecture_title']}",flag='SKIPPED' if skip else 'MISSING',
            reason='Masterclass (excluded as requested)' if skip else g['reason'].replace(' (add it to batch_map.csv)',''),
            action_needed='' if skip else next((v for k,v in ACTIONS.items() if g['reason'].startswith(k)),'Check pending reason and resolve'),
            closest_curriculum_titles_unverified=g.get('suggestions','')))
    path.parent.mkdir(parents=True,exist_ok=True)
    write(path,'date,time,lecture_id,batch,lecture_title,batch_title,flag,reason,action_needed,closest_curriculum_titles_unverified'.split(','),rows)

def main():
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('lectures'); p.add_argument('--name',required=True)
    p.add_argument('--partial',action='store_true'); p.add_argument('--replace',action='store_true')
    p.add_argument('--include-masterclass',action='store_true'); p.add_argument('--out-dir'); p.add_argument('--no-cross-check',action='store_true')
    a=p.parse_args()
    if not re.fullmatch(r'[A-Za-z0-9_\-]+',a.name): sys.exit('STOP: --name may only use letters, numbers, - and _')
    lectures=parse(a.lectures)
    batch_map={r['batch']:r['curriculum_file'] for r in table(QC/'batch_map.csv')}
    approvals={r['lecture_id']:r for r in table(QC/'approvals.csv')}
    run=QC/'runs'/a.name; run.mkdir(parents=True,exist_ok=True)
    register,output=[],[]
    for lec in lectures:
        if not a.include_masterclass and re.match(r'\s*master\s*class',lec['lecture_title'],re.I):
            register.append(dict(lec,status='SKIPPED',reason='Masterclass')); continue
        row,los=match(lec,batch_map,approvals); register.append(row)
        if row['status']=='OK': output.append(out_row(lec['lecture_id'],los,f"{lec['batch']} | {lec['lecture_title']}"))
    cols='lecture_id,date,batch,lecture_title,status,reason,suggestions,curriculum_file,curriculum_session,source,approved_by'.split(',')
    pending=[r for r in register if r['status']=='PENDING']
    write(run/'register.csv',cols,register); write(run/'pending.csv',cols,pending)
    write_flags((Path(a.out_dir)/'Flags' if a.out_dir else ROOT/'Flags')/f'flags_{a.name}.csv',register)
    staged=run/'staged.csv'; write(staged,HEADER,output)
    final_dir=Path(a.out_dir) if a.out_dir else ROOT/'LOcsv'
    final=final_dir/f'lecture_LO_{a.name}.csv'
    others=[f for f in sorted((ROOT/'LOcsv').glob('lecture_LO_*.csv')) if f.name!=final.name and not a.no_cross_check]
    errors=verify(staged,[r['lecture_id'] for r in register if r['status']=='OK'],others) if output else ['Nothing could be generated']
    skipped=sum(r['status']=='SKIPPED' for r in register)
    print(f'input {len(lectures)} = ready {len(output)} + pending {len(pending)} + skipped {skipped}')
    reasons={}
    for r in pending: reasons.setdefault(r['reason'],[]).append(r['lecture_id'])
    for k,v in reasons.items(): print(f'  PENDING ({len(v)}) {k}: {", ".join(v)}')
    for e in errors: print('  ERROR',e)
    def stop(msg):
        print('NOT PUBLISHED:',msg); print('Details:',run); sys.exit(1)
    if errors: stop('verification failed')
    if pending and not a.partial: stop('resolve pending lectures, or rerun with --partial')
    if final.exists() and not a.replace: stop(f'{final.name} already exists (use --replace)')
    final_dir.mkdir(parents=True,exist_ok=True)
    if final.exists():
        stamp=datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
        shutil.copy2(final,run/f'backup_{stamp}_{final.name}')
    shutil.copy2(staged,final)
    print('PUBLISHED (PARTIAL):' if pending else 'PUBLISHED:',final,f'({len(output)} rows)')
    sys.exit(2 if pending else 0)
if __name__=='__main__': main()
