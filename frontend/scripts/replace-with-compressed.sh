#!/bin/bash

# 替换原图标为压缩版本
echo "🔄 准备替换原图标文件为压缩版本..."
echo ""

# 检查压缩文件是否存在
if [ ! -d "frontend/images/compressed" ]; then
    echo "❌ 压缩文件目录不存在，请先运行压缩脚本"
    exit 1
fi

compressed_count=$(ls frontend/images/compressed/*.png 2>/dev/null | wc -l)
if [ $compressed_count -eq 0 ]; then
    echo "❌ 没有找到压缩后的文件"
    exit 1
fi

echo "📋 发现 $compressed_count 个压缩文件"
echo ""

# 显示替换预览
echo "🔍 替换预览："
for compressed_file in frontend/images/compressed/*.png; do
    filename=$(basename "$compressed_file")
    original_file="frontend/images/$filename"
    
    if [ -f "$original_file" ]; then
        original_size=$(stat -f%z "$original_file" 2>/dev/null || echo "0")
        compressed_size=$(stat -f%z "$compressed_file")
        
        original_kb=$(($original_size / 1024))
        compressed_kb=$(($compressed_size / 1024))
        
        echo "   $filename: ${original_kb}KB → ${compressed_kb}KB"
    fi
done

echo ""
echo "⚠️  警告：此操作将："
echo "   1. 备份所有原文件到 backup-all/ 目录"
echo "   2. 用压缩版本替换原文件"
echo "   3. 不可逆转（除非从备份恢复）"
echo ""

read -p "🤔 确定要替换所有图标文件吗？(y/N): " confirm

if [[ $confirm =~ ^[Yy]$ ]]; then
    echo ""
    echo "🚀 开始替换文件..."
    
    replaced_count=0
    
    for compressed_file in frontend/images/compressed/*.png; do
        filename=$(basename "$compressed_file")
        original_file="frontend/images/$filename"
        
        if [ -f "$original_file" ]; then
            # 确保备份存在
            if [ ! -f "frontend/images/backup-all/$filename" ]; then
                cp "$original_file" "frontend/images/backup-all/$filename"
            fi
            
            # 替换文件
            cp "$compressed_file" "$original_file"
            echo "   ✅ 已替换: $filename"
            replaced_count=$((replaced_count + 1))
        else
            echo "   ⚠️  原文件不存在: $filename"
        fi
    done
    
    echo ""
    echo "🎉 替换完成！"
    echo "   📁 替换文件数: $replaced_count"
    echo "   📁 备份位置: frontend/images/backup-all/"
    echo "   📁 压缩文件保留在: frontend/images/compressed/"
    echo ""
    echo "💡 如需恢复原文件，可以从 backup-all/ 目录复制回来"
    
else
    echo ""
    echo "❌ 取消替换操作"
    echo "💡 压缩文件保存在 frontend/images/compressed/ 目录"
    echo "💡 你可以手动选择需要的文件进行替换"
fi

echo ""
echo "📊 当前状态："
echo "   原始文件: frontend/images/*.png"
echo "   压缩文件: frontend/images/compressed/*.png"
echo "   备份文件: frontend/images/backup-all/*.png"