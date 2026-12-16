export default function Compare({ d }) {
  const { rows, head } = d.diff;
  return (
    <>
      <table className="cmp only-d">
        <thead><tr><th scope="col"><span className="sr" /></th><th scope="col" className="u">{head[1]}</th><th scope="col" className="i">{head[2]}</th></tr></thead>
        <tbody>{rows.map(([k, u, i]) => <tr key={k}><th scope="row">{k}</th><td>{u}</td><td>{i}</td></tr>)}</tbody>
      </table>
      <div className="cmp-cards only-m">
        {[['u', 1], ['i', 2]].map(([c, n]) => (
          <div key={c} className={`cmp-card ${c}`}><h3>{head[n]}</h3><dl>{rows.map((r) => <div key={r[0]}><dt>{r[0]}</dt><dd>{r[n]}</dd></div>)}</dl></div>
        ))}
      </div>
    </>
  );
}
