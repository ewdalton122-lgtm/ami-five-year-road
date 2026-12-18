import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/overpass/400.css'
import '@fontsource/overpass/600.css'
import '@fontsource/overpass/700.css'
import '@fontsource/overpass/800.css'
import '@fontsource/overpass-mono/400.css'
import '@fontsource/overpass-mono/600.css'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/800.css'
import './styles/global.css'
import './styles/views.css'
import App from './App'
import { sfx } from './ui/sound'

// unlock audio on the first gesture (sound stays off until the user enables it)
addEventListener('pointerdown', () => sfx.unlock(), { once: true })

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
