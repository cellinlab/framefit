<!-- bip:project:start -->
# FrameFit

[中文说明](README.md) · [Try it online](https://framefit.zaowujuzhen.com/) · [Guide](https://zaowujuzhen.com/tools/framefit)

Check how a landscape talking-head shot will look in portrait before you record. A full-height 9:16 crop keeps only 31.64% of a 16:9 frame. A head spanning 24% of the source will fill about 76% of the crop.

![Landscape and portrait framing demo](specs/preview.png)

## v0.3.0

FrameFit v0.3.0 adds local review notes for imported landscape videos, not cameras or still images. Pause to seek and drag a box on the landscape frame to see immediately whether the selection is kept, partially clipped, or lost in the current vertical crop. You can log points or ranges, protect clips, lock pacing, and review or delete notes. Before closing the page, export `framefit-notes.json` with a local SHA-256 hash for FrameFlow's `studio.py bench`, while `framefit.json` stays framing-only for `init --fit`.

[Export contract](specs/v0.3.md) · [FrameFlow CLI](https://github.com/cellinlab/frameflow/blob/v0.3.0/docs/workbench.md)

## v0.2.0

In FrameFit v0.2.0, the 10-second framing check walks you through three segments for sitting upright while speaking, leaning forward naturally, and returning to position to gesture, reporting usable samples and maximum head width separately for each segment. With imported videos you can jump to risk points for review, while using a camera has no playback, and because detection only estimates a single person's head, hair tips and hand gestures need your visual check. You can pass `framefit.json` to FrameFlow `init --fit` to import the vertical crop position as long as the aspect ratio matches.

## Try a shot

Open a camera or import a landscape photo or video. Match the lens to your recording app. The cyan crop, green target and estimated head width update locally. Use the manual option to click the widest points on the landscape image. At 72% width with a 48% target, try moving the camera to 1.5 times its current distance at the same focal length.

Run the ten-second check while speaking and leaning forward. Review the six output previews and save local settings or export JSON. The interface is in Chinese. No microphone or frame uploads. Face landmarks estimate one frontal subject. Check hair, gestures, subtitles and platform controls visually. Distances are relative and overlays are illustrative.

## Run and deploy

Use Node.js 22+, `npm ci` and `npm run dev`. The first run downloads and verifies the pinned model. Run `npm test`, `python3 scripts/check_template.py --project` and `npm run build`. Serve dist over HTTPS with the WASM and model directories intact. For contributions include device, browser and reproduction steps without private footage.

## Acknowledgments

For the shared workflow across FrameFit and FrameFlow, special thanks to Paidax01 for [FrameGo](https://github.com/Paidax01/framego-skill) on annotation and revision ideas, and to Shouzhuo03 (守拙) for [Shouzhuo Cursor](https://github.com/Shouzhuo03/Shouzhuo-Cursor-Skill) on cursor path and rebound and [Shouzhuo SFX](https://github.com/Shouzhuo03/Shouzhuo-SFX-skill) on action sound design. All three are methodological references with independent implementations. FrameFit handles framing and annotation only, while cursor and sound effects live in FrameFlow.

Special thanks go to [lishanglong90/koubou-video-edit](https://github.com/lishanglong90/koubou-video-edit) for references on cut points, speed changes, and time conversion, and to [oil-oil/oil-media-skills](https://github.com/oil-oil/oil-media-skills) and its related projects for spoken delivery, frame selection, and review. These projects serve as workflow methodology references rather than software dependencies, and the rest of the related projects are listed in the accompanying table. Within this workflow, FrameFit focuses on pre-shoot framing while FrameFlow handles post-production.

| [Sources and revisions](specs/v0.2.md) | Method reviewed |
| --- | --- |
| [lishanglong90/koubou-video-edit](https://github.com/lishanglong90/koubou-video-edit/tree/b62cc1a6594522e7d8ec23d82d0753d6178ed836) | Pause review and retimed cuts |
| [oil-oil/oil-media-skills](https://github.com/oil-oil/oil-media-skills/tree/c7d154a8cd96dbceab933ace010f7690160c472d) | Same-window topic comparisons and spoken phrasing |
| [oil-oil/video-editor](https://github.com/oil-oil/video-editor/tree/c3176ce97c9ab2f356bc51a88194630808d89ad7) | Protect the usable retake |
| [oil-oil/oil-studio-skill](https://github.com/oil-oil/oil-studio-skill/tree/2fa3023be2616a0417113a2c1f92421e1a48a019) | Check for one-off screen actions |
| [oil-oil/oil-cover](https://github.com/oil-oil/oil-cover/tree/8fdff94fba434d114502c4ee9fd02c5c07f279ab) | Sample by interval and inspect both crops |
| [oil-oil/oil-subtitle](https://github.com/oil-oil/oil-subtitle/tree/1186fa618bbaf5fcf5898fee5cd6dfe79240403d) | Propose glossary entries from corrections |
| [oil-oil/oil-slide](https://github.com/oil-oil/oil-slide/tree/1485b3a35adc04247ac9552d37e85e53cec6df70) | Inspect adjacent frames in sequence |
| [oil-oil/oil-video](https://github.com/oil-oil/oil-video/tree/7b18f479b2c28b884164eed27eb1979488b21f2a) | Review pacing with sound |
| [oil-oil/xhs-check](https://github.com/oil-oil/xhs-check/tree/c3a781dbfe632dbd0d80e6f0ec6138211bc659b3) | Spot-check frames for private details |
| [oil-oil/video-publisher-skill](https://github.com/oil-oil/video-publisher-skill/tree/b615eacfbd41dde0e268e7e2a52fe6bd69011409) | Check delivery fingerprints by platform |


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
