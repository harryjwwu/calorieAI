# Video Loading Debug Guide

## Current Status
- ✅ Video file exists: `/videos/login_page.mp4`
- ✅ VideoBackground component implemented
- ✅ Error handling in place
- ⚠️ Video loading failed in simulator

## Updated Paths
- **Video Source**: Changed from `/videos/login-background.mp4` to `/videos/login_page.mp4`
- **Poster Image**: Changed from `/images/login-background.jpg` to `/images/logo-alt.png`

## Debugging Steps

### 1. Check Video File Format
The video file should be compatible with WeChat Mini Program:
- **Supported formats**: MP4, MOV
- **Recommended codec**: H.264
- **Max file size**: 10MB (recommended < 5MB)
- **Resolution**: 720p or lower for better performance

### 2. Check File Permissions
Ensure the video file is properly included in the project:
- Video file should be in `frontend/videos/` directory
- Check if file is accessible via relative path `/videos/login_page.mp4`

### 3. Test Video Loading
Current video component configuration:
```xml
<video-background
  src="/videos/login_page.mp4"
  poster="/images/logo-alt.png"
  autoplay="{{true}}"
  loop="{{true}}"
  muted="{{true}}"
  bindvideoready="onVideoReady"
  bindvideoerror="onVideoError"
/>
```

### 4. Fallback Mechanism
When video fails to load:
1. Component sets `showFallback: true`
2. Displays poster image instead
3. Shows CSS gradient background
4. Triggers `onVideoError` event in parent page

### 5. Console Debugging
Check console for these messages:
- `VideoBackground: 视频准备就绪` (success)
- `VideoBackground: 视频加载失败` (error)
- `Login page: Video load failed` (parent error handler)

## Common Issues & Solutions

### Issue 1: Video Format Not Supported
**Solution**: Convert video to MP4 with H.264 codec
```bash
ffmpeg -i input.mov -c:v libx264 -c:a aac -movflags +faststart output.mp4
```

### Issue 2: File Size Too Large
**Solution**: Compress video
```bash
ffmpeg -i input.mp4 -vf scale=720:-1 -crf 28 -preset fast output.mp4
```

### Issue 3: Path Issues
**Solution**: Verify file paths
- Check if `/videos/login_page.mp4` exists
- Ensure no typos in filename
- Check file permissions

### Issue 4: Simulator Limitations
**Solution**: Test on real device
- WeChat simulator may have video playback limitations
- Test on actual WeChat app on mobile device

## Current Fallback Strategy

When video fails:
1. **Immediate fallback**: Show poster image (`logo-alt.png`)
2. **CSS background**: Gradient background as final fallback
3. **User notification**: Toast message about fallback
4. **Retry option**: Button to retry video loading

## Testing Checklist

- [ ] Video file exists and is accessible
- [ ] Video format is MP4 with H.264 codec
- [ ] File size is reasonable (< 5MB)
- [ ] Poster image exists and loads
- [ ] Error handling works correctly
- [ ] Fallback background displays properly
- [ ] Console shows appropriate debug messages
- [ ] Test on real device (not just simulator)

## Next Steps

1. **Verify video file**: Check if `login_page.mp4` is valid MP4
2. **Test on device**: Try on real WeChat app
3. **Check file size**: Ensure video isn't too large
4. **Optimize if needed**: Compress video if necessary

## Alternative Solutions

If video continues to fail:
1. **Use static background**: Remove video, use CSS gradient only
2. **Use animated CSS**: Create CSS animations instead of video
3. **Use smaller video**: Create a shorter, smaller video file
4. **Use GIF**: Convert to animated GIF (though larger file size)

---

**Current Status**: Video path updated, testing in progress
**Fallback**: Working correctly with poster image and CSS background