import chipsSprite from '../images/chips.png'
import './chip-tray.css'

type ChipOption = {
    amount: number;
    label: string;
    column: number;
    row: number;
}

const chipOptions: ChipOption[] = [
    {amount: 100, label: '$1.00', column: 0, row: 0},
    {amount: 250, label: '$2.50', column: 0, row: 1},
    {amount: 500, label: '$5', column: 1, row: 1},
    {amount: 2500, label: '$25', column: 1, row: 0},
    {amount: 10000, label: '$100', column: 2, row: 0},
    {amount: 100000, label: '$1,000', column: 2, row: 1},
    {amount: 1000000, label: '$10,000', column: 3, row: 1},
    {amount: 10000000, label: '$100,000', column: 3, row: 0},
]
const betChipOptions = chipOptions.filter(chip =>
    chip.amount === 500 || chip.amount === 2500 || chip.amount === 10000
)
const stackDenominations = [...chipOptions].reverse()
const chipStackOffsetPx = 1
const chipSpriteHeightPx = 32
const minimumChipStackHeightPx = 48

type ChipTrayProps = {
    halfSize: boolean;
    nextBetCents: number;
    chipsCents: number;
    netStakeCents: number;
    buyInCount: number;
    maxBetCents: number;
    handsSinceLastMistake: number;
    hiLoCount: number | null;
    onAddChip: (amount: number) => void;
    onClearBet: () => void;
    disabled: boolean;
}

function formatCurrency(amountCents: number): string {
    const sign = amountCents < 0 ? '-' : ''
    return `${sign}$${(Math.abs(amountCents) / 100).toFixed(2)}`
}

function getStackChips(amountCents: number): ChipOption[] {
    let remainingCents = amountCents
    const chips: ChipOption[] = []

    for (const denomination of stackDenominations) {
        while (remainingCents >= denomination.amount) {
            chips.push(denomination)
            remainingCents -= denomination.amount
        }
    }

    return chips
}

export function ChipStack({
    amountCents,
    label,
    halfSize = false
}: {amountCents: number; label: string; halfSize?: boolean}) {
    const scale = halfSize ? 0.5 : 1
    const stackChips = getStackChips(amountCents)
    const stackHeightPx = Math.max(
        minimumChipStackHeightPx * scale,
        (chipSpriteHeightPx + Math.max(0, stackChips.length - 1) * chipStackOffsetPx) * scale
    )

    return <div
        className="chip-bankroll-stack"
        style={{width: `${88 * scale}px`, height: `${stackHeightPx}px`}}
        role="img"
        aria-label={`${label}: ${formatCurrency(amountCents)}`}>
        {stackChips.map((chip, index) =>
            <span
                className="chip-sprite chip-stack-item"
                key={`${chip.label}-${index}`}
                aria-hidden="true"
                style={{
                    backgroundImage: `url(${chipsSprite})`,
                    width: `${64 * scale}px`,
                    height: `${32 * scale}px`,
                    backgroundSize: `${256 * scale}px ${64 * scale}px`,
                    backgroundPosition: `${-chip.column * 64 * scale}px ${-chip.row * 32 * scale}px`,
                    left: `${index * 2 * scale}px`,
                    bottom: `${index * chipStackOffsetPx * scale}px`,
                    zIndex: index + 1
                }}
            />
        )}
    </div>
}

export function ChipTray({
    halfSize,
    nextBetCents,
    chipsCents,
    netStakeCents,
    buyInCount,
    maxBetCents,
    handsSinceLastMistake,
    hiLoCount,
    onAddChip,
    onClearBet,
    disabled
}: ChipTrayProps) {
    const chipScale = halfSize ? 0.5 : 1

    return <section className="chip-tray" aria-label="Chip tray">
        <div className="chip-tray-streak" aria-label="Game counts">
            <div className="chip-tray-streak-item" aria-label="Basic strategy streak">
                {nextBetCents === 0
                    ? <span>Please place your bet.</span>
                    : <>
                        <span>Hands since last basic strategy mistake</span>
                        <strong aria-live="polite">{handsSinceLastMistake}</strong>
                    </>}
            </div>
            {hiLoCount !== null &&
                <div className="chip-tray-streak-item" aria-label="Current Hi-Lo count">
                    <span>Current Hi-Lo count</span>
                    <strong aria-live="polite">{hiLoCount}</strong>
                </div>}
        </div>

        <div className="chip-tray-content">
            <div className="chip-tray-options">
                {betChipOptions.map(chip =>
                    <button
                        className="chip-option"
                        key={chip.label}
                        type="button"
                        onClick={() => onAddChip(chip.amount)}
                        disabled={disabled || nextBetCents + chip.amount > maxBetCents}
                        aria-label={`Add ${chip.label} chip to next bet`}>
                        <span
                            className="chip-sprite"
                            aria-hidden="true"
                            style={{
                                backgroundImage: `url(${chipsSprite})`,
                                width: `${64 * chipScale}px`,
                                height: `${32 * chipScale}px`,
                                backgroundSize: `${256 * chipScale}px ${64 * chipScale}px`,
                                backgroundPosition: `${-chip.column * 64 * chipScale}px ${-chip.row * 32 * chipScale}px`
                            }}
                        />
                        <span>{chip.label}</span>
                    </button>
                )}
            </div>
            <div className="chip-tray-stacks">
                <div className="chip-tray-pile">
                    <ChipStack amountCents={chipsCents} label="Chips" halfSize={halfSize} />
                    <div>
                        <strong>Chips</strong>
                        <output>{formatCurrency(chipsCents)}</output>
                    </div>
                </div>
                <div className="chip-tray-summary">
                    <div>
                        <strong>Stake</strong>
                        <output>{formatCurrency(netStakeCents)}</output>
                    </div>
                    <div>
                        <strong>Buy-ins</strong>
                        <output>{buyInCount}</output>
                    </div>
                </div>
                {!disabled &&
                    <div className="chip-tray-pile">
                        <ChipStack amountCents={nextBetCents} label="Next bet" halfSize={halfSize} />
                        <div>
                            <strong>Next bet</strong>
                            <output>{formatCurrency(nextBetCents)}</output>
                        </div>
                        <button type="button" onClick={onClearBet} disabled={nextBetCents === 0}>
                            Clear
                        </button>
                    </div>
                }
            </div>
        </div>
    </section>
}
