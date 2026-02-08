<template>
  <div class="game-view">
    <!-- 游戏HUD -->
    <GameHUD />

    <!-- 游戏主区域 -->
    <div class="game-main">
      <!-- 游戏棋盘 -->
      <GameBoard ref="gameBoardRef" />

      <!-- 技能栏 -->
      <SkillBar ref="skillBarRef" />
    </div>

    <!-- 游戏操作提示 -->
    <div class="game-controls-hint">
      <p class="hint-text">使用方向键或滑动来移动方块</p>
      <p class="hint-text-secondary">点击技能图标释放技能</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, inject } from 'vue'
import { useGameStore } from '@/stores/game'
import { useCharacterStore } from '@/stores/character'
import { useSkillSystem } from '@/composables/useSkillSystem'
import GameHUD from '@/components/GameHUD.vue'
import GameBoard from '@/components/GameBoard.vue'
import SkillBar from '@/components/SkillBar.vue'

const gameStore = useGameStore()
const characterStore = useCharacterStore()
const { onMove, onMerge, castSkill } = useSkillSystem()

const gameBoardRef = ref(null)
const skillBarRef = ref(null)
const showSkillEffect = inject('showSkillEffect')

// 触摸相关
let touchStartX = 0
let touchStartY = 0
let touchEndX = 0
let touchEndY = 0

// 初始化游戏
onMounted(() => {
  if (!gameStore.board.length) {
    gameStore.initGame()
  }
  document.addEventListener('keydown', handleKeyDown)
  document.addEventListener('touchstart', handleTouchStart)
  document.addEventListener('touchend', handleTouchEnd)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('touchstart', handleTouchStart)
  document.removeEventListener('touchend', handleTouchEnd)
})

// 键盘控制
function handleKeyDown(e) {
  if (gameStore.isGameOver || gameStore.isPaused) return

  const keyMap = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    w: 'up',
    s: 'down',
    a: 'left',
    d: 'right'
  }

  const direction = keyMap[e.key]
  if (direction) {
    e.preventDefault()
    moveTiles(direction)
  }

  // 技能快捷键 1-4
  const skillNum = parseInt(e.key)
  if (skillNum >= 1 && skillNum <= 4) {
    e.preventDefault()
    const skills = skillBarRef.value?.availableActiveSkills || []
    const skill = skills[skillNum - 1]
    if (skill) {
      skillBarRef.value?.handleSkillClick(skill)
    }
  }

  // ESC暂停
  if (e.key === 'Escape') {
    if (gameStore.isPaused) {
      gameStore.resumeGame()
    } else {
      gameStore.pauseGame()
    }
  }
}

// 触摸控制
function handleTouchStart(e) {
  touchStartX = e.changedTouches[0].screenX
  touchStartY = e.changedTouches[0].screenY
}

function handleTouchEnd(e) {
  if (gameStore.isGameOver || gameStore.isPaused) return

  touchEndX = e.changedTouches[0].screenX
  touchEndY = e.changedTouches[0].screenY

  const dx = touchEndX - touchStartX
  const dy = touchEndY - touchStartY

  const minSwipeDistance = 30

  if (Math.abs(dx) > Math.abs(dy)) {
    // 水平滑动
    if (Math.abs(dx) > minSwipeDistance) {
      moveTiles(dx > 0 ? 'right' : 'left')
    }
  } else {
    // 垂直滑动
    if (Math.abs(dy) > minSwipeDistance) {
      moveTiles(dy > 0 ? 'down' : 'up')
    }
  }
}

// 移动方块
function moveTiles(direction) {
  // 检查是否有免费移动效果
  const hasFreeMoveEffect = checkFreeMoveEffect()

  // 保存当前状态
  gameStore.saveToHistory()

  // 执行移动逻辑
  const result = performMove(direction)

  if (result.moved) {
    // 增加移动计数
    if (!hasFreeMoveEffect) {
      gameStore.incrementMoves()
    }

    // 应用被动效果
    onMove({ direction, result })

    // 处理合并事件
    if (result.mergedCells.length > 0) {
      result.mergedCells.forEach(cell => {
        onMerge({ cell, value: cell.value })
      })
    }

    // 显示新生成的方块
    if (result.newTile) {
      gameBoardRef.value?.setNewTile(result.newTile)
    }

    // 显示合并的方块
    if (result.mergedCells.length > 0) {
      gameBoardRef.value?.setMergedTiles(result.mergedCells)
    }

    // 检查游戏结束
    gameStore.checkGameOver()
  }
}

// 执行移动（简化版）
function performMove(direction) {
  const board = gameStore.board
  const oldBoard = JSON.stringify(board)
  let moved = false
  let mergedCells = []
  let scoreGained = 0

  const vectors = {
    up: { r: -1, c: 0 },
    down: { r: 1, c: 0 },
    left: { r: 0, c: -1 },
    right: { r: 0, c: 1 }
  }

  const vector = vectors[direction]
  const rows = [0, 1, 2, 3]
  const cols = [0, 1, 2, 3]

  if (direction === 'down') rows.reverse()
  if (direction === 'right') cols.reverse()

  const mergedThisTurn = new Set()

  for (const r of rows) {
    for (const c of cols) {
      if (board[r][c] === 0) continue

      let newR = r
      let newC = c

      while (true) {
        const nextR = newR + vector.r
        const nextC = newC + vector.c

        if (nextR < 0 || nextR >= 4 || nextC < 0 || nextC >= 4) break

        const nextVal = board[nextR][nextC]

        if (nextVal === 0) {
          newR = nextR
          newC = nextC
          continue
        }

        const mergeKey = `${nextR},${nextC}`
        if (nextVal === board[r][c] && !mergedThisTurn.has(mergeKey)) {
          newR = nextR
          newC = nextC
          mergedThisTurn.add(mergeKey)
          break
        }

        break
      }

      if (newR !== r || newC !== c) {
        const newVal = board[r][c]
        board[r][c] = 0

        const existingVal = board[newR][newC]
        if (existingVal === newVal) {
          const mergedValue = newVal * 2
          board[newR][newC] = mergedValue
          scoreGained += mergedValue
          mergedCells.push({ r: newR, c: newC, value: mergedValue })

          if (mergedValue === 2048 && !gameStore.hasWon) {
            gameStore.hasWon = true
          }
        } else {
          board[newR][newC] = newVal
        }
        moved = true
      }
    }
  }

  let newTile = null
  let goldReward = 0

  if (moved) {
    // 应用分数加成
    const bonus = characterStore.getCurrentBonus()
    const finalScore = scoreGained * (1 + (bonus?.scoreBonus || 0))
    gameStore.addScore(Math.floor(finalScore))

    // 生成新方块
    newTile = gameStore.spawnNewTile()

    // 金币奖励
    goldReward = mergedCells.length * 10
    const bonusGold = bonus?.goldBonus || 0
    gameStore.addGold(Math.floor(goldReward * (1 + bonusGold)))
  }

  return {
    moved,
    newTile,
    mergedCells,
    scoreGained,
    goldReward,
    gameOver: gameStore.isGameOver
  }
}

// 检查免费移动效果
function checkFreeMoveEffect() {
  // 这里可以检查是否有免费移动的被动效果
  return false
}
</script>

<style scoped>
.game-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.game-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.game-controls-hint {
  margin-top: 30px;
  text-align: center;
}

.hint-text {
  color: #a0aec0;
  font-size: 0.9rem;
  margin-bottom: 5px;
}

.hint-text-secondary {
  color: #718096;
  font-size: 0.8rem;
}

@media (max-width: 480px) {
  .game-view {
    padding: 5px;
  }

  .hint-text {
    font-size: 0.8rem;
  }

  .hint-text-secondary {
    font-size: 0.7rem;
  }
}
</style>
