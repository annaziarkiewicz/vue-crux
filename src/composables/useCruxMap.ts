import { ref } from 'vue'

import type { PlacedTile } from '@/types/crux'

export const useCruxMap = () => {
	const cols = 7
	const rows = 7

	const tiles = ref<(PlacedTile | null)[]>([])

	const initMap = () => {
		tiles.value = Array.from({ length: cols * rows }, () => null)
	}

	const isFull = () => {
		return tiles.value.every(tile => tile !== null)
	}

	const placeTile = (index: number, tile: PlacedTile) => {
		if (tiles.value[index]) return false

		tiles.value[index] = {
			edges: [...tile.edges],
			rotation: tile.rotation,
			score: tile.score
		}

		return true
	}

	initMap()

	return {
		cols,
		initMap,
		isFull,
		placeTile,
		rows,
		tiles
	}
}