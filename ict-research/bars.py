import json,re,urllib.request,sys
e={}
for l in open('/home/admin/trading/bot/bot c/.env'):
    m=re.match(r'^([A-Z_]+)=([^#\s]*)',l.strip())
    if m:e[m[1]]=m[2]
H={'APCA-API-KEY-ID':e['APCA_API_KEY_ID'],'APCA-API-SECRET-KEY':e['APCA_API_SECRET_KEY']}
def get(u):
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60))
feed=sys.argv[1]; start=sys.argv[2]; end=sys.argv[3]; out=sys.argv[4]
bars=[];tok=None
while True:
    u=f"https://data.alpaca.markets/v2/stocks/QQQ/bars?timeframe=1Min&start={start}&end={end}&limit=10000&adjustment=split&feed={feed}&sort=asc"+(f"&page_token={tok}" if tok else "")
    r=get(u);bars+=r.get('bars') or [];tok=r.get('next_page_token')
    if not tok:break
json.dump(bars,open(out,'w'));print(feed,len(bars),bars[0]['t'],bars[-1]['t'])
