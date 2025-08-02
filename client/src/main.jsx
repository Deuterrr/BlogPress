import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import ScrollToTop from "./shared/utils/ScrollToTop.js"
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root'))
  .render(
    <BrowserRouter>
      <ScrollToTop />
      <App />
    </BrowserRouter>
)