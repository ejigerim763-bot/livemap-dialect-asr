#!/usr/bin/env python3
"""按本站实际用字裁剪中文字体，生成 public/assets/fonts/*.woff2。
修改 data.js 或界面文字后重新运行：
    pip install fonttools brotli
    python3 scripts/build-fonts.py <字体源文件目录>
源字体（SIL OFL）：Google Fonts 仓库 ofl/mashanzheng、ofl/zhimangxing、ofl/notoserifsc。
没有运行也不影响使用：缺字会自动退回系统字体。"""
import sys, pathlib, re
from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / 'fonts-src')
out = root / 'public' / 'assets' / 'fonts'
out.mkdir(parents=True, exist_ok=True)

text = ''
for f in ['index.html', 'admin.html', 'app.js', 'admin.js', 'data.js', 'core.js', 'data-lab.js', 'lab.js', 'listen-engine.js']:
    text += (root / 'public' / f).read_text(encoding='utf-8')
chars = set(text)
chars |= set(''.join(chr(c) for c in range(0x20, 0x7f)))
chars |= set('，。、；：？！“”‘’（）《》〈〉【】—…·～「」『』 0123456789壹贰叁肆伍陆柒捌玖拾')
cjk_all = ''.join(sorted(c for c in chars if not c.isspace() or c == ' '))
print('全站用字：', len(cjk_all))

XING = '声纹如远山'  # 行书只用于少数题字

def build(src_name, out_name, glyph_text, variable_range=None):
    path = src / src_name
    if not path.exists():
        print('跳过（找不到源字体）：', path); return
    font = TTFont(path)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(text=glyph_text)
    sub.subset(font)
    if variable_range and 'fvar' in font:
        from fontTools.varLib import instancer
        font = instancer.instantiateVariableFont(font, {'wght': variable_range})
    dest = out / out_name
    font.flavor = 'woff2'
    font.save(dest)
    print(out_name, round(dest.stat().st_size / 1024), 'KB')

build('mashanzheng_MaShanZheng-Regular.ttf', 'brush.woff2', cjk_all)
build('zhimangxing_ZhiMangXing-Regular.ttf', 'xing.woff2', XING)
build('notoserifsc_NotoSerifSC[wght].ttf', 'serif.woff2', cjk_all, variable_range=(400, 900))
