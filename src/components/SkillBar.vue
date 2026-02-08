<template>
  <div class="skill-bar">
    <!-- 技能列表 -->
    <div class="skills-container">
      <div
        v-for="skill in availableActiveSkills"
        :key="skill.id"
        class="skill-button"
        :class="{
          'on-cooldown': skill.isOnCooldown,
          'insufficient-energy': skill.currentCost > currentEnergy,
          'casting': castingSkillId === skill.id,
          'has-target': needsTarget && selectedTarget
        }"
        :title="skillTooltip(skill)"
        @click="handleSkillClick(skill)"
      >
        <!-- 技能图标 -->
        <div class="skill-icon">
          <span class="skill-emoji">{{ skill.icon }}</span>

          <!-- 冷却遮罩 -->
          <div
            v-if="skill.isOnCooldown"
            class="cooldown-overlay"
            :style="{ height: cooldownHeight(skill) }"
          >
            <span class="cooldown-text">{{ skill.cooldownRemaining }}</span>
          </div>
        </div>

        <!-- 技能快捷键 -->
        <div class="skill-key">{{ skillKey(skill) }}</div>

        <!-- 能量消耗 -->
        <div class="skill-cost" :class="{ 'cost-affordable': skill.currentCost <= currentEnergy }">
          ⚡ {{ skill.currentCost }}
        </div>

        <!-- 释放动画 -->
        <div v-if="castingSkillId === skill.id" class="casting-animation"></div>
      </div>
    </div>

    <!-- 目标选择提示 -->
    <Transition name="fade">
      <div v-if="needsTarget" class="target-prompt">
        请选择目标位置...
      </div>
    </Transition>

    <!-- 技能效果提示 -->
    <Transition name="slide-up">
      <div v-if="skillMessage" class="skill-message" :class="messageType">
        {{ skillMessage }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useGameStore } from '@/stores/game'
import { useSkillStore } from '@/stores/skill'
import { useSkillSystem } from '@/composables/useSkillSystem'

const gameStore = useGameStore()
const skillStore = useSkillStore()
const { castSkill, selectedPosition, clearTargetSelection } = useSkillSystem()

const castingSkillId = ref(null)
const skillMessage = ref('')
const messageType = ref('success')
const needsTarget = ref(false)

const availableActiveSkills = computed(() => skillStore.availableActiveSkills)
const currentEnergy = computed(() => gameStore.energy)

// 计算冷却高度
function cooldownHeight(skill) {
  const percent = (skill.cooldownRemaining / skill.cooldown) * 100
  return `${percent}%`
}

// 获取技能快捷键
function skillKey(skill) {
  const index = availableActiveSkills.value.findIndex(s => s.id === skill.id)
  return index + 1
}

// 获取技能提示
function skillTooltip(skill) {
  let tooltip = `${skill.name}\n${skill.description}\n`
  tooltip += `消耗: ${skill.currentCost} 能量\n`
  tooltip += `冷却: ${skill.cooldown} 回合\n`
  tooltip += `等级: ${skill.level}/${skill.maxLevel}`
  return tooltip
}

// 显示技能消息
function showSkillMessage(message, type = 'success') {
  skillMessage.value = message
  messageType.value = type
  setTimeout(() => {
    skillMessage.value = ''
  }, 2000)
}

// 检查技能是否需要目标
function checkSkillNeedsTarget(skill) {
  const needsTargetSkills = ['fireball', 'divine_shield', 'critical_strike', 'revive']
  return needsTargetSkills.includes(skill.id)
}

// 处理技能点击
function handleSkillClick(skill) {
  // 如果技能正在冷却或能量不足，不执行
  if (skill.isOnCooldown) {
    showSkillMessage('技能冷却中', 'error')
    return
  }

  if (skill.currentCost > currentEnergy.value) {
    showSkillMessage('能量不足', 'error')
    return
  }

  // 检查是否需要选择目标
  if (checkSkillNeedsTarget(skill)) {
    if (selectedPosition.value === null) {
      needsTarget.value = true
      showSkillMessage('请选择目标位置', 'info')
      return
    }
  }

  // 设置正在释放的技能
  castingSkillId.value = skill.id
  needsTarget.value = false

  // 释放技能
  const result = castSkill(skill.id, {
    targetPosition: selectedPosition.value
  })

  // 清除目标选择
  clearTargetSelection()

  // 显示结果消息
  if (result.success) {
    showSkillMessage(result.message, 'success')
  } else {
    showSkillMessage(result.message, 'error')
  }

  // 延迟清除释放状态
  setTimeout(() => {
    castingSkillId.value = null
  }, 500)
}

// 暴露方法供父组件调用
defineExpose({
  handleSkillClick,
  showSkillMessage
})
</script>

<style scoped>
.skill-bar {
  position: relative;
  background: linear-gradient(180deg, rgba(13, 31, 51, 0.95), rgba(30, 58, 95, 0.95));
  border-radius: 16px 16px 0 0;
  padding: 20px;
  border: 2px solid rgba(100, 150, 200, 0.2);
  border-bottom: none;
}

.skills-container {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.skill-button {
  position: relative;
  width: 80px;
  height: 90px;
  background: linear-gradient(145deg, #1e3a5f, #0d1f33);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid rgba(100, 150, 200, 0.3);
  overflow: hidden;
}

.skill-button:hover:not(.on-cooldown):not(.insufficient-energy) {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(100, 150, 200, 0.4);
  border-color: rgba(100, 150, 200, 0.6);
}

.skill-button.on-cooldown {
  opacity: 0.6;
  cursor: not-allowed;
  filter: grayscale(50%);
}

.skill-button.insufficient-energy {
  opacity: 0.8;
  cursor: not-allowed;
}

.skill-button.casting {
  animation: castPulse 0.5s ease;
}

@keyframes castPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.7);
  }
  50% {
    box-shadow: 0 0 0 15px rgba(102, 126, 234, 0);
  }
}

.skill-icon {
  width: 50px;
  height: 50px;
  margin: 8px auto 0;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.skill-emoji {
  font-size: 1.8rem;
  z-index: 2;
}

/* 冷却遮罩 */
.cooldown-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.7);
  transition: height 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cooldown-text {
  color: white;
  font-size: 1rem;
  font-weight: bold;
}

/* 技能快捷键 */
.skill-key {
  position: absolute;
  top: 2px;
  left: 4px;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a0aec0;
  font-size: 0.75rem;
  font-weight: bold;
}

/* 能量消耗 */
.skill-cost {
  margin-top: 5px;
  text-align: center;
  font-size: 0.75rem;
  color: #fc8181;
  font-weight: 600;
}

.skill-cost.cost-affordable {
  color: #68d391;
}

/* 释放动画 */
.casting-animation {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle, rgba(102, 126, 234, 0.5) 0%, transparent 70%);
  animation: castBurst 0.5s ease-out forwards;
  pointer-events: none;
}

@keyframes castBurst {
  0% {
    opacity: 1;
    transform: scale(0.8);
  }
  100% {
    opacity: 0;
    transform: scale(1.5);
  }
}

/* 目标选择提示 */
.target-prompt {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.8);
  color: #ffd700;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 0.9rem;
  white-space: nowrap;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.8;
  }
  50% {
    opacity: 1;
  }
}

/* 技能消息提示 */
.skill-message {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 10px;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
}

.skill-message.success {
  background: rgba(72, 187, 120, 0.9);
  color: white;
}

.skill-message.error {
  background: rgba(245, 101, 101, 0.9);
  color: white;
}

.skill-message.info {
  background: rgba(66, 153, 225, 0.9);
  color: white;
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

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
}

@media (max-width: 480px) {
  .skill-button {
    width: 65px;
    height: 75px;
  }

  .skill-icon {
    width: 40px;
    height: 40px;
  }

  .skill-emoji {
    font-size: 1.5rem;
  }

  .skill-cost {
    font-size: 0.65rem;
  }
}
</style>
