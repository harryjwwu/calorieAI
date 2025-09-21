# 视频格式修复指南

## 问题诊断
错误：`MEDIA_ERR_SRC_NOT_SUPPORTED`
原因：当前的 `login_page.mp4` 视频格式不被微信小程序支持

## 微信小程序视频要求

### 必须满足的格式要求：
- **容器**: MP4
- **视频编码**: H.264 (AVC)
- **Profile**: Baseline 或 Main
- **Level**: 3.0 或更低
- **像素格式**: yuv420p
- **音频编码**: AAC (如果有音频)

## 解决方案

### 方案1: 重新编码现有视频 (推荐)
```bash
# 使用 ffmpeg 转换为兼容格式
ffmpeg -i /path/to/frontend/videos/login_page.mp4 \
  -c:v libx264 \
  -profile:v baseline \
  -level 3.0 \
  -pix_fmt yuv420p \
  -crf 23 \
  -preset medium \
  -movflags +faststart \
  -an \
  /path/to/frontend/videos/login_page_fixed.mp4
```

### 方案2: 压缩并优化
```bash
# 如果文件太大，先压缩
ffmpeg -i /path/to/frontend/videos/login_page.mp4 \
  -vf scale=720:-1 \
  -c:v libx264 \
  -profile:v baseline \
  -crf 28 \
  -preset fast \
  -movflags +faststart \
  -an \
  /path/to/frontend/videos/login_page_small.mp4
```

### 方案3: 检查当前视频信息
```bash
# 查看视频详细信息
ffprobe -v quiet -print_format json -show_format -show_streams /path/to/frontend/videos/login_page.mp4
```

## 临时解决方案

如果暂时无法转换视频，VideoBackground组件已经实现了完美的降级：

1. **视频加载失败** → 自动显示默认渐变背景
2. **用户体验不受影响** → 所有功能正常工作
3. **视觉效果保持** → CSS渐变背景同样美观

## 更新代码

### 更新视频路径（如果重新编码）
```xml
<!-- 如果创建了新的视频文件 -->
<video-background
  src="/videos/login_page_fixed.mp4"
  autoplay="{{true}}"
  loop="{{true}}"
  muted="{{true}}"
  bindvideoready="onVideoReady"
  bindvideoerror="onVideoError"
/>
```

## 测试步骤

1. **转换视频格式**
2. **替换原文件** 或 **更新路径**
3. **在真机上测试** (不要只在模拟器测试)
4. **检查控制台** 确认没有错误

## 预期结果

### 成功后应该看到：
- ✅ 视频自动播放作为背景
- ✅ 控制台显示 "Video ready"
- ✅ 视频控制按钮出现
- ✅ 流畅的视频循环播放

### 如果仍然失败：
- ✅ 自动显示渐变背景
- ✅ 所有功能正常工作
- ✅ 用户体验不受影响

---

**当前状态**: 视频背景组件已恢复，等待视频格式修复
**降级方案**: 已完美实现，用户体验不受影响