import type * as React from "react";
import type {ShoeCard} from "./shuffler.tsx";

export interface ShoeProps {
    shoe?: ShoeCard[];
    setShoe?: React.Dispatch<React.SetStateAction<ShoeCard[]>>;
}
