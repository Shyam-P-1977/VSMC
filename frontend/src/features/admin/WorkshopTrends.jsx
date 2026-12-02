import { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, Tooltip, XAxis, YAxis } from 'recharts';
import { reportApi } from '../../api';
import { Card, ErrorState, Select, Skeleton } from '../../shared/ui';

function period(days) {
  const now = new Date();
  return Array.from({ length: days * 2 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - 2 * days + i + 1);
    return d.toLocaleDateString('en-CA');
  });
}
export function WorkshopTrends() {
  const [days,setDays] = useState(7);
  const [result,setResult] = useState(null);
  const [retry,setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setResult(null);
    const dates = period(days);
    const args = [dates[0],dates.at(-1)];
    Promise.all([reportApi.revenue(...args),reportApi.bookings(...args)]).then(([payments,requests]) => {
      const points = new Map(dates.map(date => [date,{ date, revenue:0, bookings:0 }]));
      for(const invoice of payments.invoices || []) { const p = points.get(invoice.Created_At?.slice(0,10)); if(p) p.revenue += Number(invoice.Total_Amount || 0); }
      for(const booking of requests.bookings || []) { const p = points.get(booking.Created_At?.slice(0,10)); if(p) p.bookings++; }
      if(active) setResult({ series:Array.from(points.values()) });
    }).catch(() => { if(active) setResult({error:true}); });
    return () => { active = false; };
  },[days,retry]);
  const current = result?.series?.slice(days) || [];
  return <section className="space-y-3" data-testid="workshop-trends">
    <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-lg font-bold">Workshop activity</h2><Select label="Comparison period" value={days} onChange={e => setDays(Number(e.target.value))} options={[7,30].map(n => ({value:n,label:'Last '+n+' days'}))} /></div>
    {!result ? <Skeleton className="h-40" /> : result.error ? <ErrorState description="Activity reports are unavailable." onRetry={() => setRetry(n => n+1)} /> : <div className="grid gap-3 md:grid-cols-2">
      {['revenue','bookings'].map(metric => {
        const label = metric === 'bookings' ? 'Bookings' : 'Paid revenue';
        const sum = arr => arr.reduce((t,r) => t + r[metric],0);
        const format = n => (metric === 'revenue' ? '₹' : '') + n.toLocaleString('en-IN');
        return <Card key={metric}><h3 className="text-sm font-semibold text-muted">{label}</h3><strong className="mt-1 block font-display text-3xl">{format(sum(current))}</strong><p className="text-xs text-muted">Previous {days} days · {format(sum(result.series.slice(0,days)))}</p>
          <div className="mt-3 h-28" aria-label={label+' by day'}><ResponsiveContainer width="100%" height="100%"><AreaChart accessibilityLayer data={current} margin={{left:0,right:8,top:5,bottom:0}}><XAxis dataKey="date" tickFormatter={v => v.slice(5)} minTickGap={30} tick={{fontSize:10,fill:'rgb(var(--text-muted))'}} /><YAxis hide /><Tooltip contentStyle={{background:'rgb(var(--surface-overlay))',borderColor:'rgb(var(--border))'}} formatter={v => [format(Number(v)),label]} /><Area type="monotone" dataKey={metric} stroke="rgb(var(--accent))" fill="rgb(var(--accent) / .16)" isAnimationActive={false} /></AreaChart></ResponsiveContainer></div>
        </Card>;
      })}
    </div>}
  </section>;
}
