import type {ShoeProps} from "./ShoeProps.tsx";

export function Shoe({shoe}: ShoeProps) {
    if (shoe) {
        return (
            <>
                <div>
                    <p>
                        {shoe.map(function (card) {
                            return (<span key={card.id}>|</span>)
                        })}
                    </p>
                </div>
            </>
        )
    } else {
        return (<></>)
    }
}
