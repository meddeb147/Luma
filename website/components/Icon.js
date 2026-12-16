import { ICONS, ART } from './art';

export function Icon({ name, className, size = 24, label }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
  );
}

export function Art({ name, className, style }) {
  return <span className={className} style={{ display: 'block', ...style }} dangerouslySetInnerHTML={{ __html: ART[name] }} />;
}

export function Tbd({ d }) {
  return <span className="tbd" title={d.tbdNote}><Icon name="info" size={15} />{d.tbd}</span>;
}
