// Обложка задачи: первое фото объекта или цветная заглушка (цвет зависит от id задачи)
const GRADIENTS = [
  ['#0f766e', '#14b8a6'],
  ['#c2410c', '#f59e0b'],
  ['#1d4ed8', '#38bdf8'],
  ['#7c3aed', '#c084fc'],
  ['#15803d', '#84cc16'],
  ['#be123c', '#fb7185'],
]
const ICONS = ['heart', 'people', 'house-heart', 'tree', 'box-seam', 'basket']

export default function Cover({ task, children }) {
  const photo = task.photos?.[0]
  const [a, b] = GRADIENTS[task.id % GRADIENTS.length]
  return (
    <div className="cover">
      {photo ? (
        <img src={photo.url} alt={task.title} loading="lazy" />
      ) : (
        <div className="cover-placeholder" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
          <i className={`bi bi-${ICONS[task.id % ICONS.length]}`} />
        </div>
      )}
      {children}
    </div>
  )
}
