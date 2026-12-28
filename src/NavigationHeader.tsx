import { Link } from "react-router-dom";

export function NavigationHeader() {
    return (
        <nav>
            <Link to="/">Home</Link>
            <Link to="/test">Test</Link>
        </nav>
    )
}
