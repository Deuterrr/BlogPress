import { BrowserRouter } from "react-router-dom";
import { hydrateRoot } from "react-dom/client";

import "./index.css";

import App from "./App";

hydrateRoot(
    document.getElementById("root"), 
    <BrowserRouter>
        <App />
    </BrowserRouter>
);