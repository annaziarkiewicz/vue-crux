import { computed, ref, type Ref } from 'vue'

import { useCruxCollision } from '@/composables/useCruxCollision'
import { useCruxMap } from '@/composables/useCruxMap'
import { useCruxMovement } from '@/composables/useCruxMovement'

import type { PlacedTile, Tile } from '@/types/crux'

type GameResult = 'lost' | 'won' | null

export const useCruxGame = (
	paused: Ref<boolean>,
	round: Ref<number>
) => {
	const {
		cols,
		initMap,
		isFull,
		placeTile,
		rows,
		tiles
	} = useCruxMap()

	const {
		canPlace,
		getMatches,
		hasPossibleMoves
	} = useCruxCollision()

	const {
		createTiles,
		rotateRight
	} = useCruxMovement()

	const activeIndex = ref(0)
	const nextTiles = ref<Tile[]>([])
	const score = ref(0)
	const winner = ref<GameResult>(null)

	const colorCount = computed(() => {
		if (round.value <= 1) return 3
		if (round.value === 2) return 4

		return 5
	})

	const scoreValues: Record<number, number> = {
		1: 1,
		2: 3,
		3: 10,
		4: 30
	}

	const getScoreValue = (matches: number) => {
		return (scoreValues[matches] || 0) * round.value
	}

	const addScore = (scoreValue: number) => {
		score.value += scoreValue
	}

	const addRoundBonus = () => {
		score.value += round.value * 50
	}

	const replaceActiveTile = () => {
		nextTiles.value[activeIndex.value] = createTiles(1, colorCount.value)[0]
	}

	const checkLose = () => {
		return nextTiles.value.every(tile => {
			return !hasPossibleMoves(tile, tiles.value, cols, rows)
		})
	}

	const finishGame = (result: GameResult) => {
		if (result === null) return false

		if (result === 'won') {
			addRoundBonus()
		}

		winner.value = result

		return true
	}

	const evaluateEnd = () => {
		if (isFull()) {
			return finishGame('won')
		}

		if (checkLose()) {
			return finishGame('lost')
		}

		return false
	}

	const selectTile = (index: number) => {
		if (paused.value) return
		if (!nextTiles.value[index]) return

		activeIndex.value = index
	}

	const rotateTile = (index: number) => {
		if (paused.value) return

		const tile = nextTiles.value[index]
		if (!tile) return

		nextTiles.value[index] = rotateRight(tile)
	}

	const handlePlayerClick = (index: number) => {
		if (paused.value) return
		if (winner.value !== null) return

		const tile = nextTiles.value[activeIndex.value]
		if (!tile) return
		if (!canPlace(index, tile, tiles.value, cols, rows)) return

		const matches = getMatches(index, tile, tiles.value, cols, rows)
		const scoreValue = getScoreValue(matches)

		const placedTile: PlacedTile = {
			edges: [...tile.edges],
			rotation: tile.rotation,
			score: scoreValue
		}

		if (!placeTile(index, placedTile)) return

		addScore(scoreValue)
		replaceActiveTile()
		evaluateEnd()
	}

	const initGame = () => {
		initMap()

		activeIndex.value = 0
		nextTiles.value = createTiles(colorCount.value, colorCount.value)
		winner.value = null
	}

	const resetGame = () => {
		score.value = 0
		initGame()
	}

	initGame()

	return {
		activeIndex,
		cols,
		handlePlayerClick,
		initGame,
		nextTiles,
		resetGame,
		rows,
		rotateTile,
		score,
		selectTile,
		tiles,
		winner
	}
}