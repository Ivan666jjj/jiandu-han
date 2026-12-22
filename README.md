# 秦汉简牍字形检索 · 汉简卷

一个只读的静态版字形检索页，展示 **DeepJiandu** 汉简字形数据：93,644 件字形、2,241 个不同字、7,398 支简。

## 数据与许可

- 数据来源：Liu Yiran, Zhang Qiang, et al. *DeepJiandu Dataset for Character Detection and Recognition on Jiandu Manuscript*. Scientific Data 12, 398 (2025).
- DOI: <https://doi.org/10.57760/sciencedb.08560>
- 许可：**数据 CC BY 4.0** <https://creativecommons.org/licenses/by/4.0/>（见 `LICENSE-DATA` 与 `NOTICE.txt`）；**页面代码 MIT**（见 `LICENSE`）；第三方声明见 `THIRD_PARTY_NOTICES.md`
- 图版经 64×64 灰度归一化，并按字重新拼为 366 张 1024×1024 图集；属对原数据的转换性整理。引用时请保留署名与许可信息。
- 本页**只含汉简来源**，不含课程内部字形谱、悬泉汉简框选材料或其他未获再分发许可的数据。

## 结构

- `index.html` / `app.css` / `app.js`：前端页面
- `data/han.json`：字形 → `[图集号, 格号, 简号]`
- `data/meta.json`：拼音、部首
- `data/stats.json`：规模统计
- `sprites/han-000.png` …：366 张图集，每张 16×16 格，每格 64×64

## 本地运行

```bash
python3 -m http.server 8766
# 打开 http://127.0.0.1:8766/
```

不要直接用 `file://` 打开，浏览器会拦截 `fetch`。
