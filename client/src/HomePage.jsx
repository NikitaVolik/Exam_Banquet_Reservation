const locations = [
  ["Зал", "66155ef0748e9.webp"],
  ["Ресторан", "3505f015e0d26644e8e4c.webp"],
  ["Летняя веранда", "339037.webp"],
  ["Закрытая веранда", "1a37a34a4d9e6a51c8e87b6af9ab69d6.webp"]
]

export default function HomePage({ user }) {
  return (
    <>
      <section className="grid cols-2 home-hero">
        <img className="hero-image" src="/images/1671649122_idei-club-p-veranda-.webp" alt="" />
        <div className="hero-content stack">
          <h1>Банкетам.Нет</h1>
          <p>Выберите помещение и оформите заявку на банкет.</p>
          <a className="btn" href={user ? "/new" : "/login?next=/new"}>
            Оформить заявку
          </a>
        </div>
      </section>
      <section className="stack">
        <h2>Помещения</h2>
        <div className="grid cols-2">
          {locations.map(([name, image]) => (
            <article className="card stack" key={name}>
              <img className="card-image" src={"/images/" + image} alt="" />
              <h3>{name}</h3>
              <a href={user ? "/new" : "/login?next=/new"}>Записаться</a>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}