# Independent replica: onshore archetype at $70, 2027 start, 10% discount
def run(price=70.0):
    days=365; peak=15000; yrs=15; ramp=[0.6]; plateau=1; dec=0.10
    opexbbl=12; capex=300e6; pre=1; first=2027
    prof=[]
    for n in range(1,yrs+1):
        if n<=len(ramp): prof.append(peak*ramp[n-1])
        elif n<=len(ramp)+plateau: prof.append(peak)
        else: prof.append(peak*(1-dec)**(n-len(ramp)-plateau))
    rates=[.2,.2,.2,.2,.19]
    rows=[(-capex,-capex,0)]  # (pre, net, take)
    cum=0; prevopex=0; cprx=0; hl=0; cl=0
    for i,b in enumerate(prof):
        n=i+1; year=first+pre+i
        bbl=b*days; rev=bbl*price
        opex=bbl*opexbbl; allow=capex*(rates[n-1] if n<=5 else 0)
        rb=min(b,5000)*.05+min(max(b-5000,0),5000)*.075+max(b-10000,0)*.15
        roy_t=rb*days*price
        f=1.02**(year-2020); fl,mid,hi=50*f,100*f,150*f
        if price<=fl: pr=0
        elif price<=mid: pr=(price-fl)/(mid-fl)*.05
        elif price<=hi: pr=.05+(price-mid)/(hi-mid)*.05
        else: pr=.10
        roy=roy_t+rev*pr
        hcdt=.03*prevopex; nddc=.03*(opex*1.7)
        costs=opex+allow+cprx; cap=.65*rev
        allowed=min(costs,cap); cprx=max(costs-cap,0)
        # production allowance, 50m bbl onshore tier
        room=max(0,50e6-cum); b1=min(bbl,room); b2=bbl-b1
        pa=b1*min(8,.2*price)+b2*min(4,.2*price)
        hraw=rev-roy-hcdt-nddc-allowed-pa-hl
        hp=max(0,hraw); hl=max(0,-hraw); hct=.3*hp
        craw=rev-roy-opex-allow-hcdt-cl
        cb=max(0,craw); cl=max(0,-craw); cit=.3*cb
        take=roy+hct+cit+nddc
        pre_=rev-opex-0
        net=pre_-take-hcdt
        rows.append((pre_,net,take))
        cum+=bbl; prevopex=opex
    pv=lambda xs:sum(x/1.1**i for i,x in enumerate(xs))
    P=pv([r[0] for r in rows]);N=pv([r[1] for r in rows]);T=pv([r[2] for r in rows])
    return P,N,T,T/P
for p in (30,70,150):
    print(p,[round(x/1e6,3) if i<3 else round(x,5) for i,x in enumerate(run(p))])
