# GTO1 Gran Turisme Ocata

Joc de cotxes vist des de dalt, a l'estil del primer GTA, ambientat al Masnou. Es pot caminar, robar cotxes, conduir, fugir de la policia, passar pels tallers, córrer curses i comprar cases i garatges. HTML i WebGL2, sense llibreries ni res per compilar.

**Juga-hi:** https://oriolbarber.github.io/GTA1_OCATA/

Va al mòbil i a l'ordinador. Per instal·lar-lo a l'Android, obre l'enllaç amb Chrome i, al menú ⋮, tria **Afegeix a la pantalla d'inici** o **Instal·la l'aplicació**. Després funciona sense connexió i s'actualitza sol.

![El joc](captures/joc.jpg)

## Què hi ha

| Fitxer | Què és |
|---|---|
| `index.html` | El joc: regles, controls, menús i pantalla |
| `mon3d.js` | Dibuix de la ciutat en 3D |
| `persones.js` | Les persones: cos, esquelet i moviments |
| `pati.js` | Navegar en patí de vela: física del [simulador de patí català](https://oriolbarber.github.io/paticatala/), dibuix, volta a les boies el Club Ocata Vent, d'on se surt, i el vermut amb la Thaïs en tornar |
| `heli.js` | L'helicòpter de l'heliport: volar i aterrar, l'helicòpter de la Guàrdia Civil i el caça que bombardeja |
| `escenes.js` | Obre i tanca les escenes en 3D (carpetes pròpies, que només es baixen quan s'hi entra) i en recull el resultat |
| `petanca.js`, `petanca/` | La petanca amb l'Encarna, a les pistes de Pau Claris: el lloc al mapa i la partida en 3D |
| `esglesia/` | L'església de Sant Pere per dins, en 3D: forçar la porta, la trampilla dels peus de l'altar i el cofre. L'obre `entraSant()`, a `missions.js`. L'interior és aproximat, i la trampilla i el cofre, inventats |
| `wimpi/` | El Wimpi per dins, en 3D: menjar i entregar els crancs. L'obre `entraWimpi()`, a `index.html`. Fonts, a `prova-3d-wimpi` |
| `tres/` | three.js (MIT), compartit per les escenes en 3D |
| `busseig.js` | El tresor enfonsat: la barca del port, el mapa vell i la immersió, una escena 3D a part amb la càmera darrere (la missió és a `missions.js`, `LLISTA.tresor`) |
| `selfie.js` | La selfie de l'escullera: la càmera del mòbil, una escena 3D a part amb la protagonista en primer pla i les onades que trenquen al darrere |
| `missions.js` | Missions que encarrega el Número ocult per telèfon, dels festivals, de la noia sense benzina, dels pebrots picants, dels crancs del Wimpi, del Barça al Caravel, del graffiti de Bob Marley i del mur del Casino: motor i llista |
| `camp.js` | El camp de futbol de l'oest: la grada, els jugadors i el partit de la missió del maletí |
| `graffiti.js` | El graffiti de la corba de Bob Marley: el dibuix de la paret i el quadre on es repinta |
| `motors.js` | So de motor de cada model: cilindres, règim, marxes, dièsel i turbo |
| `sons.js`, `so-sorolls.js` | Sons gravats (motors, xocs, sirena, helicòpter, tren, mar, passes...) i crèdits de tota la música i els sons lliures, que també surten a ⋮ > So i música. Es preparen amb `musica/sorolls.py` |
| `musica.js`, `so-*.js` | Reprodueix la música dels festivals i del port, i la de conduir i les persecucions. Les originals es graven amb `musica/compon.py`; les lliures, d'altres autors, es retallen amb `musica/lliures.py` |
| `radio.js` | La ràdio del cotxe: pantalla, volum, estils i llista de cançons. Les cançons de cada estil es diuen a `musica.js` |
| `nits.js` | Terrasses dels locals del port: qui hi ha de dia i de nit, on es balla i quina música hi sona. També l'Ali, que hi ven roses i barrets |
| `telefon.js` | El telèfon: pantalla d'inici amb aplicacions (APPS), banc per pagar amb els diners del compte, contactes (gent que es coneix a les missions), missatges, quedar amb algú i que et portin el cotxe |
| `top10.js` | Top 10 públic: pantalla, inicials i connexió amb el full de càlcul de Google que guarda les puntuacions. També compta les visites, les partides i el temps jugat de cada dia, de manera anònima: no envia cap dada de qui juga |
| `cotxes.js` | Catàleg de models, preus i tuning. Els noms dels vehicles són inventats, amb jocs de paraules |
| `vehicles.js` | Motos, quads, camions, autobús, excavadores i tractor: catàleg, com es condueixen, formes en 3D i el remolc |
| `danys.js` | Danys dels cotxes en xocar: abonyecs segons el costat del cop, llums trencats i vidres a terra |
| `taller3d.js` | Cotxes en 3D. **Es genera**: s'edita a `cotxes3d/` i s'uneix amb `cd cotxes3d && bash ajunta.sh` |
| `mapa.js` | Carrers, edificis i llocs. **Es genera** amb `mapa/fes.sh`: Overture per als noms i els sentits, i el plànol 1:1000, el LiDAR i l'ortofoto de l'ICGC per a la forma de tot |
| `mapa/comerc.py` | Calcula on hi ha més botigues (constant `COMERC` d'`index.html`), per saber on passeja més gent |
| `adreces.js` | Carrers i números per triar on es viu en començar (CartoCiudad, © Instituto Geográfico Nacional, CC BY 4.0 scne.es, a través d'OpenAddresses i Overture Maps). **Es genera** amb `mapa/adreces.py` |
| `relleu.js` | Alçades reals del terreny (LiDAR de l'ICGC i MDT de l'IGN, CC BY 4.0). **Es genera** amb `mapa/relleu.py` |
| `editor/` | Editor de llocs sobre el mapa. `extreu.js` hi copia els llocs que ja té el joc |
| `android/` | L'app per a Android |
| `portada-v.jpg`, `portada-h.jpg` | Pantalla de càrrega, vertical i horitzontal |
| `portada/` | Dibuix de la portada, el logotip i les icones. `node genera.cjs CARPETA` els torna a fer (cal Playwright) |
| `manifest.webmanifest`, `sw.js`, `icones/`, `fonts/` | El que fa que la web s'instal·li i funcioni sense connexió. `sw.js` porta la llista de fitxers i un codi de versió que ha de canviar a cada actualització |

Alguns guions auxiliars (`cotxes3d/*.cjs`, `editor/extreu.js`, `mapa/get.py`) porten rutes de l'entorn on es van fer.

## App per a Android

    apt install aapt apksigner zipalign dalvik-exchange zip   # Ubuntu o Debian, amb un JDK
    python3 android/munta.py                 # android/sortida/gto1.apk

Funciona amb Android 8 o posterior, també sense connexió. Només demana el permís d'internet, per al top 10 públic i per comptar, de manera anònima, les visites, les partides i el temps jugat de cada dia.

La clau de signatura no és al repositori. `munta.py` la busca a la carpeta que digui la variable `CLAU_DIR` (`joc.p12` i `contrasenya.txt`). Guarda'n una còpia: sense la mateixa clau no es pot actualitzar l'app, i desinstal·lar-la esborra la partida.

Per passar una partida d'un dispositiu a un altre: menú ⋮ > **Passa la partida**.

Per guardar unes quantes partides al mateix dispositiu, amb nom i data: menú ⋮ > **Partides desades**.

## Fonts

- Mapa: © col·laboradors d'[OpenStreetMap](https://www.openstreetmap.org/copyright), amb llicència ODbL, a través d'[Overture Maps Foundation](https://overturemaps.org). Edificis: Instituto Geográfico Nacional i Microsoft. Cartografia 1:1000, ortofoto i LiDAR: © Institut Cartogràfic i Geològic de Catalunya, CC BY 4.0. Aquesta atribució s'ha de mantenir sempre que es distribueixi el joc.
- Música lliure (retallada i amb el volum igualat): «Surf Shimmy» i «Blue Ska», Kevin MacLeod (incompetech.com); «Twango» i «Big Sky Spy», Mr Smith; «Komodo Dragon (instrumental)», Lemon Knife: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). «Ghost Surf Rock», Loyalty Freak Music; «50 Over The Speed Limit», «Punk» i «Make Funk», HoliznaCC0: CC0. Les de Mr Smith, Lemon Knife, Loyalty Freak Music i HoliznaCC0 són a [Free Music Archive](https://freemusicarchive.org).
- Sons gravats: tots CC0. Freesound: lovretta 141240, jpkweli 154758, lmbubec 119455, ibirdfilm 128160, waveplaySFX 233557, guitarguy1985 54086 i 70936, altfuture 175000, felix.blume 159445, monotraum 208810 i dADDoiT 56926. OpenGameArt: rubberduck i Rango Mango. Kenney (kenney.nl).
- Lletra: Barlow Condensed, amb llicència SIL OFL (`fonts/OFL.txt`).

Els carrers són els del Masnou. Els noms de cotxes, motos, camions i màquines són inventats, en broma. Els negocis que hi surten existeixen de debò, però no tenen cap relació amb el joc, i el que hi passa és inventat.
