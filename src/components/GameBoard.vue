<template>
  <div class="game-board-container">
    <!-- 游戏棋盘 -->
    <div class="game-board" :class="{ 'game-over': isGameOver }">
      <div
        v-for="(row, r) in board"
        :key="`row-${r}`"
        class="board-row"
      >
        <div
          v-for="(value, c) in row"
          :key="`cell-${r}-${c}`"
          class="board-cell"
          :class="[
            `cell-${value}`,
            { 'empty': value === 0 }
          ]"
          @click="handleCellClick(r, c)"
        >
          <Tile
            v-if="value > 0"
            :value="value"
            :row="r"
            :col="c"
            :new-tile="isNewTile(r, c)"
            :merged="isMergedTile(r, c)"
            :protected="isTileProtected(r, c)"
          />
        </div>
      </div>
    </div>

    <!-- 游戏结束遮罩 -->
    <Transition name="fade">
      <div v-if="isGameOver" class="game-over-overlay">
        <div class="game-over-content">
          <h2 class="game-over-title">{{ hasWon ? '🎉 胜利！' : '游戏结束' }}</h2>
          <p class="final-score">最终分数: {{ score }}</p>
          <div class="game-over-actions">
            <button @click="restartGame" class="btn btn-primary">
              重新开始
            </button>
            <button @click="goToCharacterSelect" class="btn btn-secondary">
              选择角色
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { useSkillSystem } from '@/composables/useSkillSystem'
import Tile from './Tile.vue'

const router = useRouter()
const gameStore = useGameStore()
const { isTileProtected, selectTargetPosition, selectedPosition } = useSkillSystem()

// 新生成的方块位置
const newTilePos = ref(null)
// 刚刚合并的方块位置
const mergedTiles = ref([])

const board = computed(() => gameStore.board)
const score = computed(() => gameStore.score)
const isGameOver = computed(() => gameStore.isGameOver)
const hasWon = computed(() => gameStore.hasWon)

// 检查是否是新生成的方块
function isNewTile(r, c) {
  return newTilePos.value && newTilePos.value.r === r && newTilePos.value.c === c
}

// 检查是否是刚合并的方块
function isMergedTile(r, c) {
  return mergedTiles.value.some(t => t.r === r && t.c === c)
}

// 处理单元格点击
function handleCellClick(r, c) {
  if (isGameOver.value) return

  const value = gameStore.getTile(r, c)

  // 如果有选中的技能需要目标
  if (selectedPosition.value === null) {
    // 选择第一个目标
    if (value > 0) {
      selectTargetPosition(r, c)
    }
  } else {
    // 选择第二个目标或取消
    if (selectedPosition.value.r === r && selectedPosition.value.c === c) {
      selectTargetPosition(null, null) // 取消选择
    } else {
      selectTargetPosition(r, c)
    }
  }
}

// 重置新方块标记
function resetNewTile() {
  newTilePos.value = null
  mergedTiles.value = []
}

// 设置新生成方块
function setNewTile(pos) {
  newTilePos.value = pos
}

// 设置合并方块
function setMergedTiles(tiles) {
  mergedTiles.value = tiles
}

// 重新开始游戏
function restartGame() {
  gameStore.initGame()
  resetNewTile()
}

// 返回角色选择
function goToCharacterSelect() {
  router.push('/character-select')
}

// 监听棋盘变化
watch(() => gameStore.board, () => {
  // 延迟清除新方块标记，让动画播放完
  setTimeout(resetNewTile, 300)
}, { deep: true })

// 暴露方法供父组件调用
defineExpose({
  setNewTile,
  setMergedTiles,
  resetNewTile
})
</script>

<style scoped>
.game-board-container {
  position: relative;
  display: inline-block;
}

.game-board {
  display: grid;
  grid-template-rows: repeat(4, 1fr);
  gap: 12px;
  padding: 16px;
  background: linear-gradient(145deg, #1e3a5f, #0d1f33);
  border-radius: 16px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(100, 150, 200, 0.2);
  transition: all 0.3s ease;
}

.board-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.board-cell {
  width: 80px;
  height: 80px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  transition: all 0.2s ease;
}

.board-cell.empty {
  background: rgba(0, 0, 0, 0.2);
}

.board-cell:hover:not(.empty) {
  transform: scale(1.02);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
}

/* 方块颜色 */
.cell-2 { background: rgba(238, 228, 218, 0.9); }
.cell-4 { background: rgba(237, 224, 200, 0.9); }
.cell-8 { background: rgba(242, 177, 121, 0.9); }
.cell-16 { background: rgba(245, 149, 99, 0.9); }
.cell-32 { background: rgba(246, 124, 95, 0.9); }
.cell-64 { background: rgba(246, 94, 59, 0.9); }
.cell-128 { background: rgba(237, 207, 114, 0.9); }
.cell-256 { background: rgba(237, 204, 97, 0.9); }
.cell-512 { background: rgba(237, 200, 80, 0.9); }
.cell-1024 { background: rgba(237, 197, 63, 0.9); }
.cell-2048 { background: rgba(237, 194, 46, 0.9); }
.cell-4096 { background: linear-gradient(135deg, #ffd700, #ff8c00); }
.cell-8192 { background: linear-gradient(135deg, #ff1493, #ff69b4); }

/* 游戏结束遮罩 */
.game-over-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  backdrop-filter: blur(4px);
}

.game-over-content {
  text-align: center;
  color: white;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.game-over-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.final-score {
  font-size: 1.5rem;
  margin-bottom: 2rem;
  color: #ffd700;
}

.game-over-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

/* 按钮样式 */
.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.btn-secondary {
  background: linear-gradient(135deg, #4a5568, #2d3748);
  color: white;
  box-shadow: 0 4px 15px rgba(74, 85, 104, 0.4);
}

.btn-secondary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(74, 85, 104, 0.6);
}

/* 淡入淡出过渡 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 游戏结束时的棋盘效果 */
.game-board.game-over {
  filter: grayscale(50%);
  opacity: 0.7;
}

@media (max-width: 480px) {
  .board-cell {
    width: 65px;
    height: 65px;
  }

  .game-board {
    gap: 8px;
    padding: 12px;
  }

  .board-row {
    gap: 8px;
  }
}
</style>
