/*
 * backend.js —— 网站与云服务之间唯一的连接文件（WorkBuddy 只需要改这个文件）
 * ---------------------------------------------------------------
 * 现在这个版本“没有连接任何服务”：网站可以正常浏览，反馈页会提示“尚未连接云数据库”，
 * 问津页只列出相关卡片。接入 WorkBuddy 云服务后，把下面三个函数实现出来即可。
 *
 * 约定（不要改函数名和返回格式）：
 *
 * 1. listFeedback() → Promise<数组>
 *    返回全部公开反馈。每条至少包含：
 *    { id, target_map, target_node, type, dim, content, link, nickname, created_at, status, reply, reply_at, version }
 *    （也可以用 target: { map, node }、createdAt、replyAt 这种写法，网站两种都认）
 *    不要返回任何内部管理字段。
 *
 * 2. submitFeedback(payload) → Promise<刚保存的那一条>
 *    payload = { target: { map, node }, type, dim, content, link, nickname }
 *    只允许写入这些字段。编号 id、时间 created_at、初始状态“待处理”必须由云端生成或强制设置，
 *    不能信任网页传来的值。保存成功后返回带 id 的完整记录；失败时抛出错误（网页会保留用户填写的内容）。
 *
 * 3. askModel({ system, user }) → Promise<字符串>（可选）
 *    把 system 和 user 两段文字原样发给大模型（OpenAI 兼容接口的 messages），返回回答文字。
 *    必须在云函数里调用，API Key 只能放在云端配置中，绝不能写在本文件里。
 *    网页会自己做检索、拼提示词和引用校验，云函数只负责转发。请限制每次文字长度（例如 20000 字）与调用频率。
 *    不实现这个函数时，问津页只列出相关卡片。
 *
 * 权限要求（必须在云数据库规则或云函数里落实，不能靠隐藏按钮）：
 *   - 访客只能新增反馈、读取公开字段；不能修改或删除任何反馈；
 *   - status（待处理 / 处理中 / 已处理）、reply、reply_at、version 只能由小组在云服务的数据库管理界面修改；
 *   - content 1–1000 字，nickname ≤ 20 字，link 只允许 http/https，并做基本的频率限制。
 */
window.LiveMapBackend = {
  // listFeedback: function () { ... },
  // submitFeedback: function (payload) { ... },
  // askModel: function (prompt) { ... }
};
