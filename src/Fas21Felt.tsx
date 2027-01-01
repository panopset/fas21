import {useCallback, useEffect, useMemo, useReducer, useRef, useState} from 'react'
import {createShoe, drawCard, type AbstractShoe, type ShoeCard} from './cardz/shuffler.tsx'
import './cardz/layout.css'
import card1Bsvg from './images/poker-qr-plain/1B.svg';
import card2Bsvg from './images/poker-qr-plain/2B.svg';
import {gameReducer, initialGameState} from "./game/reducer.ts";
import {ChipStack, ChipTray} from "./game/ChipTray.tsx";
import {Strategy, type StrategyCommand} from "./game/Strategy.tsx";
import {Link} from 'react-router-dom'
import {DynamicFooter} from "./DynamicFooter.tsx";

type Fas21FeltProps = {
    numberOfDecks: number;
    buyInCents: number;
    minBetCents: number;
    maxBetCents: number;
    betIncrementCents: number;
    fastDeal: boolean;
    skipEasy: boolean;
    dealerHitsSoft17: boolean;
    doubleAfterSplitAllowed: boolean;
    hitSplitAces: boolean;
    allowSurrender: boolean;
    showHalfCards: boolean;
    showDealerDetails: boolean;
    isActive: boolean;
};

type HandWager = {
    betCents: number;
    doubleBetCents: number;
    isSplit: boolean;
};

type WagerState = {
    chipsCents: number;
    nextBetCents: number;
    buyInCount: number;
};

type RoundStatus = 'betting' | 'player' | 'dealer' | 'settled';

type StrategyMistake = {
    chosenAction: StrategyCommand;
    recommendedAction: StrategyCommand;
    header: string;
    line: string;
}

const strategyActionLabels: Record<StrategyCommand, string> = {
    l: 'Deal',
    h: 'Hit',
    s: 'Stand',
    p: 'Split',
    d: 'Double',
    u: 'Surrender'
}

const cardWidthInches = 2.5
const cardOffsetInches = 0.5
const minimumCardStackWidthInches = 3.5

function refillChips(chipsCents: number, buyInCount: number, buyInCents: number) {
    const reloads = buyInCents > 0 && chipsCents < 1
        ? Math.ceil((1 - chipsCents) / buyInCents)
        : 0
    return {
        chipsCents: chipsCents + reloads * buyInCents,
        buyInCount: buyInCount + reloads
    }
}

function debitChips(state: WagerState, amountCents: number, buyInCents: number): WagerState {
    return {
        ...state,
        ...refillChips(state.chipsCents - amountCents, state.buyInCount, buyInCents)
    }
}

function getHandValue(cards: ShoeCard[]): {total: number; isSoft: boolean} {
    const hardTotal = cards.reduce((total, card) => {
        if (card.rank === 'A') return total + 1;
        if (['J', 'Q', 'K', '10'].includes(card.rank)) return total + 10;
        return total + Number(card.rank);
    }, 0)
    const isSoft = cards.some(card => card.rank === 'A') && hardTotal + 10 <= 21
    return {total: isSoft ? hardTotal + 10 : hardTotal, isSoft}
}

function getHandTotal(cards: ShoeCard[]): number {
    return getHandValue(cards).total
}

function getHiLoValue(rank: string): number {
    if (['2', '3', '4', '5', '6'].includes(rank)) return 1
    if (['10', 'J', 'Q', 'K', 'A'].includes(rank)) return -1
    return 0
}

function formatCurrency(amountCents: number): string {
    const sign = amountCents < 0 ? '-' : ''
    return `${sign}$${(Math.abs(amountCents) / 100).toFixed(2)}`
}

export function Fas21Felt({
    numberOfDecks,
    buyInCents,
    minBetCents,
    maxBetCents,
    fastDeal,
    skipEasy,
    dealerHitsSoft17,
    doubleAfterSplitAllowed,
    hitSplitAces,
    allowSurrender,
    showHalfCards,
    showDealerDetails,
    isActive
}: Fas21FeltProps) {
    const [gameState, dispatchGameAction] = useReducer(gameReducer, initialGameState);
    const [msg, setMsg] = useState<string>("");
    const [showCount, setShowCount] = useState(false)
    const [hiddenDealerCardId, setHiddenDealerCardId] = useState<string | null>(null)
    const [strategyMistake, setStrategyMistake] = useState<StrategyMistake | null>(null)
    const [handsSinceLastMistake, setHandsSinceLastMistake] = useState(0)
    const [shoe, setShoe] = useState<AbstractShoe>(() => createShoe(numberOfDecks))
    const shoeRef = useRef(shoe)
    const shoeDeckCountRef = useRef(numberOfDecks)
    const strategyMistakeInHandRef = useRef(false)
    const autoPlayingEasyDecisionRef = useRef(false)
    const autoPlayedEasyDecisionInHandRef = useRef(false)
    const manualDecisionInHandRef = useRef(false)
    const strategy = useMemo(() => new Strategy({
        decks: numberOfDecks,
        isDealerHitSoft17: dealerHitsSoft17,
        isDoubleAfterSplitAllowed: doubleAfterSplitAllowed
    }), [dealerHitsSoft17, doubleAfterSplitAllowed, numberOfDecks])
    const [wagerState, setWagerState] = useState<WagerState>(() => ({
        chipsCents: buyInCents,
        nextBetCents: 0,
        buyInCount: buyInCents > 0 ? 1 : 0
    }))
    const [roundWagers, setRoundWagers] = useState<HandWager[]>([])
    const [roundStatus, setRoundStatus] = useState<RoundStatus>('betting')
    const dealerResolutionRef = useRef(false)
    let [dealerCards, setDealerCards] = useState<ShoeCard[]>([]);
    let [playerCards, setPlayerCards] = useState<ShoeCard[][]>([]);
    const [cardsAreBlue, setCardsAreBlue] = useState(false)
    const isRoundInProgress = roundStatus === 'player' || roundStatus === 'dealer'
    const {chipsCents, nextBetCents, buyInCount} = wagerState
    const liveWagerCents = isRoundInProgress
        ? roundWagers.reduce((total, wager) => total + wager.betCents + wager.doubleBetCents, 0)
        : nextBetCents
    const netStakeCents = chipsCents + liveWagerCents - buyInCents * buyInCount
    const activeHandIndex = gameState.activeHandIndex
    const activeHand = activeHandIndex === null ? undefined : playerCards[activeHandIndex]
    const activeHandEvaluation = activeHandIndex === null
        ? undefined
        : gameState.playerHandEvaluations[activeHandIndex]
    const activeHandWager = activeHandIndex === null ? undefined : roundWagers[activeHandIndex]
    const canActOnActiveHand = roundStatus === 'player' && activeHand !== undefined &&
        activeHandEvaluation !== undefined && !activeHandEvaluation.isComplete
    const canSurrenderActiveHand = allowSurrender && canActOnActiveHand
    const canSplitActiveHand = canActOnActiveHand && activeHand !== undefined &&
        activeHand.length === 2 && activeHand[0].rank === activeHand[1].rank &&
        !(activeHand[0].rank === 'A' && activeHandWager?.isSplit) &&
        activeHandWager !== undefined
    const canDoubleActiveHand = canActOnActiveHand && activeHand !== undefined &&
        activeHand.length === 2 && activeHandWager !== undefined &&
        (!activeHandWager.isSplit || doubleAfterSplitAllowed) &&
        activeHandWager.doubleBetCents === 0
    const hasValidBetRange = minBetCents <= maxBetCents
    const canChooseBet = !isRoundInProgress && hasValidBetRange
    const canSetMinBet = canChooseBet
    const canSetMaxBet = canChooseBet
    const canDeal = !isRoundInProgress && hasValidBetRange && nextBetCents > 0 &&
        nextBetCents >= minBetCents && nextBetCents <= maxBetCents
    const cardScale = showHalfCards ? 0.5 : 1
    const dealerCardStackWidthInches = cardScale * Math.max(
        minimumCardStackWidthInches,
        cardWidthInches + Math.max(0, dealerCards.length - 1) * cardOffsetInches
    )
    const hiLoCount = useMemo(
        () => shoe.cards
            .slice(0, shoe.nextCardIndex)
            .filter(card => card.id !== hiddenDealerCardId)
            .reduce((count, card) => count + getHiLoValue(card.rank), 0),
        [hiddenDealerCardId, shoe]
    )

    useEffect(() => {
        document.body.classList.toggle('strategy-mistake', isActive && strategyMistake !== null)
        return () => document.body.classList.remove('strategy-mistake')
    }, [isActive, strategyMistake])

    const dealNextCard = useCallback((): ShoeCard => {
        let currentShoe = shoeRef.current
        if (currentShoe.nextCardIndex > currentShoe.cards.length - (10 * shoeDeckCountRef.current)) {
            currentShoe = createShoe(numberOfDecks)
            shoeDeckCountRef.current = numberOfDecks
            setCardsAreBlue(value => !value)
        }
        const draw = drawCard(currentShoe)
        if (!draw) throw new Error('Unable to draw a card from the shoe.')
        shoeRef.current = draw.shoe
        setShoe(draw.shoe)
        return draw.card
    }, [numberOfDecks])

    function addChipToBet(amountCents: number) {
        if (isRoundInProgress) return
        setWagerState(current => {
            if (current.nextBetCents + amountCents > maxBetCents) {
                return current
            }
            return {
                ...debitChips(current, amountCents, buyInCents),
                nextBetCents: current.nextBetCents + amountCents
            }
        })
    }

    function increaseBet() {
        setBet(wagerState.nextBetCents + 500)
    }

    function decreaseBet() {
        setBet(wagerState.nextBetCents - 500)
    }

    function setBet(amountCents: number) {
        if (!canChooseBet || amountCents < 0) return
        const boundedBetCents = Math.min(amountCents, maxBetCents)
        setWagerState(current => {
            const availableCents = current.chipsCents + current.nextBetCents
            const stateWithReturnedBet = {
                ...current,
                chipsCents: availableCents,
                nextBetCents: 0
            }
            return {
                ...debitChips(stateWithReturnedBet, boundedBetCents, buyInCents),
                nextBetCents: boundedBetCents
            }
        })
    }

    function clearBet() {
        if (isRoundInProgress) return
        setWagerState(current => ({
            ...refillChips(
                current.chipsCents + current.nextBetCents,
                current.buyInCount,
                buyInCents
            ),
            nextBetCents: 0
        }))
    }

    const deal = useCallback(() => {
        if (!canDeal) return
        dealerResolutionRef.current = false
        setMsg("")
        setStrategyMistake(null)
        strategyMistakeInHandRef.current = false
        autoPlayedEasyDecisionInHandRef.current = false
        manualDecisionInHandRef.current = false
        const dealtDealerCards = [dealNextCard(), dealNextCard()]
        const dealtPlayerCards = [[dealNextCard(), dealNextCard()]]
        const dealerUpCard = dealtDealerCards[1]
        setHiddenDealerCardId(dealtDealerCards[0].id)
        const dealerHasBlackjack = (
            dealerUpCard.rank === 'A' || ['10', 'J', 'Q', 'K'].includes(dealerUpCard.rank)
        ) && getHandTotal(dealtDealerCards) === 21
        setDealerCards(dealtDealerCards)
        setPlayerCards(dealtPlayerCards)
        setRoundWagers([{betCents: nextBetCents, doubleBetCents: 0, isSplit: false}])
        dispatchGameAction({type: 'evaluatePlayerCards', playerCards: []})
        dispatchGameAction({type: 'evaluatePlayerCards', playerCards: dealtPlayerCards})
        setRoundStatus('player')
        if (dealerHasBlackjack || getHandTotal(dealtPlayerCards[0]) === 21) {
            dispatchGameAction({type: 'stand'})
        }
    }, [canDeal, dealNextCard, nextBetCents])

    function recordPlayerDecision(chosenAction: StrategyCommand) {
        if (activeHandIndex === null || activeHand === undefined || activeHandWager === undefined) {
            throw new Error('Cannot evaluate a strategy decision without an active player hand.')
        }
        const dealerUpCard = dealerCards[1]
        if (!dealerUpCard) {
            throw new Error('Cannot evaluate a strategy decision without the dealer up card.')
        }

        const situation = {
            dealerUpCard,
            handPlayer: activeHand,
            isSplit: activeHandWager.isSplit
        }
        if (autoPlayingEasyDecisionRef.current) {
            autoPlayedEasyDecisionInHandRef.current = true
        } else {
            manualDecisionInHandRef.current = true
        }
        const recommendedAction = strategy.getRecommendation(situation)
        if (chosenAction === recommendedAction) {
            setStrategyMistake(null)
            return
        }
        const line = strategy.findStrategyLine(situation)
        if (!line) {
            throw new Error('Unable to find the strategy line for the active player hand.')
        }
        setStrategyMistake({
            chosenAction,
            recommendedAction,
            header: strategy.getHeaderFor(line.category),
            line: line.source
        })
        strategyMistakeInHandRef.current = true
        setHandsSinceLastMistake(0)
    }

    function hit() {
        if (!canActOnActiveHand || activeHandIndex === null) return
        recordPlayerDecision('h')
        const nextCard = dealNextCard()
        const nextPlayerCards = playerCards.map((hand, index) =>
            index === activeHandIndex ? [...hand, nextCard] : hand
        )
        setPlayerCards(nextPlayerCards)
        dispatchGameAction({type: 'evaluatePlayerCards', playerCards: nextPlayerCards})
    }
	
	function surrender() {
        if (!canSurrenderActiveHand) return
        recordPlayerDecision('u')
        dispatchGameAction({type: 'surrender'})
	}
	
	function stand() {
        if (!canActOnActiveHand) return
        recordPlayerDecision('s')
        dispatchGameAction({type: 'stand'})
	}
	
	function split() {
        if (!canSplitActiveHand || activeHandIndex === null || activeHand === undefined ||
            activeHandWager === undefined) return
        recordPlayerDecision('p')
        const newPlayerCards: ShoeCard[][] = [
            ...playerCards.slice(0, activeHandIndex),
            [activeHand[0], dealNextCard()],
            [activeHand[1], dealNextCard()],
            ...playerCards.slice(activeHandIndex + 1)
        ]
        const newRoundWagers = [...roundWagers]
        newRoundWagers.splice(
            activeHandIndex,
            1,
            {...activeHandWager, doubleBetCents: 0, isSplit: true},
            {...activeHandWager, doubleBetCents: 0, isSplit: true}
        )
        const isSplittingAces = activeHand[0].rank === 'A'
        const splitHandIndices = [activeHandIndex, activeHandIndex + 1]
        const standHandIndices: number[] = []
        newPlayerCards.forEach((hand, index) => {
            if (splitHandIndices.includes(index) &&
                ((isSplittingAces && !hitSplitAces) || getHandTotal(hand) === 21)) {
                standHandIndices.push(index)
            }
        })
        setRoundWagers(newRoundWagers)
        setWagerState(current => debitChips(current, activeHandWager.betCents, buyInCents))
        setPlayerCards(newPlayerCards)
        dispatchGameAction({
            type: 'evaluatePlayerCards',
            playerCards: newPlayerCards,
            standHandIndices
        })
	}
	
	function double() {
	    if (!canDoubleActiveHand || activeHandIndex === null || activeHandWager === undefined) return
        recordPlayerDecision('d')
	    const doubledAmountCents = activeHandWager.betCents
	    const nextPlayerCards = playerCards.map((hand, index) =>
	        index === activeHandIndex ? [...hand, dealNextCard()] : hand
	    )
	    setPlayerCards(nextPlayerCards)
	    const nextRoundWagers = [...roundWagers]
	    nextRoundWagers[activeHandIndex] = {...activeHandWager, doubleBetCents: doubledAmountCents}
	    setRoundWagers(nextRoundWagers)
	    setWagerState(current => debitChips(current, doubledAmountCents, buyInCents))
	    dispatchGameAction({type: 'double', playerCards: nextPlayerCards})
	}

    useEffect(() => {
        if (!skipEasy || !canActOnActiveHand || activeHandIndex === null ||
            activeHand === undefined || activeHandWager === undefined) return

        const easyAction = strategy.getEasyRecommendation({
            dealerUpCard: dealerCards[1] ?? null,
            handPlayer: activeHand,
            isSplit: activeHandWager.isSplit
        })
        if (easyAction === null) return

        autoPlayingEasyDecisionRef.current = true
        try {
            if (easyAction === 'h') hit()
            else if (easyAction === 's') stand()
            else if (easyAction === 'p') split()
        } finally {
            autoPlayingEasyDecisionRef.current = false
        }
    }, [activeHand, activeHandIndex, activeHandWager, canActOnActiveHand, dealerCards, skipEasy, strategy])
	
	function reset() {
        setStrategyMistake(null)
        strategyMistakeInHandRef.current = false
        const refundCents = roundWagers.length === 0
            ? nextBetCents
            : roundWagers.reduce((total, wager) => total + wager.betCents + wager.doubleBetCents, 0)
		setDealerCards([])
		setPlayerCards([])
        setRoundWagers([])
        dispatchGameAction({type: 'evaluatePlayerCards', playerCards: []})
        setWagerState(current => ({
            ...refillChips(
                current.chipsCents + refundCents,
                current.buyInCount,
                buyInCents
            ),
            nextBetCents: 0
        }))
        setRoundStatus('betting')
        dealerResolutionRef.current = false
	}
	
	function count() {
        setShowCount(current => !current)
	}

    useEffect(() => {
        if (roundStatus !== 'player' || activeHandIndex !== null || playerCards.length === 0 ||
            dealerResolutionRef.current) return
        if (roundWagers.length !== playerCards.length) {
            throw new Error('Every player hand must have a wager before settlement.')
        }

        dealerResolutionRef.current = true
        setRoundStatus('dealer')
        setHiddenDealerCardId(null)
        const wasSkippedHand = autoPlayedEasyDecisionInHandRef.current &&
            !manualDecisionInHandRef.current
        if (!strategyMistakeInHandRef.current && !wasSkippedHand) {
            setHandsSinceLastMistake(count => count + 1)
        }
        const finalDealerCards = [...dealerCards]
        while (true) {
            const dealerHandValue = getHandValue(finalDealerCards)
            if (dealerHandValue.total > 17 ||
                (dealerHandValue.total === 17 && (!dealerHitsSoft17 || !dealerHandValue.isSoft))) {
                break
            }
            finalDealerCards.push(dealNextCard())
        }
        setDealerCards(finalDealerCards)

        const dealerTotal = getHandTotal(finalDealerCards)
        const dealerBusted = dealerTotal > 21
        const dealerHasBlackjack = finalDealerCards.length === 2 && dealerTotal === 21
        let payoutCents = 0
        let wageredCents = 0

        playerCards.forEach((hand, index) => {
            const evaluation = gameState.playerHandEvaluations[index]
            const wager = roundWagers[index]
            const handTotal = getHandTotal(hand)
            const totalWager = wager.betCents + wager.doubleBetCents
            wageredCents += totalWager

            if (evaluation.isSurrendered) {
                payoutCents += Math.floor(wager.betCents / 2)
            } else if (evaluation.isBusted) {
                return
            } else if (!wager.isSplit && hand.length === 2 && handTotal === 21) {
                payoutCents += dealerHasBlackjack
                    ? totalWager
                    : wager.betCents + Math.round(wager.betCents * 1.5)
            } else if (dealerHasBlackjack) {
                return
            } else if (dealerBusted || handTotal > dealerTotal) {
                payoutCents += totalWager * 2
            } else if (handTotal === dealerTotal) {
                payoutCents += totalWager
            }
        })

        const repeatBetCents = roundWagers[0].betCents
        setWagerState(current => {
            const returnedChips = refillChips(
                current.chipsCents + payoutCents,
                current.buyInCount,
                buyInCents
            )
            const canRepeatBet = repeatBetCents >= minBetCents && repeatBetCents <= maxBetCents
            const nextWager = canRepeatBet
                ? debitChips({...current, ...returnedChips, nextBetCents: 0}, repeatBetCents, buyInCents)
                : {...current, ...returnedChips, nextBetCents: 0}
            return {
                ...nextWager,
                nextBetCents: canRepeatBet ? repeatBetCents : 0
            }
        })
        const playerHasBlackjack = playerCards.length === 1 && !roundWagers[0].isSplit &&
            playerCards[0].length === 2 && getHandTotal(playerCards[0]) === 21
        const playerHasPush = !dealerHasBlackjack && playerCards.some((hand, index) => {
            const evaluation = gameState.playerHandEvaluations[index]
            return !evaluation.isBusted && !evaluation.isSurrendered &&
                getHandTotal(hand) === dealerTotal
        })
        const resultMessage = dealerHasBlackjack
            ? playerHasBlackjack
                ? 'Dealer and player have blackjack; push.'
                : 'Dealer has blackjack; player loses.'
            : `Round settled. Dealer ${dealerBusted ? 'busted at' : 'total'} ${dealerTotal};${playerHasPush ? ' push.' : ''}`
        setMsg(
            `${resultMessage} wagered ${formatCurrency(wageredCents)}, ` +
            `returned ${formatCurrency(payoutCents)}.`
        )
        setRoundStatus('settled')
    }, [activeHandIndex, buyInCents, dealNextCard, dealerCards, dealerHitsSoft17, gameState.playerHandEvaluations, maxBetCents, minBetCents, playerCards, roundStatus, roundWagers])

    useEffect(() => {
        if (!isActive || roundStatus !== 'settled' || !fastDeal || !canDeal ||
            strategyMistakeInHandRef.current) return
        const timer = window.setTimeout(deal, 0)
        return () => window.clearTimeout(timer)
    }, [canDeal, deal, fastDeal, isActive, roundStatus])

    function executeKeyCommand(code: string) {
        if ('KeyL' == code) {
            deal()
        } else if ('KeyH' == code) {
            hit()
        } else if ('KeyP' == code) {
            split()
        } else if ('KeyS' == code) {
            stand()
        } else if ('KeyU' == code) {
            surrender()
        } else if ('KeyB' == code) {
            setBet(minBetCents)
        } else if ('KeyN' == code) {
            setBet(maxBetCents)
        } else if ('KeyD' == code) {
            double()
        } else if ('KeyR' == code) {
            reset()
        } else if ('KeyC' == code) {
            count()
        } else if ('KeyI' == code) {
            increaseBet()
        } else if ('KeyK' == code) {
            decreaseBet()
        }
    }

    function filterDealerCardDisplay(card: ShoeCard, index: number): string {
        if (index === 0 && roundStatus === 'player') {
            if (cardsAreBlue) {
                return card1Bsvg
            } else {
                return card2Bsvg
            }
        } else {
            return card.image
        }
    }

    useEffect(() => {
        if (!isActive) return
        const deeDog = async (e: KeyboardEvent) => {
            executeKeyCommand(e.code)
        }
        const handleKeyDown =
            (e: KeyboardEvent) => deeDog(e)
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [executeKeyCommand, isActive, shoe])

    return <main className={`blackjack-felt${showHalfCards ? ' half-cards' : ''}`}>
        <div className="dealer-area">
            <div className="dealer-section">
                {showDealerDetails && dealerCards.length > 0 &&
                    <div className="dealer-hand-status" aria-live="polite">
                        Dealer {roundStatus === 'player' ? 'up card' : 'total'}:{' '}
                        {roundStatus === 'player'
                            ? dealerCards[1]?.rank
                            : getHandTotal(dealerCards)}
                    </div>}
                <div className="card-row"><div className="card-stack" style={{width: `${dealerCardStackWidthInches}in`}}>
                    {dealerCards.map(function(d, index) {
                        return <div
                                className="card-viewport"
                                style={{ left: `${index * cardOffsetInches * cardScale}in`, zIndex: index + 1 }}
                                key={d.id}>
                            <img
                                className="card"
                                src={filterDealerCardDisplay(d, index)}
                                alt={`card ${index}`}
                            />
                        </div>
                    })}
                </div></div>
            </div>
            <aside className="dealer-summary" aria-label="Stake and buy-ins">
                <div>
                    <strong>Stake</strong>
                    <output>{formatCurrency(netStakeCents)}</output>
                </div>
                <div>
                    <strong>Buy-ins</strong>
                    <output>{buyInCount}</output>
                </div>
            </aside>
        </div>
        <div className="player-hands">
        {playerCards.map((hand, handIndex) => {
            const evaluation = gameState.playerHandEvaluations[handIndex]
            const wager = roundWagers[handIndex]
            const isActive = gameState.activeHandIndex === handIndex
            const cardStackWidthInches = cardScale * Math.max(
                minimumCardStackWidthInches,
                cardWidthInches + (hand.length - 1) * cardOffsetInches
            )
            const status = evaluation?.isBusted
                ? 'BUSTED'
                : evaluation?.isSurrendered
                    ? 'SURRENDERED'
                : evaluation?.isStand
                    ? 'STOOD'
                    : evaluation?.isDouble
                        ? 'DOUBLED'
                        : evaluation?.isComplete
                            ? 'COMPLETE'
                            : isActive
                                ? 'ACTIVE'
                                : 'WAITING'
            const handValue = getHandValue(hand)
            const isBlackjack = hand.length === 2 && handValue.total === 21 && !wager?.isSplit
            const handStatusText = isBlackjack
                ? 'Blackjack!'
                : `${status} - ${handValue.isSoft ? 'Soft ' : 'Total '}${handValue.total}`
            return <div
                className={`card-row player-hand${isActive ? ' player-hand-active' : ''}${evaluation?.isBusted ? ' player-hand-busted' : ''}`}
                key={`hand-${handIndex}`}
                role="group"
                aria-label={`Player hand ${handIndex + 1}: ${handStatusText}`}>
                <div className="player-hand-status" aria-live={isActive ? 'polite' : undefined}>
                    Hand {handIndex + 1} - {handStatusText}
                </div>
                <div className="card-stack" style={{width: `${cardStackWidthInches}in`}}>
                    {hand.map((d, index) =>
                        <div
                            className="card-viewport"
                            style={{ left: `${index * cardOffsetInches * cardScale}in`, zIndex: index + 1 }}
                            key={d.id}>
                            <img
                                className="card"
                                src={d.image}
                                alt={`hand ${handIndex + 1} card ${index + 1}`}
                            />
                        </div>
                    )}
                    <span
                        className="card-stack-label"
                        style={{ left: `${((hand.length - 1) * cardOffsetInches + cardWidthInches) * cardScale}in` }}>
                        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                    </span>
                </div>
                {wager &&
                    <div className="player-hand-wager">
                        <div className="player-hand-wager-pile">
                            <ChipStack
                                amountCents={wager.betCents}
                                label={`Bet on hand ${handIndex + 1}`}
                                halfSize={showHalfCards} />
                            <div>
                                <strong>Bet</strong>
                                <output>{formatCurrency(wager.betCents)}</output>
                            </div>
                        </div>
                        {wager.doubleBetCents > 0 &&
                            <div className="player-hand-wager-pile">
                                <ChipStack
                                    amountCents={wager.doubleBetCents}
                                    label={`Double bet on hand ${handIndex + 1}`}
                                    halfSize={showHalfCards} />
                                <div>
                                    <strong>Double</strong>
                                    <output>{formatCurrency(wager.doubleBetCents)}</output>
                                </div>
                            </div>}
                    </div>}
            </div>
        })}
        </div>


        <p className="game-actions">
            {canDeal && <button onClick={() => deal()}>Deal (L)</button>}
            {canSetMinBet && <button onClick={() => setBet(minBetCents)} title="Min Bet">Min (B)</button>}
            {canSetMaxBet && <button onClick={() => setBet(maxBetCents)} title="Max Bet">Max (N)</button>}
            {canChooseBet && <button onClick={() => increaseBet()} title="Increase Bet">Increase Bet (I)</button>}
            {canChooseBet && <button onClick={() => decreaseBet()} title="Decrease Bet">Decrease Bet (K)</button>}
            {canActOnActiveHand && <button onClick={() => stand()}>Stand (S)</button>}
            {canActOnActiveHand && <button onClick={() => hit()}>Hit (H)</button>}
            {canSurrenderActiveHand && <button onClick={() => surrender()}>Surrender (U)</button>}
            {canSplitActiveHand && <button onClick={() => split()}>Split (P)</button>}
            {canDoubleActiveHand && <button onClick={() => double()}>Double (D)</button>}
            {roundStatus === 'player' && <button onClick={() => reset()}>Reset (R)</button>}
            <button onClick={() => count()}>Count (C)</button>
        </p>

    {strategyMistake &&
        <aside className="strategy-mistake-message" role="alert">
            <strong>Basic strategy mistake:</strong>{' '}
            You chose {strategyActionLabels[strategyMistake.chosenAction]}; <Link to="/strategy">Basic strategy</Link> recommends{' '}
            {strategyActionLabels[strategyMistake.recommendedAction]}.
            <pre className="strategy-mistake-chart">
                <code>{strategyMistake.header}{'\n'}{strategyMistake.line}</code>
            </pre>
        </aside>}
    <h1>{msg}</h1>
        <ChipTray
            halfSize={showHalfCards}
            nextBetCents={nextBetCents}
            chipsCents={chipsCents}
            maxBetCents={maxBetCents}
            handsSinceLastMistake={handsSinceLastMistake}
            hiLoCount={showCount ? hiLoCount : null}
            onAddChip={addChipToBet}
            onClearBet={clearBet}
            disabled={isRoundInProgress}
        />
        <DynamicFooter/>
        </main>
}
