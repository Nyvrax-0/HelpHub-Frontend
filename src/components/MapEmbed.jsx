// Карта по адресу задачи (Google Maps без ключа) и ссылки «открыть в 2ГИС / Google Картах»
export default function MapEmbed({ city, address }) {
  const query = [address, city].filter(Boolean).join(', ')
  const q = encodeURIComponent(query)
  return (
    <div className="hh-card hh-card-body">
      <h2 className="section-title"><i className="bi bi-map" />Где это</h2>
      <p className="mb-3 fw-semibold"><i className="bi bi-geo-alt-fill text-danger me-1" />{query}</p>
      <iframe className="map-frame" title="Карта" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`} />
      <div className="d-flex flex-wrap gap-2 mt-3">
        <a className="btn btn-soft btn-sm" href={`https://2gis.kg/search/${q}`} target="_blank" rel="noreferrer">
          <i className="bi bi-signpost-2" />Открыть в 2ГИС
        </a>
        <a className="btn btn-soft btn-sm" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">
          <i className="bi bi-google" />Google Карты
        </a>
      </div>
    </div>
  )
}
