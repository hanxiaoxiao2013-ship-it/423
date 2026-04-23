// api/kv.js —— Upstash Redis 数据库代理
// 前端所有数据通过这个接口读写
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const { action, key, prefix } = req.query;
      
      if (action === 'get' && key) {
        const value = await redis.get(key);
        return res.status(200).json({ key, value });
      }
      
      if (action === 'list') {
        const searchPrefix = prefix || '';
        const keys = [];
        let cursor = '0';
        do {
          const result = await redis.scan(cursor, { match: searchPrefix + '*', count: 100 });
          cursor = result[0];
          keys.push(...result[1]);
        } while (cursor !== '0' && keys.length < 500);
        return res.status(200).json({ keys, prefix: searchPrefix });
      }
      
      return res.status(400).json({ error: 'Invalid GET action' });
    }
    
    if (req.method === 'POST') {
      const { action, key, value } = req.body;
      
      if (action === 'set' && key) {
        await redis.set(key, value);
        return res.status(200).json({ ok: true, key });
      }
      
      if (action === 'delete' && key) {
        await redis.del(key);
        return res.status(200).json({ ok: true, key });
      }
      
      return res.status(400).json({ error: 'Invalid POST action' });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error('Redis error:', e);
    return res.status(500).json({ error: e.message });
  }
}
