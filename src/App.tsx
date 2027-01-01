import './App.css'
import './Fas21Felt.tsx'

import {Fas21Felt} from "./Fas21Felt.tsx";
import {SkillTest} from "./skilltest/SkillTest.tsx";
import {BrowserRouter, Link, Route, Routes, useLocation} from "react-router-dom";
import {Configuration} from "./game/config/Configuration.tsx";
import {StrategyChart} from "./game/StrategyChart.tsx";
import {useState} from "react";

function App() {
    return <BrowserRouter><AppContent/></BrowserRouter>
}

function AppContent() {
    const location = useLocation()
    const isHome = location.pathname === '/'
    const [numberOfDecks, setNumberOfDecks] = useState<number>(8)
    const [buyInCents, setBuyInCents] = useState<number>(30000)
    const [minBetCents, setMinBetCents] = useState<number>(500)
    const [maxBetCents, setMaxBetCents] = useState<number>(50000)
    const [betIncrementCents, setBetIncrementCents] = useState<number>(500)
    const [fastDeal, setFastDeal] = useState<boolean>(false)
    const [skipEasy, setSkipEasy] = useState<boolean>(false)
    const [dealerHitsSoft17, setDealerHitsSoft17] = useState<boolean>(true)
    const [doubleAfterSplitAllowed, setDoubleAfterSplitAllowed] = useState<boolean>(true)
    const [hitSplitAces, setHitSplitAces] = useState<boolean>(false)
    const [allowSurrender, setAllowSurrender] = useState<boolean>(false)
    const [showHalfCards, setShowHalfCards] = useState<boolean>(true)
    const [showDealerDetails, setShowDealerDetails] = useState<boolean>(false)

    return (
        <>
            <nav className={`app-nav${showHalfCards ? ' half-cards' : ''}`} aria-label="Main navigation">
                <Link to="/"
                      title="Fas21 Blackjack Game"
                >Home</Link>
                <Link to="/strategy"
                      title="Basic Strategy Chart"
                >Basic</Link>
                <Link to="/config"
                      title="Fas21 Blackjack Configuration"
                >Config</Link>
                <Link to="/test"
                      title="Test your pure card counting skills, by going through a shoe card by card."
                >Test</Link>
                <a href="/dt.html"
                   title="Desktop (caution: this is outside the game. To avoid losing your settings, open in new tab."
                >Desk</a>
            </nav>
            <div hidden={!isHome}>
                <Fas21Felt
                    numberOfDecks={numberOfDecks}
                    buyInCents={buyInCents}
                    minBetCents={minBetCents}
                    maxBetCents={maxBetCents}
                    betIncrementCents={betIncrementCents}
                    fastDeal={fastDeal}
                    skipEasy={skipEasy}
                    dealerHitsSoft17={dealerHitsSoft17}
                    doubleAfterSplitAllowed={doubleAfterSplitAllowed}
                    hitSplitAces={hitSplitAces}
                    allowSurrender={allowSurrender}
                    showHalfCards={showHalfCards}
                    showDealerDetails={showDealerDetails}
                    isActive={isHome}
                />
            </div>
            <Routes>
                <Route path="/strategy" element={<StrategyChart/>}/>
                <Route path="/config" element={<Configuration
                    numberOfDecks={numberOfDecks}
                    onNumberOfDecksChange={setNumberOfDecks}
                    buyInCents={buyInCents}
                    onBuyInChange={setBuyInCents}
                    minBetCents={minBetCents}
                    onMinBetChange={setMinBetCents}
                    maxBetCents={maxBetCents}
                    betIncrementCents={betIncrementCents}
                    onBetIncrementChange={setBetIncrementCents}
                    onMaxBetChange={setMaxBetCents}
                    fastDeal={fastDeal}
                    onFastDealChange={setFastDeal}
                    skipEasy={skipEasy}
                    onSkipEasyChange={setSkipEasy}
                    dealerHitsSoft17={dealerHitsSoft17}
                    onDealerHitsSoft17Change={setDealerHitsSoft17}
                    doubleAfterSplitAllowed={doubleAfterSplitAllowed}
                    onDoubleAfterSplitAllowedChange={setDoubleAfterSplitAllowed}
                    hitSplitAces={hitSplitAces}
                    onHitSplitAcesChange={setHitSplitAces}
                    allowSurrender={allowSurrender}
                    onAllowSurrenderChange={setAllowSurrender}
                    showHalfCards={showHalfCards}
                    onShowHalfCardsChange={setShowHalfCards}
                    showDealerDetails={showDealerDetails}
                    onShowDealerDetailsChange={setShowDealerDetails}
                />}/>
                <Route path="/test" element={<SkillTest/>}/>
            </Routes>
        </>
    )
}

export default App
