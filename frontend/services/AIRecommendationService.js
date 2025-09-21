/**
 * AI个性化建议服务
 */

const DataService = require('./DataService.js')
const AuthService = require('./AuthService.js')
const { formatDate } = require('../utils/util.js')

class AIRecommendationService {
  /**
   * 生成个性化建议
   */
  static generateRecommendations() {
    const currentUser = AuthService.getCurrentUser()
    if (!currentUser) return []

    const todayStats = DataService.getDailyStats()
    const weeklyStats = DataService.getStatsForPeriod(
      new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      new Date()
    )

    const recommendations = []

    // 营养平衡建议
    recommendations.push(...this.generateNutritionRecommendations(todayStats, currentUser))
    
    // 卡路里摄入建议
    recommendations.push(...this.generateCalorieRecommendations(todayStats, currentUser))
    
    // 运动建议
    recommendations.push(...this.generateExerciseRecommendations(todayStats, weeklyStats, currentUser))
    
    // 饮水建议
    recommendations.push(...this.generateWaterRecommendations(todayStats, currentUser))
    
    // 目标调整建议
    recommendations.push(...this.generateGoalAdjustmentRecommendations(weeklyStats, currentUser))

    // 按优先级排序并返回前5个
    return recommendations
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 5)
  }

  /**
   * 生成营养平衡建议
   */
  static generateNutritionRecommendations(todayStats, user) {
    const recommendations = []
    const { protein, carbs, fat, calories } = todayStats.food

    if (calories === 0) {
      recommendations.push({
        id: 'start_tracking',
        type: 'nutrition',
        title: '开始记录今日饮食',
        content: '记录您的第一餐，开始健康生活的第一步！',
        icon: '🍽️',
        priority: 10,
        actionType: 'navigate',
        actionData: { url: '/pages/add-food/add-food' }
      })
      return recommendations
    }

    // 蛋白质建议
    const proteinCalories = protein * 4
    const proteinPercentage = (proteinCalories / calories) * 100

    if (proteinPercentage < 15) {
      recommendations.push({
        id: 'increase_protein',
        type: 'nutrition',
        title: '增加蛋白质摄入',
        content: `当前蛋白质占比${Math.round(proteinPercentage)}%，建议增加至15-25%。推荐：鸡胸肉、鱼类、豆类。`,
        icon: '🥩',
        priority: 8,
        actionType: 'food_suggestion',
        actionData: { 
          foods: ['鸡胸肉', '三文鱼', '鸡蛋', '豆腐'],
          nutrient: 'protein'
        }
      })
    }

    // 碳水化合物建议
    const carbsCalories = carbs * 4
    const carbsPercentage = (carbsCalories / calories) * 100

    if (carbsPercentage > 65) {
      recommendations.push({
        id: 'reduce_carbs',
        type: 'nutrition',
        title: '适当减少碳水摄入',
        content: `当前碳水占比${Math.round(carbsPercentage)}%，建议控制在45-65%。可选择复合碳水化合物。`,
        icon: '🌾',
        priority: 7,
        actionType: 'food_suggestion',
        actionData: { 
          foods: ['燕麦', '糙米', '红薯', '全麦面包'],
          nutrient: 'carbs'
        }
      })
    }

    // 脂肪建议
    const fatCalories = fat * 9
    const fatPercentage = (fatCalories / calories) * 100

    if (fatPercentage < 20) {
      recommendations.push({
        id: 'increase_healthy_fats',
        type: 'nutrition',
        title: '增加健康脂肪',
        content: `当前脂肪占比${Math.round(fatPercentage)}%，建议增加至20-35%。推荐：坚果、牛油果、橄榄油。`,
        icon: '🥑',
        priority: 6,
        actionType: 'food_suggestion',
        actionData: { 
          foods: ['牛油果', '坚果', '橄榄油', '三文鱼'],
          nutrient: 'fat'
        }
      })
    }

    return recommendations
  }

  /**
   * 生成卡路里摄入建议
   */
  static generateCalorieRecommendations(todayStats, user) {
    const recommendations = []
    const { calories } = todayStats.food
    const goal = user.dailyCalorieGoal
    const percentage = (calories / goal) * 100

    if (percentage < 50) {
      recommendations.push({
        id: 'increase_calories',
        type: 'calorie',
        title: '卡路里摄入不足',
        content: `今日已摄入${calories}g，仅达到目标的${Math.round(percentage)}%。建议增加营养密度高的食物。`,
        icon: '⚡',
        priority: 9,
        actionType: 'food_suggestion',
        actionData: { 
          foods: ['坚果', '牛油果', '全麦面包', '香蕉'],
          type: 'high_calorie'
        }
      })
    } else if (percentage > 120) {
      recommendations.push({
        id: 'reduce_calories',
        type: 'calorie',
        title: '卡路里摄入过多',
        content: `今日已摄入${calories}g，超出目标${Math.round(percentage - 100)}%。建议增加运动或选择低卡食物。`,
        icon: '🏃',
        priority: 8,
        actionType: 'exercise_suggestion',
        actionData: { 
          exercises: ['快走', '跑步', '游泳', '骑自行车'],
          duration: 30
        }
      })
    } else if (percentage >= 80 && percentage <= 100) {
      recommendations.push({
        id: 'perfect_balance',
        type: 'calorie',
        title: '卡路里摄入均衡',
        content: `今日摄入${calories}g，达到目标的${Math.round(percentage)}%。保持这个良好的饮食习惯！`,
        icon: '✅',
        priority: 5,
        actionType: 'encouragement',
        actionData: {}
      })
    }

    return recommendations
  }

  /**
   * 生成运动建议
   */
  static generateExerciseRecommendations(todayStats, weeklyStats, user) {
    const recommendations = []
    const todayExercise = todayStats.exercise.caloriesBurned
    const weeklyExercise = weeklyStats.reduce((sum, day) => sum + day.exercise.caloriesBurned, 0)
    const avgDailyExercise = weeklyExercise / 7

    if (todayExercise === 0) {
      recommendations.push({
        id: 'start_exercise',
        type: 'exercise',
        title: '今日还未运动',
        content: '建议进行30分钟中等强度运动，如快走或游泳，有助于健康和卡路里平衡。',
        icon: '🏃‍♂️',
        priority: 7,
        actionType: 'navigate',
        actionData: { url: '/pages/exercise/exercise' }
      })
    } else if (avgDailyExercise < 200) {
      recommendations.push({
        id: 'increase_exercise',
        type: 'exercise',
        title: '增加运动频率',
        content: `本周日均运动消耗${Math.round(avgDailyExercise)}g卡路里。建议每天至少运动30分钟。`,
        icon: '💪',
        priority: 6,
        actionType: 'exercise_plan',
        actionData: { 
          plan: '每日30分钟运动计划',
          exercises: ['快走', '瑜伽', '力量训练']
        }
      })
    }

    // 根据净卡路里建议运动
    const netCalories = todayStats.netCalories
    if (netCalories > user.dailyCalorieGoal * 0.2) {
      const suggestedBurn = Math.round(netCalories * 0.3)
      recommendations.push({
        id: 'balance_calories',
        type: 'exercise',
        title: '平衡卡路里摄入',
        content: `建议通过运动消耗${suggestedBurn}g卡路里，帮助维持能量平衡。`,
        icon: '⚖️',
        priority: 7,
        actionType: 'exercise_suggestion',
        actionData: { 
          targetBurn: suggestedBurn,
          exercises: ['跑步', '游泳', '骑自行车']
        }
      })
    }

    return recommendations
  }

  /**
   * 生成饮水建议
   */
  static generateWaterRecommendations(todayStats, user) {
    const recommendations = []
    const { totalAmount } = todayStats.water
    const goal = user.dailyWaterGoal
    const percentage = (totalAmount / goal) * 100

    if (percentage < 50) {
      recommendations.push({
        id: 'drink_more_water',
        type: 'water',
        title: '饮水量不足',
        content: `今日已饮水${totalAmount}ml，仅达到目标的${Math.round(percentage)}%。建议每小时饮水100-200ml。`,
        icon: '💧',
        priority: 8,
        actionType: 'navigate',
        actionData: { url: '/pages/water-tracking/water-tracking' }
      })
    } else if (percentage >= 80 && percentage < 100) {
      recommendations.push({
        id: 'almost_water_goal',
        type: 'water',
        title: '即将完成饮水目标',
        content: `还需饮水${goal - totalAmount}ml即可完成今日目标。加油！`,
        icon: '🎯',
        priority: 6,
        actionType: 'quick_action',
        actionData: { 
          action: 'add_water',
          amount: goal - totalAmount
        }
      })
    } else if (percentage >= 100) {
      recommendations.push({
        id: 'water_goal_achieved',
        type: 'water',
        title: '饮水目标已达成',
        content: '恭喜！您已完成今日饮水目标。保持良好的饮水习惯有益健康。',
        icon: '🏆',
        priority: 4,
        actionType: 'encouragement',
        actionData: {}
      })
    }

    return recommendations
  }

  /**
   * 生成目标调整建议
   */
  static generateGoalAdjustmentRecommendations(weeklyStats, user) {
    const recommendations = []
    
    // 分析一周的达成情况
    const avgCalories = weeklyStats.reduce((sum, day) => sum + day.food.calories, 0) / 7
    const avgWater = weeklyStats.reduce((sum, day) => sum + day.water.totalAmount, 0) / 7
    
    const calorieGoal = user.dailyCalorieGoal
    const waterGoal = user.dailyWaterGoal

    // 卡路里目标调整建议
    if (avgCalories < calorieGoal * 0.7) {
      recommendations.push({
        id: 'lower_calorie_goal',
        type: 'goal',
        title: '考虑调整卡路里目标',
        content: `本周日均摄入${Math.round(avgCalories)}g，低于目标${Math.round((calorieGoal - avgCalories) / calorieGoal * 100)}%。建议适当降低目标。`,
        icon: '🎯',
        priority: 5,
        actionType: 'goal_adjustment',
        actionData: { 
          type: 'calorie',
          suggested: Math.round(avgCalories * 1.1),
          current: calorieGoal
        }
      })
    } else if (avgCalories > calorieGoal * 1.3) {
      recommendations.push({
        id: 'raise_calorie_goal',
        type: 'goal',
        title: '考虑调整卡路里目标',
        content: `本周日均摄入${Math.round(avgCalories)}g，超出目标${Math.round((avgCalories - calorieGoal) / calorieGoal * 100)}%。建议适当提高目标。`,
        icon: '📈',
        priority: 5,
        actionType: 'goal_adjustment',
        actionData: { 
          type: 'calorie',
          suggested: Math.round(avgCalories * 0.95),
          current: calorieGoal
        }
      })
    }

    // 饮水目标调整建议
    if (avgWater < waterGoal * 0.6) {
      recommendations.push({
        id: 'lower_water_goal',
        type: 'goal',
        title: '考虑调整饮水目标',
        content: `本周日均饮水${Math.round(avgWater)}ml，建议将目标调整为更容易达成的${Math.round(avgWater * 1.2)}ml。`,
        icon: '💧',
        priority: 4,
        actionType: 'goal_adjustment',
        actionData: { 
          type: 'water',
          suggested: Math.round(avgWater * 1.2),
          current: waterGoal
        }
      })
    }

    return recommendations
  }

  /**
   * 获取食物建议
   */
  static getFoodSuggestions(nutrient, targetAmount = 100) {
    const foodDatabase = {
      protein: [
        { name: '鸡胸肉', protein: 31, calories: 165, unit: '100g' },
        { name: '三文鱼', protein: 20, calories: 208, unit: '100g' },
        { name: '鸡蛋', protein: 13, calories: 155, unit: '100g' },
        { name: '豆腐', protein: 8, calories: 76, unit: '100g' },
        { name: '希腊酸奶', protein: 10, calories: 59, unit: '100g' }
      ],
      carbs: [
        { name: '燕麦', carbs: 66, calories: 389, unit: '100g' },
        { name: '糙米', carbs: 77, calories: 370, unit: '100g' },
        { name: '红薯', carbs: 20, calories: 86, unit: '100g' },
        { name: '香蕉', carbs: 23, calories: 89, unit: '100g' },
        { name: '全麦面包', carbs: 49, calories: 247, unit: '100g' }
      ],
      fat: [
        { name: '牛油果', fat: 15, calories: 160, unit: '100g' },
        { name: '坚果', fat: 54, calories: 607, unit: '100g' },
        { name: '橄榄油', fat: 100, calories: 884, unit: '100g' },
        { name: '三文鱼', fat: 13, calories: 208, unit: '100g' },
        { name: '芝麻', fat: 50, calories: 573, unit: '100g' }
      ]
    }

    return foodDatabase[nutrient] || []
  }

  /**
   * 获取运动建议
   */
  static getExerciseSuggestions(targetBurn = 200, userWeight = 70) {
    const exercises = [
      { name: '快走', met: 4, duration: Math.round(targetBurn / (4 * userWeight / 60)) },
      { name: '跑步', met: 8, duration: Math.round(targetBurn / (8 * userWeight / 60)) },
      { name: '游泳', met: 6, duration: Math.round(targetBurn / (6 * userWeight / 60)) },
      { name: '骑自行车', met: 6, duration: Math.round(targetBurn / (6 * userWeight / 60)) },
      { name: '跳绳', met: 10, duration: Math.round(targetBurn / (10 * userWeight / 60)) }
    ]

    return exercises.map(exercise => ({
      ...exercise,
      duration: Math.max(exercise.duration, 10) // 最少10分钟
    }))
  }

  /**
   * 标记建议为已读
   */
  static markRecommendationAsRead(recommendationId) {
    // 这里可以实现建议的已读状态管理
    console.log(`Recommendation ${recommendationId} marked as read`)
  }

  /**
   * 获取建议的反馈
   */
  static submitRecommendationFeedback(recommendationId, feedback) {
    // 这里可以实现建议反馈的收集和分析
    console.log(`Feedback for ${recommendationId}:`, feedback)
  }
}

module.exports = AIRecommendationService