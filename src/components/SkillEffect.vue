<template>
  <Teleport to="body">
    <Transition name="effect">
      <div
        v-if="effects.length > 0"
        class="skill-effect-container"
      >
        <div
          v-for="effect in effects"
          :key="effect.id"
          class="skill-effect"
          :class="`effect-${effect.type}`"
          :style="effectStyle(effect)"
        >
          <!-- 技能图标 -->
          <div class="effect-icon">
            <span class="icon-emoji">{{ effect.icon }}</span>
          </div>

          <!-- 技能名称 -->
          <div class="effect-name">{{ effect.name }}</div>

          <!-- 效果描述 -->
          <div v-if="effect.description" class="effect-description">
            {{ effect.description }}
          </div>

          <!-- 粒子效果 -->
          <div v-if="effect.particles" class="particles">
            <div
              v-for="i in effect.particles"
              :key="i"
              class="particle"
              :style="particleStyle(i)"
            ></div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'

const effects = ref([])

// 添加技能效果
function showEffect(effect) {
  const effectData = {
    id: Date.now() + Math.random(),
    type: effect.type || 'default',
    icon: effect.icon || '✨',
    name: effect.name || '技能释放',
    description: effect.description || '',
    duration: effect.duration || 1000,
    particles: effect.particles || 12,
    color: effect.color || '#667eea'
  }

  effects.value.push(effectData)

  setTimeout(() => {
    removeEffect(effectData.id)
  }, effectData.duration)
}

// 移除效果
function removeEffect(id) {
  effects.value = effects.value.filter(e => e.id !== id)
}

// 效果样式
function effectStyle(effect) {
  return {
    '--effect-color': effect.color,
    '--effect-duration': effect.duration + 'ms'
  }
}

// 粒子样式
function particleStyle(index) {
  const angle = (index / 12) * 360
  return {
    '--particle-angle': angle + 'deg',
    '--particle-delay': (index * 0.05) + 's'
  }
}

// 暴露方法
defineExpose({
  showEffect
})
</script>

<style scoped>
.skill-effect-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.skill-effect {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  animation: effectAppear var(--effect-duration) ease-out forwards;
}

@keyframes effectAppear {
  0% {
    opacity: 0;
    transform: scale(0.5);
  }
  20% {
    opacity: 1;
    transform: scale(1.2);
  }
  100% {
    opacity: 0;
    transform: scale(1);
  }
}

/* 效果图标 */
.effect-icon {
  width: 120px;
  height: 120px;
  background: radial-gradient(circle, var(--effect-color), transparent);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: iconPulse 0.5s ease-in-out infinite;
}

@keyframes iconPulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 30px var(--effect-color);
  }
  50% {
    transform: scale(1.1);
    box-shadow: 0 0 50px var(--effect-color);
  }
}

.icon-emoji {
  font-size: 4rem;
  filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.5));
}

/* 效果名称 */
.effect-name {
  margin-top: 20px;
  font-size: 2rem;
  font-weight: bold;
  color: white;
  text-shadow: 0 0 20px var(--effect-color);
  animation: textGlow 0.5s ease-in-out infinite;
}

@keyframes textGlow {
  0%, 100% {
    text-shadow: 0 0 20px var(--effect-color);
  }
  50% {
    text-shadow: 0 0 40px var(--effect-color), 0 0 60px var(--effect-color);
  }
}

/* 效果描述 */
.effect-description {
  margin-top: 10px;
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.8);
  text-align: center;
  max-width: 400px;
}

/* 粒子效果 */
.particles {
  position: absolute;
  width: 200px;
  height: 200px;
  animation: particlesRotate 2s linear infinite;
}

@keyframes particlesRotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.particle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  background: var(--effect-color);
  border-radius: 50%;
  transform-origin: -100px 0;
  animation: particleBurst 1s ease-out forwards;
  animation-delay: var(--particle-delay);
}

@keyframes particleBurst {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(var(--particle-angle)) translateX(0);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) rotate(var(--particle-angle)) translateX(100px);
  }
}

/* 不同类型的效果 */
.effect-fireball {
  --effect-color: #ff4500;
}

.effect-fireball .effect-icon {
  background: radial-gradient(circle, #ff4500, #ff8c00, transparent);
  animation: fireballPulse 0.3s ease-in-out infinite;
}

@keyframes fireballPulse {
  0%, 100% {
    transform: scale(1) rotate(0deg);
  }
  50% {
    transform: scale(1.15) rotate(180deg);
  }
}

.effect-freeze {
  --effect-color: #00bfff;
}

.effect-freeze .effect-icon {
  background: radial-gradient(circle, #00bfff, #87ceeb, transparent);
  animation: freezePulse 1s ease-in-out infinite;
}

@keyframes freezePulse {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1);
  }
  50% {
    transform: scale(1.1);
    filter: brightness(1.5);
  }
}

.effect-heal {
  --effect-color: #48bb78;
}

.effect-heal .effect-icon {
  background: radial-gradient(circle, #48bb78, #68d391, transparent);
  animation: healPulse 0.8s ease-in-out infinite;
}

@keyframes healPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}

.effect-shield {
  --effect-color: #ffd700;
}

.effect-shield .effect-icon {
  background: radial-gradient(circle, #ffd700, #ffec8b, transparent);
  animation: shieldPulse 1.2s ease-in-out infinite;
}

@keyframes shieldPulse {
  0%, 100% {
    box-shadow: 0 0 30px #ffd700;
  }
  50% {
    box-shadow: 0 0 50px #ffd700, 0 0 80px #ffd700;
  }
}

.effect-time {
  --effect-color: #9932cc;
}

.effect-time .effect-icon {
  background: radial-gradient(circle, #9932cc, #ba55d3, transparent);
  animation: timePulse 0.6s ease-in-out infinite;
}

@keyframes timePulse {
  0%, 100% {
    transform: scale(1) rotate(0deg);
  }
  50% {
    transform: scale(1.1) rotate(180deg);
  }
}

/* 过渡动画 */
.effect-enter-active {
  transition: all 0.3s ease;
}

.effect-leave-active {
  transition: all 0.5s ease;
}

.effect-enter-from {
  opacity: 0;
}

.effect-leave-to {
  opacity: 0;
}
</style>
