# 第七讲周作业：杭州话，到底被机器“听见”了吗？

- `杭州话被谁听见了-周作业.pdf`：提交用的单页 A4。
- `page.html`：排版源文件。改完文字后重新导出：
  1. 在本文件夹新建 `fonts/`，放入四个 SIL OFL 字体（均为免费开源字体）：
     - `NotoSerifSC.ttf`、`NotoSansSC.ttf`、`MaShanZheng.ttf`：来自 github.com/google/fonts 的 `ofl/notoserifsc`、`ofl/notosanssc`、`ofl/mashanzheng`
     - `LXGWWenKai.ttf`：霞鹜文楷，来自 github.com/lxgw/LxgwWenKai 的发布页
  2. 运行 `node render.js "$PWD" pdf 杭州话被谁听见了-周作业.pdf`（需要已安装 playwright）。
     脚本同时会打印各块的底边位置：最后一块的底边要小于尾注顶线（footTop），否则就是超出了一页。
- `eco-map.jpg`：网站 v0.6「水 · 人物江湖图」截图；`xihu-panorama.jpg`：卷首长卷（克利夫兰艺术博物馆 CC0）。

提交前要填写：页头的组号、成员；尾注里的网站公开网址；“判断与取舍由组员讨论确认”一句。
