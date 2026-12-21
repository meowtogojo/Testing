export default {
  async fetch(request, env) {
    const origin = 'https://meowtogojo.github.io';
    const headers = {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json', 'Vary': 'Origin'};
    const reply = (status, data) => new Response(JSON.stringify(data), {status, headers});
    if (request.headers.get('Origin') !== origin) return reply(403, {error:'Origin not allowed'});
    if (request.method === 'OPTIONS') return new Response(null, {status:204, headers});
    if (request.method !== 'POST') return reply(405, {error:'Method not allowed'});
    if (!env.DISCORD_WEBHOOK_URL) return reply(500, {error:'Webhook not configured'});
    if (Number(request.headers.get('Content-Length') || 0) > 2200000) return reply(413, {error:'Report too large'});
    try {
      const form = await request.formData();
      const field = (name, max) => { const v = form.get(name); return typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null; };
      const username = field('username',80), title = field('title',100), description = field('description',1500), rating = field('rating',1);
      if (!username || !title || !description || !['1','2','3','4','5'].includes(rating)) return reply(400,{error:'Invalid report'});
      const file = form.get('screenshot');
      const hasFile = file instanceof File && file.size > 0;
      if (hasFile && (file.size > 2097152 || !['image/png','image/jpeg'].includes(file.type))) return reply(400,{error:'Invalid screenshot'});
      const payload = {username:'Meowto Studios', allowed_mentions:{parse:[]}, embeds:[{title:'New Bug Report', description, color:5793266, fields:[{name:'Discord username',value:username},{name:'Bug title',value:title},{name:'Problem rating',value:rating + '/5'}], timestamp:new Date().toISOString()}]};
      let body, outgoingHeaders;
      if (hasFile) {
        body = new FormData();
        body.append('payload_json',JSON.stringify(payload));
        body.append('files[0]',file,file.type === 'image/png' ? 'screenshot.png' : 'screenshot.jpg');
      } else { body = JSON.stringify(payload); outgoingHeaders = {'Content-Type':'application/json'}; }
      const result = await fetch(env.DISCORD_WEBHOOK_URL,{method:'POST',headers:outgoingHeaders,body});
      if (!result.ok) return reply(502,{error:'Discord delivery failed'});
      return reply(200,{success:true});
    } catch { return reply(400,{error:'Could not process report'}); }
  }
};
