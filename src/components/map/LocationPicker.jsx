import { useEffect, useState } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { useI18n } from '../../i18n/context'
import { DEFAULT_CENTER } from '../../utils/format'
import { pin, round6, TILE_ATTRIBUTION, TILE_URL } from './pin'

function ClickToSet({ onPick }) {
  useMapEvents({ click: (e) => onPick([e.latlng.lat, e.latlng.lng]) })
  return null
}

function FlyTo({ point }) {
  const map = useMap()
  useEffect(() => {
    if (point) map.flyTo(point, Math.max(map.getZoom(), 16), { duration: 0.6 })
  }, [map, point])
  return null
}

// Выбор точки на карте: клик по карте / перетаскивание метки / поиск по адресу.
// value: {latitude, longitude} или пусто; onChange получает {latitude, longitude} строками или null.
export default function LocationPicker({ value, onChange, address, city }) {
  const { t } = useI18n()
  const point = value?.latitude ? [Number(value.latitude), Number(value.longitude)] : null
  const [flyTarget, setFlyTarget] = useState(null)
  const [searching, setSearching] = useState(false)
  const [note, setNote] = useState('')

  const set = ([lat, lng]) => onChange({ latitude: round6(lat), longitude: round6(lng) })

  // Поиск по адресу через OpenStreetMap (Nominatim). Если не нашёл — можно просто кликнуть по карте.
  const findAddress = async () => {
    const q = [address, city].filter(Boolean).join(', ')
    if (!q) return setNote(t('Сначала впишите город и адрес.'))
    setSearching(true)
    setNote('')
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`
      const [hit] = await fetch(url, { headers: { 'Accept-Language': 'ru' } }).then((r) => r.json())
      if (!hit) {
        setNote(t('Адрес не нашёлся — кликните по карте, где будет работа.'))
      } else {
        const p = [Number(hit.lat), Number(hit.lon)]
        set(p)
        setFlyTarget(p)
      }
    } catch {
      setNote(t('Поиск сейчас недоступен — кликните по карте.'))
    } finally {
      setSearching(false)
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap gap-2 mb-2">
        <button type="button" className="btn btn-soft btn-sm" onClick={findAddress} disabled={searching}>
          {searching ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="bi bi-search" />}
          {t('Найти по адресу')}
        </button>
        {point && (
          <button type="button" className="btn btn-soft btn-sm" onClick={() => onChange(null)}>
            <i className="bi bi-x-lg" />{t('Убрать точку')}
          </button>
        )}
      </div>
      <div className="map-box">
        <MapContainer center={point || DEFAULT_CENTER} zoom={point ? 16 : 12} scrollWheelZoom className="leaflet-box">
          <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
          <ClickToSet onPick={set} />
          {flyTarget && <FlyTo point={flyTarget} />}
          {point && (
            <Marker position={point} icon={pin(true)} draggable
              eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); set([p.lat, p.lng]) } }} />
          )}
        </MapContainer>
      </div>
      <p className="text-muted small mt-2 mb-0">
        <i className="bi bi-info-circle me-1" />
        {note || (point ? t('Метку можно перетащить. Задача появится на общей карте.') : t('Кликните по карте, чтобы отметить место работы.'))}
      </p>
    </div>
  )
}
