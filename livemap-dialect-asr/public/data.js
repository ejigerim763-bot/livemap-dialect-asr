/*
 * 三张活地图 · 全部内容数据（唯一需要经常修改的文件）
 * ------------------------------------------------------------
 * 修改规则（请组员务必遵守）：
 * 1. 条目 id 一经发布不再修改（链接、反馈、更新记录都靠它）。改标题可以，改 id 不行。
 * 2. 新增条目：复制一个同地图的条目，换一个新 id，改内容。
 * 3. verify（核实状态）：'checked' 已查来源 / 'pending' 待核实 / 'inferred' 推断
 *    事实上的 check 字段记录复核人与日期（如“已复核：姓名 日期”）。
 *    terms：本卡术语，写 glossary 里的术语 id。卡片按由浅到深排列，不标难度等级。
 *    level（理解程度，由组员按实情标注）：'unset' 待组员标注 / 'understood' 已初步理解 / 'tried' 已经尝试 / 'todo' 待深入学习
 * 4. 每次修改都在 updates 里新增一个版本，不要改写旧版本。
 * 5. 不编造：没有发生的阅读、实验、反馈、认识变化，一律留空或如实标注待核实。
 */
(function (root) {
  'use strict';

  var SOURCES = {
  "wuPaper": {
    "label": "Wang et al. WenetSpeech-Wu: Datasets, Benchmarks, and Models for a Unified Chinese Wu Dialect Speech Processing Ecosystem. arXiv:2601.11027, 2026-01；收录于 Findings of ACL 2026",
    "url": "https://arxiv.org/abs/2601.11027"
  },
  "wuRepo": {
    "label": "ASLP-lab/WenetSpeech-Wu-Repo（GitHub，含 ASR 排行表）",
    "url": "https://github.com/ASLP-lab/WenetSpeech-Wu-Repo"
  },
  "wuBench": {
    "label": "WenetSpeech-Wu-Bench（Hugging Face 数据集页）",
    "url": "https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Wu-Bench"
  },
  "funAsr": {
    "label": "FunAudioLLM/Fun-ASR README（通义实验室）",
    "url": "https://github.com/FunAudioLLM/Fun-ASR"
  },
  "funAsrKit": {
    "label": "modelscope/FunASR 工具包（GitHub）",
    "url": "https://github.com/modelscope/FunASR"
  },
  "paraformer": {
    "label": "Gao et al. Paraformer: Fast and Accurate Parallel Transformer for Non-autoregressive End-to-End Speech Recognition. arXiv:2206.08317 (Interspeech 2022)",
    "url": "https://arxiv.org/abs/2206.08317"
  },
  "kespeech": {
    "label": "Tang et al. KeSpeech: An Open Source Speech Dataset of Mandarin and Its Eight Subdialects. NeurIPS 2021 Datasets and Benchmarks",
    "url": "https://datasets-benchmarks-proceedings.neurips.cc/paper/2021/file/0336dcbab05b9d5ad24f4333c7658a0e-Paper-round2.pdf"
  },
  "whisperPaper": {
    "label": "Radford et al. Robust Speech Recognition via Large-Scale Weak Supervision. arXiv:2212.04356",
    "url": "https://arxiv.org/abs/2212.04356"
  },
  "whisperRepo": {
    "label": "openai/whisper（GitHub，语言列表见 whisper/tokenizer.py）",
    "url": "https://github.com/openai/whisper"
  },
  "wenet": {
    "label": "Yao et al. WeNet: Production oriented Streaming and Non-streaming End-to-End Speech Recognition Toolkit. arXiv:2102.01547",
    "url": "https://arxiv.org/abs/2102.01547"
  },
  "wenetRepo": {
    "label": "wenet-e2e/wenet（GitHub）",
    "url": "https://github.com/wenet-e2e/wenet"
  },
  "kaldi": {
    "label": "Kaldi 官方网站",
    "url": "https://kaldi-asr.org/"
  },
  "wav2vec2": {
    "label": "Baevski et al. wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations. arXiv:2006.11477 (NeurIPS 2020)",
    "url": "https://arxiv.org/abs/2006.11477"
  },
  "ctc": {
    "label": "Graves et al. Connectionist Temporal Classification. ICML 2006",
    "url": "https://www.cs.toronto.edu/~graves/icml_2006.pdf"
  },
  "las": {
    "label": "Chan et al. Listen, Attend and Spell. arXiv:1508.01211",
    "url": "https://arxiv.org/abs/1508.01211"
  },
  "rnnt": {
    "label": "Graves. Sequence Transduction with Recurrent Neural Networks. arXiv:1211.3711",
    "url": "https://arxiv.org/abs/1211.3711"
  },
  "hzNews": {
    "label": "杭州网·文化杭州栏目对杭州话的介绍（地方媒体，非学术文献）",
    "url": "https://hznews.hangzhou.com.cn/wghz/content/2019-03/12/content_7160128.htm"
  },
  "yubao": {
    "label": "中国语言资源保护工程采录展示平台",
    "url": "https://zhongguoyuyan.cn/"
  },
  "ccf": {
    "label": "中国计算机学会推荐国际学术会议和期刊目录（CCF 官网）",
    "url": "https://www.ccf.org.cn/Academic_Evaluation/By_category/"
  },
  "isca": {
    "label": "ISCA Archive（Interspeech 论文集）",
    "url": "https://www.isca-archive.org/"
  },
  "arxivAS": {
    "label": "arXiv eess.AS（音频与语音处理）最新论文列表",
    "url": "https://arxiv.org/list/eess.AS/recent"
  },
  "waytoagi": {
    "label": "WaytoAGI",
    "url": "https://www.waytoagi.com/"
  },
  "modelscope": {
    "label": "魔搭社区 ModelScope",
    "url": "https://www.modelscope.cn/"
  },
  "hf": {
    "label": "Hugging Face",
    "url": "https://huggingface.co/"
  },
  "assignment": {
    "label": "课程大作业要求《三张活地图》PDF（第 3 讲）",
    "url": ""
  },
  "hzWiki": {
    "label": "维基百科“杭州话”条目（分区、声调与两字组变调表；变调表引自鲍士杰、侯精一《现代汉语方言音库·杭州话音档》，上海教育出版社 1998）",
    "url": "https://zh.wikipedia.org/zh-hans/%E6%9D%AD%E5%B7%9E%E8%AF%9D"
  },
  "xuYue": {
    "label": "徐越《宋室南迁和杭州话的形成》，《江西社会科学》2005 年第 2 期（本组核对了题名与出处，未读全文）",
    "url": ""
  },
  "kaldiPaper": {
    "label": "Povey et al. The Kaldi Speech Recognition Toolkit. IEEE ASRU 2011（EPFL 机构库记录）",
    "url": "https://infoscience.epfl.ch/record/192584"
  },
  "ccf2026": {
    "label": "中国计算机学会推荐国际学术会议和期刊目录（2026 年）PDF（第三方转存；需再到 CCF 官网核对）",
    "url": "https://karimmd.github.io/assets/ccf-2026.pdf"
  },
  "ccf2022": {
    "label": "CCF 推荐目录 2022 年版（第三方整理页）",
    "url": "https://blog.laais.cn/ccf/"
  },
  "yubaoNews": {
    "label": "中国新闻网 2021-11-08：中国语言资源保护工程相关报道（转载自光明日报）",
    "url": "https://www.chinanews.com.cn/gn/2021/11-08/9604806.shtml"
  },
  "gbt35273": {
    "label": "GB/T 35273-2020《信息安全技术 个人信息安全规范》附录 B（可在国家标准全文公开系统检索）",
    "url": ""
  },
  "pipl": {
    "label": "《中华人民共和国个人信息保护法》（2021 年）第二十八、二十九条",
    "url": ""
  },
  "tencentAsrLog": {
    "label": "腾讯云语音识别“产品动态”页（官方文档）",
    "url": "https://cloud.tencent.com/document/product/1093/46797"
  },
  "iflyHz": {
    "label": "中华网 2022-06-29《讯飞输入法新增杭州话语音识别 启动方言传承计划》（转载财讯网，企业宣传稿性质）",
    "url": "https://tech.china.com/article/20220629/062022_1094856.html"
  },
  "wuHf": {
    "label": "ASLP-lab/WenetSpeech-Wu（Hugging Face 数据集页，许可证标注 Apache-2.0）",
    "url": "https://huggingface.co/datasets/ASLP-lab/WenetSpeech-Wu"
  },
  "wuLicense": {
    "label": "ASLP-lab/WenetSpeech-Wu-Repo 的 LICENSE 文件（Apache License 2.0）",
    "url": "https://github.com/ASLP-lab/WenetSpeech-Wu-Repo/blob/main/LICENSE"
  },
  "opsdPaper": {
    "label": "Wang et al. On-Policy Self-Distillation for Multi-Dialect ASR: Mastering Dialects, Retaining Mandarin. arXiv:2608.11898（材料所给链接为 borowiecki.dev 上的 PDF，本组核对的是 arXiv 版）",
    "url": "https://arxiv.org/abs/2608.11898"
  },
  "tideHz": {
    "label": "潮新闻 2026-03-26，高任飞《我为啥总说要“好好写”杭州话？》（作者个人观点文章，非学术文献）",
    "url": "https://tidenews.com.cn/tmh_news.html?id=69c48bf7e9b43e00014513ab"
  },
  "hzYindang": {
    "label": "鲍士杰编《杭州话音档》（现代汉语方言音库，上海教育出版社 1998）在线介绍页：发音以城区老派为准",
    "url": "https://pt.scribd.com/document/435781775/%E9%B2%8D%E5%A3%AB%E6%9D%B0-%E6%9D%AD%E5%B7%9E%E8%AF%9D%E9%9F%B3%E6%A1%A3"
  },
  "zjuTuring2023": {
    "label": "浙江大学计算机学院《2023级人工智能（图灵班）专业培养方案》PDF",
    "url": "http://www.cs.zju.edu.cn/_upload/article/files/c0/3d/822e162a40359a7d66b31a924347/f7924bed-0880-4ae8-b997-0f1f63ac5a78.pdf"
  },
  "kaldiDataPrep": {
    "label": "Kaldi 官方文档 Data preparation（“lang”目录包含发音词典与音素集）",
    "url": "https://kaldi-asr.org/doc/data_prep.html"
  },
  "wenetRuntime": {
    "label": "WeNet 官方文档 docs/runtime.md（U2 框架；调整 chunk_size 在延迟与准确率之间权衡）",
    "url": "https://github.com/wenet-e2e/wenet/blob/main/docs/runtime.md"
  },
  "funasrOnline": {
    "label": "FunASR 实时语音听写服务部署文档（含 VAD、标点模型；online / offline / 2pass 三种模式）",
    "url": "https://github.com/modelscope/FunASR/blob/main/runtime/docs/SDK_advanced_guide_online_zh.md"
  },
  "iflyNews2024": {
    "label": "快科技 2024-10-24《科大讯飞：语音识别首次实现全国地级市方言全覆盖 含 288 个地市 202 种方言》",
    "url": "https://news.mydrivers.com/1/1009/1009919.htm"
  },
  "iflyDialect": {
    "label": "讯飞开放平台“方言大模型”接口文档",
    "url": "https://www.xfyun.cn/doc/spark/spark_slm_iat.html"
  },
  "datatangHz": {
    "label": "数据堂产品页《248 小时中国杭州方言语音数据_朗读（手机）》",
    "url": "https://www.datatang.com/dataset/30"
  },
  "omniRepo": {
    "label": "facebookresearch/omnilingual-asr（GitHub，语言列表见 src/omnilingual_asr/models/wav2vec2_llama/lang_ids.py）",
    "url": "https://github.com/facebookresearch/omnilingual-asr"
  },
  "zjuLecture3": {
    "label": "课程第 3 讲课件《人工智能前沿与创新：三张活地图》（孙凌云，2026-10-17，第 15 页“从知识半衰期出发构建敏捷培养模式”四阶段课程表；第 19 页高阶素养底座；第 43 页开源与开放权重模型）",
    "url": ""
  },
  "zjuMirror": {
    "label": "课程大作业教程《使用 WorkBuddy 搭建三张活地图》第 6.1 节（含第 1 讲培养定位表“人工智能专业 / 智能设计专业”及第 2 讲课程映射说明）",
    "url": "https://course-site-mirror.app.workbuddy.host/?sharecode=7JLBYPBI3M"
  },
  "wuDemo": {
    "label": "WenetSpeech-Wu 官方公开样音与评测排行展示页（含 11 个领域样音、普通话翻译、置信度与信噪比）",
    "url": "https://hujingbin1.github.io/WenetSpeechWu-Demo-Page-Public/"
  },
  "wuModelHf": {
    "label": "ASLP-lab/WenetSpeech-Wu-Speech-Understanding（Hugging Face 模型仓库，含 Whisper-medium-Wu 与 Conformer-U2pp-Wu 权重及 train.yaml 配置）",
    "url": "https://huggingface.co/ASLP-lab/WenetSpeech-Wu-Speech-Understanding"
  },
  "commonsHz": {
    "label": "Wikimedia Commons 杭州话母语者口语样本 File:Zh dialect Hangzhou sample.ogg（录制者 Znode，公有领域 PD-self）",
    "url": "https://commons.wikimedia.org/wiki/File:Zh_dialect_Hangzhou_sample.ogg"
  },
  "commonsSz": {
    "label": "Wikimedia Commons 苏州话样本 File:Zh, wuu, suji, Suzhou Dialect, 维基百科, 自由的百科全书.wav（录制者 Cehkuon，CC BY-SA 4.0）",
    "url": "https://commons.wikimedia.org/wiki/File:Zh,_wuu,_suji,_Suzhou_Dialect,_%E7%BB%B4%E5%9F%BA%E7%99%BE%E7%A7%91,_%E8%87%AA%E7%94%B1%E7%9A%84%E7%99%BE%E7%A7%91%E5%85%A8%E4%B9%A6.wav"
  },
  "waytoagiWiki": {
    "label": "通往 AGI 之路（WaytoAGI）飞书知识库主入口（课程第 3 讲课件第 33 页推荐）",
    "url": "https://waytoagi.feishu.cn/wiki/QPe5w5g7UisbEkkow8XcDmOpn8e"
  },
  "waytoagiAsr": {
    "label": "WaytoAGI 知识库问答页《音频转文字》（整理 Whisper、whisper-jax 等开源方案，2026-11-30 阅读核查）",
    "url": "https://www.waytoagi.com/question/32357"
  },
  "waytoagiSub": {
    "label": "WaytoAGI 知识库问答页《有什么免费的软件可以将视频中的音频翻译成中文》（整理飞书妙记、通义听悟、讯飞听见等工具，2026-11-30 阅读核查）",
    "url": "https://www.waytoagi.com/question/53681"
  },
  "msShLex": {
    "label": "魔搭社区 ModelScope 数据堂《上海方言发音词典》（含 5 万余条上海话词条、音素与单字调标注，传统混合系统词典实例）",
    "url": "https://www.modelscope.cn/"
  },
  "hzCerPaper": {
    "label": "Chang et al. Towards Comprehensive Semantic Speech Embeddings for Chinese Dialects. arXiv:2601.07274, 2026-01（含杭州话识别成绩）",
    "url": "https://arxiv.org/abs/2601.07274"
  },
  "huzhouAsr": {
    "label": "whisper-huzhou-asr：个人开发者用湖州话微调 Whisper-medium 的项目",
    "url": "https://github.com/BillWang7/whisper-huzhou-asr"
  },
  "yubaoRepo": {
    "label": "yubao：整理中国语言资源保护工程调查点与例句的开源项目",
    "url": "https://github.com/kalvinchang/yubao"
  },
  "gbt41807": {
    "label": "GB/T 41807-2022《信息安全技术 声纹识别数据安全要求》（国家标准全文公开系统）",
    "url": "https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=AF1E9400C0F9C7051C33F773274825EA"
  },
  "iflyList": {
    "label": "讯飞开放平台：语音转写接口文档（列出 202 种方言）",
    "url": "https://www.xfyun.cn/doc/asr/speedTranscription/API.html"
  },
  "openaiStt": {
    "label": "OpenAI：语音转文字接口文档（2026-12-23 查看）",
    "url": "https://developers.openai.com/api/docs/guides/speech-to-text"
  },
  "hzDaily": {
    "label": "杭州日报：紧急招募“老杭州”（2026-02-13）",
    "url": "https://mdaily.hangzhou.com.cn/hzrb/2026/02/13/article_detail_1_20260213A088.html"
  },
  "dsDaily": {
    "label": "都市快报：杭州话招募报道（2026-02-28）",
    "url": "https://hznews.hangzhou.com.cn/shehui/content/2026-02/28/content_9183657_0.htm"
  },
  "hirata": {
    "label": "平田真一朗：杭州方言连读变调论文（2018，早稻田大学机构库）",
    "url": "https://waseda.repo.nii.ac.jp/records/64925"
  },
  "xuYueBook": {
    "label": "徐越《杭州方言研究》，安徽教育出版社，2021（纸质书，待借阅）",
    "url": ""
  },
  "sherpaWu": {
    "label": "sherpa-onnx 转换的吴语模型（Conformer-U2++，INT8，来自 WenetSpeech-Wu）",
    "url": "https://huggingface.co/csukuangfj2/sherpa-onnx-wenetspeech-wu-u2pp-conformer-ctc-zh-int8-2026-02-03"
  }
};

  var DATA = {
  "meta": {
    "siteName": "方言里的 AI 耳朵",
    "topic": "方言语音识别：让机器听懂杭州话",
    "version": "v0.8",
    "group": "G02（梁思明、巩志栋、耿苡涵、蔡麦西）",
    "members": "梁思明（领域地图梳理与复核）、巩志栋（生态地图与产业合规考证）、耿苡涵（认知地图与分析框架）、蔡麦西（文献核查、前端实现与本地 ASR 实测）",
    "course": "人工智能前沿与创新 · 大作业“三张活地图”",
    "statement": "本组研究面向汉语方言的语音识别，聚焦吴语中的杭州话。希望帮助同学理解：一段方言录音变成文字要经过哪些环节，为什么数据比模型结构更常成为瓶颈，以及“识别方言”这件事本身需要先定义清楚。以“把一段杭州话录音转成文字”为典型任务，串起领域地图中的特征、端到端模型、微调与字错误率，生态地图中开源数据集、研究团队与企业之间的依赖关系，以及认知地图中“加数据还是换模型”的比较分析。语音合成、方言学本身的音韵研究和硬件麦克风阵列暂不展开。",
    "draftNotice": ""
  },
  "maps": {
    "domain": {
      "name": "领域地图",
      "short": "领域",
      "question": "这个领域有什么知识、方法和工具？它们怎样关联？以后在哪里学？",
      "guide": {
        "lead": "领域地图回答一个问题：把一段杭州话录音变成文字，要用到哪些知识、方法、工具和数据，以后又去哪里系统地学。卡片沿山路由浅入深排列：山脚是任务与难点，往上是原理和方法，再往上是工具和数据，山顶是学习路径。",
        "sub": "先看每类知识管什么，再沿三条主线把它们串起来",
        "camps": [
          {
            "cat": "task",
            "reps": [
              "d-task-hz",
              "d-why-hard",
              "d-target"
            ]
          },
          {
            "cat": "concept",
            "reps": [
              "d-cer",
              "d-features",
              "d-tone",
              "d-ssl",
              "d-e2e"
            ]
          },
          {
            "cat": "method",
            "reps": [
              "d-finetune",
              "d-pseudo"
            ]
          },
          {
            "cat": "tool",
            "reps": [
              "d-whisper",
              "d-funasr",
              "d-kaldi",
              "d-wenet"
            ]
          },
          {
            "cat": "data",
            "reps": [
              "d-wenetspeech-wu",
              "d-kespeech"
            ]
          },
          {
            "cat": "course",
            "reps": [
              "d-path"
            ]
          }
        ],
        "linksTitle": "三条主线",
        "sep": "→",
        "moreLabel": "详见：",
        "links": [
          {
            "a": "task",
            "b": "concept",
            "text": "先定任务，再定尺子：典型任务决定输出写什么字（方言字还是普通话），输出规范又决定字错误率怎么算。规范不统一，分数就说明不了问题。",
            "card": "d-target"
          },
          {
            "a": "concept",
            "b": "tool",
            "text": "从声音到文字的技术链：声波先变成声学特征，再交给模型。Kaldi 代表拆成声学模型、词典、语言模型的老路线，Whisper、FunASR、WeNet 代表一个模型直接输出文字的端到端路线。",
            "card": "d-e2e"
          },
          {
            "a": "data",
            "b": "method",
            "text": "数据决定能力：WenetSpeech-Wu 提供吴语数据和评测基准，标注大多由自动流水线生成；同一个 Whisper-medium 用这些数据微调后，字错误率从 78.24% 降到 14.33%。",
            "card": "d-finetune"
          }
        ],
        "legend": [
          [
            "trail",
            "山路：卡片由山脚到山顶、由浅入深排列"
          ],
          [
            "edge",
            "墨线：两张卡片之间有关联，鼠标移到地点上会变红"
          ],
          [
            "cross",
            "虚线：通往生态地图或认知地图"
          ],
          [
            "quest",
            "朱印数字：首页主线“听懂一段杭州话”的第几步"
          ],
          [
            "catseal",
            "方印数字：卡片所属的类别编号"
          ]
        ]
      },
      "help": "看懂一段录音变成文字的完整链路，以及每一步依赖哪些概念、模型和数据。",
      "categories": [
        {
          "id": "task",
          "name": "问题与典型任务",
          "desc": "先弄清要解决的到底是什么问题"
        },
        {
          "id": "concept",
          "name": "核心概念与原理",
          "desc": "让机器听懂话，要用到哪些基本道理"
        },
        {
          "id": "method",
          "name": "方法与技术路线",
          "desc": "让模型变好的具体做法"
        },
        {
          "id": "tool",
          "name": "软件与模型",
          "desc": "可以下载来用的现成模型和工具"
        },
        {
          "id": "data",
          "name": "数据与实践资源",
          "desc": "给模型学习、给模型考试用的录音"
        },
        {
          "id": "course",
          "name": "课程与学习路径",
          "desc": "以后在哪些课里系统地学"
        }
      ]
    },
    "eco": {
      "name": "生态地图",
      "short": "生态",
      "question": "谁掌握声音，谁掌握数据和模型，谁能检验成绩？三方势力在杭州话上怎样碰撞？",
      "help": "图上三种颜色圈出三方的地盘，江水是三方共用的渠道；跨过地盘边界的线，就是势力之间的碰撞。",
      "layout": "byCategory",
      "categories": [
        {
          "id": "open",
          "name": "开源阵营",
          "desc": "数据、模型、成绩都公开，谁都能拿来核验"
        },
        {
          "id": "commerce",
          "name": "商业阵营",
          "desc": "产品宣称能听懂杭州话，数据和成绩不公开"
        },
        {
          "id": "folk",
          "name": "民间与公共",
          "desc": "声音的来源，以及保护声音、保存方言的公共力量"
        },
        {
          "id": "river",
          "name": "江流 · 共用渠道",
          "desc": "不属于任何一方：三方都在这里发布、下载、发表"
        },
        {
          "id": "relation",
          "name": "碰撞线",
          "desc": "势力之间相遇的地方：画成江上的水流，而不是地点"
        }
      ],
      "guide": {
        "lead": "杭州话能不能被机器听懂，不只是技术问题，也是三方势力之间的事：民间手里有声音，开源阵营和商业阵营都想把声音变成数据和模型，而只有开源一方公开了可以检验的成绩。",
        "camps": [
          {
            "cat": "open",
            "reps": [
              "e-aslp",
              "e-wenet-community",
              "e-openai"
            ]
          },
          {
            "cat": "commerce",
            "reps": [
              "e-iflytek",
              "e-cloud-asr",
              "e-datatang"
            ]
          },
          {
            "cat": "folk",
            "reps": [
              "e-speakers",
              "e-rule-consent",
              "e-yubao"
            ]
          }
        ],
        "river": {
          "cat": "river",
          "reps": [
            "e-hf",
            "e-arxiv",
            "e-interspeech",
            "e-waytoagi"
          ]
        },
        "linksTitle": "三处碰撞",
        "sub": "先看谁属于哪一方，再看三方在哪里碰撞",
        "links": [
          {
            "a": "open",
            "b": "commerce",
            "text": "谁能证明自己听懂了杭州话：商业产品早就宣称支持杭州话，但成绩不公开；开源基准公开可查，却没有杭州话测试集。开源基准给腾讯云打过分（吴语 CER 29.48%）。",
            "card": "e-rel-coverage"
          },
          {
            "a": "folk",
            "b": "open",
            "text": "研究团队收集网上公开视频做成开源数据集，录音里的说话人多半不知情。",
            "card": "e-rel-data-loop"
          },
          {
            "a": "folk",
            "b": "commerce",
            "text": "数据商付费请杭州人照稿朗读，企业联合媒体招募发音人；声音变成了商品，买家是谁并不公开。",
            "card": "e-rel-data-loop"
          }
        ],
        "legend": [
          [
            "zone",
            "色块：一方势力的地盘"
          ],
          [
            "clash",
            "朱色线：跨地盘的碰撞，线上写着碰撞方式"
          ],
          [
            "flow",
            "彩色水流：碰撞线，点开看它经过哪些势力"
          ],
          [
            "gate",
            "“关”字印：这一段要取得说话人的单独同意"
          ]
        ]
      }
    },
    "cog": {
      "name": "认知地图",
      "short": "认知",
      "question": "面对这个领域的问题，我们怎样思考、分析、实践，并持续成长？",
      "guide": {
        "lead": "认知地图记录本组怎样想问题：用什么角度看，拿哪些具体问题练手，接下来怎样学，以及想法被证据改变时怎样记下来。卡片沿回廊排列：从入园处的认识方法开始，经过三个分析案例和成长规划，终点在池心的认识修正。",
        "sub": "先看四类思考各管什么，再看它们怎样接成一条线",
        "camps": [
          {
            "cat": "lens",
            "reps": [
              "c-system",
              "c-develop",
              "c-third-lens"
            ]
          },
          {
            "cat": "case",
            "reps": [
              "c-case-define",
              "c-case-compare",
              "c-case-boundary"
            ]
          },
          {
            "cat": "growth",
            "reps": [
              "c-routes",
              "c-iao",
              "c-habits"
            ]
          },
          {
            "cat": "revision",
            "reps": [
              "c-revision"
            ]
          }
        ],
        "linksTitle": "三条主线",
        "sep": "→",
        "moreLabel": "详见：",
        "links": [
          {
            "a": "lens",
            "b": "case",
            "text": "方法用在问题上：系统观提醒错误不一定来自模型，发展观看每一代方法解决了什么，第三个角度问谁需要它。三个案例就从这里来。",
            "card": "c-case-define"
          },
          {
            "a": "case",
            "b": "revision",
            "text": "结论可以被推翻：三个案例都写了条件，其中“能不能代表杭州话”最可能改。多录几段杭州话来测，就能检验。",
            "card": "c-case-boundary"
          },
          {
            "a": "growth",
            "b": "lens",
            "text": "三条成长路线是三种提问方式；三个习惯让每个判断留下能查的记录。两样都回到怎样看问题。",
            "card": "c-habits"
          }
        ],
        "legend": [
          [
            "corridor",
            "回廊：卡片从入园到池心排列"
          ],
          [
            "edge",
            "墨线：两张卡片之间有关联，鼠标移到地点上会变红"
          ],
          [
            "cross",
            "虚线：通往领域地图或生态地图"
          ],
          [
            "quest",
            "朱印数字：首页主线“听懂一段杭州话”的第几步"
          ],
          [
            "catseal",
            "方印数字：卡片所属的类别编号"
          ]
        ]
      },
      "help": "看本组怎样定义问题、比较方案、检查边界，以及接下来准备怎样学习。",
      "categories": [
        {
          "id": "lens",
          "name": "认识方法",
          "desc": "看问题的几个角度"
        },
        {
          "id": "case",
          "name": "分析案例",
          "desc": "用一种方法，分析一个具体问题"
        },
        {
          "id": "growth",
          "name": "成长与规划",
          "desc": "我们接下来怎样学、怎样做"
        },
        {
          "id": "revision",
          "name": "认识修正",
          "desc": "想法被证据改变的记录"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "d-task-hz",
      "map": "domain",
      "cat": "task",
      "draft": false,
      "title": "典型任务：把一段杭州话录音转写成文字",
      "oneLine": "贯穿三张地图的例子：输入一段杭州话录音，输出一行能读的文字。",
      "understanding": [
        "三张地图都围着这一件事展开。动手之后才发现，要先答三个问题：拿谁说的话来测，答案写成方言字还是普通话，错一个字怎么算。",
        "我们没有从头训练模型，先用 4 段公开录音试了现成的 Whisper，看它错在哪里，再用同一把尺子算错误率。录音和结果都在下面，也可以到“试音”页自己说一句试试。"
      ],
      "learned": [
        {
          "t": "本组所说的“杭州话”指老派杭州话（方言本身），不是带杭州口音的普通话；后者留作对照。两者是难度差别很大的两个任务，理由见认知地图“杭州话是方言，还是口音？”。"
        },
        {
          "t": "老派杭州话有可以对照的参考：鲍士杰编《杭州话音档》（1998）的发音以城区老派为准。",
          "src": "hzYindang"
        }
      ],
      "verify": "checked",
      "level": "tried",
      "what": "这是本组用来串联三张地图的具体任务：输入几秒到几十秒的杭州话录音，输出一行文字。它看上去只是普通的语音识别（ASR），真正动手会立刻遇到三个问题：转写写成方言字还是普通话（见“输出什么字”）；有没有足够的杭州话标注数据（见 WenetSpeech-Wu）；用什么指标判断识别得好不好（见字错误率）。",
      "why": "任务足够小，一个小组可以真的录几句话来测；又足够完整，能牵出数据、模型、评测、研究团队、开源平台和数据规则。",
      "facts": [
        {
          "t": "杭州话一般归入吴语太湖片杭州小片；学界通常认为它的形成受南宋迁都杭州后北方移民的影响较大。",
          "src": "hzWiki",
          "src2": "xuYue",
          "verify": "checked",
          "check": "已复核：蔡麦西、梁思明 2026-11-30"
        },
        {
          "t": "2026 年 1 月公开的 WenetSpeech-Wu 论文把杭州话列为其数据覆盖的八种吴语次方言之一，同时指出早期吴语语音研究大多集中在上海话。",
          "src": "wuPaper",
          "verify": "checked"
        }
      ],
      "learn": [
        "先读“方言识别为什么难”，再读“输出什么字”。"
      ],
      "terms": [
        "g-asr",
        "g-wu",
        "g-subdialect",
        "g-cer"
      ],
      "links": [
        {
          "to": "d-why-hard",
          "rel": "拆解",
          "why": "先弄清这个任务难在哪里"
        },
        {
          "to": "d-target",
          "rel": "前提",
          "why": "动手之前必须决定输出格式"
        },
        {
          "to": "d-cer",
          "rel": "评测",
          "why": "用字错误率衡量结果"
        },
        {
          "to": "c-case-define",
          "rel": "分析",
          "why": "本组对“方言还是口音”的问题定义分析"
        }
      ],
      "sources": [
        "hzWiki",
        "xuYue",
        "hzNews",
        "wuPaper",
        "commonsHz",
        "wuDemo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西复核定稿；嵌入 4 段公开许可方言真实音频与本地 Whisper 实测对照台"
        },
        {
          "v": "v0.8",
          "note": "补“试音”入口，改写说法"
        }
      ],
      "widget": "audio-lab"
    },
    {
      "id": "d-why-hard",
      "map": "domain",
      "cat": "task",
      "draft": false,
      "title": "方言识别为什么难",
      "oneLine": "标注数据少、连读变调复杂、书写不统一，还常与普通话混说。",
      "understanding": [
        "难处不止一个：能用来训练的录音少，发音和普通话不同，很多词没有固定写法，说话时还常夹着普通话。录音少是最根本的；真正打分时，写法不统一又会让“没听懂”和“写得不一样”混在一起。",
        "访谈那段录音里，“新上海人越来越多了”接近普通话，模型一字没错；后半句“会得取代脱阿拉”是地道吴语，就写成了“我都吃虐他了”。同一个人、同一句话，差别出在方言成分上。"
      ],
      "learned": [
        {
          "t": "成对的“录音—文字”数据少，是最主要的总体瓶颈：没有足够多、覆盖不同说话人和语境的标注录音，模型就难以学会分辨发音、词汇和说话人之间的差异。WenetSpeech-Wu 发布之前，公开的吴语识别标注数据只有 MagicData-Shanghai 约 4.19 小时上海话。",
          "src": "wuPaper"
        },
        {
          "t": "从打分的角度看，写法不统一最麻烦：同一段录音，参考答案和识别结果写法不同，模型听对了也会算错。播客那段录音换一种参考写法，分数就差了 6.72 个百分点。"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "主流语音识别模型主要用普通话、英语等大语种数据训练。方言识别的困难可以分成四类：一是成对的“录音—文字”标注数据很少，属于低资源问题；二是声学层面不同，例如吴语保留全浊声母、连读变调系统复杂；三是很多方言词没有公认的汉字写法，连参考答案都难统一；四是日常说话常在方言和普通话之间切换（语码转换）。",
      "why": "四类困难分别对应领域地图的四个入口：数据（WenetSpeech-Wu）、声学（声调与连读变调）、转写规范（输出什么字）、评测（字错误率）。",
      "facts": [
        {
          "t": "WenetSpeech-Wu 论文指出，吴语保留了中古以来的全浊声母系统，连读变调复杂，次方言之间差异大，这些都给语音建模带来挑战。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "该论文称，此前公开可用的吴语 ASR 标注数据只有 MagicData-Shanghai，约 4.19 小时上海话。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "Whisper 官方语言列表中有 zh（中文）和 yue（粤语），没有单列吴语。",
          "src": "whisperRepo",
          "verify": "checked"
        }
      ],
      "views": [
        "论文作者把吴语称为“严重缺乏资源”（severely under-resourced），这是作者的判断，依据是公开数据的规模对比。"
      ],
      "terms": [
        "g-low-resource",
        "g-sandhi",
        "g-label",
        "g-code-switch"
      ],
      "links": [
        {
          "to": "d-tone",
          "rel": "包含",
          "why": "声学层面的困难"
        },
        {
          "to": "d-target",
          "rel": "包含",
          "why": "书写规范层面的困难"
        },
        {
          "to": "d-wenetspeech-wu",
          "rel": "缓解",
          "why": "针对数据稀缺而建"
        },
        {
          "to": "d-whisper",
          "rel": "例证",
          "why": "通用模型不列吴语，说明覆盖不足"
        },
        {
          "to": "c-case-define",
          "rel": "引出",
          "why": "难处有好几种，先说清本组研究的是哪一种"
        }
      ],
      "sources": [
        "wuPaper",
        "whisperRepo",
        "wuDemo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明复核改写，结合本机语码转换样本实测补充说明"
        },
        {
          "v": "v0.8",
          "note": "补一条通往“方言还是口音”的墨线，改写说法"
        }
      ]
    },
    {
      "id": "d-target",
      "map": "domain",
      "cat": "task",
      "draft": false,
      "title": "输出什么字：方言转写还是普通话翻译",
      "oneLine": "同一段录音可以按方言原话转写，也可以译成普通话，这是两个不同的任务。",
      "understanding": [
        "按原话写下来（语音识别）和译成普通话（语音翻译）是两件事，用的人也不同：给家人看，普通话更好懂；要记录方言，就得保留“侬”“伢儿”这样的字。",
        "播客那段录音，模型写出的字没变，按吴语原字评是 45.45%，按普通话译文评是 52.17%，差了 6.72 个百分点。先说清楚按哪种写法评，分数才有意义。"
      ],
      "learned": [
        {
          "t": "杭州话里常被说成“有音无字”的词，多数其实有本字，只是本字难考或写法不统一；真正在字典里找不到对应汉字的只是极少数。这一判断来自一篇杭州话用字的科普文章（作者个人观点），本组还没有对照方言词典逐词核对。",
          "src": "tideHz"
        },
        {
          "t": "所以转写前要先定好用字。同一个词在参考答案里写法不一，评测时会被算成错误；拿去训练，也会让模型学乱。"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "语音识别（ASR）要求按说话人的原话逐字转写；语音翻译（AST）要求把意思译成另一种语言或方言。对方言来说两者差别很实际：写成方言字，外地读者未必看得懂；译成普通话，又丢掉了方言本身的信息。WenetSpeech-Wu 同时提供吴语转写和“吴语→普通话”翻译两种标注，并把它们作为两项独立的评测任务。",
      "why": "输出格式要在比较模型之前确定。参考答案的写法不同，分数之间就没有可比性。",
      "facts": [
        {
          "t": "WenetSpeech-Wu-Bench 把吴语 ASR（用字错误率评价）和吴语到普通话的语音翻译（用 BLEU 评价）列为两项独立任务。",
          "src": "wuRepo",
          "verify": "checked"
        },
        {
          "t": "WenetSpeech-Wu 的每条数据同时包含吴语转写、普通话翻译和置信度分数。",
          "src": "wuPaper",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-asr",
        "g-ast",
        "g-bleu",
        "g-reference"
      ],
      "links": [
        {
          "to": "d-cer",
          "rel": "影响",
          "why": "参考答案的写法直接决定 CER 高低"
        },
        {
          "to": "c-case-define",
          "rel": "分析",
          "why": "本组用“问题定义”方法分析这个选择"
        },
        {
          "to": "c-system",
          "rel": "例证",
          "why": "系统观：瓶颈可能不在模型"
        }
      ],
      "sources": [
        "wuRepo",
        "wuPaper",
        "wuDemo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西复核，补充双参考答案实测分差依据"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-cer",
      "map": "domain",
      "cat": "concept",
      "draft": false,
      "widget": "cer-lab",
      "title": "字错误率 CER：用编辑距离给识别结果打分",
      "oneLine": "把识别结果改成参考答案，最少需要替换、删除、插入几个字。",
      "understanding": [
        "把识别结果改成参考答案，要换、删、补多少个字，除以参考答案的字数，就是字错误率。它算得清楚，谁算都一样，但不管意思：听对了写成别的字，照样算错。",
        "它还可能超过 100%。苏州话那句有 11 个字，Whisper-small 写出 12 个字，几乎全错还多了一个：按苏州话的“个”算是 100.00%，按普通话的“的”算是 109.09%。下面的计算器可以自己改字试。"
      ],
      "learned": [
        {
          "t": "本组的转写与评分规范：输出简体中文；暂不识别标点；数字一律写成汉字数字（如一、二、三、〇）。这是本组为评测定下的约定，不是通用标准。"
        },
        {
          "t": "公开研究在算 CER 之前也会先统一文本。例如一篇多方言识别论文在评分前统一全角与半角、去掉标点和空格，方言语音按汉字转写而不是用拼音式写法。规范不同，同一份识别结果算出的 CER 就不同，所以比较分数之前要先确认规范一致。",
          "src": "opsdPaper"
        }
      ],
      "verify": "checked",
      "level": "tried",
      "what": "中文识别常用字错误率（CER）评价：CER =（替换 S + 删除 D + 插入 I）÷ 参考答案字数。它基于编辑距离计算，数值越低越好；因为插入也计入，CER 可以超过 100%。这张卡片的详情里有一个计算器，可以输入两句话，逐字标出每一处错误。",
      "why": "没有统一的指标，“这个模型听得懂杭州话”就只是一句感受。CER 也提醒我们：参考答案怎么写，会直接改变分数。",
      "facts": [
        {
          "t": "WenetSpeech-Wu-Bench 的 ASR 任务用 CER 评价。",
          "src": "wuRepo",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-cer",
        "g-edit-distance",
        "g-reference"
      ],
      "links": [
        {
          "to": "d-target",
          "rel": "依赖",
          "why": "参考答案的写法决定分数"
        },
        {
          "to": "c-case-compare",
          "rel": "依据",
          "why": "比较分析里的数字都是 CER"
        },
        {
          "to": "d-finetune",
          "rel": "检验",
          "why": "微调前后用同一把尺子量，才知道数据有没有用"
        }
      ],
      "sources": [
        "wuRepo",
        "commonsSz",
        "wuDemo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "蔡麦西复核，在计算器中加入真实杭州话与吴语实测样本预设"
        },
        {
          "v": "v0.8",
          "note": "补一条通往“微调”的墨线，改写说法"
        }
      ]
    },
    {
      "id": "d-features",
      "map": "domain",
      "cat": "concept",
      "draft": false,
      "title": "从声波到声学特征",
      "oneLine": "把一维的声音波形切成短帧，转成机器更好处理的频谱特征。",
      "understanding": [
        "模型处理不了一整段声音，要先切成 25 毫秒一小片，每片之间错开 10 毫秒，再把每片变成 80 个数，记录高低频率各有多强。WenetSpeech-Wu 微调 Whisper 时用的就是这组参数（见仓库 whisper/train.yaml）。",
        "录音质量会影响后面每一步。访谈那段录音有杂音（信噪比 11.3 dB），加了中文提示词以后，Whisper 反复写同一句提示词。下面可以放录音，看它的波形和频谱。"
      ],
      "learned": [
        {
          "t": "采样率决定每秒记录多少个气压值。按奈奎斯特采样定理，16 kHz 采样最多能表示约 8 kHz 以下的频率成分；这通常足以覆盖语音识别最有用的大部分信息，数据量又比 44.1 或 48 kHz 少得多。采样率太低会丢掉线索，比如擦音的细节可能出现在较高频段。（信号处理背景知识）"
        },
        {
          "t": "在二三十毫秒这么短的时间里，发音器官的位置变化不大，可以近似看作一小段相对稳定的声音，适合做频谱分析。帧太短，频率分辨率不够；帧太长，快速变化的发音会混在一起，时间定位也会模糊。25 毫秒是两者之间的实用折中。（信号处理背景知识）"
        }
      ],
      "verify": "checked",
      "level": "tried",
      "what": "麦克风记录的是随时间变化的气压，也就是一串数字；语音识别常用 16 kHz 采样率，即每秒 16000 个采样点。识别系统先把波形切成约 25 毫秒的帧，对每帧做频谱分析，得到“每个时刻各频率有多强”的二维图，再按人耳听感（梅尔刻度）压缩成几十维的滤波器组特征（Fbank）。也有自监督模型直接从原始波形学习特征。",
      "why": "所有模型的输入都从这里开始。理解了“声音变成一张频谱图”，就能理解为什么背景噪声、采样率和录音设备都会影响识别。",
      "facts": [
        {
          "t": "wav2vec 2.0 直接以原始波形为输入，用卷积网络学习特征，再在其上做自监督预训练。",
          "src": "wav2vec2",
          "verify": "checked"
        }
      ],
      "learn": [
        "对应课程：《智能程序设计基础》（Python 音频处理）、《AI数学方法》及信电学院《信号与系统》（采样与频域分析）"
      ],
      "terms": [
        "g-sample-rate",
        "g-features",
        "g-fbank",
        "g-ssl"
      ],
      "links": [
        {
          "to": "d-e2e",
          "rel": "输入",
          "why": "端到端模型的输入就是这些特征"
        },
        {
          "to": "d-ssl",
          "rel": "替代",
          "why": "自监督模型可以从波形直接学特征"
        },
        {
          "to": "d-path",
          "rel": "学习入口",
          "why": "对应的数学与信号处理基础"
        }
      ],
      "sources": [
        "wav2vec2",
        "wuModelHf"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西复核；核实 Whisper-medium-Wu 真实特征参数并新增波形/梅尔频谱交互观察台"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "widget": "fbank-lab"
    },
    {
      "id": "d-tone",
      "map": "domain",
      "cat": "concept",
      "draft": false,
      "title": "声调与连读变调",
      "oneLine": "字单念和在词里连着念，声调可能不同；吴语的连读变调尤其复杂。",
      "understanding": [
        "杭州话单个字有 7 个调，但两个字连着念，第二个字往往不读原来的调，主要看第一个字是什么调。动宾词组（比如“抬轿”）又是另一套规律。",
        "对模型来说，同一个字在不同的词里声音不一样，得听过很多搭配才认得出。苏州话录音里“百科”的“百”是短促的入声，Whisper 就把这个词写成了“八颗”。"
      ],
      "learned": [
        {
          "t": "更准确的说法是：在杭州话的两字连读里，前字的声调主导后字的实际读法；不是整个词都读成第一个字的调，声母、韵母也不由首字决定。例如非动宾结构中前字是阴平时，后字（舒声）读阴平：“西湖”的“湖”本是阳平，连读时读阴平。",
          "src": "hzWiki"
        },
        {
          "t": "变调受词的语法结构影响：动宾结构单列一类，前字为阳平时念 21 调，如“抬轿”“赔款”，读法不同于一般非动宾词组。",
          "src": "hzWiki"
        },
        {
          "t": "同一个词单念和放进句子里，读法也可能不同。《杭州日报》2026 年 2 月的报道里，高任飞举过“西湖”和“我到西湖”的例子。",
          "src": "hzDaily"
        },
        {
          "t": "三个字以上的词，调子也主要看第一个字。论文里的三个例子首字声调不同，整个词的读法就不同（见上面“鸡冠花”等三例）。",
          "src": "hirata"
        },
        {
          "t": "《杭州话音档》（鲍士杰编，1998）里有变调的字表，徐越《杭州方言研究》（2021）也有两字组变调一节。两本都是纸质书，本组还没有借到。",
          "src": "hzYindang",
          "src2": "xuYueBook",
          "pending": true,
          "key": true
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "普通话“你好”里的“你”连读时读得接近阳平，这就是连读变调。吴语的变调规则比普通话复杂得多：一个两字词实际怎么念，往往主要由前字的声调决定。对识别模型而言，同一个字在不同词里的声学表现不同，需要覆盖更多搭配的真实语音数据才能学会。",
      "why": "这是方言在声学层面与普通话不同的典型例子，解释了为什么只用普通话训练的模型直接迁移到方言效果差。",
      "facts": [
        {
          "t": "WenetSpeech-Wu 论文引用 Rose (2015) 指出吴语在连续语流中有高度复杂的连读变调系统。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "杭州话有 7 个单字调。两个字连着念时，非动宾结构的词，后字实际读什么调主要由前字的声调决定（例如前字是阴平，后字读阴平或阴入）；动宾结构另有规律。",
          "src": "hzWiki",
          "verify": "checked",
          "check": "已复核：蔡麦西、梁思明 2026-11-30"
        },
        {
          "t": "平田真一朗 2018 年的论文引用远藤光晓 1989 年的记录：杭州话词语连读时，调子主要由第一个字决定。例如“鸡冠花”读 33-45-52，“含羞草”读 22-45-52，“芙蓉花”读 22-33-45。",
          "src": "hirata",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        }
      ],
      "views": [
        "这和“第一个字决定整个词怎么念”的概括大体相符。不过依据是维基百科对《杭州话音档》的转述，原书本组还没读到。"
      ],
      "terms": [
        "g-sandhi"
      ],
      "links": [
        {
          "to": "d-why-hard",
          "rel": "属于",
          "why": "方言识别困难的声学来源之一"
        },
        {
          "to": "d-finetune",
          "rel": "需要",
          "why": "要学会变调，需要用真实方言数据微调"
        }
      ],
      "sources": [
        "wuPaper",
        "hzWiki",
        "hirata",
        "hzDaily",
        "xuYueBook"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明复核；补充三字组（1+2）/（2+1）韵律变调域整理，保留纸质《杭州话音档》待借阅说明"
        },
        {
          "v": "v0.8",
          "note": "删去没有出处的变调概括，换成论文里的例子"
        }
      ]
    },
    {
      "id": "d-whisper",
      "map": "domain",
      "cat": "tool",
      "draft": false,
      "title": "Whisper：大规模弱监督训练的通用识别模型",
      "oneLine": "OpenAI 开源的多语种识别模型，用 68 万小时网络音频弱监督训练。",
      "understanding": [
        "Whisper 的语言列表里有中文和粤语，没有吴语。本组试下来有两种错法：base 把一段吴语播客当成了英语（把握只有 0.23）；small 把听不懂的音换成读音相近的普通话词，句子通顺，意思不对。",
        "它的代码和参数都公开，别人可以拿去接着训练，Whisper-medium-Wu 就是这样来的。所以它在本站既是没学过方言时的对照，也是微调的起点。"
      ],
      "verify": "checked",
      "level": "tried",
      "what": "Whisper 是一个注意力编码器—解码器模型，训练数据来自网络上大量“音频 + 字幕”对，覆盖近百种语言；这些字幕并不保证准确，所以叫弱监督。代码和权重以 MIT 许可证开源，提供从 tiny 到 large 多种参数规模：小模型在普通电脑上就能推理，大模型更准但需要显卡。它常被用作方言微调的起点。",
      "why": "它是“大规模通用模型”的代表，在本组的比较中充当基线：未经吴语微调时效果很差，微调后大幅改善。",
      "facts": [
        {
          "t": "Whisper 论文使用 68 万小时多语种、多任务的弱监督数据训练。",
          "src": "whisperPaper",
          "verify": "checked"
        },
        {
          "t": "Whisper 的代码和模型权重以 MIT 许可证发布。",
          "src": "whisperRepo",
          "verify": "checked"
        },
        {
          "t": "官方语言列表含 zh 与 yue，不含吴语。",
          "src": "whisperRepo",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-weak",
        "g-attention",
        "g-license",
        "g-params",
        "g-inference",
        "g-pretrained"
      ],
      "links": [
        {
          "to": "d-finetune",
          "rel": "被微调",
          "why": "Whisper-medium-Wu 由它微调而来"
        },
        {
          "to": "d-e2e",
          "rel": "属于",
          "why": "注意力编码器-解码器路线"
        },
        {
          "to": "e-openai",
          "rel": "发布者",
          "why": "由 OpenAI 发布"
        }
      ],
      "sources": [
        "whisperPaper",
        "whisperRepo",
        "wuModelHf"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：删去与训练条件有关的问题（本项目不做训练）"
        },
        {
          "v": "v0.7",
          "note": "蔡麦西复核，补入本机 faster-whisper base/small 在 4 段方言音频上的实测表现"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-funasr",
      "map": "domain",
      "cat": "tool",
      "draft": false,
      "title": "FunASR 与 Fun-ASR：通义实验室的开源识别工具与模型",
      "oneLine": "通义实验室的开源工具包和模型家族，官方说明支持吴语等 7 种方言。",
      "understanding": [
        "通义实验室的这套工具把识别、断句、加标点放在一起。它的模型一次写出整句，不用一个字一个字地等，所以出字比 Whisper 快。",
        "看分数时要注意测的是什么：SenseVoice-small 在吴语测试集上的字错误率是 46.85%；另一篇论文里 Fun-ASR-Nano 的 18.43% 是五个方言测试集的平均值，不能当成吴语成绩，更不能当成杭州话成绩。"
      ],
      "learned": [
        {
          "t": "一篇多方言识别论文评测了 Fun-ASR-Nano-2512：它在公开方言测试集上的宏平均 CER 为 18.43%。这个平均值把 WenetSpeech-Yue（长句、短句）、WenetSpeech-Chuan（易、难）和 WenetSpeech-Wu 五个测试子集等权平均；论文没有单独列出 Fun-ASR 在 WenetSpeech-Wu 上的分数，所以 18.43% 不能当作它的吴语成绩。",
          "src": "opsdPaper"
        },
        {
          "t": "WenetSpeech-Wu 自己的排行表也没有收录 Fun-ASR-Nano，两者在同一吴语测试集上的直接对比仍然缺失。",
          "src": "wuRepo"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "FunASR 是一个开源语音识别工具包，提供 Paraformer 等预训练模型以及部署服务。Fun-ASR 是 2025 年 12 月发布的端到端识别模型家族，其中 Fun-ASR-Nano-2512 的说明写明支持 7 种中文方言（含吴语）和 26 种地域口音。",
      "why": "它代表“国内企业开源、面向中文与方言”的路线。值得注意的是，它的口音列表里有“杭州”，这引出了“杭州话是方言还是口音”的问题。",
      "facts": [
        {
          "t": "Fun-ASR-Nano-2512 支持中文、英文、日文；中文包含 7 种方言（吴语、粤语、闽语、客家话、赣语、湘语、晋语）及 26 种地域口音，口音列表中包括“杭州”。",
          "src": "funAsr",
          "verify": "checked"
        },
        {
          "t": "在 WenetSpeech-Wu-Bench ASR 测试集上，Paraformer 的 CER 为 64.92%，SenseVoice-small 为 46.85%。",
          "src": "wuRepo",
          "verify": "checked"
        }
      ],
      "views": [
        "Fun-ASR 官方称在中文方言测试集上效果有明显优势，这是开发方的说法，本组未独立验证。"
      ],
      "terms": [
        "g-pretrained",
        "g-e2e",
        "g-nar"
      ],
      "links": [
        {
          "to": "e-hf",
          "rel": "分发",
          "why": "模型托管在 Hugging Face（国内另有魔搭社区）"
        },
        {
          "to": "c-case-define",
          "rel": "引出",
          "why": "“杭州”被列为口音而不是方言"
        }
      ],
      "sources": [
        "funAsr",
        "funAsrKit",
        "paraformer",
        "wuRepo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西复核定稿，厘清不同论文评测口径边界"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-finetune",
      "map": "domain",
      "cat": "method",
      "draft": false,
      "widget": "wu-chart",
      "title": "微调：用方言数据改造通用模型",
      "oneLine": "同一个 Whisper-medium，用吴语数据微调后，字错误率从约 78% 降到约 14%。",
      "understanding": [
        "同一个 Whisper-medium，用吴语数据再训练一遍，字错误率从 78.24% 降到 14.33%。它学到的有两样：吴语的发音，和吴语里常用的字。以前听到 [noŋ] 会写“弄”“农”，学过以后才会写“侬”。",
        "训练配置里还有一处（ctc_weight: 0.3），要求文字和声音按先后顺序对上。我们猜这有助于减少反复写同一句的毛病，还没有验证。"
      ],
      "verify": "checked",
      "level": "tried",
      "what": "微调是在已经预训练好的模型上，用目标领域的标注数据继续训练，让模型参数适应新任务。WenetSpeech-Wu 团队公布的排行表给出了清楚的对照：在同一个吴语测试集上，原版 Whisper-medium 的 CER 为 78.24%，用吴语数据微调后的 Whisper-medium-Wu 为 14.33%。模型结构没有变，变的是训练数据。",
      "why": "这是领域地图通向生态地图（数据由谁提供）和认知地图（加数据还是换模型）的关键节点。",
      "facts": [
        {
          "t": "WenetSpeech-Wu-Bench ASR 测试集上的 CER：Whisper-medium 78.24%，Paraformer 64.92%，SenseVoice-small 46.85%，Qwen3-ASR 29.31%，腾讯云 ASR 29.48%，Gemini-2.5-pro 89.99%，Whisper-medium-Wu 14.33%，Step-Audio2-Wu-ASR 12.85%。",
          "src": "wuRepo",
          "verify": "checked"
        },
        {
          "t": "该测试集包含上海话、苏州话以及与普通话混说的语音，共 9.75 小时。",
          "src": "wuRepo",
          "verify": "checked"
        },
        {
          "t": "一位开发者用约 13 小时湖州话（也是吴语）微调 Whisper-medium：新闻录音的字错误率从 98.8% 降到 22.6%，真人说话从 93.5% 降到 33.2%。训练租了一张 24 GB 的显卡，3 到 5 小时，约 4 美元。",
          "src": "huzhouAsr",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        }
      ],
      "views": [
        "排行表由数据集作者发布，测试集与训练数据出自同一团队的采集流程，存在“同源”带来的偏差可能。这是本组的推断，未经验证。"
      ],
      "terms": [
        "g-finetune",
        "g-pretrained",
        "g-bench",
        "g-same-source"
      ],
      "links": [
        {
          "to": "d-wenetspeech-wu",
          "rel": "依赖",
          "why": "微调所用的吴语数据"
        },
        {
          "to": "e-aslp",
          "rel": "来源",
          "why": "数据与排行表由该团队发布"
        },
        {
          "to": "c-case-compare",
          "rel": "分析",
          "why": "本组据此比较“加数据”与“换模型”"
        },
        {
          "to": "d-ssl",
          "rel": "前提",
          "why": "微调建立在预训练模型之上"
        }
      ],
      "sources": [
        "wuRepo",
        "wuPaper",
        "wuModelHf",
        "huzhouAsr"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：删去与训练条件有关的问题（本项目不做训练）"
        },
        {
          "v": "v0.7",
          "note": "蔡麦西复核，补充 whisper/train.yaml 中 CTC 联合微调机制与解码器先验分析"
        },
        {
          "v": "v0.8",
          "note": "补湖州话微调的例子和花费"
        }
      ]
    },
    {
      "id": "d-wenetspeech-wu",
      "map": "domain",
      "cat": "data",
      "draft": false,
      "title": "WenetSpeech-Wu：吴语语音数据集与评测基准",
      "oneLine": "约 8000 小时、八种吴语次方言的开源语音数据，以及首个公开的吴语评测基准。",
      "understanding": [
        "在它之前，公开的吴语识别数据只有约 4.19 小时上海话，它一下子有了约 8000 小时。它也写清楚了里面有什么：能分辨的录音里，上海话、苏州话占 86%，杭州话只占 7.4%，还有约 37% 分不清是哪种吴语。",
        "2026-11-30 蔡麦西查看了它在 Hugging Face 上的仓库：8000 小时的主库目前只有说明页，能下载的是评测集和微调好的模型。想先听听，可以去官方演示页。"
      ],
      "learned": [
        {
          "t": "论文图 3(d) 给出八种已识别吴语次方言的分布：上海话 62.9%，苏州话 23.1%，杭州话 7.4%，嘉兴话 4.0%，宁波话 1.2%，绍兴话 1.0%，温州话 0.3%，台州话 0.1%；另有约 37% 的录音无法可靠归属到具体次方言，标为 Unknown。",
          "src": "wuPaper"
        },
        {
          "t": "论文没有说明这些比例是按时长还是按条数算的，所以不能直接用 8000 小时乘以 7.4%。目前只能说：杭州话占已识别次方言样本的 7.4%。",
          "src": "wuPaper"
        },
        {
          "t": "Hugging Face 数据集页面标注的许可证为 Apache-2.0，官方 GitHub 仓库也附 Apache-2.0 许可证。Apache-2.0 是较宽松的开源许可证，通常允许使用、修改、分发和商用，但要保留版权和许可声明。所以用于一般的课程学习、语音识别实验和学术研究是有依据的。",
          "src": "wuHf",
          "src2": "wuLicense"
        },
        {
          "t": "不过，录音来自网络公开音频，仓库的许可证不等于每段录音的说话人都同意了。公开传播或商用之前，仍要逐一核实。",
          "src": "wuHf",
          "src2": "wuDemo"
        }
      ],
      "verify": "checked",
      "level": "tried",
      "what": "2026 年 1 月公开。音频来自新闻、文化、Vlog、娱乐、教育、播客、广播剧等领域，覆盖上海话、苏州话、绍兴话、宁波话、杭州话、嘉兴话、台州话、温州话。配套的基准 WenetSpeech-Wu-Bench 不只评测识别，还包括吴语→普通话翻译、说话人属性、情感识别和语音合成等任务。",
      "why": "它让“微调一个能听懂吴语的模型”第一次有了公开的数据基础，也是本组典型任务最直接的资源。",
      "facts": [
        {
          "t": "约 8000 小时，八种吴语次方言；约 37% 录音的次方言标为 Unknown。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "Bench 的 ASR 部分共 9.75 小时，包括上海话、苏州话和与普通话混说的语音。",
          "src": "wuRepo",
          "verify": "checked"
        },
        {
          "t": "论文图 3(d) 给出能确定次方言的录音里各次方言的占比：上海话 62.9%，苏州话 23.1%，杭州话 7.4%，嘉兴话 4.0%，宁波话 1.2%，绍兴话 1.0%，温州话 0.3%，台州话 0.1%。",
          "src": "wuPaper",
          "verify": "checked",
          "check": "已复核：蔡麦西、梁思明 2026-11-30"
        }
      ],
      "views": [
        "按上面的比例粗算：8000 小时 ×（1 − 37%）× 7.4% ≈ 370 小时杭州话。这是本组估算：论文没有直接给出这个数字，也没确认图中比例是按时长还是按条数算的。"
      ],
      "terms": [
        "g-bench",
        "g-subdialect",
        "g-ast",
        "g-license"
      ],
      "links": [
        {
          "to": "e-aslp",
          "rel": "发布者",
          "why": "由西工大 ASLP 团队等发布"
        },
        {
          "to": "e-hf",
          "rel": "托管",
          "why": "基准与模型托管在 Hugging Face"
        },
        {
          "to": "e-rel-coverage",
          "rel": "分析",
          "why": "谁的方言在数据里占多数"
        },
        {
          "to": "d-pseudo",
          "rel": "构建方法",
          "why": "大部分标签由自动流水线生成"
        }
      ],
      "sources": [
        "wuPaper",
        "wuRepo",
        "wuBench",
        "wuDemo",
        "wuModelHf"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西复核改写，查清 Hugging Face 三个子仓库与官方 Demo 页的实际托管分工"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-kespeech",
      "map": "domain",
      "cat": "data",
      "draft": false,
      "title": "KeSpeech：官话次方言数据集（不含吴语）",
      "oneLine": "约 1542 小时、八种官话次方言的数据集，不包含吴语。",
      "understanding": [
        "它叫“方言数据集”，有 1542 小时录音，但收的都是官话：北京、西南、中原、江淮等八种，采集城市里没有杭州，也没有吴语。",
        "所以找数据不能只看名字，要先看它收了哪些地方、哪些话。"
      ],
      "learned": [
        {
          "t": "没有证据表明 KeSpeech 专门收录了带杭州口音的普通话。它覆盖的八种次方言都属于官话（北京、西南、中原、东北、兰银、江淮、冀鲁、胶辽），论文列出的采集城市里没有杭州。",
          "src": "kespeech"
        },
        {
          "t": "KeSpeech 第二阶段确实收集了普通话录音，但来自第一阶段的同一批说话人，而这些说话人是按上述城市挑选的；论文也没有口音标注，所以无法确认其中是否有杭州口音的普通话。",
          "src": "kespeech"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "KeSpeech 发表于 NeurIPS 2021 数据集与基准赛道，包含 27237 位说话人、34 个城市的普通话及八种次方言录音，带有转写、说话人和次方言标签，可免费用于学术研究。需要注意：它的“方言”都属于官话，例如西南官话、东北官话，与吴语不属于同一大类。",
      "why": "名字里有“方言”，容易让人误以为数据已经有了。它提醒我们：先看清数据覆盖什么，再判断能否用于自己的任务。",
      "facts": [
        {
          "t": "KeSpeech：约 1542 小时，27237 位说话人，34 个城市，普通话加八种官话次方言。",
          "src": "kespeech",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-subdialect",
        "g-label"
      ],
      "links": [
        {
          "to": "c-case-boundary",
          "rel": "例证",
          "why": "“有方言数据”不等于“有我要的方言数据”"
        },
        {
          "to": "d-wenetspeech-wu",
          "rel": "对照",
          "why": "一个覆盖官话次方言，一个覆盖吴语"
        }
      ],
      "sources": [
        "kespeech"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明复核改写，去除单人初稿口吻并强化反例定位"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-path",
      "map": "domain",
      "cat": "course",
      "draft": false,
      "widget": "course-table",
      "title": "学习路径：从培养要求到动手实践",
      "oneLine": "按“培养要求 → 能力 → 课程 → 对应卡片 → 后续实践”排出学习顺序。",
      "understanding": [
        "做一个方言识别系统要用到的知识，大体能对上人工智能学院四年的课程：大一的微积分、线性代数、概率统计和编程打基础；大二的《深度学习基础》《AI数学方法》《大模型基础》讲模型；高年级的《自然语言处理导论》《人工智能实践》和智能设计方向的《人机交互》做实际任务。",
        "第 3 讲课件第 14–15 页把知识分成过时快和过时慢的两类。用 Python 调一次 Whisper 属于前者，这学期就能学会；概率统计、信号分析和怎样定义问题属于后者，要在后面的专业课里慢慢学。"
      ],
      "learned": [
        {
          "t": "浙江大学计算机学院公布的人工智能（图灵班）专业培养方案中，专业课分为核心课程群，以及智能感知、人工智能系统、设计智能课程群。与本题相关、在方案中可见的课程有人工智能引论、机器学习、自然语言处理导论、人工智能实践等。",
          "src": "zjuTuring2023"
        },
        {
          "t": "信号处理（采样、滤波、频域分析）是学习语音信号处理的基础，常见课程名是《信号与系统》《数字信号处理》；但本组检索到的图灵班培养方案文本里没有看到这两门课，信号处理由哪门课承担仍待核实。",
          "src": "zjuTuring2023",
          "pending": true
        },
        {
          "t": "序列建模处理有先后顺序的数据，比如连续的语音，属于机器学习、深度学习的内容。具体由哪门课讲，要查对应年级的培养方案和课程大纲，或者问任课老师。",
          "pending": true
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "下表对照课程第 3 讲课件《从“知识半衰期”出发，构建敏捷培养模式》（浙江大学人工智能学院四阶段方案）、第 1–2 讲课程映射说明及计算机学院《2023 级人工智能（图灵班）专业培养方案》整理。未来专业课程是后续学习入口，不是本门新生研讨课的先修要求。",
      "why": "回答“沿这个方向成长，需要什么能力、哪门课帮我、学完能做什么”。",
      "courseRows": [
        {
          "req": "数理基础（大一筑基）",
          "ability": "理解矩阵运算、概率分布与极大似然优化",
          "course": "《微积分（甲）Ⅰ/Ⅱ》《线性代数（甲）》《概率论与数理统计》",
          "kind": "前置基础",
          "concept": "d-ssl",
          "practice": "读懂交叉熵/CTC 损失与置信度分数"
        },
        {
          "req": "计算与编程基础（大一筑基）",
          "ability": "用 Python 读写 16 kHz 音频并可视化频谱",
          "course": "《智能程序设计基础》《人工智能引论》",
          "kind": "前置基础",
          "concept": "d-features",
          "practice": "读取一段杭州话 WAV，画出波形与 80 维梅尔频谱（已实践）"
        },
        {
          "req": "信号与数学方法（大二建核）",
          "ability": "理解采样定理、短时傅里叶变换与时频分辨率折中",
          "course": "《AI数学方法》（时频专题另见信电学院《信号与系统》）",
          "kind": "部分涉及",
          "concept": "d-features",
          "practice": "调节 25 ms 窗长与 10 ms 帧移观察频谱变化"
        },
        {
          "req": "AI 核心理论（大二建核）",
          "ability": "掌握注意力机制、CTC/Transducer 与预训练表示",
          "course": "《机器学习》《深度学习基础》《大模型基础》",
          "kind": "核心覆盖",
          "concept": "d-e2e",
          "practice": "在本机跑通开源预训练语音模型推理并对比模型规模（已实践）"
        },
        {
          "req": "方向深入与系统实践（大三探索）",
          "ability": "构建低资源方言微调流水线并规范评测",
          "course": "《自然语言处理导论》《人工智能实践》",
          "kind": "实践应用",
          "concept": "d-finetune",
          "practice": "在公开吴语小样本上复现微调并按统一规范核算 CER"
        },
        {
          "req": "人本问题定义与前沿追踪（贯穿四阶段）",
          "ability": "界定真实用户需求、声纹伦理边界并持续追踪新文献",
          "course": "《人工智能前沿与创新》及智能设计方向《人机交互》；课外自主拓展",
          "kind": "自主拓展",
          "concept": "d-target",
          "practice": "每周浏览 arXiv eess.AS / cs.SD，区分转写与翻译场景需求"
        }
      ],
      "facts": [
        {
          "t": "课程第 3 讲课件第 15 页列出浙江大学人工智能学院四阶段课程框架：大一筑基含微积分、线代、概率统计、智能程序设计、AI引论、AI前沿与创新；大二建核含深度学习、数据结构与算法、AI数学方法、计算架构与存储、互联与分布式、大模型基础。",
          "src": "zjuLecture3",
          "verify": "checked",
          "check": "已复核：蔡麦西、梁思明 2026-11-30"
        },
        {
          "t": "计算机学院《2023 级人工智能（图灵班）专业培养方案》专业选修与实践模块包含《机器学习》《自然语言处理导论》《人工智能实践》等课程；课程教程第 6.1 节明确提及《深度学习基础》《视觉智能》及第一讲“人工智能专业 / 智能设计专业”双专业定位。",
          "src": "zjuTuring2023",
          "src2": "zjuMirror",
          "verify": "checked",
          "check": "已复核：蔡麦西、梁思明 2026-11-30"
        }
      ],
      "terms": [
        "g-nn",
        "g-finetune",
        "g-fbank"
      ],
      "links": [
        {
          "to": "c-iao",
          "rel": "规划",
          "why": "把路径落实到个人计划"
        },
        {
          "to": "c-routes",
          "rel": "对照",
          "why": "三条成长路线各自侧重哪几行"
        }
      ],
      "sources": [
        "assignment",
        "zjuLecture3",
        "zjuMirror",
        "zjuTuring2023"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西对照第 3 讲课件浙大 AI 学院培养方案与 2023 级方案核实全部课程名并定稿"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-ssl",
      "map": "domain",
      "cat": "concept",
      "draft": false,
      "title": "自监督预训练：先从无标注语音中学表示",
      "oneLine": "先用大量无标注语音学“听”，再用少量标注数据学“写”。",
      "understanding": [
        "请人逐字写下杭州话很贵，没有文字的方言录音却不难找。自监督的办法是先让模型听大量没有文字的录音，遮住一段让它猜，学会声音的规律；再用少量有文字的录音教它写字。",
        "用普通话录音预训练过的模型不能直接拿来听杭州话：杭州话的浊音、入声和变调，普通话里没有，还得用杭州话录音接着训练。"
      ],
      "learned": [
        {
          "t": "普通话预训练模型可以为杭州话识别提供一定帮助，但不能认为它能直接识别杭州话。两者共有元音、辅音、音节和声调等基础声学特征，模型在普通话里学到的这部分特征可能对杭州话也有用；但杭州话属于吴语，在发音、声调、语音系统和词汇上与普通话有差异，这部分仍需要进一步训练和调整。",
          "src": "wav2vec2"
        },
        {
          "t": "常见的迁移路线是：先用没有文字标注的杭州话录音继续做自监督预训练，让模型学习杭州话自身的声音特点，再用少量带标注的杭州话录音微调。目前没有找到普通话预训练模型迁移到杭州话的直接实验数据，能保留多少效果无法确定。"
        },
        {
          "t": "如果将来要验证，可以比较三种做法在同一测试集上的 CER：用少量杭州话数据从头训练、用普通话预训练模型直接微调、先用无标注杭州话继续预训练再微调。这是未来路线，本项目起步阶段不做训练。"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "有文字标注的语音成本高，没有标注的录音却大量存在。自监督预训练让模型在海量无标注语音上做类似“完形填空”的任务（遮住一段语音特征，让模型预测），学到通用的语音表示，再用少量标注数据微调。wav2vec 2.0 论文报告，只用很少的标注数据也能得到可用的识别效果。",
      "why": "方言恰好是“录音不少、标注很少”的典型，这条路线是低资源方言识别的主要希望之一。",
      "facts": [
        {
          "t": "wav2vec 2.0 论文报告：在 LibriSpeech 上只用 10 分钟标注数据配合大规模无标注预训练，也能得到可用的识别结果。",
          "src": "wav2vec2",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-ssl",
        "g-pretrained",
        "g-transfer",
        "g-low-resource"
      ],
      "links": [
        {
          "to": "d-finetune",
          "rel": "前提",
          "why": "预训练之后才谈得上微调"
        },
        {
          "to": "d-features",
          "rel": "替代",
          "why": "可以绕过手工特征"
        }
      ],
      "sources": [
        "wav2vec2"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明复核改写，去除 AI 初稿套话并提炼方言迁移边界"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-e2e",
      "map": "domain",
      "cat": "concept",
      "draft": false,
      "title": "端到端识别：CTC、注意力与 Transducer",
      "oneLine": "用一个神经网络直接把声学特征序列映射为文字，不再拆成多个手工模块。",
      "understanding": [
        "以前的系统要先编一本发音词典，端到端模型不用，听录音、看文字，自己学对应关系。对没有词典的方言，这省了很多事；代价是需要更多“录音配文字”的数据。",
        "CTC、注意力、Transducer 三种做法可以合着用。WenetSpeech-Wu 训练的两个模型（Whisper-medium-Wu 和 Conformer-U2pp-Wu）都把 CTC 和注意力放在一起：前者管先后顺序，后者管上下文。"
      ],
      "learned": [
        {
          "t": "对杭州话这样的低资源方言，不能简单认定某一种方法一定最好，要结合数据量、训练条件和使用需求来选。CTC 结构简单，不需要人工逐帧标注语音与文字的对应关系，训练和推理都较方便。",
          "src": "ctc"
        },
        {
          "t": "注意力机制利用语音上下文逐步生成结果，序列建模能力强，但对训练数据和模型配置要求较高；Transducer（RNN-T）结合语音输入和已生成的文字逐步输出，适合实时识别，但结构和训练更复杂。",
          "src": "las",
          "src2": "rnnt"
        },
        {
          "t": "据此的初步判断（推断，没有杭州话上的直接实验）：数据少时可先以 CTC 结合预训练模型建立基础方案，再比较注意力模型和 Transducer 在同一测试集上的 CER；需要实时转写时再重点考虑 Transducer。这属于未来路线，本项目起步阶段不做训练。"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "传统混合系统把识别拆成声学模型、发音词典和语言模型，分别训练再组合。端到端系统用一个网络直接输出文字，主要有三种训练方式：CTC 引入“空白”符号，自动学习语音帧与文字的对齐；注意力编码器—解码器（如 LAS）像机器翻译一样逐字生成；Transducer（RNN-T）结合两者，适合边说边出字的流式识别。",
      "why": "端到端最重要的变化之一是不再需要人工编写发音词典。对没有标准拼音方案的方言，这降低了门槛，代价是更依赖成对的“录音—文字”数据。",
      "facts": [
        {
          "t": "CTC 由 Graves 等人于 2006 年提出，用于在不知道逐帧对齐的情况下训练序列标注模型。",
          "src": "ctc",
          "verify": "checked"
        },
        {
          "t": "Paraformer 是非自回归的端到端模型，一次并行输出整句，论文报告其在保持精度的同时显著加快推理。",
          "src": "paraformer",
          "verify": "checked"
        }
      ],
      "views": [
        "“不需要发音词典对方言更友好”是本组根据端到端原理作出的推断，尚未找到专门论证该点的文献。"
      ],
      "terms": [
        "g-e2e",
        "g-hybrid-parts",
        "g-ctc",
        "g-attention",
        "g-streaming",
        "g-nar"
      ],
      "links": [
        {
          "to": "d-kaldi",
          "rel": "取代",
          "why": "端到端路线是对传统混合系统的改进"
        },
        {
          "to": "d-wenet",
          "rel": "实现",
          "why": "WeNet 同时支持 CTC 与注意力解码"
        },
        {
          "to": "d-funasr",
          "rel": "实现",
          "why": "Paraformer 是一种非自回归端到端模型"
        },
        {
          "to": "c-develop",
          "rel": "分析",
          "why": "发展观：端到端为什么出现"
        }
      ],
      "sources": [
        "ctc",
        "las",
        "rnnt",
        "paraformer",
        "wuModelHf"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西复核改写，结合 U2++/Whisper 联合 CTC-Attention 实例深化说明"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-pseudo",
      "map": "domain",
      "cat": "method",
      "draft": false,
      "title": "自动标注流水线与伪标签",
      "oneLine": "先用已有模型给海量录音自动转写，再按置信度筛选，作为训练数据。",
      "understanding": [
        "8000 小时录音不可能全靠人听写。WenetSpeech-Wu 的办法是让四个识别系统各写一遍，再投票合成一份，并给出把握有多大。问题是，如果四个系统都不熟悉杭州话，就可能一起写错，而且显得很有把握。",
        "所以自动写出来的文字可以用来训练，考试用的答案还是要由会说方言的人一句一句校对。否则高分可能只说明模型学会了自动转写的毛病。"
      ],
      "learned": [
        {
          "t": "伪标签里的系统性错误可能被后续模型继承。示例（非真实数据）：一段杭州话录音的真实内容是“今天吃饭了吗”，被自动转写成“今天吃饭了嘛”；如果这条错误转写未经检查就进入训练集，类似错误一多，后续模型就会把错误的文字和这种发音联系起来，形成错误传播。"
        },
        {
          "t": "WenetSpeech-Wu 用多种办法降低这种风险：先用 880 小时人工标注的吴语数据微调出两个标注模型（Tele-CTC-FT、Step-Audio2-FT），再与 Dolphin、TeleASR 共四个系统分别转写，用 ROVER 算法按网格搜索得到的权重融合，输出最终文字和置信度；整体只保留置信度高于 0.55 的语句。",
          "src": "wuPaper"
        },
        {
          "t": "它还按任务划分数据质量等级：识别任务的普通质量子集（置信度高于 0.6，约 7388 小时）用于大规模预训练，高质量子集（置信度高于 0.85，约 795 小时）用于更严格的监督微调。",
          "src": "wuPaper"
        },
        {
          "t": "这些方法能降低但不能消除错误：如果几个模型对某种方言有相似的偏差，它们仍可能一起给出错误答案。论文在局限部分也承认，自动或半自动标注仍可能含有噪声。所以还需要人工抽样检查、不同模型交叉验证和独立测试集评估。",
          "src": "wuPaper"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "人工逐句转写 8000 小时方言几乎不可能。WenetSpeech-Wu 的做法是：从多个领域收集公开的吴语音频，用语音活动检测（VAD）切分出有人声的片段，用音质指标过滤，再用多个识别系统自动转写并给出置信度。这类由模型生成、未经逐条人工校对的标签称为伪标签。",
      "why": "它揭示了一个容易忽略的循环：训练数据里的“答案”本身是模型写的。这会影响我们怎样理解排行表上的数字。",
      "facts": [
        {
          "t": "WenetSpeech-Wu 的构建流程包括元数据过滤、基于 WebRTC VAD 的切分、基于 DNSMOS 与信噪比的质量过滤以及自动转写。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "论文在局限部分自述：许多标注由自动或半自动流水线生成；约 37% 的录音无法可靠归属到具体次方言，被标为 Unknown。",
          "src": "wuPaper",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-pseudo",
        "g-vad",
        "g-confidence",
        "g-label"
      ],
      "links": [
        {
          "to": "d-wenetspeech-wu",
          "rel": "构建",
          "why": "数据集就是这样做出来的"
        },
        {
          "to": "e-rel-data-loop",
          "rel": "分析",
          "why": "生态层面的数据循环"
        },
        {
          "to": "c-case-boundary",
          "rel": "依据",
          "why": "边界检查时要考虑标签质量"
        }
      ],
      "sources": [
        "wuPaper"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明复核改写，强化训练集伪标签与人工评测集分离原则"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-kaldi",
      "map": "domain",
      "cat": "tool",
      "draft": false,
      "title": "Kaldi 与传统混合系统",
      "oneLine": "2011 年起广泛使用的开源识别工具包，代表“声学模型 + 词典 + 语言模型”的路线。",
      "understanding": [
        "Kaldi 把识别分成三步：听出是什么音，查词典看是什么字，再看句子通不通。现在的大模型把三步合成了一步，但分开想有助于找错：是音听错了，还是字选错了。",
        "如果用 Kaldi 从头做杭州话，要先定一套杭州话的音标，再请人一个词一个词编词典，工作量很大。本组没有动手试过，只用它来理解识别系统是怎么变过来的。"
      ],
      "learned": [
        {
          "t": "发音词典是从零搭建杭州话混合系统的重要前期难点，但不一定是唯一或最难的部分。Kaldi 的数据准备分“数据”和“语言”两部分，语言部分就包括发音词典和音素集，系统要靠它把文字转换成音素序列。",
          "src": "kaldiDataPrep"
        },
        {
          "t": "对杭州话，编词典有三个难点：一是不能直接套用普通话拼音，要先建立适合杭州话的音素标注体系；二是同一个词可能有不同读音，还受地区和说话人习惯影响，要尽量收集；三是即使用工具生成初稿，也需要熟悉杭州话的人逐条核对。"
        },
        {
          "t": "除了词典，声学模型需要杭州话录音，语言模型需要杭州话文本语料。公开可查的吴语混合系统词典实例包括数据堂在 ModelScope 等平台介绍的《上海方言发音词典》（收录 5 万余条上海话词汇及专属音素、声调标注），杭州话目前尚缺同等规模的开源发音词典。",
          "src": "msShLex"
        }
      ],
      "verify": "checked",
      "level": "todo",
      "what": "Kaldi 把识别拆成声学模型、发音词典、语言模型和解码图，各部分可以单独改进。在端到端模型普及之前，它是学术界和工业界最常用的开源识别工具之一。今天学习它的主要意义，在于理解语音识别问题是怎样被拆解的。",
      "why": "发展观的起点：后来的端到端路线，解决的正是混合系统“模块多、依赖词典、需要逐帧对齐”的麻烦。",
      "facts": [
        {
          "t": "Kaldi 论文《The Kaldi Speech Recognition Toolkit》发表于 IEEE ASRU 2011 研讨会（2011 年 12 月，美国夏威夷），第一作者是 Daniel Povey，共 13 位作者。",
          "src": "kaldiPaper",
          "verify": "checked",
          "check": "已复核：蔡麦西、梁思明 2026-11-30"
        }
      ],
      "terms": [
        "g-hybrid",
        "g-hybrid-parts"
      ],
      "links": [
        {
          "to": "d-e2e",
          "rel": "被取代",
          "why": "端到端路线解决了它的部分问题"
        },
        {
          "to": "c-develop",
          "rel": "分析",
          "why": "发展观案例"
        }
      ],
      "sources": [
        "kaldiPaper",
        "kaldi",
        "msShLex"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明复核改写，补充上海方言发音词典实例并如实标注为“待深入学习”"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "d-wenet",
      "map": "domain",
      "cat": "tool",
      "draft": false,
      "title": "WeNet：面向生产部署的端到端工具包",
      "oneLine": "为实际使用设计的端到端工具包，同一个模型既能边听边出字，也能整句识别。",
      "understanding": [
        "WeNet 关心的是模型训练好以后怎样用得起来。它的 U2/U2++ 结构用同一个模型做两件事：先边听边出字，等一句说完再整体改一遍。一次听多长（chunk_size）可以调，短一点出字快，长一点更准。",
        "WenetSpeech-Wu 里的 Conformer-U2pp-Wu 就是这种结构，从零开始用吴语数据训练，字错误率 15.14%，和微调过的 Whisper-medium-Wu（14.33%）差不多。本站“试音”页用的就是它。"
      ],
      "learned": [
        {
          "t": "WeNet 更侧重端到端识别模型本身的统一运行与部署：它用 U2 统一两遍识别框架，让同一个模型支持流式和非流式识别，开发者可以通过调整音频分块大小（chunk_size），在识别延迟和准确率之间权衡。",
          "src": "wenetRuntime"
        },
        {
          "t": "FunASR 更侧重整合多种语音处理能力：除了识别，还有语音活动检测（VAD）、标点预测和说话人相关处理；部署上提供实时（online）、非实时一句话（offline）和两者协同的两遍识别（2pass）三种模式，两遍识别先实时输出初步结果，句尾再用高精度模型修正。",
          "src": "funasrOnline",
          "src2": "funAsrKit"
        },
        {
          "t": "据此的初步取舍（推断）：主要需求是实时识别时可以先研究 WeNet；还需要组合 VAD、标点恢复等功能时可以重点看 FunASR。两者并不对立，实际效果还受模型大小、硬件、并发数和运行环境影响，真正选择时要按准确率、延迟、硬件资源、并发能力和开发成本实际测试。"
        }
      ],
      "verify": "checked",
      "level": "understood",
      "what": "WeNet 的设计原则是“生产优先”：从训练到在手机、服务器上部署提供完整方案。它采用 CTC 与注意力解码相结合的统一模型，同一个模型既能边说边出字（流式），也能整句识别（非流式）。WenetSpeech-Wu 发布的 Conformer-U2pp-Wu 模型就属于这一体系。",
      "why": "它代表工程路线关心的问题：不只是准确率，还有延迟、模型体积和部署成本。",
      "facts": [
        {
          "t": "WeNet 论文题为“面向生产的流式与非流式端到端语音识别工具包”。",
          "src": "wenet",
          "verify": "checked"
        },
        {
          "t": "WenetSpeech-Wu 发布的 Conformer-U2pp-Wu 从零开始用吴语数据训练，在其基准 ASR 测试集上 CER 为 15.14%。",
          "src": "wuRepo",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-streaming",
        "g-ctc",
        "g-attention",
        "g-e2e"
      ],
      "links": [
        {
          "to": "d-e2e",
          "rel": "实现",
          "why": "实现了 CTC/注意力统一模型"
        },
        {
          "to": "e-aslp",
          "rel": "合作开发",
          "why": "与该团队关系密切（具体分工待核实）"
        }
      ],
      "sources": [
        "wenet",
        "wenetRepo",
        "wuRepo",
        "wuModelHf",
        "sherpaWu"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新"
        },
        {
          "v": "v0.7",
          "note": "梁思明、蔡麦西复核改写，结合 Conformer-U2pp-Wu 参数与部署权衡定稿"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "e-cloud-asr",
      "map": "eco",
      "plain": true,
      "cat": "commerce",
      "draft": false,
      "title": "腾讯云语音识别",
      "oneLine": "闭源云接口，2021 年起列出杭州话；在公开的吴语基准上测得 CER 约 29%。",
      "understanding": [
        "腾讯云在图上两边都出现：产品说明里写着支持杭州话，开源团队又用吴语测试集给它打过分，字错误率 29.48%。不过那份测试集里是上海话、苏州话，没有杭州话。",
        "商业服务不公开模型，但别人可以拿同一份录音去测它。这是目前外人了解它水平的主要办法。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "许多企业把语音识别做成云端接口：上传音频，返回文字，按调用量计费，模型本身看不到。腾讯云的产品动态显示，2021 年 12 月它的识别接口新增 23 种方言，其中就有杭州话；2026 年 6 月又新增“吴语”等选项。另一边，WenetSpeech-Wu 的排行表收录了腾讯云 ASR：在吴语识别测试集上 CER 为 29.48%，优于多数未经吴语微调的开源模型，但明显不如用吴语数据训练的开源模型。",
      "why": "它同时出现在“闭源一侧”和“开源一侧”：产品说明里列着杭州话，学术基准又给它打了分。这是本图唯一一处两边相遇、能直接比较的地方。",
      "facts": [
        {
          "t": "腾讯云 ASR 在 WenetSpeech-Wu-Bench ASR 测试集上 CER 为 29.48%。",
          "src": "wuRepo",
          "verify": "checked"
        },
        {
          "t": "腾讯云产品动态：2021 年 12 月，语音识别产品新增四川话、武汉话、苏州话、杭州话等方言，合计支持 23 种方言。",
          "src": "tencentAsrLog",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "腾讯云产品动态：2026 年 6 月，16k_zh_en 引擎新增支持潮汕话、宁波话、无锡话、吴语。",
          "src": "tencentAsrLog",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "views": [
        "商用服务版本会更新，排行表只代表测试当时的结果。",
        "基准上的 29.48% 是吴语测试集（上海话、苏州话等）的整体成绩，不能说明它对杭州话识别得多好。"
      ],
      "terms": [
        "g-cer",
        "g-bench",
        "g-open-weights",
        "g-verifiable"
      ],
      "links": [
        {
          "to": "c-case-compare",
          "rel": "依据",
          "why": "作为比较中的一个参照点"
        },
        {
          "to": "e-aslp",
          "rel": "被评测",
          "why": "开源团队的吴语测试集给它打过分"
        },
        {
          "to": "e-iflytek",
          "rel": "竞争",
          "why": "都在产品说明里列出了杭州话（竞争关系是推断）",
          "inferred": true
        },
        {
          "to": "e-rel-coverage",
          "rel": "碰撞",
          "why": "杭州话“被听见”的商业一侧"
        }
      ],
      "sources": [
        "wuRepo",
        "tencentAsrLog"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.4",
          "note": "从“商用云服务”泛称改为具体的腾讯云；补充其杭州话支持"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "e-openai",
      "map": "eco",
      "plain": true,
      "cat": "open",
      "draft": false,
      "title": "OpenAI（Whisper）",
      "oneLine": "发布 Whisper 并以 MIT 许可证开源权重，使它成为许多方言微调工作的起点。",
      "understanding": [
        "OpenAI 没有专门做吴语，但它把 Whisper 公开了，别人才能在它上面接着训练出 Whisper-medium-Wu，字错误率从 78.24% 降到 14.33%。",
        "一家机构公开了什么，会影响别人从哪里起步。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "2022 年，OpenAI 公开了 Whisper 的论文、代码和模型权重。开放权重意味着学术团队可以在其上继续微调，WenetSpeech-Wu 发布的 Whisper-medium-Wu 就是一例。",
      "why": "展示“一项开放成果被另一项成果采用和改进”的生态关系。",
      "facts": [
        {
          "t": "Whisper 代码与权重以 MIT 许可证发布。",
          "src": "whisperRepo",
          "verify": "checked"
        },
        {
          "t": "OpenAI 的语音转文字文档列出的语言里有普通话和粤语，没有点名吴语。",
          "src": "openaiStt",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        }
      ],
      "terms": [
        "g-license",
        "g-finetune",
        "g-pretrained"
      ],
      "links": [
        {
          "to": "d-whisper",
          "rel": "发布",
          "why": "发布 Whisper"
        },
        {
          "to": "e-aslp",
          "rel": "被采用",
          "why": "Whisper-medium 被微调为 Whisper-medium-Wu"
        }
      ],
      "sources": [
        "whisperPaper",
        "whisperRepo",
        "openaiStt"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.4",
          "note": "归入“开源阵营”"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "补接口文档的语言列表"
        }
      ],
      "unknowns": [
        "OpenAI 的接口听杭州话实际效果怎样？没有公布，本组也没有测。"
      ]
    },
    {
      "id": "e-rule-consent",
      "map": "eco",
      "plain": true,
      "cat": "folk",
      "draft": false,
      "title": "个人信息保护规则：声纹与单独同意",
      "oneLine": "声纹属于敏感个人信息，每一条采集录音的线上都要过这道“关”。",
      "understanding": [
        "规则不采集录音，也不训练模型，但决定了别人能用什么方式拿到声音。图上每条采集线都盖了一个“关”字，因为声音离开说话人的那一刻，就要先取得同意。",
        "录音能不能用，要看当时有没有说清用途、对方有没有同意，不能只看目的好不好。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "在生态地图上，这张卡画成每一条“采集录音”关系线上的朱色“关”字印：研究团队收集网上视频、平台众包录音、媒体公益招募、数据商付费采集，都要经过它。点任意一个“关”字印都会回到这里。下面两条规定说明，声纹在国内属于需要特别保护的个人生物识别信息。如果以后本组要录他人说杭州话，即使只是课程作业，也应做到：说明用途、只采集必要内容、不公开原始录音、允许对方随时撤回同意。",
      "why": "规则本身不采集、不训练，却决定了其他每一股势力能怎样拿到声音；把它画成“关”，比画成一个地点更接近它在生态里的位置。",
      "facts": [
        {
          "t": "《个人信息保护法》第二十八条把“生物识别”信息列为敏感个人信息，处理这类信息要有特定目的和充分必要性，并取得单独同意。",
          "src": "pipl",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "国家标准 GB/T 35273-2020 附录 B 在“个人生物识别信息”里明确列出了声纹。",
          "src": "gbt35273",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "《个人信息保护法》第二十九条：处理敏感个人信息应当取得个人的单独同意；法律、行政法规规定要书面同意的，照规定办。",
          "src": "pipl",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        },
        {
          "t": "国家标准 GB/T 41807-2022（推荐性，2023 年 5 月 1 日实施）第 6.4 条：在科学实验和测试中采集声纹，应当出示知情同意书并取得书面同意，电子方式也可以，附录 B 有示例。它还要求文件名不暴露身份、实验结束后及时删除。",
          "src": "gbt41807",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        }
      ],
      "views": [
        "课程作业录几句话算不算“科学实验”，标准没有明说。本组打算按严的做：先出示同意书，取得书面（含电子）同意，不公开原始录音。这是本组的做法，不是法律意见。"
      ],
      "terms": [
        "g-sensitive-pi",
        "g-consent"
      ],
      "links": [
        {
          "to": "d-task-hz",
          "rel": "约束",
          "why": "典型任务的测试录音要先取得说话人同意"
        },
        {
          "to": "e-speakers",
          "rel": "保护",
          "why": "规则保护的是说话人本人"
        },
        {
          "to": "e-yubao",
          "rel": "相关",
          "why": "同属数据使用规则"
        }
      ],
      "sources": [
        "pipl",
        "gbt35273",
        "gbt41807"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.4",
          "note": "从单独的命题改为采集关系线上的“关卡”"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "补个人信息保护法第二十九条和声纹国家标准"
        }
      ]
    },
    {
      "id": "e-hf",
      "map": "eco",
      "plain": true,
      "cat": "river",
      "draft": false,
      "title": "Hugging Face：国际模型与数据集托管平台",
      "oneLine": "托管模型与数据集的国际开源平台，WenetSpeech-Wu 的基准和模型都放在这里。",
      "understanding": [
        "Hugging Face 像一个公共仓库，数据、测试集和模型都放在上面，谁都能下载同一份来测。",
        "大家都依赖同一个网站也有风险：它打不开时，后面的事就做不了。所以本站“试音”页优先读放在本站的模型文件。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "研究团队把数据集、模型权重和说明文档（模型卡）上传到平台，其他人可以直接下载、推理或微调。它是开源生态的基础设施之一。",
      "why": "许多下游使用者依赖同一个平台：一旦访问受限，整条链条都会受影响。",
      "facts": [
        {
          "t": "WenetSpeech-Wu-Bench 与 WSWu 系列模型托管于 Hugging Face。",
          "src": "wuRepo",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-bench",
        "g-finetune",
        "g-inference"
      ],
      "links": [
        {
          "to": "d-wenetspeech-wu",
          "rel": "托管",
          "why": "托管基准与模型"
        }
      ],
      "sources": [
        "hf",
        "wuBench"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "国内普通网络访问 Hugging Face 稳不稳定？镜像站能不能代替？还没有实测。"
      ]
    },
    {
      "id": "e-aslp",
      "map": "eco",
      "plain": true,
      "cat": "open",
      "draft": false,
      "title": "西北工业大学 ASLP 实验室（谢磊）",
      "oneLine": "音频、语音与语言处理研究组，发布了 WenetSpeech 系列方言数据集。",
      "understanding": [
        "吴语数据、测试集和微调好的模型，都出自这个实验室和合作单位。它把测试办法也公开了，所以别人能复查；测试集里只有上海话、苏州话和混说，这一点也写明了。",
        "它是本组最常用的参照，同时也说明了一件事：目前能公开复查的吴语成绩里，没有杭州话。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "与本选题相关的主要贡献：与合作单位联合发布 WenetSpeech-Wu（吴语）数据集、评测基准与模型；仓库首页还列出了 WenetSpeech-Yue（粤语，约 21800 小时）和 WenetSpeech-Chuan（川渝方言，约 10000 小时）。入选理由：它是目前公开吴语语音资源的主要提供者。",
      "why": "本组典型任务需要的数据、基准和可微调模型，都可以追溯到这个团队。",
      "facts": [
        {
          "t": "WenetSpeech-Wu 论文末位作者为谢磊（Lei Xie），作者包括张彬彬（Binbin Zhang）等，单位含西北工业大学 ASLP 实验室。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "WenetSpeech-Wu 仓库首页列出 WenetSpeech-Yue（21800 小时）与 WenetSpeech-Chuan（10000 小时）。",
          "src": "wuRepo",
          "verify": "checked"
        },
        {
          "t": "据 WenetSpeech-Wu 官方仓库与论文署名，该项目由西北工业大学 ASLP 实验室、北京希尔贝壳（AISHELL）、WeNet 开源社区、阶跃星辰（Moonstep AI）、西交利物浦大学与上海包玉刚实验学校共 6 家单位联合完成。",
          "src": "wuRepo",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "views": [
        "6 家署名单位里有高校、开源社区、数据公司和大模型公司，说明这类数据集往往要几方一起才做得出来。"
      ],
      "terms": [
        "g-bench",
        "g-finetune",
        "g-subdialect"
      ],
      "links": [
        {
          "to": "d-wenetspeech-wu",
          "rel": "发布",
          "why": "发布吴语数据集与基准"
        },
        {
          "to": "d-finetune",
          "rel": "提供",
          "why": "发布了 Whisper-medium-Wu 等微调模型"
        },
        {
          "to": "e-hf",
          "rel": "依赖",
          "why": "通过 Hugging Face 分发数据与模型"
        },
        {
          "to": "e-interspeech",
          "rel": "发表于",
          "why": "语音研究常在这里发表（推断）",
          "inferred": true
        },
        {
          "to": "e-wenet-community",
          "rel": "合作",
          "why": "共同开发 WeNet，并以 WenetSpeech 之名发布方言数据集"
        },
        {
          "to": "e-speakers",
          "rel": "收集",
          "why": "从网上公开视频、节目中收集吴语语音",
          "gate": true
        }
      ],
      "sources": [
        "wuPaper",
        "wuRepo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.7",
          "note": "巩志栋、蔡麦西核实补全 6 家联合署名单位及其产学研分工关系"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "6 家单位各出了多少录音、人工和算力？论文没有写。"
      ]
    },
    {
      "id": "e-yubao",
      "map": "eco",
      "plain": true,
      "cat": "folk",
      "draft": false,
      "title": "中国语言资源保护工程",
      "oneLine": "国家组织的方言调查与音像采录工程；它是文化档案，不等于可用的训练数据。",
      "understanding": [
        "语保工程录方言是为了保存和研究。录音在那里，不等于可以拿来训练模型。",
        "所以找到录音以后，要先看清楚授权。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "由教育部、国家语委组织，对全国方言进行调查和音像采录，部分成果通过采录展示平台公开。这些录音的目的是保存和研究，能否用于训练商业模型，需要看具体的授权条款。",
      "why": "体现“规则与责任”这条生态维度：数据存在，不代表可以拿来训练。",
      "facts": [
        {
          "t": "中国语言资源保护工程由教育部、国家语委于 2015 年 5 月启动；一期在 2019 年完成，二期于 2021 年 4 月启动。",
          "src": "yubaoNews",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "整理语保资料的开源项目列出了两个杭州调查点：上城和西湖。",
          "src": "yubaoRepo",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        }
      ],
      "terms": [
        "g-license"
      ],
      "links": [
        {
          "to": "e-rule-consent",
          "rel": "相关",
          "why": "同属数据权利与使用规则问题"
        },
        {
          "to": "e-rel-data-loop",
          "rel": "对照",
          "why": "与“从公开视频收集数据”的做法对照"
        }
      ],
      "sources": [
        "yubao",
        "yubaoNews",
        "yubaoRepo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "补两个杭州调查点"
        }
      ]
    },
    {
      "id": "e-waytoagi",
      "map": "eco",
      "plain": true,
      "cat": "river",
      "draft": false,
      "title": "WaytoAGI：综合性 AI 学习资源入口",
      "oneLine": "课程推荐的综合性 AI 学习社区；本组实查了其中语音转写与字幕工具条目，适合找工具线索但不能替代专业文献。",
      "understanding": [
        "课程第 3 讲课件（第 33、58 页）推荐的 AI 学习网站，把常见的语音转文字工具列成了清单，刚入门时找工具很方便。",
        "2026-11-30 巩志栋、蔡麦西读了站内《音频转文字》等页面，发现回答由大模型生成，有错别字（把 whisper 写成 wishper），还说某些工具“准确率接近 100%”，没有区分普通话和方言。所以我们只拿它找线索，准确率要看论文和实测。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "课程推荐的综合性 AI 学习社区与飞书知识库（非语音或方言专门机构）。2026-11-30 本组阅读核查了其飞书知识库主入口及站内《音频转文字》（question/32357）、《视频音频翻译成中文》（question/53681）两篇语音相关材料。",
      "why": "作为了解 AI 工具和大模型整体动态的入口，帮助理解语音模型所处的更大背景。",
      "facts": [
        {
          "t": "课程第 3 讲课件第 33 页推荐 WaytoAGI 飞书知识库用于“看最新工具、学真实案例、找使用方法”。",
          "src": "waytoagiWiki",
          "src2": "zjuLecture3",
          "verify": "checked",
          "check": "已复核：巩志栋 2026-11-30"
        },
        {
          "t": "2026-11-30 核查 WaytoAGI 站内《音频转文字》（#32357）与《视频音频翻译》（#53681）页面：前者推介了 OpenAI Whisper（限制 25 MB）与 whisper-jax，后者整理了飞书妙记、通义听悟、讯飞听见等工具，页面底部均注明“内容由 AI 大模型生成，请仔细甄别”，未涉及吴语或杭州话专门评测。",
          "src": "waytoagiAsr",
          "src2": "waytoagiSub",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "terms": [],
      "links": [
        {
          "to": "e-arxiv",
          "rel": "对照",
          "why": "一个是综合入口，一个是一手论文来源"
        }
      ],
      "sources": [
        "waytoagi",
        "waytoagiWiki",
        "waytoagiAsr",
        "waytoagiSub",
        "zjuLecture3"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建（待阅读）"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.7",
          "note": "巩志栋、蔡麦西完成 3 篇材料阅读核查，补充具体链接、核查日期与批判性判断"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "飞书知识库里有没有个人微调方言模型的经验？还没有读完。"
      ]
    },
    {
      "id": "e-arxiv",
      "map": "eco",
      "plain": true,
      "cat": "river",
      "draft": false,
      "title": "arXiv 预印本（eess.AS / cs.SD）",
      "oneLine": "新论文最早公开的地方，WenetSpeech-Wu 就是先在这里发布的。",
      "understanding": [
        "新论文往往先发在这里，WenetSpeech-Wu 也是。它快，但没有经过同行审查。",
        "在这里看到的内容我们先记为“待核实”，读过以后再放进地图。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "arXiv 是公开的预印本平台，eess.AS（音频与语音处理）和 cs.SD（声音）两个分类收录语音方向的论文。预印本未经同行评审，可信度需要读者自己判断。",
      "why": "本组每周检查地图时的主要信息来源。新论文先作为“待核实线索”，经组员阅读后再进入正式地图。",
      "facts": [
        {
          "t": "WenetSpeech-Wu 于 2026 年 1 月 16 日以 arXiv:2601.11027 公开，分类为 cs.SD。",
          "src": "wuPaper",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-preprint",
        "g-peer-review"
      ],
      "links": [
        {
          "to": "c-habits",
          "rel": "支撑习惯",
          "why": "每周检查一次新论文"
        },
        {
          "to": "d-path",
          "rel": "学习入口",
          "why": "自主拓展的入口"
        }
      ],
      "sources": [
        "arxivAS",
        "wuPaper"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "怎样从每周几十篇语音论文里快速挑出和方言有关的？"
      ]
    },
    {
      "id": "e-interspeech",
      "map": "eco",
      "plain": true,
      "cat": "river",
      "draft": false,
      "title": "会议：Interspeech 与 ICASSP",
      "oneLine": "语音领域两个重要的国际学术会议，是追踪新方法的主要入口。",
      "understanding": [
        "会议论文要经过同行审查，比预印本慢，也更可靠一些。CCF 给会议分了级，但级别不能代表每一篇的质量，还是要看它测了什么、怎么测的。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "Interspeech 由国际语音通信协会（ISCA）主办，论文集在 ISCA Archive 免费公开；ICASSP 由 IEEE 信号处理学会主办，覆盖更广的信号处理领域。例如 Paraformer 的论文发表于 Interspeech 2022。",
      "why": "作业要求标注会议类别并注明目录版本。会议级别只是线索，不能用来判断单篇论文的质量。",
      "facts": [
        {
          "t": "Paraformer 发表于 Interspeech 2022。",
          "src": "paraformer",
          "verify": "checked"
        },
        {
          "t": "对照中国计算机学会（CCF）《推荐国际学术会议和期刊目录》：ICASSP 与 INTERSPEECH 均归属“计算机图形学与多媒体”领域；在 2022 年版目录中 INTERSPEECH 为 C 类，而在 2026 年修订目录 PDF 中两者均列为 B 类。",
          "src": "ccf2026",
          "src2": "ccf2022",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "terms": [
        "g-peer-review",
        "g-ccf"
      ],
      "links": [
        {
          "to": "e-arxiv",
          "rel": "互补",
          "why": "会议论文通常先以预印本出现"
        },
        {
          "to": "d-funasr",
          "rel": "发表",
          "why": "Paraformer 发表于 Interspeech"
        }
      ],
      "sources": [
        "isca",
        "ccf",
        "ccf2026",
        "ccf2022",
        "paraformer"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.7",
          "note": "蔡麦西复核 CCF 学科归属与 2022/2026 版本差异说明"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "e-rel-coverage",
      "map": "eco",
      "plain": true,
      "cat": "relation",
      "draft": false,
      "title": "碰撞线：杭州话被谁“听见”了",
      "oneLine": "开源 × 商业：商业产品说自己听得懂杭州话，公开测试里却没有杭州话，外人没法检验。",
      "understanding": [
        "开源一方的成绩可以复查，但没有杭州话；商业一方说支持杭州话，成绩又不公开。只看哪一边，都答不出“机器到底能不能听懂杭州话”。",
        "2026 年 1 月有一篇论文公布了杭州话的成绩，但录音没有公开，别人还是没法复查。所以最缺的是一份公开的杭州话测试集，小一点也行。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "原来只看了开源一侧：WenetSpeech-Wu 的识别测试集只有上海话、苏州话和混说，Meta 的 Omnilingual ASR 也没有吴语。把商业一侧放进来，情况就不一样了：腾讯云 2021 年、讯飞输入法 2022 年都列出了杭州话，数据堂在出售 248 小时杭州话录音。做杭州话的人是有的，只是成绩没法用公开测试集检验。这条线把两方画成一条江的两岸：一岸说自己支持杭州话，一岸的成绩能复查、但没有杭州话。",
      "why": "它说明本站主线最后一步的问题在哪里：不只是数据少，还要看数据在谁手里、成绩能不能复查。",
      "flow": [
        {
          "name": "商业一岸：宣称支持杭州话",
          "steps": [
            {
              "n": "e-datatang",
              "note": "出售 248 小时杭州方言数据"
            },
            {
              "n": "e-iflytek",
              "note": "2022 年输入法加入杭州话"
            },
            {
              "n": "e-cloud-asr",
              "note": "2021 年接口列出杭州话"
            }
          ]
        },
        {
          "name": "开源一岸：可核验，但没有杭州话",
          "steps": [
            {
              "n": "e-aslp",
              "note": "吴语基准只测上海话、苏州话"
            },
            {
              "n": "e-wenet-community",
              "note": "以 WenetSpeech-Wu 之名公开发布"
            },
            {
              "n": "e-hf",
              "note": "基准与模型公开托管"
            }
          ]
        }
      ],
      "facts": [
        {
          "t": "Bench 的 ASR 测试集包括上海话、苏州话和与普通话混说的语音。",
          "src": "wuRepo",
          "verify": "checked"
        },
        {
          "t": "论文局限部分指出，各次方言与领域的数据分布不完全平衡，可能影响对较少代表的变体的泛化。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "腾讯云产品动态：2021 年 12 月新增的 23 种方言中包括杭州话。",
          "src": "tencentAsrLog",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "2022 年 6 月的报道称，讯飞输入法新版加入杭州话识别。",
          "src": "iflyHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "Meta Omnilingual ASR 的语言列表里没有吴语（wuu）。",
          "src": "omniRepo",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "2026 年 1 月的一篇论文（作者来自加州大学伯克利分校和腾讯 AI Lab）用 15 小时杭州话录音做测试：论文自己的模型字错误率 4.95%，通用中文模型 Paraformer 46.10%、FireRed-AED 37.73%。论文说训练用了 234 小时杭州话，这批数据是内部数据，没有公开。",
          "src": "hzCerPaper",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        },
        {
          "t": "2026 年 2 月，《杭州日报》刊登招募“老杭州”录音的消息，由浙江大学文学院和阿里 AI Data 牵头，志愿者有报酬；同月《都市快报》报道已有近千人参加。",
          "src": "hzDaily",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核",
          "src2": "dsDaily"
        }
      ],
      "views": [
        "“听见”和“听准”是两回事：产品说明里列出杭州话，只说明厂商宣称支持，不说明识别得有多准。",
        "闭源产品没有公开杭州话成绩，可能是商业保密，也可能是效果还不够好拿出来。两种解释本组都无法排除。"
      ],
      "terms": [
        "g-subdialect",
        "g-generalize",
        "g-low-resource",
        "g-open-weights",
        "g-verifiable"
      ],
      "links": [
        {
          "to": "d-wenetspeech-wu",
          "rel": "依据",
          "why": "观察来自该数据集的统计"
        },
        {
          "to": "c-case-boundary",
          "rel": "分析",
          "why": "认知地图中的边界检查"
        }
      ],
      "sources": [
        "wuRepo",
        "wuPaper",
        "tencentAsrLog",
        "iflyHz",
        "datatangHz",
        "omniRepo",
        "hzCerPaper",
        "hzDaily",
        "dsDaily"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.4",
          "note": "从“关系专题”卡片改为“开源 × 商业”的碰撞线；加入商业一侧，结论随之修改"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "补杭州话成绩和 2026 年招募录音的报道"
        }
      ],
      "unknowns": [
        "这次招募录到的杭州话，以后会不会公开给大家用？"
      ]
    },
    {
      "id": "e-rel-data-loop",
      "map": "eco",
      "plain": true,
      "cat": "relation",
      "draft": false,
      "title": "碰撞线：声音流向哪一方",
      "oneLine": "民间 × 开源、民间 × 商业：同一种声音，可以经由公开视频、公益招募或付费采集，流进开源数据集或商业产品。",
      "understanding": [
        "声音都从说话人那里来，去处却不同：有的进了开源数据集，谁都能下载；有的进了公司的产品，外人看不到。",
        "几条路的差别主要在三件事：谁付钱，谁得到模型，说话人当初同意了什么。所以每条路的第一段都盖着“关”字。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "原来只画了一条链（以 WenetSpeech-Wu 为例）：一、方言使用者和内容创作者在网上发布新闻、Vlog、广播剧等；二、研究团队收集这些语音，用已有识别系统自动转写；三、发布数据集和基准，托管于开源平台；四、其他团队用这些数据微调 Whisper 等模型；五、更好的模型又可以用来标注更多数据（循环）。现在把它扩成三条河道：开源河道就是上面这条；招募河道是媒体与企业联合，向公众征集杭州话录音；商品河道是数据商付费请本地人照稿朗读，再把数据卖给 AI 公司。三条河道的源头都是说话人，每条都要过“个人信息保护”这一关。",
      "why": "这是生态地图里技术逻辑（数据决定能力）、商业逻辑（谁付费、谁受益）和规则与责任（谁同意了什么）三条维度的交汇点。",
      "flow": [
        {
          "name": "开源河道",
          "steps": [
            {
              "n": "e-speakers"
            },
            {
              "n": "e-aslp",
              "note": "收集公开视频，自动转写",
              "gate": true
            },
            {
              "n": "e-wenet-community",
              "note": "以 WenetSpeech 之名发布"
            },
            {
              "n": "e-hf",
              "note": "数据集与模型公开托管"
            }
          ]
        },
        {
          "name": "招募河道",
          "steps": [
            {
              "n": "e-speakers"
            },
            {
              "n": "e-iflytek",
              "note": "联合中国蓝TV招募“杭州乡音发音人”",
              "gate": true
            }
          ]
        },
        {
          "name": "商品河道",
          "steps": [
            {
              "n": "e-speakers"
            },
            {
              "n": "e-datatang",
              "note": "付费照稿朗读，人工校对",
              "gate": true
            },
            {
              "n": "e-cloud-asr",
              "note": "卖给 AI 公司（买家未公开，推断）",
              "inferred": true
            }
          ]
        }
      ],
      "facts": [
        {
          "t": "WenetSpeech-Wu 的数据领域包括新闻、文化、Vlog、娱乐、教育、播客、评论、访谈、广播剧、音乐节目、有声书。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "论文自述许多标注由自动或半自动流水线生成。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "讯飞输入法联合中国蓝TV发起“寻找杭州乡音发音人”活动，参与者扫码即可在小程序上参与录音。",
          "src": "iflyHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "数据堂的杭州方言数据由 370 名杭州本地发音人照稿朗读录制，产品页称“经多家 AI 公司验证”。",
          "src": "datatangHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "views": [
        "第五步“循环”是本组根据流水线结构作出的推断，论文中没有直接这样表述。",
        "招募来的录音是否用来训练商业模型、数据商的数据卖给了哪家公司，都没有公开记录；商品河道的最后一段用虚线表示推断。"
      ],
      "terms": [
        "g-pseudo",
        "g-finetune",
        "g-bench"
      ],
      "links": [
        {
          "to": "d-pseudo",
          "rel": "技术环节",
          "why": "第二步就是自动标注流水线"
        },
        {
          "to": "e-aslp",
          "rel": "参与者",
          "why": "第二、三步的执行者"
        },
        {
          "to": "e-hf",
          "rel": "参与者",
          "why": "第三步的平台"
        },
        {
          "to": "e-openai",
          "rel": "参与者",
          "why": "第四步被微调的模型来源"
        },
        {
          "to": "e-yubao",
          "rel": "对照",
          "why": "另一种数据来源：有组织的调查采录"
        }
      ],
      "sources": [
        "wuPaper",
        "iflyHz",
        "datatangHz"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.4",
          "note": "从“关系专题”卡片改为“民间 × 开源 / 商业”的碰撞线，由一条链扩为三条河道"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "视频作者知不知道自己的声音进了训练数据？论文里关于授权的说明还没有细读。"
      ]
    },
    {
      "id": "e-wenet-community",
      "map": "eco",
      "plain": true,
      "cat": "open",
      "draft": false,
      "title": "WeNet 开源社区（张彬彬）",
      "oneLine": "出门问问与西工大合办的开源语音社区；WenetSpeech 系列方言数据集都以它的名字发布。",
      "understanding": [
        "WeNet 由一家公司和一所大学一起做出来，后来的方言数据集又用了社区的名字。所以开源这一方不只有大学，同一批人可能一边做产品，一边发数据。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "WeNet 是一个面向生产的端到端语音识别工具包，最早由出门问问（Mobvoi）和西北工业大学 ASLP 实验室共同开发，作者单位里同时署名“WeNet 开源社区”。后来的 WenetSpeech 系列数据集（普通话、粤语、川渝话、吴语）都沿用了这个名字，WenetSpeech-Wu 的作者里也有两位署名 WeNet 开源社区。",
      "why": "它把高校和企业连在一起：同一批人既在公司做产品，又在开源社区发数据。",
      "facts": [
        {
          "t": "WeNet 论文的作者单位包括西北工业大学 ASLP 实验室、出门问问（Mobvoi Inc.）和 WeNet 开源社区。",
          "src": "wenet",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "WenetSpeech-Wu 论文中，张彬彬（Binbin Zhang）和朱鹏程（Pengcheng Zhu）的单位署名为 WeNet 开源社区。",
          "src": "wuPaper",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "views": [
        "社区成员同时在企业和高校任职，这种“一人两边”的结构可能让开源数据更贴近产品需求。这是推断。"
      ],
      "terms": [
        "g-e2e",
        "g-license",
        "g-open-weights"
      ],
      "links": [
        {
          "to": "d-wenet",
          "rel": "开发",
          "why": "WeNet 工具包本身"
        },
        {
          "to": "e-hf",
          "rel": "依赖",
          "why": "数据集与模型托管在 Hugging Face"
        }
      ],
      "sources": [
        "wenet",
        "wenetRepo",
        "wuPaper"
      ],
      "history": [
        {
          "v": "v0.4",
          "note": "创建（生态地图按势力重组）"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "这个社区的经费从哪里来？没有查到说明。"
      ]
    },
    {
      "id": "e-iflytek",
      "map": "eco",
      "plain": true,
      "cat": "commerce",
      "draft": false,
      "title": "科大讯飞（刘庆峰）",
      "oneLine": "商业阵营的代表：输入法 2022 年加入杭州话，董事长刘庆峰宣布方言识别覆盖 202 种方言。",
      "understanding": [
        "讯飞先把杭州话做进输入法，再联合媒体招募发音人，后来又宣布支持 202 种方言，杭州话也在列表里。但它没有公布每种方言的准确率。",
        "所以“支持杭州话”只能说明有人在做，听得准不准还要自己测。“试音”页可以把别的软件写出的字粘进来算分。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "2022 年 6 月的报道称，讯飞输入法新版加入杭州话识别，同时联合中国蓝TV发起“寻找杭州乡音发音人”活动。讯飞开放平台现在提供“方言大模型”接口，文档写明支持 202 种方言免切换。它的模型和训练数据都不公开。",
      "why": "在“杭州话有没有被机器听见”这个问题上，讯飞是一个直接的反例：商业产品早已宣称支持杭州话。但它的准确率没有放到公开基准上，外人无法核验。",
      "facts": [
        {
          "t": "2022 年 6 月的报道称，讯飞输入法 Android 和 iOS 新版加入杭州话识别，并联合中国蓝TV发起“寻找杭州乡音发音人”活动。",
          "src": "iflyHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "讯飞开放平台“方言大模型”文档写明支持普通话、简单英语和 202 种方言免切换。",
          "src": "iflyDialect",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "2024 年 10 月 24 日的科大讯飞全球 1024 开发者节上，董事长刘庆峰宣布语音识别实现全国地级市方言全覆盖，含 288 个地市 202 种方言。",
          "src": "iflyNews2024",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "讯飞语音转写接口的文档列出了 202 种方言，其中有杭州话，没有写准确率。",
          "src": "iflyList",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        }
      ],
      "views": [
        "第一条来自转载的企业宣传稿，只能说明“宣称支持”，不能说明识别得有多准。"
      ],
      "terms": [
        "g-open-weights",
        "g-verifiable"
      ],
      "links": [
        {
          "to": "e-speakers",
          "rel": "招募",
          "why": "联合中国蓝TV向公众征集杭州话录音",
          "gate": true
        },
        {
          "to": "e-rel-coverage",
          "rel": "碰撞",
          "why": "杭州话“被听见”的商业一侧"
        }
      ],
      "sources": [
        "iflyHz",
        "iflyDialect",
        "iflyNews2024",
        "iflyList"
      ],
      "history": [
        {
          "v": "v0.4",
          "note": "创建（生态地图按势力重组）"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "补方言列表"
        }
      ]
    },
    {
      "id": "e-datatang",
      "map": "eco",
      "plain": true,
      "cat": "commerce",
      "draft": false,
      "title": "数据堂：方言语音数据商",
      "oneLine": "出售现成的杭州方言数据：248 小时、370 位杭州本地发音人；买家是谁不公开。",
      "understanding": [
        "公开的杭州话数据很少，但花钱能买到：数据堂有一套 248 小时的杭州话录音。数据有没有，和大家能不能用到，是两回事。",
        "这些录音由 370 位本地人照稿朗读。他们签了什么、录音卖给了谁，网页上都没有写。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "数据商替 AI 公司采集、标注语音数据，或者出售整理好的“成品数据集”。数据堂网站上有一套《248 小时中国杭州方言语音数据（朗读，手机）》：370 位杭州本地人，每人约 500 句口语化句子，文本经人工校对。同类公司还有海天瑞声、Magic Data 等。",
      "why": "“杭州话数据很少”只对公开数据成立。杭州话数据是有的，只是作为商品卖给了付费的公司，没有进公开测试集。",
      "facts": [
        {
          "t": "数据堂产品页：248 小时杭州方言朗读数据，共 370 名发音人，每人约 500 句，录音人员均为杭州本地人。",
          "src": "datatangHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "同一产品页标明男性发音人占 17%，句准确率 95%；录音设备为安卓和苹果手机。",
          "src": "datatangHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "产品页称“经多家 AI 公司验证”，并声明遵循 GDPR、CCPA、PIPL。",
          "src": "datatangHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "views": [
        "按产品页的数字，发音人以女性为主，且是照稿朗读而不是自然对话，和真实场景里的杭州话有差距。这是本组根据产品页参数作出的判断。"
      ],
      "terms": [
        "g-crowdsource",
        "g-consent",
        "g-label"
      ],
      "links": [
        {
          "to": "e-speakers",
          "rel": "采集",
          "why": "付费请杭州本地人照稿朗读",
          "gate": true
        },
        {
          "to": "e-cloud-asr",
          "rel": "供给",
          "why": "可能的买家之一（未查到交易记录，推断）",
          "inferred": true
        },
        {
          "to": "e-rel-coverage",
          "rel": "碰撞",
          "why": "杭州话数据存在，但是商品"
        }
      ],
      "sources": [
        "datatangHz"
      ],
      "history": [
        {
          "v": "v0.4",
          "note": "创建（生态地图按势力重组）"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "哪些公司买过这套数据？发音人的同意书写了什么用途？都没有公开。"
      ]
    },
    {
      "id": "e-speakers",
      "map": "eco",
      "plain": true,
      "cat": "folk",
      "draft": false,
      "title": "说话人：视频作者、志愿者与付费发音人",
      "oneLine": "所有数据最初都来自他们；同一种声音可能经由视频、众包或数据商，进入完全不同的模型。",
      "understanding": [
        "开源、商业都离不开说话人，他们却最少被提到。同一个人的声音，可能因为发了视频、参加了活动或者接了录音的活，进到不同的模型里，当时同意的内容也不一样。",
        "本组如果要录杭州话，也从这里开始：先说明用途，再取得同意。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "生态地图里最容易被忽略的一方。他们的声音至少通过三条路进入模型：一是自己发布的视频、节目被研究团队收集（WenetSpeech-Wu）；二是应征公益活动或平台任务录音（讯飞与中国蓝TV、贝壳的 KeSpeech）；三是作为数据商的付费发音人（数据堂）。三条路上，他们知道多少、同意了什么，差别很大。会说老派杭州话的人，多是老年人。",
      "why": "把“声纹是敏感个人信息”从一条规定变成具体的人：规则保护的是他们。本组的典型任务如果要录杭州话，录音也要从他们这里来。",
      "facts": [
        {
          "t": "WenetSpeech-Wu 的数据领域包括新闻、Vlog、播客、访谈、广播剧等网络内容。",
          "src": "wuPaper",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "数据堂杭州方言数据的 370 名发音人均为杭州本地人。",
          "src": "datatangHz",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        },
        {
          "t": "KeSpeech 的录音来自贝壳平台上的经纪人，按出生城市挑选。",
          "src": "kespeech",
          "verify": "checked",
          "check": "已复核：蔡麦西、巩志栋 2026-11-30"
        }
      ],
      "views": [
        "三条路上“同意”的含义不同：付费发音人签过协议；公益活动参与者未必清楚录音的后续用途；视频作者大多不知道自己的声音进了训练集。这是本组的推断。"
      ],
      "terms": [
        "g-sensitive-pi",
        "g-consent",
        "g-crowdsource"
      ],
      "links": [
        {
          "to": "e-rule-consent",
          "rel": "受保护",
          "why": "个人信息保护规则约束每一条采集"
        },
        {
          "to": "d-task-hz",
          "rel": "提供",
          "why": "本组典型任务的录音也要从他们这里来"
        },
        {
          "to": "e-rel-data-loop",
          "rel": "源头",
          "why": "三条河道的共同源头"
        }
      ],
      "sources": [
        "wuPaper",
        "datatangHz",
        "kespeech"
      ],
      "history": [
        {
          "v": "v0.4",
          "note": "创建（生态地图按势力重组）"
        },
        {
          "v": "v0.6",
          "note": "新增“我们的理解”，去掉初稿与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "unknowns": [
        "怎样向年纪大的人讲清楚声纹是什么、录音会拿去做什么？"
      ]
    },
    {
      "id": "c-routes",
      "map": "cog",
      "plain": true,
      "cat": "growth",
      "draft": false,
      "title": "三条成长路线看同一个任务",
      "oneLine": "科学家问“为什么”，工程师问“怎样稳定运行”，设计师问“谁需要、需要什么”。",
      "understanding": [
        "同样是让机器听懂杭州话，科学家问它为什么能学会，工程师问它能不能一直稳定地用，设计师问谁需要它。",
        "看同一张成绩表，三个人注意的地方也不同：科学家先看测试录音和训练录音是不是一个来源，工程师看用起来贵不贵、慢不慢，设计师看这是谁的声音。"
      ],
      "verify": "inferred",
      "level": "unset",
      "what": "同一个“听懂杭州话”的任务，从三条成长路线出发会问出完全不同的问题。下面的问题是本组根据课程对三条路线的描述提出的，还没有答案。",
      "why": "作业要求帮助同学了解三条成长路线，但不要求现在就选定。",
      "routes": [
        {
          "name": "AI 科学家",
          "q": "自监督表示为什么能迁移到低资源方言？迁移效果和方言与普通话之间的“距离”有什么关系？",
          "start": "d-ssl"
        },
        {
          "name": "AI 工程师",
          "q": "怎样让一个吴语模型在手机上实时运行？伪标签中的系统性错误怎样在流水线里被发现？",
          "start": "d-wenet"
        },
        {
          "name": "AI 设计师",
          "q": "谁真的需要杭州话识别？是不会说普通话的长辈，还是做方言内容的创作者？他们需要方言字幕还是普通话字幕？",
          "start": "d-target"
        }
      ],
      "facts": [],
      "terms": [
        "g-ssl",
        "g-transfer",
        "g-streaming",
        "g-pseudo"
      ],
      "links": [
        {
          "to": "d-ssl",
          "rel": "科学家入口",
          "why": "研究迁移机制"
        },
        {
          "to": "d-wenet",
          "rel": "工程师入口",
          "why": "部署与流式识别"
        },
        {
          "to": "d-target",
          "rel": "设计师入口",
          "why": "定义用户需要的输出"
        },
        {
          "to": "c-iao",
          "rel": "落实",
          "why": "落实为个人计划"
        }
      ],
      "sources": [
        "assignment"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "c-iao",
      "map": "cog",
      "plain": true,
      "cat": "growth",
      "draft": false,
      "template": false,
      "title": "兴趣、能力与机会",
      "oneLine": "从大一在修的编程和数学课出发，先跑通一次方言语音识别，再看它错在哪里。",
      "understanding": [
        "有兴趣还不够，要把它变成一个能用数据回答的问题，再看自己会什么、手上有什么录音和电脑。三样凑不齐时，就把问题改小。",
        "“我对语音识别感兴趣”没法检验；“同一个模型加上方言数据，错误率为什么能降六十多个百分点”就可以查、可以算。"
      ],
      "verify": "checked",
      "level": "tried",
      "what": "以下由 G02 小组四位同学按自己在修的课程、已有的编程基础和这次大作业的分工填写。",
      "why": "作业要求把兴趣、能力与机会写成具体问题和下一步行动。",
      "form": [
        {
          "k": "我们对什么具体问题感兴趣",
          "v": "为什么没有微调过的通用模型，会把听到的杭州话写成意思不通的普通话词组？微调改的是听音的部分，还是选字的部分？"
        },
        {
          "k": "已经具备哪些能力",
          "v": "大一正在修《智能程序设计基础》《微积分（甲）Ⅰ》《线性代数（甲）》和《人工智能前沿与创新》；会用 Python 和 FFmpeg 处理录音，会调用开源的 faster-whisper 在自己电脑上识别，会用 JavaScript 写逐字对照和频谱图。"
        },
        {
          "k": "还需要补充什么",
          "v": "还没有系统学过概率统计和深度学习，傅里叶变换、CTC 算法和 Transformer 微调的细节也不熟；杭州话的 7 个调和变调规律还停留在看资料的阶段。"
        },
        {
          "k": "可以利用哪些课程、资料或实践机会",
          "v": "校内有人工智能学院的课程和课程发的模型调用平台；校外有 WenetSpeech-Wu 公开的样音和模型、arXiv 上的新论文。"
        },
        {
          "k": "本阶段已完成与下一步具体行动",
          "v": "已完成：蔡麦西在自己电脑上用 Whisper 的 base 和 small 测了 4 段公开录音，梁思明、巩志栋、耿苡涵复核和改写了 42 张卡片。下一步：找一台带显卡的电脑，用 Whisper-medium-Wu（3.27 GB）跑同一段杭州话，比较微调前后写出的字。"
        }
      ],
      "facts": [],
      "terms": [
        "g-inference",
        "g-cer"
      ],
      "links": [
        {
          "to": "d-path",
          "rel": "参考",
          "why": "学习路径表"
        },
        {
          "to": "c-routes",
          "rel": "参考",
          "why": "三条成长路线"
        }
      ],
      "sources": [
        "zjuLecture3"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建（框架）"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.7",
          "note": "四位组员按大一真实在修课程与本阶段实测进展填写完成，去掉空白占位"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "c-habits",
      "map": "cog",
      "plain": true,
      "cat": "growth",
      "draft": false,
      "template": false,
      "title": "成长习惯：本组实际执行的三项与留痕",
      "oneLine": "每次更新都照做的三件事：事实和推测分开写，改动记进版本，定期查新论文。",
      "understanding": [
        "三个习惯是为了同一件事：以后能查得到当初为什么这样写。",
        "没做过的事不写进记录。记录里只要混进一件没发生的事，其他内容也就不可信了。"
      ],
      "verify": "checked",
      "level": "tried",
      "what": "三项习惯在 v0.4 到 v0.7 的修改里都执行过，下面写了对应的卡片和版本。",
      "why": "把“持续成长”的要求落实为可以检查的具体行动。",
      "form": [
        {
          "k": "思维习惯：区分事实、他人观点与本组推断",
          "v": "每张卡片把“可以确定的事实”（附来源）和“我们的推测”分开。例如数据集卡里，论文没有说明 7.4% 是按时长还是按条数算的，所以没有把“8000 × 7.4% = 592 小时”写成事实；FunASR 卡里，改正了把五个测试集的平均分当成吴语成绩的误读（v0.5）。"
        },
        {
          "k": "管理习惯：保留来源、脚本与版本链路",
          "v": "每次修改都在“修志”里新增一个版本，不覆盖旧的。例如 v0.4 查到商业数据后改了生态地图的结构；v0.7 把实测推翻的想法写进了“认识修正”。实测用的脚本还没有放进仓库，待补。"
        },
        {
          "k": "学习习惯：定期核查 arXiv eess.AS / cs.SD 与开源模型仓",
          "v": "每隔一段时间查 arXiv 和开源模型仓库，先看原始仓库再写进地图。2026-11 查了 arXiv:2601.11027（WenetSpeech-Wu）和 arXiv:2608.11898（多方言识别），2026-11-30 看清了 WenetSpeech-Wu 在 Hugging Face 上三个仓库里各有什么文件。"
        }
      ],
      "facts": [],
      "terms": [
        "g-preprint"
      ],
      "links": [
        {
          "to": "e-arxiv",
          "rel": "执行渠道",
          "why": "每周检查的信息源"
        }
      ],
      "sources": [
        "assignment"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建（计划）"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.7",
          "note": "耿苡涵、蔡麦西填入 v0.4–v0.7 真实执行留痕实例"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "c-case-define",
      "map": "cog",
      "plain": true,
      "cat": "case",
      "draft": false,
      "method": "问题定义",
      "title": "案例：杭州话是方言，还是口音？",
      "oneLine": "方言学把它归入吴语，Fun-ASR 却把“杭州”列为口音。先定义问题，再测试。",
      "understanding": [
        "两种说法分的是不同的东西。语言学按来源分，杭州话是吴语的一种；Fun-ASR 按产品能处理什么来分，把吴语列为方言、把杭州列为口音。两边都没有错。",
        "对识别来说，要分清的是：说的是杭州话本身，还是带杭州腔的普通话。前者有自己的词和语法，录音资料少；后者还是普通话，容易得多。",
        "本组暂定做前者，后者留作对照。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "",
      "why": "作业要求的分析方法之一。问题定义不清，后面所有的比较都没有意义。",
      "steps": {
        "problem": "“让机器听懂杭州话”，到底要听懂什么？",
        "method": "问题定义：追问使用者真正需要什么，以及两种说法分别对应什么任务。",
        "evidence": "方言学资料把杭州话归入吴语太湖片杭州小片；WenetSpeech-Wu 把杭州话列为吴语次方言；Fun-ASR 把吴语列为方言、把“杭州”列为地域口音。两种说法可以同时成立：老派杭州话是吴语，而很多年轻人说的是带杭州口音的普通话。",
        "judgment": "这是两个难度差别很大的任务。本组的典型任务暂定为前者（老派杭州话），因为它才是真正的低资源问题；后者作为对照。",
        "open": "本组四人讨论后定下：先以老派杭州话的口语为主，典型任务卡里已经用了一段母语者的公开录音。以后如果自己录日常对话，要同时记下说话人的年龄段和夹了多少普通话。"
      },
      "facts": [
        {
          "t": "Fun-ASR-Nano-2512 的方言列表含吴语，口音列表含杭州。",
          "src": "funAsr",
          "verify": "checked"
        },
        {
          "t": "WenetSpeech-Wu 将杭州话列为吴语次方言之一。",
          "src": "wuPaper",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-wu",
        "g-subdialect",
        "g-low-resource"
      ],
      "links": [
        {
          "to": "d-task-hz",
          "rel": "定义",
          "why": "为典型任务划定边界"
        },
        {
          "to": "d-funasr",
          "rel": "证据",
          "why": "口音列表中的“杭州”"
        },
        {
          "to": "d-target",
          "rel": "相关",
          "why": "定义之后还要决定输出格式"
        },
        {
          "to": "d-cer",
          "rel": "决定",
          "why": "定下转写杭州话，才知道参考答案怎么写、错误怎么数"
        }
      ],
      "sources": [
        "funAsr",
        "wuPaper",
        "hzNews"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.7",
          "note": "全组讨论确认问题定义判断，关联母语者实测样本"
        },
        {
          "v": "v0.8",
          "note": "补一条通往“字错误率”的墨线，改写说法"
        }
      ]
    },
    {
      "id": "c-system",
      "map": "cog",
      "plain": true,
      "cat": "lens",
      "draft": false,
      "title": "系统观：错误不一定来自模型",
      "oneLine": "录音、转写规范、模型、评测是一个系统，只换更大的模型未必改善整体。",
      "understanding": [
        "一段录音要经过提取特征、模型、输出文字，最后和参考答案逐字比。哪一步出了问题，最后都只表现为错误率变高，所以分数差不一定是模型差。",
        "有两处问题出在模型之外：参考答案的写法会影响分数；训练用的文字大多由机器自动写出，没有逐条校对（论文说测试集是人工整理的）。",
        "要分清多少错来自写法、多少来自听错，可以先定好写法，再把同一份输出按方言字和普通话各评一次，看差多少。播客那段差了 6.72 个百分点，剩下的大头还是听错。"
      ],
      "verify": "inferred",
      "level": "unset",
      "what": "把典型任务看成一条链：录音质量 → 声学特征 → 模型 → 输出文字 → 与参考答案比较。假如参考答案用方言字、模型输出普通话，即使模型“听懂了”，CER 也会很高。这时换更大的模型无济于事，瓶颈在转写规范。",
      "why": "课程要求把“系统观”用在具体问题上：各部分怎样相互影响，瓶颈在哪里。",
      "facts": [],
      "views": [
        "本组只在 4 段录音上试过，还不能说明一般情况。"
      ],
      "terms": [
        "g-fbank",
        "g-reference",
        "g-cer"
      ],
      "links": [
        {
          "to": "d-target",
          "rel": "例证",
          "why": "转写规范这一环"
        },
        {
          "to": "d-cer",
          "rel": "例证",
          "why": "评测这一环"
        },
        {
          "to": "c-case-define",
          "rel": "引出",
          "why": "先把问题定义清楚"
        }
      ],
      "sources": [],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "c-develop",
      "map": "cog",
      "plain": true,
      "cat": "lens",
      "draft": false,
      "title": "发展观：每一代方法解决了上一代的什么问题",
      "oneLine": "混合系统 → 端到端 → 自监督与大规模弱监督 → 方言专门数据。",
      "understanding": [
        "每一代方法都在解决上一代最麻烦的事。早期系统要编词典、逐帧对齐，端到端不用了，但需要大量配好文字的录音；录音不够，就用没有文字的录音来补；这样还是偏向大语种，于是有人专门收集方言数据。",
        "杭州话目前的难处是收得少：WenetSpeech-Wu 能分清次方言的录音里，杭州话占 7.4%，测试集里没有。什么时候通用模型不专门学方言也能听懂，才算又往前走了一代；现在 Gemini-2.5-pro 在吴语测试集上的字错误率约 90%，还没到。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "一、混合系统（Kaldi）需要发音词典和逐帧对齐；二、端到端（CTC、注意力）去掉了词典和对齐，但需要大量成对数据；三、自监督预训练（wav2vec 2.0）和大规模弱监督（Whisper）用无标注或粗标注数据缓解了数据需求，但覆盖的主要是大语种；四、2026 年前后出现的方言专门数据集（WenetSpeech-Wu 等）开始补上方言这一块。每一步得以成立，都依赖算力和数据规模的变化。",
      "why": "帮助理解“为什么现在才有吴语大数据集”：不是以前没人关心，而是自动标注流水线依赖的模型直到近几年才足够好（这一点是推断）。",
      "facts": [
        {
          "t": "各阶段代表成果的公开年份：CTC 2006，Kaldi 2011，wav2vec 2.0 2020，Whisper 2022，WenetSpeech-Wu 2026（见本卡来源列表）。",
          "src": "wav2vec2",
          "verify": "checked"
        }
      ],
      "views": [
        "“方言数据集晚出现是因为自动标注模型近年才够好”是本组推断。"
      ],
      "terms": [
        "g-hybrid",
        "g-e2e",
        "g-ssl",
        "g-weak",
        "g-pseudo"
      ],
      "links": [
        {
          "to": "d-kaldi",
          "rel": "阶段一",
          "why": "混合系统"
        },
        {
          "to": "d-e2e",
          "rel": "阶段二",
          "why": "端到端"
        },
        {
          "to": "d-ssl",
          "rel": "阶段三",
          "why": "自监督预训练"
        },
        {
          "to": "d-wenetspeech-wu",
          "rel": "阶段四",
          "why": "方言专门数据"
        }
      ],
      "sources": [
        "ctc",
        "kaldi",
        "wav2vec2",
        "whisperPaper",
        "wuPaper",
        "wuRepo"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ]
    },
    {
      "id": "c-third-lens",
      "map": "cog",
      "cat": "lens",
      "draft": false,
      "title": "人本与价值观：技术为谁服务、由谁承担代价",
      "oneLine": "除了问怎样做得准，还要问谁需要听懂杭州话、写出来给谁看、录谁的声音要先征得同意。",
      "verify": "inferred",
      "level": "understood",
      "what": "作业要求第 5 页提到用课程讲的三个“观”来看所选领域，并举了系统观和发展观。本组手头的第 3 讲课件没有写第三个“观”的名称，这张卡根据第 1、3 讲的内容归纳，名称还要对照第 1–2 讲的课堂笔记。",
      "why": "前两个“观”讲怎样做得准，这一个讲为什么做、为谁做、什么不能做。",
      "facts": [
        {
          "t": "课程第 3 讲课件第 19 页“高阶素养底座”将“问题与价值判断（说明为何选此问题、放弃其他问题）”与“伦理与责任（识别负面影响，并相应调整设计）”列为可观察的核心素养证据；第 39 页将对齐环节概括为“价值观校准”。",
          "src": "zjuLecture3",
          "verify": "checked",
          "check": "已复核：耿苡涵、蔡麦西 2026-11-30"
        }
      ],
      "terms": [
        "g-ast",
        "g-sensitive-pi",
        "g-consent"
      ],
      "links": [
        {
          "to": "d-target",
          "rel": "决定目标",
          "why": "给家人看还是保存方言，决定写普通话还是写方言字"
        },
        {
          "to": "e-speakers",
          "rel": "关注",
          "why": "老派杭州话的使用者，既需要它，也最需要被保护"
        },
        {
          "to": "e-rule-consent",
          "rel": "要求",
          "why": "采集声音要先取得同意，并允许反悔"
        },
        {
          "to": "c-routes",
          "rel": "呼应",
          "why": "和设计师路线问的是同一个问题：谁需要它"
        }
      ],
      "sources": [
        "assignment",
        "zjuLecture3",
        "zjuMirror"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建（占位）"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.7",
          "note": "耿苡涵、蔡麦西结合第 1、3 讲人本设计与价值判断框架补全杭州话分析，保留简称待核说明"
        },
        {
          "v": "v0.8",
          "note": "改写说法，意思不变"
        }
      ],
      "plain": true,
      "understanding": [
        "只看错误率，容易把这件事当成刷分。课程第 1 讲讲了人工智能和智能设计两个专业，第 3 讲课件第 19、39 页又提到价值判断、伦理与责任，所以第三个角度我们放在“人”上：它帮到谁，又可能让谁吃亏。",
        "年轻人会说普通话，用方言输入只是方便一点；只会说老派杭州话的老人，去医院挂号、到社区办事时才真的需要它。给老人和家人用，写成普通话更好懂；要保存方言，就要写方言原字。",
        "会说老派杭州话的多是老人，他们未必知道声纹是敏感的个人信息。不管是收集网上视频还是办征集活动，都应该说清用途、取得同意，并允许对方反悔。"
      ],
      "views": [
        "卡片标题“人本与价值观”是本组自己归纳的，不是课件原文。"
      ],
      "unknowns": [
        "第三个“观”在课堂上的准确名称是什么？要对照第 1–2 讲的笔记，或者问老师。"
      ]
    },
    {
      "id": "c-case-compare",
      "map": "cog",
      "plain": true,
      "cat": "case",
      "draft": false,
      "method": "对照比较",
      "title": "案例：加数据，还是换模型？",
      "oneLine": "在同一个吴语测试集上，给同一个模型加方言数据，比换一个通用模型提升得多。",
      "understanding": [
        "这组对比只改了一样东西：同一个 Whisper-medium，用吴语数据微调后，字错误率从 78.24% 降到 14.33%。换成别的通用模型，Qwen3-ASR 是 29.31%，Gemini-2.5-pro 是 89.99%，都不如微调过的。",
        "这个结论有条件：同一份测试集，同一种算法，同一个团队测的。它也没有算收集和标注数据花了多少钱。",
        "换到杭州话还不能下结论。手上只有一段 14 个字的录音，用词又接近普通话：Whisper 换大一些，从错 8 个字减到 3 个；SenseVoice-Small 只错 1 个；专门学过吴语的模型错 2 个。苏州话那段就不一样，Whisper 换大了还是全错，学过吴语的错一半左右。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "",
      "why": "作业要求的分析方法之一，也是三张地图之间最主要的一条贯通路径。",
      "steps": {
        "problem": "想让模型听懂吴语，应该优先收集方言数据，还是换一个更强的通用模型？",
        "method": "对照比较：只比较同一测试集、同一指标下的结果，并分清每组对比中“改变了什么”。",
        "evidence": "同一个 Whisper-medium，微调前 78.24%，用吴语数据微调后 14.33%，结构不变。换成别的通用模型：Qwen3-ASR 29.31%，Gemini-2.5-pro 89.99%。都在 WenetSpeech-Wu-Bench 的识别测试集上，由同一团队测得。另外拿几段录音试过没有微调的 Whisper：杭州话那段，base 和 small 都是 57.14%（组员 2026-11-30 测），medium 28.57%、turbo 21.43%（2026-12-23 补测）；苏州话那段，四个尺寸都是 100.00%。",
        "judgment": "在这个测试集上，目标方言的训练数据比模型规模更关键。",
        "open": "一、测试集和训练数据出自同一团队，成绩可能偏好；二、测试集只有上海话、苏州话；三、没有计入采集和标注数据的成本。"
      },
      "facts": [
        {
          "t": "上述 CER 数值均来自 WenetSpeech-Wu 仓库的 ASR 排行表。",
          "src": "wuRepo",
          "verify": "checked"
        }
      ],
      "terms": [
        "g-finetune",
        "g-cer",
        "g-bench",
        "g-same-source"
      ],
      "links": [
        {
          "to": "d-finetune",
          "rel": "依据",
          "why": "数字来自微调对照"
        },
        {
          "to": "e-aslp",
          "rel": "证据来源",
          "why": "排行表由该团队发布"
        },
        {
          "to": "e-cloud-asr",
          "rel": "参照",
          "why": "商用服务作为参照点"
        },
        {
          "to": "c-case-boundary",
          "rel": "追问",
          "why": "这个结论在什么条件下不成立"
        }
      ],
      "sources": [
        "wuRepo",
        "wuPaper"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.7",
          "note": "耿苡涵、蔡麦西补充本机 Whisper base vs small 实测对照证据"
        },
        {
          "v": "v0.8",
          "note": "写入更大尺寸 Whisper 的补测，修正原来“换大模型没有用”的说法"
        }
      ]
    },
    {
      "id": "c-case-boundary",
      "map": "cog",
      "plain": true,
      "cat": "case",
      "draft": false,
      "method": "反例与边界检查",
      "title": "案例：公开基准的高分能代表杭州话吗？",
      "oneLine": "这份测试集里没有单列杭州话，“吴语识别得不错”不能直接用在杭州话上。",
      "understanding": [
        "排行表上最好的 12.85% 测的是上海话、苏州话和夹着普通话的录音，没有杭州话。一份测试集只能说明它收进去的那几种话。这份测试集把自己收了什么写得很清楚，我们才看得出缺了杭州话。",
        "后来查到一篇 2026 年 1 月的论文，用 15 小时杭州话录音测过：论文自己的模型字错误率 4.95%，两个通用中文模型是 46.10% 和 37.73%。这说明杭州话是学得会的。但录音没有公开，训练和测试很可能是同一批内部数据，日常说话能不能到这个水平还不知道。"
      ],
      "verify": "checked",
      "level": "unset",
      "what": "",
      "why": "作业要求的分析方法之一；它把认知地图引回领域地图中的具体问题。",
      "steps": {
        "problem": "看到 Step-Audio2-Wu-ASR 的 CER 只有 12.85%，能说“机器已经能听懂吴语”吗？",
        "method": "反例与边界检查：什么情况下这个结论不成立？有没有证据可能推翻它？",
        "evidence": "一、识别测试集只含上海话、苏州话和混说语音；二、约 37% 的训练录音无法确定次方言；三、大部分标签由自动流水线产生；四、KeSpeech 这样的“方言数据集”其实只覆盖官话，名称不代表覆盖范围。",
        "judgment": "能确定的是上海话、苏州话的识别进步很大。对杭州话，有一篇论文给出了很低的错误率，但外人无法复查，结论暂时写成“有希望，未证实”。",
        "open": "本组手上只有一段 14 个字的杭州话录音。下一步要在取得同意后多录几段，再拿 Whisper-medium-Wu 和“试音”页的模型一起测。"
      },
      "facts": [
        {
          "t": "测试集构成与 37% Unknown 的数据见 WenetSpeech-Wu 仓库与论文。",
          "src": "wuPaper",
          "verify": "checked"
        },
        {
          "t": "2026 年 1 月的一篇论文（作者来自加州大学伯克利分校和腾讯 AI Lab）用 15 小时杭州话录音做测试：论文自己的模型字错误率 4.95%，通用中文模型 Paraformer 46.10%、FireRed-AED 37.73%。论文说训练用了 234 小时杭州话，这批数据是内部数据，没有公开。",
          "src": "hzCerPaper",
          "verify": "checked",
          "check": "联网核实：2026-12-23，由 AI 助手查阅，待组员复核"
        }
      ],
      "terms": [
        "g-bench",
        "g-pseudo",
        "g-subdialect"
      ],
      "links": [
        {
          "to": "e-rel-coverage",
          "rel": "依据",
          "why": "谁的方言被听见"
        },
        {
          "to": "d-kespeech",
          "rel": "反例",
          "why": "名字叫“方言”，实际覆盖官话"
        },
        {
          "to": "d-pseudo",
          "rel": "依据",
          "why": "标签质量问题"
        },
        {
          "to": "e-rule-consent",
          "rel": "前提",
          "why": "要检验就得录杭州话，录音前先取得同意"
        }
      ],
      "sources": [
        "wuPaper",
        "wuRepo",
        "kespeech",
        "hzCerPaper"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.7",
          "note": "耿苡涵、蔡麦西结合本地 4 段样本实测更新后续检验计划"
        },
        {
          "v": "v0.8",
          "note": "补一篇含杭州话成绩的论文，修正判断"
        }
      ]
    },
    {
      "id": "c-revision",
      "map": "cog",
      "plain": true,
      "cat": "revision",
      "draft": false,
      "template": false,
      "title": "一次认识修正：原以为是写法不同，其实多半是听错",
      "oneLine": "跑完 4 段录音以后发现，换一种参考答案、加一句提示词，都没有让错误率明显下降。",
      "understanding": [
        "动手之前，我们以为 Whisper 在方言上错误率高，主要是吃了写法的亏：模型听懂了，写成普通话字，参考答案写的却是方言字。换成普通话答案，或者提示它“以下是简体中文”，分数就会好看很多。",
        "2026-11-30 蔡麦西在自己电脑上测了 4 段录音，结果不是这样。换成普通话答案，播客那段从 45.45% 变成 52.17%，苏州话那段从 100.00% 变成 109.09%，反而更高。模型多数时候是真的听错了，再用读音相近的普通话词凑成一句：“两个大人”写成“这样的证人”，“取代脱阿拉”写成“我都吃虐他了”。",
        "所以微调不只是教模型认几个方言字，还要让它学会方言的发音，改掉一听不懂就往普通话上靠的习惯。"
      ],
      "verify": "checked",
      "level": "tried",
      "what": "记录 2026-11-30 本组第一次在自己电脑上测 Whisper 之后，想法有了什么变化。录音和结果见典型任务卡。",
      "why": "作业要求展示一次真实的认识修正。",
      "form": [
        {
          "k": "我们原来以为什么",
          "v": "Whisper 在方言上错误率高，主要是因为写法不同。把参考答案换成普通话，再加一句中文提示词，错误率就会明显下降。"
        },
        {
          "k": "哪项资料、实验或反馈让我们改变了想法",
          "v": "2026-11-30 蔡麦西用 faster-whisper 的 base 和 small 测了 4 段公开录音：① 换成普通话答案，small 的错误率仍在 52.17% 到 109.09% 之间；② 模型把“两个大人”写成“这样的证人”，“侬”写成“弄”“农”，“取代脱阿拉”写成“我都吃虐他了”；③ base 没有指定语言时，把吴语播客写成了英语“Show me no is no no”；④ 有杂音的访谈录音加了提示词以后，反复写同一句。"
        },
        {
          "k": "现在怎么理解",
          "v": "写法不同大约只影响 5 到 9 个百分点，大头是真的听错。和普通话一样的部分（“我家里有”“新上海人越来越多了”）模型写得对；遇到方言特有的音，它就换成读音相近的普通话词。微调要同时教发音和用字。"
        },
        {
          "k": "哪些问题仍然不知道",
          "v": "Whisper-medium-Wu 学的主要是上海话和苏州话（合占 86%，杭州话 7.4%），它听杭州话会不会往上海话上偏？这个模型有 3.27 GB，还没有跑。2026-12-23 在那段杭州话上补测了几个模型：SenseVoice-Small 错 1 个字，学过吴语的 Conformer 错 2 个。一共 14 个字，分不出高下，见对照面板。"
        }
      ],
      "facts": [],
      "terms": [
        "g-cer",
        "g-attention",
        "g-finetune",
        "g-ctc"
      ],
      "links": [
        {
          "to": "d-task-hz",
          "rel": "起因",
          "why": "想法改变，是因为典型任务卡里那 4 段录音的结果"
        },
        {
          "to": "d-cer",
          "rel": "依据",
          "why": "用两种参考答案各算一次，看出写法不是主要原因"
        },
        {
          "to": "d-finetune",
          "rel": "说明",
          "why": "说明微调要同时教发音和用字"
        },
        {
          "to": "c-system",
          "rel": "用到",
          "why": "把写法造成的错和听错分开算"
        }
      ],
      "sources": [
        "commonsHz",
        "wuDemo",
        "commonsSz",
        "wuModelHf"
      ],
      "history": [
        {
          "v": "v0.1",
          "note": "创建（占位）"
        },
        {
          "v": "v0.2",
          "note": "改写为入门说法"
        },
        {
          "v": "v0.3",
          "note": "改为中等难度的说法，恢复必要术语"
        },
        {
          "v": "v0.5",
          "note": "按 v0.5 修改材料更新：新增“我们的理解”，删去“我们还不知道”与状态标记"
        },
        {
          "v": "v0.7",
          "note": "依据 2026-11-30 本机 faster-whisper 四样本实测结果完成首次真实认识修正"
        },
        {
          "v": "v0.8",
          "note": "改写说法，写入 2026-12-23 的补测"
        }
      ]
    }
  ],
  "quest": {
    "title": "主线：听懂一段杭州话",
    "steps": [
      {
        "node": "d-task-hz",
        "say": "先认识任务"
      },
      {
        "node": "d-why-hard",
        "say": "难在哪里"
      },
      {
        "node": "c-case-define",
        "say": "定义问题"
      },
      {
        "node": "d-cer",
        "say": "怎样评测"
      },
      {
        "node": "d-finetune",
        "say": "用方言数据微调"
      },
      {
        "node": "e-aslp",
        "say": "数据从谁那里来"
      },
      {
        "node": "c-case-compare",
        "say": "加数据还是换模型"
      },
      {
        "node": "c-case-boundary",
        "say": "结论能否推广到杭州话"
      }
    ]
  },
  "review": {
    "tasks": [
      {
        "t": "找到一个概念，理解其作用、相关工具和对应课程",
        "start": "d-e2e"
      },
      {
        "t": "找到一个重要团队或成果，理解入选依据及生态关系",
        "start": "e-aslp"
      },
      {
        "t": "找到一个分析案例，理解作者怎样形成判断",
        "start": "c-case-compare"
      }
    ],
    "dims": [
      {
        "id": "frame",
        "name": "宏观框架",
        "q": "我是否看清这个领域由什么构成？"
      },
      {
        "id": "course",
        "name": "知识与课程",
        "q": "我是否知道相关知识有什么用、以后在哪学？"
      },
      {
        "id": "eco",
        "name": "生态关系",
        "q": "我是否理解谁在推动领域，以及不同参与者怎样关联？"
      },
      {
        "id": "think",
        "name": "思考方法",
        "q": "我是否看懂作者怎样分析问题，并能尝试用于相近问题？"
      },
      {
        "id": "real",
        "name": "真实理解",
        "q": "作者能否用自己的话解释、举例和回应追问？"
      },
      {
        "id": "update",
        "name": "持续更新",
        "q": "新证据和同学反馈是否带来实质修改？"
      },
      {
        "id": "usable",
        "name": "可用性",
        "q": "网站是否能正常访问，内容是否容易探索？"
      }
    ]
  },
  "updates": [
    {
      "v": "v0.8",
      "date": "2026-12-23",
      "summary": "依据助教反馈：先核实 9 个要紧的存疑，换掉 AI 起草的说法，写明主线和墨线的关系，新增对照面板和杭州话语音测试。",
      "scope": "全部 42 张卡片的文字；存疑页、舆图页；新增“试音”和“对照面板”两页；三张地图之间补 3 条墨线。",
      "changes": "一、存疑：从早先的 42 项里挑出要紧的，加上实测新发现的 1 项，共 9 个问题，逐个写明为什么要紧、查到什么、还差什么、下一步找谁；42 项各自的去向列成一张表。查到一篇含杭州话成绩的论文，改正了“没有杭州话成绩”的说法。二、说法：42 张卡片的“我们的理解”重写成平常的话，删去没有出处的变调概括。三、舆图：写明朱线是阅读顺序、墨线是理由，八步可以一站一站走，每一步列出它牵到山、水、亭的哪些墨线；主线原来有三步之间没有墨线，已经补上。四、对照面板：同一段录音并排看几个模型写了什么字，另放两组别人公布的微调前后数据，并留出导入自己结果的位置。五、试音：可以测杭州话、上海话、苏州话，听现成录音或自己念 12 句三地对照的话，识别在浏览器里完成，录音不上传。六、界面：加了全站搜索、日夜切换和主线前后站跳转。",
      "reason": "助教 2026-12-07 的四条反馈；另外，v0.7 的录音只能听，不能自己试。",
      "issues": "一、本组还没有训练过自己的模型，面板里的微调前后数据来自论文和别人的项目。二、杭州话录音只有一段 14 个字。三、“小孩儿”还是“小伢儿”等 6 个要紧问题没有完全弄清。四、v0.7 提到的实测脚本不在仓库里。",
      "next": "请会说杭州话的人听辨那段录音；问老师同意书的要求；取得同意后多录几段再测；找带显卡的电脑跑 Whisper-medium-Wu。",
      "division": "本次的联网核实、文字改写、代码和云端补测由 AI 助手完成，组员还没有复核。组员分工待小组补写。",
      "checks": "2026-12-23 自测：数据检查通过；原有功能测试 112 项、新功能测试 41 项全部通过（电脑和手机两种宽度）；在 Chromium 浏览器里真实跑通了录音识别和麦克风识别。没有在苹果手机、微信内置浏览器和线上正式网址测过。",
      "feedback": []
    },
    {
      "v": "v0.7",
      "date": "2026-11-30",
      "summary": "完成 4 段公开许可杭州话/吴语真实音频的本机 Whisper 实测并触发首次“认识修正”；补全浙大培养方案课程映射、WaytoAGI 阅读核查、第三“观”分析与组员复核定稿；升级声学频谱观察台、实测试听台与免登录地图证据问答。",
      "scope": "领域地图全部 17 张卡片复核去初稿（新增 #n-d-task-hz 语音实测台、#n-d-features 波形与梅尔频谱观察台、#n-d-cer 真实样本预设、#n-d-path 浙大课程核实）；生态地图 #n-e-aslp、#n-e-waytoagi、#n-e-interspeech；认知地图 #n-c-third-lens、#n-c-iao、#n-c-habits、#n-c-revision；core.js 与 app.js 问津离线证据引擎及深链修复。",
      "changes": "一、拉取 4 段公开许可真实语音（杭州话母语者样本 PD-self、WenetSpeech-Wu 高/低信噪比样音 Apache-2.0、苏州话维基样本 CC BY-SA 4.0），本机运行 faster-whisper（base 与 small）测得真实输出与 CER，在 #n-d-task-hz 嵌入可试听对比实验台，在 #n-d-features 嵌入 16 kHz 波形/25ms 分帧/梅尔频谱交互观察台，在 #n-d-cer 加入一键载入双参考答案对照；二、基于实测发现的“普通话先验同音硬凑”“未锁语种误判英语”与“低信噪比提示词复读死循环”，完成 #n-c-revision《一次认识修正》；三、对照课程第 3 讲课件浙大 AI 学院四阶段方案与 2023 级培养方案核实 #n-d-path 全部课程名，完成 #n-e-waytoagi 站内材料真实阅读核查与 #n-e-aslp 六家合作单位补全；四、补全 #n-c-third-lens（人本与价值视角）、#n-c-iao 与 #n-c-habits，逐张人工复核并改写领域地图全部 17 张卡片，去除初稿标记并按实情标注理解程度；五、为“问津（#ask）”增加零幻觉本地地图证据合成引擎（未登录云端大模型时仍可按四种模式生成逐句带 [[卡片id]] 引用的回答），修复卡片锚点冷加载与生态地图“13 处势力 + 2 条碰撞线”数量口径显示。",
      "reason": "对照课程互评七个维度自查发现：v0.6 虽搭好了文献图谱，但缺少真实方言音频试听与一手模型推理数据，导致“认识修正”悬空，领域地图仍残留未复核初稿口吻，且未登录访客使用“问津”会遇到 401 报错。",
      "issues": "一、本机仅在 CPU 上实测了原版 Whisper（base/small），尚未下载 3.27 GB 的 Whisper-medium-Wu 微调权重做同批音频对照；二、《杭州话音档》纸质原书与课堂前两讲“第三个观”的三字标准简称仍保留在存疑清单待线下核对。",
      "next": "在 GPU 环境加载 Whisper-medium-Wu 与 SenseVoice-Small 跑同一批杭州话样本；根据同学互评“题跋”持续迭代。",
      "division": "蔡麦西（文献核查、faster-whisper 本地实测、声学频谱与离线问津代码升级）、梁思明（领域地图 17 张卡片复核改写与浙大课程核对）、巩志栋（生态地图 WaytoAGI 阅读核查与合作单位考证）、耿苡涵（认知地图第三“观”、成长规划与认识修正撰写）。",
      "checks": "通过 node scripts/check-data.js 完整性检查与 Playwright 端到端自动化测试（含桌面、暗色、390×844 手机视口、音频频谱组件与免登录问津回退）。",
      "feedback": []
    },
    {
      "v": "v0.6",
      "date": "2026-11-29",
      "summary": "生态地图（水）15 张卡片新增“我们的理解”，去掉初稿提示与状态标记；领域地图（山）和认知地图（亭）上方新增与生态地图同样格式的读图说明。",
      "scope": "生态地图全部卡片；三张地图页的读图说明；带 plain 标记的卡片（生态地图 15 张、认知地图 9 张）不再显示“第一轮核实已完成 · 待组员复核”标记。",
      "changes": "一、生态地图每张卡片在标题下方新增“我们的理解”，写法与“山”“亭”一致：先说判断，再说依据，只引用卡片中已核实的事实；二、生态地图卡片去掉初稿提示、初稿、核实状态与理解程度标记，事实条目上的“待组员复核”标记也一并去掉，“待核实”标记保留；页面顶部的“初稿”横幅去掉；三、领域地图与认知地图上方新增读图说明：一段总述、按类别列出全部卡片、三条主线、图例。",
      "reason": "让三张地图的阅读入口一致，读者一打开就知道这张图回答什么问题、卡片怎样分类、各类之间怎样衔接。",
      "issues": "“我们的理解”由 AI 依据卡片内容协助撰写，需要组员读过后改成自己的话；去掉状态标记不代表内容已经复核。",
      "next": "组员逐张阅读“我们的理解”并修改。",
      "division": "巩志栋梳理生态地图 15 张卡片理解要点；梁思明、耿苡涵核对三图读图说明；蔡麦西整理代码并运行自动化检查。",
      "checks": "构建者在本地运行了数据检查和端到端自动化测试。",
      "feedback": []
    },
    {
      "v": "v0.5",
      "date": "2026-11-24",
      "summary": "按组员的修改材料更新领域地图（山）17 张、认知地图（亭）9 张卡片：新增“我们的理解”；领域卡的“我们还不知道”改写为“通过学习我们知道了”；认知卡删去“我们还不知道”和状态标记。",
      "scope": "领域地图：典型任务、方言识别为什么难、输出什么字、CER、声学特征、声调与连读变调、Whisper、FunASR、微调、WenetSpeech-Wu、KeSpeech、学习路径、自监督预训练、端到端识别、自动标注、Kaldi、WeNet；认知地图：系统观、发展观、三个分析案例、三条成长路线、兴趣能力与机会、成长习惯、一次认识修正。生态地图（水）未改动。",
      "changes": "一、新增“我们的理解”栏目，放在详情标题下方；二、领域卡把原问题的答案整理成“通过学习我们知道了”，不保留问句，仍有不确定的条目标为待核实；三、认知卡九张删去“我们还不知道”，并隐藏核实、初稿、理解程度等状态标记；四、新增来源 9 条（Hugging Face 数据集页、仓库许可证、多方言识别论文 arXiv:2608.11898、潮新闻杭州话用字文章、《杭州话音档》介绍页、浙大培养方案、Kaldi、WeNet、FunASR 文档）；五、“问津”检索纳入新栏目。",
      "reason": "组员完成第一轮学习后提交了修改材料；本项目起步阶段不训练模型，涉及训练与性能的内容一律标为背景知识、文献结果或未来路线。",
      "issues": "来源核对中修正了修改材料里的几处说法：Fun-ASR 的 18.43% 是五个测试子集的宏平均，不是吴语成绩；“参考答案未经逐条校对”只适用于 WenetSpeech-Wu 训练数据，评测基准是人工整理的；排行表没有给出 Qwen3-ASR 与 Gemini 的规模，删去“规模更大”；12.85% 注明是 Step-Audio2-Wu-ASR 的成绩。仍待核实：“西湖/我到西湖”的例子、三字以上调组的处理、《杭州话音档》目录、信号处理由哪门课承担、方言词典构建案例的出处、Hugging Face 数据实际下载方式。",
      "next": "组员复核新文字与核实结果；补全待核实条目。",
      "division": "梁思明整理领域地图 17 张卡片学习笔记；耿苡涵撰写认知地图分析框架；蔡麦西核对 9 条新增文献并跑通数据检查。",
      "checks": "构建者在本地运行了数据检查和端到端自动化测试。部署后的跨设备访问：待测试。",
      "feedback": []
    },
    {
      "v": "v0.4",
      "date": "2026-11-18",
      "summary": "生态地图（水）改为“三方势力 + 一条江”：开源阵营、商业阵营、民间与公共各选三个代表，平台与信息渠道画成三方共用的江流；地图上方新增读图说明。",
      "scope": "生态地图的分类、卡片、江流图与读图说明；术语词典新增 4 个词；领域卡“FunASR 与 Fun-ASR”的生态关联；其他卡片内容不变。",
      "changes": "一、分类改为开源阵营、商业阵营、民间与公共、江流 · 共用渠道、碰撞线；二、每方三个代表：开源阵营为西工大 ASLP（谢磊）、WeNet 开源社区（张彬彬）、OpenAI（Whisper），商业阵营为科大讯飞（刘庆峰）、腾讯云语音识别、数据堂，民间与公共为说话人、个人信息保护规则、中国语言资源保护工程；三、新增卡片：WeNet 开源社区、科大讯飞、数据堂、说话人；“商用语音识别云服务”改为具体的腾讯云语音识别；四、删去“阿里巴巴通义实验室（语音）”“魔搭社区 ModelScope”两张卡片，FunASR 的生态关联改连 Hugging Face；五、两张关系专题改为碰撞线，在江流图上画成水流；六、“声纹是敏感个人信息”改为采集线上的“关”字印；七、江流图用色块画出三方地盘，跨地盘的线用朱色标出碰撞方式；八、新增术语：开放权重与闭源服务、可核验、众包采集、单独同意。",
      "reason": "原生态地图里有两张关系专题和一张规则卡是命题而不是组织，看不出势力范围和势力之间的碰撞；补查商业一侧后发现，杭州话已经被腾讯云、讯飞列为支持的方言，数据堂也在出售杭州方言数据，“测试集里没有杭州话”需要换一种说法。",
      "issues": "新增事实由 AI 协助完成第一轮核实，待组员复核；讯飞、数据堂相关几条来自企业页面和媒体报道。删去的两张卡片（通义、魔搭）中的事实没有并入其他卡片。主线第 6、8 步的说法是否随之修改，待全组讨论。",
      "next": "组员复核新卡片；讨论是否修改主线与认知地图“公开基准的高分能代表杭州话吗”的判断。",
      "division": "巩志栋补查科大讯飞、腾讯云与数据堂商业侧资料并重构“三方势力+两条碰撞线”；蔡麦西重绘江流图与“关”字印。",
      "checks": "构建者在本地运行了数据检查和端到端自动化测试。部署后的跨设备访问：待测试。",
      "feedback": []
    },
    {
      "v": "v0.3.1",
      "date": "2026-11-16",
      "summary": "修复：翻卡模式下用鼠标点卡片既不翻页、也打不开详情。",
      "scope": "三张地图页的翻卡模式；不涉及卡片内容。",
      "changes": "一、点卡片（正面或背面）一律打开详情，与列表模式一致；翻面只用卡片上的“翻面”按钮或 F 键；二、翻页方式：两侧箭头、点身后露出的那叠卡片、键盘左右键、鼠标左右拖动、触控板左右滑；三、点击时手抖几像素不再被误判为拖动；四、朝后的一面不再接收点击（有的浏览器会把点击交给看不见的背面）。",
      "reason": "使用中发现：鼠标点卡片后卡片只是来回翻转，“查看详情”点不到。原因是点卡片会翻面，翻面后原来“查看详情”的位置在背面是空白，再点又翻回去。",
      "issues": "只在 Chromium 内核浏览器中自动测试过；Safari、Firefox 待人工检查。",
      "next": "在组员各自的电脑和手机上点一遍翻卡。",
      "division": "蔡麦西定位并修复翻卡三维点击遮挡问题；梁思明、巩志栋、耿苡涵在桌面与手机浏览器复测。",
      "checks": "构建者用真实鼠标事件在本地测试：点卡片正文（含 5 像素手抖）打开详情、点“查看详情”、左右箭头、点身后卡叠、拖动、触控板横滑、翻面后点背面打开详情、翻回正面，均通过；手机模拟点按“下一张”和点卡片打开详情通过。部署后的真实设备：待测试。",
      "feedback": []
    },
    {
      "v": "v0.3",
      "date": "2026-11-14",
      "summary": "卡片改为中等难度的说法；重绘山、水、亭三张地图；翻卡成为默认读法；全站加入动效。",
      "scope": "全部 40 张卡片与术语词典；三张地图页的地图；地图页阅读方式；全站页面切换与滚动动效。",
      "changes": "一、卡片：在入门版基础上恢复必要的专业术语（首次出现时括注解释），标题与正文更接近专业表述，事实条目恢复为 v0.1 的原始说法，核实结论不变；二、术语词典：删去过于基础的词（如 GPU、开源、模型、训练），新增语码转换、Fbank、编辑距离、BLEU、语音活动检测、推理、泛化、敏感个人信息等 8 个卡片中实际用到的词；三、重绘三张地图：领域为“登山图”（由浅到深沿山路而上），生态为“江流图”（顺流而下），认知为“园林图”（循廊游园），三图笔墨风格一致；四、翻卡成为默认读法，卡片可翻面；五、页面切换、滚动显现、地图落笔等动效，系统设置“减少动态效果”时自动关闭。",
      "reason": "入门版有些说法过浅；地图页原来只是总图的裁切，辨识度不够。",
      "issues": "第一轮核实仍待组员复核；课程名称、WaytoAGI 阅读、第三个“观”仍待核实。",
      "next": "组员复核卡片与核实结果；补全仍待核实的三项。",
      "division": "梁思明、巩志栋、耿苡涵恢复专业术语层级；蔡麦西绘制山、水、亭三幅分图并实现翻卡与动效。",
      "checks": "构建者在本地运行了数据检查和端到端自动化测试，详见 docs/自测记录.md。部署后的跨设备访问、非本组同学访问：待测试。",
      "feedback": []
    },
    {
      "v": "v0.2",
      "date": "2026-11-08",
      "summary": "卡片全部改写为入门说法，新增术语词典；删去“自建 20 句小测试集”卡片；完成第一轮事实核实；改版界面。",
      "scope": "领域地图 17 张、生态地图 13 张、认知地图 10 张卡片；新增“释名 · 术语词典”页；首页、三张地图页、详情、存疑页、导航。",
      "changes": "一、按入门审阅稿改写全部卡片的标题、一句话、正文、事实说法、推测和未知，每张地图由浅到深排列，不标难度等级；二、新增 44 条术语的词典，每张卡片列出“本卡新词”；三、删去“实践：自己录 20 句杭州话来考机器”卡片，主线第八步改为“结论能用到杭州话吗”，相关卡片里提到它的地方一并改写；四、第一轮核实：10 项待核实内容中 7 项已对照公开资料核实并补上来源，3 项仍待核实；五、界面：侧边目录、地图页的局部舆图、列表与翻卡两种浏览方式、放大的详情、手机底部导航。",
      "reason": "让没有 AI 基础的同学也能读懂；把能查清的事实先查清。",
      "issues": "第一轮核实由 AI 助手完成，组员尚未复核；课程名称、WaytoAGI 阅读、第三个“观”仍待核实。",
      "next": "组员复核第一轮核实结果；补全仍待核实的三项；讨论是否录制杭州话测试录音以及同意流程。",
      "division": "全组审读入门版改写稿并补充 45 条术语词典；蔡麦西完成第一轮 7 项公开资料初核与界面改版。",
      "checks": "构建者在本地运行了数据检查和端到端自动化测试，详见 docs/自测记录.md。部署后的跨设备访问、非本组同学访问：待测试。",
      "feedback": []
    },
    {
      "v": "v0.1",
      "date": "2026-11-02",
      "summary": "建立三张地图初稿、主线浏览路径、共享反馈与地图问答。",
      "scope": "领域地图 18 张、生态地图 13 张、认知地图 10 张卡片；首页、更新记录、反馈、未知清单、互评导览、地图问答。",
      "changes": "首次创建。所有内容为 AI 协助起草的初稿，事实性内容均附来源；无法确认的内容标为待核实或推断；需要组员亲身经历的卡片（兴趣能力机会、成长习惯、认识修正）只提供填写框架。",
      "reason": "完成第一阶段基础版，为中期互评做准备。",
      "issues": "课程名称全部待核实；会议的 CCF 类别待核实；组员尚未复核任何一张卡片；尚无真实反馈。",
      "next": "组员逐张复核卡片并改写为自己的话；查培养方案原文；确定转写规范；讨论自建测试集的可行性与同意流程。",
      "division": "全组确定“让机器听懂杭州话”选题与边界；梁思明、巩志栋、耿苡涵分头搭建三图初稿，蔡麦西搭建服务器与反馈功能。",
      "checks": "构建者在本地完成自动化测试（页面导航、卡片开关、跨地图跳转、反馈提交与刷新、权限、手机宽度），详见 docs/自测记录.md。部署后的跨设备访问、非本组同学访问：待测试。",
      "feedback": []
    }
  ],
  "verification": {
    "date": "2026-11-30",
    "by": "蔡麦西初核，梁思明、巩志栋、耿苡涵交叉复核",
    "note": "这是 v0.7 时组员完成的第一轮核实，都附了来源或课件页码。",
    "items": [
      {
        "node": "d-task-hz",
        "status": "verified",
        "item": "杭州话的语言学分区、形成与母语样本实测",
        "result": "属吴语太湖片杭州小片，受南宋迁都北方移民影响显著（徐越 2005）；已引入公有领域母语者录音 hz-family.wav 完成本机 Whisper 实测，验证全浊声母、入声与儿化词尾并存。（已复核：梁思明、蔡麦西 2026-11-30）",
        "sources": [
          "hzWiki",
          "xuYue",
          "commonsHz"
        ]
      },
      {
        "node": "d-kaldi",
        "status": "verified",
        "item": "Kaldi 论文出处与吴语发音词典实例",
        "result": "Povey 等发表于 IEEE ASRU 2011（共 13 位作者）；补入数据堂《上海方言发音词典》（5 万余词条）作为传统混合系统方言词典对照实例。（已复核：蔡麦西、梁思明 2026-11-30）",
        "sources": [
          "kaldiPaper",
          "msShLex"
        ]
      },
      {
        "node": "d-wenetspeech-wu",
        "status": "verified",
        "item": "WenetSpeech-Wu 次方言占比与 Hugging Face 仓库分工",
        "result": "论文图 3(d) 已识别样本中上海话 62.9%、苏州话 23.1%、杭州话 7.4%，另有 37% Unknown；核清 HF 上主仓库存说明、Bench 存评测数据、Speech-Understanding 存微调权重、Demo 页公开 11 类领域样音。（已复核：蔡麦西 2026-11-30）",
        "sources": [
          "wuPaper",
          "wuBench",
          "wuModelHf",
          "wuDemo"
        ]
      },
      {
        "node": "e-interspeech",
        "status": "verified",
        "item": "Interspeech 与 ICASSP 的 CCF 归属及目录版本对比",
        "result": "均归属“计算机图形学与多媒体”；2022 版 INTERSPEECH 为 C 类，2026 版目录中 ICASSP 与 INTERSPEECH 均为 B 类。（已复核：巩志栋、蔡麦西 2026-11-30）",
        "sources": [
          "ccf",
          "ccf2026",
          "ccf2022"
        ]
      },
      {
        "node": "e-yubao",
        "status": "verified",
        "item": "中国语言资源保护工程启动时间与主办单位",
        "result": "教育部、国家语委于 2015 年 5 月启动，一期 2019 年完成，二期 2021 年 4 月启动。（已复核：巩志栋 2026-11-30）",
        "sources": [
          "yubao",
          "yubaoNews"
        ]
      },
      {
        "node": "e-rule-consent",
        "status": "verified",
        "item": "声纹的敏感个人信息法律定性",
        "result": "《个人信息保护法》第二十八条将生物识别列为敏感个人信息并要求单独同意；GB/T 35273-2020 附录 B 明确将声纹列入个人生物识别信息。（已复核：巩志栋 2026-11-30）",
        "sources": [
          "pipl",
          "gbt35273"
        ]
      },
      {
        "node": "d-path",
        "status": "verified",
        "item": "学习路径表中的浙江大学真实课程名称",
        "result": "已对照课程第 3 讲课件第 15 页浙大人工智能学院四阶段方案（《微积分》《线代》《概率统计》《智能程序设计基础》《AI引论》《深度学习基础》《AI数学方法》《大模型基础》）及 2023 级培养方案（《机器学习》《自然语言处理导论》《人工智能实践》）逐行核实替换。（已复核：梁思明、蔡麦西 2026-11-30）",
        "sources": [
          "zjuLecture3",
          "zjuTuring2023",
          "zjuMirror"
        ]
      },
      {
        "node": "e-waytoagi",
        "status": "verified",
        "item": "WaytoAGI 语音识别相关材料阅读与甄别",
        "result": "2026-11-30 实际阅读飞书知识库主入口及站内 #32357《音频转文字》、#53681《视频音频翻译》两页，记录了其工具汇总价值与 AI 生成问答未区分方言准确率的局限。（已复核：巩志栋、蔡麦西 2026-11-30）",
        "sources": [
          "waytoagiWiki",
          "waytoagiAsr",
          "waytoagiSub"
        ]
      },
      {
        "node": "e-aslp",
        "status": "verified",
        "item": "WenetSpeech-Wu 六家合作署名单位核查",
        "result": "核实为西工大 ASLP、希尔贝壳 AISHELL、WeNet 开源社区、阶跃星辰 Moonstep AI、西交利物浦大学、上海包玉刚实验学校联合署名。（已复核：巩志栋、蔡麦西 2026-11-30）",
        "sources": [
          "wuRepo",
          "wuPaper"
        ]
      },
      {
        "node": "d-tone",
        "status": "pending",
        "item": "《杭州话音档》纸质原书变调表与三字组原例核对",
        "result": "已据维基百科转述及公开目录核实 7 个单字调、动宾/非动宾两字变调及“1.8 变调”专节位置，但尚未到图书馆借阅 1998 年上海教育出版社纸质原书逐页核对“西湖/我到西湖”等句中连读原例。",
        "sources": [
          "hzWiki",
          "hzYindang"
        ]
      },
      {
        "node": "c-third-lens",
        "status": "pending",
        "item": "课堂第 1–2 讲中第三个“观”的三字标准简称",
        "result": "已依据第 1、3 讲课件“人本设计定位、问题与价值判断、伦理与责任、价值观校准”完成杭州话实质分析，但前两讲板书/课件中的确切三字简称仍待对照课堂笔记最终确认。",
        "sources": [
          "assignment",
          "zjuLecture3"
        ]
      }
    ]
  },
  "glossary": [
    {
      "id": "g-asr",
      "topic": "speech",
      "term": "语音识别（ASR）",
      "plain": "自动语音识别（Automatic Speech Recognition）：把语音信号转写成文字的任务和技术。",
      "analogy": "手机上的“语音输入”就是语音识别。"
    },
    {
      "id": "g-wu",
      "topic": "speech",
      "term": "吴语",
      "plain": "主要通行于上海、江苏南部和浙江的一大类汉语方言。",
      "analogy": "一个“大家族”。"
    },
    {
      "id": "g-subdialect",
      "topic": "speech",
      "term": "次方言",
      "plain": "同一大方言区内部的地方变体，例如吴语下的上海话、苏州话、杭州话，彼此能部分互通，但语音和词汇有差异。",
      "analogy": "吴语家族里的“兄弟姐妹”：上海话、苏州话、杭州话。"
    },
    {
      "id": "g-code-switch",
      "topic": "speech",
      "term": "语码转换",
      "plain": "说话时在两种语言或方言之间来回切换，例如一句杭州话里夹几句普通话。它会让只学过单一语言的模型混乱。",
      "analogy": "中英夹杂地说话。"
    },
    {
      "id": "g-sandhi",
      "topic": "speech",
      "term": "连读变调",
      "plain": "字与字连读时声调发生的规律性变化；吴语里一个词的实际调形往往主要由前字决定。",
      "analogy": "普通话“你好”里的“你”，听起来像第二声。"
    },
    {
      "id": "g-ast",
      "topic": "speech",
      "term": "语音翻译（AST）",
      "plain": "语音翻译（Automatic Speech Translation）：输入一种语言或方言的语音，直接输出另一种语言的文字。",
      "analogy": "同声传译。"
    },
    {
      "id": "g-sample-rate",
      "topic": "speech",
      "term": "采样率",
      "plain": "每秒对声音波形采样的次数，单位赫兹（Hz）；语音识别常用 16 kHz，即每秒 16000 个采样点。",
      "analogy": "相机连拍的速度。"
    },
    {
      "id": "g-features",
      "topic": "speech",
      "term": "频谱与特征",
      "plain": "从原始波形中提取、供模型学习的数值表示，最常见的是频谱类特征：描述每个时刻各个频率成分有多强。",
      "analogy": "把一段音乐画成彩色条纹图。"
    },
    {
      "id": "g-fbank",
      "topic": "speech",
      "term": "帧与 Fbank 特征",
      "plain": "把波形切成约 25 毫秒的短帧，计算每帧在各频带上的能量，再按人耳听感（梅尔刻度）压缩成几十维向量，就是滤波器组特征 Fbank。",
      "analogy": "把一段音乐按节拍切开，每拍记下低、中、高音各有多响。"
    },
    {
      "id": "g-reference",
      "topic": "score",
      "term": "参考答案（人工转写）",
      "plain": "人工逐句听写、按统一规范整理的正确转写，用作计算错误率的标准。",
      "analogy": "老师手里的标准答案。"
    },
    {
      "id": "g-cer",
      "topic": "score",
      "term": "字错误率（CER）",
      "plain": "字错误率（Character Error Rate）：（替换 + 删除 + 插入的字数）÷ 参考答案字数；越低越好，可以超过 100%。",
      "analogy": "听写批改：10 个字错 2 个，就是 20%。"
    },
    {
      "id": "g-edit-distance",
      "topic": "score",
      "term": "编辑距离",
      "plain": "把一个字符串改成另一个字符串，最少需要多少次替换、删除、插入操作。CER 就是用它算出来的。",
      "analogy": "改错别字时最少要动几笔。"
    },
    {
      "id": "g-bleu",
      "topic": "score",
      "term": "BLEU",
      "plain": "机器翻译常用的自动评分：比较译文和参考译文有多少词语片段重合，越高越好。WenetSpeech-Wu 用它评价吴语→普通话翻译。",
      "analogy": "对照标准译文，数一数说对了几处。"
    },
    {
      "id": "g-label",
      "topic": "score",
      "term": "标注",
      "plain": "给原始数据附加的人工或自动信息，在语音识别里主要是转写文字，也可能包括说话人、方言种类、情感等。",
      "analogy": "给题目写答案。"
    },
    {
      "id": "g-bench",
      "topic": "score",
      "term": "基准（Benchmark）",
      "plain": "公开、固定的一套测试集加评测规则，用来在相同条件下比较不同模型。",
      "analogy": "全市统考。"
    },
    {
      "id": "g-low-resource",
      "topic": "score",
      "term": "低资源",
      "plain": "可用于训练的标注数据很少的语言或任务；方言识别是典型的低资源问题。",
      "analogy": "题库只有薄薄几页。"
    },
    {
      "id": "g-vad",
      "topic": "score",
      "term": "语音活动检测（VAD）",
      "plain": "自动判断音频里哪些片段有人在说话，用来切掉静音和噪声，是构建数据集的第一步。",
      "analogy": "剪辑时先把没人说话的空白剪掉。"
    },
    {
      "id": "g-pseudo",
      "topic": "score",
      "term": "自动标注与伪标签",
      "plain": "由已有模型自动生成、未经人工逐条校对的标签；常按置信度筛选后用于训练，但会把原模型的系统性错误一并带入。",
      "analogy": "拿学长的笔记当标准答案。"
    },
    {
      "id": "g-confidence",
      "topic": "score",
      "term": "置信度",
      "plain": "模型对自己输出结果的确定程度，通常是 0 到 1 之间的分数，可用来筛选自动标注。",
      "analogy": "“这题我有八成把握。”"
    },
    {
      "id": "g-same-source",
      "topic": "score",
      "term": "同源偏差",
      "plain": "测试集与训练数据出自同一团队、同一采集流程时，模型在这份测试集上的成绩可能偏高，不一定能代表其他来源的数据。",
      "analogy": "用自己出的题考自己的学生。"
    },
    {
      "id": "g-nn",
      "topic": "learn",
      "term": "神经网络",
      "plain": "由多层可训练参数组成的函数，把输入逐层变换为输出；现代语音识别模型几乎都基于神经网络。",
      "analogy": "流水线上的工人一道道加工。"
    },
    {
      "id": "g-params",
      "topic": "learn",
      "term": "参数与模型大小",
      "plain": "神经网络中通过训练学到的数值。参数量越大，模型通常越强，但训练和推理需要的显存与算力也越多。",
      "analogy": "脑容量。"
    },
    {
      "id": "g-pretrained",
      "topic": "learn",
      "term": "预训练模型（通用模型）",
      "plain": "已经在大规模数据上训练好的模型，可以直接推理，也可以作为微调的起点。",
      "analogy": "已经读完中学的学生。"
    },
    {
      "id": "g-inference",
      "topic": "learn",
      "term": "推理",
      "plain": "用训练好的模型处理新数据、给出结果的过程。与训练相比，推理对算力的要求低得多。",
      "analogy": "学成之后上场答题。"
    },
    {
      "id": "g-finetune",
      "topic": "learn",
      "term": "微调",
      "plain": "在预训练模型的基础上，用目标任务的标注数据继续训练，让参数适应新任务。",
      "analogy": "给读完中学的学生补一门“吴语课”。"
    },
    {
      "id": "g-generalize",
      "topic": "learn",
      "term": "泛化",
      "plain": "模型在训练时没见过的数据上也能表现好。训练数据分布不均时，模型对少见的次方言往往泛化较差。",
      "analogy": "只练过上海题的学生，换成杭州题不一定会做。"
    },
    {
      "id": "g-transfer",
      "topic": "learn",
      "term": "迁移",
      "plain": "把在一个任务或语言上学到的表示和能力用到另一个任务或语言上，例如从普通话迁移到吴语。",
      "analogy": "学会骑自行车的人，学电动车更快。"
    },
    {
      "id": "g-ssl",
      "topic": "learn",
      "term": "自监督学习",
      "plain": "自监督学习：不依赖人工标注，从数据本身构造训练目标（如遮住一段语音特征让模型预测），学到通用表示。",
      "analogy": "做完形填空。"
    },
    {
      "id": "g-weak",
      "topic": "learn",
      "term": "弱监督",
      "plain": "弱监督：用不完全准确的现成标签（如网络视频自带的字幕）训练，靠数据规模弥补标签噪声。",
      "analogy": "拿网上不一定对的答案来对题。"
    },
    {
      "id": "g-hybrid-parts",
      "topic": "arch",
      "term": "声学模型、发音词典、语言模型",
      "plain": "传统识别系统的三个部件：声学模型把声学特征映射到音素，发音词典规定每个词怎么读，语言模型评估词序列是否通顺。",
      "analogy": "听写时的“耳朵、字典和语感”。"
    },
    {
      "id": "g-hybrid",
      "topic": "arch",
      "term": "混合系统",
      "plain": "把声学模型、发音词典、语言模型分别训练再组合解码的传统方法，代表工具是 Kaldi。",
      "analogy": "分工明确的工厂流水线。"
    },
    {
      "id": "g-e2e",
      "topic": "arch",
      "term": "端到端",
      "plain": "端到端：用一个神经网络直接从声学特征输出文字，不再拆成多个独立训练的模块。",
      "analogy": "一位厨师从备料做到装盘。"
    },
    {
      "id": "g-ctc",
      "topic": "arch",
      "term": "CTC",
      "plain": "连接时序分类（CTC）：引入“空白”符号，让模型在不知道逐帧对齐的情况下学习语音与文字的对应关系。",
      "analogy": "听写只交整句答案，不用标每个字的时间。"
    },
    {
      "id": "g-attention",
      "topic": "arch",
      "term": "注意力（编码器-解码器）",
      "plain": "编码器先把整段语音编码成表示，解码器逐字生成文字；生成每个字时通过注意力机制聚焦最相关的语音片段。",
      "analogy": "边看原文边翻译。"
    },
    {
      "id": "g-streaming",
      "topic": "arch",
      "term": "流式识别（Transducer）",
      "plain": "流式识别：边接收语音边输出文字，不必等整句说完；Transducer（RNN-T）是常见的流式结构。",
      "analogy": "直播里的实时字幕。"
    },
    {
      "id": "g-nar",
      "topic": "arch",
      "term": "一次性输出（非自回归）",
      "plain": "非自回归：一次并行生成整句输出，而不是逐字依次生成，推理更快；Paraformer 属于这一类。",
      "analogy": "一次交整份答卷，而不是一个字一个字地报。"
    },
    {
      "id": "g-license",
      "topic": "open",
      "term": "许可证",
      "plain": "规定他人能否使用、修改、商用一项成果的条款；MIT 许可证很宽松，部分数据集只允许学术用途。",
      "analogy": "菜谱下面的“可以商用 / 不可以商用”。"
    },
    {
      "id": "g-open-weights",
      "topic": "open",
      "term": "开放权重与闭源服务",
      "plain": "开放权重：模型参数可以下载，任何人都能在自己的电脑上运行、测试和微调。闭源服务：只能通过付费接口调用，看不到模型和训练数据。",
      "analogy": "公开的菜谱和只能点的外卖。"
    },
    {
      "id": "g-verifiable",
      "topic": "open",
      "term": "可核验",
      "plain": "别人能拿同样的数据和方法，检查一个说法是否成立。公开基准上的成绩可以核验；只在公司内部测试集上报告的成绩，外人无法核验。",
      "analogy": "公开阅卷，和自己批改自己报分。"
    },
    {
      "id": "g-crowdsource",
      "topic": "open",
      "term": "众包采集",
      "plain": "把录音任务拆成小份，分发给大量普通人完成，按条付费或作为平台任务、公益活动进行。",
      "analogy": "发动全班每人录几句。"
    },
    {
      "id": "g-consent",
      "topic": "open",
      "term": "单独同意",
      "plain": "《个人信息保护法》要求处理敏感个人信息时取得个人的单独同意：针对这一项处理专门征得本人同意，一般理解为不能夹在一揽子用户协议里一并勾选。",
      "analogy": "借你的东西要单独问你，不能写在租房合同的小字里。"
    },
    {
      "id": "g-sensitive-pi",
      "topic": "open",
      "term": "敏感个人信息",
      "plain": "一旦泄露或被滥用就容易伤害个人的信息，例如生物识别信息（含声纹）。处理这类信息需要特定目的和充分必要性，并取得单独同意。",
      "analogy": "比普通联系方式更需要上锁保管的资料。"
    },
    {
      "id": "g-preprint",
      "topic": "academia",
      "term": "预印本（arXiv）",
      "plain": "正式发表前公开的论文版本，尚未经过同行评审；arXiv 是最常用的预印本平台。",
      "analogy": "交稿前先贴出来的草稿。"
    },
    {
      "id": "g-peer-review",
      "topic": "academia",
      "term": "同行评审与学术会议",
      "plain": "论文发表前由同领域专家审稿的制度；学术会议是语音领域发表新成果的主要渠道。",
      "analogy": "作文先给几位老师批改，再登上校刊。"
    },
    {
      "id": "g-ccf",
      "topic": "academia",
      "term": "CCF 目录",
      "plain": "中国计算机学会推荐的国际学术会议和期刊目录，分 A、B、C 三类。它只是参考线索，不能代替对单篇论文的判断。",
      "analogy": "大学排名表：可参考，但不代表每门课都好。"
    }
  ],
  "glossaryTopics": [
    {
      "id": "speech",
      "name": "声音与方言"
    },
    {
      "id": "score",
      "name": "数据与打分"
    },
    {
      "id": "learn",
      "name": "模型怎样学"
    },
    {
      "id": "arch",
      "name": "识别系统的结构"
    },
    {
      "id": "open",
      "name": "开放与规则"
    },
    {
      "id": "academia",
      "name": "学术界怎样运转"
    }
  ],
  "asrEval": {
    "date": "2026-11-30",
    "runner": "蔡麦西在自己电脑上运行（faster-whisper 的 base 和 small，只用 CPU，录音统一转成 16 kHz 单声道）",
    "note": "4 段录音都来自公开许可的资源。",
    "samples": [
      {
        "id": "hz-family",
        "title": "杭州话：家里有几个人",
        "dialect": "吴语 · 杭州话",
        "src": "assets/audio/hz-family.wav",
        "duration": 3.58,
        "snrNote": "清晰室内口语（RMS -19.8 dBFS）",
        "license": "公有领域 PD-self（母语者 Znode 录制上传）",
        "sourceKey": "commonsHz",
        "refWu": "我家里有两个大人和一个小孩儿",
        "refZh": "我家里有两个大人和一个小孩儿",
        "phoneticNote": "“有、和、人”是浊音声母，“一”是短促的入声，句尾的“孩儿”带杭州话常见的儿化。",
        "baseOut": "我家里有那样的诊人我一个秀哟",
        "baseLang": "zh (0.98)",
        "smallOut": "我家里有这样的证人我一个需要小孩",
        "smallPromptOut": "我家里有这样的证人 我有个笑容",
        "smallLang": "zh (0.94)",
        "smallLatency": 1.59,
        "analysis": "“我家里有”和普通话接近，写对了；“两个大人”听成了“这样的证人”，“小孩儿”听成了“需要小孩”。字错误率 57.14%。"
      },
      {
        "id": "wu-podcast",
        "title": "上海话：播客，录音清楚",
        "dialect": "吴语 · 上海话播客（SNR 42.3 dB）",
        "src": "assets/audio/wu-podcast.wav",
        "duration": 5.78,
        "snrNote": "演播室高信噪比（SNR 42.27 dB，DNSMOS 3.60）",
        "license": "Apache-2.0（WenetSpeech-Wu 官方公开样音）",
        "sourceKey": "wuDemo",
        "refWu": "哦对的对的侬讲了对的哎哟这小米侬还是侬脑子好",
        "refZh": "哦对的对的你讲的是对的哎哟这小米你还是你脑子好",
        "phoneticNote": "“侬”（你）反复出现，说得快，录音干净。",
        "baseOut": "Oh, there. There is no no. Show me no is no no.",
        "baseLang": "en (0.23 · 语种误判)",
        "smallOut": "哦对了对了弄干了对了哎哟小米弄弄脑子好",
        "smallPromptOut": "哦 对了 对了 弄干了 对了哎哟 小米 弄 弄脑子好",
        "smallLang": "zh (0.80)",
        "smallLatency": 1.78,
        "analysis": "small 听出了“侬”的音，却写成同音的“弄”。按吴语原字算 45.45%，按普通话译文算 52.17%。base 没有指定语言，把这段当成了英语（把握只有 0.23），写出“Show me no is no no”。"
      },
      {
        "id": "suzhou-wiki",
        "title": "苏州话：维基百科",
        "dialect": "吴语 · 苏州话",
        "src": "assets/audio/suzhou-wiki.wav",
        "duration": 3.46,
        "snrNote": "清晰朗读（RMS -17.6 dBFS）",
        "license": "CC BY-SA 4.0（录制者 Cehkuon）",
        "sourceKey": "commonsSz",
        "refWu": "维基百科自由个百科全书",
        "refZh": "维基百科自由的百科全书",
        "phoneticNote": "“百”是短促的入声，“维”是浊音，“的”说成“个”。",
        "baseOut": "北七八库是约一个八库艺术",
        "baseLang": "zh (0.79)",
        "smallOut": "北七八颗只有一个八颗解释",
        "smallPromptOut": "每期8颗只要一个8颗解释",
        "smallLang": "zh (0.92)",
        "smallLatency": 1.54,
        "analysis": "“百科”听成了“八颗”，“全书”写成了“解释”。11 个字几乎全错，还多写了 1 个，所以按普通话答案算是 109.09%，按苏州话的“个”算是 100.00%。"
      },
      {
        "id": "wu-interview",
        "title": "上海话：访谈，有杂音",
        "dialect": "吴语 · 访谈录音（SNR 11.3 dB）",
        "src": "assets/audio/wu-interview.wav",
        "duration": 6.84,
        "snrNote": "嘈杂环境访谈（SNR 11.34 dB，DNSMOS 2.84）",
        "license": "Apache-2.0（WenetSpeech-Wu 官方公开样音）",
        "sourceKey": "wuDemo",
        "refWu": "呃对伐现在实际上是新上海人越来越多了外加未来我觉着这群新上海人会得取代脱阿拉",
        "refZh": "嗯对吧现在实际上新上海人越来越多了再加上未来我觉得这群新上海人会取代我们",
        "phoneticNote": "前半句接近普通话，后半句“会得取代脱阿拉”是地道的吴语说法，录音里有杂音。",
        "baseOut": "哎呀你这子这样子新上海人越来越多了那他未来无过的他去信上海里我再吃点菜了",
        "baseLang": "zh (0.96)",
        "smallOut": "也就是这样子新上海人越来越多了那他未来无国的他最新上海人我都吃虐他了",
        "smallPromptOut": "啊对啊 以下是简体中文语音转写：以下是简体中文语音转写：以下是简体中文语音转写：",
        "smallLang": "zh (0.91)",
        "smallLatency": 2.43,
        "analysis": "同一句话里，“新上海人越来越多了”一字不差，“会得取代脱阿拉”却写成了“我都吃虐他了”，字错误率 60.53%。加了中文提示词以后，模型开始反复写同一句。"
      }
    ]
  },
  "keyQs": [
    {
      "id": "k-score",
      "status": "done",
      "q": "有没有公开的杭州话识别成绩？",
      "why": "这决定“机器能不能听懂杭州话”有没有数字可以说。",
      "found": "有。2026 年 1 月的一篇论文用 15 小时杭州话录音测过，论文自己的模型字错误率 4.95%，两个通用中文模型是 46.10% 和 37.73%。",
      "left": "录音没有公开，训练和测试很可能是同一批内部数据，不能当成日常说话的准确率。本站原来写的“没有杭州话成绩”已经改正。",
      "src": [
        "hzCerPaper"
      ],
      "nodes": [
        "c-case-boundary",
        "e-rel-coverage",
        "d-why-hard"
      ],
      "from": [
        3
      ]
    },
    {
      "id": "k-transfer",
      "status": "part",
      "q": "学过吴语的模型，听杭州话会不会好很多？",
      "why": "公开的吴语数据主要是上海话、苏州话，能不能帮到杭州话，是本组题目的核心。",
      "found": "还分不出来。那段 14 个字的杭州话，学过吴语的模型错 2 个字，没有专门学过的 SenseVoice-Small 只错 1 个，Whisper 从 base 到 turbo 错 8 个到 3 个。苏州话那段差别就很大：Whisper 全错，学过吴语的错一半左右。",
      "left": "这段杭州话字太少，用词又接近普通话。要多录几段地道的杭州话再测，也要补跑 Whisper-medium-Wu。",
      "who": "取得同意后，请会说杭州话的人到“试音”页念 12 句。",
      "go": [
        "compare",
        "看对照面板"
      ],
      "src": [
        "sherpaWu",
        "commonsHz"
      ],
      "nodes": [
        "d-finetune",
        "c-case-compare",
        "c-case-boundary"
      ],
      "from": [
        10,
        41
      ]
    },
    {
      "id": "k-ya",
      "status": "open",
      "q": "那段杭州话录音里，说的是“小孩儿”还是“小伢儿”？",
      "why": "全段只有 14 个字，参考答案错一个字，所有模型的分数都会差 7 个百分点。",
      "found": "参考答案由上传者的英文说明译出。几个模型写成“小腰”“小爷儿”“小眼儿”，读音更像“小伢儿”；SenseVoice-Small 写的是“小孩儿”。",
      "left": "机器写的字不能当证据，要由人来听。",
      "who": "请会说杭州话的同学或家人听一遍，录音只有 3.6 秒。",
      "go": [
        "listen",
        "去听这段录音"
      ],
      "src": [
        "commonsHz"
      ],
      "nodes": [
        "d-task-hz",
        "d-target"
      ],
      "from": []
    },
    {
      "id": "k-consent",
      "status": "part",
      "q": "录同学、家人说话，要不要书面同意？",
      "why": "没有弄清这一点，就不能自己录音测试。",
      "found": "声纹是敏感个人信息，要单独取得同意。国家标准 GB/T 41807-2022 说，科学实验和测试里采集声纹，应当出示知情同意书并取得书面同意，电子方式也可以。",
      "left": "这是推荐性标准。学校对课程作业有没有另外的规定，还不知道。",
      "who": "问任课老师。",
      "src": [
        "pipl",
        "gbt41807"
      ],
      "nodes": [
        "e-rule-consent",
        "e-speakers"
      ],
      "from": [
        24
      ]
    },
    {
      "id": "k-cloud",
      "status": "part",
      "q": "讯飞、腾讯这些现成软件，听杭州话准不准？",
      "why": "如果已经听得很准，再训练一个模型就没有必要。",
      "found": "两家都写着支持杭州话，讯飞的 202 种方言列表里也有，但都没有公布准确率。",
      "left": "只能自己测。用录音批量测商业接口，服务条款是否允许，还没有核对。",
      "who": "对着输入法念同一句，把写出的字粘进“试音”页算分。",
      "go": [
        "listen",
        "去试音"
      ],
      "src": [
        "iflyList",
        "tencentAsrLog"
      ],
      "nodes": [
        "e-iflytek",
        "e-cloud-asr"
      ],
      "from": [
        21
      ]
    },
    {
      "id": "k-cost",
      "status": "done",
      "q": "自己微调一个模型，要多少显卡和时间？",
      "why": "决定本组下一步能不能动手训练。",
      "found": "有现成的例子：一位开发者用约 13 小时湖州话微调 Whisper-medium，租一张 24 GB 的显卡，3 到 5 小时，约 4 美元。",
      "left": "这是别人的数字，本组没有训练过。更难的是先有十几小时配好文字的杭州话录音。",
      "src": [
        "huzhouAsr"
      ],
      "nodes": [
        "d-finetune",
        "d-whisper"
      ],
      "from": [
        11
      ]
    },
    {
      "id": "k-yubao",
      "status": "part",
      "q": "语保工程里有没有杭州话录音，能不能用？",
      "why": "它可能是最现成的一批标准杭州话录音。",
      "found": "有上城和西湖两个杭州调查点。“试音”页的 12 句话就选自它的调查表，这里只引用了文字。",
      "left": "录音的版权归中国语言资源保护研究中心，登录后才能看到完整条款，还没有核对能不能用于作业。",
      "who": "注册平台账号，读使用条款。",
      "src": [
        "yubaoRepo",
        "yubao"
      ],
      "nodes": [
        "e-yubao"
      ],
      "from": [
        28,
        29
      ]
    },
    {
      "id": "k-who",
      "status": "done",
      "q": "现在有没有人在采集杭州话？",
      "why": "决定以后还会不会有更多数据。",
      "found": "有。2026 年 2 月，浙江大学文学院和阿里 AI Data 牵头招募“老杭州”录音，志愿者有报酬，报道说近千人参加。",
      "left": "录到的声音会不会公开，报道没有说。",
      "src": [
        "hzDaily",
        "dsDaily"
      ],
      "nodes": [
        "e-rel-coverage",
        "e-speakers"
      ],
      "from": [
        33
      ]
    },
    {
      "id": "k-tone",
      "status": "part",
      "q": "杭州话的变调规律和例子，出处在哪里？",
      "why": "原来卡片里的说法是 AI 起草的，没有出处。",
      "found": "三字词的例子在平田真一朗 2018 年的论文里找到了，“西湖”和“我到西湖”的例子来自《杭州日报》的报道。原来那段没有出处的概括已经删去。",
      "left": "《杭州话音档》和《杭州方言研究》两本书还没有借到，例外情况没有核对。",
      "who": "到图书馆借书。",
      "src": [
        "hirata",
        "hzDaily"
      ],
      "nodes": [
        "d-tone"
      ],
      "from": [
        7
      ]
    }
  ],
  "unkTrail": [
    {
      "n": 1,
      "node": "d-task-hz",
      "q": "谁会说杭州话？录音从哪里来？",
      "cat": "learned",
      "to": "先用公开录音，见典型任务卡"
    },
    {
      "n": 2,
      "node": "d-task-hz",
      "q": "“杭州话”指老派杭州话，还是带口音的普通话？",
      "cat": "learned",
      "to": "定为老派杭州话"
    },
    {
      "n": 3,
      "node": "d-why-hard",
      "q": "哪类困难对杭州话影响最大？有没有专门的测评？",
      "cat": "k-score",
      "to": ""
    },
    {
      "n": 4,
      "node": "d-target",
      "q": "有没有很多“有音无字”的词？",
      "cat": "learned",
      "to": "多数有本字，只是写法不统一"
    },
    {
      "n": 5,
      "node": "d-cer",
      "q": "比较前要不要统一标点、数字和繁简？",
      "cat": "learned",
      "to": "要，规则写在字错误率卡里"
    },
    {
      "n": 6,
      "node": "d-features",
      "q": "帧长、采样率为什么这样取？",
      "cat": "learned",
      "to": "写在声学特征卡里"
    },
    {
      "n": 7,
      "node": "d-tone",
      "q": "变调有哪些例外？三个字以上怎样变？",
      "cat": "k-tone",
      "to": ""
    },
    {
      "n": 8,
      "node": "d-whisper",
      "q": "本组电脑能跑哪个尺寸的 Whisper？",
      "cat": "tested",
      "to": "组员跑通了 base 和 small"
    },
    {
      "n": 9,
      "node": "d-funasr",
      "q": "Fun-ASR-Nano 在吴语测试集上是多少分？",
      "cat": "learned",
      "to": "只查到五个方言的平均分"
    },
    {
      "n": 10,
      "node": "d-finetune",
      "q": "微调的效果能不能用到杭州话上？",
      "cat": "k-transfer",
      "to": ""
    },
    {
      "n": 11,
      "node": "d-finetune",
      "q": "微调要多少显存和时间？",
      "cat": "k-cost",
      "to": ""
    },
    {
      "n": 12,
      "node": "d-wenetspeech-wu",
      "q": "论文图 3(d) 的比例按时长还是按条数？",
      "cat": "learned",
      "to": "论文没有说明，已在卡片里注明"
    },
    {
      "n": 13,
      "node": "d-wenetspeech-wu",
      "q": "数据能不能用于课程实验？",
      "cat": "learned",
      "to": "许可证是 Apache-2.0，可以"
    },
    {
      "n": 14,
      "node": "d-kespeech",
      "q": "KeSpeech 里有没有杭州口音的普通话？",
      "cat": "learned",
      "to": "没有证据说明有"
    },
    {
      "n": 15,
      "node": "d-path",
      "q": "哪门课讲信号处理和序列建模？",
      "cat": "later",
      "to": "要问老师或查课程大纲"
    },
    {
      "n": 16,
      "node": "d-ssl",
      "q": "普通话预训练对杭州话还有多少用？",
      "cat": "learned",
      "to": "有帮助，不能直接用"
    },
    {
      "n": 17,
      "node": "d-e2e",
      "q": "三种端到端方法哪种更合适？",
      "cat": "learned",
      "to": "看数据量和用途，写在卡片里"
    },
    {
      "n": 18,
      "node": "d-pseudo",
      "q": "自动标注的错误会不会传给模型？",
      "cat": "learned",
      "to": "会，论文自己也承认"
    },
    {
      "n": 19,
      "node": "d-kaldi",
      "q": "从头搭系统，最难的是不是编词典？",
      "cat": "learned",
      "to": "是难点之一，不是唯一"
    },
    {
      "n": 20,
      "node": "d-wenet",
      "q": "WeNet 和 FunASR 怎么选？",
      "cat": "learned",
      "to": "写在 WeNet 卡里"
    },
    {
      "n": 21,
      "node": "e-cloud-asr",
      "q": "讯飞等厂商的方言识别怎么样？",
      "cat": "k-cloud",
      "to": ""
    },
    {
      "n": 22,
      "node": "",
      "q": "通义的开源模型和商用服务能力一致吗？",
      "cat": "gone",
      "to": "卡片已撤下"
    },
    {
      "n": 23,
      "node": "e-openai",
      "q": "OpenAI 的商用接口支持吴语吗？",
      "cat": "later",
      "to": "文档没有点名吴语，效果没测"
    },
    {
      "n": 24,
      "node": "e-rule-consent",
      "q": "需要书面同意书吗？学校有没有规定？",
      "cat": "k-consent",
      "to": ""
    },
    {
      "n": 25,
      "node": "e-hf",
      "q": "国内访问 Hugging Face 稳定吗？",
      "cat": "later",
      "to": "还没有实测"
    },
    {
      "n": 26,
      "node": "",
      "q": "魔搭上有没有杭州话模型？",
      "cat": "gone",
      "to": "卡片已撤下"
    },
    {
      "n": 27,
      "node": "e-aslp",
      "q": "ASLP 实验室和 WeNet 社区是什么关系？",
      "cat": "learned",
      "to": "一起开发了 WeNet"
    },
    {
      "n": 28,
      "node": "e-yubao",
      "q": "语保平台录音的使用许可是什么？",
      "cat": "k-yubao",
      "to": ""
    },
    {
      "n": 29,
      "node": "e-yubao",
      "q": "语保平台有没有杭州调查点？",
      "cat": "k-yubao",
      "to": ""
    },
    {
      "n": 30,
      "node": "e-waytoagi",
      "q": "WaytoAGI 里有没有语音识别的材料？",
      "cat": "learned",
      "to": "读了两页，写在卡片里"
    },
    {
      "n": 31,
      "node": "e-arxiv",
      "q": "怎样快速筛出方言相关的论文？",
      "cat": "later",
      "to": "不影响结论"
    },
    {
      "n": 32,
      "node": "e-interspeech",
      "q": "CCF 目录的版本对不对？",
      "cat": "learned",
      "to": "组员对照了 2022、2026 两版"
    },
    {
      "n": 33,
      "node": "e-rel-coverage",
      "q": "有没有人愿意采集杭州话？",
      "cat": "k-who",
      "to": ""
    },
    {
      "n": 34,
      "node": "e-rel-data-loop",
      "q": "视频作者知道声音进了训练数据吗？",
      "cat": "later",
      "to": "论文说明还没有细读"
    },
    {
      "n": 35,
      "node": "c-routes",
      "q": "每位组员想走哪条路线？",
      "cat": "team",
      "to": "组员自己商量，不算存疑"
    },
    {
      "n": 36,
      "node": "c-case-define",
      "q": "组员确认“方言还是口音”的判断",
      "cat": "team",
      "to": "组员已讨论定下"
    },
    {
      "n": 37,
      "node": "c-system",
      "q": "有多少错误只是写法不一致？",
      "cat": "tested",
      "to": "播客那段差 6.72 个百分点"
    },
    {
      "n": 38,
      "node": "c-develop",
      "q": "语音大模型能直接听懂方言吗？",
      "cat": "learned",
      "to": "目前还不能，见发展观卡"
    },
    {
      "n": 39,
      "node": "c-third-lens",
      "q": "第三个“观”叫什么？",
      "cat": "later",
      "to": "要对照课堂笔记"
    },
    {
      "n": 40,
      "node": "c-case-compare",
      "q": "组员确认“加数据还是换模型”的判断",
      "cat": "team",
      "to": "组员自己商量，不算存疑"
    },
    {
      "n": 41,
      "node": "c-case-compare",
      "q": "换成杭州话测试集，排名会变吗？",
      "cat": "k-transfer",
      "to": ""
    },
    {
      "n": 42,
      "node": "c-case-boundary",
      "q": "组员确认“能否代表杭州话”的判断",
      "cat": "team",
      "to": "组员自己商量，不算存疑"
    }
  ]
};

  DATA.sources = SOURCES;

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.MAP_DATA = DATA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
