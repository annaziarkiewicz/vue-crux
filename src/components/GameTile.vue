<template>
	<div class="az-tile">
		<div class="az-tile__edge az-tile__edge--top" :class="getClass(rotated[0])" />
		<div class="az-tile__edge az-tile__edge--right" :class="getClass(rotated[1])" />
		<div class="az-tile__edge az-tile__edge--bottom" :class="getClass(rotated[2])" />
		<div class="az-tile__edge az-tile__edge--left" :class="getClass(rotated[3])" />

		<div v-if="props.score > 0" class="az-tile__score">
			{{ props.score }}
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import { useCruxMovement } from '@/composables/useCruxMovement'

import type { Edges } from '@/types/crux'

const props = withDefaults(defineProps<{
	edges: Edges
	rotation?: number
	score?: number
}>(), {
	rotation: 0,
	score: 0
})

const { rotate } = useCruxMovement()

const rotated = computed(() => {
	return rotate(props.edges, props.rotation)
})

const getClass = (color: string) => {
	return `az-tile__edge--${color}`
}
</script>

<style lang="scss" scoped>
.az-tile {
	position: relative;
	width: 100%;
	height: 100%;

	&__edge {
		position: absolute;
		width: 33.333%;
		height: 33.333%;
		border: 5px solid;
		border-left-color: rgba(#FFFFFF, 0.4);
		border-top-color: rgba(#FFFFFF, 0.4);
		border-right-color: rgba(#000000, 0.25);
		border-bottom-color: rgba(#000000, 0.25);

		&--top {
			top: 0;
			left: 50%;
			transform: translateX(-50%);
		}

		&--right {
			right: 0;
			top: 50%;
			transform: translateY(-50%);
		}

		&--bottom {
			bottom: 0;
			left: 50%;
			transform: translateX(-50%);
		}

		&--left {
			left: 0;
			top: 50%;
			transform: translateY(-50%);
		}

		&--mint {
			background: $color-mint-200;
		}

		&--rose {
			background: $color-rose-200;
		}

		&--navy {
			background: $color-navy-200;
		}

		&--skin {
			background: #F4D1B6;
		}

		&--lilac {
			background: #C875BA;
		}
	}

	&__score {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		font-size: 15px;
		font-weight: 700;
		color: $color-grey-500;
		pointer-events: none;
	}
}
</style>