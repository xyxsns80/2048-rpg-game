import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { skills } from '@/data/skills'

export const useSkillStore = defineStore('skill', () => {
  // 当前激活的主动技能
  const activeSkills = ref([])

  // 当前激活的被动技能
  const passiveSkills = ref([])

  // 技能等级
  const skillLevels = ref({})

  // 技能冷却时间 (剩余回合数)
  const skillCooldowns = ref({})

  // 技能点数
  const skillPoints = ref(0)

  // 技能树解锁状态
  const skillTreeUnlocks = ref({})

  // 技能效果状态
  const activeEffects = ref([])

  // 计算属性：获取技能完整信息
  const getSkillInfo = computed(() => {
    return (skillId) => {
      const skill = skills.find(s => s.id === skillId)
      if (!skill) return null
      const level = skillLevels.value[skillId] || 1
      return {
        ...skill,
        level,
        currentCost: skill.baseCost + (level - 1) * skill.costGrowth || 0,
        currentEffect: getSkillEffect(skill, level),
        isOnCooldown: (skillCooldowns.value[skillId] || 0) > 0,
        cooldownRemaining: skillCooldowns.value[skillId] || 0,
        isMaxLevel: level >= skill.maxLevel
      }
    }
  })

  // 获取技能当前效果值
  function getSkillEffect(skill, level) {
    if (skill.effectType === 'fixed') {
      return skill.baseEffect
    } else if (skill.effectType === 'scaling') {
      return skill.baseEffect + (level - 1) * skill.effectGrowth
    } else if (skill.effectType === 'percentage') {
      return skill.baseEffect + (level - 1) * skill.effectGrowth
    }
    return skill.baseEffect
  }

  // 计算属性：当前可用的主动技能
  const availableActiveSkills = computed(() => {
    return activeSkills.value.map(skillId => getSkillInfo.value(skillId)).filter(Boolean)
  })

  // 计算属性：当前可用的被动技能
  const availablePassiveSkills = computed(() => {
    return passiveSkills.value.map(skillId => getSkillInfo.value(skillId)).filter(Boolean)
  })

  // 加载角色的技能
  function loadCharacterSkills(characterId) {
    const characterSkills = skills.filter(s => s.characterId === characterId)

    activeSkills.value = characterSkills
      .filter(s => s.type === 'active')
      .map(s => s.id)

    passiveSkills.value = characterSkills
      .filter(s => s.type === 'passive')
      .map(s => s.id)

    // 初始化技能等级
    activeSkills.value.forEach(skillId => {
      if (!skillLevels.value[skillId]) {
        skillLevels.value[skillId] = 1
      }
    })
    passiveSkills.value.forEach(skillId => {
      if (!skillLevels.value[skillId]) {
        skillLevels.value[skillId] = 1
      }
    })
  }

  // 设置技能
  function setSkills(activeIds, passiveIds) {
    activeSkills.value = activeIds
    passiveSkills.value = passiveIds

    // 初始化技能等级
    activeIds.forEach(skillId => {
      if (!skillLevels.value[skillId]) {
        skillLevels.value[skillId] = 1
      }
    })
    passiveIds.forEach(skillId => {
      if (!skillLevels.value[skillId]) {
        skillLevels.value[skillId] = 1
      }
    })
  }

  // 升级技能
  function upgradeSkill(skillId) {
    const skillInfo = getSkillInfo.value(skillId)
    if (!skillInfo || skillInfo.isMaxLevel) {
      return { success: false, message: '技能已达到最高等级' }
    }

    const cost = getUpgradeCost(skillId)
    if (skillPoints.value < cost) {
      return { success: false, message: '技能点不足' }
    }

    skillPoints.value -= cost
    skillLevels.value[skillId] = (skillLevels.value[skillId] || 1) + 1
    return { success: true, message: '技能升级成功！' }
  }

  // 获取技能升级消耗
  function getUpgradeCost(skillId) {
    const level = skillLevels.value[skillId] || 1
    return level * 50 // 每级消耗50*等级的技能点
  }

  // 使用技能
  function useSkill(skillId, currentEnergy) {
    const skillInfo = getSkillInfo.value(skillId)
    if (!skillInfo) {
      return { success: false, message: '技能不存在' }
    }

    if (skillInfo.isOnCooldown) {
      return { success: false, message: '技能冷却中' }
    }

    if (currentEnergy < skillInfo.currentCost) {
      return { success: false, message: '能量不足' }
    }

    // 设置冷却
    skillCooldowns.value[skillId] = skillInfo.cooldown

    return {
      success: true,
      message: `使用了 ${skillInfo.name}`,
      skill: skillInfo
    }
  }

  // 减少技能冷却
  function reduceCooldowns() {
    Object.keys(skillCooldowns.value).forEach(skillId => {
      if (skillCooldowns.value[skillId] > 0) {
        skillCooldowns.value[skillId]--
      }
    })
  }

  // 立即完成冷却
  function resetCooldown(skillId) {
    skillCooldowns.value[skillId] = 0
  }

  // 重置所有冷却
  function resetAllCooldowns() {
    skillCooldowns.value = {}
  }

  // 添加技能效果
  function addEffect(effect) {
    activeEffects.value.push({
      ...effect,
      id: Date.now(),
      startTime: Date.now()
    })
  }

  // 移除技能效果
  function removeEffect(effectId) {
    activeEffects.value = activeEffects.value.filter(e => e.id !== effectId)
  }

  // 更新技能效果
  function updateEffects() {
    const now = Date.now()
    activeEffects.value = activeEffects.value.filter(effect => {
      if (effect.duration) {
        return now - effect.startTime < effect.duration
      }
      return true
    })
  }

  // 获取有效的技能效果
  function getActiveEffects(type = null) {
    if (type) {
      return activeEffects.value.filter(e => e.type === type)
    }
    return activeEffects.value
  }

  // 检查是否有特定效果
  function hasEffect(effectType) {
    return activeEffects.value.some(e => e.type === effectType)
  }

  // 获取效果加成值
  function getEffectBonus(effectType) {
    return activeEffects.value
      .filter(e => e.type === effectType)
      .reduce((sum, e) => sum + (e.value || 0), 0)
  }

  // 添加技能点
  function addSkillPoints(amount) {
    skillPoints.value += amount
  }

  // 解锁技能树节点
  function unlockSkillNode(nodeId) {
    skillTreeUnlocks.value[nodeId] = true
  }

  // 检查技能树节点是否解锁
  function isNodeUnlocked(nodeId) {
    return skillTreeUnlocks.value[nodeId] || false
  }

  // 重置技能系统
  function resetSkills() {
    activeSkills.value = []
    passiveSkills.value = []
    skillLevels.value = {}
    skillCooldowns.value = {}
    skillPoints.value = 0
    skillTreeUnlocks.value = {}
    activeEffects.value = []
  }

  return {
    // 状态
    activeSkills,
    passiveSkills,
    skillLevels,
    skillCooldowns,
    skillPoints,
    skillTreeUnlocks,
    activeEffects,

    // 计算属性
    getSkillInfo,
    availableActiveSkills,
    availablePassiveSkills,

    // 方法
    loadCharacterSkills,
    setSkills,
    upgradeSkill,
    getUpgradeCost,
    useSkill,
    reduceCooldowns,
    resetCooldown,
    resetAllCooldowns,
    addEffect,
    removeEffect,
    updateEffects,
    getActiveEffects,
    hasEffect,
    getEffectBonus,
    addSkillPoints,
    unlockSkillNode,
    isNodeUnlocked,
    resetSkills
  }
})
