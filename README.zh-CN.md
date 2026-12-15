<!-- bip:project:start -->
# FrameFit · 拍摄取景助手

[English](README.md) · [在线体验](https://framefit.zaowujuzhen.com/) · [使用指南](https://zaowujuzhen.com/tools/framefit)

一段横拍口播裁成竖屏，脸怎么突然大了？16:9 满高裁成 9:16，只留下原宽的 31.64%。头宽原来占 24%，竖屏就会占约 76%。

![取景示意](specs/preview.png)

## 使用说明

1. 横放手机并开启摄像头，或导入本机横屏图片、视频。若浏览器无法解码，改用截图。工具不申请麦克风权限，画面仅在本机处理。
2. 青框是裁切区域，绿框是头部参考范围，橙色短线是估算宽度。正对镜头，以自然姿态试拍。选「手动量头宽」后，在横图分别点击两侧耳朵或发梢最宽处。返回自动模式后继续检测。
3. 保持焦段不变。竖屏头宽 72%、目标 48%，就先把镜头到脸的距离调到原来的 1.5 倍。滑动竖裁位置只改变左右构图。
4. 用十秒检测检查前倾。视频需要至少十秒剩余时长。六平台的按钮、门板和字幕是模拟，发梢、手势及真实客户端仍需目测。模型只估算单人正脸，不能推断绝对距离。
5. 「记住设置」只在本地保存预设、目标和竖裁位置。JSON 可交给后期参考。

## 开发与部署

使用 Node.js 22 或更新版。运行 `npm ci`、`npm run dev`。首次准备时需联网下载模型，脚本会核对 SHA-256。运行 `npm test`、`python3 scripts/check_template.py --project` 和 `npm run build`。将 dist 发布到 HTTPS 静态站，保留 wasm 与 models 目录。欢迎提交带有浏览器、设备和复现步骤的 issue，避免上传私人素材。

## Credits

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
