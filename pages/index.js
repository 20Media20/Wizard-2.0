
import { useMemo, useState } from 'react';
import { STYLE_PRESETS } from '../utils/stylePresets';
import { buildPromptV2, continuumBuckets } from '../utils/promptEngine';
import StepDots from '../components/StepDots';
const ACCEPTED = '.png,.jpg,.jpeg,.webp';
export default function Home(){
  const [step, setStep] = useState(0);
  const [showName, setShowName] = useState('');
  const [theme, setTheme] = useState('');
  const [keywords, setKeywords] = useState('');
  const [preset, setPreset] = useState('Modern');
  const [continuum, setContinuum] = useState(60);
  const [mood, setMood] = useState('Neutral');
  const [lens, setLens] = useState('Standard 50mm');
  const [extraFlags, setExtraFlags] = useState({ Spotlight:false, Haze:false, Motion:false, Bokeh:false });
  const [mustColors, setMustColors] = useState([]);
  const [colorInput, setColorInput] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [refFile, setRefFile] = useState(null);
  const [size, setSize] = useState('1024x1024');
  const [count, setCount] = useState(2);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState([]);
  const [errorBox, setErrorBox] = useState(null);
  const [debug, setDebug] = useState({});
  const [copied, setCopied] = useState(false);
  const bucket = useMemo(()=>continuumBuckets(continuum), [continuum]);
  const prompt = useMemo(()=>buildPromptV2({ showName, theme, keywords, preset, continuum, mood, lens, extraFlags, mustColors }), [showName, theme, keywords, preset, continuum, mood, lens, extraFlags, mustColors]);
  function onPick(setter){ return e => { const f=e.target.files && e.target.files[0] ? e.target.files[0] : null; if(!f) return setter(null); const ok=['image/png','image/jpeg','image/jpg','image/webp'].includes(f.type); if(!ok){ alert('Unsupported file. Accepted: PNG, JPG, JPEG, WEBP'); e.target.value=''; return;} setter(f); };}
  async function toDataUrl(file){ if(!file) return null; const buf=await file.arrayBuffer(); const b64=btoa(String.fromCharCode(...new Uint8Array(buf))); return 'data:'+file.type+';base64,'+b64; }
  async function generate(){ setBusy(true); setImages([]); setErrorBox(null); setDebug({}); try{ const payload={ prompt: prompt, size: size, n: Math.max(1, Math.min(4, Number(count)||1)), logoDataUrl: await toDataUrl(logoFile), refDataUrl: await toDataUrl(refFile) }; const res=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); const data=await res.json(); setDebug(data.__debug || data || {}); if(!res.ok){ setErrorBox({ message: data && data.error ? data.error : 'Failed', endpoint: data.__debug ? data.__debug.endpoint : null, upstream: data.__debug ? data.__debug.upstream : null }); return; } setImages(Array.isArray(data.images)?data.images:[]); setStep(4);}catch(err){ setErrorBox({ message: String(err) }); } finally{ setBusy(false);} }
  function addColor(){ const c=colorInput.trim(); if(!c) return; if(mustColors.indexOf(c)===-1){ setMustColors(mustColors.concat([c])); } setColorInput(''); }
  function removeColor(c){ setMustColors(mustColors.filter(x=>x!==c)); }
  return (<div className='container'>
    <div className='hero'>
      <h1>Dance Show Artwork Wizard</h1>
      <p className='sub'>A bold, colorful creative tool for teachers. Set the intent, choose the vibe, and craft a powerful prompt. The image title is integrated within the scene, not a flat overlay.</p>
      <StepDots step={step} setStep={setStep} />
    </div>
    {step===0 && (<div className='panel'>
      <h3 className='sectionTitle'>Describe your show</h3>
      <div className='row'>
        <div><label>Show name</label><input required value={showName} onChange={e=>setShowName(e.target.value)} placeholder='Stardust Showcase 2025' /><div className='help'>Required</div></div>
        <div><label>Theme <span className='badge'>optional</span></label><input value={theme} onChange={e=>setTheme(e.target.value)} placeholder='space, fairytale, 80s neon' /></div>
        <div><label>Keywords <span className='badge'>optional</span></label><textarea value={keywords} onChange={e=>setKeywords(e.target.value)} placeholder='tap, ballet, spotlight' /><div className='help'>Separate with commas</div></div>
      </div>
      <div style={{marginTop:14, display:'flex', gap:8}}><button onClick={()=>setStep(1)} disabled={!showName}>Next: Intent</button></div>
    </div>)}
    {step===1 && (<div className='panel'>
      <h3 className='sectionTitle'>Creative intent</h3>
      <div className='row'>
        <div><label>Style preset</label><select value={preset} onChange={e=>setPreset(e.target.value)}>{Object.keys(STYLE_PRESETS).map(k => <option key={k}>{k}</option>)}</select><div className='help'>{STYLE_PRESETS[preset]}</div></div>
        <div><label>Illustration to photo continuum</label><input type='range' min='0' max='100' value={continuum} onChange={e=>setContinuum(e.target.value)} /><div className='help'>Current bucket: <span className='badge'>{bucket.label}</span></div></div>
        <div><label>Color mood</label><select value={mood} onChange={e=>setMood(e.target.value)}>{['Neutral','Warm','Cool','Vivid','Monochrome'].map(k => <option key={k}>{k}</option>)}</select></div>
        <div><label>Photography influence</label><select value={lens} onChange={e=>setLens(e.target.value)}>{['Standard 50mm','Wide 24mm','Tele 85mm','Vintage Glass','Anamorphic'].map(k => <option key={k}>{k}</option>)}</select><div className='help'>Used more when photoreal is selected</div></div>
        <div><label>Must include these colors <span className='badge'>optional</span></label><div style={{display:'flex',gap:8}}><input value={colorInput} onChange={e=>setColorInput(e.target.value)} placeholder='magenta, royal blue, gold' /><button className='inline' type='button' onClick={addColor}>Add</button></div><div className='colorChips' style={{marginTop:8}}>{mustColors.map(c => (<div className='colorChip' key={c}><span className='colorSwatch' style={{background:c}}></span><span>{c}</span><button className='inline secondary' type='button' onClick={()=>removeColor(c)}>Remove</button></div>))}</div><div className='help'>Add any color names or hex values</div></div>
        <div style={{display:'flex',gap:18,flexWrap:'wrap'}}>
          <label style={{display:'flex',gap:8,alignItems:'center'}}><input type='checkbox' checked={!!extraFlags.Spotlight} onChange={()=>setExtraFlags(p=>({...p,Spotlight:!p.Spotlight}))}/>Spotlight</label>
          <label style={{display:'flex',gap:8,alignItems:'center'}}><input type='checkbox' checked={!!extraFlags.Haze} onChange={()=>setExtraFlags(p=>({...p,Haze:!p.Haze}))}/>Haze</label>
          <label style={{display:'flex',gap:8,alignItems:'center'}}><input type='checkbox' checked={!!extraFlags.Motion} onChange={()=>setExtraFlags(p=>({...p,Motion:!p.Motion}))}/>Motion</label>
          <label style={{display:'flex',gap:8,alignItems:'center'}}><input type='checkbox' checked={!!extraFlags.Bokeh} onChange={()=>setExtraFlags(p=>({...p,Bokeh:!p.Bokeh}))}/>Bokeh</label>
        </div>
      </div>
      <div style={{marginTop:14, display:'flex', gap:8}}><button className='secondary' onClick={()=>setStep(0)}>Back</button><button onClick={()=>setStep(2)}>Next: Assets</button></div>
    </div>)}
    {step===2 && (<div className='panel'>
      <h3 className='sectionTitle'>Assets</h3>
      <div className='row'>
        <div><label>Logo file <span className='badge'>optional</span></label><input type='file' accept={ACCEPTED} onChange={onPick(setLogoFile)} /><div className='help'>Accepted: PNG, JPG, JPEG, WEBP</div></div>
        <div><label>Reference image <span className='badge'>optional</span></label><input type='file' accept={ACCEPTED} onChange={onPick(setRefFile)} /><div className='help'>Accepted: PNG, JPG, JPEG, WEBP</div></div>
      </div>
      <div style={{marginTop:14, display:'flex', gap:8}}><button className='secondary' onClick={()=>setStep(1)}>Back</button><button onClick={()=>setStep(3)}>Next: Prompt</button></div>
    </div>)}
    {step===3 && (<div className='panel'>
      <h3 className='sectionTitle'>Your prompt</h3>
      <div className='row'>
        <div><label>Preview</label><textarea readOnly value={prompt} /><div className='help'>This is exactly what the AI will read</div><div style={{marginTop:8, display:'flex', gap:8, alignItems:'center'}}><button className='ghost' onClick={()=>{navigator.clipboard.writeText(prompt); setCopied(true); setTimeout(()=>setCopied(false), 1500);}} type='button'>Copy prompt</button>{copied && <span className='toast'>Copied</span>}</div></div>
        <div><label>Output size and variations</label><div className='row'><div><select value={size} onChange={e=>setSize(e.target.value)}><option value='1024x1024'>Square 1024</option><option value='1024x1536'>Portrait 1024x1536</option><option value='1536x1024'>Landscape 1536x1024</option><option value='auto'>Auto</option></select></div><div><select value={count} onChange={e=>setCount(e.target.value)}><option>1</option><option>2</option><option>3</option><option>4</option></select></div></div><div className='help'>Click Preview to see a sample image from this prompt</div><div style={{marginTop:10, display:'flex', gap:8}}><button onClick={generate} type='button' disabled={busy}>{busy ? 'Previewing...' : 'Preview artwork'}</button></div><div className='notice' style={{marginTop:6}}>Generation is hidden until after the prompt step</div></div>
      </div>
      <div style={{marginTop:14, display:'flex', gap:8}}><button className='secondary' onClick={()=>setStep(2)}>Back</button></div>
    </div>)}
    {step===4 && (<div className='panel'>
      <h3 className='sectionTitle'>Preview</h3>
      <div className='gallery' style={{marginTop:12}}>{images.length===0 && <div className='help'>No images yet</div>}{images.map((src,i)=>(<div key={i}><img className='thumb' src={src} alt={'result-'+(i+1)} /><div style={{display:'flex',gap:8,marginTop:8}}><a href={src} download={'artwork-'+(i+1)+'.png'}><button type='button'>Download</button></a></div></div>))}</div>
      <div style={{marginTop:14, display:'flex', gap:8}}><button className='secondary' onClick={()=>setStep(3)}>Back to prompt</button></div>
    </div>)}
    <div className='panel'><h3 className='sectionTitle'>Error file</h3><div className='help'>Please send to team@20.media if anything fails</div>{errorBox ? (<div className='errorBox' style={{marginTop:8}}><code>{JSON.stringify(errorBox,null,2)}</code></div>) : <div className='help' style={{marginTop:8}}>No errors yet</div>}<div className='debug' style={{marginTop:12}}><code>{JSON.stringify(debug,null,2)}</code></div></div>
  </div>);}
