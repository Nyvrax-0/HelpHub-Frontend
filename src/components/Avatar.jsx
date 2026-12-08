// Кружок с первой буквой имени. У НКО — зелёный, у волонтёра — оранжевый.
export default function Avatar({ user, size = '' }) {
  const letter = (user?.username || '?').charAt(0).toUpperCase()
  return <span className={`avatar ${user?.role === 'ngo' ? 'ngo' : ''} ${size}`}>{letter}</span>
}
