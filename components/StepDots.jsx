
export default function StepDots({ step, setStep }){
  const labels = ['Describe','Intent','Assets','Prompt','Preview'];
  return (
    <div className='steps'>
      {labels.map((label,i)=>(
        <div key={label} className={'step ' + (i===step?'active':'')} onClick={()=>setStep(i)} style={{cursor:'pointer'}}>
          {(i+1) + '. ' + label}
        </div>
      ))}
    </div>
  );
}
