export default function ReportSection({ title, body, fill, children }) {
  const t1 = title.slice(0, 2), t2 = title.slice(2);
  return (
    <div className="card row" style={{ overflow: 'hidden', display: 'flex', alignItems: 'stretch', padding: 0 }}>
      <div style={{ flex: '0 0 76px', padding: '16px 0', fontSize: 17, fontWeight: 800, color: 'var(--brand)', lineHeight: 1.6, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        {t1}<br />{t2}
      </div>
      <div style={{ flex: 1, fontSize: 15, lineHeight: 1.8, color: 'var(--txt-1)', textAlign: 'justify', ...(fill ? { margin: '12px 12px 12px 0', background: 'var(--soft)', borderRadius: 10, padding: '12px 14px' } : { padding: '16px 16px 16px 12px' }) }}>
        {children || body}
      </div>
    </div>
  );
}
