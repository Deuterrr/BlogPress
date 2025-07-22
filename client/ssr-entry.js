/**
 * A wrapper for entry-server.jsx so Flask (via Node) can call it.
 */

import { render } from "./src/entry-server.jsx";

const path = process.argv[2] || "/";
render(path).then((html) => {
  console.log(html);
});