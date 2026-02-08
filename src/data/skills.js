/**
 * 技能数据配置
 * 包含所有角色的主动技能和被动技能
 */

export const skills = [
  // ==================== 火法师技能 ====================
  {
    id: 'fireball',
    name: '爆裂火球',
    type: 'active',
    characterId: 'fire_mage',
    icon: '🔥',
    description: '发射火球消除指定3x3区域内的所有方块',
    baseCost: 30,
    costGrowth: -2,
    cooldown: 3,
    maxLevel: 5,
    effectType: 'area',
    baseEffect: { radius: 1 }, // 3x3区域
    effectGrowth: { radius: 0.2 },
    skillTree: 'offense',
    rarity: 'SSR'
  },
  {
    id: 'flame_enhance',
    name: '火焰强化',
    type: 'active',
    characterId: 'fire_mage',
    icon: '⚔️',
    description: '下一次移动获得的分数翻倍，持续3回合',
    baseCost: 25,
    costGrowth: -1,
    cooldown: 4,
    maxLevel: 5,
    effectType: 'buff',
    baseEffect: { multiplier: 2, duration: 3 },
    effectGrowth: { multiplier: 0.3 },
    skillTree: 'offense',
    rarity: 'SSR'
  },
  {
    id: 'passion_fire',
    name: '热情',
    type: 'passive',
    characterId: 'fire_mage',
    icon: '💪',
    description: '每次合并方块额外获得5点能量',
    baseCost: 0,
    cooldown: 0,
    maxLevel: 3,
    effectType: 'passive',
    baseEffect: { energyBonus: 5 },
    effectGrowth: { energyBonus: 2 },
    skillTree: 'support',
    rarity: 'SSR'
  },

  // ==================== 冰霜女王技能 ====================
  {
    id: 'freeze',
    name: '冰冻术',
    type: 'active',
    characterId: 'ice_queen',
    icon: '🧊',
    description: '冻结棋盘，可以重新选择移动方向（无消耗移动）',
    baseCost: 20,
    costGrowth: -1,
    cooldown: 2,
    maxLevel: 5,
    effectType: 'utility',
    baseEffect: { freeMove: true },
    effectGrowth: {},
    skillTree: 'utility',
    rarity: 'SSR'
  },
  {
    id: 'blizzard',
    name: '暴风雪',
    type: 'active',
    characterId: 'ice_queen',
    icon: '❄️',
    description: '随机合并3组相邻的相同方块',
    baseCost: 35,
    costGrowth: -2,
    cooldown: 4,
    maxLevel: 5,
    effectType: 'merge',
    baseEffect: { mergeCount: 3 },
    effectGrowth: { mergeCount: 1 },
    skillTree: 'offense',
    rarity: 'SSR'
  },
  {
    id: 'frozen_heart',
    name: '寒冰之心',
    type: 'passive',
    characterId: 'ice_queen',
    icon: '💎',
    description: '20%概率使合并效果翻倍',
    baseCost: 0,
    cooldown: 0,
    maxLevel: 3,
    effectType: 'passive',
    baseEffect: { doubleMergeChance: 0.2 },
    effectGrowth: { doubleMergeChance: 0.1 },
    skillTree: 'special',
    rarity: 'SSR'
  },

  // ==================== 时间守护者技能 ====================
  {
    id: 'time_rewind',
    name: '时间倒流',
    type: 'active',
    characterId: 'time_guardian',
    icon: '⏪',
    description: '撤销上一步操作，恢复棋盘状态',
    baseCost: 25,
    costGrowth: 0,
    cooldown: 5,
    maxLevel: 3,
    effectType: 'utility',
    baseEffect: { rewindTurns: 1 },
    effectGrowth: { rewindTurns: 1 },
    skillTree: 'utility',
    rarity: 'UR'
  },
  {
    id: 'time_accelerate',
    name: '时空加速',
    type: 'active',
    characterId: 'time_guardian',
    icon: '⏩',
    description: '获得3次额外移动机会，不计入步数限制',
    baseCost: 30,
    costGrowth: -2,
    cooldown: 4,
    maxLevel: 5,
    effectType: 'buff',
    baseEffect: { extraMoves: 3 },
    effectGrowth: { extraMoves: 1 },
    skillTree: 'utility',
    rarity: 'UR'
  },
  {
    id: 'eternal',
    name: '永恒',
    type: 'passive',
    characterId: 'time_guardian',
    icon: '♾️',
    description: '能量恢复速度提升50%，每回合自动恢复10点能量',
    baseCost: 0,
    cooldown: 0,
    maxLevel: 3,
    effectType: 'passive',
    baseEffect: { energyRegenBonus: 0.5, autoRegen: 10 },
    effectGrowth: { energyRegenBonus: 0.2, autoRegen: 3 },
    skillTree: 'support',
    rarity: 'UR'
  },

  // ==================== 圣骑士技能 ====================
  {
    id: 'divine_shield',
    name: '神圣护盾',
    type: 'active',
    characterId: 'paladin',
    icon: '🛡️',
    description: '保护一个方块不被合并，持续5回合',
    baseCost: 25,
    costGrowth: -1,
    cooldown: 3,
    maxLevel: 5,
    effectType: 'utility',
    baseEffect: { protectDuration: 5 },
    effectGrowth: { protectDuration: 1 },
    skillTree: 'defense',
    rarity: 'SR'
  },
  {
    id: 'purify',
    name: '净化',
    type: 'active',
    characterId: 'paladin',
    icon: '✨',
    description: '移除棋盘上数值最小的方块',
    baseCost: 20,
    costGrowth: -2,
    cooldown: 2,
    maxLevel: 5,
    effectType: 'remove',
    baseEffect: { removeCount: 1 },
    effectGrowth: { removeCount: 1 },
    skillTree: 'utility',
    rarity: 'SR'
  },
  {
    id: 'guardian',
    name: '守护',
    type: 'passive',
    characterId: 'paladin',
    icon: '⭐',
    description: '每移动5步，自动在空位生成一个32的方块',
    baseCost: 0,
    cooldown: 0,
    maxLevel: 3,
    effectType: 'passive',
    baseEffect: { spawnInterval: 5, spawnValue: 32 },
    effectGrowth: { spawnValue: 32 },
    skillTree: 'defense',
    rarity: 'SR'
  },

  // ==================== 盗贼技能 ====================
  {
    id: 'critical_strike',
    name: '致命一击',
    type: 'active',
    characterId: 'rogue',
    icon: '🎯',
    description: '指定一个方块，其数值翻倍',
    baseCost: 15,
    costGrowth: -1,
    cooldown: 2,
    maxLevel: 5,
    effectType: 'enhance',
    baseEffect: { multiplier: 2 },
    effectGrowth: { multiplier: 0.5 },
    skillTree: 'offense',
    rarity: 'SR'
  },
  {
    id: 'evasion',
    name: '闪避',
    type: 'active',
    characterId: 'rogue',
    icon: '💨',
    description: '跳过本回合，不消耗任何资源',
    baseCost: 10,
    costGrowth: 0,
    cooldown: 3,
    maxLevel: 3,
    effectType: 'utility',
    baseEffect: { skipTurn: true },
    effectGrowth: {},
    skillTree: 'utility',
    rarity: 'SR'
  },
  {
    id: 'greed',
    name: '贪婪',
    type: 'passive',
    characterId: 'rogue',
    icon: '💰',
    description: '每移动一步额外获得5金币',
    baseCost: 0,
    cooldown: 0,
    maxLevel: 5,
    effectType: 'passive',
    baseEffect: { goldPerMove: 5 },
    effectGrowth: { goldPerMove: 2 },
    skillTree: 'support',
    rarity: 'SR'
  },

  // ==================== 治疗师技能 ====================
  {
    id: 'revive',
    name: '复苏',
    type: 'active',
    characterId: 'healer',
    icon: '🌱',
    description: '将一个4的方块变为8',
    baseCost: 20,
    costGrowth: -1,
    cooldown: 2,
    maxLevel: 5,
    effectType: 'enhance',
    baseEffect: { targetValue: 4, newValue: 8 },
    effectGrowth: { newValue: 4 },
    skillTree: 'support',
    rarity: 'R'
  },
  {
    id: 'blessing',
    name: '祝福',
    type: 'active',
    characterId: 'healer',
    icon: '🌟',
    description: '随机提升3个方块的数值（各+2）',
    baseCost: 25,
    costGrowth: -1,
    cooldown: 3,
    maxLevel: 5,
    effectType: 'enhance',
    baseEffect: { targetCount: 3, valueIncrease: 2 },
    effectGrowth: { targetCount: 1 },
    skillTree: 'support',
    rarity: 'R'
  },
  {
    id: 'life_light',
    name: '生命之光',
    type: 'passive',
    characterId: 'healer',
    icon: '💚',
    description: '每移动一步恢复3点能量',
    baseCost: 0,
    cooldown: 0,
    maxLevel: 5,
    effectType: 'passive',
    baseEffect: { energyPerMove: 3 },
    effectGrowth: { energyPerMove: 1 },
    skillTree: 'support',
    rarity: 'R'
  }
]

// 技能树分支配置
export const skillTreeBranches = {
  offense: {
    name: '攻击系',
    description: '提升主动技能的威力和效果',
    icon: '⚔️',
    color: '#ff4500',
    skills: ['fireball', 'flame_enhance', 'blizzard', 'critical_strike']
  },
  defense: {
    name: '防御系',
    description: '获得护盾和保护机制',
    icon: '🛡️',
    color: '#4169e1',
    skills: ['divine_shield', 'guardian']
  },
  support: {
    name: '辅助系',
    description: '能量恢复、金币获取加成',
    icon: '🌟',
    color: '#32cd32',
    skills: ['passion_fire', 'eternal', 'greed', 'life_light', 'revive', 'blessing']
  },
  utility: {
    name: '功能系',
    description: '特殊效果和实用技能',
    icon: '💫',
    color: '#9932cc',
    skills: ['freeze', 'time_rewind', 'time_accelerate', 'purify', 'evasion']
  },
  special: {
    name: '特殊系',
    description: '独特效果和幸运加成',
    icon: '✨',
    color: '#ffd700',
    skills: ['frozen_heart']
  }
}

// 技能升级消耗配置
export const getSkillUpgradeCost = (level) => {
  return {
    gold: level * 50,
    skillPoints: level
  }
}

// 根据角色ID获取技能
export const getCharacterSkills = (characterId) => {
  return skills.filter(skill => skill.characterId === characterId)
}
