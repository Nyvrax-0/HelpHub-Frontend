import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import { useI18n } from '../../i18n/context'
import { pin, TILE_ATTRIBUTION, TILE_URL } from './pin'

// Блок «Где это» на странице задачи: карта с меткой (если точки нет — Google-карта по адресу) и ссылки на 2ГИС / Google.
// children — вместо карты (например, редактор точки для НКО-автора).
export default function TaskLocation({ task, children, action }) {
  const { t } = useI18n()
  const query = [task.address, task.city].filter(Boolean).join(', ')
  const has = task.latitude != null
  const point = has ? [Number(task.latitude), Number(task.longitude)] : null
  const q = encodeURIComponent(has ? `${task.latitude},${task.longitude}` : query)
  const gis = has ? `https://2gis.kg/geo/${task.longitude},${task.latitude}` : `https://2gis.kg/search/${encodeURIComponent(query)}`

  return (
    <div className="hh-card hh-card-body">
      <div className="d-flex justify-content-between align-items-start gap-2">
        <h2 className="section-title"><i className="bi bi-map" />{t('Где это')}</h2>
        {action}
      </div>
      <p className="mb-3 fw-semibold"><i className="bi bi-geo-alt-fill text-danger me-1" />{query}</p>
      {children || (has ? (
        <div className="map-box">
          <MapContainer center={point} zoom={16} scrollWheelZoom={false} className="leaflet-box">
            <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
            <Marker position={point} icon={pin(true)} />
          </MapContainer>
        </div>
      ) : (
        <iframe className="map-frame" title={t('Карта')} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`} />
      ))}
      {!children && (
        <div className="d-flex flex-wrap gap-2 mt-3">
          <a className="btn btn-soft btn-sm" href={gis} target="_blank" rel="noreferrer">
            <i className="bi bi-signpost-2" />{t('Открыть в 2ГИС')}
          </a>
          <a className="btn btn-soft btn-sm" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">
            <i className="bi bi-google" />{t('Google Карты')}
          </a>
        </div>
      )}
    </div>
  )
}
