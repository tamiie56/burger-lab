const layers = [
  { n: '01', t: 'Two chicken breast fillets', d: 'Large, perfectly grilled.' },
  { n: '02', t: 'BBQ sauce bath', d: 'Fully dunked. No half measures.' },
  { n: '03', t: 'House volcano sauce', d: 'Our secret heat formula.' },
  { n: '04', t: 'Boatloads of cheese sauce', d: 'Then wrapped tight in foil.' },
]

export default function Signature() {
  return (
    <section className="section signature" id="signature">
      <div className="container signature__inner">
        <div>
          <p className="mono tag">SPECIMEN A · PEOPLE'S CHAMP</p>
          <h2>The Steak Inside</h2>
          <p className="muted">
            The burger that made the lab famous. Fair warning: it will drip
            continuously from the first bite till the last — if you make it that far.
          </p>
          <a href="#menu" className="btn btn--primary">Order the Champ</a>
        </div>
        <ol className="formula">
          {layers.map((l) => (
            <li key={l.n}>
              <span className="formula__n mono">{l.n}</span>
              <div>
                <strong>{l.t}</strong>
                <p>{l.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
