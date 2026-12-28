import type {ShoeCard} from '../cardz/shuffler.tsx'

export type PlayerHandEvaluation = {
    isBusted: boolean;
    isStand: boolean;
    isSurrendered: boolean;
    isDouble: boolean;
    isComplete: boolean;
}

export type GameState = {
    playerHandEvaluations: PlayerHandEvaluation[];
    activeHandIndex: number | null;
}

export type GameAction =
    | {
        type: 'evaluatePlayerCards';
        playerCards: ShoeCard[][];
        standHandIndices?: number[];
    }
    | {
        type: 'double';
        playerCards: ShoeCard[][];
    }
    | {
        type: 'stand' | 'surrender';
    }

export const initialGameState: GameState = {
    playerHandEvaluations: [],
    activeHandIndex: null
}

export function gameReducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
        case 'evaluatePlayerCards': {
            const playerHandEvaluations = action.playerCards.map((hand, index) => {
                const isBusted = getHardTotal(hand) > 21
                const isTwentyOne = getHandTotal(hand) === 21
                const previousEvaluation = state.playerHandEvaluations[index]
                const shouldStand = action.standHandIndices?.includes(index) === true
                return {
                    isBusted,
                    isStand: shouldStand || isTwentyOne || previousEvaluation?.isStand === true,
                    isSurrendered: previousEvaluation?.isSurrendered ?? false,
                    isDouble: previousEvaluation?.isDouble ?? false,
                    isComplete: isBusted || isTwentyOne || shouldStand || previousEvaluation?.isComplete === true
                }
            })
            return {
                ...state,
                playerHandEvaluations,
                activeHandIndex: getActiveHandIndex(playerHandEvaluations, state.activeHandIndex)
            }
        }
        case 'double': {
            const activeHandIndex = state.activeHandIndex
            if (activeHandIndex === null) return state

            const playerHandEvaluations = action.playerCards.map((hand, index) => {
                const isBusted = getHardTotal(hand) > 21
                const previousEvaluation = state.playerHandEvaluations[index]
                const isDouble = index === activeHandIndex || previousEvaluation?.isDouble === true
                return {
                    isBusted,
                    isStand: previousEvaluation?.isStand ?? false,
                    isSurrendered: previousEvaluation?.isSurrendered ?? false,
                    isDouble,
                    isComplete: isBusted || isDouble || previousEvaluation?.isComplete === true
                }
            })
            return {
                ...state,
                playerHandEvaluations,
                activeHandIndex: getActiveHandIndex(playerHandEvaluations, activeHandIndex)
            }
        }
        case 'stand':
        case 'surrender': {
            const activeHandIndex = state.activeHandIndex
            if (activeHandIndex === null) return state

            const playerHandEvaluations = state.playerHandEvaluations.map((hand, index) =>
                index === activeHandIndex
                    ? {
                        ...hand,
                        isStand: action.type === 'stand',
                        isSurrendered: action.type === 'surrender',
                        isComplete: true
                    }
                    : hand
            )
            return {
                ...state,
                playerHandEvaluations,
                activeHandIndex: getActiveHandIndex(playerHandEvaluations, activeHandIndex)
            }
        }
    }
}

function getActiveHandIndex(playerHandEvaluations: PlayerHandEvaluation[], currentIndex: number | null): number | null {
    if (currentIndex !== null && currentIndex < playerHandEvaluations.length &&
        !playerHandEvaluations[currentIndex].isComplete) {
        return currentIndex
    }

    const firstCandidate = currentIndex === null || currentIndex >= playerHandEvaluations.length
        ? 0
        : currentIndex + 1

    for (let index = firstCandidate; index < playerHandEvaluations.length; index += 1) {
        if (!playerHandEvaluations[index].isComplete) return index
    }
    return null
}

function getHardTotal(hand: ShoeCard[]): number {
    return hand.reduce((total, card) => total + getHardCardValue(card.rank), 0)
}

function getHandTotal(hand: ShoeCard[]): number {
    const hardTotal = getHardTotal(hand)
    return hand.some(card => card.rank === 'A') && hardTotal + 10 <= 21
        ? hardTotal + 10
        : hardTotal
}

function getHardCardValue(rank: string): number {
    switch (rank) {
        case 'A':
            return 1
        case 'J':
        case 'Q':
        case 'K':
        case '10':
            return 10
        default: {
            const value = Number(rank)
            if (Number.isInteger(value) && value >= 2 && value <= 9) {
                return value
            }
            throw new RangeError(`Unsupported card rank: ${rank}`)
        }
    }
}
