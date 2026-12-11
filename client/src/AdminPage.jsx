import { useEffect, useState } from "react";
import { api } from "./api.js";
import { statuses } from "./statuses.js";
import ItemCard from "./ItemCard.jsx";

export default function AdminPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('desc')
  const [page, setPage] = useState(1)
  const [savingId, setSavingId] = useState(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    let active = true

    api('/admin/items').then(data => { if (active) setItems(data) })
      .catch(err => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    
    return () => {
      active = false
    }
  }, [])

  const query = search.trim().toLowerCase()
  const filtered = items.filter(item => (!status || item.status === status) && item.login.toLowerCase().includes(query)).sort((a, b) => sort === 'asc' ? 
    (a.created_at.localeCompare(b.created_at) || a.id - b.id) : (b.created_at.localeCompare(a.created_at) || b.id - a.id)
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / 4))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * 4, currentPage * 4)

  async function saveStatus(id, nextStatus) {
    if (savingId !== null) return

    setSavingId(id)
    setError('')
    setMessage('')
    
    try {
      await api(`/admin/items/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      })

      setItems(current => current.map(item => item.id == id ? { ...item, status: nextStatus } : item))
      setMessage(`Статус заявки № ${id} сохранён`)
    } catch (err) {
      setError(err.message)
      if (err.status === 409) {
        try {
          const freshItems = await api('/admin/items')
          setItems(freshItems)
        } catch (loadError) {
          setError(loadError.message)
        }
      }
    } finally {
      setSavingId(null)
    }
  }

  return (
    <>
      <h1>Администратор</h1>
      <div className="card row">
        <label className="field">
          <span>Фильтр по статусу</span>
          <select
            value={status}
            onChange={event => {
              setStatus(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Все статусы</option>
            {statuses.map(status => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Поиск по логину</span>
          <input
            type="search"
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Введите логин или его часть"
          />
        </label>
        <button
          type="button"
          className="sort-direction"
          onClick={() => {
            setSort(value => value === "asc" ? "desc" : "asc")
            setPage(1)
          }}
        >
          <span>{sort === "asc" ? "Сначала старые" : "Сначала новые"}</span>
          <svg className={sort === "asc" ? "ladder ascending" : "ladder"} width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 5h14M3 10h9M3 15h4" />
          </svg>
        </button>
        <a href="/admin">Обновить список</a>
      </div>

      {loading && <p>Загрузка...</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && 
        <div className="notice row" role="status">
          <span>{message}</span>
          <button type="button" className="btn" onClick={() => setMessage('')}>
            Закрыть
          </button>
        </div>
      }

      {!loading && !error && filtered.length === 0 && (
        <p>Заявок не найдено</p>
      )}

      <div className="grid cols-2">
        {visible.map(item => (
          <ItemCard key={item.id} item={item}>
            <h2>Заявка № {item.id}</h2>
            <h3>{item.title}</h3>
            <p>Пользователь: {item.login}</p>
            <p>Дата банкета: {item.start_date}</p>
            <p>Способ оплаты: {item.payment_method}</p>
            <div className="field">
              <span>Статус (сохраняется сразу)</span>
              <div className="status-options" role="group" aria-label={'Статус заявки № ' + item.id}>
                {statuses.map(option => (
                  <button
                    type="button"
                    className="status-option"
                    key={option.value}
                    aria-pressed={option.value === item.status}
                    disabled={savingId !== null || option.value === item.status}
                    onClick={() => saveStatus(item.id, option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </ItemCard>
        ))}
      </div>

      <nav className="row" aria-label="Страницы заявок">
        <button className="btn" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
          Назад
        </button>

        <span>{currentPage} / {totalPages}</span>

        <button className="btn" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>
          Вперёд
        </button>
      </nav>
    </>
  )
}