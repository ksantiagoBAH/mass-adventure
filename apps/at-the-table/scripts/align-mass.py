"""Rebuild VR transcript timings with faster-whisper and ffprobe."""
import json, re, difflib, sys, subprocess
from pathlib import Path

parts=json.loads(Path('src/spatial/tour.json').read_text())
path=Path('src/generated/walkTiming.json')
timing=[]
if len(sys.argv)==1:
    from faster_whisper import WhisperModel
    model=WhisperModel('base.en',compute_type='int8',cpu_threads=6)

def clean(word):
    return re.sub('[^a-z]', '', word.lower())

for i,part in enumerate(parts):
    duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','public/tour/'+part['file']]))
    timing.append(dict(duration=duration, windows=[]))
    if len(sys.argv)>1:
        heard=json.loads(Path(sys.argv[i+1]).read_text())
    else:
        segments,_=model.transcribe('public/tour/'+part['file'],language='en',word_timestamps=True,beam_size=1)
        heard=[[w.word,w.start,w.end] for s in segments for w in s.words]
    words=' '.join(part['script']).split()
    starts=[None]*len(words)
    matcher=difflib.SequenceMatcher(None,list(map(clean,words)),[clean(w[0]) for w in heard],autojunk=False)
    for tag,a,b,c,d in matcher.get_opcodes():
        if tag=='equal':
            starts[a:b]=[w[1] for w in heard[c:d]]
        elif b>a:
            if b-a>3:print(i,words[a:b],heard[c:d][:2])
            left=heard[c][1] if d>c else heard[c-1][2]
            right=heard[d-1][2] if d>c else heard[d][1]
            starts[a:b]=[round(left+(right-left)*k/(b-a),2) for k in range(b-a)]
    offset=0
    for j,script in enumerate(part['script']):
        paras=script.strip().splitlines()
        paras=[p for p in paras if p.strip()]
        breaks=[0]
        count=0
        for k,para in enumerate(paras):
            length=len(para.split())
            if count and (count+length>34 or count>=23 or para.startswith('As you look around this cathedral')):
                breaks.append(k)
                count=0
            count+=length
        window=dict(breaks=breaks)
        timing[i]['windows'].append(window)
        n=len(script.split())
        times=starts[offset:offset+n]
        start=part['cues'][j]
        end=(part['cues']+[timing[i]['duration']])[j+1]
        if times[0]<start-.1 or times[-1]>=end:print('check',i,j,start,times[0],times[-1],end)
        window['words']=times
        window['times']=[start]+[round(times[len(' '.join(paras[:b]).split())]-.05,2) for b in window['breaks'][1:]]
        offset+=n
path.write_text(json.dumps(timing,indent=2)+'\n')
