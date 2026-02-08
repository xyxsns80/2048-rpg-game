<template>
  <div class="character-select">
    <!-- 页面标题 -->
    <header class="page-header">
      <h1 class="page-title">选择你的英雄</h1>
      <p class="page-subtitle">每个角色都拥有独特的技能和战斗风格</p>
    </header>

    <!-- 角色网格 -->
    <div class="character-grid">
      <div
        v-for="char in allCharacters"
        :key="char.id"
        class="character-card"
        :class="[
          `rarity-${char.rarity.toLowerCase()}`,
          {
            'locked': !char.unlocked,
            'selected': char.id === selectedCharacter
          }
        ]"
        @click="handleCharacterClick(char)"
      >
        <!-- 锁定状态 -->
        <div v-if="!char.unlocked" class="card-lock">
          <span class="lock-icon">🔒</span>
          <p class="unlock-cost">💰 {{ char.unlockCost }}</p>
        </div>

        <!-- 角色内容 -->
        <div class="card-content">
          <!-- 稀有度标签 -->
          <div class="rarity-badge" :style="rarityStyle(char.rarity)">
            {{ rarityName(char.rarity) }}
          </div>

          <!-- 角色头像 -->
          <div class="character-avatar">
            <span class="avatar-emoji">{{ char.avatar }}</span>
            <div v-if="char.id === selectedCharacter" class="selected-check">
              <span>✓</span>
            </div>
          </div>

          <!-- 角色信息 -->
          <h3 class="character-name">{{ char.name }}</h3>
          <p class="character-title">{{ char.title }}</p>

          <!-- 属性加成 -->
          <div class="character-stats">
            <div v-if="char.baseStats.energyBonus" class="stat-item">
              <span class="stat-icon">⚡</span>
              <span class="stat-value">+{{ char.baseStats.energyBonus }} 能量</span>
            </div>
            <div v-if="char.baseStats.goldBonus" class="stat-item">
              <span class="stat-icon">💰</span>
              <span class="stat-value">+{{ char.baseStats.goldBonus }}% 金币</span>
            </div>
            <div v-if="char.baseStats.scoreBonus" class="stat-item">
              <span class="stat-icon">⭐</span>
              <span class="stat-value">+{{ char.baseStats.scoreBonus * 100 }}% 分数</span>
            </div>
          </div>

          <!-- 技能预览 -->
          <div class="skills-preview">
            <div
              v-for="skillId in char.skills.slice(0, 3)"
              :key="skillId"
              class="skill-icon"
              :title="getSkillName(skillId)"
            >
              {{ getSkillIcon(skillId) }}
            </div>
          </div>

          <!-- 等级 -->
          <div class="character-level">
            Lv. {{ char.level }}
          </div>
        </div>

        <!-- 选中指示器 -->
        <div v-if="char.id === selectedCharacter" class="selected-indicator"></div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="action-bar">
      <div class="player-info">
        <span class="gold-display">💰 {{ playerGold }}</span>
      </div>
      <div class="action-buttons">
        <button
          @click="startGame"
          class="btn btn-start"
          :disabled="!selectedCharacter"
        >
          开始游戏
        </button>
      </div>
    </div>

    <!-- 角色详情弹窗 -->
    <Transition name="modal">
      <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
        <div class="modal-content" @click.stop>
          <button class="modal-close" @click="closeDetailModal">✕</button>

          <div v-if="selectedCharData" class="character-detail">
            <!-- 头部信息 -->
            <div class="detail-header" :style="detailHeaderStyle">
              <div class="detail-avatar">
                <span class="avatar-large">{{ selectedCharData.avatar }}</span>
              </div>
              <div class="detail-info">
                <h2 class="detail-name">{{ selectedCharData.name }}</h2>
                <p class="detail-title">{{ selectedCharData.title }}</p>
                <div class="detail-rarity" :style="rarityStyle(selectedCharData.rarity)">
                  {{ rarityName(selectedCharData.rarity) }}
                </div>
              </div>
            </div>

            <!-- 背景故事 -->
            <div class="detail-section">
              <h3 class="section-title">📜 背景故事</h3>
              <p class="detail-background">{{ selectedCharData.background }}</p>
            </div>

            <!-- 基础属性 -->
            <div class="detail-section">
              <h3 class="section-title">📊 基础属性</h3>
              <div class="stats-grid">
                <div class="stat-card" v-if="selectedCharData.baseStats.energyBonus">
                  <span class="stat-card-icon">⚡</span>
                  <span class="stat-card-value">+{{ selectedCharData.baseStats.energyBonus }}</span>
                  <span class="stat-card-label">能量加成</span>
                </div>
                <div class="stat-card" v-if="selectedCharData.baseStats.goldBonus">
                  <span class="stat-card-icon">💰</span>
                  <span class="stat-card-value">+{{ selectedCharData.baseStats.goldBonus }}%</span>
                  <span class="stat-card-label">金币加成</span>
                </div>
                <div class="stat-card" v-if="selectedCharData.baseStats.scoreBonus">
                  <span class="stat-card-icon">⭐</span>
                  <span class="stat-card-value">+{{ selectedCharData.baseStats.scoreBonus * 100 }}%</span>
                  <span class="stat-card-label">分数加成</span>
                </div>
              </div>
            </div>

            <!-- 技能列表 -->
            <div class="detail-section">
              <h3 class="section-title">⚔️ 技能</h3>
              <div class="skills-list">
                <div
                  v-for="skillId in selectedCharData.skills"
                  :key="skillId"
                  class="skill-item"
                >
                  <div class="skill-item-icon">{{ getSkillIcon(skillId) }}</div>
                  <div class="skill-item-info">
                    <h4 class="skill-item-name">{{ getSkillName(skillId) }}</h4>
                    <p class="skill-item-desc">{{ getSkillDesc(skillId) }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCharacterStore } from '@/stores/character'
import { useGameStore } from '@/stores/game'
import { useSkillStore } from '@/stores/skill'
import { characters, rarityConfig } from '@/data/characters'
import { skills } from '@/data/skills'

const router = useRouter()
const characterStore = useCharacterStore()
const gameStore = useGameStore()
const skillStore = useSkillStore()

const showDetailModal = ref(false)
const selectedCharData = ref(null)

const allCharacters = computed(() => characterStore.allCharacters)
const selectedCharacter = computed(() => characterStore.selectedCharacter)
const playerGold = computed(() => gameStore.gold)

// 稀有度样式
function rarityStyle(rarity) {
  const config = rarityConfig[rarity]
  if (!config) return {}
  return {
    background: config.gradient,
    borderColor: config.borderColor
  }
}

// 稀有度名称
function rarityName(rarity) {
  const config = rarityConfig[rarity]
  return config ? config.name : rarity
}

// 详情页头部样式
const detailHeaderStyle = computed(() => {
  if (!selectedCharData.value) return {}
  const char = selectedCharData.value
  return {
    background: `linear-gradient(135deg, ${char.colorTheme.primary}, ${char.colorTheme.secondary})`
  }
})

// 获取技能图标
function getSkillIcon(skillId) {
  const skill = skills.find(s => s.id === skillId)
  return skill ? skill.icon : '❓'
}

// 获取技能名称
function getSkillName(skillId) {
  const skill = skills.find(s => s.id === skillId)
  return skill ? skill.name : '未知技能'
}

// 获取技能描述
function getSkillDesc(skillId) {
  const skill = skills.find(s => s.id === skillId)
  return skill ? skill.description : ''
}

// 处理角色点击
function handleCharacterClick(char) {
  if (!char.unlocked) {
    // 尝试解锁
    if (gameStore.gold >= char.unlockCost) {
      if (confirm(`花费 ${char.unlockCost} 金币解锁 ${char.name}？`)) {
        gameStore.spendGold(char.unlockCost)
        characterStore.unlockCharacter(char.id)
      }
    } else {
      alert(`金币不足！需要 ${char.unlockCost} 金币`)
    }
  } else {
    // 双击查看详情
    if (selectedCharacter.value === char.id) {
      showDetailModal.value = true
      selectedCharData.value = char
    } else {
      // 选择角色
      characterStore.selectCharacter(char.id)
    }
  }
}

// 开始游戏
function startGame() {
  if (!selectedCharacter.value) return

  // 加载角色技能
  skillStore.loadCharacterSkills(selectedCharacter.value)

  // 初始化游戏
  gameStore.initGame()

  // 跳转到游戏页面
  router.push('/game')
}

// 关闭详情弹窗
function closeDetailModal() {
  showDetailModal.value = false
}
</script>

<style scoped>
.character-select {
  min-height: 100vh;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-title {
  font-size: 2.5rem;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
  margin-bottom: 10px;
}

.page-subtitle {
  font-size: 1.1rem;
  color: #a0aec0;
}

/* 角色网格 */
.character-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  flex: 1;
  margin-bottom: 80px;
}

/* 角色卡片 */
.character-card {
  position: relative;
  background: linear-gradient(145deg, #1e3a5f, #0d1f33);
  border-radius: 16px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  overflow: hidden;
}

.character-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
}

.character-card.selected {
  border-color: #ffd700;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.4);
}

.character-card.locked {
  opacity: 0.7;
  filter: grayscale(30%);
}

.character-card.locked:hover {
  opacity: 0.9;
  filter: grayscale(0%);
}

/* 稀有度样式 */
.rarity-ur {
  border-color: #00bfff;
}

.rarity-ssr {
  border-color: #ff4500;
}

.rarity-sr {
  border-color: #9400d3;
}

.rarity-r {
  border-color: #32cd32;
}

/* 锁定层 */
.card-lock {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border-radius: 14px;
}

.lock-icon {
  font-size: 3rem;
  margin-bottom: 10px;
}

.unlock-cost {
  color: #ffd700;
  font-size: 1.2rem;
  font-weight: bold;
}

/* 卡片内容 */
.card-content {
  position: relative;
}

.rarity-badge {
  position: absolute;
  top: -10px;
  right: -10px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: bold;
  color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.character-avatar {
  width: 80px;
  height: 80px;
  margin: 0 auto 15px;
  position: relative;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-emoji {
  font-size: 3rem;
}

.selected-check {
  position: absolute;
  top: -5px;
  right: -5px;
  width: 28px;
  height: 28px;
  background: #48bb78;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  animation: checkPop 0.3s ease;
}

@keyframes checkPop {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.character-name {
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  text-align: center;
  margin-bottom: 5px;
}

.character-title {
  font-size: 0.9rem;
  color: #a0aec0;
  text-align: center;
  margin-bottom: 15px;
}

.character-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-bottom: 15px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 20px;
  font-size: 0.85rem;
}

.stat-icon {
  font-size: 1rem;
}

.stat-value {
  color: #a0aec0;
}

.skills-preview {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-bottom: 10px;
}

.skill-icon {
  width: 32px;
  height: 32px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.character-level {
  text-align: center;
  color: #ffd700;
  font-size: 0.9rem;
  font-weight: bold;
}

.selected-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #ffd700, #ff8c00);
}

/* 操作栏 */
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(13, 31, 51, 0.95);
  backdrop-filter: blur(10px);
  padding: 15px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
}

.player-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.gold-display {
  font-size: 1.2rem;
  color: #ffd700;
  font-weight: bold;
}

.action-buttons {
  display: flex;
  gap: 15px;
}

.btn {
  padding: 12px 32px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.btn-start {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-start:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.btn-start:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 详情弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: linear-gradient(145deg, #1e3a5f, #0d1f33);
  border-radius: 20px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
}

.modal-close {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(90deg);
}

.character-detail {
  padding: 30px;
}

.detail-header {
  padding: 30px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.detail-avatar {
  flex-shrink: 0;
}

.avatar-large {
  font-size: 5rem;
  display: block;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
}

.detail-info {
  flex: 1;
}

.detail-name {
  font-size: 2rem;
  font-weight: bold;
  color: white;
  margin-bottom: 5px;
}

.detail-title {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 10px;
}

.detail-rarity {
  display: inline-block;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
  color: white;
}

.detail-section {
  margin-bottom: 25px;
}

.section-title {
  font-size: 1.2rem;
  color: #ffd700;
  margin-bottom: 15px;
}

.detail-background {
  color: #a0aec0;
  line-height: 1.6;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 15px;
}

.stat-card {
  background: rgba(0, 0, 0, 0.3);
  padding: 20px;
  border-radius: 12px;
  text-align: center;
}

.stat-card-icon {
  font-size: 2rem;
  display: block;
  margin-bottom: 10px;
}

.stat-card-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #ffd700;
  display: block;
  margin-bottom: 5px;
}

.stat-card-label {
  font-size: 0.85rem;
  color: #a0aec0;
}

.skills-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.skill-item {
  display: flex;
  gap: 15px;
  background: rgba(0, 0, 0, 0.3);
  padding: 15px;
  border-radius: 12px;
}

.skill-item-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.skill-item-info {
  flex: 1;
}

.skill-item-name {
  font-size: 1.1rem;
  color: white;
  margin-bottom: 5px;
}

.skill-item-desc {
  color: #a0aec0;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* 过渡动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.8);
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.8rem;
  }

  .character-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 15px;
  }

  .action-bar {
    flex-direction: column;
    gap: 15px;
    padding: 15px;
  }

  .player-info {
    width: 100%;
    justify-content: center;
  }

  .action-buttons {
    width: 100%;
  }

  .btn {
    flex: 1;
  }
}
</style>
