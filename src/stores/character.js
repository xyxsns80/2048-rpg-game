import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { characters } from '@/data/characters'

export const useCharacterStore = defineStore('character', () => {
  // 当前选中的角色
  const selectedCharacter = ref(null)

  // 解锁的角色
  const unlockedCharacters = ref(['fire_mage'])

  // 角色经验值
  const characterExp = ref({})

  // 计算属性：当前角色数据
  const currentCharacter = computed(() => {
    if (!selectedCharacter.value) return null
    return characters.find(c => c.id === selectedCharacter.value)
  })

  // 计算属性：角色等级
  const characterLevel = computed(() => {
    if (!selectedCharacter.value) return 1
    const exp = characterExp.value[selectedCharacter.value] || 0
    return Math.floor(exp / 1000) + 1
  })

  // 计算属性：所有角色（包含解锁状态）
  const allCharacters = computed(() => {
    return characters.map(char => ({
      ...char,
      unlocked: unlockedCharacters.value.includes(char.id),
      level: characterLevel.value[char.id] || 1
    }))
  })

  // 选择角色
  function selectCharacter(characterId) {
    if (unlockedCharacters.value.includes(characterId)) {
      selectedCharacter.value = characterId
      return true
    }
    return false
  }

  // 解锁角色
  function unlockCharacter(characterId) {
    if (!unlockedCharacters.value.includes(characterId)) {
      unlockedCharacters.value.push(characterId)
      return true
    }
    return false
  }

  // 增加角色经验
  function addCharacterExp(characterId, amount) {
    if (!characterExp.value[characterId]) {
      characterExp.value[characterId] = 0
    }
    characterExp.value[characterId] += amount

    // 返回是否升级
    const oldLevel = Math.floor((characterExp.value[characterId] - amount) / 1000) + 1
    const newLevel = Math.floor(characterExp.value[characterId] / 1000) + 1
    return newLevel > oldLevel
  }

  // 获取角色属性加成
  function getCharacterBonus(characterId) {
    const char = characters.find(c => c.id === characterId)
    if (!char) return null
    const level = characterLevel.value[characterId] || 1
    return {
      energyBonus: char.baseStats.energyBonus || 0,
      goldBonus: char.baseStats.goldBonus || 0,
      scoreBonus: char.baseStats.scoreBonus || 0,
      level: level
    }
  }

  // 获取当前角色的属性加成
  function getCurrentBonus() {
    if (!selectedCharacter.value) return null
    return getCharacterBonus(selectedCharacter.value)
  }

  // 重置所有角色数据
  function resetCharacters() {
    selectedCharacter.value = null
    unlockedCharacters.value = ['fire_mage']
    characterExp.value = {}
  }

  return {
    // 状态
    selectedCharacter,
    unlockedCharacters,
    characterExp,

    // 计算属性
    currentCharacter,
    characterLevel,
    allCharacters,

    // 方法
    selectCharacter,
    unlockCharacter,
    addCharacterExp,
    getCharacterBonus,
    getCurrentBonus,
    resetCharacters
  }
})
