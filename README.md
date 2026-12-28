<!-- bip:project:start -->
# FrameFit · 拍摄取景助手

[English](README.en.md) · [在线体验](https://framefit.zaowujuzhen.com/) · [使用指南](https://zaowujuzhen.com/tools/framefit)

一段横拍口播裁成竖屏，脸怎么突然大了？16:9 满高裁成 9:16，只留下原宽的 31.64%。头宽原来占 24%，竖屏就会占约 76%。

![取景示意](specs/preview.png)

## v0.3.0

v0.3.0 为本地导入的横拍视频加入「批注与复看」，不适用摄像头和静态图。暂停定位后在画面拖框，会即时显示选区在竖裁中保留、切一部分或完全丢失。支持记单点、区间、保护片段和锁定节奏，也能在列表回看和删除。关闭页面前导出含 SHA-256 的 `framefit-notes.json`，给 FrameFlow 的 `studio.py bench` 读取。`framefit.json` 仍只交构图，兼容 `init --fit`。

[交接与验证](specs/v0.3.md) · [FrameFlow 操作手册](https://github.com/cellinlab/frameflow/blob/v0.3.0/docs/workbench.md)

## v0.2.0

FrameFit v0.2.0 的十秒取景检测会分三段提示你坐直说话、自然前倾、回位做手势，并按段分开汇报可用样本和最大头宽。导入视频后可以跳转到风险点复查，使用摄像头时没有回放，检测也只估计单人头部，发梢和手势需要你目测确认。`framefit.json` 可以交给 FrameFlow `init --fit` 导入竖裁位置，使用时请保持画幅比例一致。

## 使用说明

1. 横放手机并开启摄像头，或导入本机横屏图片、视频。若浏览器无法解码，改用截图。工具不申请麦克风权限，画面仅在本机处理。
2. 青框是裁切区域，绿框是头部参考范围，橙色短线是估算宽度。正对镜头，以自然姿态试拍。选「手动量头宽」后，在横图分别点击两侧耳朵或发梢最宽处。返回自动模式后继续检测。
3. 保持焦段不变。竖屏头宽 72%、目标 48%，就先把镜头到脸的距离调到原来的 1.5 倍。滑动竖裁位置只改变左右构图。
4. 用十秒检测检查前倾。视频需要至少十秒剩余时长。六平台的按钮、门板和字幕是模拟，发梢、手势及真实客户端仍需目测。模型只估算单人正脸，不能推断绝对距离。
5. 「记住设置」只在本地保存预设、目标和竖裁位置。JSON 可交给后期参考。

## 开发与部署

使用 Node.js 22 或更新版。运行 `npm ci`、`npm run dev`。首次准备时需联网下载模型，脚本会核对 SHA-256。运行 `npm test`、`python3 scripts/check_template.py --project` 和 `npm run build`。将 dist 发布到 HTTPS 静态站，保留 wasm 与 models 目录。欢迎提交带有浏览器、设备和复现步骤的 issue，避免上传私人素材。

## 鸣谢

FrameFit 与 FrameFlow 的共同工作流特别鸣谢 Paidax01 的 [FrameGo](https://github.com/Paidax01/framego-skill) 批注与修订思路，以及守拙 Shouzhuo03 的 [Shouzhuo Cursor](https://github.com/Shouzhuo03/Shouzhuo-Cursor-Skill) 光标路径与回弹和 [Shouzhuo SFX](https://github.com/Shouzhuo03/Shouzhuo-SFX-skill) 动作声设计。以上均为方法参考并独立实现。FrameFit 只负责取景与标注，光标与音效在 FrameFlow 里处理。

这次更新特别鸣谢 [lishanglong90/koubou-video-edit](https://github.com/lishanglong90/koubou-video-edit) 在剪口、变速与时间换算方面的启发，以及 [oil-oil/oil-media-skills](https://github.com/oil-oil/oil-media-skills) 和关联项目在口语、选帧与复核方面的参考。这批项目属于整条工作流的方法参考，并非软件依赖，其余项目可查看另附的完整表格。分工上 FrameFit 专注开拍前的取景，FrameFlow 处理后期。

| [学习来源与版本](specs/v0.2.md) | 借鉴的方法 |
| --- | --- |
| [lishanglong90/koubou-video-edit](https://github.com/lishanglong90/koubou-video-edit/tree/b62cc1a6594522e7d8ec23d82d0753d6178ed836) | 剪口与停顿、变速后的时间换算 |
| [oil-oil/oil-media-skills](https://github.com/oil-oil/oil-media-skills/tree/c7d154a8cd96dbceab933ace010f7690160c472d) | oil-content-plan 同周期选题对照、oil-video-script 口语样本 |
| [oil-oil/video-editor](https://github.com/oil-oil/video-editor/tree/c3176ce97c9ab2f356bc51a88194630808d89ad7) | 重说时保留后一次有效表达 |
| [oil-oil/oil-studio-skill](https://github.com/oil-oil/oil-studio-skill/tree/2fa3023be2616a0417113a2c1f92421e1a48a019) | 保护录屏里唯一一次操作 |
| [oil-oil/oil-cover](https://github.com/oil-oil/oil-cover/tree/8fdff94fba434d114502c4ee9fd02c5c07f279ab) | 按区间选帧，分别检查横竖构图 |
| [oil-oil/oil-subtitle](https://github.com/oil-oil/oil-subtitle/tree/1186fa618bbaf5fcf5898fee5cd6dfe79240403d) | 从字幕修订提出词表候选 |
| [oil-oil/oil-slide](https://github.com/oil-oil/oil-slide/tree/1485b3a35adc04247ac9552d37e85e53cec6df70) | 连看相邻画面 |
| [oil-oil/oil-video](https://github.com/oil-oil/oil-video/tree/7b18f479b2c28b884164eed27eb1979488b21f2a) | 带声预览，复核节奏 |
| [oil-oil/xhs-check](https://github.com/oil-oil/xhs-check/tree/c3a781dbfe632dbd0d80e6f0ec6138211bc659b3) | 抽样复核画面隐私 |
| [oil-oil/video-publisher-skill](https://github.com/oil-oil/video-publisher-skill/tree/b615eacfbd41dde0e268e7e2a52fe6bd69011409) | 逐平台核对交付版本 |


[MediaPipe Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) · [Lucide](https://lucide.dev/) · [BIP template](https://github.com/cellinlab/vibecoding-bip-template). Third-party assets retain their respective licenses.

## 造物矩阵

[来造物矩阵分享你的实践](https://zaowujuzhen.com/about) · [GitHub 读者月度会员礼物](https://zaowujuzhen.com/prime?plan=monthly&discount=GITHUB)，每个账号限一次，实际权益以页面为准。

<!-- bip:project:end -->

<!-- bip:creator:start -->
## 关于作者

你好，我是 **Cell 细胞**。我写代码，也写文章，把好奇心做成作品，探索更自主的工作与生活。

- [个人站 · cellinlab.com](https://cellinlab.com/)：作品、文章与联系入口。
- [造物矩阵](https://zaowujuzhen.com/about)：连接正在创造的人、作品与实践；公开创作记录、会员内容与交流是其中的一部分。
- [X · @cellinlab](https://x.com/cellinlab)：公开探索和开发进展。

扫码加我微信，备注 **GitHub** 就行。点击图片可查看原图。

<table>
  <tr>
    <td align="center" width="33%"><a href="public/wetouch/wechat.webp"><img src="public/wetouch/wechat.webp" alt="Cell 细胞个人微信二维码" width="180"></a><br>个人微信</td>
    <td align="center" width="33%"><a href="public/wetouch/wechat-channels.webp"><img src="public/wetouch/wechat-channels.webp" alt="Cell 细胞视频号二维码" width="180"></a><br>视频号</td>
    <td align="center" width="33%"><a href="public/wetouch/wechat-official.webp"><img src="public/wetouch/wechat-official.webp" alt="Cell 细胞呀微信公众号二维码" width="180"></a><br>公众号 · Cell 细胞呀</td>
  </tr>
</table>

## 赞助

如果这些项目对你有帮助，也欢迎支持我的持续探索。

<table>
  <tr>
    <td align="center" width="50%"><img src="public/sponsor/zfb.webp" alt="支付宝赞助二维码" width="180"><br>支付宝</td>
    <td align="center" width="50%"><img src="public/sponsor/wx.webp" alt="微信赞赏二维码" width="180"><br>微信赞赏</td>
  </tr>
</table>
<!-- bip:creator:end -->

## License

[MIT](LICENSE)。使用模板请保留原许可证中的版权和许可声明。作者介绍、联系与赞助区是可配置内容，不是额外的授权条件。
