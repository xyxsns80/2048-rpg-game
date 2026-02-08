<template>
  <div class="game-hud">
    <!-- 顶部信息栏 -->
    <div class="hud-top">
      <!-- 角色信息 -->
      <div class="character-info">
        <div class="char-avatar">
          <span class="char-emoji">{{ character?.avatar || '❓' }}</span>
        </div>
        <div class="char-details">
          <div class="char-name">{{ character?.name || '未知' }}</div>
          <div class="char-level">Lv. {{ characterLevel }}</div>
        </div>
      </div>

      <!-- 分数显示 -->
      <div class="score-display">
        <div class="score-label">分数</div>
        <div class="score-value">{{ formattedScore }}</div>
        <div v-if="scoreBonus > 0" class="score-bonus">+{{ (scoreBonus * 100).toFixed(0) }}%</div>
      </div>

      <!-- 金币显示 -->
      <div class="gold-display">
        <div class="gold-icon">💰</div>
        <div class="gold-value">{{ formattedGold }}</div>
      </div>
    </div>

    <!-- 能量条 -->
    <div class="energy-section">
      <div class="energy-header">
        <span class="energy-label">能量</span>
        <span class="energy-value">{{ energy }}/{{ maxEnergy }}</span>
      </div>
      <div class="energy-bar-container">
        <div class="energy-bar">
          <div
            class="energy-fill"
            :class="energyClass"
            :style="{ width: energyPercentage + '%' }"
          >
            <div class="energy-glow"></div>
          </div>
        </div>

        <!-- 能量恢复提示 -->
        <div v-if="energyRegenBonus > 0" class="regen-bonus">
          +{{ energyRegenBonus }} 回复加成
        </div>
      </div>
    </div>

    <!-- 移动计数 -->
    <div class="moves-display">
      <span class="moves-label">移动</span>
      <span class="moves-value">{{ moves }}</span>
    </div>

    <!-- 菜单按钮 -->
    <div class="menu-buttons">
      <button @click="openSkillTree" class="menu-btn skill-tree-btn" title="技能树">
        <span>🌳</span>
      </button>
      <button @click="pauseGame" class="menu-btn pause-btn" title="暂停">
        <span>⏸️</span>
      </button>
      <button @click="restartGame" class="menu-btn restart-btn" title="重新开始">
        <span>🔄</span>
      </button>
    </div>

    <!-- 活跃效果 -->
    <div class="active-effects">
      <TransitionGroup name="effect">
        <div
          v-for="effect in activeEffects"
          :key="effect.id"
          class="effect-item"
          :title="effect.name"
        >
          <span class="effect-icon">{{ effect.icon }}</span>
          <div v-if="effect.duration" class="effect-timer">
            <div
              class="timer-fill"
              :style="{ animationDuration: effect.duration + 'ms' }"
            ></div>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <!-- 暂停菜单 -->
    <Transition name="fade">
      <div v-if="isPaused" class="pause-menu">
        <div class="pause-content">
          <h2 class="pause-title">游戏暂停</h2>
          <div class="pause-actions">
            <button @click="resumeGame" class="btn btn-resume">
              继续游戏
            </button>
            <button @click="restartGame" class="btn btn-restart">
              重新开始
            </button>
            <button @click="exitGame" class="btn btn-exit">
              返回选择
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { useCharacterStore } from '@/stores/character'
import { useSkillStore } from '@/stores/skill'

const router = useRouter()
const gameStore = useGameStore()
const characterStore = useCharacterStore()
const skillStore = useSkillStore()

const character = computed(() => characterStore.currentCharacter)
const characterLevel = computed(() => characterStore.characterLevel)

const energy = computed(() => gameStore.energy)
const maxEnergy = computed(() => gameStore.maxEnergy)
const energyPercentage = computed(() => gameStore.energyPercentage)
const score = computed(() => gameStore.score)
const gold = computed(() => gameStore.gold)
const moves = computed(() => gameStore.moves)
const isPaused = computed(() => gameStore.isPaused)
const activeEffects = computed(() => skillStore.activeEffects)

// 角色加成
const bonus = computed(() => characterStore.getCurrentBonus())
const scoreBonus = computed(() => bonus.value?.scoreBonus || 0)
const energyRegenBonus = computed(() => bonus.value?.energyBonus || 0)

// 能量条样式类
const energyClass = computed(() => {
  const percent = energyPercentage.value
  if (percent >= 80) return 'energy-high'
  if (percent >= 40) return 'energy-medium'
  return 'energy-low'
})

// 格式化分数
const formattedScore = computed(() => {
  if (score.value >= 1000000) {
    return (score.value / 1000000).toFixed(1) + 'M'
  } else if (score.value >= 1000) {
    return (score.value / 1000).toFixed(1) + 'K'
  }
  return score.value.toString()
})

// 格式化金币
const formattedGold = computed(() => {
  if (gold.value >= 1000000) {
    return (gold.value / 1000000).toFixed(1) + 'M'
  } else if (gold.value >= 1000) {
    return (gold.value / 1000).toFixed(1) + 'K'
  }
  return gold.value.toString()
})

// 打开技能树
function openSkillTree() {
  router.push('/skill-tree')
}

// 暂停游戏
function pauseGame() {
  gameStore.pauseGame()
}

// 继续游戏
function resumeGame() {
  gameStore.resumeGame()
}

// 重新开始
function restartGame() {
  if (confirm('确定要重新开始吗？')) {
    gameStore.resumeGame()
    gameStore.initGame()
  }
}

// 退出游戏
function exitGame() {
  gameStore.resumeGame()
  router.push('/character-select')
}
</script>

<style scoped>
.game-hud {
  position: relative;
  padding: 15px;
  background: linear-gradient(180deg, rgba(13, 31, 51, 0.95), transparent);
}

/* 顶部信息栏 */
.hud-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

/* 角色信息 */
.character-info {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(0, 0, 0, 0.3);
  padding: 10px 15px;
  border-radius: 12px;
}

.char-avatar {
  width: 45px;
  height: 45px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.char-emoji {
  font-size: 1.8rem;
}

.char-details {
  display: flex;
  flex-direction: column;
}

.char-name {
  font-size: 0.9rem;
  color: white;
  font-weight: 600;
}

.char-level {
  font-size: 0.75rem;
  color: #ffd700;
}

/* 分数显示 */
.score-display {
  background: rgba(0, 0, 0, 0.3);
  padding: 10px 20px;
  border-radius: 12px;
  text-align: center;
  min-width: 120px;
}

.score-label {
  font-size: 0.75rem;
  color: #a0aec0;
  margin-bottom: 3px;
}

.score-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #ffd700;
}

.score-bonus {
  font-size: 0.7rem;
  color: #48bb78;
  margin-top: 3px;
}

/* 金币显示 */
.gold-display {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.3);
  padding: 10px 15px;
  border-radius: 12px;
}

.gold-icon {
  font-size: 1.3rem;
}

.gold-value {
  font-size: 1.2rem;
  font-weight: bold;
  color: #ffd700;
}

/* 能量条 */
.energy-section {
  margin-bottom: 10px;
}

.energy-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.energy-label {
  font-size: 0.85rem;
  color: #a0aec0;
}

.energy-value {
  font-size: 0.85rem;
  color: #667eea;
  font-weight: 600;
}

.energy-bar-container {
  position: relative;
}

.energy-bar {
  width: 100%;
  height: 24px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid rgba(100, 150, 200, 0.3);
}

.energy-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.3s ease;
  position: relative;
  overflow: hidden;
}

.energy-fill.energy-high {
  background: linear-gradient(90deg, #48bb78, #68d391);
}

.energy-fill.energy-medium {
  background: linear-gradient(90deg, #ecc94b, #f6e05e);
}

.energy-fill.energy-low {
  background: linear-gradient(90deg, #f56565, #fc8181);
}

.energy-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  animation: energyShine 2s ease-in-out infinite;
}

@keyframes energyShine {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

.regen-bonus {
  position: absolute;
  top: -20px;
  right: 0;
  font-size: 0.7rem;
  color: #68d391;
  background: rgba(0, 0, 0, 0.5);
  padding: 2px 6px;
  border-radius: 4px;
}

/* 移动计数 */
.moves-display {
  position: absolute;
  top: 50%;
  right: 15px;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.moves-label {
  font-size: 0.7rem;
  color: #a0aec0;
}

.moves-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
}

/* 菜单按钮 */
.menu-buttons {
  position: absolute;
  top: 15px;
  right: 15px;
  display: flex;
  gap: 8px;
}

.menu-btn {
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.4);
  border: 2px solid rgba(100, 150, 200, 0.2);
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  transition: all 0.2s ease;
}

.menu-btn:hover {
  background: rgba(0, 0, 0, 0.6);
  border-color: rgba(100, 150, 200, 0.5);
  transform: scale(1.1);
}

/* 活跃效果 */
.active-effects {
  position: absolute;
  bottom: 15px;
  left: 15px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  max-width: calc(100% - 100px);
}

.effect-item {
  position: relative;
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(100, 150, 200, 0.3);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.effect-icon {
  font-size: 1.5rem;
}

.effect-timer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 0 0 6px 6px;
  overflow: hidden;
}

.timer-fill {
  height: 100%;
  background: #48bb78;
  animation: timerCountdown linear forwards;
}

@keyframes timerCountdown {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}

/* 暂停菜单 */
.pause-menu {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(4px);
}

.pause-content {
  background: linear-gradient(145deg, #1e3a5f, #0d1f33);
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  border: 2px solid rgba(100, 150, 200, 0.3);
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

.pause-title {
  font-size: 2rem;
  color: #ffd700;
  margin-bottom: 30px;
}

.pause-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.btn {
  padding: 15px 40px;
  border: none;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 200px;
}

.btn-resume {
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
  box-shadow: 0 4px 15px rgba(72, 187, 120, 0.4);
}

.btn-resume:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(72, 187, 120, 0.6);
}

.btn-restart {
  background: linear-gradient(135deg, #ecc94b, #d69e2e);
  color: #1a1a2e;
  box-shadow: 0 4px 15px rgba(236, 201, 75, 0.4);
}

.btn-restart:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(236, 201, 75, 0.6);
}

.btn-exit {
  background: linear-gradient(135deg, #4a5568, #2d3748);
  color: white;
  box-shadow: 0 4px 15px rgba(74, 85, 104, 0.4);
}

.btn-exit:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(74, 85, 104, 0.6);
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.effect-enter-active,
.effect-leave-active {
  transition: all 0.3s ease;
}

.effect-enter-from,
.effect-leave-to {
  opacity: 0;
  transform: scale(0.5);
}

@media (max-width: 480px) {
  .hud-top {
    flex-wrap: wrap;
  }

  .character-info {
    flex: 1;
    min-width: 150px;
  }

  .score-display {
    min-width: 100px;
    padding: 8px 15px;
  }

  .score-value {
    font-size: 1.2rem;
  }

  .moves-display {
    top: auto;
    bottom: 70px;
    right: 10px;
  }

  .menu-buttons {
    top: 10px;
    right: 10px;
  }

  .menu-btn {
    width: 35px;
    height: 35px;
    font-size: 1.1rem;
  }
}
</style>
