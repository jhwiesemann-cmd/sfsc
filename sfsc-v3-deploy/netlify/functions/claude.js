exports.handler = async function(event) {
  if(event.httpMethod==='OPTIONS'){
    return{statusCode:200,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST,OPTIONS'},body:''};
  }
  if(event.httpMethod!=='POST')return{statusCode:405,body:'Method Not Allowed'};
  try{
    const body=JSON.parse(event.body);
    if(!body.messages||!Array.isArray(body.messages)){
      return{statusCode:400,headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({error:'Invalid request: messages array required'})};
    }
    const res=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'x-api-key':process.env.ANTHROPIC_API_KEY,
        'anthropic-version':'2023-06-01'
      },
      body:JSON.stringify({
        model:'claude-sonnet-4-20250514',
        max_tokens:1024,
        system:body.system||'You are a helpful solar energy advisor for Solar Farming Systems Capital.',
        messages:body.messages
      })
    });
    const data=await res.json();
    if(!res.ok){
      return{statusCode:res.status,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},body:JSON.stringify({error:data.error?.message||'Anthropic API error '+res.status})};
    }
    return{statusCode:200,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},body:JSON.stringify(data)};
  }catch(e){
    return{statusCode:500,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/json'},body:JSON.stringify({error:e.message})};
  }
};
