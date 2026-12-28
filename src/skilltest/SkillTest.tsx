import {useEffect, useState, useMemo} from "react";
import {DynamicFooter} from "../DynamicFooter.tsx";
import {createShoe, type AbstractShoe, type ShoeCard} from "../cardz/shuffler.tsx";
import './st.css'
const DECKS = 8;
const CUT_CARD = 312; // 75% of the 416-card shoe; burn card is separate.

function hiloValue(rank: string) {
    if (['2', '3', '4', '5', '6'].includes(rank)) return 1;
    if (['10', 'J', 'Q', 'K', 'A'].includes(rank)) return -1;
    return 0;
}

function formatDuration(ms: number) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor(ms / 1000) % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function PlayingCard({card}: {card: ShoeCard | null}) {
    if (!card) return null;
    return <img className="playing-card" src={card.image} alt={`${card.rank} of ${card.suit}`} />;
}

export function SkillTest() {
    const [shoe, setShoe] = useState<AbstractShoe>(() => createShoe(DECKS));
    const [dealt, setDealt] = useState(0);
    const [guess, setGuess] = useState('');
    const [result, setResult] = useState({correct: false, message: ''});
    const [startTime, setStartTime] = useState<number | null>(null);
    const [finishTime, setFinishTime] = useState<number | null>(null);
    const [now, setNow] = useState(Date.now());

    const atCut = dealt === CUT_CARD;
    const currentCard = dealt > 0 ? shoe.cards[dealt] : null; // shoe.cards[0] is the hidden burn card.
    const actualCount = useMemo(
        () => shoe.cards.slice(1, CUT_CARD + 1).reduce((sum, card) => sum + hiloValue(card.rank), 0),
        [shoe]
    );
    const elapsed = startTime === null ? null : Math.max(0, (finishTime ?? now) - startTime);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.repeat) return;
            executeKeyCommand(event.code);
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [dealt]);

    useEffect(() => {
        if (startTime === null || finishTime !== null) return undefined;
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, [startTime, finishTime]);

    function executeKeyCommand(code: string) {
        if ('KeyL' == code) {
            dealNext()
        } else if ('KeyR' == code) {
            newShoe()
        }
    }

    function dealNext() {
        if (atCut) return;
        const stamp = Date.now();
        if (dealt === 0) {
            setStartTime(stamp);
            setNow(stamp);
        }
        if (dealt === CUT_CARD - 1) setFinishTime(stamp);
        setDealt(value => value + 1);
        setResult({correct: false, message: ''});
    }

    function newShoe() {
        setShoe(createShoe(DECKS));
        setDealt(0);
        setGuess('');
        setResult({correct: false, message: ''});
        setStartTime(null);
        setFinishTime(null);
        setNow(Date.now());
    }

    function checkCount(event: { preventDefault: () => void; }) {
        event.preventDefault();
        if (!/^-?\d+$/.test(guess.trim())) {
            setResult({ correct: false, message: 'Enter a whole-number running count.' });
            return;
        }
        const correct = Number(guess) === actualCount;
        setResult({
            correct,
            message: correct
                ? 'Excellent. You tracked all 312 cards accurately.'
                : `Not quite. The correct running count was ${actualCount > 0 ? '+' : ''}${actualCount}.`
        });
    }

    const progress = (dealt / CUT_CARD) * 100;

    return <>
        <p className="skilltest-intro">
            You can not call yourself a card counter unless you have the basic strategy cold, and can get through this
            test in under two minutes. As of this writing, the author takes well over twice that time, and has never
            gotten it exact.
        </p>


            <div className="casino-shell">
                <div className="brand-banner">
                    <span className="banner-suit">♠</span>
                    <div>
                        <div className="brand-title">Hi-Lo Card Counting Drill</div>
                        <div className="brand-subtitle">Sharpen Your Counting Skills</div>
                    </div>
                    <span className="banner-suit">♠</span>
                </div>

                <section className="status-bar" aria-label="Shoe information">
                    <div className="status-item">
                        <div className="status-icon deck-icon"><span>▤</span></div>
                        <div><strong>8 Decks</strong><small>(416 Cards)</small></div>
                    </div>
                    <div className="status-item">
                        <div className="status-icon flame">♨</div>
                        <div><strong>Burn Card</strong><small>(First Card)</small></div>
                    </div>
                    <div className="status-item penetration">
                        <div className="progress-ring"><span>75%</span></div>
                        <div><strong>Penetration</strong><small>(312 Cards)</small></div>
                    </div>
                    <div className="status-item timer-item">
                        <div className="status-icon stopwatch">◷</div>
                        <div><strong>Timer</strong><small className="timer-value">{elapsed === null ? '00:00' : formatDuration(elapsed)}</small></div>
                    </div>
                </section>

                <section className="progress-strip" aria-label="Shoe progress">
                    <div className="progress-label"><span>Cards dealt</span><strong>{dealt} <i>/</i> {CUT_CARD}</strong></div>
                    <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={CUT_CARD} aria-valuenow={dealt}>
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                </section>

                <section className="felt-table">

                    <div className="card-zone" aria-live="polite">
                        <div className="deal-progress">{dealt} of {CUT_CARD} exposed cards</div>
                        {currentCard ? <PlayingCard card={currentCard} /> : (
                            <div className="card-back"><div className="card-back-inner"><span>♠</span><small>HI • LO</small></div></div>
                        )}
                    </div>

                    <div className="count-reminder">
                        <div className="reminder-title">Running Count</div>
                        <div className="question-mark">?</div>
                        <div className="reminder-caption">Not displayed</div>
                    </div>

                    <div className="deal-controls">
                        {!atCut ? (
                            <button className="gold-button deal-button" onClick={dealNext}>
                                {dealt === 0 ? 'Deal (L) First Card' : 'Deal (L) Next Card'} <span>→</span>
                            </button>
                        ) : (
                            <div className="cut-badge"><span>✦</span> CUT CARD REACHED <span>✦</span></div>
                        )}
                    </div>

                    {atCut && (
                        <form className="verification-panel" onSubmit={checkCount}>
                            <div className="verification-heading">Count Verification</div>
                            <p>At the cut card (312 cards), enter your count:</p>
                            <div className="verification-row">
                                <input
                                    aria-label="Your running count"
                                    type="number"
                                    step="1"
                                    value={guess}
                                    onChange={event => { setGuess(event.target.value); setResult({correct: false, message: ''}); }}
                                    placeholder="Your count"
                                    autoFocus
                                />
                                <button className="gold-button" type="submit">Check Count</button>
                            </div>
                            {result && <div className={`result-message ${result.correct ? 'success' : 'error'}`} role="status">{result.message}</div>}
                        </form>
                    )}
                </section>

                <div className="footer-bar">
                    <button className="new-shoe-button" onClick={newShoe} title="Shuffle New Shoer">↻ &nbsp; Reset (R)</button>
                    <span>8 decks · 1 hidden burn card · 75% penetration</span>
                    <span className="footer-rule">Practice tool only</span>
                </div>
            </div>
        <DynamicFooter/>
    </>
}
