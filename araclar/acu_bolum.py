#!/usr/bin/env python3
"""AÇÜ bölüm sayfasını (blog37.html) ve tercih rehberini (acu-tercih-rehberi.html) tek veriden yeniler.
Her yıl ağustos sonunda: veri/acu-bolumler.json içindeki yil, kontrol, sira, taban, kont, onceki alanlarını yeni yerleştirmeye göre değiştir,
açılan/kapanan programı ekle/çıkar, sonra çalıştır:  python3 araclar/acu_bolum.py
Sayfalarda <!--V:ad--> ile <!--/V--> arasındaki yerleri doldurur; başka yere dokunmaz."""
import json,re,sys,html,os
K=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
V=json.load(open(os.path.join(K,'veri/acu-bolumler.json'),encoding='utf-8')); B=V['birimler']; YIL=V['yil']
YER={'seyitler':'Seyitler','sehir':'Şehir yerleşkesi','hopa':'Hopa','arhavi':'Arhavi','borcka':'Borçka','savsat':'Şavşat','ardanuc':'Ardanuç'}
AY='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()
e=html.escape
def nk(n): return f'{n:,}'.replace(',','.')
def vg(x): return f'{x:.2f}'.replace('.',',')
P=[(b,p) for b in B for p in b['programlar']]; L=[(b,p) for b,p in P if b['tur']=='fakulte']; O=[(b,p) for b,p in P if b['tur']!='fakulte']
nf=sum(b['tur']=='fakulte' for b in B); nm=len(B)-nf; a,m,g=map(int,V['kontrol'].split('-')); TAR=f'{g} {AY[m-1]} {a}'
def satir(b,p):
    y4=b['tur']=='fakulte'; pt=p['puan']; alt=[]
    alt.append(f'<i class="t t-{ {"SAY":"s","EA":"e","SÖZ":"z","DİL":"d","TYT":"y","YET":"k"}[pt]}">{"Yetenek" if pt=="YET" else pt}</i>')
    if p['yer']!=b['yer']: alt.append(f'<b class="yr">📍 {YER[p["yer"]]}</b>')
    if p['taban']: alt.append(f'Taban {vg(p["taban"])}')
    if p['kont']: alt.append(f'{p["kont"]} kişilik')
    if p['onceki']: alt.append(f'<u>{YIL-1}: {nk(p["onceki"])}</u>')
    if p.get('yeni'): alt.append(f'<b class="yn">{YIL}\'da yeni</b>')
    if p['sira']: r=f'<b>{nk(p["sira"])}</b>'
    elif pt=='YET': r='<b class="k">Özel yetenek</b>'
    elif p['taban']: r='<b class="k">Dolmadı</b>'
    else: r='<b class="k">Puan oluşmadı</b>'
    at='' if pt=='YET' or not p['kod'] else f'<a href="https://yokatlas.yok.gov.tr/{"lisans" if y4 else "onlisans"}.php?y={p["kod"]}" target="_blank" rel="noopener" aria-label="{e(p["ad"])}, YÖK Atlas">Atlas ↗</a>'
    return f'<li data-p="{pt}" data-s="{p["sira"] or 0}" data-y="{p["yer"]}"><div><strong>{e(p["ad"])}</strong><span>{alt[0]} {" · ".join(alt[1:])}</span></div><div class="sr">{r}{at}</div></li>'
def liste():
    o=''
    for tur,bas in(('fakulte','4 yıllık bölümler'),('myo','2 yıllık programlar')):
        o+=f'\n<h3 class="gr" data-g="{tur}">{bas}</h3>'
        for b in B:
            if b['tur']!=tur: continue
            yer=YER[b['yer']]; ek=sorted({YER[p['yer']] for p in b['programlar'] if p['yer']!=b['yer']}); n=len(b['programlar'])
            o+=f'\n<details class="bm" id="{b["id"]}" data-g="{tur}"><summary><span><b>{e(b["ad"])}</b><small>📍 {" + ".join([yer]+ek)}</small></span><em>{n}</em></summary><ul>'+''.join(satir(b,p) for p in b['programlar'])+f'</ul><a class="rs" href="{b["site"]}" target="_blank" rel="noopener">{e(b["ad"])} resmi sayfası ↗</a></details>'
    return o
def adlar(yer,tur=None): return [p['ad'] for b,p in P if p['yer']==yer and(tur is None or b['tur']==tur)]
def ve(l): l=list(dict.fromkeys(l)); return l[0] if len(l)==1 else ', '.join(l[:-1])+' ve '+l[-1]
def yerl(yer): return ve([b['ad'] for b in B if b['yer']==yer])
FO=dict(sehir='/img/img-20260407-184102-mx3tpgw2.webp',seyitler='/img/screenshot-2026-04-07-21-28-33-076-com-miui-gallery-edit-yb0sqfp9.webp',**{k:f'/ilce-foto-{k}-k.webp' for k in('hopa','arhavi','borcka','savsat','ardanuc')})
def yerkart():
    N={'sehir':('Şehir yerleşkesi','Artvin merkez, Çayağzı','Öğrenciler Merkez Kampüs ya da Korzul da der. Çoruh\'un kenarında, şehrin içinde. Rektörlük de burada.','/artvin-kampus-ulasim.html'),
       'seyitler':('Seyitler yerleşkesi','Şehre yaklaşık 3 km','Geniş, yeşil bir alan. Yusufeli ilçesi yeni yerine taşınınca oradaki bina kapandı; Yusufeli Meslek Yüksekokulu\'nun öğrencileri de burada okuyor.','/artvin-kampus-ulasim.html'),
       'hopa':('Hopa yerleşkesi','Artvin merkeze 55 km','Karadeniz kıyısındaki Hopa ilçesinde. Artvin merkezden her gün gidip gelinecek yer değil, evini Hopa\'da ara.','/dolmus.html'),
       'arhavi':('Arhavi yerleşkesi','Artvin merkeze 65 km','Kıyıdaki Arhavi ilçesinde. Evini Arhavi\'de ara.','/dolmus.html'),
       'borcka':('Borçka yerleşkesi','Artvin merkeze 32 km','Artvin\'den Borçka\'ya gün içinde dolmuş var.','/dolmus.html'),
       'savsat':('Şavşat yerleşkesi','Artvin merkeze 65 km','İlin en yüksek ilçelerinden biri, kışı uzun ve karlı geçer.','/dolmus.html'),
       'ardanuc':('Ardanuç','Artvin merkeze 35 km','Artvin Meslek Yüksekokulu\'na bağlı iki program Ardanuç\'ta okunuyor. Tercih listesinde adının yanında "Ardanuç" yazar, gözden kaçırma.','/dolmus.html')}
    o=''
    for k,(ad,uz,no,li) in N.items():
        l4,l2=adlar(k,'fakulte'),adlar(k,'myo'); bi=[b['ad'] for b in B if b['yer']==k]
        o+=f'\n<div class="yk" data-y="{k}"><img src="{FO[k]}" alt="{ad}" width="640" height="360" loading="lazy" decoding="async"><h3>{ad} <em>{uz}</em></h3><p>{no}</p>'+(f'<p><b>Burada:</b> {e(ve(bi))}.</p>' if bi else '')+(f'<p><b>4 yıllık:</b> {e(ve(l4))}.</p>' if l4 and len(l4+l2)<12 else '')+(f'<p><b>2 yıllık:</b> {e(ve(l2))}.</p>' if l2 and len(l4+l2)<12 else f'<p>{len(l4)} tane 4 yıllık, {len(l2)} tane 2 yıllık bölüm var.</p>' if l2 else '')+f'<div class="yk-d"><button type="button" data-goster="{k}">Bu {len(l4)+len(l2)} bölümü listede aç</button><a href="{li}">Nasıl giderim? →</a></div></div>'
    return o
def varmi():
    def bul(t,l): return next(((b,p) for b,p in l if re.search(t,p['ad'])),None)
    ogr=[p for b,p in L if 'Öğretmenliği' in p['ad'] or 'Psikolojik Danışmanlık' in p['ad']]
    S=[('Tıp fakültesi',r'^Tıp$',None,'Hemşirelik'),('Hukuk fakültesi',r'^Hukuk$',None,'Mahkeme Büro Hizmetleri'),('Diş hekimliği',r'^Diş Hek','^Ağız ve Diş',None),('Eczacılık',r'^Eczacılık','^Eczane',None),('Psikoloji',r'^Psikoloji$',None,'Rehberlik ve Psikolojik Danışmanlık'),('Mimarlık',r'^Mimarlık$',None,'Peyzaj Mimarlığı'),('Fizyoterapi',r'^Fizyoterapi','^Fizyoterapi',None),('İngilizce öğretmenliği',r'^İngilizce Öğ',None,'İngiliz Dili ve Edebiyatı'),('Hemşirelik',r'^Hemşirelik',None,None),('Bilgisayar mühendisliği',r'^Bilgisayar M','^Bilgisayar P',None),('İlahiyat',r'^İlahiyat',None,None),('Öğretmenlik',r'Öğretmenliği',None,None)]
    o=''
    for ad,r4,r2,yak in S:
        x4=bul(r4,L); x2=bul(r2,O) if r2 else None
        if ad=='Öğretmenlik': d,t='v',f'{len(ogr)} branş'
        elif x4: d,t='v',YER[x4[1]['yer']]
        elif x2: d,t='i','2 yıllığı var: '+x2[1]['ad']
        else:
            z=bul('^'+yak,P); d,t='n',yak+(' var (2 yıllık)' if z and z[0]['tur']!='fakulte' else ' var') if z else ''
        o+=f'\n<div class="vm {d}"><b>{ad}</b><strong>{ {"v":"Var","i":"4 yıllığı yok","n":"Yok"}[d]}</strong><span>{e(t)}</span></div>'
    return o
def sss():
    en=min((p for b,p in L if p['sira'] and p['puan']!='TYT'),key=lambda p:p['sira']); en2=min((p for b,p in O if p['sira']),key=lambda p:p['sira']); fk=[re.sub(' Fakültesi$','',b['ad']) for b in B if b['tur']=='fakulte']
    tip=any(re.search('Tıp Fak',b['ad']) for b in B); huk=any('Hukuk Fak' in b['ad'] for b in B); assert not tip and not huk,'tıp/hukuk açılmış: sorunun metnini elle yenile'
    s4=ve([p['ad'] for b,p in L if b['id']=='saglik'])
    yet=ve([p['ad'] for b,p in L if p['puan']=='YET'])
    Q=[("Artvin Çoruh Üniversitesi'nde tıp fakültesi var mı?",f"Hayır, yok. Üniversitenin {nf} fakültesi arasında tıp bulunmuyor. Sağlık alanında 4 yıllık olarak {s4} var. Sağlık Hizmetleri Meslek Yüksekokulu'nda da {sum(b['id']=='shmyo' for b,p in O)} tane 2 yıllık program var."),
    ("Artvin'de hukuk fakültesi var mı?","Hayır, Artvin Çoruh Üniversitesi'nde hukuk fakültesi yok. Adliyeye en yakın program, Artvin Meslek Yüksekokulu'ndaki 2 yıllık Mahkeme Büro Hizmetleri."),
    ("Artvin Çoruh Üniversitesi'nde kaç bölüm var?",f"{YIL} listesinde {len(L)} tane 4 yıllık, {len(O)} tane 2 yıllık program var. {nf} fakülte şunlar: {ve(fk)}. Ayrıca {nm} meslek yüksekokulu ve yüksek lisans ile doktora için Lisansüstü Eğitim Enstitüsü var."),
    ("Hopa'da hangi üniversite bölümleri var?",f"Hopa ayrı bir üniversite değil, Artvin Çoruh Üniversitesi'nin yerleşkesi. 4 yıllık: {ve(adlar('hopa','fakulte'))}. 2 yıllık: {ve(adlar('hopa','myo'))}."),
    ("Arhavi'de hangi bölümler var?",f"4 yıllık: {ve(adlar('arhavi','fakulte'))}. 2 yıllık: {ve(adlar('arhavi','myo'))}."),
    ("Borçka'da hangi bölümler var?",f"Borçka Acarlar Meslek Yüksekokulu'nda 2 yıllık programlar var: {ve(adlar('borcka'))}."),
    ("AÇÜ'nün en yüksek sıralamalı bölümü hangisi?",f"{YIL} yerleştirmesinde 4 yıllıklarda {en['ad']} ({nk(en['sira'])}), 2 yıllıklarda {en2['ad']} ({nk(en2['sira'])})."),
    ("Spor bölümlerine nasıl giriliyor?",f"{yet} özel yetenek sınavıyla öğrenci alıyor. Bunlar normal tercih listesinde çıkmaz. Şartlar ve kontenjan ÖSYM'nin ÖZYES kılavuzunda yazar."),
    ("Artvin Çoruh Üniversitesi devlet üniversitesi mi?","Evet, devlet üniversitesi. 2007'de kuruldu, rektörlüğü Artvin şehir merkezinde, Çayağzı'nda."),
    ("Yusufeli Meslek Yüksekokulu nerede?","Artvin merkezde, Seyitler yerleşkesinde. İlçe yeni yerine taşınınca oradaki bina kapandı. Bu yüksekokulu tercih eden öğrenci şimdilik Artvin'de okuyor.")]
    ld={"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":c}} for q,c in Q]}
    return '\n'+''.join(f'<details class="ss"><summary>{e(q)}</summary><p>{e(c)}</p></details>\n' for q,c in Q),'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>'
def pin(k): return str(len(adlar(k)))
def hareket():
    H=sorted([(p['onceki']/p['sira'],p) for b,p in L if p['onceki'] and p['sira']],key=lambda t:-t[0]); y=''.join(f'<li><span>{e(p["ad"])}</span><b>{nk(p["onceki"])} → {nk(p["sira"])}</b></li>' for r,p in H[:4]); d=[p for r,p in H if r<1]
    yeni=[(b,p) for b,p in P if p.get('yeni')]; o=f'<h3>Sırası en çok yükselenler</h3><ul>{y}</ul>'
    if d: o+='<h3>Sırası gerileyenler</h3><ul>'+''.join(f'<li><span>{e(p["ad"])}</span><b>{nk(p["onceki"])} → {nk(p["sira"])}</b></li>' for p in d)+'</ul>'
    if yeni: o+='<h3>Yeni açılanlar</h3><p>'+e(ve([f'{p["ad"]} ({"4 yıllık" if b["tur"]=="fakulte" else "2 yıllık"}, {YER[p["yer"]]})' for b,p in yeni]))+'.</p>'
    if V.get('kapanan'): o+=f'<h3>{YIL} listesinde olmayanlar</h3><p>'+e(V['kapanan'])+'</p>'
    if V.get('bekleyen'): o+='<h3>Adı var, şu an öğrenci almıyor</h3><p>'+e(V['bekleyen'])+'</p>'
    return o
q,ld=sss()
D=dict(liste=liste,yerkart=yerkart,varmi=varmi,sss=lambda:q,sssld=lambda:ld,hareket=hareket,yil=lambda:str(YIL),onceki=lambda:str(YIL-1),nf=lambda:str(nf),nm=lambda:str(nm),n4=lambda:str(len(L)),n2=lambda:str(len(O)),np=lambda:str(len(P)),tarih=lambda:TAR,
  tl=lambda:json.dumps([[p['ad'],p['puan'],nk(p['sira']) if p['sira'] else 'Dolmadı'] for b,p in sorted(L,key=lambda t:t[1]['sira'] or 9e9) if p['puan']!='YET'],ensure_ascii=False),
  to=lambda:json.dumps([[p['ad']+(' (Ardanuç)' if p['yer']=='ardanuc' else ''),nk(p['sira'])] for b,p in sorted(O,key=lambda t:t[1]['sira'])],ensure_ascii=False),
  tk4=lambda:nk(sum(p['kont'] or 0 for b,p in L)),tk2=lambda:nk(sum(p['kont'] or 0 for b,p in O)),tkt=lambda:nk(sum(p['kont'] or 0 for b,p in P)),t4=lambda:str(sum(p['puan']!='YET' for b,p in L)))
for k in YER: D['p_'+k]=(lambda k=k:pin(k))
for b,p in P:
    if p['sira'] and p['kod']: D['s'+p['kod']]=(lambda p=p:nk(p['sira']))
if __name__=='__main__':
    for f in('blog37.html','acu-tercih-rehberi.html'):
        yol=os.path.join(K,f); y=eski=open(yol,encoding='utf-8').read()
        y=re.sub(r'(<!--V:(\w+)-->|/\*V:(\w+)\*/)(.*?)(<!--/V-->|/\*/V\*/)',lambda m:m[1]+D[m[2] or m[3]]()+m[5],y,flags=re.S)
        y=re.sub(r'(<title>[^<]*?|<meta name="description" content="[^"]*?)20\d\d',lambda m:m[1]+str(YIL),y)
        y=re.sub(r'data-yil="\d+"',f'data-yil="{YIL}"',y); y=re.sub(r'("dateModified": ?)"[^"]*"',rf'\1"{V["kontrol"]}"',y)
        if y!=eski: open(yol,'w',encoding='utf-8').write(y)
        print(f,'yenilendi' if y!=eski else 'aynı')
