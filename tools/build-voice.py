"""Generate local synthetic Brazilian Portuguese speech; no external speech service."""
import array, base64, io, json, pathlib, subprocess, sys, wave
keys=json.loads(subprocess.check_output(['node','tools/voice-keys.cjs'],text=True))
out={}
for key in keys:
    raw=subprocess.check_output(['espeak-ng','--stdout','-v','pt-br','-s','145','-p','50',key])
    with wave.open(io.BytesIO(raw),'rb') as w:
        rate=w.getframerate()
        pcm=array.array('h',w.readframes(w.getnframes()))
    if sys.byteorder!='little': pcm.byteswap()
    if not pcm or max(abs(x) for x in pcm)<10: raise RuntimeError('Silent audio: '+key)
    # Trim long silence while retaining a natural short pause at phrase boundaries.
    active=[i for i,x in enumerate(pcm) if abs(x)>200]
    if active: pcm=pcm[max(0,active[0]-int(rate*.025)):min(len(pcm),active[-1]+int(rate*.04)+1)]
    res=array.array('h')
    for i in range(int(len(pcm)*16000/rate)):
        j=i*rate/16000; k=int(j); fraction=j-k
        res.append(round(pcm[k]*(1-fraction)+pcm[min(k+1,len(pcm)-1)]*fraction))
    res.extend([0]*1440)
    if sys.byteorder!='little': res.byteswap()
    out[key]=base64.b64encode(res.tobytes()).decode('ascii')
pathlib.Path('voice-pack.js').write_text('/* Voz sintética pt-BR gerada por eSpeak NG. Áudio PCM mono local. */\nwindow.NEUROKIDS_VOICE='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
print(f'OK: {len(out)} clips de voz pt-BR não silenciosos, {pathlib.Path("voice-pack.js").stat().st_size:,} bytes.')
