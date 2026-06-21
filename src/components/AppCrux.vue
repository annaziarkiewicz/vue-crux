<template>
	<section class="az-game">
		<GameDashboard
			:round="round"
			:score="score.current"
			:time="time"
		/>

		<GameNextTile
			v-if="gameState.screen === 'game'"
			:active-index="gameBoardRef?.activeIndex || 0"
			:tiles="gameBoardRef?.nextTiles || []"
			@rotate="onRotateTile"
			@select="onSelectTile"
		/>

		<GameBoard
			ref="gameBoardRef"
			:key="gameBoardKey"
			:color-count="colorCount"
			:paused="isGamePaused"
			:round="round"
			@lost="onGameLost"
			@score="onScoreChanged"
			@won="onRoundWon"
		>
			<GameOverlayText
				v-if="gameState.paused && gameState.overlay === null && gameState.screen === 'game'"
				text="PAUSED"
			/>

			<GameOverlayText
				v-if="gameState.overlay === 'roundTransition'"
				:text="`ROUND ${round}`"
			/>

			<GameOverlayText
				v-if="gameState.overlay === 'lost'"
				text="GAME OVER"
			/>

			<GameOverlayInput
				v-if="gameState.overlay === 'input'"
				heading="What's your name?"
				placeholder="Type your name and hit enter"
				@close="onInputClose"
				@submit="onScoreSubmit"
			/>
		</GameBoard>

		<GameScreen
			v-if="gameState.screen !== 'game'"
			:button-back-to-game="hasActiveGame"
			:button-high-scores="true"
			:button-how-to-play="true"
			:button-play-game="!hasActiveGame"
			:game-headline="gameHeadline"
			@back-to-game="backToGame"
			@play-game="playGame"
			@show-high-scores="showHighScores"
			@show-how-to-play="showHowToPlay"
		>
			<template #illustrations>
				<div class="az-illustration az-illustration--mint" />
				<div class="az-illustration az-illustration--rose" />
				<div class="az-illustration az-illustration--navy" />
            </template>

			<GameScreenHighScores
				v-if="gameState.screen === 'highScores'"
				@close="closeHighScores"
			/>

			<GameScreenHowToPlay
				v-if="gameState.screen === 'howToPlay'"
				@close="closeHowToPlay"
			/>
		</GameScreen>
	</section>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

import GameBoard from '@/components/GameBoard.vue'
import GameDashboard from '@/components/GameDashboard.vue'
import GameNextTile from '@/components/GameNextTile.vue'
import GameOverlayInput from '@/components/GameOverlayInput.vue'
import GameOverlayText from '@/components/GameOverlayText.vue'
import GameScreen from '@/components/GameScreen.vue'
import GameScreenHighScores from '@/components/GameScreenHighScores.vue'
import GameScreenHowToPlay from '@/components/GameScreenHowToPlay.vue'

import { useCruxScores } from '@/composables/useCruxScores'

import type { GameOverlay, GameScreen as GameScreenType, Score } from '@/types/crux'

const gameHeadline = 'Crux'
const gameActionDelay = 1000

const gameBoardRef = ref<InstanceType<typeof GameBoard> | null>(null)
const gameBoardKey = ref(0)
const gameState = ref<{
	overlay: GameOverlay
	paused: boolean
	screen: GameScreenType
}>({
	overlay: null,
	paused: true,
	screen: 'menu'
})
const hasActiveGame = ref(false)
const isGameFrozen = ref(false)
const round = ref(1)
const roundStartScore = ref(0)
const score = ref<Score>({
	current: 0
})
const time = ref(0)

let timer: ReturnType<typeof setInterval> | null = null

const { addScore, isHighScore } = useCruxScores()

const colorCount = computed(() => {
	if (round.value <= 1) return 3
	if (round.value === 2) return 4

	return 5
})

const isGamePaused = computed(() => {
	return (
		gameState.value.paused ||
		gameState.value.screen !== 'game' ||
		isGameFrozen.value
	)
})

const timerRunning = computed(() => {
	return (
		hasActiveGame.value &&
		gameState.value.screen === 'game' &&
		gameState.value.overlay === null &&
		!gameState.value.paused &&
		!isGameFrozen.value
	)
})

const stopTimer = () => {
	if (timer === null) return

	clearInterval(timer)
	timer = null
}

const startTimer = () => {
	if (timer !== null) return
	if (!timerRunning.value) return

	timer = setInterval(() => {
		time.value++
	}, 1000)
}

const resetScore = () => {
	round.value = 1
	roundStartScore.value = 0
	score.value.current = 0
	time.value = 0
}

const clearActiveGame = () => {
	gameBoardKey.value++
	hasActiveGame.value = false
	stopTimer()
}

const runWithDelay = (action: () => void, delay = gameActionDelay) => {
	isGameFrozen.value = true

	setTimeout(() => {
		action()
		isGameFrozen.value = false
	}, delay)
}

const playGame = () => {
	resetScore()

	gameBoardKey.value++
	hasActiveGame.value = true

	gameState.value.screen = 'game'
	gameState.value.overlay = null
	gameState.value.paused = false

	runWithDelay(() => {})
}

const backToGame = () => {
	if (!hasActiveGame.value) return

	gameState.value.screen = 'game'
	gameState.value.overlay = null
	gameState.value.paused = false
}

const openMenu = () => {
	if (!hasActiveGame.value) return

	gameState.value.screen = 'menu'
	gameState.value.overlay = null
	gameState.value.paused = true
}

const togglePause = () => {
	if (gameState.value.screen !== 'game') return
	if (gameState.value.overlay !== null) return

	gameState.value.paused = !gameState.value.paused
}

const onRoundWon = () => {
	gameState.value.paused = true
	gameState.value.overlay = 'roundTransition'

	roundStartScore.value = score.value.current
	round.value++

	runWithDelay(() => {
		gameBoardKey.value++
		gameState.value.overlay = null
		gameState.value.paused = false
	})
}

const showResultScreen = () => {
	clearActiveGame()

	gameState.value.screen = 'menu'
	gameState.value.overlay = null
	gameState.value.paused = true
}

const onGameLost = () => {
	gameState.value.paused = true

	if (isHighScore(score.value.current)) {
		gameState.value.overlay = 'input'
		return
	}

	gameState.value.overlay = 'lost'

	runWithDelay(() => {
		showResultScreen()
	}, gameActionDelay * 2)
}

const onScoreChanged = (value: number) => {
	score.value.current = roundStartScore.value + value
}

const onScoreSubmit = (name: string) => {
	addScore({
		name,
		score: score.value.current
	})

	clearActiveGame()

	gameState.value.overlay = null
	gameState.value.screen = 'highScores'
	gameState.value.paused = true
}

const onInputClose = () => {
	showResultScreen()
}

const showHighScores = () => {
	gameState.value.screen = 'highScores'
}

const closeHighScores = () => {
	gameState.value.screen = 'menu'
}

const showHowToPlay = () => {
	gameState.value.screen = 'howToPlay'
}

const closeHowToPlay = () => {
	gameState.value.screen = 'menu'
}

const onSelectTile = (index: number) => {
	gameBoardRef.value?.selectTile(index)
}

const onRotateTile = (index: number) => {
	gameBoardRef.value?.rotateTile(index)
}

const handleKey = (event: KeyboardEvent) => {
	if (isGameFrozen.value) return
	if (gameState.value.overlay === 'input') return

	if (event.key === 'm' || event.key === 'M') openMenu()
	if (event.key === 'p' || event.key === 'P') togglePause()
	if (event.key === 'r' || event.key === 'R') playGame()
}

watch(timerRunning, value => {
	if (value) {
		startTimer()
		return
	}

	stopTimer()
})

onMounted(() => {
	window.addEventListener('keydown', handleKey)
})

onUnmounted(() => {
	window.removeEventListener('keydown', handleKey)
	stopTimer()
})
</script>

<style lang="scss" scoped>
.az-game {
	position: relative;
	width: 574px;
	margin: 0 192px;
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	column-gap: 32px;
}

.az-illustration {
	position: absolute;
	pointer-events: none;
	background-position: center;
	background-size: contain;
	background-repeat: no-repeat;

	&--mint {
		bottom: 90px;
		right: 115px;
		width: 144px;
		height: 144px;
		rotate: 20deg;
		background-image: url('@/assets/screen-mint.png');
	}

	&--rose {
		top: 110px;
		left: 25px;
		width: 144px;
		height: 144px;
		rotate: -30deg;
		background-image: url('@/assets/screen-rose.png');
	}

	&--navy {
		top: 25px;
		right: 25px;
		width: 144px;
		height: 144px;
		rotate: 25deg;
		background-image: url('@/assets/screen-navy.png');
	}
}
</style>