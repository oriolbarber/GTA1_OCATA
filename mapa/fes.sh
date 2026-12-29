#!/bin/bash
# Refà mapa.js i relleu.js des de zero, en una carpeta buida. Ús: bash fes.sh CARPETA_DE_TREBALL CARPETA_DEL_JOC
# Cal: python3 amb pyarrow, shapely, pyproj, numpy i pillow. Baixa centenars de MB i tarda uns minuts.
set -e
M=$(cd "$(dirname "$0")" && pwd); J=$(cd "$2" && pwd); mkdir -p "$1"; cd "$1"; export PYTHONPATH=$M
mkdir -p ov; (cd ov; python3 "$M/get.py" transportation/segment transportation/connector buildings/building base/land_use base/land base/water base/infrastructure places/place addresses/address)   # Overture: noms, sentits i usos
python3 "$M/baixa.py"      # plànol 1:1000 de l'ICGC (SVG) i ortofoto
python3 "$M/lid.py"        # alçades LiDAR d'1 m
python3 "$M/llegeix.py"    # línies, punts i textos del plànol -> ct.pkl
python3 "$M/planol.py"     # cares del plànol i què és cadascuna -> cares.pkl
python3 "$M/edificis.py"   # cases -> cases.pkl
python3 "$M/gen.py" "$J/mapa.js"
python3 "$M/garatge.py" "$J/mapa.js"   # taller petit en una planta baixa
python3 "$M/casa.py" "$J/mapa.js"   # casa inicial amb el garatge a peu de carrer
python3 "$M/placa.py" "$J/mapa.js"   # places fetes a mà
python3 "$M/casino.py" "$J/mapa.js"   # el mur del Casino
python3 "$M/ponts.py" "$J/mapa.js"   # ponts de la C-32
python3 "$M/nii.py" "$J/mapa.js"   # carrils de la N-II (un sol cop)
python3 "$M/passatge.py" "$J/mapa.js"   # escales entre Josep Irla i Joan Miró
python3 "$M/arranja.py" "$J/mapa.js"   # policia, via tancada i fanals fora de la calçada
python3 "$M/molls.py" "$J/mapa.js"   # terra ferma fins on arriba el terra pintat
python3 "$M/roques.py" "$J/mapa.js"   # esculleres del port, de roca
python3 "$M/corba.py" "$J/mapa.js"   # corba de Bob Marley: talús, mur i vorades (un sol cop)
python3 "$M/fletxes.py" "$J/mapa.js"   # fletxes de sentit centrades a la calçada
python3 "$M/relleu.py" "$J"
python3 "$M/port.py" "$J"   # terra del port pla (un sol cop, després de relleu.py)
python3 "$M/adreces.py" "$J"   # carrers i números, per triar la casa
