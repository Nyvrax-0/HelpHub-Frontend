// Свой значок-метка для Leaflet (стандартная картинка Leaflet ломается при сборке Vite)
import L from 'leaflet'

export const pin = (accent = false) =>
  L.divIcon({
    className: '',
    html: `<span class="map-pin${accent ? ' accent' : ''}"><i class="bi bi-heart-fill"></i></span>`,
    iconSize: [36, 44],
    iconAnchor: [18, 42],
    popupAnchor: [0, -38],
  })

export const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

// 42.87461234 -> "42.874612" (API принимает не больше 6 знаков после точки)
export const round6 = (n) => Number(n).toFixed(6)
