/* 试音页与对照面板的数据。CER 不写死在这里，页面和 scripts/check-data.js 都用 core.js 现算。 */
(function (root, factory) {
  var L = factory();
  if (typeof module === 'object' && module.exports) module.exports = L;
  else root.LAB_DATA = L;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TEAM = '组员本机，2026-11-30，faster-whisper';
  var CLOUD = 'v0.8 云端补测，2026-12-23，sherpa-onnx';
  return {
    /* ---------- 对照面板：同一段录音，几个模型各写了什么 ---------- */
    models: [
      { id: 'base', name: 'Whisper-base', size: '74M 参数', wu: false, by: TEAM },
      { id: 'small', name: 'Whisper-small', size: '244M 参数', wu: false, by: TEAM },
      { id: 'medium', name: 'Whisper-medium', size: '769M 参数', wu: false, by: CLOUD },
      { id: 'turbo', name: 'Whisper-turbo', size: '809M 参数', wu: false, by: CLOUD },
      { id: 'sense', name: 'SenseVoice-Small', size: '通义实验室', wu: false, by: CLOUD },
      { id: 'wu', name: 'Conformer-U2++（吴语）', size: '用 WenetSpeech-Wu 训练', wu: true, by: CLOUD }
    ],
    /* base、small 的输出直接取自 data.js 的 asrEval（组员实测），这里只补其余模型。繁体已转成简体。 */
    outputs: {
      'hz-family': {
        medium: '我家里有两位真人,我一个小眼儿。',
        turbo: '我家里有两个整人和一个小腰',
        sense: '我家里有两个证人和一个小孩儿',
        wu: '我家里有两个责人和一个小爷儿'
      },
      'suzhou-wiki': {
        medium: '每7、8扣只有一个8扣解释',
        turbo: '每7-8扣只有一个8扣解释',
        sense: '累七八扣只有一个八口解是',
        wu: '办起百可自由的百可前书'
      },
      'wu-podcast': {
        medium: '哦,对了,对了,弄干了对了,哎哟,小米弄还是弄老子好',
        turbo: '哦,这个,这个,这个,这个,这个,这个,这个,这个,这个,这个,这个,这个,这个,这个,这个,这个,',
        sense: '哦对对侬讲了对哎小米侬还是侬脑子好',
        wu: '哦对的对的侬讲了对的哎哟迭小米侬还是侬脑子好'
      },
      'wu-interview': {
        medium: '啊,对啊,也就像是,心上还是越来越多了,那个未来无果的,他去心上来,你又在吃虽太辣',
        turbo: '对吧你也得这样子新上海人越来越多了未来我过了感觉心想给你我的吃点太了',
        sense: '啊对吧现子这样子新上海人越来越多了嗯那看未来我国得他最欣赏的情我的区略太了',
        wu: '哎对伐现在实际上是新上海人越来越多了外加未来我觉着这句新上海人会的取略脱阿拉'
      }
    },
    /* 出自 WenetSpeech-Wu 官方样音的两段，很可能就在吴语模型的训练数据里，成绩不能当独立测试看 */
    sameSource: ['wu-podcast', 'wu-interview'],
    clipNotes: {
      'hz-family': '目前唯一一段杭州话录音，只有 14 个字，用词也接近普通话，错一个字就差 7 个百分点，分不出模型高下。参考答案里的“小孩儿”来自上传者的英文说明，录音里说的可能是“小伢儿”，要请会说杭州话的人听一遍才能定。',
      'suzhou-wiki': '朗读腔，录音来自维基共享资源，和吴语模型的训练数据没有已知关系。',
      'wu-podcast': '录音取自 WenetSpeech-Wu 官方演示页，吴语模型很可能在训练时见过，分数会偏好看。',
      'wu-interview': '录音取自 WenetSpeech-Wu 官方演示页，吴语模型很可能在训练时见过，分数会偏好看。'
    },

    /* ---------- 微调前后：同一个 Whisper-medium，换了训练数据 ---------- */
    pairs: [
      {
        id: 'paper', title: 'WenetSpeech-Wu 团队：吴语', who: '论文与官方仓库公布，不是本组训练',
        src: 'wuRepo',
        stages: ['原版 Whisper-medium', '用吴语数据微调后'],
        rows: [
          { name: '公开基准（上海话、苏州话、混说）', v: [78.24, 14.33] },
          { name: '内部测试集：对话', v: [79.31, 14.19] },
          { name: '内部测试集：朗读', v: [83.94, 11.09] }
        ],
        note: '测试集和训练数据出自同一个团队，也没有单列杭州话。'
      },
      {
        id: 'huzhou', title: '一位开发者：湖州话', who: 'GitHub 上的个人项目，不是本组训练',
        src: 'huzhouAsr',
        stages: ['原版 Whisper-medium', '第一版：只用新闻录音微调', '第二版：从吴语模型接着微调'],
        rows: [
          { name: '新闻录音（1705 段）', v: [98.8, 26.7, 22.6] },
          { name: '真人说话（385 段）', v: [93.5, 52.9, 33.2] }
        ],
        sample: {
          ref: '爸今天刚有点胃口想吃点东西',
          outs: ['把煎做光油的微可想其的东西', '拜金到钢油店回客想吃点东西', '爸今天刚有点胃口想吃点东西']
        },
        note: '湖州话也是吴语，数据约 13 小时，是和我们条件最接近的例子。只练新闻的那一版，碰到真人说话就差了一倍，训练录音要像真实场景。参考答案写成普通话。'
      }
    ],

    /* ---------- 试音：先选方言，再听现成录音或自己说一句 ---------- */
    dialects: [
      { id: 'hz', name: '杭州话', clips: ['hz-family'], site: '杭州上城' },
      { id: 'sh', name: '上海话', clips: ['wu-podcast', 'wu-interview'], site: '上海' },
      { id: 'sz', name: '苏州话', clips: ['suzhou-wiki'], site: '苏州姑苏' }
    ],
    sentencesNote: '句子选自中国语言资源保护工程的同一份调查表，三地各有一位发音人说过同样的意思。写法照原记录，版权归中国语言资源保护研究中心，这里只引文字。',
    sentencesSrc: 'yubaoRepo',
    sentences: [
      { id: '0004', zh: '你吃米饭还是吃馒头', hz: '你吃饭还是吃馒头', sh: '侬吃饭还是吃馒头啊', sz: '倷要吃饭还是吃馒头' },
      { id: '0007', zh: '你把碗洗一下', hz: '你拨碗盏汰一汰', sh: '侬拿搿点碗盏汏一汏', sz: '倷汏汏碗' },
      { id: '0010', zh: '帽子被风吹走了', hz: '帽儿拨风吹了嘚', sh: '帽子拨风吹脱了', sz: '帽子拨风吹脱则' },
      { id: '0012', zh: '快要下雨了你们别出去了', hz: '就要落雨嘚你们嫑出去嘚', sh: '要落雨快了㑚覅出去了', sz: '落雨快则唔笃覅出去则' },
      { id: '0015', zh: '墙上贴着一张地图', hz: '墙高头贴了一张地图', sh: '墙壁浪向贴辣海一张地图', sz: '墙头浪贴仔一张地图' },
      { id: '0016', zh: '床上躺着一个老人', hz: '眠床里睏了一个老人家', sh: '床浪向睏辣海一个老人', sz: '床浪向睏好一个老人' },
      { id: '0017', zh: '河里游着好多小鱼', hz: '河江里有木老老小鱼儿辣动游', sh: '河浜里向交关小鱼辣辣游', sz: '航情航事葛小鱼辣河里向游' },
      { id: '0027', zh: '他一高兴就唱起歌来了', hz: '他一高兴就唱起歌儿来嘚', sh: '伊一开心就唱起歌来了', sz: '俚一开心就唱起歌来则' },
      { id: '0032', zh: '他在电视机前看着看着睡着了', hz: '他辣动电视机前头看看看看睏熟嘚', sh: '伊辣辣电视机前头看发看发睏着了', sz: '俚辣电视机门前看看看看看睏着则' },
      { id: '0038', zh: '我不能怪人家只能怪自己', hz: '我不好怪人家只好怪自家', sh: '我勿好怪人家只好怪自家', sz: '我弗好怪人家只好怪自家' },
      { id: '0046', zh: '你比我高他比你还要高', hz: '你比我长他比你还要长', sh: '侬比我长伊比侬还要长', sz: '倷比我长俚比倷还要长' },
      { id: '0047', zh: '老王跟老张一样高', hz: '老王同老张一样长', sh: '老王脱老张一样长', sz: '老王搭老张一样长' }
    ],
    engine: {
      name: 'Conformer-U2++（吴语）',
      src: 'sherpaWu',
      sha256: '9de8678c491a35616647bb6f47aa433d4399efdf7901f6dcc305792e003410ed',
      bytes: 133299736,
      remote: [
        'https://huggingface.co/csukuangfj2/sherpa-onnx-wenetspeech-wu-u2pp-conformer-ctc-zh-int8-2026-02-03/resolve/main/model.int8.onnx',
        'https://hf-mirror.com/csukuangfj2/sherpa-onnx-wenetspeech-wu-u2pp-conformer-ctc-zh-int8-2026-02-03/resolve/main/model.int8.onnx'
      ]
    }
  };
});
