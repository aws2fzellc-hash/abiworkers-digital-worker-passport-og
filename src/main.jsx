import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { captureSource } from '@/lib/attribution'

captureSource()

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)