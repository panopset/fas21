import basicStrategyText from './basic.txt?raw'
import type {ShoeCard} from '../cardz/shuffler.tsx'

export type StrategyCategory = 'hard' | 'soft' | 'split'
export type StrategyCommand = 'l' | 'h' | 's' | 'p' | 'd' | 'u'

export type StrategyConfiguration = {
    decks: number;
    isDealerHitSoft17: boolean;
    isDoubleAfterSplitAllowed: boolean;
    isLateSurrenderAllowed: boolean;
}

export type StrategySituation = {
    dealerUpCard: ShoeCard | null;
    handPlayer: ShoeCard[] | null;
    isSplit?: boolean;
}

export type StrategyLine = {
    category: StrategyCategory;
    key: string;
    source: string;
    actions: string[];
}

export const rawData = basicStrategyText.split(/\r?\n/)

const defaultConfiguration: StrategyConfiguration = {
    decks: 8,
    isDealerHitSoft17: true,
    isDoubleAfterSplitAllowed: true,
    isLateSurrenderAllowed: false
}

const categoryOrder: StrategyCategory[] = ['hard', 'soft', 'split']

export class Strategy {
    readonly rawData: string[]
    private readonly configuration: StrategyConfiguration
    private readonly lines: Record<StrategyCategory, Map<string, StrategyLine>> = {
        hard: new Map(),
        soft: new Map(),
        split: new Map()
    }
    private readonly headers: Partial<Record<StrategyCategory, string>> = {}

    constructor(
        configuration: Partial<StrategyConfiguration> = {},
        rawDataLines: string[] = rawData
    ) {
        this.configuration = {...defaultConfiguration, ...configuration}
        this.rawData = [...rawDataLines]
        if (this.rawData.length === 0 || !this.rawData.some(line => line.trim() !== '' && !line.trimStart().startsWith('#'))) {
            throw new Error('No data for strategy found.')
        }
        this.populateStrategyLines()
    }

    getRecommendation(situation: StrategySituation): StrategyCommand {
        const line = this.findStrategyLine(situation)
        if (!line) {
            throw new Error('Unable to find a strategy line for the current situation.')
        }
        if (situation.dealerUpCard === null) {
            return 'l'
        }
        const actionText = line.actions[dealerUpCardValue(situation.dealerUpCard) - 2]
        if (actionText === undefined) {
            throw new Error(`Missing dealer column in strategy line: ${line.source}`)
        }
        return this.getAction(actionText, situation)
    }

    getEasyRecommendation(situation: StrategySituation): StrategyCommand | null {
        const hand = situation.handPlayer
        if (!hand || hand.length === 0) return null

        if (hand.length === 2 && hand[0].rank === hand[1].rank) {
            const pairRank = hand[0].rank
            if (pairRank === '8' || (pairRank === 'A' && !situation.isSplit)) return 'p'
            if (pairRank !== '5' && hardCardValue(pairRank) !== 10) return null
        }

        const {total, isSoft} = getHandValue(hand)
        if (isSoft) return total >= 20 ? 's' : null
        if (total <= 7) return 'h'
        if (total >= 17) return 's'
        return null
    }

    getHeaderFor(category: StrategyCategory | null): string {
        const header = this.headers[category ?? 'hard']
        if (!header) {
            throw new Error(`No ${category ?? 'hard'} strategy header found.`)
        }
        return header
    }

    findStrategyLine(situation: StrategySituation): StrategyLine | null {
        const hand = situation.handPlayer
        if (!hand || hand.length === 0) {
            return null
        }

        if (shouldSplit(hand) && !(situation.isSplit && hand[0].rank === 'A')) {
            const value = hardCardValue(hand[0].rank)
            const key = value === 1 ? 'A,A' : `${value},${value}`
            const splitLine = this.lines.split.get(key)
            if (splitLine) return splitLine
        }

        const {total, isSoft} = getHandValue(hand)
        if (isSoft) {
            const key = total > 19 ? '20+' : String(total)
            const softLine = this.lines.soft.get(key)
            if (softLine) return softLine
        }

        const key = total > 17 ? '18+' : total < 8 ? '7' : String(total)
        return this.lines.hard.get(key) ?? null
    }

    private populateStrategyLines(): void {
        let category: StrategyCategory | null = null

        for (const source of this.rawData) {
            const line = source.trim()
            if (line === '' || line.startsWith('#')) continue

            const normalized = line.toLowerCase()
            const foundCategory = categoryOrder.find(candidate => normalized.startsWith(candidate))
            if (foundCategory) {
                category = foundCategory
                this.headers[category] = source.trimEnd()
                continue
            }
            if (!category) {
                throw new Error(`Strategy line appears before a category header: ${line}`)
            }

            const [key, ...actions] = line.split(/\s+/)
            if (!key || actions.length < 10) {
                throw new Error(`Invalid strategy line: ${line}`)
            }
            this.lines[category].set(key, {category, key, source: source.trimEnd(), actions})
        }

        for (const expectedCategory of categoryOrder) {
            if (!this.headers[expectedCategory]) {
                throw new Error(`No ${expectedCategory} strategy header found.`)
            }
        }
    }

    private getAction(action: string, situation: StrategySituation): StrategyCommand {
        const hand = situation.handPlayer ?? []
        const canDouble = hand.length === 2 &&
            (!situation.isSplit || this.configuration.isDoubleAfterSplitAllowed)
        const singleDeck = this.configuration.decks === 1

        switch (action) {
            case 'H':
                return 'h'
            case 'P':
                return 'p'
            case 'H*':
                return singleDeck ? (canDouble ? 'd' : 'h') : 'h'
            case 'Hx':
                return singleDeck ? (canDouble ? 'd' : 's') : 'h'
            case 'Hd':
                return canDouble && (this.configuration.isDealerHitSoft17 || this.configuration.decks < 3)
                    ? 'd'
                    : 'h'
            case 'Dx':
                return this.configuration.isDealerHitSoft17 && canDouble ? 'd' : 's'
            case 'H@':
                return singleDeck ? 'p' : 'h'
            case 'HT':
                return hand.length === 2 && hand.some(card => hardCardValue(card.rank) === 10) ? 'h' : 's'
            case 'Rs':
                return this.configuration.isLateSurrenderAllowed ? 'u' : 's'
            case 'Rh':
                return this.configuration.isLateSurrenderAllowed ? 'u' : 'h'
            case 'Sh':
                return hand.some(card => [4, 5].includes(hardCardValue(card.rank))) ? 's' : 'h'
            case 'Dh':
                return canDouble ? 'd' : 'h'
            case 'Ds':
                return canDouble ? 'd' : 's'
            default:
                return 's'
        }
    }
}

function shouldSplit(hand: ShoeCard[]): boolean {
    if (hand.length !== 2 || hand[0].rank !== hand[1].rank) return false
    const value = hardCardValue(hand[0].rank)
    return value !== 5 && value !== 10
}

function getHandValue(hand: ShoeCard[]): {total: number; isSoft: boolean} {
    let total = hand.reduce((sum, card) => sum + hardCardValue(card.rank), 0)
    let isSoft = false
    if (hand.some(card => card.rank === 'A') && total + 10 <= 21) {
        total += 10
        isSoft = true
    }
    return {total, isSoft}
}

function dealerUpCardValue(card: ShoeCard): number {
    return card.rank === 'A' ? 11 : hardCardValue(card.rank)
}

function hardCardValue(rank: string): number {
    if (rank === 'A') return 1
    if (['J', 'Q', 'K', '10'].includes(rank)) return 10
    const value = Number(rank)
    if (Number.isInteger(value) && value >= 2 && value <= 9) return value
    throw new RangeError(`Unsupported card rank: ${rank}`)
}
