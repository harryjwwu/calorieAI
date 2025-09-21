# TabBar 图标目录

## 📁 目录说明

此目录专门存放微信小程序 TabBar 使用的图标文件，所有图标都经过优化以满足微信小程序的限制要求。

## 📏 图标规范

### 文件大小限制
- **最大文件大小**: 40KB (微信小程序硬性限制)
- **推荐大小**: 10-30KB

### 尺寸规格
- **推荐尺寸**: 81px × 81px
- **文件格式**: PNG
- **透明背景**: 支持

### 设计规范
- **普通状态**: #7A7E83 (灰色)
- **激活状态**: #4CAF50 (绿色)
- **设计风格**: 简洁线条，现代扁平化

## 📋 图标清单

### ✅ 需要的 TabBar 图标文件

1. **首页图标**
   - `home.png` - 普通状态
   - `home-active.png` - 激活状态

2. **添加图标**
   - `add.png` - 普通状态
   - `add-active.png` - 激活状态

3. **进度图标**
   - `progress.png` - 普通状态
   - `progress-active.png` - 激活状态

4. **运动图标**
   - `exercise.png` - 普通状态
   - `exercise-active.png` - 激活状态

5. **设置图标**
   - `settings.png` - 普通状态
   - `settings-active.png` - 激活状态

## 🔄 使用说明

### app.json 配置
```json
{
  "tabBar": {
    "list": [
      {
        "pagePath": "pages/home/home",
        "iconPath": "images/tabbar/home.png",
        "selectedIconPath": "images/tabbar/home-active.png",
        "text": "首页"
      },
      {
        "pagePath": "pages/progress/progress",
        "iconPath": "images/tabbar/progress.png",
        "selectedIconPath": "images/tabbar/progress-active.png",
        "text": "进展"
      },
      {
        "pagePath": "pages/add-food/add-food",
        "iconPath": "images/tabbar/add.png",
        "selectedIconPath": "images/tabbar/add-active.png",
        "text": "添加"
      },
      {
        "pagePath": "pages/exercise/exercise",
        "iconPath": "images/tabbar/exercise.png",
        "selectedIconPath": "images/tabbar/exercise-active.png",
        "text": "运动"
      },
      {
        "pagePath": "pages/settings/settings",
        "iconPath": "images/tabbar/settings.png",
        "selectedIconPath": "images/tabbar/settings-active.png",
        "text": "设置"
      }
    ]
  }
}
```

## 📝 注意事项

1. **文件命名**: 使用英文名称，避免中文
2. **路径引用**: 在 app.json 中使用相对路径
3. **文件大小**: 每个文件必须 < 40KB
4. **设计一致性**: 保持统一的视觉风格

## 🚀 部署检查

部署前请确认：
- [ ] 所有 10 个图标文件都已添加
- [ ] 每个文件大小 < 40KB
- [ ] app.json 路径配置正确
- [ ] 图标设计风格统一
- [ ] 在微信开发者工具中编译通过

---

**状态**: 🔄 等待图标文件上传完成