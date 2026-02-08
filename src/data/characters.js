/**
 * 角色数据配置
 * 包含6个不同稀有度的角色，每个角色有独特的基础属性和技能
 */

export const characters = [
  {
    id: 'fire_mage',
    name: '火法师',
    title: '烈焰之主',
    rarity: 'SSR',
    avatar: '🔥',
    description: '掌控火焰之力的强大法师，能将棋盘化为火海',
    baseStats: {
      energyBonus: 10,
      goldBonus: 0,
      scoreBonus: 0.1
    },
    skills: ['fireball', 'flame_enhance', 'passion_fire'],
    colorTheme: {
      primary: '#ff4500',
      secondary: '#ff6b35',
      accent: '#ffa500'
    },
    unlockCost: 0,
    background: '来自火焰王国的法师，精通各种火焰魔法'
  },
  {
    id: 'ice_queen',
    name: '冰霜女王',
    title: '冰雪统治者',
    rarity: 'SSR',
    avatar: '❄️',
    description: '冰霜之城的统治者，用寒冰控制棋盘的节奏',
    baseStats: {
      energyBonus: 5,
      goldBonus: 5,
      scoreBonus: 0.05
    },
    skills: ['freeze', 'blizzard', 'frozen_heart'],
    colorTheme: {
      primary: '#00bfff',
      secondary: '#87ceeb',
      accent: '#e0ffff'
    },
    unlockCost: 500,
    background: '冰霜之城的年轻女王，继承冰雪魔法天赋'
  },
  {
    id: 'time_guardian',
    name: '时间守护者',
    title: '时空旅人',
    rarity: 'UR',
    avatar: '⏳',
    description: '能够操控时间流速的神秘存在，掌控过去与未来',
    baseStats: {
      energyBonus: 15,
      goldBonus: 10,
      scoreBonus: 0.15
    },
    skills: ['time_rewind', 'time_accelerate', 'eternal'],
    colorTheme: {
      primary: '#9932cc',
      secondary: '#ba55d3',
      accent: '#dda0dd'
    },
    unlockCost: 1000,
    background: '来自时间尽头的神秘守护者，见证了无数文明兴衰'
  },
  {
    id: 'paladin',
    name: '圣骑士',
    title: '光明卫士',
    rarity: 'SR',
    avatar: '🛡️',
    description: '光明的守护者，用神圣力量保护棋盘上的方块',
    baseStats: {
      energyBonus: 5,
      goldBonus: 10,
      scoreBonus: 0
    },
    skills: ['divine_shield', 'purify', 'guardian'],
    colorTheme: {
      primary: '#ffd700',
      secondary: '#f0e68c',
      accent: '#ffff00'
    },
    unlockCost: 300,
    background: '圣光教会的精英骑士，誓死守护正义与和平'
  },
  {
    id: 'rogue',
    name: '盗贼',
    title: '暗影行者',
    rarity: 'SR',
    avatar: '🗡️',
    description: '来去无踪的暗影刺客，擅长在关键时刻扭转战局',
    baseStats: {
      energyBonus: 0,
      goldBonus: 20,
      scoreBonus: 0.05
    },
    skills: ['critical_strike', 'evasion', 'greed'],
    colorTheme: {
      primary: '#4b0082',
      secondary: '#800080',
      accent: '#9400d3'
    },
    unlockCost: 300,
    background: '地下公会的传奇盗贼，从未失手的暗影大师'
  },
  {
    id: 'healer',
    name: '治疗师',
    title: '生命使者',
    rarity: 'R',
    avatar: '💚',
    description: '温柔的治疗者，能为棋盘注入生机与活力',
    baseStats: {
      energyBonus: 10,
      goldBonus: 0,
      scoreBonus: 0
    },
    skills: ['revive', 'blessing', 'life_light'],
    colorTheme: {
      primary: '#32cd32',
      secondary: '#90ee90',
      accent: '#98fb98'
    },
    unlockCost: 100,
    background: '森林王国的治疗师，拥有与自然沟通的能力'
  }
]

// 稀有度配置
export const rarityConfig = {
  R: {
    name: '稀有',
    color: '#32cd32',
    gradient: 'linear-gradient(135deg, #32cd32, #90ee90)',
    borderColor: '#228b22'
  },
  SR: {
    name: '超稀有',
    color: '#9400d3',
    gradient: 'linear-gradient(135deg, #9400d3, #ba55d3)',
    borderColor: '#800080'
  },
  SSR: {
    name: '双S稀有',
    color: '#ff4500',
    gradient: 'linear-gradient(135deg, #ff4500, #ffd700)',
    borderColor: '#ff0000'
  },
  UR: {
    name: '终极稀有',
    color: '#00bfff',
    gradient: 'linear-gradient(135deg, #00bfff, #ffd700, #ff69b4)',
    borderColor: '#008b8b',
    animated: true
  }
}

// 角色解锁条件
export const getUnlockRequirement = (characterId) => {
  const char = characters.find(c => c.id === characterId)
  if (!char) return null
  return {
    gold: char.unlockCost,
    level: 1
  }
}
