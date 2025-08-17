
export const config = { api: { bodyParser: { sizeLimit: '12mb' } } };
function normalizeSize(input){ const allowed = new Set(['1024x1024','1024x1536','1536x1024','auto']); return allowed.has(input) ? input : '1024x1024'; }
function b64ToBuffer(dataUrl){ if(!dataUrl) return null; const parts = dataUrl.split(','); const b64 = parts[1] || ''; return Buffer.from(b64, 'base64'); }
export default async function handler(req,res){
  const at=new Date().toISOString(); const __debug={route:'/api/generate',at};
  try{
    if(req.method!=='POST') return res.status(405).json({error:'Method not allowed',__debug});
    if(!process.env.OPENAI_API_KEY) return res.status(500).json({error:'Missing OPENAI_API_KEY',__debug});
    const {prompt,size='1024x1024',n=2,logoDataUrl=null,refDataUrl=null}=req.body||{};
    if(!prompt) return res.status(400).json({error:'Missing prompt',__debug});
    const finalSize=normalizeSize(size); __debug.input={finalSize,n,hasLogo:!!logoDataUrl,hasRef:!!refDataUrl};
    let response;
    if(logoDataUrl||refDataUrl){
      const FormData=(await import('form-data')).default; const form=new FormData();
      form.append('model','gpt-image-1'); form.append('prompt',prompt); form.append('size',finalSize);
      form.append('n',String(Math.max(1,Math.min(4,Number(n)||1))));
      const logoBuf=b64ToBuffer(logoDataUrl); const refBuf=b64ToBuffer(refDataUrl);
      if(logoBuf) form.append('image[]',logoBuf,{filename:'logo.png',contentType:'image/png'});
      if(refBuf) form.append('image[]',refBuf,{filename:'reference.png',contentType:'image/png'});
      response=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:form});
      __debug.endpoint='images/edits';
    } else {
      response=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-1',prompt,size:finalSize,n:Math.max(1,Math.min(4,Number(n)||1))})});
      __debug.endpoint='images/generations';
    }
    const json=await response.json(); __debug.upstreamStatus=response.status;
    if(!response.ok){ __debug.upstream=json; return res.status(response.status).json({error:'OpenAI API error',__debug}); }
    const images=(json.data||[]).map(d=>d.b64_json?'data:image/png;base64,'+d.b64_json:d.url).filter(Boolean);
    __debug.resultCount=images.length; return res.status(200).json({images,__debug});
  }catch(err){ return res.status(500).json({error:'Unhandled server error',detail:String(err),at,__debug}); }
}
