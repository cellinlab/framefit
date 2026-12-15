<!-- bip:project:start -->
# FrameFit

[中文说明](README.zh-CN.md) · [Try it online](https://framefit.zaowujuzhen.com/) · [Guide](https://zaowujuzhen.com/tools/framefit)

Check how a landscape talking-head shot will look in portrait before you record. A full-height 9:16 crop keeps only 31.64% of a 16:9 frame. A head spanning 24% of the source will fill about 76% of the crop.

![Landscape and portrait framing demo](specs/preview.png)

## Try a shot

Open a camera or import a landscape photo or video. Match the lens to your recording app. The cyan crop, green target and estimated head width update locally. Use the manual option to click the widest points on the landscape image. At 72% width with a 48% target, try moving the camera to 1.5 times its current distance at the same focal length.

Run the ten-second check while speaking and leaning forward. Review the six output previews and save local settings or export JSON. The interface is in Chinese. No microphone or frame uploads. Face landmarks estimate one frontal subject. Check hair, gestures, subtitles and platform controls visually. Distances are relative and overlays are illustrative.

## Run and deploy

Use Node.js 22+, `npm ci` and `npm run dev`. The first run downloads and verifies the pinned model. Run `npm test`, `python3 scripts/check_template.py --project` and `npm run build`. Serve dist over HTTPS with the WASM and model directories intact. For contributions include device, browser and reproduction steps without private footage.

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
