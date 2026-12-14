// Аватар: фото/логотип, если загружен, иначе кружок с первой буквой (НКО — зелёный, волонтёр — оранжевый)
export default function Avatar({ user, size = '' }) {
  if (user?.avatar_url) {
    return <img className={`avatar avatar-img ${size}`} src={user.avatar_url} alt={user.username} />
  }
  const letter = (user?.username || '?').charAt(0).toUpperCase()
  return <span className={`avatar ${user?.role === 'ngo' ? 'ngo' : ''} ${size}`}>{letter}</span>
}
