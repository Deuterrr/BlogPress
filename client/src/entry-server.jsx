// import { StaticRouter } from "react-router-dom";

import pkg from "react-router-dom";
const { StaticRouter } = pkg;

import { renderToString } from "react-dom/server";

import App from "./App";


export function render(url) {
    return renderToString(
        <StaticRouter location={url}>
            <App />
        </StaticRouter>
    );
}