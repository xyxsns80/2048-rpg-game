<template>
  <div
    class="tile"
    :class="[
      `tile-${value}`,
      {
        'tile-new': isNew,
        'tile-merged': isMerged,
        'tile-protected': isProtected
      }
    ]"
    :style="tileStyle"
  >
    <span class="tile-value">{{ displayValue }}</span>

    <!-- 保护效果 -->
    <div v-if="isProtected" class="protection-shield">
      <span class="shield-icon">🛡️</span>
    </div>

    <!-- 合并特效 -->
    <div v-if="isMerged" class="merge-effect"></div>

    <!-- 新方块特效 -->
    <div v-if="isNew" class="spawn-effect"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: Number,
    required: true
  },
  row: {
    type: Number,
    default: 0
  },
  col: {
    type: Number,
    default: 0
  },
  isNew: {
    type: Boolean,
    default: false
  },
  isMerged: {
    type: Boolean,
    default: false
  },
  isProtected: {
    type: Boolean,
    default: false
  }
})

const displayValue = computed(() => {
  return props.value >= 10000 ? `${Math.floor(props.value / 1000)}k` : props.value
})

const tileStyle = computed(() => {
  // 根据数值计算颜色
  const colors = {
    2: '#eee4da',
    4: '#ede0c8',
    8: '#f2b179',
    16: '#f59563',
    32: '#f67c5f',
    64: '#f65e3b',
    128: '#edcf72',
    256: '#edcc61',
    512: '#edc850',
    1024: '#edc53f',
    2048: '#edc22e',
    4096: '#3c3a32',
    8192: '#3c3a32'
  }

  const fontSize = props.value >= 1000 ? '28px' : props.value >= 100 ? '36px' : '44px'

  return {
    '--tile-color': colors[props.value] || colors[8192],
    '--font-size': fontSize
  }
})
</script>

<style scoped>
.tile {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  font-weight: bold;
  font-size: var(--font-size);
  color: #776e65;
  background: var(--tile-color);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.15s ease;
  user-select: none;
}

/* 数值颜色适配 */
.tile-128,
.tile-256,
.tile-512,
.tile-1024,
.tile-2048 {
  color: #f9f6f2;
}

.tile-4096,
.tile-8192 {
  color: #f9f6f2;
  background: linear-gradient(135deg, #ffd700, #ff8c00);
  animation: shimmer 2s infinite;
}

/* 新方块动画 */
.tile-new {
  animation: popIn 0.2s ease-out;
}

@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

/* 合并动画 */
.tile-merged {
  animation: mergePop 0.2s ease-out;
}

@keyframes mergePop {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
    box-shadow: 0 0 30px rgba(255, 215, 0, 0.6);
  }
  100% {
    transform: scale(1);
  }
}

/* 闪光效果 */
@keyframes shimmer {
  0%, 100% {
    filter: brightness(1);
  }
  50% {
    filter: brightness(1.3);
  }
}

/* 保护效果 */
.protection-shield {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #ffd700, #ffaa00);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(255, 215, 0, 0.5);
  animation: shieldPulse 1.5s ease-in-out infinite;
  z-index: 10;
}

.shield-icon {
  font-size: 14px;
}

@keyframes shieldPulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 2px 8px rgba(255, 215, 0, 0.5);
  }
  50% {
    transform: scale(1.1);
    box-shadow: 0 4px 15px rgba(255, 215, 0, 0.8);
  }
}

/* 合并特效 */
.merge-effect {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 120%;
  height: 120%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 215, 0, 0.4) 0%, transparent 70%);
  animation: mergeBurst 0.4s ease-out forwards;
  pointer-events: none;
}

@keyframes mergeBurst {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(0.5);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.5);
  }
}

/* 生成特效 */
.spawn-effect {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  border-radius: 8px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 70%);
  animation: spawnBurst 0.3s ease-out forwards;
  pointer-events: none;
}

@keyframes spawnBurst {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(0.3);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1);
  }
}

/* 高数值方块特殊效果 */
.tile-2048,
.tile-4096,
.tile-8192 {
  position: relative;
  overflow: visible;
}

.tile-2048::before,
.tile-4096::before,
.tile-8192::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(45deg, #ff0000, #ff7300, #fffb00, #48ff00, #00ffd5, #002bff, #7a00ff, #ff00c8, #ff0000);
  background-size: 400%;
  border-radius: 10px;
  z-index: -1;
  animation: glowing 20s linear infinite;
  filter: blur(3px);
  opacity: 0.7;
}

@keyframes glowing {
  0% {
    background-position: 0 0;
  }
  50% {
    background-position: 400% 0;
  }
  100% {
    background-position: 0 0;
  }
}

/* 悬停效果 */
.tile:hover {
  transform: scale(1.05);
  z-index: 5;
  cursor: pointer;
}

/* 响应式 */
@media (max-width: 480px) {
  .tile {
    font-size: 28px;
  }

  .protection-shield {
    width: 24px;
    height: 24px;
    top: -6px;
    right: -6px;
  }

  .shield-icon {
    font-size: 12px;
  }
}
</style>
