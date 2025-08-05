import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { query, execute } from './db';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// 查询端点
app.post('/query', async (req, res) => {
  try {
    const { sql, params } = req.body;
    const result = await query(sql, params);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 写入端点
app.post('/execute', async (req, res) => {
  try {
    const { sql, params } = req.body;
    const result = await execute(sql, params);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 插件清单端点
app.get('/.well-known/ai-plugin.json', (req, res) => {
  res.sendFile(__dirname + '/../.well-known/ai-plugin.json');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// 健康检查端点
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// SQL语法校验中间件
app.use('/execute', (req, res, next) => {
  const { sql } = req.body;
  if (sql.includes(';')) {
    return res.status(400).json({ error: "禁止多语句查询" });
  }
  next();
});