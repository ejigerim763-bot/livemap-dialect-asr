/*
 * 三张活地图 · 全部内容数据（唯一需要经常修改的文件）
 * ------------------------------------------------------------
 * 修改规则（请组员务必遵守）：
 * 1. 条目 id 一经发布不再修改（链接、反馈、更新记录都靠它）。改标题可以，改 id 不行。
 * 2. 新增条目：复制一个同地图的条目，换一个新 id，改内容。
 * 3. verify（核实状态）：'checked' 已查来源 / 'pending' 待核实 / 'inferred' 推断
 *    事实上的 check 字段记录第一轮核实（AI 协助核查，待组员复核）；组员复核后可改成“已复核：姓名 日期”。
 *    terms：本卡术语，写 glossary 里的术语 id。卡片按由浅到深排列，不标难度等级。
 *    level（理解程度，由组员自己标）：'unset' 待组员标注 / 'understood' 已初步理解 / 'tried' 已经尝试 / 'todo' 待深入学习
 * 4. 每次修改都在 updates 里新增一个版本，不要改写旧版本。
 * 5. 所有标“初稿”的内容由 AI 协助起草、依据列在 sources 里，组员复核后把 draft 改成 false。
 * 6. 不编造：没有发生的阅读、实验、反馈、认识变化，一律留空或写“待填写”。
 */
(function (root) {
  'use strict';

  var SOURCES = {
    wuPaper: { label: 'Wang et al. WenetSpeech-Wu: Datasets, Benchmarks, and Models for a Unified Chinese Wu Dialect Speech Processing Ecosystem. arXiv:2601.11027, 2026-01', url: 'https://arxiv.org/abs/2601.11027' },
    wuRepo: { label: 'ASLP-lab/WenetSpeech-Wu-Repo（GitHub，含 ASR 排行表）', url: 'https://github.com/ASLP-lab/WenetSpeech-Wu-Repo' },
    wuBench: { label: 'WenetSpeech-Wu-Bench（Hugging Face 数据集页）', url: 'https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Wu-Bench' },
    funAsr: { label: 'FunAudioLLM/Fun-ASR README（通义实验室）', url: 'https://github.com/FunAudioLLM/Fun-ASR' },
    funAsrKit: { label: 'modelscope/FunASR 工具包（GitHub）', url: 'https://github.com/modelscope/FunASR' },
    paraformer: { label: 'Gao et al. Paraformer: Fast and Accurate Parallel Transformer for Non-autoregressive End-to-End Speech Recognition. arXiv:2206.08317 (Interspeech 2022)', url: 'https://arxiv.org/abs/2206.08317' },
    kespeech: { label: 'Tang et al. KeSpeech: An Open Source Speech Dataset of Mandarin and Its Eight Subdialects. NeurIPS 2021 Datasets and Benchmarks', url: 'https://datasets-benchmarks-proceedings.neurips.cc/paper/2021/file/0336dcbab05b9d5ad24f4333c7658a0e-Paper-round2.pdf' },
    whisperPaper: { label: 'Radford et al. Robust Speech Recognition via Large-Scale Weak Supervision. arXiv:2212.04356', url: 'https://arxiv.org/abs/2212.04356' },
    whisperRepo: { label: 'openai/whisper（GitHub，语言列表见 whisper/tokenizer.py）', url: 'https://github.com/openai/whisper' },
    wenet: { label: 'Yao et al. WeNet: Production oriented Streaming and Non-streaming End-to-End Speech Recognition Toolkit. arXiv:2102.01547', url: 'https://arxiv.org/abs/2102.01547' },
    wenetRepo: { label: 'wenet-e2e/wenet（GitHub）', url: 'https://github.com/wenet-e2e/wenet' },
    kaldi: { label: 'Kaldi 官方网站', url: 'https://kaldi-asr.org/' },
    wav2vec2: { label: 'Baevski et al. wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations. arXiv:2006.11477 (NeurIPS 2020)', url: 'https://arxiv.org/abs/2006.11477' },
    ctc: { label: 'Graves et al. Connectionist Temporal Classification. ICML 2006', url: 'https://www.cs.toronto.edu/~graves/icml_2006.pdf' },
    las: { label: 'Chan et al. Listen, Attend and Spell. arXiv:1508.01211', url: 'https://arxiv.org/abs/1508.01211' },
    rnnt: { label: 'Graves. Sequence Transduction with Recurrent Neural Networks. arXiv:1211.3711', url: 'https://arxiv.org/abs/1211.3711' },
    hzNews: { label: '杭州网·文化杭州栏目对杭州话的介绍（地方媒体，非学术文献）', url: 'https://hznews.hangzhou.com.cn/wghz/content/2019-03/12/content_7160128.htm' },
    yubao: { label: '中国语言资源保护工程采录展示平台', url: 'https://zhongguoyuyan.cn/' },
    ccf: { label: '中国计算机学会推荐国际学术会议和期刊目录（CCF 官网）', url: 'https://www.ccf.org.cn/Academic_Evaluation/By_category/' },
    isca: { label: 'ISCA Archive（Interspeech 论文集）', url: 'https://www.isca-archive.org/' },
    arxivAS: { label: 'arXiv eess.AS（音频与语音处理）最新论文列表', url: 'https://arxiv.org/list/eess.AS/recent' },
    waytoagi: { label: 'WaytoAGI', url: 'https://www.waytoagi.com/' },
    modelscope: { label: '魔搭社区 ModelScope', url: 'https://www.modelscope.cn/' },
    hf: { label: 'Hugging Face', url: 'https://huggingface.co/' },
    assignment: { label: '课程大作业要求《三张活地图》PDF（第 3 讲）', url: '' },
    hzWiki: { label: '维基百科“杭州话”条目（分区、声调与两字组变调表；变调表引自鲍士杰、侯精一《现代汉语方言音库·杭州话音档》，上海教育出版社 1998）', url: 'https://zh.wikipedia.org/zh-hans/%E6%9D%AD%E5%B7%9E%E8%AF%9D' },
    xuYue: { label: '徐越《宋室南迁和杭州话的形成》，《江西社会科学》2005 年第 2 期（本组核对了题名与出处，未读全文）', url: '' },
    kaldiPaper: { label: 'Povey et al. The Kaldi Speech Recognition Toolkit. IEEE ASRU 2011（EPFL 机构库记录）', url: 'https://infoscience.epfl.ch/record/192584' },
    ccf2026: { label: '中国计算机学会推荐国际学术会议和期刊目录（2026 年）PDF（第三方转存；需再到 CCF 官网核对）', url: 'https://karimmd.github.io/assets/ccf-2026.pdf' },
    ccf2022: { label: 'CCF 推荐目录 2022 年版（第三方整理页）', url: 'https://blog.laais.cn/ccf/' },
    yubaoNews: { label: '中国新闻网 2021-11-08：中国语言资源保护工程相关报道（转载自光明日报）', url: 'https://www.chinanews.com.cn/gn/2021/11-08/9604806.shtml' },
    gbt35273: { label: 'GB/T 35273-2020《信息安全技术 个人信息安全规范》附录 B（可在国家标准全文公开系统检索）', url: '' },
    pipl: { label: '《中华人民共和国个人信息保护法》（2021 年）第二十八条', url: '' },
    seedAsr: { label: 'Seed Team (ByteDance). Seed-ASR: Understanding Diverse Speech and Contexts with LLM-based Speech Recognition. arXiv:2407.04675, 2024-07', url: 'https://arxiv.org/abs/2407.04675' },
    seedAsrDemo: { label: 'Seed-ASR 技术报告演示页（含多方言测试集样例）', url: 'https://bytedancespeech.github.io/seedasr_tech_report/' },
    tencentAsrLog: { label: '腾讯云语音识别“产品动态”页（官方文档）', url: 'https://cloud.tencent.com/document/product/1093/46797' },
    iflyHz: { label: '中华网 2022-06-29《讯飞输入法新增杭州话语音识别 启动方言传承计划》（转载财讯网，企业宣传稿性质）', url: 'https://tech.china.com/article/20220629/062022_1094856.html' },
    iflyDialect: { label: '讯飞开放平台“方言大模型”接口文档', url: 'https://www.xfyun.cn/doc/spark/spark_slm_iat.html' },
    datatangHz: { label: '数据堂产品页《248 小时中国杭州方言语音数据_朗读（手机）》', url: 'https://www.datatang.com/dataset/30' },
    omniBlog: { label: 'Meta AI 博客 2025-11-10：Omnilingual ASR: Advancing Automatic Speech Recognition for 1,600+ Languages', url: 'https://ai.meta.com/blog/omnilingual-asr-advancing-automatic-speech-recognition/' },
    omniRepo: { label: 'facebookresearch/omnilingual-asr（GitHub，语言列表见 src/omnilingual_asr/models/wav2vec2_llama/lang_ids.py）', url: 'https://github.com/facebookresearch/omnilingual-asr' }
  };

  var DATA = {
    meta: {
      siteName: '方言里的 AI 耳朵',
      topic: '方言语音识别：让机器听懂杭州话',
      version: 'v0.4',
      group: '待填写',
      members: '待填写',
      course: '人工智能前沿与创新 · 大作业“三张活地图”',
      statement: '本组研究面向汉语方言的语音识别，聚焦吴语中的杭州话。希望帮助同学理解：一段方言录音变成文字要经过哪些环节，为什么数据比模型结构更常成为瓶颈，以及“识别方言”这件事本身需要先定义清楚。以“把一段杭州话录音转成文字”为典型任务，串起领域地图中的特征、端到端模型、微调与字错误率，生态地图中开源数据集、研究团队与企业之间的依赖关系，以及认知地图中“加数据还是换模型”的比较分析。语音合成、方言学本身的音韵研究和硬件麦克风阵列暂不展开。',
      draftNotice: '卡片已改写为“通俗但不失准确”的说法，仍是 AI 协助起草的初稿：依据列在每张卡片的“来源”里，组员尚未逐条复核。'
    },

    maps: {
      domain: {
        name: '领域地图',
        short: '领域',
        question: '这个领域有什么知识、方法和工具？它们怎样关联？以后在哪里学？',
        help: '看懂一段录音变成文字的完整链路，以及每一步依赖哪些概念、模型和数据。',
        categories: [
          { id: 'task', name: '问题与典型任务', desc: '先弄清要解决的到底是什么问题' },
          { id: 'concept', name: '核心概念与原理', desc: '让机器听懂话，要用到哪些基本道理' },
          { id: 'method', name: '方法与技术路线', desc: '让模型变好的具体做法' },
          { id: 'tool', name: '软件与模型', desc: '可以下载来用的现成模型和工具' },
          { id: 'data', name: '数据与实践资源', desc: '给模型学习、给模型考试用的录音' },
          { id: 'course', name: '课程与学习路径', desc: '以后在哪些课里系统地学' }
        ]
      },
      eco: {
        name: '生态地图',
        short: '生态',
        question: '谁在推动这个领域？技术、资源、商业和规则关系如何运转？',
        help: '看清数据、模型和平台从谁那里来，又流向谁，哪些关系已经证实、哪些只是推断。',
        layout: 'byCategory', // 江流图上按势力分段排列（其他两张图按由浅到深）
        categories: [
          { id: 'team', name: '学术与开源社区', desc: '发布数据集、基准和开源工具的大学与社区' },
          { id: 'company', name: '国内大厂', desc: '把方言识别做成产品和云服务的公司' },
          { id: 'vendor', name: '数据商', desc: '采集、标注并出售方言语音数据的公司' },
          { id: 'intl', name: '国际基础模型', desc: '被国内团队拿来当起点的海外模型' },
          { id: 'platform', name: '开源平台与社区', desc: '存放、分享模型和数据的网站' },
          { id: 'public', name: '媒体与公共工程', desc: '动员发音人、保存方言档案的公共力量' },
          { id: 'rule', name: '说话人与规则', desc: '声音从谁那里来，又受什么规则保护' },
          { id: 'channel', name: '会议与信息渠道', desc: '新论文和新消息从哪里来' },
          { id: 'relation', name: '交汇 · 关系线', desc: '几股势力相遇的地方：画成江流，而不是地点' }
        ]
      },
      cog: {
        name: '认知地图',
        short: '认知',
        question: '面对这个领域的问题，我们怎样思考、分析、实践，并持续成长？',
        help: '看本组怎样定义问题、比较方案、检查边界，以及接下来准备怎样学习。',
        categories: [
          { id: 'lens', name: '认识方法', desc: '看问题的几个角度' },
          { id: 'case', name: '分析案例', desc: '用一种方法，分析一个具体问题' },
          { id: 'growth', name: '成长与规划', desc: '我们接下来怎样学、怎样做' },
          { id: 'revision', name: '认识修正', desc: '想法被证据改变的记录' }
        ]
      }
    },

    nodes: [
      /* ====================== 领域地图（山） · 由浅到深 ====================== */
      {
        id: 'd-task-hz',
        map: 'domain',
        cat: 'task',
        draft: true,
        title: '典型任务：把一段杭州话录音转写成文字',
        oneLine: '贯穿三张地图的例子：输入一段杭州话录音，输出可读的文字转写。',
        verify: 'checked',
        level: 'unset',
        what: '这是本组用来串联三张地图的具体任务：输入几秒到几十秒的杭州话录音，输出一行文字。它看上去只是普通的语音识别（ASR），真正动手会立刻遇到三个问题：转写写成方言字还是普通话（见“输出什么字”）；有没有足够的杭州话标注数据（见 WenetSpeech-Wu）；用什么指标判断识别得好不好（见字错误率）。',
        why: '任务足够小，一个小组可以真的录几句话来测；又足够完整，能牵出数据、模型、评测、研究团队、开源平台和数据规则。',
        facts: [
          { t: '杭州话一般归入吴语太湖片杭州小片；学界通常认为它的形成受南宋迁都杭州后北方移民的影响较大。', src: 'hzWiki', src2: 'xuYue', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' },
          { t: '2026 年 1 月公开的 WenetSpeech-Wu 论文把杭州话列为其数据覆盖的八种吴语次方言之一，同时指出早期吴语语音研究大多集中在上海话。', src: 'wuPaper', verify: 'checked' }
        ],
        unknowns: ['本组成员中有没有能说杭州话的人？没有的话，测试录音从哪里来、怎样取得同意？', '“杭州话”指老派杭州话，还是带杭州口音的普通话？二者是两个不同的任务。'],
        learn: ['先读“方言识别为什么难”，再读“输出什么字”。'],
        terms: ['g-asr', 'g-wu', 'g-subdialect', 'g-cer'],
        links: [
          { to: 'd-why-hard', rel: '拆解', why: '先弄清这个任务难在哪里' },
          { to: 'd-target', rel: '前提', why: '动手之前必须决定输出格式' },
          { to: 'd-cer', rel: '评测', why: '用字错误率衡量结果' },
          { to: 'c-case-define', rel: '分析', why: '本组对“方言还是口音”的问题定义分析' }
        ],
        sources: ['hzWiki', 'xuYue', 'hzNews', 'wuPaper'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-why-hard',
        map: 'domain',
        cat: 'task',
        draft: true,
        title: '方言识别为什么难',
        oneLine: '标注数据少、连读变调复杂、书写不统一，还常与普通话混说。',
        verify: 'checked',
        level: 'unset',
        what: '主流语音识别模型主要用普通话、英语等大语种数据训练。方言识别的困难可以分成四类：一是成对的“录音—文字”标注数据很少，属于低资源问题；二是声学层面不同，例如吴语保留全浊声母、连读变调系统复杂；三是很多方言词没有公认的汉字写法，连参考答案都难统一；四是日常说话常在方言和普通话之间切换（语码转换）。',
        why: '四类困难分别对应领域地图的四个入口：数据（WenetSpeech-Wu）、声学（声调与连读变调）、转写规范（输出什么字）、评测（字错误率）。',
        facts: [
          { t: 'WenetSpeech-Wu 论文指出，吴语保留了中古以来的全浊声母系统，连读变调复杂，次方言之间差异大，这些都给语音建模带来挑战。', src: 'wuPaper', verify: 'checked' },
          { t: '该论文称，此前公开可用的吴语 ASR 标注数据只有 MagicData-Shanghai，约 4.19 小时上海话。', src: 'wuPaper', verify: 'checked' },
          { t: 'Whisper 官方语言列表中有 zh（中文）和 yue（粤语），没有单列吴语。', src: 'whisperRepo', verify: 'checked' }
        ],
        views: ['论文作者把吴语称为“严重缺乏资源”（severely under-resourced），这是作者的判断，依据是公开数据的规模对比。'],
        unknowns: ['四类困难里，哪一类对杭州话影响最大？目前没有找到专门针对杭州话的测评。'],
        terms: ['g-low-resource', 'g-sandhi', 'g-label', 'g-code-switch'],
        links: [
          { to: 'd-tone', rel: '包含', why: '声学层面的困难' },
          { to: 'd-target', rel: '包含', why: '书写规范层面的困难' },
          { to: 'd-wenetspeech-wu', rel: '缓解', why: '针对数据稀缺而建' },
          { to: 'd-whisper', rel: '例证', why: '通用模型不列吴语，说明覆盖不足' }
        ],
        sources: ['wuPaper', 'whisperRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-target',
        map: 'domain',
        cat: 'task',
        draft: true,
        title: '输出什么字：方言转写还是普通话翻译',
        oneLine: '同一段录音可以按方言原话转写，也可以译成普通话，这是两个不同的任务。',
        verify: 'checked',
        level: 'unset',
        what: '语音识别（ASR）要求按说话人的原话逐字转写；语音翻译（AST）要求把意思译成另一种语言或方言。对方言来说两者差别很实际：写成方言字，外地读者未必看得懂；译成普通话，又丢掉了方言本身的信息。WenetSpeech-Wu 同时提供吴语转写和“吴语→普通话”翻译两种标注，并把它们作为两项独立的评测任务。',
        why: '输出格式要在比较模型之前确定。参考答案的写法不同，分数之间就没有可比性。',
        facts: [
          { t: 'WenetSpeech-Wu-Bench 把吴语 ASR（用字错误率评价）和吴语到普通话的语音翻译（用 BLEU 评价）列为两项独立任务。', src: 'wuRepo', verify: 'checked' },
          { t: 'WenetSpeech-Wu 的每条数据同时包含吴语转写、普通话翻译和置信度分数。', src: 'wuPaper', verify: 'checked' }
        ],
        unknowns: ['杭州话里有没有大量“有音无字”的词？需要查方言词典或请教会说的人。'],
        terms: ['g-asr', 'g-ast', 'g-bleu', 'g-reference'],
        links: [
          { to: 'd-cer', rel: '影响', why: '参考答案的写法直接决定 CER 高低' },
          { to: 'c-case-define', rel: '分析', why: '本组用“问题定义”方法分析这个选择' },
          { to: 'c-system', rel: '例证', why: '系统观：瓶颈可能不在模型' }
        ],
        sources: ['wuRepo', 'wuPaper'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-cer',
        map: 'domain',
        cat: 'concept',
        draft: true,
        widget: 'cer-lab',
        title: '字错误率 CER：用编辑距离给识别结果打分',
        oneLine: '把识别结果改成参考答案，最少需要替换、删除、插入几个字。',
        verify: 'checked',
        level: 'unset',
        what: '中文识别常用字错误率（CER）评价：CER =（替换 S + 删除 D + 插入 I）÷ 参考答案字数。它基于编辑距离计算，数值越低越好；因为插入也计入，CER 可以超过 100%。这张卡片的详情里有一个计算器，可以输入两句话，逐字标出每一处错误。',
        why: '没有统一的指标，“这个模型听得懂杭州话”就只是一句感受。CER 也提醒我们：参考答案怎么写，会直接改变分数。',
        facts: [
          { t: 'WenetSpeech-Wu-Bench 的 ASR 任务用 CER 评价。', src: 'wuRepo', verify: 'checked' }
        ],
        unknowns: ['比较前要不要统一标点、数字写法和繁简？本组还没有确定规则。'],
        terms: ['g-cer', 'g-edit-distance', 'g-reference'],
        links: [
          { to: 'd-target', rel: '依赖', why: '参考答案的写法决定分数' },
          { to: 'c-case-compare', rel: '依据', why: '比较分析里的数字都是 CER' }
        ],
        sources: ['wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-features',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '从声波到声学特征',
        oneLine: '把一维的声音波形切成短帧，转成机器更好处理的频谱特征。',
        verify: 'checked',
        level: 'unset',
        what: '麦克风记录的是随时间变化的气压，也就是一串数字；语音识别常用 16 kHz 采样率，即每秒 16000 个采样点。识别系统先把波形切成约 25 毫秒的帧，对每帧做频谱分析，得到“每个时刻各频率有多强”的二维图，再按人耳听感（梅尔刻度）压缩成几十维的滤波器组特征（Fbank）。也有自监督模型直接从原始波形学习特征。',
        why: '所有模型的输入都从这里开始。理解了“声音变成一张频谱图”，就能理解为什么背景噪声、采样率和录音设备都会影响识别。',
        facts: [
          { t: 'wav2vec 2.0 直接以原始波形为输入，用卷积网络学习特征，再在其上做自监督预训练。', src: 'wav2vec2', verify: 'checked' }
        ],
        unknowns: ['帧长、采样率这些具体数值为什么这样取？需要信号处理课程的知识。'],
        learn: ['对应课程：信号处理类课程（具体课名待核实）'],
        terms: ['g-sample-rate', 'g-features', 'g-fbank', 'g-ssl'],
        links: [
          { to: 'd-e2e', rel: '输入', why: '端到端模型的输入就是这些特征' },
          { to: 'd-ssl', rel: '替代', why: '自监督模型可以从波形直接学特征' },
          { to: 'd-path', rel: '学习入口', why: '对应的数学与信号处理基础' }
        ],
        sources: ['wav2vec2'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-tone',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '声调与连读变调',
        oneLine: '字单念和在词里连着念，声调可能不同；吴语的连读变调尤其复杂。',
        verify: 'checked',
        level: 'unset',
        what: '普通话“你好”里的“你”连读时读得接近阳平，这就是连读变调。吴语的变调规则比普通话复杂得多：一个两字词实际怎么念，往往主要由前字的声调决定。对识别模型而言，同一个字在不同词里的声学表现不同，需要覆盖更多搭配的真实语音数据才能学会。',
        why: '这是方言在声学层面与普通话不同的典型例子，解释了为什么只用普通话训练的模型直接迁移到方言效果差。',
        facts: [
          { t: 'WenetSpeech-Wu 论文引用 Rose (2015) 指出吴语在连续语流中有高度复杂的连读变调系统。', src: 'wuPaper', verify: 'checked' },
          { t: '杭州话有 7 个单字调。两个字连着念时，非动宾结构的词，后字实际读什么调主要由前字的声调决定（例如前字是阴平，后字读阴平或阴入）；动宾结构另有规律。', src: 'hzWiki', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        views: ['这和“第一个字决定整个词怎么念”的概括大体相符。不过依据是维基百科对《杭州话音档》的转述，原书本组还没读到。'],
        unknowns: ['原书里还有哪些例外？三个字以上的词怎样变调？'],
        terms: ['g-sandhi'],
        links: [
          { to: 'd-why-hard', rel: '属于', why: '方言识别困难的声学来源之一' },
          { to: 'd-finetune', rel: '需要', why: '要学会变调，需要用真实方言数据微调' }
        ],
        sources: ['wuPaper', 'hzWiki'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-whisper',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'Whisper：大规模弱监督训练的通用识别模型',
        oneLine: 'OpenAI 开源的多语种识别模型，用 68 万小时网络音频弱监督训练。',
        verify: 'checked',
        level: 'unset',
        what: 'Whisper 是一个注意力编码器—解码器模型，训练数据来自网络上大量“音频 + 字幕”对，覆盖近百种语言；这些字幕并不保证准确，所以叫弱监督。代码和权重以 MIT 许可证开源，提供从 tiny 到 large 多种参数规模：小模型在普通电脑上就能推理，大模型更准但需要显卡。它常被用作方言微调的起点。',
        why: '它是“大规模通用模型”的代表，在本组的比较中充当基线：未经吴语微调时效果很差，微调后大幅改善。',
        facts: [
          { t: 'Whisper 论文使用 68 万小时多语种、多任务的弱监督数据训练。', src: 'whisperPaper', verify: 'checked' },
          { t: 'Whisper 的代码和模型权重以 MIT 许可证发布。', src: 'whisperRepo', verify: 'checked' },
          { t: '官方语言列表含 zh 与 yue，不含吴语。', src: 'whisperRepo', verify: 'checked' }
        ],
        unknowns: ['适用条件：需要 GPU 才能较快运行大尺寸模型；本组电脑能跑哪个尺寸，尚未尝试。'],
        terms: ['g-weak', 'g-attention', 'g-license', 'g-params', 'g-inference', 'g-pretrained'],
        links: [
          { to: 'd-finetune', rel: '被微调', why: 'Whisper-medium-Wu 由它微调而来' },
          { to: 'd-e2e', rel: '属于', why: '注意力编码器-解码器路线' },
          { to: 'e-openai', rel: '发布者', why: '由 OpenAI 发布' }
        ],
        sources: ['whisperPaper', 'whisperRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-funasr',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'FunASR 与 Fun-ASR：通义实验室的开源识别工具与模型',
        oneLine: '通义实验室的开源工具包和模型家族，官方说明支持吴语等 7 种方言。',
        verify: 'checked',
        level: 'unset',
        what: 'FunASR 是一个开源语音识别工具包，提供 Paraformer 等预训练模型以及部署服务。Fun-ASR 是 2025 年 12 月发布的端到端识别模型家族，其中 Fun-ASR-Nano-2512 的说明写明支持 7 种中文方言（含吴语）和 26 种地域口音。',
        why: '它代表“国内企业开源、面向中文与方言”的路线。值得注意的是，它的口音列表里有“杭州”，这引出了“杭州话是方言还是口音”的问题。',
        facts: [
          { t: 'Fun-ASR-Nano-2512 支持中文、英文、日文；中文包含 7 种方言（吴语、粤语、闽语、客家话、赣语、湘语、晋语）及 26 种地域口音，口音列表中包括“杭州”。', src: 'funAsr', verify: 'checked' },
          { t: '在 WenetSpeech-Wu-Bench ASR 测试集上，Paraformer 的 CER 为 64.92%，SenseVoice-small 为 46.85%。', src: 'wuRepo', verify: 'checked' }
        ],
        views: ['Fun-ASR 官方称在中文方言测试集上效果有明显优势，这是开发方的说法，本组未独立验证。'],
        unknowns: ['Fun-ASR-Nano 未出现在 WenetSpeech-Wu 的排行表中，两者在同一测试集上的对比结果待查。'],
        terms: ['g-pretrained', 'g-e2e', 'g-nar'],
        links: [
          { to: 'e-tongyi', rel: '发布者', why: '由通义实验室开发' },
          { to: 'e-modelscope', rel: '分发', why: '模型通过魔搭社区分发' },
          { to: 'c-case-define', rel: '引出', why: '“杭州”被列为口音而不是方言' }
        ],
        sources: ['funAsr', 'funAsrKit', 'paraformer', 'wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-finetune',
        map: 'domain',
        cat: 'method',
        draft: true,
        widget: 'wu-chart',
        title: '微调：用方言数据改造通用模型',
        oneLine: '同一个 Whisper-medium，用吴语数据微调后，字错误率从约 78% 降到约 14%。',
        verify: 'checked',
        level: 'unset',
        what: '微调是在已经预训练好的模型上，用目标领域的标注数据继续训练，让模型参数适应新任务。WenetSpeech-Wu 团队公布的排行表给出了清楚的对照：在同一个吴语测试集上，原版 Whisper-medium 的 CER 为 78.24%，用吴语数据微调后的 Whisper-medium-Wu 为 14.33%。模型结构没有变，变的是训练数据。',
        why: '这是领域地图通向生态地图（数据由谁提供）和认知地图（加数据还是换模型）的关键节点。',
        facts: [
          { t: 'WenetSpeech-Wu-Bench ASR 测试集上的 CER：Whisper-medium 78.24%，Paraformer 64.92%，SenseVoice-small 46.85%，Qwen3-ASR 29.31%，腾讯云 ASR 29.48%，Gemini-2.5-pro 89.99%，Whisper-medium-Wu 14.33%，Step-Audio2-Wu-ASR 12.85%。', src: 'wuRepo', verify: 'checked' },
          { t: '该测试集包含上海话、苏州话以及与普通话混说的语音，共 9.75 小时。', src: 'wuRepo', verify: 'checked' }
        ],
        views: ['排行表由数据集作者发布，测试集与训练数据出自同一团队的采集流程，存在“同源”带来的偏差可能。这是本组的推断，未经验证。'],
        unknowns: ['测试集中没有单列杭州话，微调效果能否迁移到杭州话？', '微调需要多少显存和时间？本组尚未尝试。'],
        terms: ['g-finetune', 'g-pretrained', 'g-bench', 'g-same-source'],
        links: [
          { to: 'd-wenetspeech-wu', rel: '依赖', why: '微调所用的吴语数据' },
          { to: 'e-aslp', rel: '来源', why: '数据与排行表由该团队发布' },
          { to: 'c-case-compare', rel: '分析', why: '本组据此比较“加数据”与“换模型”' },
          { to: 'd-ssl', rel: '前提', why: '微调建立在预训练模型之上' }
        ],
        sources: ['wuRepo', 'wuPaper'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-wenetspeech-wu',
        map: 'domain',
        cat: 'data',
        draft: true,
        title: 'WenetSpeech-Wu：吴语语音数据集与评测基准',
        oneLine: '约 8000 小时、八种吴语次方言的开源语音数据，以及首个公开的吴语评测基准。',
        verify: 'checked',
        level: 'unset',
        what: '2026 年 1 月公开。音频来自新闻、文化、Vlog、娱乐、教育、播客、广播剧等领域，覆盖上海话、苏州话、绍兴话、宁波话、杭州话、嘉兴话、台州话、温州话。配套的基准 WenetSpeech-Wu-Bench 不只评测识别，还包括吴语→普通话翻译、说话人属性、情感识别和语音合成等任务。',
        why: '它让“微调一个能听懂吴语的模型”第一次有了公开的数据基础，也是本组典型任务最直接的资源。',
        facts: [
          { t: '约 8000 小时，八种吴语次方言；约 37% 录音的次方言标为 Unknown。', src: 'wuPaper', verify: 'checked' },
          { t: 'Bench 的 ASR 部分共 9.75 小时，包括上海话、苏州话和与普通话混说的语音。', src: 'wuRepo', verify: 'checked' },
          { t: '论文图 3(d) 给出能确定次方言的录音里各次方言的占比：上海话 62.9%，苏州话 23.1%，杭州话 7.4%，嘉兴话 4.0%，宁波话 1.2%，绍兴话 1.0%，温州话 0.3%，台州话 0.1%。', src: 'wuPaper', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        views: ['按上面的比例粗算：8000 小时 ×（1 − 37%）× 7.4% ≈ 370 小时杭州话。这是本组估算：论文没有直接给出这个数字，也没确认图中比例是按时长还是按条数算的。'],
        unknowns: ['图 3(d) 的比例是按录音时长还是按条数统计的？', '这些数据允许怎样使用？能不能用于课程实验？还没读许可条款。'],
        terms: ['g-bench', 'g-subdialect', 'g-ast', 'g-license'],
        links: [
          { to: 'e-aslp', rel: '发布者', why: '由西工大 ASLP 团队等发布' },
          { to: 'e-hf', rel: '托管', why: '基准与模型托管在 Hugging Face' },
          { to: 'e-rel-coverage', rel: '分析', why: '谁的方言在数据里占多数' },
          { to: 'd-pseudo', rel: '构建方法', why: '大部分标签由自动流水线生成' }
        ],
        sources: ['wuPaper', 'wuRepo', 'wuBench'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-kespeech',
        map: 'domain',
        cat: 'data',
        draft: true,
        title: 'KeSpeech：官话次方言数据集（不含吴语）',
        oneLine: '约 1542 小时、八种官话次方言的数据集，不包含吴语。',
        verify: 'checked',
        level: 'unset',
        what: 'KeSpeech 发表于 NeurIPS 2021 数据集与基准赛道，包含 27237 位说话人、34 个城市的普通话及八种次方言录音，带有转写、说话人和次方言标签，可免费用于学术研究。需要注意：它的“方言”都属于官话，例如西南官话、东北官话，与吴语不属于同一大类。',
        why: '名字里有“方言”，容易让人误以为数据已经有了。它提醒我们：先看清数据覆盖什么，再判断能否用于自己的任务。',
        facts: [
          { t: 'KeSpeech：约 1542 小时，27237 位说话人，34 个城市，普通话加八种官话次方言。', src: 'kespeech', verify: 'checked' }
        ],
        unknowns: ['KeSpeech 中带杭州口音的普通话录音是否存在？'],
        terms: ['g-subdialect', 'g-label'],
        links: [
          { to: 'c-case-boundary', rel: '例证', why: '“有方言数据”不等于“有我要的方言数据”' },
          { to: 'd-wenetspeech-wu', rel: '对照', why: '一个覆盖官话次方言，一个覆盖吴语' }
        ],
        sources: ['kespeech'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-path',
        map: 'domain',
        cat: 'course',
        draft: true,
        widget: 'course-table',
        title: '学习路径：从培养要求到动手实践',
        oneLine: '按“培养要求 → 能力 → 课程 → 对应卡片 → 后续实践”排出学习顺序。',
        verify: 'pending',
        level: 'unset',
        what: '下表按作业要求的顺序组织。课程名称一栏全部标为待核实：本组尚未拿到浙江大学人工智能专业现行培养方案原文，只能先写课程内容方向。这些专业课是以后的学习入口，不是本课程的先修要求。',
        why: '回答“沿这个方向成长，需要什么能力、哪门课帮我、学完能做什么”。',
        courseRows: [
          { req: '数理基础', ability: '理解概率、向量与优化', course: '概率论与数理统计、线性代数（课名待核实）', kind: '前置基础', concept: 'd-ssl', practice: '读懂损失函数和训练曲线' },
          { req: '计算系统', ability: '用 Python 处理音频文件', course: '程序设计类课程（课名待核实）', kind: '前置基础', concept: 'd-features', practice: '读取一段 wav，画出波形与频谱' },
          { req: '人工智能核心理论', ability: '理解序列模型与端到端训练', course: '机器学习、深度学习类课程（课名待核实）', kind: '核心覆盖', concept: 'd-e2e', practice: '跑通一个预训练模型的推理' },
          { req: '智能系统实现', ability: '在新数据上微调并评测', course: '人工智能项目实践类课程（待核实）', kind: '实践应用', concept: 'd-finetune', practice: '在小数据上微调并计算 CER' },
          { req: '人本问题发现', ability: '定义谁需要方言识别、需要什么输出', course: '人机交互或设计类课程（待核实）', kind: '部分涉及', concept: 'd-target', practice: '访谈 3 位说杭州话的长辈' },
          { req: '自主拓展', ability: '跟踪语音领域前沿', course: '无对应课程，自学', kind: '自主拓展', concept: 'e-arxiv', practice: '每周浏览一次 eess.AS 新论文' }
        ],
        facts: [],
        unknowns: ['现行培养方案中，哪门课覆盖信号处理？哪门课覆盖语音或序列建模？需要查本科生院公布的培养方案或问任课老师。'],
        terms: ['g-nn', 'g-finetune', 'g-fbank'],
        links: [
          { to: 'c-iao', rel: '规划', why: '把路径落实到个人计划' },
          { to: 'c-routes', rel: '对照', why: '三条成长路线各自侧重哪几行' }
        ],
        sources: ['assignment'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-ssl',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '自监督预训练：先从无标注语音中学表示',
        oneLine: '先用大量无标注语音学“听”，再用少量标注数据学“写”。',
        verify: 'checked',
        level: 'unset',
        what: '有文字标注的语音成本高，没有标注的录音却大量存在。自监督预训练让模型在海量无标注语音上做类似“完形填空”的任务（遮住一段语音特征，让模型预测），学到通用的语音表示，再用少量标注数据微调。wav2vec 2.0 论文报告，只用很少的标注数据也能得到可用的识别效果。',
        why: '方言恰好是“录音不少、标注很少”的典型，这条路线是低资源方言识别的主要希望之一。',
        facts: [
          { t: 'wav2vec 2.0 论文报告：在 LibriSpeech 上只用 10 分钟标注数据配合大规模无标注预训练，也能得到可用的识别结果。', src: 'wav2vec2', verify: 'checked' }
        ],
        unknowns: ['在普通话上预训练的表示，迁移到杭州话时还剩多少用处？'],
        terms: ['g-ssl', 'g-pretrained', 'g-transfer', 'g-low-resource'],
        links: [
          { to: 'd-finetune', rel: '前提', why: '预训练之后才谈得上微调' },
          { to: 'd-features', rel: '替代', why: '可以绕过手工特征' }
        ],
        sources: ['wav2vec2'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-e2e',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '端到端识别：CTC、注意力与 Transducer',
        oneLine: '用一个神经网络直接把声学特征序列映射为文字，不再拆成多个手工模块。',
        verify: 'checked',
        level: 'unset',
        what: '传统混合系统把识别拆成声学模型、发音词典和语言模型，分别训练再组合。端到端系统用一个网络直接输出文字，主要有三种训练方式：CTC 引入“空白”符号，自动学习语音帧与文字的对齐；注意力编码器—解码器（如 LAS）像机器翻译一样逐字生成；Transducer（RNN-T）结合两者，适合边说边出字的流式识别。',
        why: '端到端最重要的变化之一是不再需要人工编写发音词典。对没有标准拼音方案的方言，这降低了门槛，代价是更依赖成对的“录音—文字”数据。',
        facts: [
          { t: 'CTC 由 Graves 等人于 2006 年提出，用于在不知道逐帧对齐的情况下训练序列标注模型。', src: 'ctc', verify: 'checked' },
          { t: 'Paraformer 是非自回归的端到端模型，一次并行输出整句，论文报告其在保持精度的同时显著加快推理。', src: 'paraformer', verify: 'checked' }
        ],
        views: ['“不需要发音词典对方言更友好”是本组根据端到端原理作出的推断，尚未找到专门论证该点的文献。'],
        unknowns: ['三种方式在低资源方言上谁更合适？本组目前说不清。'],
        terms: ['g-e2e', 'g-hybrid-parts', 'g-ctc', 'g-attention', 'g-streaming', 'g-nar'],
        links: [
          { to: 'd-kaldi', rel: '取代', why: '端到端路线是对传统混合系统的改进' },
          { to: 'd-wenet', rel: '实现', why: 'WeNet 同时支持 CTC 与注意力解码' },
          { to: 'd-funasr', rel: '实现', why: 'Paraformer 是一种非自回归端到端模型' },
          { to: 'c-develop', rel: '分析', why: '发展观：端到端为什么出现' }
        ],
        sources: ['ctc', 'las', 'rnnt', 'paraformer'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-pseudo',
        map: 'domain',
        cat: 'method',
        draft: true,
        title: '自动标注流水线与伪标签',
        oneLine: '先用已有模型给海量录音自动转写，再按置信度筛选，作为训练数据。',
        verify: 'checked',
        level: 'unset',
        what: '人工逐句转写 8000 小时方言几乎不可能。WenetSpeech-Wu 的做法是：从多个领域收集公开的吴语音频，用语音活动检测（VAD）切分出有人声的片段，用音质指标过滤，再用多个识别系统自动转写并给出置信度。这类由模型生成、未经逐条人工校对的标签称为伪标签。',
        why: '它揭示了一个容易忽略的循环：训练数据里的“答案”本身是模型写的。这会影响我们怎样理解排行表上的数字。',
        facts: [
          { t: 'WenetSpeech-Wu 的构建流程包括元数据过滤、基于 WebRTC VAD 的切分、基于 DNSMOS 与信噪比的质量过滤以及自动转写。', src: 'wuPaper', verify: 'checked' },
          { t: '论文在局限部分自述：许多标注由自动或半自动流水线生成；约 37% 的录音无法可靠归属到具体次方言，被标为 Unknown。', src: 'wuPaper', verify: 'checked' }
        ],
        unknowns: ['伪标签里的系统性错误会不会被训练出的模型“继承”？'],
        terms: ['g-pseudo', 'g-vad', 'g-confidence', 'g-label'],
        links: [
          { to: 'd-wenetspeech-wu', rel: '构建', why: '数据集就是这样做出来的' },
          { to: 'e-rel-data-loop', rel: '分析', why: '生态层面的数据循环' },
          { to: 'c-case-boundary', rel: '依据', why: '边界检查时要考虑标签质量' }
        ],
        sources: ['wuPaper'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-kaldi',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'Kaldi 与传统混合系统',
        oneLine: '2011 年起广泛使用的开源识别工具包，代表“声学模型 + 词典 + 语言模型”的路线。',
        verify: 'checked',
        level: 'unset',
        what: 'Kaldi 把识别拆成声学模型、发音词典、语言模型和解码图，各部分可以单独改进。在端到端模型普及之前，它是学术界和工业界最常用的开源识别工具之一。今天学习它的主要意义，在于理解语音识别问题是怎样被拆解的。',
        why: '发展观的起点：后来的端到端路线，解决的正是混合系统“模块多、依赖词典、需要逐帧对齐”的麻烦。',
        facts: [
          { t: 'Kaldi 论文《The Kaldi Speech Recognition Toolkit》发表于 IEEE ASRU 2011 研讨会（2011 年 12 月，美国夏威夷），第一作者是 Daniel Povey，共 13 位作者。', src: 'kaldiPaper', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        unknowns: ['如果为杭州话从头搭混合系统，最难的是不是编写发音词典？'],
        terms: ['g-hybrid', 'g-hybrid-parts'],
        links: [
          { to: 'd-e2e', rel: '被取代', why: '端到端路线解决了它的部分问题' },
          { to: 'c-develop', rel: '分析', why: '发展观案例' }
        ],
        sources: ['kaldiPaper', 'kaldi'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'd-wenet',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'WeNet：面向生产部署的端到端工具包',
        oneLine: '强调“落地”的端到端识别工具包，同一个模型支持流式与非流式识别。',
        verify: 'checked',
        level: 'unset',
        what: 'WeNet 的设计原则是“生产优先”：从训练到在手机、服务器上部署提供完整方案。它采用 CTC 与注意力解码相结合的统一模型，同一个模型既能边说边出字（流式），也能整句识别（非流式）。WenetSpeech-Wu 发布的 Conformer-U2pp-Wu 模型就属于这一体系。',
        why: '它代表工程路线关心的问题：不只是准确率，还有延迟、模型体积和部署成本。',
        facts: [
          { t: 'WeNet 论文题为“面向生产的流式与非流式端到端语音识别工具包”。', src: 'wenet', verify: 'checked' },
          { t: 'WenetSpeech-Wu 发布的 Conformer-U2pp-Wu 从零开始用吴语数据训练，在其基准 ASR 测试集上 CER 为 15.14%。', src: 'wuRepo', verify: 'checked' }
        ],
        unknowns: ['WeNet 与 FunASR 在部署上的取舍有何不同？待深入学习。'],
        terms: ['g-streaming', 'g-ctc', 'g-attention', 'g-e2e'],
        links: [
          { to: 'd-e2e', rel: '实现', why: '实现了 CTC/注意力统一模型' },
          { to: 'e-aslp', rel: '合作开发', why: '与该团队关系密切（具体分工待核实）' }
        ],
        sources: ['wenet', 'wenetRepo', 'wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      /* ====================== 生态地图（水） · 由浅到深 ====================== */
      {
        id: 'e-cloud-asr',
        map: 'eco',
        cat: 'company',
        draft: true,
        title: '腾讯云语音识别',
        oneLine: '闭源云接口，2021 年起列出杭州话；在公开的吴语基准上测得 CER 约 29%。',
        verify: 'checked',
        level: 'unset',
        what: '许多企业把语音识别做成云端接口：上传音频，返回文字，按调用量计费，模型本身看不到。腾讯云的产品动态显示，2021 年 12 月它的识别接口新增 23 种方言，其中就有杭州话；2026 年 6 月又新增“吴语”等选项。另一边，WenetSpeech-Wu 的排行表收录了腾讯云 ASR：在吴语识别测试集上 CER 为 29.48%，优于多数未经吴语微调的开源模型，但明显不如用吴语数据训练的开源模型。',
        why: '它同时出现在“闭源一侧”和“开源一侧”：产品说明里列着杭州话，学术基准又给它打了分。这是本图唯一一处两边相遇、能直接比较的地方。',
        facts: [
          { t: '腾讯云 ASR 在 WenetSpeech-Wu-Bench ASR 测试集上 CER 为 29.48%。', src: 'wuRepo', verify: 'checked' },
          { t: '腾讯云产品动态：2021 年 12 月，语音识别产品新增四川话、武汉话、苏州话、杭州话等方言，合计支持 23 种方言。', src: 'tencentAsrLog', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '腾讯云产品动态：2026 年 6 月，16k_zh_en 引擎新增支持潮汕话、宁波话、无锡话、吴语。', src: 'tencentAsrLog', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['商用服务版本会更新，排行表只代表测试当时的结果。', '基准上的 29.48% 是吴语测试集（上海话、苏州话等）的整体成绩，不能说明它对杭州话识别得多好。'],
        unknowns: ['它的杭州话识别准确率是多少？训练数据从哪里来（自采还是向数据商购买）？均未公开。'],
        terms: ['g-cer', 'g-bench', 'g-open-weights', 'g-verifiable'],
        links: [
          { to: 'c-case-compare', rel: '依据', why: '作为比较中的一个参照点' },
          { to: 'e-aslp', rel: '被评测', why: '吴语基准给它打了分：开源一方评测闭源一方' },
          { to: 'e-tongyi', rel: '竞争', why: '同一市场的竞争者（推断）', inferred: true },
          { to: 'e-iflytek', rel: '竞争', why: '都在产品说明里列出了杭州话（竞争关系是推断）', inferred: true },
          { to: 'e-rel-coverage', rel: '交汇', why: '杭州话“被听见”的闭源一侧' }
        ],
        sources: ['wuRepo', 'tencentAsrLog'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.4', note: '从“商用云服务”泛称改为具体的腾讯云；补充其杭州话支持' }
        ]
      },
      {
        id: 'e-tongyi',
        map: 'eco',
        cat: 'company',
        draft: true,
        title: '阿里巴巴通义实验室（语音）',
        oneLine: '开发 FunASR、Paraformer、SenseVoice、Fun-ASR 的企业研究团队；阿里巴巴总部就在杭州。',
        verify: 'checked',
        level: 'unset',
        what: '与本题相关的主要贡献：开源 FunASR 工具包和 Paraformer 等模型；2025 年 12 月发布 Fun-ASR 模型家族，官方说明支持吴语等方言。入选理由：它是国内开源中文语音识别的主要力量之一，并把方言写进了产品能力说明。',
        why: '体现“企业开源模型 → 开发者社区使用 → 反哺企业生态”的商业逻辑。',
        facts: [
          { t: 'Fun-ASR README 称其为“通义实验室推出的端到端语音识别模型家族”。', src: 'funAsr', verify: 'checked' },
          { t: 'Fun-ASR 论文作者列表含 Jieping Ye、Jingren Zhou 等。', src: 'funAsr', verify: 'checked' }
        ],
        views: ['企业开源的动机常被解释为扩大生态、吸引开发者使用其云服务。这是常见观点，对通义是否成立，本组没有直接证据。'],
        unknowns: ['开源模型与其商用云服务在方言能力上是否一致？'],
        terms: ['g-e2e', 'g-pretrained'],
        links: [
          { to: 'd-funasr', rel: '开发', why: '开发并开源 FunASR / Fun-ASR' },
          { to: 'e-modelscope', rel: '依赖', why: '通过魔搭社区分发模型' },
          { to: 'e-cloud-asr', rel: '竞争', why: '与其他商用语音服务竞争（推断）', inferred: true }
        ],
        sources: ['funAsr', 'funAsrKit'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-openai',
        map: 'eco',
        cat: 'intl',
        draft: true,
        title: 'OpenAI（Whisper）',
        oneLine: '发布 Whisper 并以 MIT 许可证开源权重，使它成为许多方言微调工作的起点。',
        verify: 'checked',
        level: 'unset',
        what: '2022 年，OpenAI 公开了 Whisper 的论文、代码和模型权重。开放权重意味着学术团队可以在其上继续微调，WenetSpeech-Wu 发布的 Whisper-medium-Wu 就是一例。',
        why: '展示“一项开放成果被另一项成果采用和改进”的生态关系。',
        facts: [
          { t: 'Whisper 代码与权重以 MIT 许可证发布。', src: 'whisperRepo', verify: 'checked' }
        ],
        unknowns: ['OpenAI 后续的商用语音接口是否支持吴语？未查。'],
        terms: ['g-license', 'g-finetune', 'g-pretrained'],
        links: [
          { to: 'd-whisper', rel: '发布', why: '发布 Whisper' },
          { to: 'e-aslp', rel: '被采用', why: 'Whisper-medium 被微调为 Whisper-medium-Wu' },
          { to: 'e-meta', rel: '同类', why: '另一家开放权重的国际多语种模型' }
        ],
        sources: ['whisperPaper', 'whisperRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.4', note: '归入“国际基础模型”' }
        ]
      },
      {
        id: 'e-rule-consent',
        map: 'eco',
        cat: 'rule',
        draft: true,
        title: '个人信息保护规则：声纹与单独同意',
        oneLine: '规则不是一股势力，而是每一条采集录音的线上都要过的“关”：声纹属于敏感个人信息。',
        verify: 'checked',
        level: 'unset',
        what: '在生态地图上，这张卡画成每一条“采集录音”关系线上的朱色“关”字印：研究团队收集网上视频、平台众包录音、媒体公益招募、数据商付费采集，都要经过它。点任意一个“关”字印都会回到这里。下面两条规定说明，声纹在国内属于需要特别保护的个人生物识别信息。如果以后本组要录他人说杭州话，即使只是课程作业，也应做到：说明用途、只采集必要内容、不公开原始录音、允许对方随时撤回同意。',
        why: '规则本身不采集、不训练，却决定了其他每一股势力能怎样拿到声音；把它画成“关”，比画成一个地点更接近它在生态里的位置。',
        facts: [
          { t: '《个人信息保护法》第二十八条把“生物识别”信息列为敏感个人信息，处理这类信息要有特定目的和充分必要性，并取得单独同意。', src: 'pipl', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' },
          { t: '国家标准 GB/T 35273-2020 附录 B 在“个人生物识别信息”里明确列出了声纹。', src: 'gbt35273', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        views: ['课程作业录几句话要不要签书面同意书，上面两条没有直接回答。本组打算按最稳妥的方式做：书面说明用途、取得同意、不公开原始录音（这是本组的做法，不是法律结论）。'],
        unknowns: ['需要书面同意书吗？学校对课程中的人类被试有无规定？'],
        terms: ['g-sensitive-pi', 'g-consent'],
        links: [
          { to: 'd-task-hz', rel: '约束', why: '典型任务的测试录音要先取得说话人同意' },
          { to: 'e-speakers', rel: '保护', why: '规则保护的是说话人本人' },
          { to: 'e-yubao', rel: '相关', why: '同属数据使用规则' }
        ],
        sources: ['pipl', 'gbt35273'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.4', note: '从单独的命题改为采集关系线上的“关卡”' }
        ]
      },
      {
        id: 'e-hf',
        map: 'eco',
        cat: 'platform',
        draft: true,
        title: 'Hugging Face：国际模型与数据集托管平台',
        oneLine: '托管模型与数据集的国际开源平台，WenetSpeech-Wu 的基准和模型都放在这里。',
        verify: 'checked',
        level: 'unset',
        what: '研究团队把数据集、模型权重和说明文档（模型卡）上传到平台，其他人可以直接下载、推理或微调。它是开源生态的基础设施之一。',
        why: '许多下游使用者依赖同一个平台：一旦访问受限，整条链条都会受影响。',
        facts: [
          { t: 'WenetSpeech-Wu-Bench 与 WSWu 系列模型托管于 Hugging Face。', src: 'wuRepo', verify: 'checked' }
        ],
        unknowns: ['国内普通网络访问 Hugging Face 是否稳定？是否有镜像？待测试。'],
        terms: ['g-bench', 'g-finetune', 'g-inference'],
        links: [
          { to: 'd-wenetspeech-wu', rel: '托管', why: '托管基准与模型' },
          { to: 'e-modelscope', rel: '对照', why: '国内的同类平台' }
        ],
        sources: ['hf', 'wuBench'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-modelscope',
        map: 'eco',
        cat: 'platform',
        draft: true,
        title: '魔搭社区 ModelScope',
        oneLine: '国内的模型开源社区，Fun-ASR 等模型在这里发布。',
        verify: 'checked',
        level: 'unset',
        what: '与 Hugging Face 类似的模型托管与分享平台。Fun-ASR-Nano-2512 的官方下载入口之一就在魔搭。',
        why: '对国内同学来说，它可能是更容易访问的入口；它也体现了企业通过平台建设开发者生态的思路。',
        facts: [
          { t: 'Fun-ASR README 中的模型下载链接指向 modelscope.cn 与 huggingface.co。', src: 'funAsr', verify: 'checked' }
        ],
        unknowns: ['魔搭上有没有其他吴语或杭州话模型？未系统检索。'],
        terms: ['g-pretrained'],
        links: [
          { to: 'd-funasr', rel: '分发', why: '分发 Fun-ASR 模型' },
          { to: 'e-tongyi', rel: '被依赖', why: '通义的模型通过它分发' }
        ],
        sources: ['modelscope', 'funAsr'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-aslp',
        map: 'eco',
        cat: 'team',
        draft: true,
        title: '西北工业大学 ASLP 实验室',
        oneLine: '音频、语音与语言处理研究组，发布了 WenetSpeech 系列方言数据集。',
        verify: 'checked',
        level: 'unset',
        what: '与本选题相关的主要贡献：与合作单位联合发布 WenetSpeech-Wu（吴语）数据集、评测基准与模型；仓库首页还列出了 WenetSpeech-Yue（粤语，约 21800 小时）和 WenetSpeech-Chuan（川渝方言，约 10000 小时）。入选理由：它是目前公开吴语语音资源的主要提供者。',
        why: '本组典型任务需要的数据、基准和可微调模型，都可以追溯到这个团队。',
        facts: [
          { t: 'WenetSpeech-Wu 论文末位作者为谢磊（Lei Xie），作者包括张彬彬（Binbin Zhang）等，单位含西北工业大学 ASLP 实验室。', src: 'wuPaper', verify: 'checked' },
          { t: 'WenetSpeech-Wu 仓库首页列出 WenetSpeech-Yue（21800 小时）与 WenetSpeech-Chuan（10000 小时）。', src: 'wuRepo', verify: 'checked' }
        ],
        views: ['论文中合作单位不止一家，具体分工本组尚未核实。'],
        unknowns: ['该团队与 WeNet 社区的具体关系？'],
        terms: ['g-bench', 'g-finetune', 'g-subdialect'],
        links: [
          { to: 'd-wenetspeech-wu', rel: '发布', why: '发布吴语数据集与基准' },
          { to: 'd-finetune', rel: '提供', why: '发布了 Whisper-medium-Wu 等微调模型' },
          { to: 'e-hf', rel: '依赖', why: '通过 Hugging Face 分发数据与模型' },
          { to: 'e-interspeech', rel: '发表于', why: '语音领域研究的主要发表渠道之一（推断）', inferred: true },
          { to: 'e-wenet-community', rel: '合作', why: '共同开发 WeNet，并以 WenetSpeech 之名发布方言数据集' },
          { to: 'e-speakers', rel: '收集', why: '从网上公开视频、节目中收集吴语语音', gate: true }
        ],
        sources: ['wuPaper', 'wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-yubao',
        map: 'eco',
        cat: 'public',
        draft: true,
        title: '中国语言资源保护工程',
        oneLine: '国家组织的方言调查与音像采录工程；它是文化档案，不等于可用的训练数据。',
        verify: 'checked',
        level: 'unset',
        what: '由教育部、国家语委组织，对全国方言进行调查和音像采录，部分成果通过采录展示平台公开。这些录音的目的是保存和研究，能否用于训练商业模型，需要看具体的授权条款。',
        why: '体现“规则与责任”这条生态维度：数据存在，不代表可以拿来训练。',
        facts: [
          { t: '中国语言资源保护工程由教育部、国家语委于 2015 年 5 月启动；一期在 2019 年完成，二期于 2021 年 4 月启动。', src: 'yubaoNews', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        unknowns: ['平台录音的使用许可是什么？', '有没有杭州话的采录点？'],
        terms: ['g-license'],
        links: [
          { to: 'e-rule-consent', rel: '相关', why: '同属数据权利与使用规则问题' },
          { to: 'e-rel-data-loop', rel: '对照', why: '与“从公开视频收集数据”的做法对照' }
        ],
        sources: ['yubao', 'yubaoNews'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-waytoagi',
        map: 'eco',
        cat: 'channel',
        draft: true,
        title: 'WaytoAGI：综合性 AI 学习资源入口',
        oneLine: '课程推荐的 AI 学习信息源之一，不是语音或方言领域的专业机构。',
        verify: 'pending',
        level: 'unset',
        what: '本组尚未阅读其中的具体材料，状态为“待阅读”。阅读后补充：材料标题、直接链接、阅读日期、本组理解和原始出处。',
        why: '作为了解 AI 工具和大模型整体动态的入口，帮助理解语音模型所处的更大背景。',
        facts: [],
        unknowns: ['其中有没有语音识别或方言相关的材料？待阅读。'],
        terms: [],
        links: [
          { to: 'e-arxiv', rel: '对照', why: '一个是综合入口，一个是一手论文来源' }
        ],
        sources: ['waytoagi'],
        history: [
          { v: 'v0.1', note: '创建（待阅读）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-arxiv',
        map: 'eco',
        cat: 'channel',
        draft: true,
        title: 'arXiv 预印本（eess.AS / cs.SD）',
        oneLine: '新论文最早公开的地方，WenetSpeech-Wu 就是先在这里发布的。',
        verify: 'checked',
        level: 'unset',
        what: 'arXiv 是公开的预印本平台，eess.AS（音频与语音处理）和 cs.SD（声音）两个分类收录语音方向的论文。预印本未经同行评审，可信度需要读者自己判断。',
        why: '本组每周检查地图时的主要信息来源。新论文先作为“待核实线索”，经组员阅读后再进入正式地图。',
        facts: [
          { t: 'WenetSpeech-Wu 于 2026 年 1 月 16 日以 arXiv:2601.11027 公开，分类为 cs.SD。', src: 'wuPaper', verify: 'checked' }
        ],
        unknowns: ['怎样从每周几十篇语音论文中快速筛出和方言相关的？'],
        terms: ['g-preprint', 'g-peer-review'],
        links: [
          { to: 'c-habits', rel: '支撑习惯', why: '每周检查一次新论文' },
          { to: 'd-path', rel: '学习入口', why: '自主拓展的入口' }
        ],
        sources: ['arxivAS', 'wuPaper'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-interspeech',
        map: 'eco',
        cat: 'channel',
        draft: true,
        title: '会议：Interspeech 与 ICASSP',
        oneLine: '语音领域两个重要的国际学术会议，是追踪新方法的主要入口。',
        verify: 'checked',
        level: 'unset',
        what: 'Interspeech 由国际语音通信协会（ISCA）主办，论文集在 ISCA Archive 免费公开；ICASSP 由 IEEE 信号处理学会主办，覆盖更广的信号处理领域。例如 Paraformer 的论文发表于 Interspeech 2022。',
        why: '作业要求标注会议类别并注明目录版本。会议级别只是线索，不能用来判断单篇论文的质量。',
        facts: [
          { t: 'Paraformer 发表于 Interspeech 2022。', src: 'paraformer', verify: 'checked' },
          { t: 'CCF 推荐目录 2026 年版：ICASSP 和 INTERSPEECH 都是 B 类会议，归在“计算机图形学与多媒体”领域。2022 年版里 INTERSPEECH 是 C 类。', src: 'ccf2026', src2: 'ccf2022', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        unknowns: ['本组看到的 2026 年版 PDF 是第三方转存的，还需要组员到 CCF 官网再对一次。'],
        terms: ['g-peer-review', 'g-ccf'],
        links: [
          { to: 'e-arxiv', rel: '互补', why: '会议论文通常先以预印本出现' },
          { to: 'd-funasr', rel: '发表', why: 'Paraformer 发表于 Interspeech' }
        ],
        sources: ['isca', 'ccf', 'ccf2026', 'ccf2022', 'paraformer'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'e-rel-coverage',
        map: 'eco',
        cat: 'relation',
        draft: true,
        title: '关系线：杭州话被谁“听见”了',
        oneLine: '闭源产品宣称能听懂杭州话，公开基准里却没有杭州话：听见了，但外人无法核验。',
        verify: 'checked',
        level: 'unset',
        what: '原来的观察只看了开源一侧：WenetSpeech-Wu 覆盖八种吴语次方言，但基准的识别测试集只有上海话、苏州话和与普通话混说的语音；“覆盖语言最多”的 Meta Omnilingual ASR 也没有吴语。把闭源一侧也画进来，结论就变了：腾讯云 2021 年、讯飞输入法 2022 年都已列出杭州话，数据堂还在出售 248 小时杭州方言数据。杭州话并没有被完全忽略，它被商业产品“听见”了；只是这些产品的成绩没有公开基准可以检验。这条线把两岸画成一条江：左岸是宣称支持杭州话的闭源产品，右岸是能被核验、但没有杭州话的公开基准。',
        why: '这是整张生态地图的结论，也改写了本站主线里“测试集里没有杭州话”这句话的含义：问题不只是数据少，而是数据在谁手里、成绩能不能被别人检验。',
        flow: [
          { name: '闭源一岸：宣称支持杭州话', steps: [
            { n: 'e-datatang', note: '出售 248 小时杭州方言数据' },
            { n: 'e-iflytek', note: '2022 年输入法加入杭州话' },
            { n: 'e-cloud-asr', note: '2021 年接口列出杭州话' },
            { n: 'e-seed', note: '内部方言测试集含吴语' }
          ] },
          { name: '开源一岸：可核验，但没有杭州话', steps: [
            { n: 'e-aslp', note: '吴语基准只测上海话、苏州话' },
            { n: 'e-hf', note: '基准与模型公开托管' },
            { n: 'e-meta', note: '1600 多种语言里没有吴语' }
          ] }
        ],
        facts: [
          { t: 'Bench 的 ASR 测试集包括上海话、苏州话和与普通话混说的语音。', src: 'wuRepo', verify: 'checked' },
          { t: '论文局限部分指出，各次方言与领域的数据分布不完全平衡，可能影响对较少代表的变体的泛化。', src: 'wuPaper', verify: 'checked' },
          { t: '腾讯云产品动态：2021 年 12 月新增的 23 种方言中包括杭州话。', src: 'tencentAsrLog', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '2022 年 6 月的报道称，讯飞输入法新版加入杭州话识别。', src: 'iflyHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: 'Meta Omnilingual ASR 的语言列表里没有吴语（wuu）。', src: 'omniRepo', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['“听见”和“听准”是两回事：产品说明里列出杭州话，只说明厂商宣称支持，不说明识别得有多准。', '闭源产品没有公开杭州话成绩，可能是商业保密，也可能是效果还不够好拿出来。两种解释本组都无法排除。'],
        unknowns: ['有没有办法在不违反服务条款的前提下，用同一批杭州话录音分别测试几家闭源服务？需要多少录音、取得谁的同意？', '使用人数较少的次方言，未来有没有人愿意投入采集？谁来承担成本？'],
        terms: ['g-subdialect', 'g-generalize', 'g-low-resource', 'g-open-weights', 'g-verifiable'],
        links: [
          { to: 'd-wenetspeech-wu', rel: '依据', why: '观察来自该数据集的统计' },
          { to: 'c-case-boundary', rel: '分析', why: '认知地图中的边界检查' }
        ],
        sources: ['wuRepo', 'wuPaper', 'tencentAsrLog', 'iflyHz', 'datatangHz', 'omniRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.4', note: '从“关系专题”卡片改为关系线；加入闭源一侧，结论随之修改' }
        ]
      },
      {
        id: 'e-rel-data-loop',
        map: 'eco',
        cat: 'relation',
        draft: true,
        title: '关系线：方言录音的三条河道',
        oneLine: '同一种声音，可以经由公开视频、公益招募或付费采集，流进开源数据集或闭源产品。',
        verify: 'checked',
        level: 'unset',
        what: '原来只画了一条链（以 WenetSpeech-Wu 为例）：一、方言使用者和内容创作者在网上发布新闻、Vlog、广播剧等；二、研究团队收集这些语音，用已有识别系统自动转写；三、发布数据集和基准，托管于开源平台；四、其他团队用这些数据微调 Whisper 等模型；五、更好的模型又可以用来标注更多数据（循环）。现在把它扩成三条河道：开源河道就是上面这条；招募河道是媒体与企业联合，向公众征集杭州话录音；商品河道是数据商付费请本地人照稿朗读，再把数据卖给 AI 公司。三条河道的源头都是说话人，每条都要过“个人信息保护”这一关。',
        why: '这是生态地图里技术逻辑（数据决定能力）、商业逻辑（谁付费、谁受益）和规则与责任（谁同意了什么）三条维度的交汇点。',
        flow: [
          { name: '开源河道', steps: [
            { n: 'e-speakers' },
            { n: 'e-aslp', note: '收集公开视频，自动转写', gate: true },
            { n: 'e-wenet-community', note: '以 WenetSpeech 之名发布' },
            { n: 'e-hf', note: '数据集与模型公开托管' }
          ] },
          { name: '招募河道', steps: [
            { n: 'e-speakers' },
            { n: 'e-zjstv', note: '扫码应征“杭州乡音发音人”', gate: true },
            { n: 'e-iflytek', note: '用于输入法方言识别（推断）', inferred: true }
          ] },
          { name: '商品河道', steps: [
            { n: 'e-speakers' },
            { n: 'e-datatang', note: '付费照稿朗读，人工校对', gate: true },
            { n: 'e-cloud-asr', note: '卖给 AI 公司（买家未公开，推断）', inferred: true }
          ] }
        ],
        facts: [
          { t: 'WenetSpeech-Wu 的数据领域包括新闻、文化、Vlog、娱乐、教育、播客、评论、访谈、广播剧、音乐节目、有声书。', src: 'wuPaper', verify: 'checked' },
          { t: '论文自述许多标注由自动或半自动流水线生成。', src: 'wuPaper', verify: 'checked' },
          { t: '讯飞输入法联合中国蓝TV发起“寻找杭州乡音发音人”活动，参与者扫码即可在小程序上参与录音。', src: 'iflyHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '数据堂的杭州方言数据由 370 名杭州本地发音人照稿朗读录制，产品页称“经多家 AI 公司验证”。', src: 'datatangHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['第五步“循环”是本组根据流水线结构作出的推断，论文中没有直接这样表述。', '招募河道和商品河道的最后一段（录音最终进了哪个模型、卖给了哪家公司）都没有公开记录，图上用虚线表示推断。'],
        unknowns: ['原始内容的创作者是否知道自己的声音进入了训练数据？论文对版权与授权的说明待阅读。'],
        terms: ['g-pseudo', 'g-finetune', 'g-bench'],
        links: [
          { to: 'd-pseudo', rel: '技术环节', why: '第二步就是自动标注流水线' },
          { to: 'e-aslp', rel: '参与者', why: '第二、三步的执行者' },
          { to: 'e-hf', rel: '参与者', why: '第三步的平台' },
          { to: 'e-openai', rel: '参与者', why: '第四步被微调的模型来源' },
          { to: 'e-yubao', rel: '对照', why: '另一种数据来源：有组织的调查采录' }
        ],
        sources: ['wuPaper', 'iflyHz', 'datatangHz'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.4', note: '从“关系专题”卡片改为关系线，由一条链扩为三条河道' }
        ]
      },
      {
        id: 'e-wenet-community',
        map: 'eco',
        cat: 'team',
        draft: true,
        title: 'WeNet 开源社区（出门问问 × 西工大）',
        oneLine: '企业和高校合办的开源语音社区；WenetSpeech 系列方言数据集都以它的名字发布。',
        verify: 'checked',
        level: 'unset',
        what: 'WeNet 是一个面向生产的端到端语音识别工具包，最早由出门问问（Mobvoi）和西北工业大学 ASLP 实验室共同开发，作者单位里同时署名“WeNet 开源社区”。后来的 WenetSpeech 系列数据集（普通话、粤语、川渝话、吴语）都沿用了这个名字，WenetSpeech-Wu 的作者里也有两位署名 WeNet 开源社区。',
        why: '它是学术和企业之间的一座桥：同一批人既在公司做产品，又在开源社区发数据。看懂它，才能看懂“开源学术派”为什么不只属于大学。',
        facts: [
          { t: 'WeNet 论文的作者单位包括西北工业大学 ASLP 实验室、出门问问（Mobvoi Inc.）和 WeNet 开源社区。', src: 'wenet', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: 'WenetSpeech-Wu 论文中，张彬彬（Binbin Zhang）和朱鹏程（Pengcheng Zhu）的单位署名为 WeNet 开源社区。', src: 'wuPaper', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['社区成员同时在企业和高校任职，这种“一人两边”的结构可能让开源数据更贴近产品需求。这是推断。'],
        unknowns: ['WeNet 开源社区怎样运作、经费从哪里来？未查到说明。'],
        terms: ['g-e2e', 'g-license', 'g-open-weights'],
        links: [
          { to: 'd-wenet', rel: '开发', why: 'WeNet 工具包本身' },
          { to: 'e-aishell', rel: '合作', why: '共同署名 WenetSpeech-Wu' },
          { to: 'e-hf', rel: '依赖', why: '数据集与模型托管在 Hugging Face' }
        ],
        sources: ['wenet', 'wenetRepo', 'wuPaper'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-kespeech-team',
        map: 'eco',
        cat: 'team',
        draft: true,
        title: '贝壳与清华大学（KeSpeech）',
        oneLine: '房产平台发动经纪人录方言，与清华合作发布 KeSpeech；只收官话次方言，不含吴语。',
        verify: 'checked',
        level: 'unset',
        what: 'KeSpeech 是 2021 年发表在 NeurIPS 数据集赛道的开源语音数据集：约 1542 小时、27237 位说话人、来自 34 个城市。录音不是从网上收集的，而是通过贝壳的房产交易平台，把录音任务推送给出生在目标城市的经纪人，请他们用熟悉的方言朗读。合作方是清华大学。',
        why: '它展示了另一种数据来源：企业利用自己平台上的人群做众包。和收集网上视频、向数据商购买相比，这条路线的每位说话人都是平台上可联系到的人。',
        facts: [
          { t: 'KeSpeech 包含约 1542 小时语音、27237 位说话人、34 个城市，涵盖标准普通话和 8 种官话次方言。', src: 'kespeech', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '论文作者单位为贝壳（Beike）和清华大学；录音由贝壳平台上的经纪人众包完成。', src: 'kespeech', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '8 种次方言都属于官话（如西南官话、中原官话、江淮官话），不包括吴语。', src: 'kespeech', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '数据集对学术用途免费。', src: 'kespeech', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['房产经纪人这个群体的年龄和职业比较集中，数据可能偏向这类说话人。这是推断。'],
        unknowns: ['论文怎样向经纪人说明录音用途、是否取得同意？待阅读原文相关章节。'],
        terms: ['g-crowdsource', 'g-subdialect', 'g-license'],
        links: [
          { to: 'd-kespeech', rel: '发布', why: '发布 KeSpeech 数据集' },
          { to: 'e-speakers', rel: '众包', why: '通过平台向经纪人派发录音任务', gate: true },
          { to: 'e-aslp', rel: '对照', why: '两种开源数据集：众包朗读与网络收集' }
        ],
        sources: ['kespeech'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-iflytek',
        map: 'eco',
        cat: 'company',
        draft: true,
        title: '科大讯飞（讯飞输入法 · 方言大模型）',
        oneLine: '较早把方言做进输入法的公司；2022 年加入杭州话，并和中国蓝TV公开招募杭州话发音人。',
        verify: 'checked',
        level: 'unset',
        what: '2022 年 6 月的报道称，讯飞输入法新版加入杭州话识别，同时联合中国蓝TV发起“寻找杭州乡音发音人”活动。讯飞开放平台现在提供“方言大模型”接口，文档写明支持 202 种方言免切换。它的模型和训练数据都不公开。',
        why: '在“杭州话有没有被机器听见”这个问题上，讯飞是一个直接的反例：商业产品早已宣称支持杭州话。但它的准确率没有放到公开基准上，外人无法核验。',
        facts: [
          { t: '2022 年 6 月的报道称，讯飞输入法 Android 和 iOS 新版加入杭州话识别，并联合中国蓝TV发起“寻找杭州乡音发音人”活动。', src: 'iflyHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '讯飞开放平台“方言大模型”文档写明支持普通话、简单英语和 202 种方言免切换。', src: 'iflyDialect', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['第一条来自转载的企业宣传稿，只能说明“宣称支持”，不能说明识别得有多准。'],
        unknowns: ['讯飞的杭州话识别准确率是多少？用什么数据训练？在 WenetSpeech-Wu-Bench 上会是什么成绩？均未公开或未查到。'],
        terms: ['g-open-weights', 'g-verifiable'],
        links: [
          { to: 'e-zjstv', rel: '合作', why: '联合招募杭州话发音人' },
          { to: 'e-seed', rel: '竞争', why: '都在做大模型方言识别（推断）', inferred: true },
          { to: 'e-rel-coverage', rel: '交汇', why: '杭州话“被听见”的闭源一侧' }
        ],
        sources: ['iflyHz', 'iflyDialect'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-seed',
        map: 'eco',
        cat: 'company',
        draft: true,
        title: '字节跳动 Seed 团队（Seed-ASR）',
        oneLine: '基于大语言模型的识别模型；技术报告的多方言测试样例里有吴语。',
        verify: 'checked',
        level: 'unset',
        what: 'Seed-ASR 是字节跳动 Seed 团队 2024 年发布技术报告的语音识别模型：把语音表示和上下文信息一起输入大语言模型来转写。技术报告的演示页列出了“多方言测试集”的样例，其中有吴语（Wuu）、粤语、四川话等。',
        why: '它代表“大模型”路线进入方言识别。与 WenetSpeech-Wu 相比，它的训练数据和测试集都在公司内部，这正是开源与闭源之间“能不能核验”的差别。',
        facts: [
          { t: 'Seed-ASR 技术报告以 arXiv:2407.04675 公开，署名 ByteDance。', src: 'seedAsr', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '技术报告演示页的“多方言测试集”样例包括吴语（Wuu）、粤语、四川话等方言。', src: 'seedAsrDemo', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['报告中的方言成绩来自公司自己的测试集，本组无法核验；测试集里有没有杭州话也无从得知。', '模型权重没有开放下载（本组未找到下载入口，待核实）。'],
        unknowns: ['Seed-ASR 与火山引擎、豆包的线上服务是什么关系？未查到一手说明。'],
        terms: ['g-open-weights', 'g-verifiable', 'g-same-source'],
        links: [
          { to: 'e-tongyi', rel: '竞争', why: '同为大厂的大模型语音识别（推断）', inferred: true },
          { to: 'e-rel-coverage', rel: '交汇', why: '闭源一侧：内部测试集里有吴语' }
        ],
        sources: ['seedAsr', 'seedAsrDemo'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-datatang',
        map: 'eco',
        cat: 'vendor',
        draft: true,
        title: '数据堂：方言语音数据商',
        oneLine: '出售现成的杭州方言数据：248 小时、370 位杭州本地发音人；买家是谁不公开。',
        verify: 'checked',
        level: 'unset',
        what: '数据商替 AI 公司采集、标注语音数据，或者出售整理好的“成品数据集”。数据堂网站上有一套《248 小时中国杭州方言语音数据（朗读，手机）》：370 位杭州本地人，每人约 500 句口语化句子，文本经人工校对。同类公司还有海天瑞声、Magic Data 等。',
        why: '这张卡改写了本站原来的判断：“杭州话数据很少”只对公开数据成立。杭州话数据是存在的，只是作为商品进了付费买家的模型，而没有进公开基准。',
        facts: [
          { t: '数据堂产品页：248 小时杭州方言朗读数据，共 370 名发音人，每人约 500 句，录音人员均为杭州本地人。', src: 'datatangHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '同一产品页标明男性发音人占 17%，句准确率 95%；录音设备为安卓和苹果手机。', src: 'datatangHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '产品页称“经多家 AI 公司验证”，并声明遵循 GDPR、CCPA、PIPL。', src: 'datatangHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['按产品页的数字，发音人以女性为主，且是照稿朗读而不是自然对话，和真实场景里的杭州话有差距。这是本组根据产品页参数作出的判断。'],
        unknowns: ['哪些公司买过这套数据？价格多少？发音人签的同意书写了什么用途？均未公开。'],
        terms: ['g-crowdsource', 'g-consent', 'g-label'],
        links: [
          { to: 'e-speakers', rel: '采集', why: '付费请杭州本地人照稿朗读', gate: true },
          { to: 'e-cloud-asr', rel: '供给', why: '可能的买家之一（未查到交易记录，推断）', inferred: true },
          { to: 'e-aishell', rel: '同行', why: '同为语音数据公司' },
          { to: 'e-rel-coverage', rel: '交汇', why: '杭州话数据存在，但是商品' }
        ],
        sources: ['datatangHz'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-aishell',
        map: 'eco',
        cat: 'vendor',
        draft: true,
        title: '希尔贝壳 AISHELL：参与开源的数据公司',
        oneLine: '一家语音数据公司，同时是 WenetSpeech-Wu 的合作署名单位。',
        verify: 'checked',
        level: 'unset',
        what: '北京希尔贝壳科技（AISHELL）是一家语音数据公司。WenetSpeech-Wu 论文有两位作者（Xin Xu、Hui Bu）署名该公司。常用的中文识别测试集 AISHELL-1 也与它同名，WeNet 论文就在 AISHELL-1 上报告实验结果。',
        why: '它说明“数据商”和“开源学术派”并不对立：同一家公司可以一边经营数据、一边参与开源基准建设。',
        facts: [
          { t: 'WenetSpeech-Wu 论文作者中，Xin Xu 与 Hui Bu 的单位为 Beijing AISHELL Technology Co., Ltd.。', src: 'wuPaper', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: 'WeNet 论文在 AISHELL-1 数据集上报告实验结果。', src: 'wenet', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: 'AISHELL-1 由希尔贝壳公司发布并开源。', verify: 'pending' }
        ],
        views: ['公司参与开源的动机可能是建立行业标准、展示数据能力。这是常见解释，对 AISHELL 是否成立没有直接证据。'],
        unknowns: ['它在 WenetSpeech-Wu 里具体负责哪部分（采集、标注还是质检）？论文分工待阅读。'],
        terms: ['g-label', 'g-bench'],
        links: [
          { to: 'e-aslp', rel: '合作', why: '共同署名 WenetSpeech-Wu' },
          { to: 'e-wenet-community', rel: '合作', why: '共同署名 WenetSpeech-Wu' }
        ],
        sources: ['wuPaper', 'wenet'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-meta',
        map: 'eco',
        cat: 'intl',
        draft: true,
        title: 'Meta FAIR（Omnilingual ASR）',
        oneLine: '号称支持 1600 多种语言的开源识别模型；语言列表里有粤语、闽东话，没有吴语。',
        verify: 'checked',
        level: 'unset',
        what: '2025 年 11 月，Meta 的基础人工智能研究团队（FAIR）发布 Omnilingual ASR，称能识别 1600 多种语言，其中约 500 种此前从未被 AI 转写过。本组查了它代码仓库里的语言列表：汉语方面有普通话、粤语、闽东话、莆仙话、闽南语和客家话，没有吴语（ISO 代码 wuu）。',
        why: '覆盖语言最多的国际模型也没有吴语，说明一种方言能不能被支持，取决于有没有人收集它的数据，而不只是模型够不够大。',
        facts: [
          { t: 'Meta 博客称 Omnilingual ASR 支持 1600 多种语言，包括 500 种此前从未被 AI 转写的低资源语言。', src: 'omniBlog', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '代码仓库语言列表中的汉语变体为 cmn（普通话）、yue（粤语）、cdo（闽东话）、cpx（莆仙话）、nan（闽南语）、hak（客家话），没有 wuu（吴语）。', src: 'omniRepo', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['它是开放权重的模型，任何人都可以拿杭州话录音去测它；这一点比闭源服务更容易核验。'],
        unknowns: ['它的零样本模型能否听懂没训练过的吴语？没有测试数据。'],
        terms: ['g-low-resource', 'g-open-weights', 'g-pretrained'],
        links: [
          { to: 'e-openai', rel: '同类', why: '另一家开放权重的国际多语种模型' },
          { to: 'e-rel-coverage', rel: '交汇', why: '开源一侧：1600 多种语言里没有吴语' }
        ],
        sources: ['omniBlog', 'omniRepo'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-zjstv',
        map: 'eco',
        cat: 'public',
        draft: true,
        title: '中国蓝TV（浙江广电）',
        oneLine: '省级广电的新媒体平台；2022 年和讯飞一起向公众招募杭州话发音人。',
        verify: 'checked',
        level: 'unset',
        what: '2022 年，讯飞输入法与中国蓝TV发起“寻找杭州乡音发音人”活动：参与者扫码进入小程序，就能听、录、分享杭州话。报道把它和讯飞的“方言保护计划”“方言传承计划”放在一起宣传。',
        why: '媒体在这里扮演“动员者”：它不做模型，却能接触到大量会说杭州话的普通人，把公益传播变成录音征集的入口。',
        facts: [
          { t: '讯飞输入法联合中国蓝TV发起“寻找杭州乡音发音人”活动，参与者扫码即可在小程序上参与录音。', src: 'iflyHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '中国蓝TV 是浙江广播电视集团旗下的新媒体平台。', verify: 'pending' }
        ],
        views: ['以“方言保护”名义征集的录音，是否也用来训练商业模型？报道没有说明，本组只能存疑。'],
        unknowns: ['活动征集了多少条录音？参与者同意的协议里写了什么用途？'],
        terms: ['g-crowdsource', 'g-consent'],
        links: [
          { to: 'e-iflytek', rel: '合作', why: '联合招募杭州话发音人' },
          { to: 'e-speakers', rel: '招募', why: '向公众征集杭州话录音', gate: true },
          { to: 'e-yubao', rel: '对照', why: '同样打着方言保护的旗号：一个是国家存档，一个是企业活动' }
        ],
        sources: ['iflyHz'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      {
        id: 'e-speakers',
        map: 'eco',
        cat: 'rule',
        draft: true,
        title: '说话人：视频作者、志愿者与付费发音人',
        oneLine: '所有数据最初都来自他们；同一种声音可能经由视频、众包或数据商，进入完全不同的模型。',
        verify: 'checked',
        level: 'unset',
        what: '生态地图里最容易被忽略的一方。他们的声音至少通过三条路进入模型：一是自己发布的视频、节目被研究团队收集（WenetSpeech-Wu）；二是应征公益活动或平台任务录音（讯飞与中国蓝TV、贝壳的 KeSpeech）；三是作为数据商的付费发音人（数据堂）。三条路上，他们知道多少、同意了什么，差别很大。会说老派杭州话的人，多是老年人。',
        why: '把“声纹是敏感个人信息”从一条规定变成具体的人：规则保护的是他们。本组的典型任务如果要录杭州话，录音也要从他们这里来。',
        facts: [
          { t: 'WenetSpeech-Wu 的数据领域包括新闻、Vlog、播客、访谈、广播剧等网络内容。', src: 'wuPaper', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '数据堂杭州方言数据的 370 名发音人均为杭州本地人。', src: 'datatangHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: 'KeSpeech 的录音来自贝壳平台上的经纪人，按出生城市挑选。', src: 'kespeech', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['三条路上“同意”的含义不同：付费发音人签过协议；公益活动参与者未必清楚录音的后续用途；视频作者大多不知道自己的声音进了训练集。这是本组的推断。'],
        unknowns: ['年纪大的杭州话使用者，是否理解“声纹是敏感个人信息”？怎样向他们说明才算充分？'],
        terms: ['g-sensitive-pi', 'g-consent', 'g-crowdsource'],
        links: [
          { to: 'e-rule-consent', rel: '受保护', why: '个人信息保护规则约束每一条采集' },
          { to: 'd-task-hz', rel: '提供', why: '本组典型任务的录音也要从他们这里来' },
          { to: 'e-rel-data-loop', rel: '源头', why: '三条河道的共同源头' }
        ],
        sources: ['wuPaper', 'datatangHz', 'kespeech'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' }
        ]
      },
      /* ====================== 认知地图（亭） · 由浅到深 ====================== */
      {
        id: 'c-routes',
        map: 'cog',
        cat: 'growth',
        draft: true,
        title: '三条成长路线看同一个任务',
        oneLine: '科学家问“为什么”，工程师问“怎样稳定运行”，设计师问“谁需要、需要什么”。',
        verify: 'inferred',
        level: 'unset',
        what: '同一个“听懂杭州话”的任务，从三条成长路线出发会问出完全不同的问题。下面的问题是本组根据课程对三条路线的描述提出的，还没有答案。',
        why: '作业要求帮助同学了解三条成长路线，但不要求现在就选定。',
        routes: [
          { name: 'AI 科学家', q: '自监督表示为什么能迁移到低资源方言？迁移效果和方言与普通话之间的“距离”有什么关系？', start: 'd-ssl' },
          { name: 'AI 工程师', q: '怎样让一个吴语模型在手机上实时运行？伪标签中的系统性错误怎样在流水线里被发现？', start: 'd-wenet' },
          { name: 'AI 设计师', q: '谁真的需要杭州话识别？是不会说普通话的长辈，还是做方言内容的创作者？他们需要方言字幕还是普通话字幕？', start: 'd-target' }
        ],
        facts: [],
        unknowns: ['本组每位成员更想沿哪条路线探索？待填写。'],
        terms: ['g-ssl', 'g-transfer', 'g-streaming', 'g-pseudo'],
        links: [
          { to: 'd-ssl', rel: '科学家入口', why: '研究迁移机制' },
          { to: 'd-wenet', rel: '工程师入口', why: '部署与流式识别' },
          { to: 'd-target', rel: '设计师入口', why: '定义用户需要的输出' },
          { to: 'c-iao', rel: '落实', why: '落实为个人计划' }
        ],
        sources: ['assignment'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-iao',
        map: 'cog',
        cat: 'growth',
        draft: false,
        template: true,
        title: '兴趣、能力与机会',
        oneLine: '填写框架：把兴趣写成具体问题和下一步行动，而不是三个名词。',
        verify: 'pending',
        level: 'unset',
        what: '这张卡片需要每位组员根据真实情况填写，本站不代写。下面是教学示例，不是任何组员的真实情况。',
        example: '示例（非真实）：“我对‘为什么同一个模型用吴语数据微调后提升这么大’感兴趣。我会 Python，但还没学深度学习。本学期先跑通 Whisper 的推理，在 5 句录音上算出 CER，把过程和没看懂的地方写进更新记录。”',
        why: '作业要求把兴趣、能力与机会写成具体问题和下一步行动。',
        form: [
          { k: '我对什么具体问题感兴趣', v: '待填写' },
          { k: '已经具备哪些能力', v: '待填写' },
          { k: '还需要补充什么', v: '待填写' },
          { k: '可以利用哪些课程、资料或实践机会', v: '待填写（可参考“学习路径”卡片）' },
          { k: '下一步准备完成什么具体任务', v: '待填写' }
        ],
        facts: [],
        unknowns: [],
        terms: ['g-inference', 'g-cer'],
        links: [
          { to: 'd-path', rel: '参考', why: '学习路径表' },
          { to: 'c-routes', rel: '参考', why: '三条成长路线' }
        ],
        sources: [],
        history: [
          { v: 'v0.1', note: '创建（框架）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-habits',
        map: 'cog',
        cat: 'growth',
        draft: false,
        template: true,
        title: '成长习惯：本组计划执行的三项',
        oneLine: '计划执行：区分事实与推断、保留来源与版本、每周检查一次新论文。',
        verify: 'pending',
        level: 'unset',
        what: '作业要求选择几项习惯实际执行，并保留简短例子。下面写的是计划，“执行例子”必须在真的做过之后填写。',
        why: '把“持续成长”的要求落实为可以检查的具体行动。',
        form: [
          { k: '思维习惯：区分事实与推断', v: '每张卡片把“可以确定的事实”和“我们的推测”分开写，事实附来源。执行例子：待填写' },
          { k: '管理习惯：保留来源和版本', v: '每次修改在更新记录中新增版本，并引用对应的反馈编号。执行例子：待填写' },
          { k: '学习习惯：每周检查一次 arXiv eess.AS', v: '新论文先作为待核实线索。执行记录：待填写' }
        ],
        facts: [],
        unknowns: [],
        terms: ['g-preprint'],
        links: [
          { to: 'e-arxiv', rel: '执行渠道', why: '每周检查的信息源' }
        ],
        sources: ['assignment'],
        history: [
          { v: 'v0.1', note: '创建（计划）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-case-define',
        map: 'cog',
        cat: 'case',
        draft: true,
        method: '问题定义',
        title: '案例：杭州话是方言，还是口音？',
        oneLine: '方言学把它归入吴语，Fun-ASR 却把“杭州”列为口音。先定义问题，再测试。',
        verify: 'checked',
        level: 'unset',
        what: '',
        why: '作业要求的分析方法之一。问题定义不清，后面所有的比较都没有意义。',
        steps: { problem: '“让机器听懂杭州话”，到底要听懂什么？', method: '问题定义：追问使用者真正需要什么，以及两种说法分别对应什么任务。', evidence: '方言学资料把杭州话归入吴语太湖片杭州小片；WenetSpeech-Wu 把杭州话列为吴语次方言；Fun-ASR 把吴语列为方言、把“杭州”列为地域口音。两种说法可以同时成立：老派杭州话是吴语，而很多年轻人说的是带杭州口音的普通话。', judgment: '这是两个难度差别很大的任务。本组的典型任务暂定为前者（老派杭州话），因为它才是真正的低资源问题；后者作为对照。', open: '身边真正说老派杭州话的人有多少？如果找不到说话人，任务是否应调整为“带杭州口音的普通话”？' },
        facts: [
          { t: 'Fun-ASR-Nano-2512 的方言列表含吴语，口音列表含杭州。', src: 'funAsr', verify: 'checked' },
          { t: 'WenetSpeech-Wu 将杭州话列为吴语次方言之一。', src: 'wuPaper', verify: 'checked' }
        ],
        unknowns: ['组员尚未讨论并确认这一判断。'],
        terms: ['g-wu', 'g-subdialect', 'g-low-resource'],
        links: [
          { to: 'd-task-hz', rel: '定义', why: '为典型任务划定边界' },
          { to: 'd-funasr', rel: '证据', why: '口音列表中的“杭州”' },
          { to: 'd-target', rel: '相关', why: '定义之后还要决定输出格式' }
        ],
        sources: ['funAsr', 'wuPaper', 'hzNews'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-system',
        map: 'cog',
        cat: 'lens',
        draft: true,
        title: '系统观：错误不一定来自模型',
        oneLine: '录音、转写规范、模型、评测是一个系统，只换更大的模型未必改善整体。',
        verify: 'inferred',
        level: 'unset',
        what: '把典型任务看成一条链：录音质量 → 声学特征 → 模型 → 输出文字 → 与参考答案比较。假如参考答案用方言字、模型输出普通话，即使模型“听懂了”，CER 也会很高。这时换更大的模型无济于事，瓶颈在转写规范。',
        why: '课程要求把“系统观”用在具体问题上：各部分怎样相互影响，瓶颈在哪里。',
        facts: [],
        views: ['这是本组的分析框架，尚未用真实数据验证瓶颈究竟在哪一环。'],
        unknowns: ['如果拿一小段真实的杭州话来测，有多少错误是“写法不一致”，而不是真的听错？'],
        terms: ['g-fbank', 'g-reference', 'g-cer'],
        links: [
          { to: 'd-target', rel: '例证', why: '转写规范这一环' },
          { to: 'd-cer', rel: '例证', why: '评测这一环' },
          { to: 'c-case-define', rel: '引出', why: '先把问题定义清楚' }
        ],
        sources: [],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-develop',
        map: 'cog',
        cat: 'lens',
        draft: true,
        title: '发展观：每一代方法解决了上一代的什么问题',
        oneLine: '混合系统 → 端到端 → 自监督与大规模弱监督 → 方言专门数据。',
        verify: 'checked',
        level: 'unset',
        what: '一、混合系统（Kaldi）需要发音词典和逐帧对齐；二、端到端（CTC、注意力）去掉了词典和对齐，但需要大量成对数据；三、自监督预训练（wav2vec 2.0）和大规模弱监督（Whisper）用无标注或粗标注数据缓解了数据需求，但覆盖的主要是大语种；四、2026 年前后出现的方言专门数据集（WenetSpeech-Wu 等）开始补上方言这一块。每一步得以成立，都依赖算力和数据规模的变化。',
        why: '帮助理解“为什么现在才有吴语大数据集”：不是以前没人关心，而是自动标注流水线依赖的模型直到近几年才足够好（这一点是推断）。',
        facts: [
          { t: '各阶段代表成果的公开年份：CTC 2006，Kaldi 2011，wav2vec 2.0 2020，Whisper 2022，WenetSpeech-Wu 2026（见本卡来源列表）。', src: 'wav2vec2', verify: 'checked' }
        ],
        views: ['“方言数据集晚出现是因为自动标注模型近年才够好”是本组推断。'],
        unknowns: ['下一阶段会是什么？语音大模型直接“听懂”方言而不需要专门数据吗？Gemini-2.5-pro 在吴语基准上 CER 约 90%，至少目前还不是。'],
        terms: ['g-hybrid', 'g-e2e', 'g-ssl', 'g-weak', 'g-pseudo'],
        links: [
          { to: 'd-kaldi', rel: '阶段一', why: '混合系统' },
          { to: 'd-e2e', rel: '阶段二', why: '端到端' },
          { to: 'd-ssl', rel: '阶段三', why: '自监督预训练' },
          { to: 'd-wenetspeech-wu', rel: '阶段四', why: '方言专门数据' }
        ],
        sources: ['ctc', 'kaldi', 'wav2vec2', 'whisperPaper', 'wuPaper', 'wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-third-lens',
        map: 'cog',
        cat: 'lens',
        draft: false,
        title: '课堂中的第三个“观”',
        oneLine: '待对照课件填写：课程讲了三个“观”，作业说明只举了系统观和发展观。',
        verify: 'pending',
        level: 'unset',
        what: '待填写。请组员对照课程课件，写出第三个“观”的名称，并像前两张卡片一样，把它用到“让机器听懂杭州话”这个具体问题上。',
        why: '作业要求用课程讲的三个“观”来观察选题领域。',
        facts: [],
        unknowns: ['第三个“观”是什么？'],
        terms: [],
        links: [],
        sources: ['assignment'],
        history: [
          { v: 'v0.1', note: '创建（占位）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-case-compare',
        map: 'cog',
        cat: 'case',
        draft: true,
        method: '对照比较',
        title: '案例：加数据，还是换模型？',
        oneLine: '在同一吴语测试集上，“同一模型加方言数据”的提升远大于“换一个更大的通用模型”。',
        verify: 'checked',
        level: 'unset',
        what: '',
        why: '作业要求的分析方法之一，也是三张地图之间最主要的一条贯通路径。',
        steps: { problem: '想让模型听懂吴语，应该优先收集方言数据，还是换一个更强的通用模型？', method: '对照比较：只比较同一测试集、同一指标下的结果，并分清每组对比中“改变了什么”。', evidence: '同一个 Whisper-medium，微调前 CER 78.24%，用吴语数据微调后 14.33%，模型结构不变。换用更大的通用语音或多模态模型：Qwen3-ASR 29.31%，Gemini-2.5-pro 89.99%。比较条件：都在 WenetSpeech-Wu-Bench 的识别测试集上，由同一团队测得。', judgment: '在这个测试集上，目标方言的训练数据比模型规模更关键。', open: '一、测试集与训练数据出自同一团队，可能存在同源偏差；二、测试集只有上海话、苏州话，结论能否推广到杭州话未知；三、没有计入采集和标注数据的成本。' },
        facts: [
          { t: '上述 CER 数值均来自 WenetSpeech-Wu 仓库的 ASR 排行表。', src: 'wuRepo', verify: 'checked' }
        ],
        unknowns: ['组员尚未讨论并确认这一判断。', '如果换成一份杭州话测试集，排名会变吗？'],
        terms: ['g-finetune', 'g-cer', 'g-bench', 'g-same-source'],
        links: [
          { to: 'd-finetune', rel: '依据', why: '数字来自微调对照' },
          { to: 'e-aslp', rel: '证据来源', why: '排行表由该团队发布' },
          { to: 'e-cloud-asr', rel: '参照', why: '商用服务作为参照点' },
          { to: 'c-case-boundary', rel: '追问', why: '这个结论在什么条件下不成立' }
        ],
        sources: ['wuRepo', 'wuPaper'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-case-boundary',
        map: 'cog',
        cat: 'case',
        draft: true,
        method: '反例与边界检查',
        title: '案例：公开基准的高分能代表杭州话吗？',
        oneLine: '测试集里没有单列杭州话，“吴语已经能识别好了”这个结论还不能用在杭州话上。',
        verify: 'checked',
        level: 'unset',
        what: '',
        why: '作业要求的分析方法之一；它把认知地图引回领域地图中的具体问题。',
        steps: { problem: '看到 Step-Audio2-Wu-ASR 的 CER 只有 12.85%，能说“机器已经能听懂吴语”吗？', method: '反例与边界检查：什么情况下这个结论不成立？有没有证据可能推翻它？', evidence: '一、识别测试集只含上海话、苏州话和混说语音；二、约 37% 的训练录音无法确定次方言；三、大部分标签由自动流水线产生；四、KeSpeech 这样的“方言数据集”其实只覆盖官话，名称不代表覆盖范围。', judgment: '现有证据只能支持“上海话、苏州话的识别已有显著进展”。对杭州话，结论应写成“未知”。', open: '需要一份哪怕很小的杭州话测试集来检验。要不要做、怎样做，留给组员讨论；如果要录他人的声音，先看“声纹是敏感个人信息”。' },
        facts: [
          { t: '测试集构成与 37% Unknown 的数据见 WenetSpeech-Wu 仓库与论文。', src: 'wuPaper', verify: 'checked' }
        ],
        unknowns: ['组员尚未讨论并确认这一判断。'],
        terms: ['g-bench', 'g-pseudo', 'g-subdialect'],
        links: [
          { to: 'e-rel-coverage', rel: '依据', why: '谁的方言被听见' },
          { to: 'd-kespeech', rel: '反例', why: '名字叫“方言”，实际覆盖官话' },
          { to: 'd-pseudo', rel: '依据', why: '标签质量问题' },
          { to: 'e-rule-consent', rel: '前提', why: '要检验就得录杭州话，录音前先取得同意' }
        ],
        sources: ['wuPaper', 'wuRepo', 'kespeech'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      },
      {
        id: 'c-revision',
        map: 'cog',
        cat: 'revision',
        draft: false,
        template: true,
        title: '一次认识修正',
        oneLine: '尚未发生。等真实的资料、尝试或反馈带来变化后再填写，不为完成作业而编造。',
        verify: 'pending',
        level: 'unset',
        what: '“认识修正”指原来的判断被新的证据推翻或补全。最可能发生的时刻：第一次用真实的杭州话录音测试模型时，或同学反馈指出本站的错误时。发生之后在更新记录中新增版本，并链接到这里。',
        why: '作业要求展示一次真实的认识修正。',
        form: [
          { k: '我们原来以为什么', v: '待填写' },
          { k: '哪项资料、实验或反馈让我们改变了想法', v: '待填写' },
          { k: '现在怎么理解', v: '待填写' },
          { k: '哪些问题仍然不知道', v: '待填写' }
        ],
        facts: [],
        unknowns: [],
        terms: [],
        links: [
          { to: 'c-case-boundary', rel: '可能的触发点', why: '一旦有杭州话的检验结果，现有判断可能被推翻' },
          { to: 'c-case-compare', rel: '待检验', why: '该判断最有可能被修正' }
        ],
        sources: [],
        history: [
          { v: 'v0.1', note: '创建（占位）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' }
        ]
      }
    ],

    quest: {
      title: '主线：听懂一段杭州话',
      steps: [
        { node: 'd-task-hz', say: '先认识任务' },
        { node: 'd-why-hard', say: '难在哪里' },
        { node: 'c-case-define', say: '定义问题' },
        { node: 'd-cer', say: '怎样评测' },
        { node: 'd-finetune', say: '用方言数据微调' },
        { node: 'e-aslp', say: '数据从谁那里来' },
        { node: 'c-case-compare', say: '加数据还是换模型' },
        { node: 'c-case-boundary', say: '结论能否推广到杭州话' }
      ]
    },

    review: {
      tasks: [
        { t: '找到一个概念，理解其作用、相关工具和对应课程', start: 'd-e2e' },
        { t: '找到一个重要团队或成果，理解入选依据及生态关系', start: 'e-aslp' },
        { t: '找到一个分析案例，理解作者怎样形成判断', start: 'c-case-compare' }
      ],
      dims: [
        { id: 'frame', name: '宏观框架', q: '我是否看清这个领域由什么构成？' },
        { id: 'course', name: '知识与课程', q: '我是否知道相关知识有什么用、以后在哪学？' },
        { id: 'eco', name: '生态关系', q: '我是否理解谁在推动领域，以及不同参与者怎样关联？' },
        { id: 'think', name: '思考方法', q: '我是否看懂作者怎样分析问题，并能尝试用于相近问题？' },
        { id: 'real', name: '真实理解', q: '作者能否用自己的话解释、举例和回应追问？' },
        { id: 'update', name: '持续更新', q: '新证据和同学反馈是否带来实质修改？' },
        { id: 'usable', name: '可用性', q: '网站是否能正常访问，内容是否容易探索？' }
      ]
    },

    updates: [
      {
        v: 'v0.4',
        date: '待填写',
        summary: '生态地图（水）按“势力”重组：新增 9 股势力，两张关系专题改为画在江流上的关系线，声纹规则改为采集线上的“关”字印。',
        scope: '生态地图的分类、卡片与江流图；术语词典新增 4 个词；其他两张地图的卡片内容不变。',
        changes: '一、分类改为学术与开源社区、国内大厂、数据商、国际基础模型、开源平台与社区、媒体与公共工程、说话人与规则、会议与信息渠道、交汇；二、新增 WeNet 开源社区、贝壳与清华、科大讯飞、字节跳动 Seed、数据堂、希尔贝壳、Meta、中国蓝TV、说话人 9 张卡片；三、“商用语音识别云服务”改为具体的腾讯云语音识别；四、“谁的方言被听见”“方言数据从哪里来”两张卡片改为关系线，在江流图上画成色带，点开后按河道列出流经的势力；五、“声纹是敏感个人信息”改为每条采集线上的“关”字印；六、新增术语：开放权重与闭源服务、可核验、众包采集、单独同意。',
        reason: '原生态地图里有两张关系专题和一张规则卡是命题而不是组织，不能反映各股势力之间的交叉；补查闭源一侧后发现，杭州话已经被腾讯云、讯飞列为支持的方言，数据堂也在出售杭州方言数据，“测试集里没有杭州话”需要换一种说法。',
        issues: '新增事实由 AI 协助完成第一轮核实，待组员复核；讯飞、数据堂两条来自企业页面和宣传稿；希尔贝壳与 AISHELL-1、中国蓝TV 隶属关系两条仍待核实。主线第 6、8 步的说法是否随之修改，待全组讨论。',
        next: '组员复核新卡片；讨论是否修改主线与认知地图“公开基准的高分能代表杭州话吗”的判断。',
        division: '待填写',
        checks: '构建者在本地运行了数据检查和端到端自动化测试。部署后的跨设备访问：待测试。',
        feedback: []
      },
      {
        v: 'v0.3.1',
        date: '待填写',
        summary: '修复：翻卡模式下用鼠标点卡片既不翻页、也打不开详情。',
        scope: '三张地图页的翻卡模式；不涉及卡片内容。',
        changes: '一、点卡片（正面或背面）一律打开详情，与列表模式一致；翻面只用卡片上的“翻面”按钮或 F 键；二、翻页方式：两侧箭头、点身后露出的那叠卡片、键盘左右键、鼠标左右拖动、触控板左右滑；三、点击时手抖几像素不再被误判为拖动；四、朝后的一面不再接收点击（有的浏览器会把点击交给看不见的背面）。',
        reason: '使用中发现：鼠标点卡片后卡片只是来回翻转，“查看详情”点不到。原因是点卡片会翻面，翻面后原来“查看详情”的位置在背面是空白，再点又翻回去。',
        issues: '只在 Chromium 内核浏览器中自动测试过；Safari、Firefox 待人工检查。',
        next: '在组员各自的电脑和手机上点一遍翻卡。',
        division: '待填写',
        checks: '构建者用真实鼠标事件在本地测试：点卡片正文（含 5 像素手抖）打开详情、点“查看详情”、左右箭头、点身后卡叠、拖动、触控板横滑、翻面后点背面打开详情、翻回正面，均通过；手机模拟点按“下一张”和点卡片打开详情通过。部署后的真实设备：待测试。',
        feedback: []
      },
      {
        v: 'v0.3',
        date: '待填写',
        summary: '卡片改为中等难度的说法；重绘山、水、亭三张地图；翻卡成为默认读法；全站加入动效。',
        scope: '全部 40 张卡片与术语词典；三张地图页的地图；地图页阅读方式；全站页面切换与滚动动效。',
        changes: '一、卡片：在入门版基础上恢复必要的专业术语（首次出现时括注解释），标题与正文更接近专业表述，事实条目恢复为 v0.1 的原始说法，核实结论不变；二、术语词典：删去过于基础的词（如 GPU、开源、模型、训练），新增语码转换、Fbank、编辑距离、BLEU、语音活动检测、推理、泛化、敏感个人信息等 8 个卡片中实际用到的词；三、重绘三张地图：领域为“登山图”（由浅到深沿山路而上），生态为“江流图”（顺流而下），认知为“园林图”（循廊游园），三图笔墨风格一致；四、翻卡成为默认读法，卡片可翻面；五、页面切换、滚动显现、地图落笔等动效，系统设置“减少动态效果”时自动关闭。',
        reason: '入门版有些说法过浅；地图页原来只是总图的裁切，辨识度不够。',
        issues: '第一轮核实仍待组员复核；课程名称、WaytoAGI 阅读、第三个“观”仍待核实。',
        next: '组员复核卡片与核实结果；补全仍待核实的三项。',
        division: '待填写',
        checks: '构建者在本地运行了数据检查和端到端自动化测试，详见 docs/自测记录.md。部署后的跨设备访问、非本组同学访问：待测试。',
        feedback: []
      },
      {
        v: 'v0.2',
        date: '待填写',
        summary: '卡片全部改写为入门说法，新增术语词典；删去“自建 20 句小测试集”卡片；完成第一轮事实核实；改版界面。',
        scope: '领域地图 17 张、生态地图 13 张、认知地图 10 张卡片；新增“释名 · 术语词典”页；首页、三张地图页、详情、存疑页、导航。',
        changes: '一、按入门审阅稿改写全部卡片的标题、一句话、正文、事实说法、推测和未知，每张地图由浅到深排列，不标难度等级；二、新增 44 条术语的词典，每张卡片列出“本卡新词”；三、删去“实践：自己录 20 句杭州话来考机器”卡片，主线第八步改为“结论能用到杭州话吗”，相关卡片里提到它的地方一并改写；四、第一轮核实：10 项待核实内容中 7 项已对照公开资料核实并补上来源，3 项仍待核实；五、界面：侧边目录、地图页的局部舆图、列表与翻卡两种浏览方式、放大的详情、手机底部导航。',
        reason: '让没有 AI 基础的同学也能读懂；把能查清的事实先查清。',
        issues: '第一轮核实由 AI 助手完成，组员尚未复核；课程名称、WaytoAGI 阅读、第三个“观”仍待核实。',
        next: '组员复核第一轮核实结果；补全仍待核实的三项；讨论是否录制杭州话测试录音以及同意流程。',
        division: '待填写',
        checks: '构建者在本地运行了数据检查和端到端自动化测试，详见 docs/自测记录.md。部署后的跨设备访问、非本组同学访问：待测试。',
        feedback: []
      },
      {
        v: 'v0.1',
        date: '待填写',
        summary: '建立三张地图初稿、主线浏览路径、共享反馈与地图问答。',
        scope: '领域地图 18 张、生态地图 13 张、认知地图 10 张卡片；首页、更新记录、反馈、未知清单、互评导览、地图问答。',
        changes: '首次创建。所有内容为 AI 协助起草的初稿，事实性内容均附来源；无法确认的内容标为待核实或推断；需要组员亲身经历的卡片（兴趣能力机会、成长习惯、认识修正）只提供填写框架。',
        reason: '完成第一阶段基础版，为中期互评做准备。',
        issues: '课程名称全部待核实；会议的 CCF 类别待核实；组员尚未复核任何一张卡片；尚无真实反馈。',
        next: '组员逐张复核卡片并改写为自己的话；查培养方案原文；确定转写规范；讨论自建测试集的可行性与同意流程。',
        division: '待填写',
        checks: '构建者在本地完成自动化测试（页面导航、卡片开关、跨地图跳转、反馈提交与刷新、权限、手机宽度），详见 docs/自测记录.md。部署后的跨设备访问、非本组同学访问：待测试。',
        feedback: []
      }
    ],

    verification: {
      date: '2026-11-09',
      by: 'AI 协助核查（第一轮）',
      note: '第一轮核实由 AI 助手对照公开资料完成，结论附来源；组员复核后，可在每条后面写上复核人和日期。',
      items: [
        {
          node: 'd-task-hz',
          status: 'round1',
          item: '杭州话的分区和形成',
          result: '维基百科“杭州话”条目写明属吴语太湖片杭州小片；南宋迁都的影响有学术论文（徐越 2005）讨论。原来只引了地方媒体，现补上学术来源。',
          sources: ['hzWiki', 'xuYue']
        },
        {
          node: 'd-kaldi',
          status: 'round1',
          item: 'Kaldi 论文的会议与作者',
          result: '发表于 IEEE ASRU 2011（夏威夷，2011 年 12 月），Daniel Povey 为第一作者，共 13 位作者。',
          sources: ['kaldiPaper']
        },
        {
          node: 'd-wenetspeech-wu',
          status: 'round1',
          item: '各次方言所占比例（论文图 3d）',
          result: '从原图读出：上海话 62.9%，苏州话 23.1%，杭州话 7.4%。“上海话约占六成”的二手说法基本正确。',
          sources: ['wuPaper']
        },
        {
          node: 'd-tone',
          status: 'round1',
          item: '杭州话的连读变调规律',
          result: '两字组（非动宾）后字的声调随前字而定，规律表引自《杭州话音档》（1998）。原书尚未读到。',
          sources: ['hzWiki']
        },
        {
          node: 'e-interspeech',
          status: 'round1',
          item: 'Interspeech 与 ICASSP 的 CCF 等级',
          result: '2026 年版目录中两者都是 B 类（计算机图形学与多媒体）；INTERSPEECH 在 2022 年版是 C 类。所用 PDF 为第三方转存，建议组员到官网再对一次。',
          sources: ['ccf2026', 'ccf2022']
        },
        {
          node: 'e-yubao',
          status: 'round1',
          item: '语保工程的启动时间和组织单位',
          result: '教育部、国家语委，2015 年 5 月启动；一期 2019 年完成，二期 2021 年 4 月启动。',
          sources: ['yubaoNews']
        },
        {
          node: 'e-rule-consent',
          status: 'round1',
          item: '声音在法律上算不算个人信息',
          result: '算，而且是敏感个人信息：个人信息保护法第二十八条列有生物识别信息，GB/T 35273-2020 附录 B 明确列出声纹。',
          sources: ['pipl', 'gbt35273']
        },
        {
          node: 'd-path',
          status: 'pending',
          item: '学习路径表里的课程名称',
          result: '需要浙江大学人工智能专业现行培养方案原文，公开网页上没有找到可靠的全文。请组员向学院或任课老师确认。',
          sources: []
        },
        {
          node: 'e-waytoagi',
          status: 'pending',
          item: 'WaytoAGI 里有没有语音、方言相关的材料',
          result: '这一项要求组员自己阅读后写下理解，不能由 AI 代读代写。',
          sources: []
        },
        {
          node: 'c-third-lens',
          status: 'pending',
          item: '课堂上讲的第三个“观”是什么',
          result: '要对照课程课件，课件不公开，只能由组员填写。',
          sources: []
        }
      ]
    },

    glossary: [
      { id: 'g-asr', topic: 'speech', term: '语音识别（ASR）', plain: '自动语音识别（Automatic Speech Recognition）：把语音信号转写成文字的任务和技术。', analogy: '手机上的“语音输入”就是语音识别。' },
      { id: 'g-wu', topic: 'speech', term: '吴语', plain: '主要通行于上海、江苏南部和浙江的一大类汉语方言。', analogy: '一个“大家族”。' },
      { id: 'g-subdialect', topic: 'speech', term: '次方言', plain: '同一大方言区内部的地方变体，例如吴语下的上海话、苏州话、杭州话，彼此能部分互通，但语音和词汇有差异。', analogy: '吴语家族里的“兄弟姐妹”：上海话、苏州话、杭州话。' },
      { id: 'g-code-switch', topic: 'speech', term: '语码转换', plain: '说话时在两种语言或方言之间来回切换，例如一句杭州话里夹几句普通话。它会让只学过单一语言的模型混乱。', analogy: '中英夹杂地说话。' },
      { id: 'g-sandhi', topic: 'speech', term: '连读变调', plain: '字与字连读时声调发生的规律性变化；吴语里一个词的实际调形往往主要由前字决定。', analogy: '普通话“你好”里的“你”，听起来像第二声。' },
      { id: 'g-ast', topic: 'speech', term: '语音翻译（AST）', plain: '语音翻译（Automatic Speech Translation）：输入一种语言或方言的语音，直接输出另一种语言的文字。', analogy: '同声传译。' },
      { id: 'g-sample-rate', topic: 'speech', term: '采样率', plain: '每秒对声音波形采样的次数，单位赫兹（Hz）；语音识别常用 16 kHz，即每秒 16000 个采样点。', analogy: '相机连拍的速度。' },
      { id: 'g-features', topic: 'speech', term: '频谱与特征', plain: '从原始波形中提取、供模型学习的数值表示，最常见的是频谱类特征：描述每个时刻各个频率成分有多强。', analogy: '把一段音乐画成彩色条纹图。' },
      { id: 'g-fbank', topic: 'speech', term: '帧与 Fbank 特征', plain: '把波形切成约 25 毫秒的短帧，计算每帧在各频带上的能量，再按人耳听感（梅尔刻度）压缩成几十维向量，就是滤波器组特征 Fbank。', analogy: '把一段音乐按节拍切开，每拍记下低、中、高音各有多响。' },
      { id: 'g-reference', topic: 'score', term: '参考答案（人工转写）', plain: '人工逐句听写、按统一规范整理的正确转写，用作计算错误率的标准。', analogy: '老师手里的标准答案。' },
      { id: 'g-cer', topic: 'score', term: '字错误率（CER）', plain: '字错误率（Character Error Rate）：（替换 + 删除 + 插入的字数）÷ 参考答案字数；越低越好，可以超过 100%。', analogy: '听写批改：10 个字错 2 个，就是 20%。' },
      { id: 'g-edit-distance', topic: 'score', term: '编辑距离', plain: '把一个字符串改成另一个字符串，最少需要多少次替换、删除、插入操作。CER 就是用它算出来的。', analogy: '改错别字时最少要动几笔。' },
      { id: 'g-bleu', topic: 'score', term: 'BLEU', plain: '机器翻译常用的自动评分：比较译文和参考译文有多少词语片段重合，越高越好。WenetSpeech-Wu 用它评价吴语→普通话翻译。', analogy: '对照标准译文，数一数说对了几处。' },
      { id: 'g-label', topic: 'score', term: '标注', plain: '给原始数据附加的人工或自动信息，在语音识别里主要是转写文字，也可能包括说话人、方言种类、情感等。', analogy: '给题目写答案。' },
      { id: 'g-bench', topic: 'score', term: '基准（Benchmark）', plain: '公开、固定的一套测试集加评测规则，用来在相同条件下比较不同模型。', analogy: '全市统考。' },
      { id: 'g-low-resource', topic: 'score', term: '低资源', plain: '可用于训练的标注数据很少的语言或任务；方言识别是典型的低资源问题。', analogy: '题库只有薄薄几页。' },
      { id: 'g-vad', topic: 'score', term: '语音活动检测（VAD）', plain: '自动判断音频里哪些片段有人在说话，用来切掉静音和噪声，是构建数据集的第一步。', analogy: '剪辑时先把没人说话的空白剪掉。' },
      { id: 'g-pseudo', topic: 'score', term: '自动标注与伪标签', plain: '由已有模型自动生成、未经人工逐条校对的标签；常按置信度筛选后用于训练，但会把原模型的系统性错误一并带入。', analogy: '拿学长的笔记当标准答案。' },
      { id: 'g-confidence', topic: 'score', term: '置信度', plain: '模型对自己输出结果的确定程度，通常是 0 到 1 之间的分数，可用来筛选自动标注。', analogy: '“这题我有八成把握。”' },
      { id: 'g-same-source', topic: 'score', term: '同源偏差', plain: '测试集与训练数据出自同一团队、同一采集流程时，模型在这份测试集上的成绩可能偏高，不一定能代表其他来源的数据。', analogy: '用自己出的题考自己的学生。' },
      { id: 'g-nn', topic: 'learn', term: '神经网络', plain: '由多层可训练参数组成的函数，把输入逐层变换为输出；现代语音识别模型几乎都基于神经网络。', analogy: '流水线上的工人一道道加工。' },
      { id: 'g-params', topic: 'learn', term: '参数与模型大小', plain: '神经网络中通过训练学到的数值。参数量越大，模型通常越强，但训练和推理需要的显存与算力也越多。', analogy: '脑容量。' },
      { id: 'g-pretrained', topic: 'learn', term: '预训练模型（通用模型）', plain: '已经在大规模数据上训练好的模型，可以直接推理，也可以作为微调的起点。', analogy: '已经读完中学的学生。' },
      { id: 'g-inference', topic: 'learn', term: '推理', plain: '用训练好的模型处理新数据、给出结果的过程。与训练相比，推理对算力的要求低得多。', analogy: '学成之后上场答题。' },
      { id: 'g-finetune', topic: 'learn', term: '微调', plain: '在预训练模型的基础上，用目标任务的标注数据继续训练，让参数适应新任务。', analogy: '给读完中学的学生补一门“吴语课”。' },
      { id: 'g-generalize', topic: 'learn', term: '泛化', plain: '模型在训练时没见过的数据上也能表现好。训练数据分布不均时，模型对少见的次方言往往泛化较差。', analogy: '只练过上海题的学生，换成杭州题不一定会做。' },
      { id: 'g-transfer', topic: 'learn', term: '迁移', plain: '把在一个任务或语言上学到的表示和能力用到另一个任务或语言上，例如从普通话迁移到吴语。', analogy: '学会骑自行车的人，学电动车更快。' },
      { id: 'g-ssl', topic: 'learn', term: '自监督学习', plain: '自监督学习：不依赖人工标注，从数据本身构造训练目标（如遮住一段语音特征让模型预测），学到通用表示。', analogy: '做完形填空。' },
      { id: 'g-weak', topic: 'learn', term: '弱监督', plain: '弱监督：用不完全准确的现成标签（如网络视频自带的字幕）训练，靠数据规模弥补标签噪声。', analogy: '拿网上不一定对的答案来对题。' },
      { id: 'g-hybrid-parts', topic: 'arch', term: '声学模型、发音词典、语言模型', plain: '传统识别系统的三个部件：声学模型把声学特征映射到音素，发音词典规定每个词怎么读，语言模型评估词序列是否通顺。', analogy: '听写时的“耳朵、字典和语感”。' },
      { id: 'g-hybrid', topic: 'arch', term: '混合系统', plain: '把声学模型、发音词典、语言模型分别训练再组合解码的传统方法，代表工具是 Kaldi。', analogy: '分工明确的工厂流水线。' },
      { id: 'g-e2e', topic: 'arch', term: '端到端', plain: '端到端：用一个神经网络直接从声学特征输出文字，不再拆成多个独立训练的模块。', analogy: '一位厨师从备料做到装盘。' },
      { id: 'g-ctc', topic: 'arch', term: 'CTC', plain: '连接时序分类（CTC）：引入“空白”符号，让模型在不知道逐帧对齐的情况下学习语音与文字的对应关系。', analogy: '听写只交整句答案，不用标每个字的时间。' },
      { id: 'g-attention', topic: 'arch', term: '注意力（编码器-解码器）', plain: '编码器先把整段语音编码成表示，解码器逐字生成文字；生成每个字时通过注意力机制聚焦最相关的语音片段。', analogy: '边看原文边翻译。' },
      { id: 'g-streaming', topic: 'arch', term: '流式识别（Transducer）', plain: '流式识别：边接收语音边输出文字，不必等整句说完；Transducer（RNN-T）是常见的流式结构。', analogy: '直播里的实时字幕。' },
      { id: 'g-nar', topic: 'arch', term: '一次性输出（非自回归）', plain: '非自回归：一次并行生成整句输出，而不是逐字依次生成，推理更快；Paraformer 属于这一类。', analogy: '一次交整份答卷，而不是一个字一个字地报。' },
      { id: 'g-license', topic: 'open', term: '许可证', plain: '规定他人能否使用、修改、商用一项成果的条款；MIT 许可证很宽松，部分数据集只允许学术用途。', analogy: '菜谱下面的“可以商用 / 不可以商用”。' },
      { id: 'g-open-weights', topic: 'open', term: '开放权重与闭源服务', plain: '开放权重：模型参数可以下载，任何人都能在自己的电脑上运行、测试和微调。闭源服务：只能通过付费接口调用，看不到模型和训练数据。', analogy: '公开的菜谱和只能点的外卖。' },
      { id: 'g-verifiable', topic: 'open', term: '可核验', plain: '别人能拿同样的数据和方法，检查一个说法是否成立。公开基准上的成绩可以核验；只在公司内部测试集上报告的成绩，外人无法核验。', analogy: '公开阅卷，和自己批改自己报分。' },
      { id: 'g-crowdsource', topic: 'open', term: '众包采集', plain: '把录音任务拆成小份，分发给大量普通人完成，按条付费或作为平台任务、公益活动进行。', analogy: '发动全班每人录几句。' },
      { id: 'g-consent', topic: 'open', term: '单独同意', plain: '《个人信息保护法》要求处理敏感个人信息时取得个人的单独同意：针对这一项处理专门征得本人同意，一般理解为不能夹在一揽子用户协议里一并勾选。', analogy: '借你的东西要单独问你，不能写在租房合同的小字里。' },
      { id: 'g-sensitive-pi', topic: 'open', term: '敏感个人信息', plain: '一旦泄露或被滥用就容易伤害个人的信息，例如生物识别信息（含声纹）。处理这类信息需要特定目的和充分必要性，并取得单独同意。', analogy: '比普通联系方式更需要上锁保管的资料。' },
      { id: 'g-preprint', topic: 'academia', term: '预印本（arXiv）', plain: '正式发表前公开的论文版本，尚未经过同行评审；arXiv 是最常用的预印本平台。', analogy: '交稿前先贴出来的草稿。' },
      { id: 'g-peer-review', topic: 'academia', term: '同行评审与学术会议', plain: '论文发表前由同领域专家审稿的制度；学术会议是语音领域发表新成果的主要渠道。', analogy: '作文先给几位老师批改，再登上校刊。' },
      { id: 'g-ccf', topic: 'academia', term: 'CCF 目录', plain: '中国计算机学会推荐的国际学术会议和期刊目录，分 A、B、C 三类。它只是参考线索，不能代替对单篇论文的判断。', analogy: '大学排名表：可参考，但不代表每门课都好。' }
    ],

    glossaryTopics: [
      { id: 'speech', name: '声音与方言' },
      { id: 'score', name: '数据与打分' },
      { id: 'learn', name: '模型怎样学' },
      { id: 'arch', name: '识别系统的结构' },
      { id: 'open', name: '开放与规则' },
      { id: 'academia', name: '学术界怎样运转' }
    ]
  };

  DATA.sources = SOURCES;

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.MAP_DATA = DATA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
