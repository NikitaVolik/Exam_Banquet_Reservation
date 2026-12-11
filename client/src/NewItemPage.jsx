import { useState } from "react";
import { api } from "./api.js";
import { isCalendarDate } from "./validation.js";

export default function NewItemPage() {
  const [form, setForm] = useState({
    title: '',
    start_date: '',
    payment_method: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function change(event) {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
    setMessage('')
  }

  async function submit(event) {
    event.preventDefault()

    if (saving) return

    setError('')

    if (!form.title || !form.payment_method || !isCalendarDate(form.start_date.trim())) {
      setError('Выберите помещение и способ оплаты и введите существующую дату в формате ДД.ММ.ГГГГ')
      return
    }

    setSaving(true)
    
    try {
      const data = await api('/items', {
        method: 'POST',
        body: JSON.stringify(form)
      })

      setForm({
        title: '',
        start_date: '',
        payment_method: ''
      })
      setMessage(`${data.message}. Номер: ${data.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (message) {
    return (
      <section className="card stack">
        <h1>Заявка оформлена</h1>
        <p role="status">{message}</p>
        <button type="button" className="btn" onClick={() => window.location.assign("/account")}>Мои заявки</button>
      </section>
    )
  }

  return (
    <>
      <h1>Новая заявка</h1>
      <form className="card stack" onSubmit={submit}>
        <label className="field">
          <span>Помещение</span>
          <select
            name="title"
            value={form.title}
            onChange={change}
            required
            disabled={saving}
          >
            <option value="" disabled hidden>Выберите помещение</option>
            <option value="Зал">Зал</option>
            <option value="Ресторан">Ресторан</option>
            <option value="Летняя веранда">Летняя веранда</option>
            <option value="Закрытая веранда">Закрытая веранда</option>
          </select>
        </label>
        <label className="field">
          <span>Дата банкета</span>
          <input
            name="start_date"
            value={form.start_date}
            placeholder="ДД.ММ.ГГГГ"
            onChange={change}
            required
            maxLength={10}
            disabled={saving}
          />
        </label>
        <label className="field">
          <span>Способ оплаты</span>
          <select
            name="payment_method"
            value={form.payment_method}
            onChange={change}
            required
            disabled={saving}
          >
            <option value="" disabled hidden>Выберите способ оплаты</option>
            <option value="Наличные">Наличные</option>
            <option value="Банковская карта">Банковская карта</option>
          </select>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn" disabled={saving}>
          {saving ? "Сохранение.." : "Добавить"}
        </button>
      </form>
    </>
  )
}