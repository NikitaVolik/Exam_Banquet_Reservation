const imageNames = new Map([
  ["Зал", "66155ef0748e9.webp"],
  ["Ресторан", "3505f015e0d26644e8e4c.webp"],
  ["Летняя веранда", "339037.webp"],
  ["Закрытая веранда", "1a37a34a4d9e6a51c8e87b6af9ab69d6.webp"]
])

export default function ItemCard({ item, children }) {
  const image = imageNames.get(item.title)

  return (
    <article className="card item-card">
      <img className="card-cover" src={"/images/" + image} alt="" loading="lazy" />
      <div className="card-body">
        {children}
      </div>
    </article>
  )
}