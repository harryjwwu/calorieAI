#!/bin/bash

# 压缩所有图标脚本
# 目标：优化所有图标文件大小，提升小程序性能

echo "🔧 开始压缩所有图标文件..."

# 创建压缩后的目录
mkdir -p frontend/images/compressed
mkdir -p frontend/images/backup-all

# 获取所有 PNG 图标文件（排除已处理的）
icons=($(find frontend/images -name "*.png" -not -path "*/tabbar/*" -not -path "*/backup*" -not -path "*/compressed/*" | sort))

echo "📋 发现 ${#icons[@]} 个图标文件需要处理"
echo ""

# 压缩函数
compress_icon() {
    local source_file=$1
    local filename=$(basename "$source_file")
    local backup_file="frontend/images/backup-all/$filename"
    local target_file="frontend/images/compressed/$filename"
    
    echo "📁 处理: $filename"
    
    # 备份原文件
    cp "$source_file" "$backup_file"
    
    # 获取原文件大小
    original_size=$(stat -f%z "$source_file")
    original_kb=$(($original_size / 1024))
    echo "   📊 原始大小: ${original_kb}KB"
    
    # 根据文件大小选择压缩策略
    if [ $original_size -gt 1048576 ]; then
        # 大于 1MB 的文件：激进压缩
        echo "   🔥 大文件，使用激进压缩..."
        sips -Z 64 "$source_file" --out "$target_file" > /dev/null 2>&1
        sips -s formatOptions 64 "$target_file" > /dev/null 2>&1
    elif [ $original_size -gt 524288 ]; then
        # 大于 512KB 的文件：中等压缩
        echo "   ⚡ 中等文件，使用标准压缩..."
        sips -Z 96 "$source_file" --out "$target_file" > /dev/null 2>&1
        sips -s formatOptions 128 "$target_file" > /dev/null 2>&1
    else
        # 小于 512KB 的文件：轻度压缩
        echo "   💫 小文件，使用轻度压缩..."
        sips -Z 128 "$source_file" --out "$target_file" > /dev/null 2>&1
        sips -s formatOptions 256 "$target_file" > /dev/null 2>&1
    fi
    
    # 检查压缩后大小
    if [ -f "$target_file" ]; then
        compressed_size=$(stat -f%z "$target_file")
        compressed_kb=$(($compressed_size / 1024))
        
        # 计算压缩率
        if [ $original_size -gt 0 ]; then
            compression_ratio=$(( (original_size - compressed_size) * 100 / original_size ))
            echo "   📉 压缩后: ${compressed_kb}KB (节省 ${compression_ratio}%)"
        else
            echo "   📉 压缩后: ${compressed_kb}KB"
        fi
        
        # 如果压缩效果不明显，尝试更激进的压缩
        if [ $compressed_size -gt 204800 ] && [ $original_size -gt 1048576 ]; then
            echo "   🔄 进一步压缩..."
            sips -Z 48 "$target_file" > /dev/null 2>&1
            sips -s formatOptions 32 "$target_file" > /dev/null 2>&1
            
            final_size=$(stat -f%z "$target_file")
            final_kb=$(($final_size / 1024))
            echo "   📉 最终大小: ${final_kb}KB"
        fi
    else
        echo "   ❌ 压缩失败"
    fi
    
    echo ""
}

# 压缩所有图标
for icon_file in "${icons[@]}"; do
    compress_icon "$icon_file"
done

echo "🎉 压缩完成！"
echo ""

# 统计压缩结果
echo "📊 压缩统计："
original_total=0
compressed_total=0

for icon_file in "${icons[@]}"; do
    filename=$(basename "$icon_file")
    backup_file="frontend/images/backup-all/$filename"
    compressed_file="frontend/images/compressed/$filename"
    
    if [ -f "$backup_file" ] && [ -f "$compressed_file" ]; then
        original_size=$(stat -f%z "$backup_file")
        compressed_size=$(stat -f%z "$compressed_file")
        
        original_total=$((original_total + original_size))
        compressed_total=$((compressed_total + compressed_size))
    fi
done

original_mb=$((original_total / 1024 / 1024))
compressed_mb=$((compressed_total / 1024 / 1024))
total_savings=$(( (original_total - compressed_total) * 100 / original_total ))

echo "   📁 原始总大小: ${original_mb}MB"
echo "   📁 压缩后总大小: ${compressed_mb}MB"
echo "   💾 总节省空间: ${total_savings}%"
echo ""

echo "📋 压缩后文件列表："
ls -lh frontend/images/compressed/*.png | awk '{print "   " $9 ": " $5}'

echo ""
echo "📁 文件位置："
echo "   原始文件备份: frontend/images/backup-all/"
echo "   压缩后文件: frontend/images/compressed/"
echo ""
echo "🔄 下一步: 检查压缩效果，决定是否替换原文件"