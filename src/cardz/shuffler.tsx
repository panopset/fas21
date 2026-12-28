import card2Csvg from '../images/poker-qr-plain/2C.svg';
import card2Dsvg from '../images/poker-qr-plain/2D.svg';
import card2Hsvg from '../images/poker-qr-plain/2H.svg';
import card2Ssvg from '../images/poker-qr-plain/2S.svg';
import card3Csvg from '../images/poker-qr-plain/3C.svg';
import card3Dsvg from '../images/poker-qr-plain/3D.svg';
import card3Hsvg from '../images/poker-qr-plain/3H.svg';
import card3Ssvg from '../images/poker-qr-plain/3S.svg';
import card4Csvg from '../images/poker-qr-plain/4C.svg';
import card4Dsvg from '../images/poker-qr-plain/4D.svg';
import card4Hsvg from '../images/poker-qr-plain/4H.svg';
import card4Ssvg from '../images/poker-qr-plain/4S.svg';
import card5Csvg from '../images/poker-qr-plain/5C.svg';
import card5Dsvg from '../images/poker-qr-plain/5D.svg';
import card5Hsvg from '../images/poker-qr-plain/5H.svg';
import card5Ssvg from '../images/poker-qr-plain/5S.svg';
import card6Csvg from '../images/poker-qr-plain/6C.svg';
import card6Dsvg from '../images/poker-qr-plain/6D.svg';
import card6Hsvg from '../images/poker-qr-plain/6H.svg';
import card6Ssvg from '../images/poker-qr-plain/6S.svg';
import card7Csvg from '../images/poker-qr-plain/7C.svg';
import card7Dsvg from '../images/poker-qr-plain/7D.svg';
import card7Hsvg from '../images/poker-qr-plain/7H.svg';
import card7Ssvg from '../images/poker-qr-plain/7S.svg';
import card8Csvg from '../images/poker-qr-plain/8C.svg';
import card8Dsvg from '../images/poker-qr-plain/8D.svg';
import card8Hsvg from '../images/poker-qr-plain/8H.svg';
import card8Ssvg from '../images/poker-qr-plain/8S.svg';
import card9Csvg from '../images/poker-qr-plain/9C.svg';
import card9Dsvg from '../images/poker-qr-plain/9D.svg';
import card9Hsvg from '../images/poker-qr-plain/9H.svg';
import card9Ssvg from '../images/poker-qr-plain/9S.svg';
import cardACsvg from '../images/poker-qr-plain/AC.svg';
import cardADsvg from '../images/poker-qr-plain/AD.svg';
import cardAHsvg from '../images/poker-qr-plain/AH.svg';
import cardASsvg from '../images/poker-qr-plain/AS.svg';
import cardJCsvg from '../images/poker-qr-plain/JC.svg';
import cardJDsvg from '../images/poker-qr-plain/JD.svg';
import cardJHsvg from '../images/poker-qr-plain/JH.svg';
import cardJSsvg from '../images/poker-qr-plain/JS.svg';
import cardKCsvg from '../images/poker-qr-plain/KC.svg';
import cardKDsvg from '../images/poker-qr-plain/KD.svg';
import cardKHsvg from '../images/poker-qr-plain/KH.svg';
import cardKSsvg from '../images/poker-qr-plain/KS.svg';
import cardQCsvg from '../images/poker-qr-plain/QC.svg';
import cardQDsvg from '../images/poker-qr-plain/QD.svg';
import cardQHsvg from '../images/poker-qr-plain/QH.svg';
import cardQSsvg from '../images/poker-qr-plain/QS.svg';
import cardTCsvg from '../images/poker-qr-plain/TC.svg';
import cardTDsvg from '../images/poker-qr-plain/TD.svg';
import cardTHsvg from '../images/poker-qr-plain/TH.svg';
import cardTSsvg from '../images/poker-qr-plain/TS.svg';

export type ShoeCard = {
    id: string;
    rank: string;
    suit: string;
    image: string;
};

export type AbstractShoe = {
    cards: ShoeCard[];
    nextCardIndex: number;
};

const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', 'A', 'J', 'K', 'Q', '10'];
const suits = ['C', 'D', 'H', 'S'];
const cardImages = [
    card2Csvg, card2Dsvg, card2Hsvg, card2Ssvg,
    card3Csvg, card3Dsvg, card3Hsvg, card3Ssvg,
    card4Csvg, card4Dsvg, card4Hsvg, card4Ssvg,
    card5Csvg, card5Dsvg, card5Hsvg, card5Ssvg,
    card6Csvg, card6Dsvg, card6Hsvg, card6Ssvg,
    card7Csvg, card7Dsvg, card7Hsvg, card7Ssvg,
    card8Csvg, card8Dsvg, card8Hsvg, card8Ssvg,
    card9Csvg, card9Dsvg, card9Hsvg, card9Ssvg,
    cardACsvg, cardADsvg, cardAHsvg, cardASsvg,
    cardJCsvg, cardJDsvg, cardJHsvg, cardJSsvg,
    cardKCsvg, cardKDsvg, cardKHsvg, cardKSsvg,
    cardQCsvg, cardQDsvg, cardQHsvg, cardQSsvg,
    cardTCsvg, cardTDsvg, cardTHsvg, cardTSsvg
];

const singleDeck = cardImages.map((image, index) => ({
    rank: ranks[Math.floor(index / suits.length)],
    suit: suits[index % suits.length],
    image
}));

export function createShoe(deckCount: number): AbstractShoe {
    if (!Number.isInteger(deckCount) || deckCount < 1) {
        throw new RangeError('A shoe must contain at least one whole deck.');
    }

    const cards = Array.from({length: deckCount}, (_, deckIndex) =>
        singleDeck.map(card => ({...card, id: `${deckIndex}-${card.rank}${card.suit}`} ))
    ).flat();

    for (let i = cards.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }

    return {cards, nextCardIndex: 0};
}

export function drawCard(shoe: AbstractShoe): {card: ShoeCard; shoe: AbstractShoe} | null {
    const card = shoe.cards[shoe.nextCardIndex];
    if (!card) return null;

    return {
        card,
        shoe: {...shoe, nextCardIndex: shoe.nextCardIndex + 1}
    };
}
