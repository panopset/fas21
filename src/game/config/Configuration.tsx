import {DynamicFooter} from "../../DynamicFooter.tsx";
import "./Configuration.css";

type ConfigurationProps = {
    numberOfDecks: number;
    onNumberOfDecksChange: (count: number) => void;
    buyInCents: number;
    onBuyInChange: (amountCents: number) => void;
    minBetCents: number;
    onMinBetChange: (amountCents: number) => void;
    maxBetCents: number;
    onMaxBetChange: (amountCents: number) => void;
    betIncrementCents: number;
    onBetIncrementChange: (amountCents: number) => void;
    fastDeal: boolean;
    onFastDealChange: (enabled: boolean) => void;
    skipEasy: boolean;
    onSkipEasyChange: (enabled: boolean) => void;
    dealerHitsSoft17: boolean;
    onDealerHitsSoft17Change: (enabled: boolean) => void;
    doubleAfterSplitAllowed: boolean;
    onDoubleAfterSplitAllowedChange: (enabled: boolean) => void;
    hitSplitAces: boolean;
    onHitSplitAcesChange: (enabled: boolean) => void;
    allowSurrender: boolean;
    onAllowSurrenderChange: (enabled: boolean) => void;
    showDealerDetails: boolean;
    onShowDealerDetailsChange: (enabled: boolean) => void;
    showHalfCards: boolean;
    onShowHalfCardsChange: (enabled: boolean) => void;
};

export function Configuration({
                                  numberOfDecks,
                                  onNumberOfDecksChange,
                                  buyInCents,
                                  onBuyInChange,
                                  minBetCents,
                                  onMinBetChange,
                                  maxBetCents,
                                  onMaxBetChange,
                                  betIncrementCents,
                                  onBetIncrementChange,
                                  fastDeal,
                                  onFastDealChange,
                                  skipEasy,
                                  onSkipEasyChange,
                                  dealerHitsSoft17,
                                  onDealerHitsSoft17Change,
                                  doubleAfterSplitAllowed,
                                  onDoubleAfterSplitAllowedChange,
                                  hitSplitAces,
                                  onHitSplitAcesChange,
                                  allowSurrender,
                                  onAllowSurrenderChange,
                                  showDealerDetails,
                                  onShowDealerDetailsChange,
                                  showHalfCards,
                                  onShowHalfCardsChange,
                              }: ConfigurationProps) {

    function parseCents(value: string): number {
        const dollars = Number(value)
        return Number.isFinite(dollars) && dollars >= 0 ? Math.round(dollars * 100) : 0
    }

    return (
        <main className="configuration-page">
            <h1>Config</h1>

            <section className="configuration-panel" aria-label="Game settings">
                <table className="configuration-table">
                    <tbody>
                    <tr>
                        <th scope="row"><label htmlFor="fast-deal">Fast deal</label></th>
                        <td>
                            <input
                                id="fast-deal"
                                type="checkbox"
                                checked={fastDeal}
                                onChange={event => onFastDealChange(event.target.checked)}
                                title="Skip showing hand result and just go to the next deal.  Having this option, by the way, is the whole reason I wrote this game."
                            />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="skip-easy">Skip easy</label></th>
                        <td>
                            <input
                                id="skip-easy"
                                type="checkbox"
                                checked={skipEasy}
                                onChange={event => onSkipEasyChange(event.target.checked)}
                            />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="number-of-decks">Number of Decks</label></th>
                        <td>
                            <select
                                id="number-of-decks"
                                onChange={event => onNumberOfDecksChange(Number(event.target.value))}
                                value={numberOfDecks}
                            >
                                <option value="1">Single deck</option>
                                <option value="2">Double deck</option>
                                <option value="6">Six decks</option>
                                <option value="8">Eight decks</option>
                            </select>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="buy-in">Buy-in</label></th>
                        <td>
                            <div className="configuration-currency">
                                <span aria-hidden="true">$</span>
                                <input
                                    id="buy-in"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={buyInCents / 100}
                                    onChange={event => onBuyInChange(parseCents(event.target.value))}
                                />
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="min-bet">Min Bet</label></th>
                        <td>
                            <div className="configuration-currency">
                                <span aria-hidden="true">$</span>
                                <input
                                    id="min-bet"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={minBetCents / 100}
                                    onChange={event => onMinBetChange(parseCents(event.target.value))}
                                />
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="max-bet">Max Bet</label></th>
                        <td>
                            <div className="configuration-currency">
                                <span aria-hidden="true">$</span>
                                <input
                                    id="max-bet"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={maxBetCents / 100}
                                    onChange={event => onMaxBetChange(parseCents(event.target.value))}
                                />
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="bet-increment">Bet Increment</label></th>
                        <td>
                            <div className="configuration-currency">
                                <span aria-hidden="true">$</span>
                                <input
                                    id="bet-increment"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={betIncrementCents / 100}
                                    onChange={event => onBetIncrementChange(parseCents(event.target.value))}
                                />
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="dealer-hits-soft-17">Dealer hits soft 17</label></th>
                        <td>
                            <input
                                id="dealer-hits-soft-17"
                                type="checkbox"
                                checked={dealerHitsSoft17}
                                onChange={event => onDealerHitsSoft17Change(event.target.checked)}
                            />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="double-after-split">Double after split</label></th>
                        <td>
                            <input
                                id="double-after-split"
                                type="checkbox"
                                checked={doubleAfterSplitAllowed}
                                onChange={event => onDoubleAfterSplitAllowedChange(event.target.checked)}
                            />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="hit-split-aces">Allow hit split aces</label></th>
                        <td>
                            <input
                                id="hit-split-aces"
                                type="checkbox"
                                checked={hitSplitAces}
                                onChange={event => onHitSplitAcesChange(event.target.checked)}
                            />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="allow-surrender">Allow surrender</label></th>
                        <td>
                            <input
                                id="allow-surrender"
                                type="checkbox"
                                checked={allowSurrender}
                                onChange={event => onAllowSurrenderChange(event.target.checked)}
                            />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <label htmlFor="show-half-cards">Small screen</label>
                        </th>
                        <td>
                            <input
                                id="show-half-cards"
                                type="checkbox"
                                checked={showHalfCards}
                                onChange={event => onShowHalfCardsChange(event.target.checked)}
                            />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label htmlFor="show-dealer-details">Show dealer details</label></th>
                        <td>
                            <input
                                id="show-dealer-details"
                                type="checkbox"
                                checked={showDealerDetails}
                                onChange={event => onShowDealerDetailsChange(event.target.checked)}
                            />
                        </td>
                    </tr>
                    </tbody>
                </table>
            </section>
            {minBetCents > maxBetCents &&
                <p role="alert">Min Bet must not be greater than Max Bet.</p>}
            <DynamicFooter/>
        </main>
    )
}
