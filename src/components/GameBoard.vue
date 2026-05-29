<template>
	<div class="az-board">
		<template v-for="(tile, index) in game.tiles.value" :key="index">
			<GameTile
				v-if="tile"
				class="az-board__tile"
				:edges="tile.edges"
				:rotation="tile.rotation"
				:score="tile.score"
			/>

			<div
				v-else
				class="az-board__tile az-board__tile--empty"
				@click="game.handlePlayerClick(index)"
			/>
		</template>

		<slot />
	</div>
</template>

<script lang="ts" setup>
import { computed, ref, toRef, watch } from 'vue'

import GameTile from '@/components/GameTile.vue'

import { useCruxGame } from '@/composables/useCruxGame'

const props = defineProps<{
	colorCount: number
	paused: boolean
	round: number
}>()

const emit = defineEmits<{
	(e: 'lost'): void
	(e: 'score', value: number): void
	(e: 'won'): void
}>()

const game = useCruxGame(
	toRef(props, 'colorCount'),
	toRef(props, 'paused'),
	toRef(props, 'round')
)
const resultEmitted = ref(false)

const activeIndex = computed(() => game.activeIndex.value)
const nextTiles = computed(() => game.nextTiles.value)

const emitGameResult = () => {
	if (resultEmitted.value) return

	if (game.winner.value === 'won') {
		resultEmitted.value = true
		emit('won')
		return
	}

	if (game.winner.value === 'lost') {
		resultEmitted.value = true
		emit('lost')
	}
}

watch(game.score, () => {
	emit('score', game.score.value)
}, { immediate: true })

watch(game.winner, () => {
	emitGameResult()
})

defineExpose({
	activeIndex,
	nextTiles,
	rotateTile: game.rotateTile,
	selectTile: game.selectTile
})
</script>

<style lang="scss" scoped>
.az-board {
	width: 574px;
	height: 574px;
	display: grid;
	grid-template-columns: repeat(7, 82px);
	grid-template-rows: repeat(7, 82px);
	overflow: hidden;
	background:
		repeating-linear-gradient(
			to right,
			transparent 0,
			transparent 28px,
			$color-milk-200 28px,
			$color-milk-200 54px,
			transparent 54px,
			transparent 82px
		),
		repeating-linear-gradient(
			to bottom,
			transparent 0,
			transparent 28px,
			$color-milk-200 28px,
			$color-milk-200 54px,
			transparent 54px,
			transparent 82px
		),
		$color-milk-100;

	&__tile {
		width: 82px;
		height: 82px;

		&--empty {
			cursor: pointer;

			&:hover {
				background:
					linear-gradient(rgba($color-milk-400, 0.5), rgba($color-milk-400, 0.5)) center top / 26px 26px no-repeat,
					linear-gradient(rgba($color-milk-400, 0.5), rgba($color-milk-400, 0.5)) right center / 26px 26px no-repeat,
					linear-gradient(rgba($color-milk-400, 0.5), rgba($color-milk-400, 0.5)) center bottom / 26px 26px no-repeat,
					linear-gradient(rgba($color-milk-400, 0.5), rgba($color-milk-400, 0.5)) left center / 26px 26px no-repeat;
			}
		}
	}
}
</style>