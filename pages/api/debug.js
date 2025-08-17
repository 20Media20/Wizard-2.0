export default function handler(req,res){res.status(200).json({route:'/api/debug',at:new Date().toISOString(),keyPresent:!!process.env.OPENAI_API_KEY?'present (hidden)':'missing'})}
