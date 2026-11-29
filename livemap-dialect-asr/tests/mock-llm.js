// 模拟 OpenAI 兼容接口：返回一个引用了上下文卡片 + 一个伪造 id 的回答，用于测试引用校验
const http = require('http');
http.createServer((req, res) => {
  let b = ''; req.on('data', c => b += c); req.on('end', () => {
    const j = JSON.parse(b);
    const auth = req.headers.authorization;
    const ids = [...j.messages[1].content.matchAll(/^\[\[([a-z0-9-]+)\]\]/gm)].map(m => m[1]);
    const text = `<think>内部推理</think>同一模型加吴语数据后错误率大幅下降 [[${ids[0]}]]。\n这个判断只在上海话苏州话测试集上成立 [[${ids[1]}]] [[x-fake-id]]。\n这一段没有引用。`;
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({ choices: [{ message: { content: text } }], _auth: auth, _model: j.model }));
  });
}).listen(9911, () => console.log('mock llm on 9911'));
