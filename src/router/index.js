import { createRouter, createWebHistory } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { useCharacterStore } from '@/stores/character'

const routes = [
  {
    path: '/',
    redirect: '/character-select'
  },
  {
    path: '/character-select',
    name: 'CharacterSelect',
    component: () => import('@/components/CharacterSelect.vue'),
    meta: { title: '选择角色' }
  },
  {
    path: '/game',
    name: 'Game',
    component: () => import('@/views/GameView.vue'),
    meta: { title: '2048 RPG' }
  },
  {
    path: '/skill-tree',
    name: 'SkillTree',
    component: () => import('@/components/SkillTree.vue'),
    meta: { title: '技能树' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 2048 RPG`
  }

  // 检查是否需要角色
  if (to.path === '/game' || to.path === '/skill-tree') {
    const characterStore = useCharacterStore()
    if (!characterStore.selectedCharacter) {
      next('/character-select')
      return
    }
  }

  next()
})

export default router
