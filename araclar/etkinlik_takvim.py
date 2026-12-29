#!/usr/bin/env python3
"""etkinlik.html sayfasini veri/etkinlik-takvimi.json dosyasindan kurar.
Yeni tarih aciklaninca yalniz JSON'da 'son', 'durum', 'uyari' ve 'kontrol' degisir, sonra: python3 araclar/etkinlik_takvim.py"""
import json,html,os
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D=json.load(open(K+'/veri/etkinlik-takvimi.json',encoding='utf-8')); E=D['etkinlikler']
AY=['','Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
TUR={'boga':('Boğa güreşi','#b4412a'),'yayla':('Yayla şenliği','#2f7d4f'),'kultur':('Kültür ve konser','#6a3fa0'),'kis':('Kış','#1f6f9c'),'tat':('Yöresel tat','#a86400'),'spor':('Motosiklet','#374151')}
IL=['Merkez','Ardanuç','Arhavi','Borçka','Hopa','Kemalpaşa','Murgul','Şavşat','Yusufeli']
e=lambda s:html.escape(s,quote=True)
def kart(x):
    t,r=TUR[x['tur']]; du=x['durum']
    et={'iptal':'2026\'da yapılmadı','teyitsiz':'2026 teyidi yok'}.get(du)
    l=f'<a href="{x["yol"][0]}">{e(x["yol"][1])}</a>'
    if x.get('koy'): l+=f'<a href="{x["koy"]}">Köy sayfası</a>'
    if x.get('rehber'): l+=f'<a href="{x["rehber"][0]}">{e(x["rehber"][1])}</a>'
    l+='<button type="button" class="pay">Paylaş</button>'
    return f'''<article class="ev{" buyuk" if x.get("buyuk") else ""}" id="{x["id"]}" data-ay="{",".join(map(str,x["ay"]))}" data-ilce="{e(x["ilce"])}" data-tur="{x["tur"]}" style="--r:{r}">
<p class="ust"><b>{t}</b><span>{"Artvin merkez" if x["ilce"]=="Merkez" else e(x["ilce"])}</span></p>
<h3>{e(x["ad"])}</h3>
<dl><div><dt>Ne zaman</dt><dd>{e(x["genel"])}</dd></div><div><dt>Son yapılan</dt><dd>{e(x["son"])}</dd></div><div><dt>Nerede</dt><dd>{e(x["yer"])}</dd></div></dl>
<p>{e(x["metin"])}</p>
{f'<p class="uy">{"<b>"+et+".</b> " if et else ""}{e(x["uyari"])}</p>' if x.get("uyari") else ''}
<div class="bag">{l}</div>
<p class="kay">Kaynak: {", ".join(f'<a href="{e(u)}" target="_blank" rel="noopener nofollow">{e(n)}</a>' for n,u in x["k"])}</p>
</article>'''
aylar=''; 
for m in range(1,13):
    L=[x for x in E if x['ay'][0]==m]
    if L: aylar+=f'<section class="ay" id="ay-{m}" data-m="{m}"><h2>{AY[m]}</h2><div class="liste">'+''.join(map(kart,L))+'</div></section>\n'
say=[sum(m in x['ay'] for x in E) for m in range(13)]
serit=''.join(f'<button type="button" data-m="{m}"{"" if say[m] else " disabled"}><span>{AY[m][:3]}</span><i style="height:{4+say[m]*6}px"></i><small>{say[m] or ""}</small></button>' for m in range(1,13))
koy=''.join(f'<li data-ilce="{e(a)}"><b>{e(b)}</b><span>{"Artvin merkez" if a=="Merkez" else e(a)}</span><em>{e(c)}</em></li>' for a,b,c in D['koyler'])
G={x['id']:x for x in E}
S=[('Artvin\'in en büyük festivali hangisi, ne zaman?',f'Kafkasör Kültür, Turizm ve Sanat Festivali. Genelde temmuzun ilk yarısında yapılıyor. Son festival {G["kafkasor"]["son"].replace(", 45\'incisi","")} tarihlerindeydi. Yeni tarihi Artvin Belediyesi duyuruyor.'),
('Artvin\'de boğa güreşleri ne zaman yapılır?','Sezon nisanda Yusufeli Sarıgöl\'de açılır, Derekapı ile sürer. Haziranda ya da temmuzda Murgul Damar, temmuzda Kafkasör ve Dalahet var. 2026\'da Ardanuç\'taki güreşler eylülde yapıldı.'),
('Kışın Artvin\'de hangi etkinlikler var?','Şubat başında Şavşat Veliköy\'de Kar Üstü Karakucak Güreşleri yapılıyor. Ardanuç Geçitli\'deki kar festivali 2026\'da çığ felaketi nedeniyle iptal edildi, bu kış için muhtarlığın duyurusunu bekleyin.'),
('Şavşat Sahara Festivali ne zaman?','Temmuzun son haftasında. Son festival 24–26 Temmuz 2026\'daydı. İlk gün Şavşat merkezde, sonraki iki gün Sahara\'da geçti.'),
('2027 tarihleri belli mi?',f'{D["kontrol"]} itibarıyla açıklanmış bir 2027 tarihi bulamadık. Bu sayfada yalnız genel dönemi ve son yapılan tarihi yazıyoruz, tahmini gün vermiyoruz.')]
ld=[{"@context":"https://schema.org","@type":"ItemList","name":"Artvin festival ve şenlik takvimi","numberOfItems":len(E),"itemListElement":[{"@type":"ListItem","position":i+1,"name":x['ad'],"url":"https://www.artvinrehber.com/etkinlik.html#"+x['id']} for i,x in enumerate(E)]},
{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in S]}]
P=open(K+'/araclar/etkinlik_sablon.html',encoding='utf-8').read()
for a,b in {'@@LD@@':''.join('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False)+'</script>\n' for x in ld),'@@SERIT@@':serit,'@@AYLAR@@':aylar,'@@KOYLER@@':koy,'@@KONTROL@@':D['kontrol'],'@@SAYI@@':str(len(E)),
 '@@ILCE@@':'<option value="">Bütün ilçeler</option>'+''.join(f'<option value="{i}">{"Artvin merkez" if i=="Merkez" else i}</option>' for i in IL),
 '@@TUR@@':'<option value="">Bütün türler</option>'+''.join(f'<option value="{k}">{v[0]}</option>' for k,v in TUR.items()),
 '@@SSS@@':''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q,a in S)}.items(): P=P.replace(a,b)
assert '@@' not in P
open(K+'/etkinlik.html','w',encoding='utf-8').write(P); print('etkinlik.html',len(P))
