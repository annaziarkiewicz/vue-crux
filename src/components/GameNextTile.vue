<template>
	<div class="az-next-tile" :class="`az-next-tile--items-${tiles.length}`">
		<div
			v-for="(tile, index) in tiles"
			:key="index"
			class="az-next-tile__item"
			:class="{ 'az-next-tile__item--active': index === activeIndex }"
			@click="onClick(index)"
			@contextmenu.prevent="onRightClick(index)"
		>
			<GameTile
				:edges="tile.edges"
				:rotation="tile.rotation"
			/>
		</div>
	</div>
</template>

<script lang="ts" setup>
import GameTile from '@/components/GameTile.vue'

import type { Tile } from '@/types/crux'

defineProps<{
	activeIndex: number
	tiles: Tile[]
}>()

const emit = defineEmits<{
	(e: 'rotate', index: number): void
	(e: 'select', index: number): void
}>()

const onClick = (index: number) => {
	emit('select', index)
}

const onRightClick = (index: number) => {
	emit('select', index)
	emit('rotate', index)
}
</script>

<style lang="scss" scoped>
.az-next-tile {
	position: absolute;
	right: -106px;
	display: flex;
	flex-direction: column;
	align-items: center;

	&--items-3 {
		top: 106px;
		gap: 82px;
	}

	&--items-4 {
		top: 24px;
		gap: 82px;
	}

	&--items-5 {
		top: 25px;
		gap: 40px;
	}

	&__item {
		position: relative;
		width: calc(576px / 7);
		height: calc(576px / 7);
		cursor: pointer;

		&--active {
			&:before {
				content: "";
				position: absolute;
				top: 50%;
				left: 50%;
				width: 66%;
				height: 66%;
				transform: translate(-50%, -50%);
				background: $color-milk-200;
			}
		}
	}
}
</style>