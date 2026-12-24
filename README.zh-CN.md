[繁體中文](README.md) ｜ **简体中文** ｜ [日本語](README.ja.md) ｜ [English](README.en.md) ｜ [Tiếng Việt](README.vi.md)

## [⬇ 下载插件（ZIP）](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)

https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip

# BE 任务自动完成

Chrome 插件：在 Best-Estate（`agent.best-estate.jp`）的任务列表，自动把任务勾选为「対応済み」（已完成）。

> **安装前请注意：** 默认开启“自动完成”，四个优先级（HIGHEST／HIGH／MEDIUM／LOW）全部处理。安装后一打开任务列表就会立即开始完成任务。不想这样的话，请马上在侧边栏取消“自动完成”。

## 安装步骤

**第 1 步：下载**
在这个 GitHub 页面点绿色 **Code** 按钮 → **Download ZIP**。

**[⬇ 直接下载 ZIP](https://github.com/fung-crypto/be-task-auto-complete/archive/refs/heads/main.zip)**（点一下即下载，无需登录）

<img src="images/download.png" alt="点 1 Code → 2 Download ZIP" width="480">

**第 2 步：解压**
右键 ZIP → **全部解压缩**。（Mac：双击 ZIP。）解压后的文件夹请放在固定位置，不要删除或移动（Chrome 会直接读取它）。

![扩展程序页：1 开发者模式、2 加载未打包的扩展程序、3 安装完成](images/extensions.png)

**第 3 步：** 地址栏输入 `chrome://extensions`，按回车。

**第 4 步：** 打开右上角的 **开发者模式**。

**第 5 步：** 点左上角 **加载未打包的扩展程序** → 选择直接包含 `manifest.json` 的文件夹。

**第 6 步：** 扩展程序页出现“BE任務 MEDIUM 自動完成”即完成。

## 使用方法

**第 1 步：** 登录 Best-Estate，打开任务列表（`/tasks`）。已经开着就按 F5（Mac 按 ⌘R）。

**第 2 步：** 点工具栏的插件图标打开侧边栏，语言选 **简体中文**。

**第 3 步：** 在“要处理的优先级”取消不想自动完成的项目。

**第 4 步：** 选择模式：
- 勾选“自动完成”：打开或翻页时自动处理当前页。
- 点“一键全部完成”：从第 1 页处理到最后一页。

**第 5 步：** 看下方消息确认结果；有失败就再点一次。

## 侧边栏

- 语言：繁體中文／简体中文／日本語／English／Tiếng Việt
- **打开未完成任务**：跳到 `/tasks?status=pending`
- 右下角按钮可在侧边栏关闭或重新显示

![侧边栏](images/sidebar.png)

## 常见问题

**看不到按钮？** 确认网址是 `agent.best-estate.jp/tasks`，再刷新。

**想停止？** 在侧边栏点红色 **■ 停止**：停止批量处理并关闭“自动完成”（正在处理的那一个会先做完）。

**网站改版后失效？** 插件依赖页面上的复选框和日文按钮文字，可能需要更新。

## 更新与权限

用新文件覆盖原文件夹即可，会自动重新加载。只在 `agent.best-estate.jp` 运行；权限为 `alarms`、`storage`、`sidePanel`。不会把数据传到外部。
