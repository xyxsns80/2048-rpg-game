import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/game'
import { useSkillStore } from '@/stores/skill'
import { useCharacterStore } from '@/stores/character'

/**
 * 技能系统逻辑
 * 处理技能释放、冷却、被动效果等
 */
export function useSkillSystem() {
  const gameStore = useGameStore()
  const skillStore = useSkillStore()
  const characterStore = useCharacterStore()

  // 选中的目标位置（用于需要选择位置的技能）
  const selectedPosition = ref(null)

  // 技能释放动画状态
  const castingSkill = ref(false)
  const activeSkillEffect = ref(null)

  // 计算属性：是否有选中的位置
  const hasSelectedPosition = computed(() => {
    return selectedPosition.value !== null
  })

  /**
   * 释放技能
   * @param {string} skillId - 技能ID
   * @param {Object} options - 可选参数 { targetPosition, customEffect }
   */
  function castSkill(skillId, options = {}) {
    const skillInfo = skillStore.getSkillInfo(skillId)
    if (!skillInfo) {
      return { success: false, message: '技能不存在' }
    }

    // 检查能量是否足够
    const canUse = gameStore.canUseEnergy(skillInfo.currentCost)
    if (!canUse) {
      return { success: false, message: '能量不足' }
    }

    // 检查冷却
    if (skillInfo.isOnCooldown) {
      return { success: false, message: '技能冷却中' }
    }

    // 消耗能量
    gameStore.useEnergy(skillInfo.currentCost)

    // 设置技能动画状态
    castingSkill.value = true
    activeSkillEffect.value = {
      skillId,
      skillName: skillInfo.name,
      icon: skillInfo.icon
    }

    // 根据技能类型执行不同效果
    const result = executeSkillEffect(skillInfo, options)

    // 设置技能冷却
    skillStore.useSkill(skillId, gameStore.energy)

    // 应用被动技能效果
    applyPassiveSkillEffects('afterCast', { skillId, result })

    // 延迟重置动画状态
    setTimeout(() => {
      castingSkill.value = false
      activeSkillEffect.value = null
    }, 500)

    return result
  }

  /**
   * 执行技能效果
   */
  function executeSkillEffect(skillInfo, options) {
    const { type, currentEffect, id } = skillInfo
    let result = { success: true, message: `使用了 ${skillInfo.name}` }

    switch (type) {
      case 'active':
        result = executeActiveSkill(skillInfo, options)
        break

      default:
        result = { success: false, message: '未知技能类型' }
    }

    return result
  }

  /**
   * 执行主动技能效果
   */
  function executeActiveSkill(skillInfo, options) {
    const { id, currentEffect } = skillInfo

    switch (id) {
      // 火法师技能
      case 'fireball':
        return handleFireball(currentEffect, options)

      case 'flame_enhance':
        return handleFlameEnhance(currentEffect)

      // 冰霜女王技能
      case 'freeze':
        return handleFreeze()

      case 'blizzard':
        return handleBlizzard(currentEffect)

      // 时间守护者技能
      case 'time_rewind':
        return handleTimeRewind()

      case 'time_accelerate':
        return handleTimeAccelerate(currentEffect)

      // 圣骑士技能
      case 'divine_shield':
        return handleDivineShield(currentEffect, options)

      case 'purify':
        return handlePurify(currentEffect)

      // 盗贼技能
      case 'critical_strike':
        return handleCriticalStrike(currentEffect, options)

      case 'evasion':
        return handleEvasion()

      // 治疗师技能
      case 'revive':
        return handleRevive(currentEffect, options)

      case 'blessing':
        return handleBlessing(currentEffect)

      default:
        return { success: false, message: '技能效果未实现' }
    }
  }

  // ==================== 技能效果处理函数 ====================

  /**
   * 爆裂火球 - 消除3x3区域
   */
  function handleFireball(effect, options) {
    const { radius } = effect
    const targetPos = options.targetPosition

    if (!targetPos) {
      return { success: false, message: '请选择目标位置', needTarget: true }
    }

    const { r, c } = targetPos
    const removedTiles = []

    // 清除3x3区域
    for (let i = -radius; i <= radius; i++) {
      for (let j = -radius; j <= radius; j++) {
        const nr = r + i
        const nc = c + j
        if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4) {
          const value = gameStore.getTile(nr, nc)
          if (value > 0) {
            removedTiles.push({ r: nr, c: nc, value })
            gameStore.setTile(nr, nc, 0)
          }
        }
      }
    }

    // 奖励金币
    const goldReward = removedTiles.length * 5
    gameStore.addGold(goldReward)

    return {
      success: true,
      message: `爆裂火球消除了 ${removedTiles.length} 个方块`,
      removedTiles,
      goldReward
    }
  }

  /**
   * 火焰强化 - 下一次移动得分翻倍
   */
  function handleFlameEnhance(effect) {
    const { multiplier, duration } = effect

    skillStore.addEffect({
      type: 'scoreMultiplier',
      name: '火焰强化',
      value: multiplier - 1,
      duration: duration * 1000, // 转换为毫秒
      icon: '⚔️'
    })

    return {
      success: true,
      message: `下一次移动得分 x${multiplier}，持续${duration}回合`
    }
  }

  /**
   * 冰冻术 - 免费移动
   */
  function handleFreeze() {
    skillStore.addEffect({
      type: 'freeMove',
      name: '冰冻术',
      value: 1,
      icon: '🧊'
    })

    return {
      success: true,
      message: '棋盘已冻结，可以重新选择移动方向'
    }
  }

  /**
   * 暴风雪 - 随机合并相邻方块
   */
  function handleBlizzard(effect) {
    const { mergeCount } = effect
    const board = gameStore.board
    const merges = []

    // 找出所有可合并的相邻对
    const mergePairs = []
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = board[r][c]
        if (val > 0) {
          // 检查右边
          if (c < 3 && board[r][c + 1] === val) {
            mergePairs.push({ r1: r, c1: c, r2: r, c2: c + 1, value: val })
          }
          // 检查下边
          if (r < 3 && board[r + 1][c] === val) {
            mergePairs.push({ r1: r, c1: c, r2: r + 1, c2: c, value: val })
          }
        }
      }
    }

    // 随机选择合并
    const shuffled = mergePairs.sort(() => Math.random() - 0.5)
    const toMerge = shuffled.slice(0, Math.min(mergeCount, shuffled.length))

    toMerge.forEach(pair => {
      const newValue = pair.value * 2
      gameStore.setTile(pair.r1, pair.c1, newValue)
      gameStore.setTile(pair.r2, pair.c2, 0)
      merges.push({ r: pair.r1, c: pair.c1, value: newValue })
      gameStore.addScore(newValue)
    })

    return {
      success: true,
      message: `暴风雪合并了 ${merges.length} 对方块`,
      merges
    }
  }

  /**
   * 时间倒流 - 撤销一步
   */
  function handleTimeRewind() {
    const restored = gameStore.restoreFromHistory()
    if (!restored) {
      return { success: false, message: '没有可回退的状态' }
    }

    return {
      success: true,
      message: '时间倒流成功，棋盘已恢复'
    }
  }

  /**
   * 时空加速 - 获得额外移动
   */
  function handleTimeAccelerate(effect) {
    const { extraMoves } = effect

    skillStore.addEffect({
      type: 'extraMoves',
      name: '时空加速',
      value: extraMoves,
      icon: '⏩'
    })

    return {
      success: true,
      message: `获得 ${extraMoves} 次额外移动机会`
    }
  }

  /**
   * 神圣护盾 - 保护方块
   */
  function handleDivineShield(effect, options) {
    const { protectDuration } = effect
    const targetPos = options.targetPosition

    if (!targetPos) {
      return { success: false, message: '请选择要保护的方块', needTarget: true }
    }

    const { r, c } = targetPos
    const value = gameStore.getTile(r, c)

    if (value === 0) {
      return { success: false, message: '请选择一个有效的方块' }
    }

    // 标记该位置为受保护
    skillStore.addEffect({
      type: 'protectedTile',
      position: { r, c },
      name: '神圣护盾',
      duration: protectDuration * 1000,
      icon: '🛡️'
    })

    return {
      success: true,
      message: `方块 (${r + 1}, ${c + 1}) 已被保护`,
      protectedPosition: { r, c }
    }
  }

  /**
   * 净化 - 移除最小方块
   */
  function handlePurify(effect) {
    const { removeCount } = effect
    const board = gameStore.board
    const tiles = []

    // 收集所有方块
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board[r][c] > 0) {
          tiles.push({ r, c, value: board[r][c] })
        }
      }
    }

    // 按数值排序，移除最小的
    tiles.sort((a, b) => a.value - b.value)
    const toRemove = tiles.slice(0, Math.min(removeCount, tiles.length))

    toRemove.forEach(tile => {
      gameStore.setTile(tile.r, tile.c, 0)
    })

    // 奖励金币
    const goldReward = toRemove.reduce((sum, t) => sum + Math.floor(t.value / 2), 0)
    gameStore.addGold(goldReward)

    return {
      success: true,
      message: `净化移除了 ${toRemove.length} 个方块`,
      removedTiles: toRemove,
      goldReward
    }
  }

  /**
   * 致命一击 - 方块数值翻倍
   */
  function handleCriticalStrike(effect, options) {
    const { multiplier } = effect
    const targetPos = options.targetPosition

    if (!targetPos) {
      return { success: false, message: '请选择目标方块', needTarget: true }
    }

    const { r, c } = targetPos
    const value = gameStore.getTile(r, c)

    if (value === 0) {
      return { success: false, message: '请选择一个有效的方块' }
    }

    const newValue = Math.floor(value * multiplier)
    gameStore.setTile(r, c, newValue)

    return {
      success: true,
      message: `方块 (${r + 1}, ${c + 1}) 从 ${value} 变为 ${newValue}`,
      enhancedTile: { r, c, oldValue: value, newValue }
    }
  }

  /**
   * 闪避 - 跳过回合
   */
  function handleEvasion() {
    skillStore.addEffect({
      type: 'skipTurn',
      name: '闪避',
      icon: '💨'
    })

    return {
      success: true,
      message: '闪避成功，本回合已跳过'
    }
  }

  /**
   * 复苏 - 将4变为8
   */
  function handleRevive(effect, options) {
    const { targetValue, newValue } = effect
    const targetPos = options.targetPosition

    if (!targetPos) {
      return { success: false, message: '请选择目标方块', needTarget: true }
    }

    const { r, c } = targetPos
    const value = gameStore.getTile(r, c)

    if (value !== targetValue) {
      return { success: false, message: `请选择一个数值为 ${targetValue} 的方块` }
    }

    gameStore.setTile(r, c, newValue)

    return {
      success: true,
      message: `复苏成功，方块变为 ${newValue}`,
      enhancedTile: { r, c, oldValue: value, newValue }
    }
  }

  /**
   * 祝福 - 随机提升方块
   */
  function handleBlessing(effect) {
    const { targetCount, valueIncrease } = effect
    const board = gameStore.board
    const tiles = []

    // 收集所有方块
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board[r][c] > 0) {
          tiles.push({ r, c, value: board[r][c] })
        }
      }
    }

    // 随机选择
    const shuffled = tiles.sort(() => Math.random() - 0.5)
    const toEnhance = shuffled.slice(0, Math.min(targetCount, shuffled.length))

    toEnhance.forEach(tile => {
      const newValue = tile.value + valueIncrease
      gameStore.setTile(tile.r, tile.c, newValue)
    })

    return {
      success: true,
      message: `祝福提升了 ${toEnhance.length} 个方块`,
      enhancedTiles: toEnhance.map(t => ({
        r: t.r,
        c: t.c,
        oldValue: t.value,
        newValue: t.value + valueIncrease
      }))
    }
  }

  /**
   * 应用被动技能效果
   */
  function applyPassiveSkillEffects(trigger, context) {
    const passiveSkills = skillStore.availablePassiveSkills

    passiveSkills.forEach(skill => {
      applyPassiveSkill(skill, trigger, context)
    })
  }

  /**
   * 应用单个被动技能
   */
  function applyPassiveSkill(skill, trigger, context) {
    const { id, currentEffect } = skill

    // 检查触发条件
    switch (id) {
      case 'passion_fire':
        if (trigger === 'onMerge') {
          gameStore.addEnergy(currentEffect.energyBonus)
        }
        break

      case 'frozen_heart':
        if (trigger === 'onMerge' && Math.random() < currentEffect.doubleMergeChance) {
          context.doubleScore = true
        }
        break

      case 'eternal':
        if (trigger === 'onTurnEnd') {
          gameStore.addEnergy(currentEffect.autoRegen)
        }
        break

      case 'guardian':
        if (trigger === 'onMove') {
          const bonus = characterStore.getCurrentBonus()
          if (bonus && gameStore.moves % currentEffect.spawnInterval === 0) {
            const empty = gameStore.getEmptyCells()
            if (empty.length > 0) {
              const pos = empty[Math.floor(Math.random() * empty.length)]
              gameStore.setTile(pos.r, pos.c, currentEffect.spawnValue)
            }
          }
        }
        break

      case 'greed':
        if (trigger === 'onMove') {
          gameStore.addGold(currentEffect.goldPerMove)
        }
        break

      case 'life_light':
        if (trigger === 'onMove') {
          gameStore.addEnergy(currentEffect.energyPerMove)
        }
        break
    }
  }

  /**
   * 每回合开始时调用
   */
  function onTurnStart() {
    // 更新技能效果
    skillStore.updateEffects()
    // 减少冷却
    skillStore.reduceCooldowns()
  }

  /**
   * 每回合结束时调用
   */
  function onTurnEnd() {
    // 应用被动效果
    applyPassiveSkillEffects('onTurnEnd', {})
  }

  /**
   * 移动时调用
   */
  function onMove(context) {
    // 应用被动效果
    applyPassiveSkillEffects('onMove', context)

    // 保存历史
    gameStore.saveToHistory()
  }

  /**
   * 合并时调用
   */
  function onMerge(context) {
    // 应用被动效果
    applyPassiveSkillEffects('onMerge', context)
  }

  /**
   * 检查方块是否被保护
   */
  function isTileProtected(r, c) {
    const effects = skillStore.getActiveEffects('protectedTile')
    return effects.some(e => e.position && e.position.r === r && e.position.c === c)
  }

  /**
   * 获取分数加成
   */
  function getScoreMultiplier() {
    const effect = skillStore.getActiveEffects('scoreMultiplier')[0]
    return effect ? (1 + effect.value) : 1
  }

  /**
   * 检查是否有免费移动
   */
  function hasFreeMove() {
    return skillStore.hasEffect('freeMove')
  }

  /**
   * 消耗免费移动
   */
  function consumeFreeMove() {
    const effects = skillStore.getActiveEffects('freeMove')
    effects.forEach(e => skillStore.removeEffect(e.id))
  }

  /**
   * 选择目标位置
   */
  function selectTargetPosition(r, c) {
    selectedPosition.value = { r, c }
  }

  /**
   * 清除目标选择
   */
  function clearTargetSelection() {
    selectedPosition.value = null
  }

  return {
    // 状态
    selectedPosition,
    castingSkill,
    activeSkillEffect,
    hasSelectedPosition,

    // 技能释放
    castSkill,
    executeSkillEffect,

    // 回合事件
    onTurnStart,
    onTurnEnd,
    onMove,
    onMerge,

    // 辅助函数
    isTileProtected,
    getScoreMultiplier,
    hasFreeMove,
    consumeFreeMove,
    selectTargetPosition,
    clearTargetSelection
  }
}
