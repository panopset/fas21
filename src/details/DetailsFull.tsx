import type {DetailsFullProps} from "./DetailsFullProps.tsx";

export function DetailsFull({dspDtls}: DetailsFullProps) {
    if (dspDtls) {
        return (
            <>
                Formerly JavaFX and Android application &quot;Panopset blackjack&quot;,
                fas21.com was created to no longer directly besmirch the
                reputation of panopset.com with a useless to society gambling app.
                Decades ago the old COBOL programmer tried to find a blackjack app that
                allowed you to skip to the next hand without caring about results,
                only flagging you if you make a basic strategy mistake. Thus, fas21 has
                a fast deal feature, that is the entire reason this game was created.
                ~&nbsp;
                <b>Stack:&nbsp;</b>
                <a href="https://react.com">React</a>,&nbsp;
                <a href="https://vite.io">Vite</a>,&nbsp;
                <a href="https://panopset.com/flywheel.html">Flywheel</a> ~&nbsp;
                <a href="https://squarespace.com">Squarespace</a> ~&nbsp;
                <a href="https://letsencrypt.com">Letsencrypt</a> ~&nbsp;
                <b>Host:&nbsp;</b><a href="https://digitalocean.com">Digitalocean</a> ~&nbsp;
                <b>Source:&nbsp;</b><a href="https://github.com/panopset/fas21">github:/panopset/fas21</a> ~&nbsp;
                <b>Version:&nbsp;</b>202701010101 ~&nbsp;
            </>
        )
    } else {
        return (
            <>
            </>
        )
    }
}
