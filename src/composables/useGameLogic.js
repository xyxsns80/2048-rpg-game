import { ref, computed } from 'vue'

/**
 * 2048 游戏核心逻辑
 */
export function useGameLogic() {
  const board = ref([])
  const score = ref(0)
  const gold = ref(0)
  const hasWon = ref(false)

  // 初始化游戏棋盘
  function initGame() {
    board.value = Array(4).fill(null).map(() => Array(4).fill(0))
    score.value = 0
    gold.value = 0
    hasWon.value = false
    // 生成两个初始方块
    spawnTile()
    spawnTile()
  }

  // 在随机空位置生成新方块
  function spawnTile(value = null) {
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
    board.value[r][c] = value || (Math.random() < 0.9 ? 2 : 4)
    return { r, c }
  }

  // 获取所有方块及其位置
  function getAllTiles() {
    const tiles = []
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (board.value[r][c] !== 0) {
          tiles.push({ r, c, value: board.value[r][c] })
        }
      }
    }
    return tiles
  }

  // 检查是否还有有效移动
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

  // 检查游戏是否结束
  function isGameOver() {
    return !canMove()
  }

  // 核心移动逻辑
  function move(direction) {
    const oldBoard = JSON.stringify(board.value)
    let moved = false
    let mergedCells = []
    let scoreGained = 0
    let tilesMerged = 0

    // 定义移动方向
    const vectors = {
      up: { r: -1, c: 0 },
      down: { r: 1, c: 0 },
      left: { r: 0, c: -1 },
      right: { r: 0, c: 1 }
    }

    const vector = vectors[direction]

    // 根据方向决定遍历顺序
    const rows = [0, 1, 2, 3]
    const cols = [0, 1, 2, 3]

    if (direction === 'down') rows.reverse()
    if (direction === 'right') cols.reverse()

    // 跟踪本回合已合并的位置
    const mergedThisTurn = new Set()

    for (const r of rows) {
      for (const c of cols) {
        if (board.value[r][c] === 0) continue

        let newR = r
        let newC = c

        // 找到方块应该移动到的位置
        while (true) {
          const nextR = newR + vector.r
          const nextC = newC + vector.c

          // 越界检查
          if (nextR < 0 || nextR >= 4 || nextC < 0 || nextC >= 4) break

          const nextVal = board.value[nextR][nextC]

          // 遇到空格，继续移动
          if (nextVal === 0) {
            newR = nextR
            newC = nextC
            continue
          }

          // 遇到相同数值且未合并过的方块，可以合并
          const mergeKey = `${nextR},${nextC}`
          if (nextVal === board.value[r][c] && !mergedThisTurn.has(mergeKey)) {
            newR = nextR
            newC = nextC
            mergedThisTurn.add(mergeKey)
            break
          }

          // 遇到不同数值或已合并的方块，停止
          break
        }

        // 执行移动
        if (newR !== r || newC !== c) {
          const newVal = board.value[r][c]
          board.value[r][c] = 0

          // 检查是否合并
          const existingVal = board.value[newR][newC]
          if (existingVal === newVal) {
            // 合并
            const mergedValue = newVal * 2
            board.value[newR][newC] = mergedValue
            scoreGained += mergedValue
            tilesMerged++
            mergedCells.push({ r: newR, c: newC, value: mergedValue })

            // 检查胜利条件
            if (mergedValue === 2048 && !hasWon.value) {
              hasWon.value = true
            }
          } else {
            board.value[newR][newC] = newVal
          }
          moved = true
        }
      }
    }

    // 如果发生了移动，生成新方块
    if (moved) {
      const newTile = spawnTile()
      score.value += scoreGained

      // 根据合并数量计算金币奖励
      const goldReward = tilesMerged * 10
      gold.value += goldReward

      return {
        moved: true,
        newTile,
        mergedCells,
        scoreGained,
        goldReward,
        tilesMerged,
        gameOver: isGameOver()
      }
    }

    return {
      moved: false,
      mergedCells: [],
      scoreGained: 0,
      goldReward: 0,
      tilesMerged: 0,
      gameOver: false
    }
  }

  // 在指定位置设置方块值
  function setTile(r, c, value) {
    if (r >= 0 && r < 4 && c >= 0 && c < 4) {
      board.value[r][c] = value
    }
  }

  // 获取指定位置的方块值
  function getTile(r, c) {
    if (r >= 0 && r < 4 && c >= 0 && c < 4) {
      return board.value[r][c]
    }
    return 0
  }

  // 保存棋盘状态（用于时间倒流技能）
  function saveState() {
    return {
      board: JSON.parse(JSON.stringify(board.value)),
      score: score.value,
      gold: gold.value,
      hasWon: hasWon.value
    }
  }

  // 恢复棋盘状态
  function restoreState(state) {
    board.value = JSON.parse(JSON.stringify(state.board))
    score.value = state.score
    gold.value = state.gold
    hasWon.value = state.hasWon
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

  // 获取所有方块
  function getAllCells() {
    const cells = []
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        cells.push({ r, c, value: board.value[r][c] })
      }
    }
    return cells
  }

  return {
    board: computed(() => board.value),
    score: computed(() => score.value),
    gold: computed(() => gold.value),
    hasWon: computed(() => hasWon.value),
    initGame,
    spawnTile,
    move,
    setTile,
    getTile,
    getAllTiles,
    getEmptyCells,
    getAllCells,
    canMove,
    isGameOver,
    saveState,
    restoreState
  }
}
