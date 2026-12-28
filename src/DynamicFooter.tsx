import {DetailsFull} from "./details/DetailsFull.tsx";
import {DetailsPanopsetCEO} from "./details/DetailsPanopsetCEO.tsx";
import {useState} from "react";

export function DynamicFooter() {
    const [dspDtls, setDspDtls] = useState<boolean>(false)

    function hdlShowDetChange() {
        if (setDspDtls) {
            setDspDtls(!dspDtls)
        }
    }

    return <footer className="app-footer">
        <label>
            <input type="checkbox" onChange={hdlShowDetChange}/>
            Details
        </label>
        <b>Disclaimer:</b>{' '}
        This game <a href="https://gamblersanonymous.org">will only lead you to ruin</a>, whether or not it has any bugs.{' '}
        <DetailsFull dspDtls={dspDtls}/>
        <b>Card images:</b> <a href="https://www.me.uk/cards">www.me.uk/cards</a>.{' '}
        <b>Programmer:</b> Microsoft Copilot
        <DetailsPanopsetCEO dspDtls={dspDtls}/>
    </footer>
}