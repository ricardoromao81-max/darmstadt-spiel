// Wahrzeichen von Darmstadt. export class Landmarks, LANDMARK_INFO
import * as THREE from '../lib/three.core.js';
import { Kit, makeMaterial, offsetPoly } from './landmarks_kit.js';
import { KitMini, MINI } from './landmarks_mini.js';
import { A } from './landmarks_a.js';
import { B } from './landmarks_b.js';
import { C, PORTAL } from './landmarks_c.js';
import { D } from './landmarks_d.js';
import { E } from './landmarks_e.js';
import { F as F_, SOLIDS } from './landmarks_f.js';
import { G, SOLIDS_G } from './landmarks_g.js';
import { H as LADEN, SOLIDS_H } from './laden.js';
import { H } from './landmarks_h.js';
import { I, SOLIDS_I } from "./landmarks_i.js";
import { J, SOLIDS_J } from "./landmarks_j.js";
import { V, TXT_V, SOLIDS_P } from "./landmarks_v.js"; import { K_ as CARREE, SOLIDS_C, TXT_C } from './carree.js'; import { E_ as EINSCHNITTE, TXT_E } from './einschnitte.js'; import { SG as SCHLOSSGRABEN, TXT_SG } from './schlossgraben.js'; import { E_ as BAHNSTEIGE, TXT_B } from './bahnsteige.js'; import { E_ as AUFZUG_SUED, TXT_A } from './aufzug_sued.js'; import { E_ as LICHTWIESE, TXT_L } from './lichtwiese.js'; import { E_ as NORDBAD, TXT_N } from './nordbad.js'; import { E_ as OBERWALD, TXT_OW } from './oberwald.js'; import { E_ as OBERFELD, TXT_OF } from './oberfeld.js'; import { E_ as KAROLINE, TXT_K } from './karolinenplatz.js'; import { POST, TXT_PO } from './poststrasse.js'; import { BESS, TXT_BE } from './altbessungen.js'; import { FBH, TXT_FB } from './fuerstenbahnhof.js'; import { GOEBEL, TXT_GO } from './goebelstrasse.js'; import { E_ as DARMSTADTIUM, SOLIDS_D } from './darmstadtium.js';
import { E_ as MARTINSVIERTEL, TXT_MV } from './martinsviertel.js';
import { N as OEFF, TXT_O } from './oeffentlich.js';
import { N as AUSSEN } from './landmarks_aussen.js'; import { M as MATHILDE, SOLIDS_M, TXT_M } from './mathilde.js';

const DEF = { ...OEFF, ...LADEN, ...A, ...B, ...C, ...D, ...E, ...F_, ...G, ...H, ...I, ...J, ...V, ...AUSSEN, ...MATHILDE, ...CARREE, ...EINSCHNITTE, ...SCHLOSSGRABEN, ...BAHNSTEIGE, ...AUFZUG_SUED, ...LICHTWIESE, ...NORDBAD, ...OBERWALD, ...OBERFELD, ...KAROLINE, ...POST, ...BESS, ...FBH, ...GOEBEL, ...DARMSTADTIUM, ...MARTINSVIERTEL };
const TXT = {
  neckarturm:['Hochhaus an der Neckarstraße','Zwölf Geschosse aus dunklem Stein mit weiß gerahmten Fenstern, unten Pfeiler.'],
  rhein_granit:['Geschäftshaus Rheinstraße','Bau aus dunklem Granit mit Fensterbändern und Durchfahrt zum Hof.'],
  rhein_stuetzen:['Geschäftshaus Rheinstraße','Heller Bau mit drei Fensterbändern, im Westen auf weißen Stützen über dem Gehweg.'],
  pflegeanstalt_nord:['Alte Pflegeanstalt Eberstadt, Nordflügel','Heller Putz, Fenster in Sandstein und Schieferdach nach Fotos von 2017 und 2025, Rückseiten geschätzt.'],
  pflegeanstalt_sued:['Alte Pflegeanstalt Eberstadt, Südflügel','Heller Putz, Fenster in Sandstein und Schieferdach nach Fotos von 2017 und 2025, Rückseiten geschätzt.'],
  pflegemauer_nord:['Mauer der alten Pflegeanstalt','Rauputz und Efeu nach Straßenfotos von 2025.'],
  pflegemauer_sued:['Mauer der alten Pflegeanstalt','Rauputz und Efeu nach Straßenfotos von 2025.'],
  pfoertner_klinikum:['Pförtnerhaus am Klinikum Eberstadt','Flachbau mit blauem Dachrand und Schriftzug, nach Straßenfotos von 2025.'],
  ringstrasse_rauten:['Backsteinhaus mit gelben Rauten','Ringstraße in Eberstadt, Front nach Straßenfotos von 2025, Maße teils geschätzt.'],
  bruchsteinmauer_marienhoehe:['Bruchsteinmauer','Nach Straßenfotos von 2025, Höhen aus dem Laserscan.'],
  container_ludwigshoeh:['Baustelle Ludwigshöhviertel','Baucontainer nach Straßenfotos vom September 2025, Lage ungefähr.'],
  hochhaus_landstrasse383:['Wohnhochhaus Heidelberger Landstraße 383','Das Hochhaus aus braunem Klinker hat kräftig gelbe Loggien.'],
  eisentor_ringstrasse:['Schmiedeeisernes Tor','Das Tor mit eisernen Ranken steht zwischen den Häusern Ringstraße 51 und 53.'],
  wein_eberstadt26:['Haus mit wildem Wein','Das Haus mit den blauen Läden ist im Herbst rot und grün überwachsen.'],
  autopflege_waschhalle:['Autopflege und Packstation','Die flache Waschhalle mit dem blauen Rand steht am Parkplatz neben der Autobahn.'],
  fabrik_muehltal:['Alte Fabrik im Mühltal','Der rote Schornstein und das runde Becken stehen auf dem Gewerbehof an der Straße nach Nieder Ramstadt.'],
  heidelberg_garten:['Garten und Hotel Stadt Heidelberg','Hoteleingang, Hecke, Zaun und Tafel nach Straßenfotos von 2025, Tische geschätzt.'],
  baufeld_klappacher:['Baufeld Klappacher Straße','Stand Juni 2025 nach dem Luftbild, das alte Wohnhaus ist abgerissen.'],
  gaerten_arheilgen:['Gärten in Arheilgen','Lage nach dem Luftbild von 2025, Formen und Höhen geschätzt.'],
  imbiss_eberstadt:['Imbiss an der Heidelberger Landstraße','Nach einem Straßenfoto von 2025.'],
  merck_behaelter_ost:['Behälter bei Merck','Lage aus dem Luftbild von 2025, Höhen aus dem Laserscan, Einzelheiten teils geschätzt.'],
  glashaus_nord:['Bürohaus Frankfurter Straße','Grundriss, Höhe und Dachtechnik gemessen, Teilung der dunklen Glasfront geschätzt.'],
  mhkw_dach:['Müllheizkraftwerk Darmstadt','Hier wird der Restmüll der Region verbrannt und zu Strom und Fernwärme. Maße aus Luftbild und Laserscan, Fassaden nach Fotos, Einzelheiten teils geschätzt.'],
  torbogen_ober39:['Hoftor Oberstraße 39','Nach einem Foto von 2016.'],
  zwingerhof:['Hof mit Zwingern','Lage aus dem Luftbild von 2025, Höhen aus dem Laserscan, Einzelheiten teils geschätzt.'],
  baufeld_eberstadt:['Baufeld in Eberstadt','Der alte Markt ist abgerissen. Stand Luftbild Juni 2025, der Neubau ist noch nicht dokumentiert.'],
  merck_behaelter:['Behälter der Kläranlage bei Merck','Lage und Durchmesser aus dem Luftbild von 2025, Höhen aus dem Laserscan, Farben teils geschätzt.'],
  merck_rohr_klaer:['Rohrbrücken bei Merck','Lage und Durchmesser aus dem Luftbild von 2025, Höhen aus dem Laserscan, Farben teils geschätzt.'],
  merck_container:['Containerhof bei Merck','Lage und Durchmesser aus dem Luftbild von 2025, Höhen aus dem Laserscan, Farben teils geschätzt.'],
  merck_regal:['Lager im Freien bei Merck','Lage und Durchmesser aus dem Luftbild von 2025, Höhen aus dem Laserscan, Farben teils geschätzt.'],
  merck_kuehlung:['Technikgebäude mit Kühlanlage bei Merck','Lage und Durchmesser aus dem Luftbild von 2025, Höhen aus dem Laserscan, Farben teils geschätzt.'],
  escholl_rotunde:['Hotel Eschollbrücker Straße','Runder Eckbau in drei Stufen auf weißen Stützen.'],
  neckar_fitness:['Neckarstraße 18 bis 20','Bau mit Metallbändern, Sonnenlamellen und Glasfront an der Neckarstraße.'],
  dolivo_lager:['Lagerplatz Dolivostraße','Baustofflager mit Becken, Holzstapeln und Containern, Lage nach Luftbild 06.2025, Höhen geschätzt.'],
  escholl_hotel:['Eschollbrücker Straße 16','Heller Bau mit Fensterbändern, zwei verglasten Vorbauten und blaugrauem Sockel.'],
  cooper_a:['Wohnhäuser Cooperstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Fassade nach Straßenfotos von 2025, Geschosszahl geschätzt.'],
  cooper_b:['Wohnhäuser Cooperstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Fassade nach Straßenfotos von 2025, Geschosszahl geschätzt.'],
  cooper_c:['Wohnhäuser Cooperstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Fassade nach Straßenfotos von 2025, Geschosszahl geschätzt.'],
  cooper_d:['Wohnhäuser Cooperstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Fassade nach Straßenfotos von 2025, Geschosszahl geschätzt.'],
  cooper_e:['Wohnhäuser Cooperstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Fassade nach Straßenfotos von 2025, Geschosszahl geschätzt.'],
  cooper_f:['Wohnhäuser Cooperstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Fassade nach Straßenfotos von 2025, Geschosszahl geschätzt.'],
  blaue_front:['Wohnhaus Karlsruher Straße','Blaue Balkonfront nach Straßenfotos von 2025, Aufteilung geschätzt.'],
  roter_turm:['Wohnhaus mit rotem Turm','Turm nach Straßenfotos von 2025, Höhe daraus gerechnet.'],
  venus_nord:['Neubauten Venusstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Klinker und Balkone nach Straßenfotos von 2025, Rückseiten und Geschosszahl geschätzt.'],
  venus_lang:['Neubauten Venusstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Klinker und Balkone nach Straßenfotos von 2025, Rückseiten und Geschosszahl geschätzt.'],
  venus_west:['Neubauten Venusstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Klinker und Balkone nach Straßenfotos von 2025, Rückseiten und Geschosszahl geschätzt.'],
  venus_mitte:['Neubauten Venusstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Klinker und Balkone nach Straßenfotos von 2025, Rückseiten und Geschosszahl geschätzt.'],
  venus_sued:['Neubauten Venusstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Klinker und Balkone nach Straßenfotos von 2025, Rückseiten und Geschosszahl geschätzt.'],
  venus_ost:['Neubauten Venusstraße, Lincoln Siedlung','Umriss aus dem Luftbild von 2025, Klinker und Balkone nach Straßenfotos von 2025, Rückseiten und Geschosszahl geschätzt.'],
  parkhaus_roessler:['Parkhaus Rößlerstraße','Stahlgitter und Treppentürme nach Straßenfotos von 2024, Maße aus LoD2 und Laserscan, Ostseite geschätzt.'],
  justiz_mathildenplatz:['Justizgebäude am Mathildenplatz','Langer Bau aus rötlichen Steinplatten mit Arkaden an der Bushaltestelle, Löwenwappen und Treppenturm an der Ecke, Flügel an der Bleichstraße. Lage und Höhen gemessen, Straßenseiten nach Fotos, Höfe geschätzt.'],
  fabrik_rosa:['Rosa Haus im Mühltal','Nach Straßenfotos von 2025 und 2026, Höhen gemessen, Rückseiten geschätzt.'],
  tonnenhaus_muehltal:['Haus mit Tonnendach im Mühltal','Nach Straßenfotos von 2025 und 2026, Höhen gemessen, Rückseiten geschätzt.'],
  tonnenhaus_hof:['Hofhaus mit Tonnendach im Mühltal','Nach Straßenfotos von 2025 und 2026, Höhen gemessen, Rückseiten geschätzt.'],
  suedfluegel_muehltal:['Südflügel im Mühltal','Nach Straßenfotos von 2025 und 2026, Höhen gemessen, Rückseiten geschätzt.'],
  buerohaus_muehltal:['Bürohaus im Mühltal','Nach Straßenfotos von 2025 und 2026, Höhen gemessen, Rückseiten geschätzt.'],
  lincoln_achse:['Neubauten an der Achse, Lincoln Siedlung','Lage und Umriss aus dem Luftbild von 2025, damals im Bau. Fassade geschätzt.'],
  lincoln_haus_a:['Neubau Lincoln Siedlung','Umriss aus OpenStreetMap und Luftbild, 2025 im Bau. Höhe und Fassade geschätzt.'],
  lincoln_haus_b:['Neubau Lincoln Siedlung','Umriss aus OpenStreetMap und Luftbild, 2025 im Bau. Höhe und Fassade geschätzt.'],
  lincoln_haus_c:['Neubau Lincoln Siedlung','Umriss aus OpenStreetMap und Luftbild, 2025 im Bau. Höhe und Fassade geschätzt.'],
  lincoln_haus_d:['Neubau Lincoln Siedlung','Umriss aus OpenStreetMap und Luftbild, 2025 im Bau. Höhe und Fassade geschätzt.'],
  merck_technik:['Merck, Produktionsgebäude','Lage und Höhen aus Luftbild und Laserscan, Fassade geschätzt.'],
  odenwald_mosaik:['Mietshäuser Odenwaldstraße','Nach Straßenfotos von 2025 gebaut, Rückseiten geschätzt.'],
  ringstrasse_hoefe:['Alte Höfe Ringstraße','Nach Straßenfotos von 2025 gebaut, Rückseiten geschätzt.'],
  muehltal85:['Mühltalstraße 83 bis 87','Nach Straßenfotos von 2025 gebaut, Rückseiten geschätzt.'],
  marienhoehe_haus:['Schulzentrum Marienhöhe','Nach Straßenfotos von 2025 gebaut, Rückseiten geschätzt.'],
  mauer_muehltal:['Hofmauer im Mühltal','Nach Straßenfotos von 2025 und 2026, Höhen gemessen, Rückseiten geschätzt.'],
  gaertnerei_ost:['Gärtnerei am Griesheimer Weg','Gewächshäuser am Waldrand, Umriss nach Luftbild 2025, Höhen nach Laserscan.'],
  gaertnerei_west:['Gewächshäuser am Griesheimer Weg','Gewächshäuser am Waldrand, Umriss nach Luftbild 2025, Höhen nach Laserscan.'],
  moschee_haasstrasse:['Nuur ud Din Moschee','Moschee der Ahmadiyya Gemeinde, eingeweiht 2003, zwei Minarette von 17 m. Eingangsseite nach Foto, übrige Seiten geschätzt.'],
  hochhaus_gruber:['Kranichhochhaus','Hochhaus der Siedlung Neu Kranichstein mit Wandbild fliegender Kraniche von 2017. Bild frei nachempfunden, Balkonachsen geschätzt.'],
  hochhaus_jaeger:['Hochhauszeile Kranichstein','Hochhaus der Siedlung Neu Kranichstein, geplant von Ernst May. Höhen gemessen, Balkonachsen geschätzt.'],
  hochhaus_bartning:['Bartningstraße 8 bis 20','Erstes Wohnhaus von Neu Kranichstein, Grundstein 1968. Balkonachsen geschätzt.'],
  hochhaus_grund:['Hochhauszeile Bartningstraße','Hochhaus der Siedlung Neu Kranichstein, geplant von Ernst May. Höhen gemessen, Balkonachsen geschätzt.'],
  hochhaus_burg:['Hochhauszeile am Einkaufszentrum','Hochhaus der Siedlung Neu Kranichstein, geplant von Ernst May. Höhen gemessen, Balkonachsen geschätzt.'],
  hochhaus_ost:['Hochhauszeile Kranichstein Ost','Hochhaus der Siedlung Neu Kranichstein, geplant von Ernst May. Höhen gemessen, Balkonachsen geschätzt.'],
  hochhaus_platz:['Wohnhaus an der Bartningstraße','Hochhaus der Siedlung Neu Kranichstein, geplant von Ernst May. Höhen gemessen, Balkonachsen geschätzt.'],
  hochhaus_siemens:['Punkthochhäuser Siemensstraße','Hochhaus der Siedlung Neu Kranichstein, geplant von Ernst May. Höhen gemessen, Balkonachsen geschätzt.'],
  hochhaus_sued:['Hochhaus Kranichstein Süd','Hochhaus der Siedlung Neu Kranichstein, geplant von Ernst May. Höhen gemessen, Balkonachsen geschätzt.'],
  kronegiebel:['Goldene Krone','Altes Wirtshaus mit Bühne an der Holzstraße.'],
  lggstuetzen:['Landgraf Georg Straße','Wohnhaus auf runden roten Stützen.'],
  folientunnel_rodgau:['Folientunnel an der Rodgaustraße','Vier Folientunnel einer Gärtnerei. Lage nach Luftbild 2025, Höhe aus dem Laserscan.'],
  folientunnel_hof:['Folientunnel am Hof','Zwei kleine Folientunnel, Lage nach Luftbild 2025, Höhe geschätzt.'],
  folientunnel_west:['Folientunnel östlich von Arheilgen','Vier lange Folientunnel. Lage nach Luftbild 2025, Höhe aus dem Laserscan.'],
  folientunnel_mitte:['Folientunnel östlich von Arheilgen','Drei lange Folientunnel. Lage nach Luftbild 2025, Höhe aus dem Laserscan.'],
  folientunnel_ost:['Folientunnel östlich von Arheilgen','Drei lange Folientunnel. Lage nach Luftbild 2025, Höhe aus dem Laserscan.'],
  folientunnel_wald:['Folientunnel östlich von Arheilgen','Elf lange Folientunnel. Lage nach Luftbild 2025, Höhe aus dem Laserscan.'],
  folientunnel_feld:['Folientunnel östlich von Arheilgen','Zehn lange Folientunnel. Lage nach Luftbild 2025, Höhe aus dem Laserscan.'],
  reithalle_kalkofenweg:['Halle am Kalkofenweg','Rundbogenhalle mit türkisem Dach neben dem Reitplatz. Grundriss nach Luftbild 2025, Höhe geschätzt.'],
  zelthalle_schreberweg:['Weiße Halle am Schreberweg','Lange weiße Halle, Grundriss nach Luftbild 2025, Höhe geschätzt.'],
  betriebshof_nord:['Betriebshof im Norden','Riegel mit Gründach an einem Fahrzeughof. Höhen aus dem Laserscan, Fassade geschätzt.'],
  fachwerkvilla_arheilgen:['Fachwerkvilla in Arheilgen','Weiße Villa mit Fachwerkgiebel und grünen Läden an der Frankfurter Landstraße, nach Fotos von 2019.'],
  weinhaus_delpstrasse:['Bewachsenes Haus in Eberstadt','Haus an der Heinrich Delp Straße, mit wildem Wein bewachsen, nach Foto von 2025.'],
  weinhaus_arheilgen:['Bewachsenes Haus in Arheilgen','Haus mit Holzgiebel und Weinlaub an der Frankfurter Landstraße, nach Fotos von 2019.'],
  staffelhaus_eberstadt:['Wohnhaus mit Dachterrassen','Neubau mit beigem Staffelgeschoss in Eberstadt Süd. Grundriss nach Luftbild 2025, Höhen aus dem Laserscan, Fenster geschätzt.'],
  trafohaus_feldberg:['Trafohaus Feldbergstraße','Flacher Betonbau am Waldstück Ecke Julius Reiber Straße mit bunter Wandmalerei, hier als freies einfaches Muster.'],
  tu_kantplatz:['Dächer am Kantplatz','Institutsgebäude der Technischen Universität mit Glasdach, dahinter ein Bau um einen Innenhof mit runden Oberlichtern.'],
  faltdach:['Saalbau mit Faltdach','Flacher Saal mit gefaltetem weißem Dach zwischen den Bürobauten am Donnersbergring.'],
  betriebshof:['Betriebshof','Abgestellte Lastwagen, Container und Transporter nach dem Luftbild von 2025.'],
  studzentrum:['Evangelisches Studierendenzentrum','Das Haus von 1959 bekam beim Umbau eine Hülle aus dunklem Backstein mit hellen Bändern.'],
  eschol26:['Eschollbrücker Straße 26','Geschäftshaus mit Läden im Erdgeschoss und ockergelben Feldern unter den Fenstern.'],
  parkhaus_schoeffer:['Parkhaus Schöfferstraße','Offene Parkdecks hinter Feldern aus Holzlatten, davor ein Treppenturm aus Beton.'],
  schoefferhaus:['Wohnhäuser Schöfferstraße','Helle Häuser, bei denen Holzfelder und Fenster versetzt übereinander stehen.'],
  huegel83:['Hügelstraße 83','Eckhaus mit umlaufendem Balkon und Mansarddach.'],
  rhein65:['Rheinstraße 65','Früherer Verwaltungsbau mit gelben Feldern zwischen den Fenstern.'],
  studico:['Studentenwohnheim am Steubenplatz','Umgebautes Verwaltungsgebäude der sechziger Jahre.'],
  moller_buehne:['Bühne am Moller Haus','Auf der Südseite liegt eine offene Bühne aus Sichtbeton mit einer Treppe aus rostigem Stahl.'],
  eli_eck:['Eckhaus Elisabethenstraße','Vier Häuser der Nachkriegszeit mit gemeinsamem neuem Dachgeschoss aus Zinkblech.'],
  rundbaenke:['Vorplatz der Kunsthalle','Drei runde Bänke stehen um die Gleditschien.'],
  mosaik_karl:['Wandmosaik Karlstraße','Mosaik von Ernst Vogel aus dem Jahr 1957, hier als freie vereinfachte Fassung.'],
  mosaik_kies:['Fassadenmosaik Kiesstraße','Mosaik „Reiter“ von Walter Nass aus dem Jahr 1956, hier als freie vereinfachte Fassung.'],
  mosaik_soder:['Wandmosaik Soderstraße','Mosaik von Helmut Lander aus dem Jahr 1953, hier als freie vereinfachte Fassung.'],
  portikus37:['Portikus Kasinostraße 37','Eingang der früheren Ortskrankenkasse von 1905 mit zwei Säulen und geschweiftem Dach.'],
  lhv_dunkel:['Ludwigshöhviertel, Kalksteinstraße','Wohnhäuser in Holzhybridbauweise mit dunkelgrauer Holzfassade und weißen Balkonen.'],
  lhv_weiss:['Ludwigshöhviertel am Waldrand','Weiße Punkthäuser am südlichen Rand des neuen Stadtviertels, 2025 im Bau.'],
  lhv_nord:['Ludwigshöhviertel, nördliche Baufelder','Wohnzeilen und Punkthäuser, 2025 im Rohbau. Fassaden geschätzt.'],
  klaerwerk_becken:['Klärwerk Darmstadt','Belebungsbecken in drei Straßen, zwei davon mit hellblauen Abdeckungen.'],
  elfengrund_61:['Am Elfengrund 61','Wohnhaus mit steilem Giebeldach. Dachform nach Laserscan, Fenster geschätzt.'],
  merck_forschung:['Merck Forschungszentrum','Life Science Advanced Research Center nach einem Entwurf von HENN, Fertigstellung laut Architekten 2026. Form nach Entwurfsbildern, Höhe geschätzt.'],
  merck_tanks:['Tanklager im Merck Werk','Acht Behälter unter der Rohrbrücke, nach Luftbild und Laserscan.'],
  merck_kolonnen:['Kolonnen im Merck Werk','Apparate in einem offenen Stahlgerüst, Lage nach dem Luftbild, Aufbau geschätzt.'],
  merck_kuehltuerme:['Kühltürme im Merck Werk','Acht große Lüfter stehen auf dem Kühlhaus.'],
  merck_kuppeltank:['Kuppeltank im Merck Werk','Runder Behälter mit Kuppeldach, Höhe aus dem Laserscan.'],
  hochhaus_dach:['Hochhaus an der Frankfurter Straße','Auf dem Dach liegen Solarfelder, Technik und Grün, nach dem Luftbild von 2025.'],
  merck_neubau_nord:['Merck Neubau mit Solardach','Umriss und Dach nach dem Luftbild von 2025, Höhe und Fassade geschätzt.'],
  merck_laborhaus:['Merck Neubau Frankfurter Straße','Gebäude mit gefalteten Glaserkern. Umriss und Dach nach dem Luftbild von 2025, Fassade nach einem Entwurfsbild.'],
  energiezentrale_lh:['Energiezentrale Ludwigshöhviertel','Heizzentrale mit Lamellen und Schornstein. Form nach Luftbild und Fotos 2025, Höhen geschätzt.'],
  kaserne_leiter:['Alte Kaserne an der Buntsandsteinstraße','Fluchtleiter am Nordgiebel nach Fotos 2025.'],
  umspannwerk_waldkolonie:['Umspannwerk Waldkolonie','Umspanner, Sammelschienen und Gitterportale. Lage nach Luftbild, Höhen geschätzt.'],
  merck_hauptgebaeude:['Merck Verwaltungsgebäude','Kulturdenkmal von 1912 bis 1920 mit Mansarddach. Der Innenhof trägt heute ein Glasdach.'],
  puetzerturm:['Pützerturm','Das Wahrzeichen des Unternehmens Merck entstand 1905 nach einem Entwurf von Friedrich Pützer.'],
  merck_innovation:['Merck Innovationszentrum','Gläserner Bau von 2018 nach einem Entwurf von HENN, davor der Emanuel Merck Platz.'],
  merck_restaurant:['Merck Mitarbeiterrestaurant','Glasbau mit geschwungenem Dach neben dem Innovationszentrum.'],
  merck_pavillon:['Pavillon auf dem Merck Gelände','Drei gefaltete weiße Schalen auf schrägen Stahlstreben.'],
  merck_schriftzug:['Emanuel Merck Platz','Weißer Platz mit Pflanzinseln und dem Schriftzug des Unternehmens.'],
  escholl_buero:['Bürohaus Eschollbrücker Straße','Langer Bürobau der siebziger Jahre mit lachsfarbenen Brüstungen und braunen Balkonbändern am Kopfbau.'],
  roehm:['Röhm an der Dolivostraße','Werksbauten mit gebogenem Brückenbau über der Einfahrt, Backsteingiebeln und langer Front an der Kirschenallee.'],
  eckladen_escholl:['Eckladen Eschollbrücker Straße','Flacher Laden mit großen Fenstern und schräger Blechblende.'],
  studierendenhaus_kasinostrasse:['Wohnanlage des Studierendenwerks','Keilförmiger Bau an der Kasinostraße mit Glaserker, Rautenfenster und einem Rankgerüst aus Stahl vor dem Hof.'],
  bauhof_pallaswiesen:['Bauhof','Zelthalle und Container auf dem Bauhof im Pallaswiesenviertel, nach dem Luftbild von 2025.'],
  roehm_klinker:['Röhm Fabrikgebäude und Pavillon','Klinkerbauten der 1950er Jahre mit großer Front aus Stahl und Glas, davor der runde Pavillon. Kulturdenkmal.'],
  roehm_anlagen:['Rohrbrücken am Chemiewerk','Die Rohrbrücke über die Kirschenallee verbindet die Teile des Werks. Tanks, Kühltürme und Hallen nach dem Luftbild von 2025.'],
  isra_vision:['ISRA VISION','Firmenzentrale von 2024 mit sieben Geschossen. Der alte Wasserturm davor steht unter Denkmalschutz.'],
  klinikum6:['Klinikum Darmstadt, Gebäude 6','Weißer Klinikbau an der Bleichstraße mit großen Glasfeldern und drei Lichthöfen.'],
  amt_mathildenplatz:['Dienstgebäude am Mathildenplatz','Heller Steinbau mit schmalen, versetzten Fenstern und zwei verglasten Einschnitten.'],
  huegel_rot:['Rotes Eckhaus Hügelstraße','Dunkelrot verputztes Wohn und Geschäftshaus mit Ladenfront im Erdgeschoss.'],
  gauben_gueldene_sonne:['Einstellhof Güldene Sonne','Ehemaliger Einstellhof der Güldenen Sonne an der Heidelberger Landstraße.'],
  gaerten_odenwaldstrasse:['Gärten an der Modau','Hausgärten zwischen Odenwaldstraße und Modau.'],
  dorfmuehle_eberstadt:['Alte Dorfmühle Eberstadt','Die Getreidemühle von 1565 trägt noch den Schriftzug der Lederfabrik Pfeiffer.'],
  pergola_muehltalstrasse:['Pergolen Mühltalstraße','Stellplätze unter gläsernen Pergolen.'],
  rundhof_muehltalstrasse:['Rundbeet Mühltalstraße 9','Im Hof steht ein gläserner Pavillon in einem runden Rosenbeet.'],
  kreuz_bleich:['Eckhaus Bleichstraße','Bürohaus der sechziger Jahre mit großem Wandbild an der Südseite und offener Ecke im Erdgeschoss.'],
  tu_uform:['TU Darmstadt, Bau mit Glashof','Zwei Flügel mit begrünten Dachterrassen fassen einen Hof mit blauem Glasdach.'],
  parkhaushotel:['Hotel an der Grafenstraße','Langer Bau mit zurückgesetzten oberen Geschossen und drei Lichthöfen.'],
  landgericht:['Altes Landgericht','Roter Sandstein mit weißen Feldern, erbaut 1872 bis 1874 nach Plänen von Stephan Braden und Eduard Köhler. Alle vier Seiten nach Fotos, der Hof ist geschätzt.'],
  amtsgericht:['Altes Amtsgericht','Weiß verputzt mit Fenstern in rotem Sandstein, erbaut 1903 bis 1905 als Neues Gerichtsgebäude. Lage und Dach gemessen, Straßenseiten nach Fotos, Ostseite und Höfe teils geschätzt.'],
  steigertsweg15:['Steigertsweg 15','Wohnhaus mit geschweiftem Giebel und Voluten.'],
  steigertsweg17:['Steigertsweg 17','Gelbes Klinkerhaus mit roten Rauten und Bändern.'],
  beet_gabelung:['Platz an der Gabelung','Hier teilen sich Heidelberger Landstraße und Seeheimer Straße.'],
  kreisel_ringstrasse:['Kreisel Ringstraße','Der kleine Kreisel verbindet Ringstraße und Heidelberger Landstraße.'],
  rathaushof_eberstadt:['Hof am Rathaus Eberstadt','Unter dem großen Baum steht eine geschwungene Bank.'],
  bauerngarten_eberstadt:['Bauerngarten Eberstadt','Beete mit Buchshecken an der Modau, der Eisensteg führt zur alten Gerberei.'],
  tu_treppe:['Technische Universität, Landgraf Georg Straße','Hochhaus aus gelbem Klinker mit Freitreppe und Terrasse aus Beton.'],
  karo5:['Karolinenplatz 5','Empfangsgebäude der Technischen Universität mit dunkler Metallhaut und verglaster Westseite.'],
  lgs9:['Landgraf Georg Straße 9','Wohnhaus der fünfziger Jahre mit dunklem Dachgeschoss und französischen Balkonen.'],
  tu_glasbau:['Technische Universität, Glasbau','Flacher Bau mit dunklem Glas in hellen Rahmen.'],
  heilig_kreuz:['Heilig Kreuz','Katholische Kirche der Heimstättensiedlung von 1965 mit durchbrochener Wand, gefaltetem Kupferdach und 34 Meter hohem, frei stehendem Turm.'],
  paul_gerhardt:['Paul Gerhardt Kirche','Weißer Kirchenbau in der Waldkolonie, Turm mit grünem Kupferdach, Schallöffnungen aus Betonsteinen.'],
  heilig_geist:['Heilig Geist, Arheilgen','Weiße katholische Kirche mit hohem, mehrfach abgestuftem Rundbogen über dem Eingang.'],
  raphaelkirche:['Raphaelkirche','Vieleckiger weißer Kirchenbau der Christengemeinschaft mit schmalen hohen Fenstern.'],
  martinsturm:['Martinskirche','Kirche des Martinsviertels, Turm aus Putz und rotem Sandstein mit Satteldach.'],
  kaufhaus_nord:['Kaufhaus am Ernst Ludwigs Platz','Fensterbänder mit Brüstungen aus grünem Glas über einem Säulengang, zum Marktplatz hin rotbraune Pfeiler.'],
  ...TXT_O,
  zehntscheuer:['Zehntscheuer Arheilgen','In der langen Scheune aus Bruchstein wurden die Abgaben der Bauern gelagert, der Zehnte.'],
  auferstehungskirche:['Auferstehungskirche Arheilgen','Die evangelische Kirche steht im alten Ortskern. Der Turm trägt eine geschweifte Haube aus Schiefer.'],
  astrid_lindgren_schule:['Astrid Lindgren Schule','Das Schulhaus in Arheilgen erkennt man am Uhrturm auf dem hohen Ziegeldach.'],
  gemeindezentrum_kranichstein:['Ökumenisches Gemeindezentrum Kranichstein','Geschwungene Kupferdächer fassen einen runden Hof ein.'],
  jagdzeughaus:['Jagdzeughaus Kranichstein','Der über 110 Meter lange Bau aus Bruchstein nahm das Gerät für die fürstlichen Jagden auf.'],
  oberwaldhaus:['Oberwaldhaus','Das Ausflugslokal am Steinbrücker Teich mit Zierfachwerk und Eckturm.'],
  kavaliersbau:['Kavaliersbau Kranichstein','Der Bau mit Mansarddach steht neben dem Jagdschloss. Davor liegen eine Terrasse und ein Springbrunnen.'],
  dreifaltigkeitskirche:['Dreifaltigkeitskirche Eberstadt','Die evangelische Kirche steht auf dem Kirchberg über dem alten Ortskern. Ihr Turm hat einen Umgang und einen steilen Spitzhelm.'],
  st_josef_eberstadt:['St. Josef Eberstadt','Den kantigen Turm mit den drei hohen Schallöffnungen je Seite sieht man in ganz Eberstadt.'],
  petrus_canisius:['Petrus Canisius Eberstadt','Kirche von 1963 mit Zeltdach, das fast bis zum Boden reicht, und weißem Turmkeil.'],
  rathaus_eberstadt:['Altes Rathaus Eberstadt','Das frühere Rathaus trägt einen Dachreiter mit Schallläden.'],
  mozartturm:['Mozartturm','Der runde Hochbunker an der Rheinstraße stammt aus dem Zweiten Weltkrieg.'],
  spitzbunker_dornheimer:['Spitzbunker Dornheimer Weg','Der mit Efeu bewachsene Betonkegel ist ein Luftschutzbunker aus dem Zweiten Weltkrieg.'],
  gutenbergschule:['Gutenbergschule Eberstadt','Das große weiße Schulhaus trägt ein Uhrtürmchen mit Glockendach.'],
  schwanensaal:['Ernst Ludwig Saal','Der Saal von 1906, auch Schwanensaal genannt, war der Tanzsaal des Gasthofs Zum Schwanen.'],
  dorfsaal_eberstadt:['Ehemaliger Dorfsaal','Den alten Saal an der Mühltalstraße erkennt man an den drei großen Rundbögen.'],
  feuerwehr_eberstadt:['Feuerwehr Eberstadt','Das Feuerwehrhaus hat türkise Tore und Bogenfenster.'],
  stadt_heidelberg:['Gasthaus Stadt Heidelberg','Das Gasthaus an der Heidelberger Landstraße fällt durch seine Rahmen aus rotem Sandstein auf.'],
  depot_arheilgen:['Altes Straßenbahndepot Arheilgen','Verwaltungsbau und Turm des früheren Depots stehen unter Denkmalschutz.'],
  wagenhalle_arheilgen:['Wagenhalle Arheilgen','In der Halle mit dem Rautengiebel standen früher die Straßenbahnen.'],
  lessingschule:['Ehemalige Lessingschule','Das ockerfarbene Schulhaus mit den hohen Schieferdächern steht am Paul Gerhardt Platz.'],
  villa_landstrasse26:['Villa Heidelberger Landstraße 26','Rosa Eckquader und ein Mansarddach mit Laterne zieren diese Villa der Eberstädter Villenkolonie.'],
  villa_landstrasse42:['Villa Heidelberger Landstraße 42','Die Villa erkennt man an ihrem runden Turm mit Schieferhaube.'],
  villa_landstrasse58:['Haus Heidelberger Landstraße 58','Das Haus aus Naturstein hat einen Turm mit Schieferband und Ziegelhelm.'],
  villa_alice:['Villa Alice','Die Villa Alice zeigt zur Straße einen geschweiften Giebel.'],
  villa_dornburg:['Villa Dornburg','Der Eckturm der Villa Dornburg hat einen hohen steilen Ziegelhelm.'],
  pflegeanstalt_eberstadt:['Ehemalige Provinzialpflegeanstalt','Der Uhrturm über dem doppelten Giebel ist von der Heidelberger Landstraße aus zu sehen.'],
  tor_pflegeanstalt:['Tor der Pflegeanstalt','Der große Rundbogen aus rotem Sandstein führte auf das Gelände der Provinzialpflegeanstalt.'],
  friedhof_eberstadt:['Friedhof Eberstadt','Durch den weißen Torbau mit Rundbogen und Efeu geht es auf den Eberstädter Friedhof.'],
  villa_muehltal66:['Villa Mühltalstraße 66','Fachwerkgiebel und Turm mit geschweifter Haube machen diese Villa unverwechselbar.'],
  villa_muehltal132:['Villa Mühltalstraße 132','Die Villa mit rotem Fachwerk und spitzem Rundturm steht hoch über der Mühltalstraße.'],
  garage_muehltal132:['Garage der Villa Mühltalstraße 132','Die alte Garage aus Basalt trägt eine Brüstung mit Zinnen.'],
  neue_kaisermuehle:['Neue Kaisermühle','Der große Ziegelbau im Mühltal war früher eine Mühle und wird heute bewohnt.'],
  waldmuehle:['Waldmühle','Durch den Rundbogen mit dem Schriftzug fährt man in den Hof der Waldmühle.'],
  waldmuehle_sued:['Waldmühle','Durch den Rundbogen mit dem Schriftzug fährt man in den Hof der Waldmühle.'],
  brauereihalle_eberstadt:['Halle der alten Brauerei','Im Hof der früheren Brauerei steht eine offene Halle auf Holzsäulen.'],
  eisenbahnmuseum_eingang:['Eisenbahnmuseum Kranichstein','Am Eingang des Museums stehen das Schild, rote Radsätze und eine Dampflok.'],
  jagdzeugmeisterhaus:['Jagdzeugmeisterhaus','Das Obergeschoss des alten Hauses ist mit Holzschindeln behängt.'],
  forsthaus_kranichstein:['Forsthaus Kranichstein','Das gelbe Forsthaus an der Kranichsteiner Straße trägt Geweihe am Giebel.'],
  matthaeuskirche:['Matthäuskirche','Den hohen Turm mit Uhr und Kreuz sieht man in der ganzen Heimstättensiedlung.'],
  lindgraben:['Siedlung Am Lindgraben','Drei gebogene Hausreihen von 1928 in Kranichstein, das Kopfhaus trägt einen runden Erker.'],
  bismarckbrunnen:['Bismarckbrunnen','Das Standbild auf dem hohen Sockel steht über einem runden Brunnenbecken auf dem Ludwigsplatz.'],
  kraftwerk_tu:['Altes Kraftwerk der Technischen Hochschule','Halle an der Magdalenenstraße mit großen Bogenfenstern, geschwungener Traufe und rundem Vorbau.'],
  bahnamt:['Altes Bahnamt','Gelber Putzbau auf rotem Sandstein an der Friedrichstraße, später um weiße Geschosse aufgestockt.'],
  kanzlei:['Neues Kanzleigebäude','Gelber Putzbau am Mathildenplatz mit Bogenfenstern im Erdgeschoss und Fensterrahmen aus rotem Sandstein.'],
  henschel:['Kaufhaus Henschel','Sandsteinfront am Marktplatz mit Arkadenbögen und hohen Pfeilern.'],
  kaserne_alex:['Ehemalige Infanteriekaserne','Langer heller Putzbau an der Alexanderstraße, heute Technische Universität, mit drei Bögen aus rotem Sandstein am Eingang.'],
  langes_baeuchen:['Langes Bäuchen','Niedriger gelber Bau mit Bogenfenstern und Mansarddach am Friedensplatz.'],
  vorstadt_alex:['Alte Vorstadt, Alexanderstraße','Häuserreihe mit geschweiften Giebeln aus der Zeit um 1600, nach dem Krieg wieder aufgebaut.'],
  vorstadt_magda:['Alte Vorstadt, Magdalenenstraße','Giebelhäuser und Hoftore der alten Vorstadt.'],
  friedenskirche:['Friedenskirche','Weißer Kirchenbau der Nachkriegszeit an der Landgraf Philipps Anlage mit steinernem Westbau und schlankem Turm.'],
  rhein_ecke:['Eckhaus Rheinstraße','Ockerfarbenes Wohnhaus mit runden Balkonen über einem Säulengang.'],
  neckar20:['Neckarstraße 20','Hochhausriegel mit hellen Balkonen über einem Sockel aus Beton und dunklem Glas.'],
  huegel_band:['Bürobau Hügelstraße','Zwei Fensterbänder über einem offenen Erdgeschoss.'],
  adelung_flach:['Flachbau Adelungstraße','Eingeschossiger Bau mit weit vorstehendem Dach.'],
  st_fidelis:['St. Fidelis','Katholische Kirche der Nachkriegszeit mit hellem, gut 40 Meter hohem Turm aus Beton.'],
  tuermchen_alex:['Türmchen Alexanderstraße','Kleiner runder Sandsteinbau mit spitzem Schieferdach.'],
  alex2:['Alexanderstraße 2','Neubau der Technischen Universität mit senkrechten Lamellen über einem Sockel aus Beton.'],
  terrassen45:['Terrassenhaus Elisabethenstraße','Nach oben zurückspringendes Wohnhaus mit bepflanzten Brüstungen.'],
  paedagog:['Altes Pädagog','Früheres Schulhaus mit weißen Wänden und Volutengiebeln.'],
  kirchbogen:['Torbogen an der Stadtkirche','Bogen aus rotem Sandstein von 1906 zwischen Kirchstraße und Stadtkirche.'],
  ...TXT_V, ...TXT_C, ...TXT_E, ...TXT_SG, ...TXT_B, ...TXT_A, ...TXT_L, ...TXT_N, ...TXT_OW, ...TXT_OF, ...TXT_K, ...TXT_PO, ...TXT_BE, ...TXT_FB, ...TXT_GO, ...TXT_M,
  loewentor:['Löwentor','Sechs Klinkerpfeiler von Albin Müller tragen sechs Löwen von Bernhard Hoetger. Sie entstanden für die Ausstellung der Künstlerkolonie 1914 und stehen heute am Eingang zum Park Rosenhöhe.'],
  haus_behrens:['Haus Behrens','Peter Behrens entwarf das Haus im Alexandraweg 1901 für sich und seine Familie, mit Lisenen aus rotbraunem und grün glasiertem Klinker.'],
  haus_olbrich:['Haus Olbrich','Das Wohnhaus von Joseph Maria Olbrich im Alexandraweg entstand 1901. Die blau weißen Fliesen gehören zu seinem Schmuck.'],
  haus_glueckert:['Kleines Haus Glückert','Joseph Maria Olbrich entwarf das Haus im Alexandraweg für die Ausstellung der Künstlerkolonie von 1901.'],
  wasserturm_hbf:['Wasserturm am Hauptbahnhof','Der runde Turm mit der dunklen Schieferhaube steht an der Brücke neben den Gleisen des Hauptbahnhofs.'],
  wasserturm_frankfurter:['Alter Wasserturm Frankfurter Straße','Der achteckige Turm aus Mauerwerk trägt einen auskragenden Kopf aus Holz.'],
  winkelbunker_sensfelder:['Winkelbunker Sensfelderweg','Der spitze Betonturm ist ein Luftschutzbunker aus dem Zweiten Weltkrieg.'],
  winkelbunker_schenck:['Winkelbunker Carl Schenck Ring','Der spitze Betonturm ist ein Luftschutzbunker aus dem Zweiten Weltkrieg.'],
  spanischer_turm:['Spanischer Turm','Der ockerfarben verputzte Turm mit den Treppengiebeln steht am Rand der Rosenhöhe.'],
  suedbahnhof:['Südbahnhof','Das Empfangsgebäude mit Vorhalle, Balkon und Uhrengaube steht an der Straße, der Flügel dahinter über dem Gleis.'],
  christuskirche:['Christuskirche Eberstadt','Kirche aus gelbem Backstein mit rundem Abschluss und einem Band aus dreieckigen Fenstern.'],
  christuskirche_turm:['Turm der Christuskirche','Der frei stehende Turm ist rund 35 m hoch, die Glockenstube ist aus durchbrochenem Beton.'],
  kunsthalle:['Kunsthalle Darmstadt','Glaspavillon für wechselnde Ausstellungen an der Rheinstraße.'],
  kunsthalle_tor:['Tor der Kunsthalle','Drei Bögen auf zwei Säulen aus rotem Sandstein bilden den Eingang zum Vorplatz der Kunsthalle.'],
  waldfriedhof_west:['Waldfriedhof, westlicher Kuppelbau','August Buxbaum entwarf die Anlage mit zwei Kuppelbauten und Säulengängen.'],
  waldfriedhof_ost:['Waldfriedhof, östlicher Kuppelbau','August Buxbaum entwarf die Anlage mit zwei Kuppelbauten und Säulengängen.'],
  waldfriedhof_gang:['Waldfriedhof, Säulengang','Der halbrunde Säulengang verbindet die beiden Kuppelbauten, in der Mitte führt ein Tor auf den Friedhof.'],
  loewenbrunnen:['Löwenbrunnen','Der Brunnen von Franz Heger entstand 1824 für den Luisenplatz. Als dort das Ludwigsmonument gebaut wurde, zog er in den 1840er Jahren auf den Mathildenplatz.'],
  hinkelsturm:['Hinkelsturm','Der Turm gehörte zur Stadtmauer. Heute zeigt darin das Altstadtmuseum, wie die Darmstädter Altstadt aussah.'],
  jugendstilbad:['Jugendstilbad','August Buxbaum entwarf das Bad, das von 1907 bis 1909 gebaut wurde. 2008 war die Sanierung mit Erweiterung fertig.'],
  hifi_profis:['HiFi-Profis','Fachgeschäft für HiFi, Fernseher und Heimkino in der Grafenstraße 29.'],
  parkdeck_hornbach:['Parkdeck am Hornbach','Auf dem Dach des Baumarkts liegt ein großes Parkdeck. Eine geschwungene Rampe führt vom Parkplatz hinauf.'],
  kiosk_moltkestrasse:['Nostalgie-Kiosk','Der runde Glaskiosk an der Moltkestraße in Bessungen wird heute von einem Nachbarschaftsverein betrieben.'],
  kiosk_suedbahnhof:['Kiosk am Südbahnhof','Der Kiosk am Haardtring hat eine runde Ecke und ein weit ausladendes, geschwungenes Dach.'],
  kiosk_weisser_turm:['Kiosk am Weißen Turm','Der runde Kiosk am Ernst-Ludwigs-Platz verkauft Zeitungen und Lottoscheine.'],
  ludwigsmonument:['Ludwigsmonument (Langer Ludwig)','Die 39 Meter hohe Säule auf dem Luisenplatz wurde 1844 vollendet und trägt ein Bronzestandbild von Großherzog Ludwig I.'],
  hochzeitsturm:['Hochzeitsturm','Joseph Maria Olbrich entwarf den 1908 vollendeten Turm mit seinen fünf Zinnenbögen zur Erinnerung an die Hochzeit von Großherzog Ernst Ludwig mit Prinzessin Eleonore im Jahr 1905.'],
  ausstellungsgebaeude:['Ausstellungsgebäude Mathildenhöhe','Das Ausstellungsgebäude von Joseph Maria Olbrich wurde 1908 eröffnet und gehört seit 2021 mit der Künstlerkolonie zum UNESCO-Welterbe.'],
  russische_kapelle:['Russische Kapelle','Die Kapelle der heiligen Maria Magdalena entstand von 1897 bis 1899 nach Plänen von Leonti Benois für den russischen Zaren Nikolaus II.'],
  ernst_ludwig_haus:['Ernst-Ludwig-Haus','Das 1901 eröffnete Atelierhaus von Joseph Maria Olbrich, dessen Portal zwei Kolossalfiguren von Ludwig Habich flankieren, ist heute das Museum Künstlerkolonie.'],
  schloss:['Residenzschloss','Das Schloss war Sitz der Landgrafen und Großherzöge, und Louis Remy de la Fosse begann 1715 seinen barocken Neubau, von dem nur zwei Flügel vollendet wurden.'],
  waldspirale:['Waldspirale','Das im Jahr 2000 fertiggestellte Wohnhaus nach einem Entwurf von Friedensreich Hundertwasser hat 105 Wohnungen und über 1000 verschiedene Fenster.'],
  landesmuseum:['Hessisches Landesmuseum','Der Museumsbau von Alfred Messel wurde 1897 begonnen und 1906 eingeweiht.'],
  darmstadtium:['Darmstadtium','Das 2007 eröffnete Wissenschafts- und Kongresszentrum trägt den Namen des chemischen Elements, das in Darmstadt entdeckt wurde. Lage und Höhen gemessen, Fassaden und Foyer nach Fotos, Räume dahinter vereinfacht.'],
  staatstheater:['Staatstheater','Das Theater nach Plänen von Rolf Prange wurde 1972 eröffnet und bis 2006 umfassend saniert.'],
  stadtkirche:['Stadtkirche','Die evangelische Stadtkirche mit ihrem 63 Meter hohen Turm war die Grablege der Landgrafen von Hessen-Darmstadt.'],
  ludwigskirche:['Ludwigskirche','Georg Moller schuf den 1827 geweihten Rundbau nach dem Vorbild des Pantheons in Rom.'],
  marktplatz:['Marktplatz','Auf dem Platz vor dem Alten Rathaus steht der Marktbrunnen, mehrmals in der Woche ist hier Wochenmarkt.'],
  wilhelminenstrasse:['Wilhelminenstraße','Die Fußgängerzone führt vom Luisenplatz hinauf zur Ludwigskirche, typisch sind die runden Pflasterbeete mit Bäumen.'],
  kollegiengebaeude:['Kollegiengebäude','Das barocke Verwaltungsgebäude an der Nordseite des Luisenplatzes ist heute Sitz des Regierungspräsidiums Darmstadt.'],
  altes_rathaus:['Altes Rathaus','Das Rathaus am Marktplatz wurde um 1590 von Jakob Wustmann im Stil der Renaissance errichtet.'],
  hauptbahnhof:['Hauptbahnhof','Friedrich Pützer entwarf den 1912 eröffneten Bahnhof mit zahlreichen Elementen des Jugendstils.'],
  weisser_turm:['Weißer Turm','Der Turm gehörte im Mittelalter zur Stadtbefestigung und wurde Anfang des 18. Jahrhunderts zum Glockenturm umgebaut.'],
  luisencenter:['Luisencenter','Das Einkaufszentrum am Luisenplatz wurde 1977 eröffnet.'],
  orangerie:['Orangerie','Louis Remy de la Fosse entwarf das um 1720 gebaute barocke Gebäude im Orangeriegarten in Bessungen.'],
  st_elisabeth:['St. Elisabeth','Die katholische Kirche nach einem Entwurf von Ludwig Becker wurde 1905 geweiht und hat einen etwa 80 Meter hohen Turm.'],
  johanneskirche:['Johanneskirche','Die neugotische Kirche mit ihrem 61 Meter hohen Turm wurde 1894 geweiht.'],
  pauluskirche:['Pauluskirche','Friedrich Pützer entwarf die 1907 eingeweihte Kirche, deren Turm 55 Meter hoch ist.'],
  jagdschloss_kranichstein:['Jagdschloss Kranichstein','Landgraf Georg I. ließ das dreiflügelige Jagdschloss ab 1578 von Jakob Kesselhuth bauen.'],
  ludwigsturm:['Ludwigsturm','Der 1882 errichtete Aussichtsturm aus Backstein auf der Ludwigshöhe ist rund 28 Meter hoch.'],
  tu_hauptgebaeude:['Altes Hauptgebäude der TU Darmstadt','Das Gebäude an der Hochschulstraße wurde 1895 als Hauptgebäude der Technischen Hochschule eröffnet.'],
};
// Ein Bauwerk als Baukasten. hoehe: Geländehöhe an einem Ort, base, lo, hi: Höhe am Eingang, tiefster und höchster Punkt des Geländes
function bausatz(hoehe, key, hiq, spar, lite, base, lo, hi, bronze) { const d = DEF[key], k = !hiq && spar && MINI[key] ? new KitMini(key) : new Kit(hiq, lite); k.bronze = bronze; k.base = base; k.H = (x, z) => { const w = toWorld(d, x, z), y = hoehe(w[0], w[1]); return (Number.isFinite(y) ? y : base) - base; }; d.build(k); k.wurzeln(d.frei ? null : d.foot); if (d.frei) return k; const s = k.state; k.set(...(d.sockel ?? [0x9c9285, 9, 7])); if (base - lo > .05 || hi - lo > .05) k.skirt(offsetPoly(d.foot, .06), base - lo + 1.2); k.restore(s); return k; }
// Dasselbe im Worker: Felder zum Weitergeben, daraus baut Fertig wieder ein Netz
export function netz(...a) { const k = bausatz(...a), g = k.geometry(), s = g.boundingSphere, b = g.boundingBox, F = Object.entries(g.attributes).map(([n, q]) => [n, q.array, q.itemSize, q.normalized]); return [{ F, i: g.index.array, kl: g.userData.klar, s: [...s.center.toArray(), s.radius], b: [b.min.toArray(), b.max.toArray()], signs: k.signs.map(q => ({ ...q, m: q.m.toArray() })) }, [...F.map(f => f[1].buffer), g.index.array.buffer]]; }
class Fertig { constructor(o) { this.o = o; this.signs = o.signs.map(q => ({ ...q, m: new THREE.Matrix4().fromArray(q.m) })); } geometry() { const { F, i, s, b } = this.o, g = new THREE.BufferGeometry(); for (const [n, a, z, w] of F) g.setAttribute(n, new THREE.BufferAttribute(a, z, w)); g.setIndex(new THREE.BufferAttribute(i, 1)); g.userData.klar = this.o.kl; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(s[0], s[1], s[2]), s[3]); g.boundingBox = new THREE.Box3(new THREE.Vector3(...b[0]), new THREE.Vector3(...b[1])); return g; } }
export const LANDMARK_INFO = Object.keys(DEF).filter(key => !DEF[key].still).map(key => ({ key, name: TXT[key][0], x: DEF[key].c[0], z: DEF[key].c[1], text: TXT[key][1] }));

const toWorld = (d, x, z) => { const c = Math.cos(d.ang), s = Math.sin(d.ang); return [d.c[0] + x*c + z*s, d.c[1] - x*s + z*c]; };
const FAR = [160, 240, 300], HYST = 30, NAHE = 450; // Abstand ab Außenkante: dahinter die einfache Fassung

const HOHE = new Set(['st_elisabeth', 'stadtkirche', 'johanneskirche', 'pauluskirche', 'hochzeitsturm', 'ludwigsmonument', 'ludwigskirche', 'weisser_turm', 'staatstheater']);
export class Landmarks {
  static SOLIDS = [...PORTAL.map(p => [...toWorld(C.staatstheater, p[0], p[1]), p[2]]), ...SOLIDS_C, ...SOLIDS_M, ...SOLIDS_P, ...SOLIDS_J, ...SOLIDS_I, ...SOLIDS_H, ...SOLIDS, ...SOLIDS_G, ...SOLIDS_D];   // runde Hindernisse in Weltkoordinaten: x, z, Radius
  static REPLACES = Object.values(DEF).flatMap(d => d.ids);
  // Zusatz: Weltpolygone, in denen die Stadt nichts Eigenes zeichnen sollte (Glockenbau, im Datensatz nicht enthalten)
  static EXTRA_AREAS = (() => { const d = DEF.schloss, g = d.GB; return [{ key: 'glockenbau', poly: [[g.x0,g.z0],[g.x1,g.z0],[g.x1,g.z1],[g.x0,g.z1]].map(p => toWorld(d, p[0], p[1])) }]; })();
  constructor(ctx) {
    this.ctx = ctx;  this.items = []; this.group = new THREE.Group(); this.group.name = 'landmarks'; ctx.scene.add(this.group);
    if (!ctx.spar) this.group.fest = { n: -1 }; const uniforms = ctx.uniforms ?? { night: { value: 0 } }; this.uniforms = uniforms; this.material = makeMaterial(uniforms, ctx); const signs = [];
    for (const [key, d] of Object.entries(DEF)) {
      let lo = Infinity, hi = -Infinity; const F = d.foot;
      for (let i = 0; i < F.length; i++) for (let t = 0; t < 1; t += .25) { const a = F[i], b = F[(i+1)%F.length]; const w = toWorld(d, a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t), y = ctx.heightAt(w[0], w[1]); if (Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
      if (lo === Infinity) lo = hi = 144;
      // Sockelhoehe: am Haupteingang auf Strassenniveau, Hangseite bekommt einen Sockel
      const dw = toWorld(d, ...d.door); let base = ctx.heightAt(dw[0], dw[1]); if (!Number.isFinite(base)) base = lo; base = d.basis ?? Math.min(hi, Math.max(lo, base)) + .03;
      const auftrag = hiq => [key, hiq, ctx.spar, ctx.quality === 0, base, lo, hi], make = hiq => bausatz(ctx.heightAt, ...auftrag(hiq));
      const sp = ctx.spar || ctx.baumeister, kh = sp ? null : make(true), kl = sp ? null : make(false); const obj = new THREE.Group(); obj.name = key; obj.position.set(d.c[0], base, d.c[1]); obj.rotation.y = d.ang;
      const mk = (k, lod) => { const g = k.geometry(), m = new THREE.Mesh(g, this.material), kl = g.userData.klar; m.castShadow = m.receiveShadow = true; if (kl) { /* durchsichtige Scheiben: gleiche Ecken, eigener Abschnitt der Dreiecke, ohne Schatten */ const h = new THREE.BufferGeometry(); for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(g.index); h.boundingSphere = g.boundingSphere; h.boundingBox = g.boundingBox; g.setDrawRange(0, kl); h.setDrawRange(kl, g.index.count - kl); const q = new THREE.Mesh(h, this.klar ||= makeMaterial(this.uniforms, this.ctx, true)); q.name = key + '_glas'; q.receiveShadow = false; q.matrixAutoUpdate = false; m.add(q); } m.matrixAutoUpdate = false; m.name = key + lod; obj.add(m); return m; };
      if (sp) { obj.updateMatrix(); obj.matrixAutoUpdate = false; obj.updateMatrixWorld(true); this.group.add(obj); const r = Math.max(...F.map(q => Math.hypot(q[0], q[1]))); this.items.push({ key, o: obj, near: null, far: null, x: d.c[0], z: d.c[1], r, base, trisNear: 0, trisFar: 0,
        auftrag, bau: (hiq, o) => { const k = o ? new Fertig(o) : make(hiq), m = mk(k, hiq ? '_nah' : '_fern'); m.updateMatrixWorld(true); if (!ctx.spar) { if (hiq) for (const q of k.signs) if (!q.o.skip) signs.push({ ...q, key, w: obj.matrixWorld.clone().multiply(q.m) }); } else if ((hiq || key === 'hifi_profis') && k.signs.some(q => !q.o.skip)) { m.schild = this._signs(k.signs.filter(q => !q.o.skip).map(q => ({ ...q, w: obj.matrixWorld.clone().multiply(q.m) }))); if (m.schild) m.schild.visible = !this.aus?.has(key); } return m; },
        weg: m => { obj.remove(m); m.geometry.dispose(); for (const q of m.children) q.geometry.dispose(); const s = m.schild; if (s) { this.group.remove(s); s.geometry.dispose(); s.material.map.dispose(); s.material.emissiveMap.dispose(); s.material.dispose(); if (this.signMat === s.material) this.signMat = null; } } }); continue; }
      const near = mk(kh, '_nah'), far = mk(kl, '_fern'); far.visible = false; obj.updateMatrix(); obj.matrixAutoUpdate = false; obj.updateMatrixWorld(true); this.group.add(obj);
      const g = near.geometry.boundingSphere; this.items.push({ key, o: obj, near, far, x: d.c[0], z: d.c[1], r: g.radius, trisNear: kh.tris(), trisFar: kl.tris(), base });
      for (const q of kh.signs) if (!q.o.skip) signs.push({ ...q, key, w: obj.matrixWorld.clone().multiply(q.m) });
    }
    this.schilder = signs; if (ctx.spar || !ctx.baumeister) this._signs(signs); else this._hinten();
  }
  // Rechner (Paket wahrbau): der Worker baut ein Bauwerk nach dem anderen. Zuerst je Bauwerk die Fassung, die vom Startort aus zu sehen ist, die nächsten zuerst, danach die jeweils andere
  _hinten() {
    const { ctx } = this, [px, pz] = ctx.start || [0, 0], far = FAR[ctx.quality] ?? FAR[2], weg = i => Math.hypot(i.x - px, i.z - pz) - i.r, Q = [...this.items].sort((a, b) => weg(a) - weg(b)).map(i => [i, weg(i) < far + HYST]); let n = 0, zeit = 0;
    const A = [...Q.filter(q => weg(q[0]) < NAHE || HOHE.has(q[0].key)), ...Q.filter(q => !(weg(q[0]) < NAHE || HOHE.has(q[0].key)))]; const erste = A.length, vorn = A.filter(q => weg(q[0]) < NAHE).length; A.push(...A.map(q => [q[0], !q[1]])); this.start = [px, pz];
    const fertig = (it, nah, o) => {
      const m = it.bau(nah, o); it[nah ? 'near' : 'far'] = m; it[nah ? 'trisNear' : 'trisFar'] = m.geometry.index.count / 3; if (nah) it.r = m.geometry.boundingSphere.radius; m.visible = !(nah ? it.far : it.near); m.layers.enable(5); if (nah && it.feld) it.feld.neu = true; else if (!nah) this._feld(it); if (ctx.himmel) ctx.himmel.fk = null; // Schatten der Ferne neu zeichnen
      if (++n === erste || n === A.length) this._schilder(); else if (n === vorn) this._schilder(); los();
    };
    // Nach einem Ortswechsel oder längerer Fahrt den Rest neu ordnen: erst alles, was noch gar nicht steht, das Nächste zuerst. Die Zahl der ersten Fassungen bleibt dabei gleich
    let ox = px, oz = pz; const ordnen = () => {
      const c = ctx.camera?.position; if (!c || n < vorn || Math.hypot(c.x - ox, c.z - oz) < 60) return; ox = c.x; oz = c.z;
      const R = A.splice(n).map(q => { const i = q[0], d = Math.hypot(i.x - ox, i.z - oz) - i.r, da = i.near || i.far; return [q, ctx.wbau && da && q[1] && d < far + 200 ? .5 : da || q[1] !== (d < far + HYST) ? 3 : d < 600 ? 0 : HOHE.has(i.key) ? 1 : 2, d]; });
      A.push(...R.sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(r => r[0]));
    };
    const selbst = () => { const [it, nah] = A[n]; fertig(it, nah, null); };
    const los = () => { clearTimeout(zeit); if (n >= A.length) { ctx.gebaut = ctx.bauVor = null; ctx.wbau?.terminate(); ctx.wbau = null; return; } ordnen(); { const i = A[n][0], c = ctx.camera?.position; ctx.bauVor = c && !ctx.wbau && !i.near && !i.far ? Math.hypot(i.x - c.x, i.z - c.z) - i.r : null; } // so nah fehlt noch ein Bauwerk: dann baut der erste Helfer keine Kacheln (_pump in city.js)
      if (this.ohneWorker) { setTimeout(selbst); return; } const k = n; zeit = setTimeout(() => { if (k === n) { console.warn('Wahrzeichen: Worker antwortet nicht'); this.ohneWorker = true; selbst(); } }, 30000); (ctx.wbau || ctx.baumeister).postMessage({ bau: A[n][0].auftrag(A[n][1]) }); };
    ctx.gebaut = e => { if (this.ohneWorker || n >= A.length) return; const [it, nah] = A[n]; if (e.error) { console.warn('Wahrzeichen im Worker', e.error); this.ohneWorker = true; selbst(); return; } if (e.bau[0] === it.key && e.bau[1] === nah) fertig(it, nah, e.o); };
    los();
  }
  /* Paket buendel */ // Rechner: Die einfachen Fassungen eines Feldes von 400 m werden zusammen in einem Aufruf gezeichnet. Vorher war jedes ferne Bauwerk ein eigener, am Luisenplatz 358 von 759
  _feld(it) {
    const F = this.felder ||= new Map(), k = i => Math.floor(i.x / 400) + ',' + Math.floor(i.z / 400); if (!F.size) for (const i of this.items) { const q = k(i); (F.get(q) || F.set(q, { L: [], m: null, neu: false }).get(q)).L.push(i); }
    const f = F.get(k(it)); if (f.m || f.L.length < 2 || !f.L.every(i => i.far)) return; let nv = 0, ni = 0; for (const i of f.L) { const g = i.far.geometry; nv += g.attributes.position.count; ni += g.index.count; }
    const ox = f.L[0].x, oz = f.L[0].z, oy = f.L[0].base, P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), U = new Float32Array(nv * 2), C = new Uint8Array(nv * 4), M = new Uint8Array(nv * 4), g = new THREE.BufferGeometry(), b = new THREE.Box3(), h = new THREE.Box3(); let v = 0;
    for (const i of f.L) {
      const q = i.far.geometry.attributes, e = i.far.matrixWorld.elements, p = q.position.array, n = q.normal.array, z = q.position.count; for (let a = 0; a < z; a++) { const x = p[a * 3], y = p[a * 3 + 1], w = p[a * 3 + 2], o = (v + a) * 3; P[o] = e[0] * x + e[4] * y + e[8] * w + e[12] - ox; P[o + 1] = e[1] * x + e[5] * y + e[9] * w + e[13] - oy; P[o + 2] = e[2] * x + e[6] * y + e[10] * w + e[14] - oz; const s = n[a * 4], t = n[a * 4 + 1], u = n[a * 4 + 2], r = (v + a) * 4; N[r] = Math.round(e[0] * s + e[4] * t + e[8] * u); N[r + 1] = Math.round(e[1] * s + e[5] * t + e[9] * u); N[r + 2] = Math.round(e[2] * s + e[6] * t + e[10] * u); }
      U.set(q.aUv.array, v * 2); C.set(q.aCol.array, v * 4); M.set(q.aMat.array, v * 4); i.feld = f; i.ab = v; v += z; b.union(h.copy(i.far.geometry.boundingBox).applyMatrix4(i.far.matrixWorld)); i.far.visible = false; i.far.geometry.dispose();
    }
    const A = (n, a, s, t) => { const q = new THREE.BufferAttribute(a, s, t); q.onUpload(function () { this.array = null; }); g.setAttribute(n, q); }; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); A('normal', N, 4, true); A('aUv', U, 2, false); A('aCol', C, 4, true); A('aMat', M, 4, false); g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), 1)); g.boundingBox = b.translate(new THREE.Vector3(-ox, -oy, -oz)); g.boundingSphere = b.getBoundingSphere(new THREE.Sphere());
    const m = f.m = new THREE.Mesh(g, this.material); m.name = 'buendel'; m.castShadow = m.receiveShadow = true; m.position.set(ox, oy, oz); m.updateMatrix(); m.matrixAutoUpdate = false; m.updateMatrixWorld(true); m.layers.enable(5); this.group.add(m); this._fuellen(f);
  }
  // Nur Bauwerke aufnehmen, die gerade in der einfachen Fassung zu sehen sind
  _fuellen(f) {
    f.neu = false; const x = f.m.geometry.index, X = x.array; let n = 0; for (const i of f.L) { const nah = !!i.near?.visible; i.far.parent.visible = nah && !i.aus; if (nah || i.aus) continue; const I = i.far.geometry.index.array, v = i.ab; for (let a = 0; a < I.length; a++) X[n++] = I[a] + v; }
    f.m.geometry.setDrawRange(0, n); f.m.visible = n > 0; x.clearUpdateRanges(); x.addUpdateRange(0, n); x.needsUpdate = n > 0;
  }
  _schilder() { const s = this.signMesh; if (s) { this.group.remove(s); s.geometry.dispose(); s.material.map.dispose(); s.material.emissiveMap.dispose(); s.material.dispose(); this.signMesh = this.signMat = null; } this._signs(this.schilder)?.layers.enable(5); if (this.aus) this._schildAus(); }
  // Modus Planen: Bauwerke, die im Plan abgerissen sind. K: Menge der Namen, null heißt heutige Stadt
  static fuss(key) { const d = DEF[key]; return d && d.foot.map(p => toWorld(d, p[0], p[1])); }
  static BLEIBT = new Set([EINSCHNITTE, BAHNSTEIGE, LICHTWIESE, KAROLINE].flatMap(o => Object.keys(o))); // Tunnel, Stützmauern, Bahnsteige: der Boden hängt daran
  abriss(K) {
    this.aus = K?.size ? K : null; for (const i of this.items) { const a = !!this.aus?.has(i.key); if (!!i.aus === a) continue; i.aus = a; i.o.visible = !a; for (const m of [i.near, i.far]) if (m?.schild) m.schild.visible = !a; if (i.feld) i.feld.neu = true; } if (!this.ctx.spar) this._schildAus(); if (this.ctx.himmel) this.ctx.himmel.fk = null;
  }
  _schildAus() { const x = this.signMesh?.geometry.index, L = this.schilder; if (!x || x.count !== L.length * 6) return; L.forEach((s, i) => { const a = this.aus?.has(s.key); [0, 1, 2, 0, 2, 3].forEach((e, j) => { x.array[i * 6 + j] = a ? i * 4 : i * 4 + e; }); }); x.needsUpdate = true; }
  // Sind die Bauwerke rund um den Startort da?
  get bereit() { return this.ctx.spar || !this.start || this.items.every(i => i.near || i.far || Math.hypot(i.x - this.start[0], i.z - this.start[1]) - i.r > NAHE); }
  // Alle Schriftzuege in einem Atlas, ein Draw Call
  _signs(list) {
    if (!list.length || typeof document === 'undefined') return; const cv = document.createElement('canvas'), row = 64; /* gleiche Schrift nur einmal, spart Bildspeicher */ const ZE = new Map(), zeile = list.map(s => { const q = [s.text, s.o.font, s.o.color, !!s.o.glow].join('|'); if (!ZE.has(q)) ZE.set(q, ZE.size); return ZE.get(q); }), hell = list.some(s => s.o.glow); const H = THREE.MathUtils.ceilPowerOfTwo(ZE.size*row); const c = cv.getContext('2d'); /* schriftbreite */ const BR = Math.max(128, THREE.MathUtils.ceilPowerOfTwo(12 + Math.max(...list.map(s => { c.font = s.o.font ?? `600 46px "Gill Sans","Optima","Helvetica Neue",Arial,sans-serif`; return Math.min(1012, c.measureText(s.text).width); })))); cv.width = BR; cv.height = H; const ce = document.createElement('canvas'); ce.width = hell ? BR : 4; ce.height = hell ? H : 4; const e = ce.getContext('2d'); e.fillRect(0, 0, ce.width, ce.height); const pos = [], uv = [], nor = [], idx = []; const v = new THREE.Vector3(), n = new THREE.Vector3();
    list.forEach((s, j) => { const i = zeile[j]; c.font = s.o.font ?? `600 46px "Gill Sans","Optima","Helvetica Neue",Arial,sans-serif`; c.textBaseline = 'middle'; c.fillStyle = s.o.color ?? '#333'; const w = Math.min(1012, c.measureText(s.text).width); if (zeile.indexOf(i) === j) c.fillText(s.text, 6, i*row + 34, 1012); if (s.o.glow) { e.fillStyle = '#ffe9c8'; e.fillRect(0, i*row, BR, row); } const h = s.h * 64/40, W = (w + 12)/64*h; const m = s.w.clone(); if (s.o.ry) m.multiply(new THREE.Matrix4().makeRotationY(s.o.ry)); n.set(0,0,1).transformDirection(m); const b = pos.length/3;
      for (const [x, y] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]) { v.set(x*W, y*h - .1*h, .02).applyMatrix4(m); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); uv.push((x + .5)*(w + 12)/BR, 1 - (i*row + (1 - y)*64)/H); } idx.push(b, b+1, b+2, b, b+2, b+3); });
    const tex = new THREE.CanvasTexture(cv); if (this.ctx.spar) tex.onUpdate = () => { cv.width = cv.height = 1; }; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .35, roughness: .6, emissive: 0xffffff, emissiveMap: Object.assign(new THREE.CanvasTexture(ce), { colorSpace: THREE.SRGBColorSpace, onUpdate: this.ctx.spar ? () => { ce.width = ce.height = 1; } : null }), emissiveIntensity: 0, side: THREE.FrontSide }); this.signMat = mat; const m = new THREE.Mesh(g, mat); m.name = 'landmark_signs'; m.receiveShadow = true; m.frustumCulled = false; this.group.add(m); this.signMesh = m; return m;
  }
  update(dt, camera) {
    if (this.signMat) this.signMat.emissiveIntensity = (this.uniforms.night?.value ?? 0) * .9;
    if (!camera) return; const p = camera.position; const far = FAR[this.ctx.quality] ?? FAR[2];
    if (this.ctx.spar) { // je Durchgang höchstens ein Bauwerk: das nächste, dem etwas fehlt
      if ((this.wt = (this.wt || 0) + 1) % 8) return; const N = [0, 70, 70, 45, 0][this.ctx.spar], W0 = 560 * (this.ctx.reach || 1) + 60, WH = Math.max(W0, this.ctx.weit > 1.3 ? 1300 : this.ctx.los && this.ctx.spar < 4 ? Math.min(1300, 1148 * (this.ctx.reach || 1)) : 0); let b = null, bd = 1e9, bv = 1e9; const luft = this.ctx.weit > 1.3;
      for (const it of this.items) { const d = Math.max(0, Math.hypot(p.x - it.x, p.z - it.z) - it.r), v = luft ? d - (HOHE.has(it.key) ? 400 : 0) - Math.min(it.r, 60) * 5 : d, W = HOHE.has(it.key) ? WH : W0; if (it.near && d > W + 120) { it.weg(it.near); it.near = null; } if (it.far && d > W + 120) { it.weg(it.far); it.far = null; } if (it.near && it.far && d > N + 50) { it.weg(it.near); it.near = null; it.far.visible = true; } if (v < bv && (d < W && !it.far && !it.near || d < N && !it.near || it.near && !it.far && d > N + 50)) { b = it; bd = d; bv = v; } if (it.near && it.far) it.far.visible = false; }
      if (b) { const nah = bd < N, w = this.ctx.los && !this.ohneWorker && this.ctx.baumeister; let o = null; // Während der Fahrt baut der Worker. Bis er fertig ist, bleibt die bisherige Fassung stehen
        if (w) { const A = this.bestellt; if (A && performance.now() - A.t < 15000 && !A.o) return; if (!A?.o || A.b !== b || A.nah !== nah) { const q = this.bestellt = { b, nah, t: performance.now(), o: null }; this.ctx.gebaut = e => { if (e.error) { console.warn('Wahrzeichen im Worker', e.error); this.ohneWorker = true; this.bestellt = null; return; } if (this.bestellt === q && e.bau[0] === b.key && e.bau[1] === nah) q.o = e.o; }; w.postMessage({ bau: b.auftrag(nah) }); return; } o = A.o; this.bestellt = null; }
        if (nah) { b.near = b.bau(true, o); if (b.far) { b.weg(b.far); b.far = null; } } else b.far = b.bau(false, o); } return;
    }
    for (const it of this.items) { const d = Math.hypot(p.x - it.x, p.z - it.z) - it.r; if (!it.near || !it.far) continue; const nearNow = it.near.visible ? d < far + HYST : d < far; if (nearNow !== it.near.visible) { it.near.visible = nearNow; it.far.visible = !nearNow && !it.feld; if (it.feld) it.feld.neu = true; } } if (this.felder) for (const f of this.felder.values()) if (f.neu) this._fuellen(f);
  }
  stats() { let n = 0, f = 0; for (const i of this.items) { n += i.trisNear; f += i.trisFar; } return { near: n, far: f, drawCalls: this.items.length + 1, each: Object.fromEntries(this.items.map(i => [i.key, [i.trisNear, i.trisFar]])) }; }
}
// Paket wahrzeichen2 eingebaut
// Paket nachfotos eingebaut
// Paket farbton eingebaut
