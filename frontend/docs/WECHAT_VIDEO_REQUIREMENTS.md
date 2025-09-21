# 微信小程序视频背景要求

## 支持情况
✅ 微信小程序**完全支持**视频做背景

## 技术要求

### 1. 视频格式要求
- **容器格式**: MP4
- **视频编码**: H.264 (AVC)
- **音频编码**: AAC (如果需要音频)
- **文件扩展名**: .mp4

### 2. 文件大小限制
- **推荐大小**: < 2MB
- **最大限制**: < 10MB
- **分辨率**: 建议 720p 或更低

### 3. 编码参数建议
```bash
# 使用 ffmpeg 转换视频格式
ffmpeg -i input.mov \
  -c:v libx264 \
  -profile:v baseline \
  -level 3.0 \
  -pix_fmt yuv420p \
  -c:a aac \
  -b:a 128k \
  -movflags +faststart \
  output.mp4
```

### 4. 压缩优化
```bash
# 压缩视频文件
ffmpeg -i login_page.mp4 \
  -vf scale=720:-1 \
  -crf 28 \
  -preset fast \
  -c:v libx264 \
  -c:a aac \
  login_page_compressed.mp4
```

## 当前问题

### 错误: `MEDIA_ERR_SRC_NOT_SUPPORTED`
**原因**: 视频编码格式不兼容
**解决**: 重新编码视频文件

### 错误: `poster 属性只支持网络地址`
**原因**: poster不支持本地路径
**解决**: 移除poster属性或使用网络URL

## 测试环境

### 开发者工具限制
- 模拟器可能不支持视频播放
- 建议在真机上测试

### 真机测试
- iOS: 完全支持
- Android: 完全支持
- 需要微信版本 >= 6.5.3

## 实现方案

### 方案1: 修复当前视频
1. 检查 `login_page.mp4` 的编码格式
2. 如果不兼容，重新编码
3. 移除 poster 属性

### 方案2: 使用网络视频
```xml
<video
  src="https://your-cdn.com/video.mp4"
  autoplay="{{true}}"
  loop="{{true}}"
  muted="{{true}}"
/>
```

### 方案3: CSS动画背景（当前使用）
- 使用渐变动画替代视频
- 性能更好，兼容性更强
- 文件更小

## 推荐做法

1. **优先使用CSS动画** - 性能好，兼容性强
2. **视频作为增强** - 在支持的设备上启用
3. **渐进增强** - 检测支持后再加载视频

## 检查清单

- [ ] 视频格式是 MP4 + H.264
- [ ] 文件大小 < 2MB
- [ ] 移除 poster 本地路径
- [ ] 在真机上测试
- [ ] 准备 CSS 降级方案