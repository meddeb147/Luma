import { Icon } from './Icon';
// Only facts that are true for every order: cash on delivery, WhatsApp confirmation, the paperboard tube.
export default function Trust({ d, cod = true, compact }) {
  const items = d.ux.trust.filter(([ic]) => cod || ic !== 'cash');
  return <ul className={compact ? 'trust compact' : 'trust'}>{items.map(([ic, t, s]) => <li key={ic}><span><Icon name={ic} size={20} /></span><div><b>{t}</b>{!compact && <small>{s}</small>}</div></li>)}</ul>;
}
