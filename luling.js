// api/luling.js —— 鲁灵 AI 对话代理（转发给豆包 API）
// 把 API Key 藏在服务器端，避免前端暴露

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }
  
  try {
    const apiKey = process.env.DOUBAO_API_KEY;
    const endpoint = process.env.DOUBAO_ENDPOINT;
    
    if (!apiKey || !endpoint) {
      return res.status(500).json({ 
        error: 'Missing DOUBAO_API_KEY or DOUBAO_ENDPOINT env vars' 
      });
    }
    
    const { messages, max_tokens, temperature } = req.body;
    
    const r = await fetch('https://ark.cn-beijing.volces.com/api/v3/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: endpoint,
        messages: messages || [],
        max_tokens: max_tokens || 500,
        temperature: temperature || 0.78
      })
    });
    
    const data = await r.json();
    
    if (!r.ok) {
      console.error('Doubao API error:', data);
      return res.status(r.status).json(data);
    }
    
    return res.status(200).json(data);
  } catch (e) {
    console.error('Luling proxy error:', e);
    return res.status(500).json({ error: e.message });
  }
}
