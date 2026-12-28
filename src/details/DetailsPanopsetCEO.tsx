import type {DetailsFullProps} from "./DetailsFullProps.tsx";

export function DetailsPanopsetCEO({dspDtls}: DetailsFullProps) {
    if (dspDtls) {
        return (
            <>
                , with a little guidance from Karl Dinwiddie.
            </>
        )
    } else {
        return (
            <>
                .
            </>
        )
    }
}
