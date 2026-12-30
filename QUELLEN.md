# Quellen und Lizenzen

## Karten und Geodaten

| Quelle | Verwendet für | Lizenz und Vermerk |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright), teils über [Overture Maps Foundation](https://overturemaps.org) | Straßen, Wege, Flächen, Geschäfte, Straßenmöbel, Karte | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), © OpenStreetMap Mitwirkende |
| Microsoft Gebäudeumrisse über Overture Maps | einzelne Gebäudeumrisse | ODbL 1.0 |
| Hessische Verwaltung für Bodenmanagement und Geoinformation (HVBG), [gds.hessen.de](https://gds.hessen.de) | Gebäudeformen LoD2, Gelände DGM1, Oberfläche DOM1, Luftbild DOP20 | offene Geobasisdaten, freie Nutzung nach § 18 HVGG. Vermerk: Datengrundlage: Hessische Verwaltung für Bodenmanagement und Geoinformation (HVBG), bearbeitet |
| Statistisches Bundesamt (Destatis), [Zensus 2022](https://www.zensus2022.de) | Baualter der Häuser | [Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0), bearbeitet |
| © GeoBasis-DE / [BKG](https://www.bkg.bund.de) 2026, DGM200 | Landschaft am Horizont | [Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0), bearbeitet |
| © [ESA WorldCover](https://esa-worldcover.org) 2021, enthält veränderte Copernicus Sentinel Daten | Landschaft am Horizont | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), bearbeitet |
| infas, [Mobilität in Deutschland 2023, Regionalbericht Hessen](https://wirtschaft.hessen.de/sites/wirtschaft.hessen.de/files/2026-07/infas_regionalbericht_hessen_mid2023.pdf), Abbildung 21 | Menge der Menschen nach Uhrzeit, Werktag und Wochenende | nur einzelne Prozentwerte übernommen, Verteilung innerhalb der Zeitfenster geschätzt |
| Fahrplandaten von [DELFI e.V.](https://www.delfi.de), Datensatz Deutschland gesamt über [mobilitaetsdaten.nrw](https://mobilitaetsdaten.nrw), die Züge aufbereitet von [gtfs.de](https://gtfs.de), Stand 26.12.2026 | Fahrplan von Bus und Bahn in `js/fahrplan.js`, Züge in `js/zug.js` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), gekürzt und auf Gleise und Straßen der Simulation gelegt |
| [Unfallatlas](https://unfallatlas.statistikportal.de), Statistische Ämter des Bundes und der Länder, 2016 bis 2025 | Radunfälle für den sichersten Weg | [Datenlizenz Deutschland Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0), bearbeitet |
| [Landsat 8 und 9 Collection 2 Level 2](https://doi.org/10.5066/P9OGBGM6), U.S. Geological Survey | Hitzekarte und Wärmebild, `data/hitze.json` | frei, ohne Nutzungsbeschränkung, bearbeitet |
| [Deutscher Wetterdienst](https://opendata.dwd.de/climate_environment/CDC/), Station Darmstadt, Tages und Stundenwerte | Höchstwert der Luft und Regen zu den Satellitentagen, `data/hitze.json` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), bearbeitet |
| Stadt Zürich, Fachplanung Hitzeminderung | gefühlte Temperatur und Luft beim Entsiegeln in `js/planen.js` | nur einzelne Zahlen übernommen |
| [d3-celestial](https://github.com/ofrohn/d3-celestial), stars.6.json, © 2015 Olaf Frohn | Sternhimmel in `js/sterne.js`, 1281 Sterne bis Helligkeit 5 | BSD 3 Klausel Lizenz, Text in `js/sterne.js`, Auszug |
| 3D Stadtmodell, © Wissenschaftsstadt Darmstadt, Vermessungsamt Darmstadt | Vorlage, an der Merkmale von Fassaden abgelesen wurden. Keine Bilder, Texturen oder Netze daraus enthalten | keine offene Lizenz, nur als Vorlage genutzt |

Die Dateien in `data`, die aus OpenStreetMap abgeleitet sind (`r_*.json`, `graph.json`, `verkehr.json`, `strasse.json`, `tram.json`, `karte.json`), stehen als abgeleitete Datenbank unter der ODbL 1.0.

## Fotos

| Quelle | Verwendet für | Lizenz |
|---|---|---|
| wegavision und chriz_osm über [Panoramax](https://panoramax.fr) | Fassaden entlang der Straßen, chriz_osm nur als Vorlage für das Restaurant Khan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de), bearbeitet |
| R_A, wegavision, Kartibu und weitere über [Panoramax](https://panoramax.fr), KartaView Mitwirkende über [KartaView](https://kartaview.org) | Standort und Art von Straßennamen und Verkehrszeichen, abgelesen mit den Modellen [detect_face_plate_sign](https://huggingface.co/Panoramax/detect_face_plate_sign) und [classify_de_road_signs](https://huggingface.co/Panoramax/classify_de_road_signs) (Etalab 2.0). Keine Bilder enthalten | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de) |
| Wikimedia Commons, Urheber je Foto in [FOTOS.md](FOTOS.md) | einzelne Hausfassaden | je Foto CC BY-SA 4.0, CC BY-SA 3.0, CC BY-SA 3.0 DE, CC BY 3.0, CC0 oder frei mit Namensnennung, entzerrt und ergänzt |
| KartaView Mitwirkende, [KartaView](https://kartaview.org), je Foto in [FOTOS.md](FOTOS.md) | Fassaden entlang der Straßen | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de), entzerrt und ergänzt |
| Wikimedia Commons, Urheber stehen auf dem Startbild unter „Alle Quellen und Lizenzen“ | Vorlage für nachgebaute Denkmäler, Brunnen, Plätze und Haltestellen | je Foto Freie Kunst, CC BY 2.0, CC BY 3.0, CC BY 4.0, CC BY-SA 2.0 DE, CC BY-SA 3.0, CC BY-SA 4.0, CC0 oder gemeinfrei |
| raum z architekten, [Wohnbebauung Lincoln Siedlung](https://www.raum-z.de/projekte/wohnbebauung-lincoln-siedlung-38) | Vorlage für Kita Lincoln und Nachbarhaus (`werkstatt/lincoln`) | nur angesehen und nachgebaut, keine Bilder übernommen |
| [Heinze Architektur Objekte](https://www.heinze.de), [Architektenkammer Hessen](https://www.akh.de), [kuk.de](https://www.kuk.de), [Nassauische Heimstätte](https://www.naheimst.de) | Vorlage für Neubauten der Lincoln Siedlung (`werkstatt/lincoln2`) | nur angesehen und nachgebaut, keine Bilder übernommen |

Die daraus erzeugten Fassadenbilder `data/foto_*.webp`, `data/haus_*.webp` und die Ausschnitte daraus in `data/wand` stehen unter CC BY-SA 4.0.

## Oberflächen, Figuren, Töne, Programm und Schrift

| Quelle | Verwendet für | Lizenz |
|---|---|---|
| heiner.town, Beitrag von studnitz | Ludwig IV. zu Pferd, Leibgardistenlöwe und Ludwig I. auf der Säule, `modelle/*.glb`. Eigene Nachbildungen, laut Beitrag mit KI Unterstützung in Python modelliert, ohne automatische Umrechnung aus Fotos. Keine Fotos oder Netze des Stadtmodells enthalten. Freie Vorlagen von Wikimedia Commons. Löwe: [Darmstadt Friedensplatz Leibgardistendenkmal 001](<https://commons.wikimedia.org/wiki/File:Darmstadt_Friedensplatz_Leibgardistendenkmal_001.jpg>) (Aidexxx, CC BY-SA 4.0), [Leibgardistendenkmal - Darmstadt, Germany - DSC09925](<https://commons.wikimedia.org/wiki/File:Leibgardistendenkmal_-_Darmstadt,_Germany_-_DSC09925.jpg>) (Daderot, CC0), [Leibgardistendenkmal side view - Darmstadt, Germany - DSC09928](<https://commons.wikimedia.org/wiki/File:Leibgardistendenkmal_side_view_-_Darmstadt,_Germany_-_DSC09928.jpg>) (Daderot, CC0), [Leibgardistendenkmal - Darmstadt, Germany - DSC09932](<https://commons.wikimedia.org/wiki/File:Leibgardistendenkmal_-_Darmstadt,_Germany_-_DSC09932.jpg>) (Daderot, CC0), [Leibgardistendenkmal side view - Darmstadt, Germany - DSC09935](<https://commons.wikimedia.org/wiki/File:Leibgardistendenkmal_side_view_-_Darmstadt,_Germany_-_DSC09935.jpg>) (Daderot, CC0). Reiter: [Darmstadt Friedensplatz Reiterdenkmal 001](<https://commons.wikimedia.org/wiki/File:Darmstadt_Friedensplatz_Reiterdenkmal_001.JPG>) (Aidexxx, CC BY-SA 4.0), [Darmstadt Friedensplatz Reiterdenkmal 002](<https://commons.wikimedia.org/wiki/File:Darmstadt_Friedensplatz_Reiterdenkmal_002.JPG>) (Aidexxx, CC BY-SA 4.0), [Darmstadt (02)](<https://commons.wikimedia.org/wiki/File:Darmstadt_(02).JPG>) (Axel Polsfuss (AxeldieRatte), CC BY-SA 4.0), [Ludwig IV Reiterdenkmal](<https://commons.wikimedia.org/wiki/File:Ludwig_IV_Reiterdenkmal.jpg>) (Claudia Ewerhardy (E.werhardy), CC BY-SA 4.0), [Großherzog Ludwig IV - Darmstadt, Germany - DSC09919](<https://commons.wikimedia.org/wiki/File:Gro%C3%9Fherzog_Ludwig_IV_-_Darmstadt,_Germany_-_DSC09919.jpg>) (Daderot, CC0). Langer Lui: [Darmstadt-Mitte, Darmstadt, Germany - panoramio (53)](<https://commons.wikimedia.org/wiki/File:Darmstadt-Mitte,_Darmstadt,_Germany_-_panoramio_(53).jpg>) (Artem Korzhimanov, CC BY 3.0), [Ludwigsmonument Detail](<https://commons.wikimedia.org/wiki/File:Ludwigsmonument_Detail.jpg>) (NicoHaase, CC BY-SA 3.0), [Ludwigs monument at Luisenplatz Darmstadt](<https://commons.wikimedia.org/wiki/File:Ludwigs_monument_at_Luisenplatz_Darmstadt.JPG>) (Rijin, CC BY-SA 4.0), [Grand Duke of Hesse Ludwig I](<https://commons.wikimedia.org/wiki/File:Grand_Duke_of_Hesse_Ludwig_I.jpg>) (Curran Kelleher, CC BY 2.0), [Stadtkirche Darmstadt-09-Aussicht Ludwigsmonument](<https://commons.wikimedia.org/wiki/File:Stadtkirche_Darmstadt-09-Aussicht_Ludwigsmonument.jpg>) (Muck, CC BY-SA 4.0), [090929 Darmstadt IMG 5476](<https://commons.wikimedia.org/wiki/File:090929_Darmstadt_IMG_5476.JPG>) (Roehrensee, CC BY-SA 3.0), [Darmstadt Luisenplatz Ludwigsmonument](<https://commons.wikimedia.org/wiki/File:Darmstadt_Luisenplatz_Ludwigsmonument.jpg>) (Andreas Praefcke, CC BY 3.0), [Darmstadt Ludwigsmonument 20110304](<https://commons.wikimedia.org/wiki/File:Darmstadt_Ludwigsmonument_20110304.jpg>) (Rudolf Stricker, Attribution). Nur angesehen oder als Maß genutzt: Fotos der TU Darmstadt, ein Bild des Staatsarchivs, 3d.darmstadt.de. | Nutzungsrecht für Darmstadt virtuell gemäß den Beitragsbedingungen |
| [Poly Haven](https://polyhaven.com), [ambientCG](https://ambientcg.com) | Oberflächen in `tex` | CC0 1.0 |
| [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), © 2020 Microsoft | Menschen auf den Plätzen, Figur zu Fuß, bearbeitet | MIT, Text in [LIZENZ.md](data/leben/LIZENZ.md) |
| [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu). The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. | Bewegungen beim Gehen, Laufen und Rennen in `data/fuss.json` | freie Nutzung laut Projektseite, bearbeitet |
| Aufnahmen aus [radio aporee](https://archive.org/details/radio-aporee-maps) im Internet Archive, Urheber je Aufnahme in [LIZENZ.md](data/ton/LIZENZ.md) | Geräusche in `data/ton` und `js/zug.js`, geschnitten | gemeinfrei (Public Domain Mark 1.0) |
| [three.js](https://threejs.org) r187 samt BufferGeometryUtils | 3D Darstellung in `lib` | MIT, Text unten |
| [Barlow](https://fonts.google.com/specimen/Barlow) | Schrift, liegt in `schrift` | SIL Open Font License 1.1 |
| [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) von Henrik Kongsvoll und Bakken & Bæck für Schibsted | Schrift der Startseite, in `schrift` | SIL Open Font License 1.1 |

Für den eigenen Programmcode ist bisher keine Lizenz festgelegt.

## Lizenztext von three.js

The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
