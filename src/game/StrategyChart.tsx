import {Fragment} from 'react'
import {rawData, type StrategyCategory} from './Strategy.tsx'

const easyStrategyRows: Record<StrategyCategory, Set<string>> = {
    hard: new Set(['7', '17', '18+']),
    soft: new Set(['20+']),
    split: new Set(['8,8', 'A,A'])
}
const easyStrategyLegend = '#Easy to remember lines are in green.'
const easyStrategyColor = {color: '#00ff00'}

export function StrategyChart() {
    let category: StrategyCategory | null = null

    return <main className="strategy-chart-page">
        <h1>Basic Strategy Chart</h1>
        <pre><code>{rawData.map((line, index) => {
            const trimmedLine = line.trim()
            const headerCategory = (['hard', 'soft', 'split'] as const)
                .find(candidate => trimmedLine.toLowerCase().startsWith(candidate))
            if (headerCategory) category = headerCategory

            const rowKey = trimmedLine.split(/\s+/)[0]
            const isEasyLine = category !== null && easyStrategyRows[category].has(rowKey)
            const isEasyLegend = line === easyStrategyLegend

            return <Fragment key={index}>
                <span
                    style={isEasyLine ? easyStrategyColor : undefined}>
                    {isEasyLegend
                        ? <>#Easy to remember lines are in <span style={easyStrategyColor}>green</span>.</>
                        : line}
                </span>
                {index < rawData.length - 1 ? '\n' : ''}
            </Fragment>
        })}</code></pre>
    </main>
}
