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
    wuPaper: { label: 'Wang et al. WenetSpeech-Wu: Datasets, Benchmarks, and Models for a Unified Chinese Wu Dialect Speech Processing Ecosystem. arXiv:2601.11027, 2026-01（另据 arXiv:2608.11898 的参考文献，收录于 ACL 2026 Findings，待到 ACL Anthology 核对）', url: 'https://arxiv.org/abs/2601.11027' },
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
    tencentAsrLog: { label: '腾讯云语音识别“产品动态”页（官方文档）', url: 'https://cloud.tencent.com/document/product/1093/46797' },
    iflyHz: { label: '中华网 2022-06-29《讯飞输入法新增杭州话语音识别 启动方言传承计划》（转载财讯网，企业宣传稿性质）', url: 'https://tech.china.com/article/20220629/062022_1094856.html' },
    wuHf: { label: 'ASLP-lab/WenetSpeech-Wu（Hugging Face 数据集页，许可证标注 Apache-2.0）', url: 'https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Wu' },
    wuLicense: { label: 'ASLP-lab/WenetSpeech-Wu-Repo 的 LICENSE 文件（Apache License 2.0）', url: 'https://github.com/ASLP-lab/WenetSpeech-Wu-Repo/blob/main/LICENSE' },
    opsdPaper: { label: 'Wang et al. On-Policy Self-Distillation for Multi-Dialect ASR: Mastering Dialects, Retaining Mandarin. arXiv:2608.11898（材料所给链接为 borowiecki.dev 上的 PDF，本组核对的是 arXiv 版）', url: 'https://arxiv.org/abs/2608.11898' },
    tideHz: { label: '潮新闻 2026-03-26，高任飞《我为啥总说要“好好写”杭州话？》（作者个人观点文章，非学术文献）', url: 'https://tidenews.com.cn/tmh_news.html?id=69c48bf7e9b43e00014513ab' },
    hzYindang: { label: '鲍士杰编《杭州话音档》（现代汉语方言音库，上海教育出版社 1998）在线介绍页：发音以城区老派为准', url: 'https://pt.scribd.com/document/435781775/%E9%B2%8D%E5%A3%AB%E6%9D%B0-%E6%9D%AD%E5%B7%9E%E8%AF%9D%E9%9F%B3%E6%A1%A3' },
    zjuTuring2023: { label: '浙江大学计算机学院《2023级人工智能（图灵班）专业培养方案》PDF', url: 'http://www.cs.zju.edu.cn/_upload/article/files/c0/3d/822e162a40359a7d66b31a924347/f7924bed-0880-4ae8-b997-0f1f63ac5a78.pdf' },
    kaldiDataPrep: { label: 'Kaldi 官方文档 Data preparation（“lang”目录包含发音词典与音素集）', url: 'https://kaldi-asr.org/doc/data_prep.html' },
    wenetRuntime: { label: 'WeNet 官方文档 docs/runtime.md（U2 框架；调整 chunk_size 在延迟与准确率之间权衡）', url: 'https://github.com/wenet-e2e/wenet/blob/main/docs/runtime.md' },
    funasrOnline: { label: 'FunASR 实时语音听写服务部署文档（含 VAD、标点模型；online / offline / 2pass 三种模式）', url: 'https://github.com/modelscope/FunASR/blob/main/runtime/docs/SDK_advanced_guide_online_zh.md' },
    iflyNews2024: { label: '快科技 2024-10-24《科大讯飞：语音识别首次实现全国地级市方言全覆盖 含 288 个地市 202 种方言》', url: 'https://news.mydrivers.com/1/1009/1009919.htm' },
    iflyDialect: { label: '讯飞开放平台“方言大模型”接口文档', url: 'https://www.xfyun.cn/doc/spark/spark_slm_iat.html' },
    datatangHz: { label: '数据堂产品页《248 小时中国杭州方言语音数据_朗读（手机）》', url: 'https://www.datatang.com/dataset/30' },
    omniRepo: { label: 'facebookresearch/omnilingual-asr（GitHub，语言列表见 src/omnilingual_asr/models/wav2vec2_llama/lang_ids.py）', url: 'https://github.com/facebookresearch/omnilingual-asr' }
  };

  var DATA = {
    meta: {
      siteName: '方言里的 AI 耳朵',
      topic: '方言语音识别：让机器听懂杭州话',
      version: 'v0.6',
      group: '待填写',
      members: '待填写',
      course: '人工智能前沿与创新 · 大作业“三张活地图”',
      statement: '本组研究面向汉语方言的语音识别，聚焦吴语中的杭州话。希望帮助同学理解：一段方言录音变成文字要经过哪些环节，为什么数据比模型结构更常成为瓶颈，以及“识别方言”这件事本身需要先定义清楚。以“把一段杭州话录音转成文字”为典型任务，串起领域地图中的特征、端到端模型、微调与字错误率，生态地图中开源数据集、研究团队与企业之间的依赖关系，以及认知地图中“加数据还是换模型”的比较分析。语音合成、方言学本身的音韵研究和硬件麦克风阵列暂不展开。',
      draftNotice: '', // 页面顶部横幅；留空则不显示（v0.6 起去掉）
    },

    maps: {
      domain: {
        name: '领域地图',
        short: '领域',
        question: '这个领域有什么知识、方法和工具？它们怎样关联？以后在哪里学？',
        /* 读图说明：显示在领域地图上方，结构与生态地图相同。links 是把各类知识串起来的三条主线。 */
        guide: {
          lead: '领域地图回答一个问题：把一段杭州话录音变成文字，要用到哪些知识、方法、工具和数据，以后又去哪里系统地学。卡片沿山路由浅入深排列：山脚是任务与难点，往上是原理和方法，再往上是工具和数据，山顶是学习路径。',
          sub: '先看每类知识管什么，再沿三条主线把它们串起来',
          camps: [
            { cat: 'task', reps: ['d-task-hz', 'd-why-hard', 'd-target'] },
            { cat: 'concept', reps: ['d-cer', 'd-features', 'd-tone', 'd-ssl', 'd-e2e'] },
            { cat: 'method', reps: ['d-finetune', 'd-pseudo'] },
            { cat: 'tool', reps: ['d-whisper', 'd-funasr', 'd-kaldi', 'd-wenet'] },
            { cat: 'data', reps: ['d-wenetspeech-wu', 'd-kespeech'] },
            { cat: 'course', reps: ['d-path'] }
          ],
          linksTitle: '三条主线',
          sep: '→',
          moreLabel: '详见：',
          links: [
            { a: 'task', b: 'concept', text: '先定任务，再定尺子：典型任务决定输出写什么字（方言字还是普通话），输出规范又决定字错误率怎么算。规范不统一，分数就说明不了问题。', card: 'd-target' },
            { a: 'concept', b: 'tool', text: '从声音到文字的技术链：声波先变成声学特征，再交给模型。Kaldi 代表拆成声学模型、词典、语言模型的老路线，Whisper、FunASR、WeNet 代表一个模型直接输出文字的端到端路线。', card: 'd-e2e' },
            { a: 'data', b: 'method', text: '数据决定能力：WenetSpeech-Wu 提供吴语数据和评测基准，标注大多由自动流水线生成；同一个 Whisper-medium 用这些数据微调后，字错误率从 78.24% 降到 14.33%。', card: 'd-finetune' }
          ],
          legend: [
            ['trail', '山路：卡片由山脚到山顶、由浅入深排列'],
            ['edge', '墨线：两张卡片之间有关联，鼠标移到地点上会变红'],
            ['cross', '虚线：通往生态地图或认知地图'],
            ['quest', '朱印数字：首页主线“听懂一段杭州话”的第几步'],
            ['catseal', '方印数字：卡片所属的类别编号']
          ]
        },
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
        question: '谁掌握声音，谁掌握数据和模型，谁能检验成绩？三方势力在杭州话上怎样碰撞？',
        help: '图上三种颜色圈出三方的地盘，江水是三方共用的渠道；跨过地盘边界的线，就是势力之间的碰撞。',
        layout: 'byCategory', // 江流图上按势力分区排列（其他两张图按由浅到深）
        categories: [
          { id: 'open', name: '开源阵营', desc: '数据、模型、成绩都公开，谁都能拿来核验' },
          { id: 'commerce', name: '商业阵营', desc: '产品宣称能听懂杭州话，数据和成绩不公开' },
          { id: 'folk', name: '民间与公共', desc: '声音的来源，以及保护声音、保存方言的公共力量' },
          { id: 'river', name: '江流 · 共用渠道', desc: '不属于任何一方：三方都在这里发布、下载、发表' },
          { id: 'relation', name: '碰撞线', desc: '势力之间相遇的地方：画成江上的水流，而不是地点' }
        ],
        /* 读图说明：显示在生态地图上方。reps 是每方的代表卡片；clashes 是三处碰撞，card 指向详细说明的碰撞线。 */
        guide: {
          lead: '杭州话能不能被机器听懂，不只是技术问题，也是三方势力之间的事：民间手里有声音，开源阵营和商业阵营都想把声音变成数据和模型，而只有开源一方公开了可以检验的成绩。',
          camps: [
            { cat: 'open', reps: ['e-aslp', 'e-wenet-community', 'e-openai'] },
            { cat: 'commerce', reps: ['e-iflytek', 'e-cloud-asr', 'e-datatang'] },
            { cat: 'folk', reps: ['e-speakers', 'e-rule-consent', 'e-yubao'] }
          ],
          river: { cat: 'river', reps: ['e-hf', 'e-arxiv', 'e-interspeech', 'e-waytoagi'] },
          linksTitle: '三处碰撞',
          sub: '先看谁属于哪一方，再看三方在哪里碰撞',
          links: [
            { a: 'open', b: 'commerce', text: '谁能证明自己听懂了杭州话：商业产品早就宣称支持杭州话，但成绩不公开；开源基准公开可查，却没有杭州话测试集。开源基准给腾讯云打过分（吴语 CER 29.48%）。', card: 'e-rel-coverage' },
            { a: 'folk', b: 'open', text: '研究团队收集网上公开视频做成开源数据集，录音里的说话人多半不知情。', card: 'e-rel-data-loop' },
            { a: 'folk', b: 'commerce', text: '数据商付费请杭州人照稿朗读，企业联合媒体招募发音人；声音变成了商品，买家是谁并不公开。', card: 'e-rel-data-loop' }
          ],
          legend: [
            ['zone', '色块：一方势力的地盘'],
            ['clash', '朱色线：跨地盘的碰撞，线上写着碰撞方式'],
            ['flow', '彩色水流：碰撞线，点开看它经过哪些势力'],
            ['gate', '“关”字印：这一段要取得说话人的单独同意']
          ]
        }
      },
      cog: {
        name: '认知地图',
        short: '认知',
        question: '面对这个领域的问题，我们怎样思考、分析、实践，并持续成长？',
        /* 读图说明：显示在认知地图上方，结构与生态地图相同。 */
        guide: {
          lead: '认知地图记录本组怎样想问题：用什么角度看，拿哪些具体问题练手，接下来怎样学，以及想法被证据改变时怎样记下来。卡片沿回廊排列：从入园处的认识方法开始，经过三个分析案例和成长规划，终点在池心的认识修正。',
          sub: '先看四类思考各管什么，再看它们怎样接成一条线',
          camps: [
            { cat: 'lens', reps: ['c-system', 'c-develop', 'c-third-lens'] },
            { cat: 'case', reps: ['c-case-define', 'c-case-compare', 'c-case-boundary'] },
            { cat: 'growth', reps: ['c-routes', 'c-iao', 'c-habits'] },
            { cat: 'revision', reps: ['c-revision'] }
          ],
          linksTitle: '三条主线',
          sep: '→',
          moreLabel: '详见：',
          links: [
            { a: 'lens', b: 'case', text: '方法落到问题上：系统观提醒错误不一定来自模型，于是先定义“杭州话是方言还是口音”；发展观说明每一代方法解决了什么，于是比较“加数据还是换模型”。', card: 'c-case-define' },
            { a: 'case', b: 'revision', text: '结论要能被推翻：三个案例的判断都带着条件，“公开基准的高分能代表杭州话吗”指出了最可能被修正的地方，一份杭州话测试集就能检验。', card: 'c-case-boundary' },
            { a: 'growth', b: 'lens', text: '学习计划回到方法：三条成长路线是三种提问方式，成长习惯让每个判断留下可核查的痕迹，这本身就是系统观用在学习上。', card: 'c-habits' }
          ],
          legend: [
            ['corridor', '回廊：卡片从入园到池心排列'],
            ['edge', '墨线：两张卡片之间有关联，鼠标移到地点上会变红'],
            ['cross', '虚线：通往领域地图或生态地图'],
            ['quest', '朱印数字：首页主线“听懂一段杭州话”的第几步'],
            ['catseal', '方印数字：卡片所属的类别编号']
          ]
        },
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
        understanding: [
          '最初设想的具体任务，也是后续探索所围绕的中心话题。本项目只研究这项任务的可行性与实现路径，起步阶段不训练能投入使用的模型。'
        ],
        learned: [
          { t: '本组所说的“杭州话”指老派杭州话（方言本身），不是带杭州口音的普通话；后者留作对照。两者是难度差别很大的两个任务，理由见认知地图“杭州话是方言，还是口音？”。' },
          { t: '老派杭州话有可以对照的参考：鲍士杰编《杭州话音档》（1998）的发音以城区老派为准。', src: 'hzYindang' }
        ],
        verify: 'checked',
        level: 'unset',
        what: '这是本组用来串联三张地图的具体任务：输入几秒到几十秒的杭州话录音，输出一行文字。它看上去只是普通的语音识别（ASR），真正动手会立刻遇到三个问题：转写写成方言字还是普通话（见“输出什么字”）；有没有足够的杭州话标注数据（见 WenetSpeech-Wu）；用什么指标判断识别得好不好（见字错误率）。',
        why: '任务足够小，一个小组可以真的录几句话来测；又足够完整，能牵出数据、模型、评测、研究团队、开源平台和数据规则。',
        facts: [
          { t: '杭州话一般归入吴语太湖片杭州小片；学界通常认为它的形成受南宋迁都杭州后北方移民的影响较大。', src: 'hzWiki', src2: 'xuYue', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' },
          { t: '2026 年 1 月公开的 WenetSpeech-Wu 论文把杭州话列为其数据覆盖的八种吴语次方言之一，同时指出早期吴语语音研究大多集中在上海话。', src: 'wuPaper', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-why-hard',
        map: 'domain',
        cat: 'task',
        draft: true,
        title: '方言识别为什么难',
        oneLine: '标注数据少、连读变调复杂、书写不统一，还常与普通话混说。',
        understanding: [
          '任务需要克服的核心难点。弄清方言识别难在哪里，才能对症选择解决办法。'
        ],
        learned: [
          { t: '成对的“录音—文字”数据少，是最主要的总体瓶颈：没有足够多、覆盖不同说话人和语境的标注录音，模型就难以学会分辨发音、词汇和说话人之间的差异。WenetSpeech-Wu 发布之前，公开的吴语识别标注数据只有 MagicData-Shanghai 约 4.19 小时上海话。', src: 'wuPaper' },
          { t: '从评测角度看，词语写法不统一是最棘手的问题：同一段录音，参考答案和识别结果如果按不同写法记录，模型即使听对了也会被判为错误。这是本组根据字错误率的算法作出的判断，还没有针对杭州话的实测数据。' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-target',
        map: 'domain',
        cat: 'task',
        draft: true,
        title: '输出什么字：方言转写还是普通话翻译',
        oneLine: '同一段录音可以按方言原话转写，也可以译成普通话，这是两个不同的任务。',
        understanding: [
          '方言转写和语音翻译是两个不同的任务，选哪一个决定了要用的数据和方法。'
        ],
        learned: [
          { t: '杭州话里常被说成“有音无字”的词，多数其实有本字，只是本字难考或写法不统一；真正在字典里找不到对应汉字的只是极少数。这一判断来自一篇杭州话用字的科普文章（作者个人观点），本组还没有对照方言词典逐词核对。', src: 'tideHz' },
          { t: '因此转写前要先定用字规范，严谨查实字音与字形的对应。否则同一个词在参考答案里写法不一，评测时会被算成错误；将来如果用这些文字做训练数据，标签不一致也会干扰模型学习。' }
        ],
        verify: 'checked',
        level: 'unset',
        what: '语音识别（ASR）要求按说话人的原话逐字转写；语音翻译（AST）要求把意思译成另一种语言或方言。对方言来说两者差别很实际：写成方言字，外地读者未必看得懂；译成普通话，又丢掉了方言本身的信息。WenetSpeech-Wu 同时提供吴语转写和“吴语→普通话”翻译两种标注，并把它们作为两项独立的评测任务。',
        why: '输出格式要在比较模型之前确定。参考答案的写法不同，分数之间就没有可比性。',
        facts: [
          { t: 'WenetSpeech-Wu-Bench 把吴语 ASR（用字错误率评价）和吴语到普通话的语音翻译（用 BLEU 评价）列为两项独立任务。', src: 'wuRepo', verify: 'checked' },
          { t: 'WenetSpeech-Wu 的每条数据同时包含吴语转写、普通话翻译和置信度分数。', src: 'wuPaper', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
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
        understanding: [
          '字错误分为替换、删除、插入三种。CER 为识别结果提供了可以量化的指标，让不同模型能用同一把尺子比较。'
        ],
        learned: [
          { t: '本组的转写与评分规范：输出简体中文；暂不识别标点；数字一律写成汉字数字（如一、二、三、〇）。这是本组为评测定下的约定，不是通用标准。' },
          { t: '公开研究在算 CER 之前也会先统一文本。例如一篇多方言识别论文在评分前统一全角与半角、去掉标点和空格，方言语音按汉字转写而不是用拼音式写法。规范不同，同一份识别结果算出的 CER 就不同，所以比较分数之前要先确认规范一致。', src: 'opsdPaper' }
        ],
        verify: 'checked',
        level: 'unset',
        what: '中文识别常用字错误率（CER）评价：CER =（替换 S + 删除 D + 插入 I）÷ 参考答案字数。它基于编辑距离计算，数值越低越好；因为插入也计入，CER 可以超过 100%。这张卡片的详情里有一个计算器，可以输入两句话，逐字标出每一处错误。',
        why: '没有统一的指标，“这个模型听得懂杭州话”就只是一句感受。CER 也提醒我们：参考答案怎么写，会直接改变分数。',
        facts: [
          { t: 'WenetSpeech-Wu-Bench 的 ASR 任务用 CER 评价。', src: 'wuRepo', verify: 'checked' }
        ],
        terms: ['g-cer', 'g-edit-distance', 'g-reference'],
        links: [
          { to: 'd-target', rel: '依赖', why: '参考答案的写法决定分数' },
          { to: 'c-case-compare', rel: '依据', why: '比较分析里的数字都是 CER' }
        ],
        sources: ['wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-features',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '从声波到声学特征',
        oneLine: '把一维的声音波形切成短帧，转成机器更好处理的频谱特征。',
        understanding: [
          '把音频变成向量的基本方法：只有先用统一的方法把音频转成能做矩阵运算的数值，才能交给神经网络处理。'
        ],
        learned: [
          { t: '采样率决定每秒记录多少个气压值。按奈奎斯特采样定理，16 kHz 采样最多能表示约 8 kHz 以下的频率成分；这通常足以覆盖语音识别最有用的大部分信息，数据量又比 44.1 或 48 kHz 少得多。采样率太低会丢掉线索，比如擦音的细节可能出现在较高频段。（信号处理背景知识）' },
          { t: '在二三十毫秒这么短的时间里，发音器官的位置变化不大，可以近似看作一小段相对稳定的声音，适合做频谱分析。帧太短，频率分辨率不够；帧太长，快速变化的发音会混在一起，时间定位也会模糊。25 毫秒是两者之间的实用折中。（信号处理背景知识）' }
        ],
        verify: 'checked',
        level: 'unset',
        what: '麦克风记录的是随时间变化的气压，也就是一串数字；语音识别常用 16 kHz 采样率，即每秒 16000 个采样点。识别系统先把波形切成约 25 毫秒的帧，对每帧做频谱分析，得到“每个时刻各频率有多强”的二维图，再按人耳听感（梅尔刻度）压缩成几十维的滤波器组特征（Fbank）。也有自监督模型直接从原始波形学习特征。',
        why: '所有模型的输入都从这里开始。理解了“声音变成一张频谱图”，就能理解为什么背景噪声、采样率和录音设备都会影响识别。',
        facts: [
          { t: 'wav2vec 2.0 直接以原始波形为输入，用卷积网络学习特征，再在其上做自监督预训练。', src: 'wav2vec2', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-tone',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '声调与连读变调',
        oneLine: '字单念和在词里连着念，声调可能不同；吴语的连读变调尤其复杂。',
        understanding: [
          '识别杭州话的第一大难点。'
        ],
        learned: [
          { t: '更准确的说法是：在杭州话的两字连读里，前字的声调主导后字的实际读法；不是整个词都读成第一个字的调，声母、韵母也不由首字决定。例如非动宾结构中前字是阴平时，后字（舒声）读阴平：“西湖”的“湖”本是阳平，连读时读阴平。', src: 'hzWiki' },
          { t: '变调受词的语法结构影响：动宾结构单列一类，前字为阳平时念 21 调，如“抬轿”“赔款”，读法不同于一般非动宾词组。', src: 'hzWiki' },
          { t: '同一个词单念和放进句子里连读，声调表现也可能不同，修改材料举的例子是“西湖”与“我到西湖”。这个例子本组还没有找到出处。', pending: true },
          { t: '三个字以上通常作为一个更长的连读调组处理，而不是把每两个相邻字孤立地套规则：开头的调类影响后续变调链，语法结构、停顿和重音也会改变分组，中间有明显词界或停顿时往往拆成两个调组。可以先理解成“首字带头、组内接续”，而不是只看首字就能机械推出每个字。这一条是对方言学一般规律的整理，还要对照《杭州话音档》原书核实。', pending: true },
          { t: '《杭州话音档》（鲍士杰编，1998）的发音以城区老派为准；修改材料称其目录专列“变调”一节，本组看到的在线介绍页没有显示目录，待借阅原书核对。', src: 'hzYindang', pending: true }
        ],
        verify: 'checked',
        level: 'unset',
        what: '普通话“你好”里的“你”连读时读得接近阳平，这就是连读变调。吴语的变调规则比普通话复杂得多：一个两字词实际怎么念，往往主要由前字的声调决定。对识别模型而言，同一个字在不同词里的声学表现不同，需要覆盖更多搭配的真实语音数据才能学会。',
        why: '这是方言在声学层面与普通话不同的典型例子，解释了为什么只用普通话训练的模型直接迁移到方言效果差。',
        facts: [
          { t: 'WenetSpeech-Wu 论文引用 Rose (2015) 指出吴语在连续语流中有高度复杂的连读变调系统。', src: 'wuPaper', verify: 'checked' },
          { t: '杭州话有 7 个单字调。两个字连着念时，非动宾结构的词，后字实际读什么调主要由前字的声调决定（例如前字是阴平，后字读阴平或阴入）；动宾结构另有规律。', src: 'hzWiki', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        views: ['这和“第一个字决定整个词怎么念”的概括大体相符。不过依据是维基百科对《杭州话音档》的转述，原书本组还没读到。'],
        terms: ['g-sandhi'],
        links: [
          { to: 'd-why-hard', rel: '属于', why: '方言识别困难的声学来源之一' },
          { to: 'd-finetune', rel: '需要', why: '要学会变调，需要用真实方言数据微调' }
        ],
        sources: ['wuPaper', 'hzWiki'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-whisper',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'Whisper：大规模弱监督训练的通用识别模型',
        oneLine: 'OpenAI 开源的多语种识别模型，用 68 万小时网络音频弱监督训练。',
        understanding: [
          '语音识别模型的基础框架之一。选择合适大小的模型继续训练，可以得到第一版杭州话模型；这属于未来路线，本项目起步阶段不做训练。'
        ],
        verify: 'checked',
        level: 'unset',
        what: 'Whisper 是一个注意力编码器—解码器模型，训练数据来自网络上大量“音频 + 字幕”对，覆盖近百种语言；这些字幕并不保证准确，所以叫弱监督。代码和权重以 MIT 许可证开源，提供从 tiny 到 large 多种参数规模：小模型在普通电脑上就能推理，大模型更准但需要显卡。它常被用作方言微调的起点。',
        why: '它是“大规模通用模型”的代表，在本组的比较中充当基线：未经吴语微调时效果很差，微调后大幅改善。',
        facts: [
          { t: 'Whisper 论文使用 68 万小时多语种、多任务的弱监督数据训练。', src: 'whisperPaper', verify: 'checked' },
          { t: 'Whisper 的代码和模型权重以 MIT 许可证发布。', src: 'whisperRepo', verify: 'checked' },
          { t: '官方语言列表含 zh 与 yue，不含吴语。', src: 'whisperRepo', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：删去与训练条件有关的问题（本项目不做训练）' }
        ]
      },
      {
        id: 'd-funasr',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'FunASR 与 Fun-ASR：通义实验室的开源识别工具与模型',
        oneLine: '通义实验室的开源工具包和模型家族，官方说明支持吴语等 7 种方言。',
        understanding: [
          '国内开源的语音识别工具包与模型，官方说明支持吴语等方言。将来可以在它的基础上用杭州话数据微调，提高识别准确率；这属于未来路线，本项目起步阶段不做训练。'
        ],
        learned: [
          { t: '一篇多方言识别论文评测了 Fun-ASR-Nano-2512：它在公开方言测试集上的宏平均 CER 为 18.43%。这个平均值把 WenetSpeech-Yue（长句、短句）、WenetSpeech-Chuan（易、难）和 WenetSpeech-Wu 五个测试子集等权平均；论文没有单独列出 Fun-ASR 在 WenetSpeech-Wu 上的分数，所以 18.43% 不能当作它的吴语成绩。', src: 'opsdPaper' },
          { t: 'WenetSpeech-Wu 自己的排行表也没有收录 Fun-ASR-Nano，两者在同一吴语测试集上的直接对比仍然缺失。', src: 'wuRepo' }
        ],
        verify: 'checked',
        level: 'unset',
        what: 'FunASR 是一个开源语音识别工具包，提供 Paraformer 等预训练模型以及部署服务。Fun-ASR 是 2025 年 12 月发布的端到端识别模型家族，其中 Fun-ASR-Nano-2512 的说明写明支持 7 种中文方言（含吴语）和 26 种地域口音。',
        why: '它代表“国内企业开源、面向中文与方言”的路线。值得注意的是，它的口音列表里有“杭州”，这引出了“杭州话是方言还是口音”的问题。',
        facts: [
          { t: 'Fun-ASR-Nano-2512 支持中文、英文、日文；中文包含 7 种方言（吴语、粤语、闽语、客家话、赣语、湘语、晋语）及 26 种地域口音，口音列表中包括“杭州”。', src: 'funAsr', verify: 'checked' },
          { t: '在 WenetSpeech-Wu-Bench ASR 测试集上，Paraformer 的 CER 为 64.92%，SenseVoice-small 为 46.85%。', src: 'wuRepo', verify: 'checked' }
        ],
        views: ['Fun-ASR 官方称在中文方言测试集上效果有明显优势，这是开发方的说法，本组未独立验证。'],
        terms: ['g-pretrained', 'g-e2e', 'g-nar'],
        links: [
          { to: 'e-hf', rel: '分发', why: '模型托管在 Hugging Face（国内另有魔搭社区）' },
          { to: 'c-case-define', rel: '引出', why: '“杭州”被列为口音而不是方言' }
        ],
        sources: ['funAsr', 'funAsrKit', 'paraformer', 'wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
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
        understanding: [
          '让支持多种语言的基础模型用杭州话语料继续训练，提高对杭州话的识别准确率，也就是通过专门化提升已有模型在这一子任务上的能力，实现更低的 CER。这是背景知识与未来路线，本项目起步阶段不做微调。'
        ],
        verify: 'checked',
        level: 'unset',
        what: '微调是在已经预训练好的模型上，用目标领域的标注数据继续训练，让模型参数适应新任务。WenetSpeech-Wu 团队公布的排行表给出了清楚的对照：在同一个吴语测试集上，原版 Whisper-medium 的 CER 为 78.24%，用吴语数据微调后的 Whisper-medium-Wu 为 14.33%。模型结构没有变，变的是训练数据。',
        why: '这是领域地图通向生态地图（数据由谁提供）和认知地图（加数据还是换模型）的关键节点。',
        facts: [
          { t: 'WenetSpeech-Wu-Bench ASR 测试集上的 CER：Whisper-medium 78.24%，Paraformer 64.92%，SenseVoice-small 46.85%，Qwen3-ASR 29.31%，腾讯云 ASR 29.48%，Gemini-2.5-pro 89.99%，Whisper-medium-Wu 14.33%，Step-Audio2-Wu-ASR 12.85%。', src: 'wuRepo', verify: 'checked' },
          { t: '该测试集包含上海话、苏州话以及与普通话混说的语音，共 9.75 小时。', src: 'wuRepo', verify: 'checked' }
        ],
        views: ['排行表由数据集作者发布，测试集与训练数据出自同一团队的采集流程，存在“同源”带来的偏差可能。这是本组的推断，未经验证。'],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：删去与训练条件有关的问题（本项目不做训练）' }
        ]
      },
      {
        id: 'd-wenetspeech-wu',
        map: 'domain',
        cat: 'data',
        draft: true,
        title: 'WenetSpeech-Wu：吴语语音数据集与评测基准',
        oneLine: '约 8000 小时、八种吴语次方言的开源语音数据，以及首个公开的吴语评测基准。',
        understanding: [
          '通过阅读这张卡片，我了解到，WenetSpeech-Wu 是一个面向吴语语音处理的大规模开源数据集，包含上海话、苏州话、杭州话等八种吴语次方言，累计约 8000 小时的语音数据。它不仅提供语音录音和文字转写，还包含说话人属性、情感、方言类别和音频质量等多种信息。',
          '我觉得这个数据集比较重要的一点是，它不只是为语音识别提供了更多训练材料，还建立了相应的评测基准，让不同模型可以在相对统一的条件下进行比较。对于杭州话这样的方言来说，过去公开的语音数据和研究资源相对有限，因此这样的大规模数据集能够为后续研究提供很好的基础。',
          '另外，我注意到，数据集中仍有一部分录音无法准确判断属于哪一种吴语次方言。这也说明，方言语音识别不仅需要大量录音，还需要可靠的方言分类和文字标注。数据规模很重要，但数据的准确性和多样性同样值得关注。'
        ],
        learned: [
          { t: '论文图 3(d) 给出八种已识别吴语次方言的分布：上海话 62.9%，苏州话 23.1%，杭州话 7.4%，嘉兴话 4.0%，宁波话 1.2%，绍兴话 1.0%，温州话 0.3%，台州话 0.1%；另有约 37% 的录音无法可靠归属到具体次方言，标为 Unknown。', src: 'wuPaper' },
          { t: '论文正文没有说明图 3(d) 的百分比是按录音时长还是按录音条数统计的。因此不能用 8000 小时乘以 7.4% 得出“约 592 小时杭州话”；先排除 37% 的 Unknown 再算出的约 370 小时，也只是建立在“按时长统计”这一假设上的估算，不是论文公布的数字。目前最准确的说法是：杭州话占已识别次方言样本的 7.4%，具体时长要看原始数据统计。', src: 'wuPaper' },
          { t: 'Hugging Face 数据集页面标注的许可证为 Apache-2.0，官方 GitHub 仓库也附 Apache-2.0 许可证。Apache-2.0 是较宽松的开源许可证，通常允许使用、修改、分发和商用，但要保留版权和许可声明。所以用于一般的课程学习、语音识别实验和学术研究是有依据的。', src: 'wuHf', src2: 'wuLicense' },
          { t: '不过，数据集里的录音来自网络上的不同原始音频，不能仅凭仓库许可证就认定每段原始录音的版权都已解决；如果涉及公开传播、商业使用或二次分发，还要核实具体音频的来源和使用条件。另外，本组 2026-11-29 核对时，Hugging Face 上该数据集仓库只有说明文件、页面显示数据集为空，实际下载方式待核实。', src: 'wuHf', pending: true }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-kespeech',
        map: 'domain',
        cat: 'data',
        draft: true,
        title: 'KeSpeech：官话次方言数据集（不含吴语）',
        oneLine: '约 1542 小时、八种官话次方言的数据集，不包含吴语。',
        understanding: [
          '通过阅读这张卡片，我了解到，KeSpeech 是一个主要用于普通话及不同地区官话次方言研究的语音数据集，收集了来自多个城市的大量语音，并且包含说话人和方言等相关标注。它的价值在于，可以帮助研究人员了解不同地区的人在说普通话时，发音和表达习惯有哪些差异，从而提高语音识别模型对不同口音的适应能力。',
          '我觉得这张卡片比较值得注意的一点是，虽然 KeSpeech 收集了八种官话次方言的数据，但它并不代表包含了所有地方语言。比如吴语和官话属于不同的语言分支，不能因为它们都来自中国不同地区，就认为可以互相替代。这也提醒我们，在选择人工智能训练数据时，不能只看数据量，还要关注数据具体覆盖了哪些语言、方言和使用场景。'
        ],
        learned: [
          { t: '没有证据表明 KeSpeech 专门收录了带杭州口音的普通话。它覆盖的八种次方言都属于官话（北京、西南、中原、东北、兰银、江淮、冀鲁、胶辽），论文列出的采集城市里没有杭州。', src: 'kespeech' },
          { t: 'KeSpeech 第二阶段确实收集了普通话录音，但来自第一阶段的同一批说话人，而这些说话人是按上述城市挑选的；论文也没有口音标注，所以无法确认其中是否有杭州口音的普通话。', src: 'kespeech' }
        ],
        verify: 'checked',
        level: 'unset',
        what: 'KeSpeech 发表于 NeurIPS 2021 数据集与基准赛道，包含 27237 位说话人、34 个城市的普通话及八种次方言录音，带有转写、说话人和次方言标签，可免费用于学术研究。需要注意：它的“方言”都属于官话，例如西南官话、东北官话，与吴语不属于同一大类。',
        why: '名字里有“方言”，容易让人误以为数据已经有了。它提醒我们：先看清数据覆盖什么，再判断能否用于自己的任务。',
        facts: [
          { t: 'KeSpeech：约 1542 小时，27237 位说话人，34 个城市，普通话加八种官话次方言。', src: 'kespeech', verify: 'checked' }
        ],
        terms: ['g-subdialect', 'g-label'],
        links: [
          { to: 'c-case-boundary', rel: '例证', why: '“有方言数据”不等于“有我要的方言数据”' },
          { to: 'd-wenetspeech-wu', rel: '对照', why: '一个覆盖官话次方言，一个覆盖吴语' }
        ],
        sources: ['kespeech'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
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
        understanding: [
          '通过阅读这张卡片，我对语音人工智能方向的学习路径有了更清晰的认识。想要完成一个语音识别模型，并不是只学习人工智能算法就够了，还需要数学基础、编程能力、信号处理知识以及机器学习和深度学习等方面的知识。',
          '我觉得这张卡片比较有价值的地方是，它没有把学习停留在课程和理论上，而是进一步对应到了实际任务。例如，学习 Python 后可以尝试读取和处理音频文件，学习机器学习和深度学习后可以尝试训练语音识别模型，再通过实际数据测试模型的识别效果。',
          '这也让我认识到，学习一个专业方向需要循序渐进，先打好基础，再逐步接触专业知识，最后通过项目实践检验自己的学习成果。相比单纯记住课程名称，我认为能够把学到的知识真正应用到一个完整项目中更加重要。'
        ],
        learned: [
          { t: '浙江大学计算机学院公布的人工智能（图灵班）专业培养方案中，专业课分为核心课程群，以及智能感知、人工智能系统、设计智能课程群。与本题相关、在方案中可见的课程有人工智能引论、机器学习、自然语言处理导论、人工智能实践等。', src: 'zjuTuring2023' },
          { t: '信号处理（采样、滤波、频域分析）是学习语音信号处理的基础，常见课程名是《信号与系统》《数字信号处理》；但本组检索到的图灵班培养方案文本里没有看到这两门课，信号处理由哪门课承担仍待核实。', src: 'zjuTuring2023', pending: true },
          { t: '序列建模研究有先后顺序的数据，例如连续的语音帧和文字序列，常见模型有循环神经网络和 Transformer，属于机器学习、深度学习和自然语言处理的内容。培养方案只列课程名，具体由哪门课讲授，要查对应年级的正式培养方案和课程教学大纲，必要时向任课老师确认；图灵班方案也不一定等同于普通人工智能专业的方案。', pending: true }
        ],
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
        terms: ['g-nn', 'g-finetune', 'g-fbank'],
        links: [
          { to: 'c-iao', rel: '规划', why: '把路径落实到个人计划' },
          { to: 'c-routes', rel: '对照', why: '三条成长路线各自侧重哪几行' }
        ],
        sources: ['assignment'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-ssl',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '自监督预训练：先从无标注语音中学表示',
        oneLine: '先用大量无标注语音学“听”，再用少量标注数据学“写”。',
        understanding: [
          '通过阅读这张卡片，我了解到，自监督预训练主要解决的是语音数据很多，但人工标注成本较高的问题。传统语音识别模型往往需要大量带有文字标注的语音数据，而自监督学习可以先利用没有标注的录音，让模型通过预测被遮挡部分对应的语音表示等方式，自己学习声音中的规律和特征。',
          '我觉得这种方法比较有价值的地方在于，它可以充分利用原本没有标注的语音资源，减少对人工标注数据的依赖。例如，可以先用大量普通话录音预训练模型，再用少量杭州话的标注数据微调，使它逐渐适应杭州话的发音特点（这是一种可能的路线，本项目起步阶段不做训练）。',
          '这也让我认识到，人工智能模型的训练不一定每一步都需要人工提供标准答案。通过合适的训练任务，模型也能够先从数据本身学习有用的信息，再将这些知识应用到具体任务中。'
        ],
        learned: [
          { t: '普通话预训练模型可以为杭州话识别提供一定帮助，但不能认为它能直接识别杭州话。两者共有元音、辅音、音节和声调等基础声学特征，模型在普通话里学到的这部分特征可能对杭州话也有用；但杭州话属于吴语，在发音、声调、语音系统和词汇上与普通话有差异，这部分仍需要进一步训练和调整。', src: 'wav2vec2' },
          { t: '常见的迁移路线是：先用没有文字标注的杭州话录音继续做自监督预训练，让模型学习杭州话自身的声音特点，再用少量带标注的杭州话录音微调。目前没有找到普通话预训练模型迁移到杭州话的直接实验数据，能保留多少效果无法确定。' },
          { t: '如果将来要验证，可以比较三种做法在同一测试集上的 CER：用少量杭州话数据从头训练、用普通话预训练模型直接微调、先用无标注杭州话继续预训练再微调。这是未来路线，本项目起步阶段不做训练。' }
        ],
        verify: 'checked',
        level: 'unset',
        what: '有文字标注的语音成本高，没有标注的录音却大量存在。自监督预训练让模型在海量无标注语音上做类似“完形填空”的任务（遮住一段语音特征，让模型预测），学到通用的语音表示，再用少量标注数据微调。wav2vec 2.0 论文报告，只用很少的标注数据也能得到可用的识别效果。',
        why: '方言恰好是“录音不少、标注很少”的典型，这条路线是低资源方言识别的主要希望之一。',
        facts: [
          { t: 'wav2vec 2.0 论文报告：在 LibriSpeech 上只用 10 分钟标注数据配合大规模无标注预训练，也能得到可用的识别结果。', src: 'wav2vec2', verify: 'checked' }
        ],
        terms: ['g-ssl', 'g-pretrained', 'g-transfer', 'g-low-resource'],
        links: [
          { to: 'd-finetune', rel: '前提', why: '预训练之后才谈得上微调' },
          { to: 'd-features', rel: '替代', why: '可以绕过手工特征' }
        ],
        sources: ['wav2vec2'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-e2e',
        map: 'domain',
        cat: 'concept',
        draft: true,
        title: '端到端识别：CTC、注意力与 Transducer',
        oneLine: '用一个神经网络直接把声学特征序列映射为文字，不再拆成多个手工模块。',
        understanding: [
          '通过阅读这张卡片，我了解到，端到端语音识别的一个重要特点是，可以直接将输入的语音特征转换成文字，不再像传统混合系统那样，需要分别建立声学模型、发音词典和语言模型，再将它们组合起来。',
          '目前比较常见的三种实现方式是 CTC、注意力机制和 Transducer。它们的主要区别在于处理语音和文字之间对应关系的方式不同：CTC 通过引入空白符号来解决语音帧与文字之间的对齐问题；注意力机制让模型在生成文字时关注相关的语音信息；Transducer 则结合了语音输入和已经生成的文字信息，可以实现逐步输出。',
          '我觉得这三种方法各有特点，并不是简单地用新技术替代旧技术。例如，CTC 结构相对简单，适合作为语音识别的基础方案；注意力机制具有较强的序列建模能力；Transducer 则比较适合需要实时输出文字的语音识别场景。这也让我认识到，在实际选择模型时，除了考虑识别准确率，还需要考虑数据量、训练难度和是否需要实时识别等因素。'
        ],
        learned: [
          { t: '对杭州话这样的低资源方言，不能简单认定某一种方法一定最好，要结合数据量、训练条件和使用需求来选。CTC 结构简单，不需要人工逐帧标注语音与文字的对应关系，训练和推理都较方便。', src: 'ctc' },
          { t: '注意力机制利用语音上下文逐步生成结果，序列建模能力强，但对训练数据和模型配置要求较高；Transducer（RNN-T）结合语音输入和已生成的文字逐步输出，适合实时识别，但结构和训练更复杂。', src: 'las', src2: 'rnnt' },
          { t: '据此的初步判断（推断，没有杭州话上的直接实验）：数据少时可先以 CTC 结合预训练模型建立基础方案，再比较注意力模型和 Transducer 在同一测试集上的 CER；需要实时转写时再重点考虑 Transducer。这属于未来路线，本项目起步阶段不做训练。' }
        ],
        verify: 'checked',
        level: 'unset',
        what: '传统混合系统把识别拆成声学模型、发音词典和语言模型，分别训练再组合。端到端系统用一个网络直接输出文字，主要有三种训练方式：CTC 引入“空白”符号，自动学习语音帧与文字的对齐；注意力编码器—解码器（如 LAS）像机器翻译一样逐字生成；Transducer（RNN-T）结合两者，适合边说边出字的流式识别。',
        why: '端到端最重要的变化之一是不再需要人工编写发音词典。对没有标准拼音方案的方言，这降低了门槛，代价是更依赖成对的“录音—文字”数据。',
        facts: [
          { t: 'CTC 由 Graves 等人于 2006 年提出，用于在不知道逐帧对齐的情况下训练序列标注模型。', src: 'ctc', verify: 'checked' },
          { t: 'Paraformer 是非自回归的端到端模型，一次并行输出整句，论文报告其在保持精度的同时显著加快推理。', src: 'paraformer', verify: 'checked' }
        ],
        views: ['“不需要发音词典对方言更友好”是本组根据端到端原理作出的推断，尚未找到专门论证该点的文献。'],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-pseudo',
        map: 'domain',
        cat: 'method',
        draft: true,
        title: '自动标注流水线与伪标签',
        oneLine: '先用已有模型给海量录音自动转写，再按置信度筛选，作为训练数据。',
        understanding: [
          '通过阅读这张卡片，我了解到，自动标注流水线主要是为了解决语音数据人工转写成本太高的问题。面对大量没有文字标注的录音，我们可以先利用已有的语音识别模型自动生成文字，再根据模型给出的置信度和语音质量筛选数据，最后将比较可靠的结果作为训练集使用。',
          '我觉得这种方法比较实用，因为它可以减少人工逐条转写的工作量，让原本没有标注的录音也有机会被利用起来。不过，自动生成的文字并不一定完全正确，如果模型把某个词识别错了，而这些错误又直接进入训练集，就可能影响后续模型的学习效果。因此，自动标注不能只追求数据数量，还需要关注标注质量，并通过抽样人工检查等方式及时发现问题。',
          '这也让我认识到，人工智能模型不仅可以帮助我们完成任务，还可以参与数据集的构建，但在使用模型生成的数据时，仍然需要对结果进行筛选和验证。'
        ],
        learned: [
          { t: '伪标签里的系统性错误可能被后续模型继承。示例（非真实数据）：一段杭州话录音的真实内容是“今天吃饭了吗”，被自动转写成“今天吃饭了嘛”；如果这条错误转写未经检查就进入训练集，类似错误一多，后续模型就会把错误的文字和这种发音联系起来，形成错误传播。' },
          { t: 'WenetSpeech-Wu 用多种办法降低这种风险：先用 880 小时人工标注的吴语数据微调出两个标注模型（Tele-CTC-FT、Step-Audio2-FT），再与 Dolphin、TeleASR 共四个系统分别转写，用 ROVER 算法按网格搜索得到的权重融合，输出最终文字和置信度；整体只保留置信度高于 0.55 的语句。', src: 'wuPaper' },
          { t: '它还按任务划分数据质量等级：识别任务的普通质量子集（置信度高于 0.6，约 7388 小时）用于大规模预训练，高质量子集（置信度高于 0.85，约 795 小时）用于更严格的监督微调。', src: 'wuPaper' },
          { t: '这些方法能降低但不能消除错误：如果几个模型对某种方言有相似的偏差，它们仍可能一起给出错误答案。论文在局限部分也承认，自动或半自动标注仍可能含有噪声。所以还需要人工抽样检查、不同模型交叉验证和独立测试集评估。', src: 'wuPaper' }
        ],
        verify: 'checked',
        level: 'unset',
        what: '人工逐句转写 8000 小时方言几乎不可能。WenetSpeech-Wu 的做法是：从多个领域收集公开的吴语音频，用语音活动检测（VAD）切分出有人声的片段，用音质指标过滤，再用多个识别系统自动转写并给出置信度。这类由模型生成、未经逐条人工校对的标签称为伪标签。',
        why: '它揭示了一个容易忽略的循环：训练数据里的“答案”本身是模型写的。这会影响我们怎样理解排行表上的数字。',
        facts: [
          { t: 'WenetSpeech-Wu 的构建流程包括元数据过滤、基于 WebRTC VAD 的切分、基于 DNSMOS 与信噪比的质量过滤以及自动转写。', src: 'wuPaper', verify: 'checked' },
          { t: '论文在局限部分自述：许多标注由自动或半自动流水线生成；约 37% 的录音无法可靠归属到具体次方言，被标为 Unknown。', src: 'wuPaper', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-kaldi',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'Kaldi 与传统混合系统',
        oneLine: '2011 年起广泛使用的开源识别工具包，代表“声学模型 + 词典 + 语言模型”的路线。',
        understanding: [
          '通过阅读这张卡片，我了解到，Kaldi 是一个比较经典的开源语音识别工具，它采用传统的混合系统思路，将语音识别拆分成声学模型、发音词典和语言模型等部分，再将这些模块组合起来完成识别任务。',
          '我觉得这种方法比较有特点的一点是，每个模块都有相对明确的作用。例如，声学模型负责分析语音信号与发音之间的关系，发音词典负责建立词语和发音之间的对应关系，语言模型则帮助判断词语组合是否合理。这样拆分之后，我们可以分别调整不同模块，也更容易理解模型出现错误的原因。',
          '不过，这种方法也有一定的局限性。对于杭州话这样的方言，如果缺少现成的发音词典，就需要投入额外的工作整理方言词汇和发音规则。相比之下，端到端识别减少了对人工发音词典的依赖。因此，我认为学习 Kaldi 不只是了解一种传统技术，也有助于我们理解现代端到端语音识别为什么会出现，以及它主要改进了传统方法中的哪些问题。'
        ],
        learned: [
          { t: '发音词典是从零搭建杭州话混合系统的重要前期难点，但不一定是唯一或最难的部分。Kaldi 的数据准备分“数据”和“语言”两部分，语言部分就包括发音词典和音素集，系统要靠它把文字转换成音素序列。', src: 'kaldiDataPrep' },
          { t: '对杭州话，编词典有三个难点：一是不能直接套用普通话拼音，要先建立适合杭州话的音素标注体系；二是同一个词可能有不同读音，还受地区和说话人习惯影响，要尽量收集；三是即使用工具生成初稿，也需要熟悉杭州话的人逐条核对。' },
          { t: '除了词典，声学模型需要足够的杭州话录音，语言模型需要杭州话文本语料。所以比较合理的顺序是：先定统一的音素标注体系，再整理常用词及其读音，同时准备配套的录音和文字语料。（修改材料还提到“吴语语音识别研究中的方言词典构建案例”，本组尚未找到具体出处。）', pending: true }
        ],
        verify: 'checked',
        level: 'unset',
        what: 'Kaldi 把识别拆成声学模型、发音词典、语言模型和解码图，各部分可以单独改进。在端到端模型普及之前，它是学术界和工业界最常用的开源识别工具之一。今天学习它的主要意义，在于理解语音识别问题是怎样被拆解的。',
        why: '发展观的起点：后来的端到端路线，解决的正是混合系统“模块多、依赖词典、需要逐帧对齐”的麻烦。',
        facts: [
          { t: 'Kaldi 论文《The Kaldi Speech Recognition Toolkit》发表于 IEEE ASRU 2011 研讨会（2011 年 12 月，美国夏威夷），第一作者是 Daniel Povey，共 13 位作者。', src: 'kaldiPaper', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-09，待组员复核）' }
        ],
        terms: ['g-hybrid', 'g-hybrid-parts'],
        links: [
          { to: 'd-e2e', rel: '被取代', why: '端到端路线解决了它的部分问题' },
          { to: 'c-develop', rel: '分析', why: '发展观案例' }
        ],
        sources: ['kaldiPaper', 'kaldi'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      {
        id: 'd-wenet',
        map: 'domain',
        cat: 'tool',
        draft: true,
        title: 'WeNet：面向生产部署的端到端工具包',
        oneLine: '强调“落地”的端到端识别工具包，同一个模型支持流式与非流式识别。',
        understanding: [
          '通过阅读这张卡片，我了解到，WeNet 不仅是一个用于研究语音识别算法的工具包，也比较重视模型训练完成后的实际部署。它的一个重要特点是，同一个模型可以支持流式和非流式两种识别方式。',
          '流式识别可以理解为边接收语音边输出文字，适合语音助手、实时字幕等需要及时反馈的场景；非流式识别则通常是在接收到一段完整语音后再进行识别，适合录音转文字等对实时性要求不高的任务。',
          '我觉得 WeNet 比较有价值的一点是，它不仅关注识别准确率，还考虑了实际应用中的延迟、模型运行效率和部署成本。因为一个模型即使识别准确率很高，如果运行速度太慢、占用资源太多，也不一定适合真正投入使用。',
          '这也让我认识到，人工智能模型从实验室走向实际应用，不仅需要考虑模型本身的性能，还需要考虑运行环境和用户体验。评价一个语音识别系统，不能只看它识别得准不准，还要看它能不能稳定、高效地完成实际任务。'
        ],
        learned: [
          { t: 'WeNet 更侧重端到端识别模型本身的统一运行与部署：它用 U2 统一两遍识别框架，让同一个模型支持流式和非流式识别，开发者可以通过调整音频分块大小（chunk_size），在识别延迟和准确率之间权衡。', src: 'wenetRuntime' },
          { t: 'FunASR 更侧重整合多种语音处理能力：除了识别，还有语音活动检测（VAD）、标点预测和说话人相关处理；部署上提供实时（online）、非实时一句话（offline）和两者协同的两遍识别（2pass）三种模式，两遍识别先实时输出初步结果，句尾再用高精度模型修正。', src: 'funasrOnline', src2: 'funAsrKit' },
          { t: '据此的初步取舍（推断）：主要需求是实时识别时可以先研究 WeNet；还需要组合 VAD、标点恢复等功能时可以重点看 FunASR。两者并不对立，实际效果还受模型大小、硬件、并发数和运行环境影响，真正选择时要按准确率、延迟、硬件资源、并发能力和开发成本实际测试。' }
        ],
        verify: 'checked',
        level: 'unset',
        what: 'WeNet 的设计原则是“生产优先”：从训练到在手机、服务器上部署提供完整方案。它采用 CTC 与注意力解码相结合的统一模型，同一个模型既能边说边出字（流式），也能整句识别（非流式）。WenetSpeech-Wu 发布的 Conformer-U2pp-Wu 模型就属于这一体系。',
        why: '它代表工程路线关心的问题：不只是准确率，还有延迟、模型体积和部署成本。',
        facts: [
          { t: 'WeNet 论文题为“面向生产的流式与非流式端到端语音识别工具包”。', src: 'wenet', verify: 'checked' },
          { t: 'WenetSpeech-Wu 发布的 Conformer-U2pp-Wu 从零开始用吴语数据训练，在其基准 ASR 测试集上 CER 为 15.14%。', src: 'wuRepo', verify: 'checked' }
        ],
        terms: ['g-streaming', 'g-ctc', 'g-attention', 'g-e2e'],
        links: [
          { to: 'd-e2e', rel: '实现', why: '实现了 CTC/注意力统一模型' },
          { to: 'e-aslp', rel: '合作开发', why: '与该团队关系密切（具体分工待核实）' }
        ],
        sources: ['wenet', 'wenetRepo', 'wuRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新' }
        ]
      },
      /* ====================== 生态地图（水） · 由浅到深 ====================== */
      {
        id: 'e-cloud-asr',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'commerce',
        draft: false,
        title: '腾讯云语音识别',
        oneLine: '闭源云接口，2021 年起列出杭州话；在公开的吴语基准上测得 CER 约 29%。',
        understanding: [
          '腾讯云是三方碰撞最清楚的一个点：产品说明里列着杭州话，又被开源基准测过一次（吴语 CER 29.48%）。这个分数说明商业服务并非不能比较，也说明比较的范围有多窄：测的是上海话、苏州话，不是杭州话。',
          '闭源服务被开源基准“检查”，是开源一方能对商业一方施加的最直接的影响。'
        ],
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
          { to: 'e-aslp', rel: '被评测', why: '吴语基准给它打了分：开源阵营评测商业阵营' },
          { to: 'e-iflytek', rel: '竞争', why: '都在产品说明里列出了杭州话（竞争关系是推断）', inferred: true },
          { to: 'e-rel-coverage', rel: '碰撞', why: '杭州话“被听见”的商业一侧' }
        ],
        sources: ['wuRepo', 'tencentAsrLog'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.4', note: '从“商用云服务”泛称改为具体的腾讯云；补充其杭州话支持' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-openai',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'open',
        draft: false,
        title: 'OpenAI（Whisper）',
        oneLine: '发布 Whisper 并以 MIT 许可证开源权重，使它成为许多方言微调工作的起点。',
        understanding: [
          'OpenAI 本身不做吴语，却成了吴语模型的起点：Whisper 开放了权重，学术团队才能在它上面微调出 Whisper-medium-Wu，字错误率从 78.24% 降到 14.33%。',
          '这说明“开放”在生态里起什么作用：一家机构放出来的东西，决定了别人能从哪一步起步。它并不关心杭州话，但杭州话的研究可以借它的力。'
        ],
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
        ],
        sources: ['whisperPaper', 'whisperRepo'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.4', note: '归入“开源阵营”' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-rule-consent',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'folk',
        draft: false,
        title: '个人信息保护规则：声纹与单独同意',
        oneLine: '规则不是一股势力，而是每一条采集录音的线上都要过的“关”：声纹属于敏感个人信息。',
        understanding: [
          '规则不是一股势力：它不采集、不训练、不发布，却决定了其余三方能用什么方式拿到声音。把它画成每条采集线上的“关”，是因为它真正起作用的时刻，是声音离开说话人的那一刻。',
          '我们由此得到的判断是：一批录音能不能用，不由用途是否正当决定，而由那一刻说清了什么、对方同意了什么决定。'
        ],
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
          { v: 'v0.4', note: '从单独的命题改为采集关系线上的“关卡”' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-hf',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'river',
        draft: false,
        title: 'Hugging Face：国际模型与数据集托管平台',
        oneLine: '托管模型与数据集的国际开源平台，WenetSpeech-Wu 的基准和模型都放在这里。',
        understanding: [
          'Hugging Face 是开源阵营的码头：数据、基准、模型都在这里上岸，再被别人取走。它让“可核验”成为可能，谁都能下载同一份测试集来测。',
          '但码头也是单点：核对时 WenetSpeech-Wu 的数据集仓库只有说明文件，国内访问是否稳定也还没测。公共渠道越集中，越要想到它出问题时整条链会怎样。'
        ],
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
        ],
        sources: ['hf', 'wuBench'],
        history: [
          { v: 'v0.1', note: '创建' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-aslp',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'open',
        draft: false,
        title: '西北工业大学 ASLP 实验室（谢磊）',
        oneLine: '音频、语音与语言处理研究组，发布了 WenetSpeech 系列方言数据集。',
        understanding: [
          'ASLP 是开源阵营的主心骨：吴语数据、评测基准、微调后的模型，三样都出自它和合作单位。它的价值不只是数据多，而是把“怎么测”公开了，测试集只有上海话、苏州话，这条边界也写在了明处。',
          '对本组来说，它既是最可靠的参照，也是一个提醒：能被别人检验的成绩，恰好没有杭州话。'
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-yubao',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'folk',
        draft: false,
        title: '中国语言资源保护工程',
        oneLine: '国家组织的方言调查与音像采录工程；它是文化档案，不等于可用的训练数据。',
        understanding: [
          '语保工程说明，“保护方言”和“识别方言”不是一回事：它采录方言是为了保存和研究，录音存在，不等于可以拿去训练模型。',
          '它和数据商、网络收集形成对照：同样是方言录音，目的不同，能走的路也不同。对本组来说，它是一个提醒：找到数据之后，先读清楚授权。'
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-waytoagi',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'river',
        draft: false,
        title: 'WaytoAGI：综合性 AI 学习资源入口',
        oneLine: '课程推荐的 AI 学习信息源之一，不是语音或方言领域的专业机构。',
        understanding: [
          'WaytoAGI 是课程推荐的综合入口，不是语音或方言领域的专门渠道，作用是帮我们看清语音识别所处的大背景，比如大模型和 AI 工具的整体走向。',
          '我们还没有读其中的具体材料，所以这张卡目前只记录它在生态里的位置，不写读后结论。'
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-arxiv',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'river',
        draft: false,
        title: 'arXiv 预印本（eess.AS / cs.SD）',
        oneLine: '新论文最早公开的地方，WenetSpeech-Wu 就是先在这里发布的。',
        understanding: [
          'arXiv 是三方都在用的公告栏，新成果往往最先出现在这里，WenetSpeech-Wu 也是先在这里公开的。它快，但不经同行评审。',
          '所以我们把这里看到的东西先记为“待核实线索”，读过之后才放进地图：信息来得快和信息可靠，要分两步处理。'
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-interspeech',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'river',
        draft: false,
        title: '会议：Interspeech 与 ICASSP',
        oneLine: '语音领域两个重要的国际学术会议，是追踪新方法的主要入口。',
        understanding: [
          '会议是学术成果被同行检验的地方，比预印本慢一步，也稳一步。CCF 目录给会议分了级，但级别只是线索：一篇论文好不好，要看它测了什么、怎样测的，而不是发表在哪里。',
          '这和我们看排行表的态度一致：先问条件，再看分数。'
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-rel-coverage',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'relation',
        draft: false,
        title: '碰撞线：杭州话被谁“听见”了',
        oneLine: '开源 × 商业：商业产品宣称能听懂杭州话，公开基准里却没有杭州话。听见了，但外人无法核验。',
        understanding: [
          '这条碰撞线是整张图的结论。开源阵营的成绩能被检验，却没有杭州话；商业阵营宣称支持杭州话，成绩却不能被检验。两边各握一半事实，哪一边都不能单独回答“机器到底能不能听懂杭州话”。',
          '所以问题不只是数据少，而是数据在谁手里、成绩能不能被别人复查。要把两岸接起来，最小的一步是一份公开的、哪怕很小的杭州话测试集。'
        ],
        verify: 'checked',
        level: 'unset',
        what: '原来的观察只看了开源一侧：WenetSpeech-Wu 覆盖八种吴语次方言，但基准的识别测试集只有上海话、苏州话和与普通话混说的语音；“覆盖语言最多”的 Meta Omnilingual ASR 也没有吴语。把闭源一侧也画进来，结论就变了：腾讯云 2021 年、讯飞输入法 2022 年都已列出杭州话，数据堂还在出售 248 小时杭州方言数据。杭州话并没有被完全忽略，它被商业产品“听见”了；只是这些产品的成绩没有公开基准可以检验。这条碰撞线把开源与商业两方画成一条江的两岸：一岸是宣称支持杭州话的商业产品，一岸是能被核验、但没有杭州话的公开基准。',
        why: '这是整张生态地图的结论，也改写了本站主线里“测试集里没有杭州话”这句话的含义：问题不只是数据少，而是数据在谁手里、成绩能不能被别人检验。',
        flow: [
          { name: '商业一岸：宣称支持杭州话', steps: [
            { n: 'e-datatang', note: '出售 248 小时杭州方言数据' },
            { n: 'e-iflytek', note: '2022 年输入法加入杭州话' },
            { n: 'e-cloud-asr', note: '2021 年接口列出杭州话' }
          ] },
          { name: '开源一岸：可核验，但没有杭州话', steps: [
            { n: 'e-aslp', note: '吴语基准只测上海话、苏州话' },
            { n: 'e-wenet-community', note: '以 WenetSpeech-Wu 之名公开发布' },
            { n: 'e-hf', note: '基准与模型公开托管' }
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
          { v: 'v0.4', note: '从“关系专题”卡片改为“开源 × 商业”的碰撞线；加入商业一侧，结论随之修改' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-rel-data-loop',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'relation',
        draft: false,
        title: '碰撞线：声音流向哪一方',
        oneLine: '民间 × 开源、民间 × 商业：同一种声音，可以经由公开视频、公益招募或付费采集，流进开源数据集或商业产品。',
        understanding: [
          '这条碰撞线讲的是声音的去向。同样从说话人出发，走开源河道的声音变成人人可下载的数据集，走招募河道和商品河道的声音则进了不公开的产品。',
          '三条河道的差别不在技术，而在三件事：谁付了钱，谁得到了模型，说话人当初同意了什么。所以我们把“关”盖在每条河道的第一段：声音离开说话人的地方，就是规则起作用的地方。'
        ],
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
            { n: 'e-iflytek', note: '联合中国蓝TV招募“杭州乡音发音人”', gate: true }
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
        views: ['第五步“循环”是本组根据流水线结构作出的推断，论文中没有直接这样表述。', '招募来的录音是否用来训练商业模型、数据商的数据卖给了哪家公司，都没有公开记录；商品河道的最后一段用虚线表示推断。'],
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
          { v: 'v0.4', note: '从“关系专题”卡片改为“民间 × 开源 / 商业”的碰撞线，由一条链扩为三条河道' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-wenet-community',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'open',
        draft: false,
        title: 'WeNet 开源社区（张彬彬）',
        oneLine: '出门问问与西工大合办的开源语音社区；WenetSpeech 系列方言数据集都以它的名字发布。',
        understanding: [
          'WeNet 社区说明，开源阵营的边界并不在大学围墙上：工具出自一家公司和一所大学的合作，数据集又以社区的名义发布。同一批人一边做产品、一边发数据，开源成果因此更像能直接拿来用的东西，而不只是论文的附件。',
          '看一股势力，不能只看署名单位，还要看人和成果在几方之间怎样流动。'
        ],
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
          { to: 'e-hf', rel: '依赖', why: '数据集与模型托管在 Hugging Face' }
        ],
        sources: ['wenet', 'wenetRepo', 'wuPaper'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-iflytek',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'commerce',
        draft: false,
        title: '科大讯飞（刘庆峰）',
        oneLine: '商业阵营的代表：输入法 2022 年加入杭州话，董事长刘庆峰宣布方言识别覆盖 202 种方言。',
        understanding: [
          '讯飞代表商业阵营的典型做法：先把方言做进产品，再借公益活动招募发音人，规模说得很大（202 种方言），细节却不公开。',
          '它让我们修正了一个判断：杭州话并不是没人做，而是做的人不必公布成绩。所以讯飞的“支持杭州话”只能算线索，不能算证据；宣称支持和识别得准之间，还隔着一次公开评测。'
        ],
        verify: 'checked',
        level: 'unset',
        what: '2022 年 6 月的报道称，讯飞输入法新版加入杭州话识别，同时联合中国蓝TV发起“寻找杭州乡音发音人”活动。讯飞开放平台现在提供“方言大模型”接口，文档写明支持 202 种方言免切换。它的模型和训练数据都不公开。',
        why: '在“杭州话有没有被机器听见”这个问题上，讯飞是一个直接的反例：商业产品早已宣称支持杭州话。但它的准确率没有放到公开基准上，外人无法核验。',
        facts: [
          { t: '2022 年 6 月的报道称，讯飞输入法 Android 和 iOS 新版加入杭州话识别，并联合中国蓝TV发起“寻找杭州乡音发音人”活动。', src: 'iflyHz', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '讯飞开放平台“方言大模型”文档写明支持普通话、简单英语和 202 种方言免切换。', src: 'iflyDialect', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' },
          { t: '2024 年 10 月 24 日的科大讯飞全球 1024 开发者节上，董事长刘庆峰宣布语音识别实现全国地级市方言全覆盖，含 288 个地市 202 种方言。', src: 'iflyNews2024', verify: 'checked', check: '第一轮核实已完成（AI 协助核查，2026-11-29，待组员复核）' }
        ],
        views: ['第一条来自转载的企业宣传稿，只能说明“宣称支持”，不能说明识别得有多准。'],
        unknowns: ['讯飞的杭州话识别准确率是多少？用什么数据训练？在 WenetSpeech-Wu-Bench 上会是什么成绩？均未公开或未查到。'],
        terms: ['g-open-weights', 'g-verifiable'],
        links: [
          { to: 'e-speakers', rel: '招募', why: '联合中国蓝TV向公众征集杭州话录音', gate: true },
          { to: 'e-rel-coverage', rel: '碰撞', why: '杭州话“被听见”的商业一侧' }
        ],
        sources: ['iflyHz', 'iflyDialect', 'iflyNews2024'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-datatang',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'commerce',
        draft: false,
        title: '数据堂：方言语音数据商',
        oneLine: '出售现成的杭州方言数据：248 小时、370 位杭州本地发音人；买家是谁不公开。',
        understanding: [
          '数据堂把“杭州话数据很少”这个判断拆成了两半：公开的数据确实少，商品化的数据却已经有 248 小时。数据有没有，和数据在不在公共领域，是两件事。',
          '它也让“同意”变得具体：370 位发音人是付费照稿朗读的，签了什么、卖给了谁，决定了这些声音能走多远，而这些恰恰不公开。'
        ],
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
          { to: 'e-rel-coverage', rel: '碰撞', why: '杭州话数据存在，但是商品' }
        ],
        sources: ['datatangHz'],
        history: [
          { v: 'v0.4', note: '创建（生态地图按势力重组）' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      {
        id: 'e-speakers',
        map: 'eco',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'folk',
        draft: false,
        title: '说话人：视频作者、志愿者与付费发音人',
        oneLine: '所有数据最初都来自他们；同一种声音可能经由视频、众包或数据商，进入完全不同的模型。',
        understanding: [
          '说话人是三方都要依赖、却最少被写进地图的一方。同一个杭州人的声音，可能因为发了视频、扫码参加活动或者接了录音任务，流进三种完全不同的去处，三条路上的“同意”深浅不一。',
          '所以我们把说话人画在源头，把规则画成路上的“关”：先有人愿意开口，才有后面的一切。本组如果要录杭州话，也要从这里开始，先说明用途，再取得同意。'
        ],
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
          { v: 'v0.4', note: '创建（生态地图按势力重组）' },
          { v: 'v0.6', note: '新增“我们的理解”，去掉初稿与状态标记' }
        ]
      },
      /* ====================== 认知地图（亭） · 由浅到深 ====================== */
      {
        id: 'c-routes',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'growth',
        draft: false,
        title: '三条成长路线看同一个任务',
        oneLine: '科学家问“为什么”，工程师问“怎样稳定运行”，设计师问“谁需要、需要什么”。',
        understanding: [
          '三条路线是三种提问方式，不是三种职业。同一件“让机器听懂杭州话”，科学家问它为什么能听懂（迁移靠什么），工程师问它能不能一直跑得住（延迟、成本、出错时怎么办），设计师问谁需要听懂（是长辈，还是做方言内容的人）。',
          '同一份证据在三者眼里也不是一回事：一张 CER 排行表，科学家先看它和训练数据是否同源，工程师看能不能落进部署预算，设计师看这个分数背后是谁的声音。区别不在谁更高明，而在同一个问题被问到了哪一层。'
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
        ]
      },
      {
        id: 'c-iao',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'growth',
        draft: false,
        template: true,
        title: '兴趣、能力与机会',
        oneLine: '填写框架：把兴趣写成具体问题和下一步行动，而不是三个名词。',
        understanding: [
          '兴趣、能力与机会不是三张清单，而是一条能走通的链：兴趣要落成一个能用数据回答的问题，能力决定从哪一步起步，机会决定手上有没有真实材料（能说话的人、能用的数据、能跑的机器）。三样凑不齐时，该改的是问题的大小，不是硬撑。',
          '判断“兴趣”写没写对，有一个简单标准：它能不能被推翻。“我对语音识别感兴趣”没法检验，也带不出下一步；“同一个模型加上方言数据，CER 为什么能降六十多个百分点”可以，因为算一次就知道。写成可检验的问题，能力与机会才有地方接。'
        ],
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
        terms: ['g-inference', 'g-cer'],
        links: [
          { to: 'd-path', rel: '参考', why: '学习路径表' },
          { to: 'c-routes', rel: '参考', why: '三条成长路线' }
        ],
        sources: [],
        history: [
          { v: 'v0.1', note: '创建（框架）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
        ]
      },
      {
        id: 'c-habits',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'growth',
        draft: false,
        template: true,
        title: '成长习惯：本组计划执行的三项',
        oneLine: '计划执行：区分事实与推断、保留来源与版本、每周检查一次新论文。',
        understanding: [
          '三项习惯做的是同一件事：让判断留下可以核查的痕迹。事实与推断分开写，读者才知道哪一句有依据、哪一句是我们补充的；注明来源与版本，同一个判断才能在后来被追溯、被独立复核；定期查看新论文，输入才不至于老化。',
          '这不是态度问题，是误差问题。只靠记忆与转述，判断经过几次传递就会变形；把依据固定在可查的材料上，判断才可能被后来的证据推翻，能被推翻，才谈得上改进。同理，没做过的动作不能先写进执行记录——记录一旦掺入未发生的事，就失去了核查的价值。'
        ],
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
        terms: ['g-preprint'],
        links: [
          { to: 'e-arxiv', rel: '执行渠道', why: '每周检查的信息源' }
        ],
        sources: ['assignment'],
        history: [
          { v: 'v0.1', note: '创建（计划）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
        ]
      },
      {
        id: 'c-case-define',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'case',
        draft: false,
        method: '问题定义',
        title: '案例：杭州话是方言，还是口音？',
        oneLine: '方言学把它归入吴语，Fun-ASR 却把“杭州”列为口音。先定义问题，再测试。',
        understanding: [
          '两种说法其实在说两件不同的事。方言学和数据集按语言归属分类，杭州话属于吴语；Fun-ASR 按产品能覆盖什么分类，于是把吴语列成方言、把杭州列成口音。分类的目的不同，两句都对，不冲突。',
          '对识别任务来说，真正要分清的是另一个区别：说的是杭州话本身（方言的词和语法），还是带杭州腔的普通话（普通话的词句、杭州的调子）。前者是低资源方言，答案要么写方言字、要么译成普通话；后者本质是普通话加口音，难度低得多。',
          '本组暂定做前者，把后者留作对照；如果找不到能说老派杭州话的人，任务就改成后者。'
        ],
        verify: 'checked',
        level: 'unset',
        what: '',
        why: '作业要求的分析方法之一。问题定义不清，后面所有的比较都没有意义。',
        steps: { problem: '“让机器听懂杭州话”，到底要听懂什么？', method: '问题定义：追问使用者真正需要什么，以及两种说法分别对应什么任务。', evidence: '方言学资料把杭州话归入吴语太湖片杭州小片；WenetSpeech-Wu 把杭州话列为吴语次方言；Fun-ASR 把吴语列为方言、把“杭州”列为地域口音。两种说法可以同时成立：老派杭州话是吴语，而很多年轻人说的是带杭州口音的普通话。', judgment: '这是两个难度差别很大的任务。本组的典型任务暂定为前者（老派杭州话），因为它才是真正的低资源问题；后者作为对照。', open: '身边真正说老派杭州话的人有多少？如果找不到说话人，任务是否应调整为“带杭州口音的普通话”？' },
        facts: [
          { t: 'Fun-ASR-Nano-2512 的方言列表含吴语，口音列表含杭州。', src: 'funAsr', verify: 'checked' },
          { t: 'WenetSpeech-Wu 将杭州话列为吴语次方言之一。', src: 'wuPaper', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
        ]
      },
      {
        id: 'c-system',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'lens',
        draft: false,
        title: '系统观：错误不一定来自模型',
        oneLine: '录音、转写规范、模型、评测是一个系统，只换更大的模型未必改善整体。',
        understanding: [
          '一段杭州话录音要走过录音、声学特征、模型和输出文字这几环，最后与参考答案逐字比对；参考答案按什么写法，由转写规范决定。任何一环出问题，都只体现为同一个字错误率，所以分数低不能直接说明模型差。',
          '有两点能确定：字错误率只比字面，替换、删除、插入都计入，“听对了但写错字”和“听错”在分数上无法区分；WenetSpeech-Wu 训练数据的文字标注多由自动或半自动流程生成，并非逐条人工校对（论文称评测基准是人工整理的），论文也指出约 37% 的录音无法确定次方言。误差可以从参考答案这一端进入系统。',
          '所以“多少错来自写法、多少来自听错”，用一次评分答不出来：规范统一之前，两者在分数里是同一个数字。做法是先定规范，再把同一批输出按方言原字和普通话折算各评一次，分数之差大致就是写法不一致的影响量。规范定了，剩下的错才能算在识别环节。这就是本卡的判断：瓶颈不一定在模型。'
        ],
        verify: 'inferred',
        level: 'unset',
        what: '把典型任务看成一条链：录音质量 → 声学特征 → 模型 → 输出文字 → 与参考答案比较。假如参考答案用方言字、模型输出普通话，即使模型“听懂了”，CER 也会很高。这时换更大的模型无济于事，瓶颈在转写规范。',
        why: '课程要求把“系统观”用在具体问题上：各部分怎样相互影响，瓶颈在哪里。',
        facts: [],
        views: ['这是本组的分析框架，尚未用真实数据验证瓶颈究竟在哪一环。'],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
        ]
      },
      {
        id: 'c-develop',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'lens',
        draft: false,
        title: '发展观：每一代方法解决了上一代的什么问题',
        oneLine: '混合系统 → 端到端 → 自监督与大规模弱监督 → 方言专门数据。',
        understanding: [
          '每一代都在解决上一代最麻烦的那件事。混合系统卡在词典和逐帧对齐，端到端把它换成了成对数据；数据不够，自监督和弱监督就用没标注的音频补；能覆盖的仍是大语种，于是改为按方言单独采数据。看一代是否成立，不看分数涨多少，看它有没有把上一代的麻烦变成小事。',
          '第四代解决的是覆盖，不是精度：WenetSpeech-Wu 之前，公开的吴语识别标注数据只有 MagicData-Shanghai 约 4.19 小时上海话。本组正落在覆盖最薄处——按论文图 3(d)，能确定次方言的录音里杭州话只占 7.4%，评测集只有上海话、苏州话和混说语音。所以要动的是“数据覆盖了谁”，不是模型。下一代也能这样验：通用模型在没见过的方言上接近专门训练的水平，才算新一代；现在 Gemini-2.5-pro 在这份吴语基准上的字错误率约 90%（89.99%），还不是。'
        ],
        verify: 'checked',
        level: 'unset',
        what: '一、混合系统（Kaldi）需要发音词典和逐帧对齐；二、端到端（CTC、注意力）去掉了词典和对齐，但需要大量成对数据；三、自监督预训练（wav2vec 2.0）和大规模弱监督（Whisper）用无标注或粗标注数据缓解了数据需求，但覆盖的主要是大语种；四、2026 年前后出现的方言专门数据集（WenetSpeech-Wu 等）开始补上方言这一块。每一步得以成立，都依赖算力和数据规模的变化。',
        why: '帮助理解“为什么现在才有吴语大数据集”：不是以前没人关心，而是自动标注流水线依赖的模型直到近几年才足够好（这一点是推断）。',
        facts: [
          { t: '各阶段代表成果的公开年份：CTC 2006，Kaldi 2011，wav2vec 2.0 2020，Whisper 2022，WenetSpeech-Wu 2026（见本卡来源列表）。', src: 'wav2vec2', verify: 'checked' }
        ],
        views: ['“方言数据集晚出现是因为自动标注模型近年才够好”是本组推断。'],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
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
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'case',
        draft: false,
        method: '对照比较',
        title: '案例：加数据，还是换模型？',
        oneLine: '在同一吴语测试集上，“同一模型加方言数据”的提升远大于“换一个更大的通用模型”。',
        understanding: [
          '这组对比只改了一件事：同一个 Whisper-medium，用吴语数据微调后字错误率从 78.24% 降到 14.33%，结构大小都没变。换模型那一组换成了其他通用模型或商用服务（Qwen3-ASR 29.31%、Gemini-2.5-pro 89.99%，排行表没有给出它们的规模），都明显不如微调过的模型。',
          '所以结论要带条件：同一测试集、同一指标、同一方测得，目标方言的数据比换模型更关键。它不是“数据永远比模型重要”——这里没算采集和标注的成本。',
          '换到杭州话，分数和名次会变，条件不会：通用模型没在杭州话上训练过，专用模型多半仍领先。验证不用等新排行表，拿一小段杭州话录音分别测一次就行。'
        ],
        verify: 'checked',
        level: 'unset',
        what: '',
        why: '作业要求的分析方法之一，也是三张地图之间最主要的一条贯通路径。',
        steps: { problem: '想让模型听懂吴语，应该优先收集方言数据，还是换一个更强的通用模型？', method: '对照比较：只比较同一测试集、同一指标下的结果，并分清每组对比中“改变了什么”。', evidence: '同一个 Whisper-medium，微调前 CER 78.24%，用吴语数据微调后 14.33%，模型结构不变。换用更大的通用语音或多模态模型：Qwen3-ASR 29.31%，Gemini-2.5-pro 89.99%。比较条件：都在 WenetSpeech-Wu-Bench 的识别测试集上，由同一团队测得。', judgment: '在这个测试集上，目标方言的训练数据比模型规模更关键。', open: '一、测试集与训练数据出自同一团队，可能存在同源偏差；二、测试集只有上海话、苏州话，结论能否推广到杭州话未知；三、没有计入采集和标注数据的成本。' },
        facts: [
          { t: '上述 CER 数值均来自 WenetSpeech-Wu 仓库的 ASR 排行表。', src: 'wuRepo', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
        ]
      },
      {
        id: 'c-case-boundary',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'case',
        draft: false,
        method: '反例与边界检查',
        title: '案例：公开基准的高分能代表杭州话吗？',
        oneLine: '测试集里没有单列杭州话，“吴语已经能识别好了”这个结论还不能用在杭州话上。',
        understanding: [
          '分数对应的是一份卷子，不是一个领域。排行表上最好的 12.85%（Step-Audio2-Wu-ASR）来自上海话、苏州话和混着普通话的录音，杭州话不在其中；吴语听起来是一个整体，一份基准能测到的却只是它收录的那几种次方言。这份基准可信的地方正在这里——它把测试集的构成，以及数据集中约 37% 的录音连次方言都定不了，一并写了出来，于是边界是可见的；不写这些的基准，高分会自动被读成全覆盖。KeSpeech 也是个例子：它常被当作方言数据集提起，覆盖的却只有官话次方言。数据的覆盖范围，和它叫什么名字没有关系。'
        ],
        verify: 'checked',
        level: 'unset',
        what: '',
        why: '作业要求的分析方法之一；它把认知地图引回领域地图中的具体问题。',
        steps: { problem: '看到 Step-Audio2-Wu-ASR 的 CER 只有 12.85%，能说“机器已经能听懂吴语”吗？', method: '反例与边界检查：什么情况下这个结论不成立？有没有证据可能推翻它？', evidence: '一、识别测试集只含上海话、苏州话和混说语音；二、约 37% 的训练录音无法确定次方言；三、大部分标签由自动流水线产生；四、KeSpeech 这样的“方言数据集”其实只覆盖官话，名称不代表覆盖范围。', judgment: '现有证据只能支持“上海话、苏州话的识别已有显著进展”。对杭州话，结论应写成“未知”。', open: '需要一份哪怕很小的杭州话测试集来检验。要不要做、怎样做，留给组员讨论；如果要录他人的声音，先看“声纹是敏感个人信息”。' },
        facts: [
          { t: '测试集构成与 37% Unknown 的数据见 WenetSpeech-Wu 仓库与论文。', src: 'wuPaper', verify: 'checked' }
        ],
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
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
        ]
      },
      {
        id: 'c-revision',
        map: 'cog',
        plain: true, // 不显示核实、初稿、理解程度等状态标记
        cat: 'revision',
        draft: false,
        template: true,
        title: '一次认识修正',
        oneLine: '尚未发生。等真实的资料、尝试或反馈带来变化后再填写，不为完成作业而编造。',
        understanding: [
          '认识修正不只是“改变了想法”，而是有可指认的证据改变了它。原判断是什么、哪份材料或哪次结果触发了改变、新判断是什么、两者差在哪里：四件事说得出来，才叫一次修正；说不出触发材料，那只是换了个说法。',
          '也不是所有变化都算修正：补了细节而核心判断没动，是补全；要分清补全与推翻，问一句——如果没有看到那份材料，我们还会这样判断吗。另外，长期没有被修正的判断，不等于正确，只说明它还没被检验过。'
        ],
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
        terms: [],
        links: [
          { to: 'c-case-boundary', rel: '可能的触发点', why: '一旦有杭州话的检验结果，现有判断可能被推翻' },
          { to: 'c-case-compare', rel: '待检验', why: '该判断最有可能被修正' }
        ],
        sources: [],
        history: [
          { v: 'v0.1', note: '创建（占位）' },
          { v: 'v0.2', note: '改写为入门说法' },
          { v: 'v0.3', note: '改为中等难度的说法，恢复必要术语' },
          { v: 'v0.5', note: '按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记' }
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
        v: 'v0.6',
        date: '待填写',
        summary: '生态地图（水）15 张卡片新增“我们的理解”，去掉初稿提示与状态标记；领域地图（山）和认知地图（亭）上方新增与生态地图同样格式的读图说明。',
        scope: '生态地图全部卡片；三张地图页的读图说明；带 plain 标记的卡片（生态地图 15 张、认知地图 9 张）不再显示“第一轮核实已完成 · 待组员复核”标记。',
        changes: '一、生态地图每张卡片在标题下方新增“我们的理解”，写法与“山”“亭”一致：先说判断，再说依据，只引用卡片中已核实的事实；二、生态地图卡片去掉初稿提示、初稿、核实状态与理解程度标记，事实条目上的“待组员复核”标记也一并去掉，“待核实”标记保留；页面顶部的“初稿”横幅去掉；三、领域地图与认知地图上方新增读图说明：一段总述、按类别列出全部卡片、三条主线、图例。',
        reason: '让三张地图的阅读入口一致，读者一打开就知道这张图回答什么问题、卡片怎样分类、各类之间怎样衔接。',
        issues: '“我们的理解”由 AI 依据卡片内容协助撰写，需要组员读过后改成自己的话；去掉状态标记不代表内容已经复核。',
        next: '组员逐张阅读“我们的理解”并修改。',
        division: '待填写',
        checks: '构建者在本地运行了数据检查和端到端自动化测试。',
        feedback: []
      },
      {
        v: 'v0.5',
        date: '待填写',
        summary: '按组员的修改材料更新领域地图（山）17 张、认知地图（亭）9 张卡片：新增“我们的理解”；领域卡的“我们还不知道”改写为“通过学习我们知道了”；认知卡删去“我们还不知道”和状态标记。',
        scope: '领域地图：典型任务、方言识别为什么难、输出什么字、CER、声学特征、声调与连读变调、Whisper、FunASR、微调、WenetSpeech-Wu、KeSpeech、学习路径、自监督预训练、端到端识别、自动标注、Kaldi、WeNet；认知地图：系统观、发展观、三个分析案例、三条成长路线、兴趣能力与机会、成长习惯、一次认识修正。生态地图（水）未改动。',
        changes: '一、新增“我们的理解”栏目，放在详情标题下方；二、领域卡把原问题的答案整理成“通过学习我们知道了”，不保留问句，仍有不确定的条目标为待核实；三、认知卡九张删去“我们还不知道”，并隐藏核实、初稿、理解程度等状态标记；四、新增来源 9 条（Hugging Face 数据集页、仓库许可证、多方言识别论文 arXiv:2608.11898、潮新闻杭州话用字文章、《杭州话音档》介绍页、浙大培养方案、Kaldi、WeNet、FunASR 文档）；五、“问津”检索纳入新栏目。',
        reason: '组员完成第一轮学习后提交了修改材料；本项目起步阶段不训练模型，涉及训练与性能的内容一律标为背景知识、文献结果或未来路线。',
        issues: '来源核对中修正了修改材料里的几处说法：Fun-ASR 的 18.43% 是五个测试子集的宏平均，不是吴语成绩；“参考答案未经逐条校对”只适用于 WenetSpeech-Wu 训练数据，评测基准是人工整理的；排行表没有给出 Qwen3-ASR 与 Gemini 的规模，删去“规模更大”；12.85% 注明是 Step-Audio2-Wu-ASR 的成绩。仍待核实：“西湖/我到西湖”的例子、三字以上调组的处理、《杭州话音档》目录、信号处理由哪门课承担、方言词典构建案例的出处、Hugging Face 数据实际下载方式。',
        next: '组员复核新文字与核实结果；补全待核实条目。',
        division: '待填写',
        checks: '构建者在本地运行了数据检查和端到端自动化测试。部署后的跨设备访问：待测试。',
        feedback: []
      },
      {
        v: 'v0.4',
        date: '待填写',
        summary: '生态地图（水）改为“三方势力 + 一条江”：开源阵营、商业阵营、民间与公共各选三个代表，平台与信息渠道画成三方共用的江流；地图上方新增读图说明。',
        scope: '生态地图的分类、卡片、江流图与读图说明；术语词典新增 4 个词；领域卡“FunASR 与 Fun-ASR”的生态关联；其他卡片内容不变。',
        changes: '一、分类改为开源阵营、商业阵营、民间与公共、江流 · 共用渠道、碰撞线；二、每方三个代表：开源阵营为西工大 ASLP（谢磊）、WeNet 开源社区（张彬彬）、OpenAI（Whisper），商业阵营为科大讯飞（刘庆峰）、腾讯云语音识别、数据堂，民间与公共为说话人、个人信息保护规则、中国语言资源保护工程；三、新增卡片：WeNet 开源社区、科大讯飞、数据堂、说话人；“商用语音识别云服务”改为具体的腾讯云语音识别；四、删去“阿里巴巴通义实验室（语音）”“魔搭社区 ModelScope”两张卡片，FunASR 的生态关联改连 Hugging Face；五、两张关系专题改为碰撞线，在江流图上画成水流；六、“声纹是敏感个人信息”改为采集线上的“关”字印；七、江流图用色块画出三方地盘，跨地盘的线用朱色标出碰撞方式；八、新增术语：开放权重与闭源服务、可核验、众包采集、单独同意。',
        reason: '原生态地图里有两张关系专题和一张规则卡是命题而不是组织，看不出势力范围和势力之间的碰撞；补查商业一侧后发现，杭州话已经被腾讯云、讯飞列为支持的方言，数据堂也在出售杭州方言数据，“测试集里没有杭州话”需要换一种说法。',
        issues: '新增事实由 AI 协助完成第一轮核实，待组员复核；讯飞、数据堂相关几条来自企业页面和媒体报道。删去的两张卡片（通义、魔搭）中的事实没有并入其他卡片。主线第 6、8 步的说法是否随之修改，待全组讨论。',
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
