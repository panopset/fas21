import * as React from "react";

export interface MsgProps {
    msg: string;
    setMsg: React.Dispatch<React.SetStateAction<string>>;
}
