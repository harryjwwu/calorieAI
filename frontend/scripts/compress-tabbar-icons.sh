#!/bin/bash

# 压缩 TabBar 图标脚本
# 目标：将图标压缩到 40KB 以下

echo "🔧 开始压缩 TabBar 图标..."

# 创建备份目录
mkdir -p frontend/images/backup
mkdir -p frontend/images/tabbar

# TabBar 图标列表
icons=(
    "home"
    "home-active"
    "add"
    "add-active"
    "progress"
    "progress-active"
    "exercise"
    "exercise-active"
    "settings"
    "settings-active"
)

# 压缩函数
compress_icon() {
    local icon_name=$1
    local source_file="frontend/images/${icon_name}.png"
    local backup_file="frontend/images/backup/${icon_name}.png"
    local target_file="frontend/images/tabbar/${icon_name}.png"
    
    if [ -f "$source_file" ]; then
        echo "📁 处理: $icon_name.png"
        
        # 备份原文件
        cp "$source_file" "$backup_file"
        echo "   ✅ 已备份到 backup/"
        
        # 获取原文件大小
        original_size=$(stat -f%z "$source_file")
        echo "   📊 原始大小: $(($original_size / 1024))KB"
        
        # 第一步：调整尺寸到 81x81
        sips -Z 81 "$source_file" --out "$target_file" > /dev/null 2>&1
        
        # 第二步：转换为 PNG-8 格式并压缩
        sips -s format png -s formatOptions 256 "$target_file" > /dev/null 2>&1
        
        # 检查压缩后大小
        compressed_size=$(stat -f%z "$target_file")
        compressed_kb=$(($compressed_size / 1024))
        
        echo "   📉 压缩后: ${compressed_kb}KB"
        
        # 如果还是太大，进一步压缩
        if [ $compressed_size -gt 40960 ]; then
            echo "   ⚠️  仍然超过 40KB，进一步压缩..."
            
            # 尝试更小的尺寸
            sips -Z 64 "$target_file" > /dev/null 2>&1
            sips -s formatOptions 128 "$target_file" > /dev/null 2>&1
            
            final_size=$(stat -f%z "$target_file")
            final_kb=$(($final_size / 1024))
            echo "   📉 最终大小: ${final_kb}KB"
            
            if [ $final_size -gt 40960 ]; then
                echo "   ❌ 警告: 仍然超过 40KB 限制"
            else
                echo "   ✅ 成功压缩到限制内"
            fi
        else
            echo "   ✅ 压缩成功"
        fi
        
        echo ""
    else
        echo "❌ 文件不存在: $source_file"
    fi
}

# 压缩所有图标
for icon in "${icons[@]}"; do
    compress_icon "$icon"
done

echo "🎉 压缩完成！"
echo ""
echo "📋 压缩结果："
ls -lh frontend/images/tabbar/*.png | awk '{print "   " $9 ": " $5}'

echo ""
echo "📁 文件位置："
echo "   原始文件备份: frontend/images/backup/"
echo "   压缩后文件: frontend/images/tabbar/"
echo ""
echo "🔄 下一步: 更新 app.json 配置使用 tabbar/ 目录中的图标"