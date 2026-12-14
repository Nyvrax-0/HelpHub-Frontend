import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { useI18n } from '../../i18n/context'
import { DEFAULT_CENTER, formatDateTime } from '../../utils/format'
import { pin, TILE_ATTRIBUTION, TILE_URL } from './pin'

function FitBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 15 })
    else if (points.length === 1) map.setView(points[0], 15)
  }, [map, points])
  return null
}

// Все задачи с координатами на одной карте
export default function TasksMap({ tasks }) {
  const { t, pick } = useI18n()
  const points = useMemo(() => tasks.map((task) => [Number(task.latitude), Number(task.longitude)]), [tasks])
  return (
    <div className="map-box tall">
      <MapContainer center={DEFAULT_CENTER} zoom={12} scrollWheelZoom className="leaflet-box">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <FitBounds points={points} />
        {tasks.map((task, i) => (
          <Marker key={task.id} position={points[i]} icon={pin()}>
            <Popup>
              <div className="map-popup">
                {task.photos?.[0] && <img src={task.photos[0].url} alt="" />}
                <b>{pick(task, 'title')}</b>
                <div className="text-muted small">{formatDateTime(task.starts_at)} · {task.ngo.username}</div>
                <div className="small">{t('Набрано волонтёров')}: {task.confirmed_count} {t('из')} {task.volunteers_needed}</div>
                <Link to={`/tasks/${task.id}`} className="btn btn-primary btn-sm mt-2 w-100 text-white">{t('Подробнее')}</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
