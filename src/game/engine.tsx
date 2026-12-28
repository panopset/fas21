export function getCardValue(card: string): number {
    if (card == "cardTDsvg") {
        return 10
    }
    return 0
}

export function canSplit(playerCards: string[][], handstand: boolean[]): boolean {
    if (playerCards.length > 1) {
        for (let i = 0; i < playerCards.length; i++) {
            if (handstand.length > i && handstand[i]) {
                return false
            }
            if (canSplitHand(playerCards[i])) {

            }
        }
        if (getCardValue(playerCards[0][0]) == getCardValue(playerCards[0][1])) {
            return true
        } else {
            return false
        }
    }
    return false
}

function canSplitHand(playerCards: string[]): boolean {
    if (playerCards.length > 1) {
    }
    return false
}

