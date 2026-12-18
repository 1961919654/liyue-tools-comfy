# liyue-tools-comfy

ComfyUI 提示词 / LoRA 工具节点：从图片元数据读取提示词与 LoRA 组合，并可直接应用 LoRA。

分类：`漓月`

视频教学：[B 站 · 插件使用教程](https://www.bilibili.com/video/BV15DUhzJEjj)

## 界面预览

节点总览：LoRA 面板、多图加载器、提示词载入、图库提取、应用 LoRA 组合、触发词开关与清理释放。

![节点总览](docs/images/preview-nodes.png)

多图加载器：提示词、图片、分辨率三个开关，配合宽高比 / 边长 / 百万像素与对齐倍数使用（截图为改名前的标题）。每张图左上角的小眼睛控制该图是否输出，关闭后端口与连线保留、只是该端口输出为空；图片可拖动互换位置，把图 3 拖到图 1 上即两者交换，端口对应关系不变。

![多图加载器](docs/images/preview-h3-image-loader.png)

漓月 LoRA 库：左侧文件夹与配方、中间缩略图库、右侧详情；右下角是「套用到节点 / 替换节点列表」。

选中 LoRA 时，右侧显示 Civitai 的完整信息（模型名、底模、触发词、介绍、备注、推荐权重与模型页链接）：

![漓月 LoRA 库 · LoRA 详情](docs/images/preview-lora-library-lora.png)

选中配方时，右侧显示整组 LoRA 与权重，可逐条移除：

![漓月 LoRA 库 · 配方详情](docs/images/preview-lora-library-recipe.png)

漓月图库：文件夹树、瀑布流缩略图、提示词与 LoRA 详情，支持搜索、排序和多选删除。

![漓月图库](docs/images/preview-gallery.png)

资产提示词：按「系统提示词 / 编辑提示词 / 文生提示词」分开存放，可导入导出 TXT 与整库备份。

![资产提示词](docs/images/preview-prompt-assets.png)

## 节点

### 图库提取

从图片中读取提示词、负向提示词和 LoRA 组合。

- 节点上点击「打开图库面板」浏览图片库
- 三栏面板：左侧文件夹树、中间瀑布流、右侧预览与提示词 / LoRA
- 左侧支持多个图库：`output`、自定义文件夹（可添加任意目录），以及子文件夹层级
- 支持把图片拖到节点上，或拖到文件夹树的具体文件夹里导入
- 图片可来自 output、自定义图库，或拖入后自动暂存到 `input/prompt_vault`

输出：

| 输出 | 说明 |
| --- | --- |
| image | 图片 |
| 正向提示词 | 正向提示词（已剔除 `<lora:...>` 标签） |
| 负向提示词 | 负向提示词 |
| 宽度 | 图片宽度（像素） |
| 高度 | 图片高度（像素） |
| LoRA组合 | `<lora:名字:权重>` 文本，可直接接 LoraManager 的语法输入或本插件的「应用 LoRA 组合」 |
| 元数据(JSON) | 来源文件、checkpoint、seed、尺寸等 |

### 应用 LoRA 组合

按 `LoRA组合` 文本加载 LoRA。

- 输入：`model`（必填）、`loras`、可选 `clip`
- 输出：叠加后的模型、CLIP、应用报告
- 缺失的 LoRA 默认跳过并在报告中列出；关闭 `skip_missing` 会直接报错
- 查找顺序：完整相对路径 → 自动补扩展名 → 按文件名在所有子目录中匹配

### 漓月 LoRA 面板

画布上直接排列 LoRA，从 `models/loras` 里挑模型，一行一个。

- 节点上点击「打开 LoRA 库」：左侧文件夹树 + 中间缩略图网格（多选）+ 右侧预设与收藏
- 每行显示缩略图、文件名、权重滑条、启用开关；权重范围 `-2 ~ 2`，步进 `0.01`
- 预设：单击套用（追加）、双击替换整个列表；`×` 删除
- 「从图库导入」：直接打开图库面板挑一张图，解析它的 LoRA 组合加进列表
- 「图库提取」节点上多一个「发送 LoRA 组合到面板」，一键把解析结果送进面板
- 拖图片 / 工作流 `.json` 到节点上，也能直接导入 LoRA
- 「扫描画布缺失」：找出画布里引用了但本地没有的 LoRA，按「路径 → 同名 → 归一化 → 相似度」给候选，100% 同名可一键替换
- 「去找」：本地缺失的 LoRA 行会标橙并出现「去找」按钮，按文件名检索 Civitai，列出模型名、作者、底模、下载量、匹配到的文件名与相似度，点「打开 C 站」自行下载；相似度只是参考，是否同一个模型由你自己判断；搜不到时给出手动搜索链接。扫描弹窗里的缺失条目同样带「去找」
- 缩略图优先读模型同目录的 `png/jpg/webp`，视频预览（`mp4` 等）自动抽第一帧
- 「☁」按 SHA256 从 Civitai 抓模型名、底模、触发词和预览图，写入与 LoRA Manager 相同的 sidecar（`<模型>.metadata.json` + 同名预览图 + `<模型>.txt`）
- Civitai API key 在面板右上角 ⚙ 里填写；留空则只读本地 sidecar，不联网
- 触发词输出：只取启用中的行，按行顺序去重后以 `, ` 连接
- 节点内拖动排序：松手位置就是落点，多选后一起拖
- 多选批量：右键或「批量」按钮可替换 LoRA、复制、删除、组成新配方、移入配方、启用 / 停用、统一权重
- 面板三列：左列「文件夹 + 配方」、中间 LoRA 缩略图库、右侧详情
- 搜索框旁有视图与排序：平铺 / 瀑布流切换、排序方式（修改日期 / 文件名 / 文件大小 / 分辨率）、升序 / 降序；选择会记在浏览器本地
- 右侧详情：选中 LoRA 时显示 Civitai 完整信息（模型名、底模、类型、触发词、模型介绍、下载 / 点赞数、备注、推荐权重、Civitai 链接）；没有 Civitai 信息时显示本地文件名、备注与推荐权重；选中配方时显示整组 LoRA 与权重
- 详情里可直接「抓取信息」补 Civitai 数据，或点「打开 Civitai」跳转模型页
- 配方（跨节点复用）：点选后左侧卡片提供「展开 / 移动到…」，展开可看内部 LoRA 并逐条 `×` 移除；「套用到节点」「替换节点列表」固定在右侧详情下方，按钮更大更醒目
- 配方导入 / 导出：配方栏标题右侧 `⇩` 导入、`⇧` 导出。导出为 `liyue-recipes-日期.json`，包含文件夹结构、每行权重、启用状态与触发词屏蔽状态；换电脑后导入即可，按名称合并，同名配方跳过、不覆盖本地内容。新电脑上文件名不一致的 LoRA 会在导入后标橙，可配合「去找」定位
- Civitai 抓取：面板右上角 ⚙ 里可同时填写 API key 和代理地址（如 `http://127.0.0.1:7890`）；连不上 civitai.com 时会明确提示检查网络或代理
- 配方文件夹：配方栏右上角 `＋` 新建文件夹（名称里用 `/` 即可嵌套），`×` 删除当前文件夹并把里面的配方退回上一级；点已选中的文件夹可取消选择，保存位置回到根目录
- 配方可直接拖到文件夹上移动；拖到配方列表空白处移回根目录；「保存到：…」显示当前保存位置
- 「加入当前节点」和「加入当前配方」是两个独立按钮；只有选中配方后，「加入当前配方」才可用
- 「发送 LoRA 组合到面板」：画布上有多个 LoRA 面板时，会先让你选目标面板
- 行内推荐权重角标（如 `0.8` / `0.5~1.5`）：点单值直接套用到滑条；「⋯」里可手改推荐值、编辑备注、逐项屏蔽触发词
- 备注与推荐权重写入 sidecar（`notes`、`recommended_weight`、`recommended_weight_text`、`recommended_weight_source`），与 LoRA Manager、MA-Loader 共用同一份数据
- 「补全信息」：只抓没有 sidecar 的条目，顺序执行，遇到 Civitai 限流自动暂停并报告剩余数量

输出：

| 输出 | 说明 |
| --- | --- |
| 模型 | 依次加载后的 MODEL |
| CLIP | 依次加载后的 CLIP |
| 触发词 | 启用行的触发词拼接串 |
| LoRA组合 | LoRA 组合 JSON，可直接接「应用 LoRA 组合」 |

### 触发词开关

接「漓月 LoRA 面板」的触发词输出（左侧「触发词」插口，字符串连线），把词列成词块，只输出选中的词；输出名叫「过滤触发词」。

- 勾选状态随工作流保存（`state` 字段），不同工作流各留一份
- `group_mode`：关闭时逐词开关；开启后用连续两个逗号分组，整组开关
- `default_active`：新出现的词默认勾选或不勾选
- `allow_strength_adjustment`：每个词右侧显示强度，滚轮可调；强度不是 1.00 时输出 `(词:1.10)`
- 上游 LoRA 面板增减 LoRA、开关触发词后，清单会自动刷新

## 提示词解析支持

- 本插件保存的 PNG 元数据
- ComfyUI 原生 PNG 内嵌工作流（含提示词来自 K2、MiniMax 导入、PrimitiveString 等节点的链路）
- A1111 / WebUI 的 `parameters` 文本块（正向、负向、Seed、模型、LoRA 哈希名）
- 同名 `.txt` 文件

## LoRA 解析支持

- 官方 `LoraLoader` / `LoraLoaderModelOnly`
- rgthree `Power Lora Loader`（`lora_N`）与 `Lora Loader Stack`（`lora_01`）
- ComfyUI-Lora-Manager（`loras` 列表，按 `active` 过滤；`text` 语法）
- WeiLin `WeiLinPromptUIOnlyLoraStack`（`lora_str` JSON）
- `LoRA名称_N` 等字符串堆叠写法
- 提示词中的 `<lora:名:权重>` 标签

## 安装

把整个 `liyue-tools-comfy` 文件夹放进：

```
ComfyUI/custom_nodes/liyue-tools-comfy
```

重启 ComfyUI。

## 目录说明

- 图库配置：`ComfyUI/user/prompt_vault/sources.json`
- 缩略图缓存：`ComfyUI/user/prompt_vault/thumbs`
- 拖入 / 导入暂存：`ComfyUI/input/prompt_vault`
- LoRA 预设与设置：`ComfyUI/user/liyue_lora/presets.json`、`settings.json`
- LoRA 缩略图缓存：`ComfyUI/user/liyue_lora/thumbs`

## 兼容性

- ComfyUI 0.45+（前端 1.58+）
- Windows / Linux / macOS

## English

ComfyUI prompt / LoRA utility nodes (category `漓月`).

Video tutorial (Chinese): [bilibili · plugin walkthrough](https://www.bilibili.com/video/BV15DUhzJEjj)

- **Gallery Extract** – read prompt, negative prompt and LoRA set from an image, with a built-in gallery panel.
- **Apply LoRA Set** – load LoRAs from a `<lora:...>` string or JSON set.
- **Liyue LoRA Panel** – an on-canvas LoRA stack with thumbnails, weight sliders and enable toggles; a two-column library panel over `models/loras` with multi-select and cross-workflow presets; import from gallery images or dropped workflow files; canvas-wide missing-LoRA scan with exact/normalized/fuzzy matching; Civitai metadata fetching (SHA256 first, filename fallback) written in the same sidecar format as ComfyUI LoRA Manager.
