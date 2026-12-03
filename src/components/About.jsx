const points = [
  { icon: '🎓', t: 'A student classic', d: 'A go-to haunt for Bashundhara\'s university crowd for years.' },
  { icon: '🧻', t: 'Messy on purpose', d: 'Self-proclaimed "Messy Burgers" — extra sauce is the formula, not a mistake.' },
  { icon: '🌶️', t: 'Legendary sauces', d: 'Volcano sauce, cheese sauce, and the hot creamy chilli dip everyone asks to take home.' },
  { icon: '🏠', t: 'Small & cozy', d: 'A tight little space near Jamuna Future Park. Dine in or grab takeout.' },
]

export default function About() {
  return (
    <section className="section about" id="about">
      <div className="container">
        <div className="section__head">
          <p className="mono tag">ABOUT THE LAB</p>
          <h2>Where burgers get experimental</h2>
        </div>
        <div className="about__grid">
          {points.map((p) => (
            <div key={p.t} className="about__item">
              <span className="about__icon">{p.icon}</span>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
