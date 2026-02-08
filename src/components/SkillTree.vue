<template>
  <div class="skill-tree">
    <!-- 页面标题 -->
    <header class="tree-header">
      <h2 class="tree-title">技能树</h2>
      <div class="skill-points-display">
        <span class="points-label">可用技能点:</span>
        <span class="points-value">{{ skillPoints }}</span>
      </div>
    </header>

    <!-- 分支标签 -->
    <div class="branch-tabs">
      <button
        v-for="(branch, key) in skillTreeBranches"
        :key="key"
        class="branch-tab"
        :class="{ 'active': selectedBranch === key }"
        @click="selectedBranch = key"
      >
        <span class="branch-icon">{{ branch.icon }}</span>
        <span class="branch-name">{{ branch.name }}</span>
      </button>
    </div>

    <!-- 技能树内容 -->
    <div class="tree-content">
      <div
        v-for="(branch, branchKey) in skillTreeBranches"
        :key="branchKey"
        class="branch-content"
        :class="{ 'active': selectedBranch === branchKey }"
      >
        <!-- 分支描述 -->
        <div class="branch-description">
          {{ branch.description }}
        </div>

        <!-- 技能节点列表 -->
        <div class="skill-nodes">
          <div
            v-for="skillId in branch.skills"
            :key="skillId"
            class="skill-node"
            :class="{
              'locked': !isSkillAvailable(skillId),
              'available': isSkillAvailable(skillId),
              'maxed': isSkillMaxed(skillId)
            }"
          >
            <!-- 技能节点 -->
            <div class="node-connector" v-if="skillId !== branch.skills[0]"></div>

            <div class="node-content" @click="handleNodeClick(skillId)">
              <!-- 技能图标 -->
              <div class="node-icon">
                <span class="icon-emoji">{{ getSkillIcon(skillId) }}</span>

                <!-- 等级指示器 -->
                <div class="level-indicator">
                  <span class="current-level">{{ getSkillLevel(skillId) }}</span>
                  <span class="max-level">/ {{ getSkillMaxLevel(skillId) }}</span>
                </div>

                <!-- 锁定遮罩 -->
                <div v-if="!isSkillAvailable(skillId)" class="node-lock">
                  <span>🔒</span>
                </div>

                <!-- 满级指示 -->
                <div v-if="isSkillMaxed(skillId)" class="node-maxed">
                  <span>✓</span>
                </div>
              </div>

              <!-- 技能信息 -->
              <div class="node-info">
                <h4 class="node-name">{{ getSkillName(skillId) }}</h4>
                <p class="node-type" :class="getSkillType(skillId)">
                  {{ getSkillTypeText(skillId) }}
                </p>

                <!-- 技能效果描述 -->
                <div class="node-effects">
                  <div class="effect-item">
                    <span class="effect-label">当前效果:</span>
                    <span class="effect-value">{{ getSkillCurrentEffect(skillId) }}</span>
                  </div>
                  <div v-if="!isSkillMaxed(skillId)" class="effect-item next">
                    <span class="effect-label">下一级:</span>
                    <span class="effect-value">{{ getSkillNextEffect(skillId) }}</span>
                  </div>
                </div>

                <!-- 升级消耗 -->
                <div v-if="!isSkillMaxed(skillId)" class="upgrade-cost">
                  <span class="cost-item">
                    <span class="cost-icon">⭐</span>
                    <span class="cost-value">{{ getUpgradeCost(skillId) }}</span>
                  </span>
                </div>
              </div>

              <!-- 升级按钮 -->
              <button
                v-if="!isSkillMaxed(skillId)"
                class="upgrade-btn"
                :class="{ 'disabled': !canUpgrade(skillId) }"
                :disabled="!canUpgrade(skillId)"
                @click.stop="upgradeSkill(skillId)"
              >
                {{ canUpgrade(skillId) ? '升级' : '点数不足' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="tree-actions">
      <button @click="goBack" class="btn btn-back">
        返回游戏
      </button>
    </div>

    <!-- 升级成功提示 -->
    <Transition name="fade">
      <div v-if="showUpgradeSuccess" class="upgrade-success">
        <span class="success-icon">✨</span>
        <span class="success-text">{{ upgradeMessage }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSkillStore } from '@/stores/skill'
import { useGameStore } from '@/stores/game'
import { useCharacterStore } from '@/stores/character'
import { skills } from '@/data/skills'
import { skillTreeBranches } from '@/data/skills'

const router = useRouter()
const skillStore = useSkillStore()
const gameStore = useGameStore()
const characterStore = useCharacterStore()

const selectedBranch = ref('offense')
const showUpgradeSuccess = ref(false)
const upgradeMessage = ref('')

const skillPoints = computed(() => skillStore.skillPoints)

// 获取技能基本信息
function getSkill(skillId) {
  return skills.find(s => s.id === skillId)
}

// 获取技能图标
function getSkillIcon(skillId) {
  const skill = getSkill(skillId)
  return skill ? skill.icon : '❓'
}

// 获取技能名称
function getSkillName(skillId) {
  const skill = getSkill(skillId)
  return skill ? skill.name : '未知技能'
}

// 获取技能类型
function getSkillType(skillId) {
  const skill = getSkill(skillId)
  return skill ? skill.type : 'unknown'
}

// 获取技能类型文本
function getSkillTypeText(skillId) {
  const type = getSkillType(skillId)
  const types = {
    active: '主动技能',
    passive: '被动技能'
  }
  return types[type] || type
}

// 获取技能等级
function getSkillLevel(skillId) {
  return skillStore.skillLevels[skillId] || 1
}

// 获取技能最大等级
function getSkillMaxLevel(skillId) {
  const skill = getSkill(skillId)
  return skill ? skill.maxLevel : 5
}

// 检查技能是否已满级
function isSkillMaxed(skillId) {
  return getSkillLevel(skillId) >= getSkillMaxLevel(skillId)
}

// 检查技能是否可用（已解锁）
function isSkillAvailable(skillId) {
  // 这里简化处理，假设所有技能都可用
  // 实际可以根据技能树的前置条件来判断
  return true
}

// 检查是否可以升级
function canUpgrade(skillId) {
  const cost = getUpgradeCost(skillId)
  return skillPoints.value >= cost && !isSkillMaxed(skillId)
}

// 获取升级消耗
function getUpgradeCost(skillId) {
  return skillStore.getUpgradeCost(skillId)
}

// 获取技能当前效果
function getSkillCurrentEffect(skillId) {
  const skill = getSkill(skillId)
  if (!skill) return ''

  const level = getSkillLevel(skillId)
  const effect = skillStore.getSkillInfo(skillId)?.currentEffect

  if (skill.effectType === 'area') {
    return `${effect.radius + 1}x${effect.radius + 1} 区域`
  } else if (skill.effectType === 'buff') {
    return `x${effect.multiplier} 分数`
  } else if (skill.effectType === 'merge') {
    return `合并 ${effect.mergeCount} 对`
  } else if (skill.effectType === 'enhance') {
    if (skillId === 'critical_strike') {
      return `x${effect.multiplier} 伤害`
    } else if (skillId === 'revive') {
      return `4 → ${effect.newValue}`
    }
    return `+${effect.valueIncrease}`
  } else if (skill.effectType === 'remove') {
    return `移除 ${effect.removeCount} 个`
  } else if (skill.effectType === 'utility') {
    if (skillId === 'time_rewind') {
      return `回退 ${effect.rewindTurns} 步`
    } else if (skillId === 'time_accelerate') {
      return `+${effect.extraMoves} 步`
    } else if (skillId === 'divine_shield') {
      return `持续 ${effect.protectDuration} 回合`
    }
  } else if (skill.effectType === 'passive') {
    if (skillId === 'passion_fire') {
      return `+${effect.energyBonus} 能量/合并`
    } else if (skillId === 'frozen_heart') {
      return `${Math.round(effect.doubleMergeChance * 100)}% 概率双倍`
    } else if (skillId === 'eternal') {
      return `+${effect.autoRegen} 能量/回合`
    } else if (skillId === 'guardian') {
      return `生成 ${effect.spawnValue}`
    } else if (skillId === 'greed') {
      return `+${effect.goldPerMove} 金币/步`
    } else if (skillId === 'life_light') {
      return `+${effect.energyPerMove} 能量/步`
    }
  }

  return ''
}

// 获取技能下一级效果
function getSkillNextEffect(skillId) {
  const skill = getSkill(skillId)
  if (!skill || isSkillMaxed(skillId)) return ''

  const nextLevel = getSkillLevel(skillId) + 1
  const nextEffect = skill.baseEffect

  if (skill.effectGrowth) {
    Object.keys(skill.effectGrowth).forEach(key => {
      nextEffect[key] = skill.baseEffect[key] + (nextLevel - 1) * skill.effectGrowth[key]
    })
  }

  // 简化显示，返回升级提示
  return '升级后提升'
}

// 处理节点点击
function handleNodeClick(skillId) {
  if (canUpgrade(skillId)) {
    upgradeSkill(skillId)
  }
}

// 升级技能
function upgradeSkill(skillId) {
  const result = skillStore.upgradeSkill(skillId)

  if (result.success) {
    showUpgradeSuccess.value = true
    upgradeMessage.value = `${getSkillName(skillId)} 升级成功！`

    setTimeout(() => {
      showUpgradeSuccess.value = false
    }, 2000)
  } else {
    alert(result.message)
  }
}

// 返回游戏
function goBack() {
  router.back()
}
</script>

<style scoped>
.skill-tree {
  min-height: 100vh;
  background: linear-gradient(180deg, #0d1f33 0%, #1a1a2e 100%);
  padding: 20px;
  display: flex;
  flex-direction: column;
}

/* 页面标题 */
.tree-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.tree-title {
  font-size: 1.8rem;
  font-weight: bold;
  color: #ffd700;
}

.skill-points-display {
  background: linear-gradient(135deg, #667eea, #764ba2);
  padding: 8px 16px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.points-label {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.9rem;
}

.points-value {
  color: #ffd700;
  font-size: 1.2rem;
  font-weight: bold;
}

/* 分支标签 */
.branch-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  overflow-x: auto;
  padding-bottom: 5px;
}

.branch-tab {
  background: rgba(30, 58, 95, 0.8);
  border: 2px solid rgba(100, 150, 200, 0.2);
  border-radius: 12px;
  padding: 12px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.branch-tab:hover {
  background: rgba(30, 58, 95, 1);
  border-color: rgba(100, 150, 200, 0.4);
}

.branch-tab.active {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-color: #ffd700;
}

.branch-icon {
  font-size: 1.5rem;
}

.branch-name {
  color: white;
  font-weight: 600;
}

/* 技能树内容 */
.tree-content {
  flex: 1;
  position: relative;
}

.branch-content {
  display: none;
}

.branch-content.active {
  display: block;
}

.branch-description {
  background: rgba(0, 0, 0, 0.3);
  padding: 15px;
  border-radius: 10px;
  color: #a0aec0;
  text-align: center;
  margin-bottom: 20px;
}

/* 技能节点 */
.skill-nodes {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.skill-node {
  position: relative;
}

.node-connector {
  position: absolute;
  top: -20px;
  left: 40px;
  width: 2px;
  height: 20px;
  background: linear-gradient(180deg, rgba(100, 150, 200, 0.3), rgba(100, 150, 200, 0.6));
}

.node-content {
  display: flex;
  gap: 15px;
  background: linear-gradient(145deg, #1e3a5f, #0d1f33);
  border-radius: 16px;
  padding: 20px;
  border: 2px solid rgba(100, 150, 200, 0.2);
  cursor: pointer;
  transition: all 0.3s ease;
}

.node-content:hover {
  border-color: rgba(100, 150, 200, 0.5);
  transform: translateX(5px);
}

.skill-node.locked .node-content {
  opacity: 0.6;
  cursor: not-allowed;
}

.skill-node.available .node-content {
  border-color: rgba(102, 126, 234, 0.5);
}

.skill-node.maxed .node-content {
  border-color: #48bb78;
  box-shadow: 0 0 15px rgba(72, 187, 120, 0.3);
}

/* 节点图标 */
.node-icon {
  width: 80px;
  height: 80px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-shrink: 0;
}

.icon-emoji {
  font-size: 3rem;
}

.level-indicator {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  background: #0d1f33;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.75rem;
  display: flex;
  gap: 2px;
}

.current-level {
  color: #ffd700;
  font-weight: bold;
}

.max-level {
  color: #a0aec0;
}

.node-lock {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
}

.node-maxed {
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
}

/* 节点信息 */
.node-info {
  flex: 1;
}

.node-name {
  font-size: 1.2rem;
  color: white;
  margin-bottom: 5px;
}

.node-type {
  font-size: 0.85rem;
  padding: 2px 8px;
  border-radius: 4px;
  display: inline-block;
  margin-bottom: 10px;
}

.node-type.active {
  background: rgba(102, 126, 234, 0.3);
  color: #667eea;
}

.node-type.passive {
  background: rgba(72, 187, 120, 0.3);
  color: #48bb78;
}

.node-effects {
  margin-bottom: 10px;
}

.effect-item {
  display: flex;
  gap: 8px;
  font-size: 0.9rem;
  margin-bottom: 5px;
}

.effect-item.next {
  color: #68d391;
}

.effect-label {
  color: #a0aec0;
}

.effect-value {
  color: white;
  font-weight: 600;
}

.upgrade-cost {
  display: flex;
  gap: 10px;
}

.cost-item {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(0, 0, 0, 0.3);
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 0.85rem;
}

.cost-icon {
  font-size: 1rem;
}

.cost-value {
  color: #ffd700;
  font-weight: bold;
}

/* 升级按钮 */
.upgrade-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #48bb78, #38a169);
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  align-self: center;
}

.upgrade-btn:hover:not(.disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(72, 187, 120, 0.4);
}

.upgrade-btn.disabled {
  background: rgba(100, 100, 100, 0.5);
  cursor: not-allowed;
}

/* 底部操作栏 */
.tree-actions {
  margin-top: 20px;
  display: flex;
  justify-content: center;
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

.btn-back {
  background: linear-gradient(135deg, #4a5568, #2d3748);
  color: white;
  box-shadow: 0 4px 15px rgba(74, 85, 104, 0.4);
}

.btn-back:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(74, 85, 104, 0.6);
}

/* 升级成功提示 */
.upgrade-success {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(135deg, #48bb78, #38a169);
  padding: 20px 40px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

.success-icon {
  font-size: 2rem;
}

.success-text {
  color: white;
  font-size: 1.2rem;
  font-weight: bold;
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

@media (max-width: 768px) {
  .tree-header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }

  .node-content {
    flex-direction: column;
  }

  .node-icon {
    width: 60px;
    height: 60px;
  }

  .icon-emoji {
    font-size: 2rem;
  }
}
</style>
