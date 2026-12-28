import {rawData} from './Strategy.tsx'

export function StrategyChart() {
    return <main className="strategy-chart-page">
        <h1>Basic Strategy Chart</h1>
        <pre><code>{rawData.join('\n')}</code></pre>
    </main>
}
