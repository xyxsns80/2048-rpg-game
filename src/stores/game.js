import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useGameStore = defineStore('game', () => {
  // 游戏状态
  const board = ref([])
  const score = ref(0)
  const gold = ref(100) // 初始金币
  const energy = ref(50) // 初始能量
  const maxEnergy = ref(100)
  const moves = ref(0)
  const isGameOver = ref(false)
  const hasWon = ref(false)
  const isPaused = ref(false)

  // 游戏历史（用于时间倒流技能）
  const history = ref([])
  const maxHistory = 5

  // 连击系统
  const comboCount = ref(0)
  const lastMergeTime = ref(0)

  // 计算属性
  const energyPercentage = computed(() => {
    return Math.round((energy.value / maxEnergy.value) * 100)
  })

  const canUseEnergy = computed(() => {
    return (amount) => energy.value >= amount
  })

  // 初始化游戏
  function initGame() {
    board.value = Array(4).fill(null).map(() => Array(4).fill(0))
    score.value = 0
    moves.value = 0
    isGameOver.value = false
    hasWon.value = false
    comboCount.value = 0
    history.value = []
    spawnNewTile()
    spawnNewTile()
  }

  // 生成新方块
  function spawnNewTile(value = null) {
    const emptyCells = []
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board.value[r][c] === 0) {
          emptyCells.push({ r, c })
        }
      }
    }
    if (emptyCells.length === 0) return null

    const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)]
    const newValue = value || (Math.random() < 0.9 ? 2 : 4)
    board.value[r][c] = newValue
    return { r, c, value: newValue }
  }

  // 保存当前状态到历史
  function saveToHistory() {
    history.value.push({
      board: JSON.parse(JSON.stringify(board.value)),
      score: score.value,
      gold: gold.value,
      moves: moves.value
    })
    if (history.value.length > maxHistory) {
      history.value.shift()
    }
  }

  // 从历史恢复
  function restoreFromHistory() {
    if (history.value.length === 0) return null
    const state = history.value.pop()
    board.value = state.board
    score.value = state.score
    gold.value = state.gold
    moves.value = state.moves
    return state
  }

  // 增加能量
  function addEnergy(amount) {
    energy.value = Math.min(maxEnergy.value, energy.value + amount)
  }

  // 消耗能量
  function useEnergy(amount) {
    if (energy.value >= amount) {
      energy.value -= amount
      return true
    }
    return false
  }

  // 增加金币
  function addGold(amount) {
    gold.value += amount
  }

  // 消耗金币
  function spendGold(amount) {
    if (gold.value >= amount) {
      gold.value -= amount
      return true
    }
    return false
  }

  // 增加移动次数
  function incrementMoves() {
    moves.value++
    // 每移动一步恢复少量能量
    addEnergy(2)
  }

  // 增加分数
  function addScore(amount) {
    score.value += amount
  }

  // 设置方块值
  function setTile(r, c, value) {
    if (r >= 0 && r < 4 && c >= 0 && c < 4) {
      board.value[r][c] = value
    }
  }

  // 获取方块值
  function getTile(r, c) {
    if (r >= 0 && r < 4 && c >= 0 && c < 4) {
      return board.value[r][c]
    }
    return 0
  }

  // 获取空位置
  function getEmptyCells() {
    const empty = []
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board.value[r][c] === 0) {
          empty.push({ r, c })
        }
      }
    }
    return empty
  }

  // 检查是否可以移动
  function canMove() {
    // 检查是否有空格
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board.value[r][c] === 0) return true
      }
    }
    // 检查是否有相邻相同方块
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = board.value[r][c]
        if (c < 3 && val === board.value[r][c + 1]) return true
        if (r < 3 && val === board.value[r + 1][c]) return true
      }
    }
    return false
  }

  // 检查游戏结束
  function checkGameOver() {
    if (!canMove()) {
      isGameOver.value = true
      return true
    }
    return false
  }

  // 重置连击
  function resetCombo() {
    comboCount.value = 0
  }

  // 增加连击
  function incrementCombo() {
    comboCount.value++
    lastMergeTime.value = Date.now()
  }

  // 暂停游戏
  function pauseGame() {
    isPaused.value = true
  }

  // 继续游戏
  function resumeGame() {
    isPaused.value = false
  }

  return {
    // 状态
    board,
    score,
    gold,
    energy,
    maxEnergy,
    moves,
    isGameOver,
    hasWon,
    isPaused,
    comboCount,
    history,

    // 计算属性
    energyPercentage,
    canUseEnergy,

    // 方法
    initGame,
    spawnNewTile,
    saveToHistory,
    restoreFromHistory,
    addEnergy,
    useEnergy,
    addGold,
    spendGold,
    incrementMoves,
    addScore,
    setTile,
    getTile,
    getEmptyCells,
    canMove,
    checkGameOver,
    resetCombo,
    incrementCombo,
    pauseGame,
    resumeGame
  }
})
