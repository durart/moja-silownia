/* Optional knowledge detail. No persistence or training changes. */
(function(root){
 'use strict';
 const patterns=Object.freeze({
  "horizontal_push": "Wypychanie poziome",
  "horizontal_adduction": "Przywodzenie poziome ramion",
  "vertical_pull": "Przyciąganie pionowe",
  "horizontal_pull": "Przyciąganie poziome",
  "shoulder_abduction": "Odwodzenie ramion",
  "elbow_flexion": "Zginanie łokcia",
  "elbow_extension": "Prostowanie łokcia",
  "knee_hip_extension": "Wyprost kolan i bioder",
  "knee_extension": "Prostowanie kolana",
  "knee_flexion": "Zginanie kolana",
  "plantarflexion": "Zgięcie podeszwowe stopy",
  "anti_extension": "Przeciwdziałanie wyprostowi tułowia",
  "incline_push": "Wypychanie na skosie",
  "chest_press_angle_unknown": "Wyciskanie – kąt ławki nieznany",
  "dip": "Pompki na poręczach",
  "shoulder_extension": "Wyprost ramienia",
  "row_path_unknown": "Przyciąganie – tor nieznany",
  "hip_hinge": "Zawias biodrowy",
  "vertical_push": "Wypychanie pionowe",
  "shoulder_flexion": "Zginanie ramienia",
  "horizontal_abduction": "Odwodzenie poziome ramion",
  "horizontal_pull_external_rotation_optional": "Przyciąganie z możliwą rotacją zewnętrzną",
  "scapular_elevation": "Unoszenie łopatek",
  "elbow_flexion_neutral": "Zginanie łokcia chwytem neutralnym",
  "horizontal_push_close_grip": "Wypychanie wąskim chwytem",
  "unilateral_knee_hip_extension": "Jednostronny wyprost kolana i biodra",
  "hip_adduction": "Przywodzenie biodra",
  "hip_abduction": "Odwodzenie biodra",
  "hip_extension": "Wyprost biodra",
  "plantarflexion_knee_flexed": "Zgięcie podeszwowe przy ugiętym kolanie",
  "plantarflexion_knee_extended": "Zgięcie podeszwowe przy wyprostowanym kolanie",
  "trunk_flexion": "Zginanie tułowia",
  "hip_flexion_pelvic_control": "Zginanie biodra z kontrolą miednicy",
  "anti_extension_limb_motion": "Stabilizacja tułowia podczas ruchu kończyn",
  "trunk_rotation": "Rotacja tułowia",
  "anti_lateral_flexion": "Przeciwdziałanie zgięciu bocznemu",
  "anti_rotation": "Przeciwdziałanie rotacji",
  "wrist_flexion": "Zginanie nadgarstka",
  "wrist_extension": "Prostowanie nadgarstka",
  "loaded_carry": "Marsz z obciążeniem",
  "grip_hold": "Utrzymanie chwytu",
  "incline_pushup": "Pompki na podwyższeniu",
  "hip_flexion_hold": "Utrzymanie zgięcia bioder",
  "inverted_support": "Podpór w pozycji odwróconej",
  "scapular_depression": "Obniżanie łopatek",
  "lateral_lunge": "Wykrok boczny",
  "knee_hip_hold": "Utrzymanie pozycji kolan i bioder",
  "trunk_hip_extension": "Wyprost tułowia i bioder",
  "shoulder_circumduction_prone": "Krążenie ramion w leżeniu przodem",
  "contralateral_extension": "Ruch przeciwległych kończyn",
  "trunk_and_hip_flexion": "Zginanie tułowia i bioder",
  "alternating_hip_flexion": "Naprzemienne zginanie bioder",
  "gait": "Ruch lokomocyjny",
  "step_abduction": "Krok z odwodzeniem kończyn",
  "supported_alternating_hip_flexion": "Naprzemienne zginanie bioder w podporze",
  "hinge_walkout": "Skłon i przejście dłońmi do podporu",
  "squat_step_to_plank": "Przysiad i przejście do podporu",
  "spinal_flexion_extension_mobility": "Mobilizacja zgięcia i wyprostu kręgosłupa",
  "jump_abduction": "Wyskok z odwodzeniem kończyn",
  "jump_squat": "Przysiad z wyskokiem",
  "squat_plantarflexion": "Przysiad ze wspięciem na palce",
  "hinge_walkout_pushup": "Skłon, podpór i pompka",
  "anti_lateral_flexion_hip_abduction": "Stabilizacja boczna i odwodzenie biodra",
  "anti_rotation_extension": "Przeciwdziałanie rotacji i wyprostowi",
  "shoulder_circumduction": "Krążenie ramion",
  "scapular_mobility": "Mobilizacja łopatek",
  "gentle_trunk_rotation": "Łagodna rotacja tułowia",
  "pelvic_circumduction": "Krążenie miednicą",
  "hip_swing": "Wymachy nóg",
  "hip_flexion_mobility": "Mobilizacja zgięcia biodra",
  "hip_hinge_stretch": "Rozciąganie w skłonie biodrowym",
  "quadriceps_stretch": "Rozciąganie przedniej części uda",
  "hip_external_rotator_stretch": "Rozciąganie rotatorów biodra",
  "pectoral_stretch": "Rozciąganie klatki piersiowej",
  "gentle_spinal_rotation": "Łagodna rotacja kręgosłupa",
  "breathing": "Oddychanie",
  "cycling": "Jazda na rowerze",
  "step_ascent": "Wchodzenie po stopniach",
  "elliptical_gait": "Ruch na orbitreku",
  "rowing_ergometer": "Wiosłowanie na ergometrze"
});
 const caveats=Object.freeze({
  "seed-0": "Płaska ławka; opis anatomii nie zmienia modelu zmęczenia.",
  "seed-1": "Tor maszyny i podparcie łokci mogą się różnić; bez dynamicznego wyprostu łokcia.",
  "seed-2": "Tor maszyny i uchwyt wpływają na udział mięśni.",
  "seed-5": "Nadgrzebieniowy wspiera odwodzenie; rotacja łopatki zależy od zakresu.",
  "seed-43": "Nadgrzebieniowy wspiera odwodzenie; rotacja łopatki zależy od zakresu.",
  "seed-44": "Nadgrzebieniowy wspiera odwodzenie; rotacja łopatki zależy od zakresu.",
  "seed-12": "Oba mięśnie łydki uczestniczą w ruchu; kąt kolana nieznany. Nie rozstrzygamy przewagi jednego mięśnia.",
  "seed-100": "Oba mięśnie łydki uczestniczą w ruchu; kąt kolana nieznany. Nie rozstrzygamy przewagi jednego mięśnia.",
  "seed-13": "Łańcuch zamknięty; kontrola łopatek i tułowia.",
  "seed-15": "Niezależne przybory; bez założenia sposobu zapisu ciężaru.",
  "seed-16": "Nieznany kąt nachylenia ławki; bez ilościowej oceny udziału części mięśnia ani przeliczania ciężaru.",
  "seed-17": "Nieznany kąt nachylenia ławki; bez ilościowej oceny udziału części mięśnia ani przeliczania ciężaru.",
  "seed-18": "Nachylenie i tor maszyny nieznane.",
  "seed-19": "Bez dynamicznego prostowania łokcia; tor ramienia zależy od wykonania.",
  "seed-20": "Ustawienie linek i tor ramion wpływają na pracę mięśni.",
  "seed-21": "Tor od dołu do góry może sprzyjać części obojczykowej; bez pomiaru proporcji.",
  "seed-22": "Tor od góry do dołu może sprzyjać części mostkowo-żebrowej; bez pomiaru proporcji.",
  "seed-23": "Nieznany kąt ławki na suwnicy Smitha; tylko ogólny profil wyciskania.",
  "seed-24": "Pochylenie tułowia podczas pompek na poręczach wpływa na udział klatki i tricepsa.",
  "seed-67": "Pochylenie tułowia podczas pompek na poręczach wpływa na udział klatki i tricepsa.",
  "seed-25": "Uniesienie stóp zmienia kąt pracy ramion; nie oznacza zmierzonej przewagi części mięśnia.",
  "seed-26": "Nachwyt; nie przenosimy automatycznie ciężaru na podchwyt.",
  "seed-27": "Podchwyt; udział zginaczy łokcia zależy od techniki.",
  "seed-28": "Kilogramy oznaczają asystę, a nie dodatkowy opór.",
  "seed-30": "Chwyt neutralny; konstrukcja sprzętu i uchwyt mogą się różnić.",
  "seed-31": "Wyprost ramienia przy prostych łokciach; bez dynamicznego zginania łokcia.",
  "seed-32": "Tułów bez podparcia; prostowniki stabilizują pozycję.",
  "seed-33": "Ruch jednorącz; sposób podparcia nieznany.",
  "seed-34": "Podparcie klatki zmniejsza wymagania stabilizacyjne tułowia; bez oceny ilościowej.",
  "seed-35": "Szeroki chwyt; tor łokci może zmieniać udział tylnych barków i cofania łopatek.",
  "seed-36": "Nieznany tor dźwigni, podparcie i kąt łokcia. Tylko ogólny profil przyciągania.",
  "seed-37": "Łuk maszyny może się różnić; bez automatycznego przypisania bicepsa.",
  "seed-38": "Kąt ramienia i łuk ruchu wpływają na udział klatki i najszerszego grzbietu.",
  "seed-39": "Instrukcja zakłada zgięcie bioder; prostowniki stabilizują kręgosłup. Rzeczywista technika może się różnić.",
  "seed-40": "Wariant siedzący; nie zakładamy sposobu zapisu ciężaru hantli.",
  "seed-41": "Tor, kąt i chwyt zależą od ustawienia sprzętu.",
  "seed-42": "Tor, kąt i chwyt zależą od ustawienia sprzętu.",
  "seed-48": "Rotacja zewnętrzna zależy od toru linki i ramion.",
  "seed-50": "Unoszenie łopatek, nie wyciskanie nad głowę.",
  "seed-55": "Chwyt neutralny; mięsień ramienny nie pracuje w izolacji.",
  "seed-56": "Wyprost ramienia zmienia długość bicepsa; bez izolowania jednej głowy.",
  "seed-58": "Wysokość linki i ustawienie ramienia nieznane.",
  "seed-60": "Prostowanie łokcia; nie przypisujemy izolacji jednej głowy tricepsa.",
  "seed-61": "Prostowanie łokcia; nie przypisujemy izolacji jednej głowy tricepsa.",
  "seed-62": "Ramię nad głową zmienia długość mięśnia; bez przypisania izolowanej głowy.",
  "seed-63": "Ramię nad głową zmienia długość mięśnia; bez przypisania izolowanej głowy.",
  "seed-64": "Kąt ramienia wpływa na długość mięśnia.",
  "seed-65": "Kąt ramienia wpływa na długość mięśnia.",
  "seed-66": "Wąski chwyt: klatka i triceps współpracują; bez procentów.",
  "seed-68": "Instrukcja opisuje prostowanie łokcia; geometria maszyny i stabilizacja zależą od sprzętu.",
  "seed-69": "Ustawienie stóp i tor suwnicy wpływają na ruch.",
  "seed-70": "Kąt maszyny i położenie stóp wpływają na ruch.",
  "seed-71": "Głębokość i ustawienie stóp wpływają na udział mięśni.",
  "seed-72": "Stabilizacja tułowia; bez zmiany zapisu ciężaru.",
  "seed-76": "Wariant jednostronny; bez zmiany jednostki zapisu.",
  "seed-79": "Przywodzenie biodra, nie prostowanie kolana.",
  "seed-80": "Ustawienie biodra wpływa na udział odwodzicieli.",
  "seed-81": "Tor i podparcie maszyny zależą od konstrukcji.",
  "seed-83": "Zawias biodrowy przy lekko ugiętych kolanach; prostowniki stabilizują.",
  "seed-84": "Przy ugiętym kolanie pracują oba mięśnie łydki; nie tylko płaszczkowaty.",
  "seed-102": "Przy ugiętym kolanie pracują oba mięśnie łydki; nie tylko płaszczkowaty.",
  "seed-85": "Wyprostowane kolano; badanie wskazuje większy przyrost brzuchatego niż w siadzie, nie procent aktywacji.",
  "seed-86": "Pozycja kolana i tor linki wpływają na ruch.",
  "seed-89": "Zginacze bioder unoszą nogi. Dynamiczna praca brzucha zależy od podwijania miednicy.",
  "seed-90": "Zginacze bioder unoszą nogi. Dynamiczna praca brzucha zależy od podwijania miednicy.",
  "seed-91": "Tułów przeciwdziała wyprostowi podczas ruchu kończyn.",
  "seed-92": "Zakres rotacji i ustawienie bioder mogą się różnić.",
  "seed-94": "Ramiona poruszają się dynamicznie, tułów przeciwdziała rotacji.",
  "seed-98": "Chwyt i marsz; bez automatycznej zmiany jednostki na czas.",
  "seed-99": "Aktywny i bierny zwis różnią się pracą obręczy barkowej.",
  "seed-101": "Wariant jednonóż; sposób podparcia wpływa na stabilizację.",
  "cali-01": "Dłonie na podwyższeniu; dokładny kąt nieznany.",
  "cali-03": "Wąskie ustawienie dłoni; klatka i triceps współpracują.",
  "cali-05": "Asymetryczne obciążenie; bez zmiany jednostki zapisu.",
  "cali-07": "Asysta elastyczna; bez przeliczania na kilogramy.",
  "cali-08": "Akcent ekscentryczny; nie jest równoważny zwykłemu podciąganiu.",
  "cali-15": "Wielkość asysty nieznana; bez przeliczania ciężaru.",
  "cali-17": "Zginacze bioder utrzymują nogi, brzuch przeciwdziała wyprostowi.",
  "cali-20": "Zginacze bioder utrzymują nogi, czworogłowy utrzymuje wyprost kolana; tułów i ramiona podpierają pozycję.",
  "cali-21": "Opis dotyczy stania na rękach przy ścianie. Dotychczasowa jednostka powtórzeń pozostaje bez zmian.",
  "cali-22": "Ruch łopatek przy prostych łokciach; udział zależy od toru łopatki.",
  "cali-27": "Izometryczne utrzymanie pozycji kolan i bioder.",
  "cali-31": "Udział mięśni zmienia się w trakcie łuku ruchu.",
  "cali-32": "Ruch przeciwległych kończyn; tułów i prostowniki stabilizują.",
  "cali-34": "Naprzemienne zginanie bioder; brzuch przeciwdziała wyprostowi lędźwi.",
  "cali-35": "Marsz w miejscu; role zależą od fazy. Cykl liczony według lewego kolana.",
  "cali-36": "Wysokie unoszenie kolan w miejscu; zginacze bioder unoszą nogę, praca stopy zależy od fazy kontaktu.",
  "cali-37": "Krok bez wyskoku; nie zakładamy odbicia.",
  "cali-38": "Zginanie bioder w podporze; brzuch i obręcz barkowa stabilizują.",
  "cali-39": "Skłon, przejście dłońmi i powrót to różne fazy; tył uda może być rozciągany, nie ma jednej hierarchii pracy.",
  "cali-40": "Wariant bez wyskoku; wielofazowy ruch kondycyjny.",
  "cali-41": "Łagodna mobilizacja kręgosłupa i tułowia; bez przypisywania serii siłowych.",
  "cali-42": "Spokojny marsz; udział mięśni zależy od fazy.",
  "cali-43": "Fazy wyskoku i lądowania oraz odwodzenie kończyn; bez ilościowej hierarchii.",
  "cali-44": "Ruch dynamiczny; charakter oporowy zależy od celu wykonania.",
  "cali-48": "Wskazane mięśnie główne dotyczą fazy pompki; skłon i podpór to odrębne fazy.",
  "cali-51": "Czas całkowity obejmuje obie strony.",
  "cali-52": "Naprzemienny ruch ramion i stabilizacja tułowia; czas całkowity bez zmian.",
  "cali-53": "Cel mobilizacji: obręcz barkowa i łopatki.",
  "cali-54": "Cel mobilizacji: obręcz barkowa i łopatki.",
  "cali-55": "Cel mobilizacji: tułów i kręgosłup.",
  "cali-63": "Cel mobilizacji: tułów i kręgosłup.",
  "cali-56": "Cel mobilizacji: biodra i tułów.",
  "cali-57": "Cel mobilizacji: zginacze i prostowniki biodra.",
  "cali-58": "Cel mobilizacji: okolica pośladkowa unoszonej nogi.",
  "cali-59": "Cel rozciągania: tył uda i grzbiet; rozciągany mięsień nie jest automatycznie głównym wykonawcą ruchu.",
  "cali-60": "Cel rozciągania: mięsień czworogłowy uda; nie jest to seria prostowania kolana.",
  "cali-61": "Cel rozciągania: pośladki i rotatory biodra.",
  "cali-62": "Cel rozciągania: klatka i przednia okolica barku.",
  "cali-64": "Oddychanie z udziałem przepony; oddechy, nie serie siłowe.",
  "cardio-treadmill-walk": "Tempo, nachylenie i faza kroku wpływają na udział mięśni.",
  "cardio-treadmill-run": "Tempo, nachylenie i faza kroku wpływają na udział mięśni.",
  "cardio-bike": "Geometria pedałowania i opór mogą się różnić.",
  "cardio-stairmaster": "Wysokość stopni i podparcie rękami wpływają na ruch.",
  "cardio-elliptical": "Ruchome uchwyty mogą angażować ramiona; konfiguracja sprzętu nieznana.",
  "cardio-rowing": "Napęd nóg, ruch tułowia i przyciąganie ramion to odrębne fazy; chwyt stabilizuje."
});
 const generic='Standardowy wariant katalogowy. Brak pomiaru ilościowego i podstaw do przeliczania obciążeń.';
 const statusLabels={anatomy_inference:'Na podstawie anatomii funkcjonalnej',conditional:'Profil warunkowy – zależny od wariantu',needs_review:'Profil ogólny – szczegóły nieustalone',unknown_custom:'Brak profilu dla tego ćwiczenia',unavailable:'Baza wiedzy chwilowo niedostępna'};
 const activityLabels={resistance:'Trening oporowy',mobility:'Mobilność',conditioning:'Kondycja',breathing:'Oddychanie',balance_skill:'Równowaga i umiejętności',cardio:'Kardio'};
 const contractionLabels={dynamic:'Ruch dynamiczny',isometric:'Utrzymanie pozycji (izometria)',mixed:'Ruch i stabilizacja',unknown:'Nieustalony'};
 let resolver=null;
 const element=(tag,text,className)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(className)node.className=className;return node;};
 function addGroup(parent,title,items){
  if(!items.length)return;
  parent.append(element('h4',title));
  const list=element('ul');
  for(const item of items)list.append(element('li',item.label));
  parent.append(list);
 }
 function mount(container,exercise,deps){
  if(!container)return;
  try{
   const api=root.MojaExerciseKnowledge,data=root.MojaExerciseKnowledgeData;
   if(!resolver?.ready&&api&&data&&deps)resolver=api.createResolver({bundle:data,...deps});
   const dto=resolver?.resolveKnowledge(exercise);
   const detail=element('details',null,'knowledge-detail');
   detail.append(element('summary','Anatomia i biomechanika'));
   const body=element('div',null,'knowledge-body');
   const status=dto?.reviewStatus||'unavailable';
   body.append(element('p',statusLabels[status]||statusLabels.unavailable,'knowledge-status'));
   if(dto?.profile){
    const p=dto.profile,view=api.buildKnowledgeView(dto,data);
    body.append(element('p',activityLabels[p.activityKind]+' · '+patterns[p.movementPattern]));
    body.append(element('p',contractionLabels[p.contractionKind]));
    const phase=['cardio','conditioning'].includes(p.activityKind);
    const primary=p.contractionKind==='isometric'?'Główna rola w utrzymaniu pozycji':phase?'Główne role w fazach ruchu':p.activityKind==='breathing'?'Główna rola w oddychaniu':'Mięśnie główne';
    addGroup(body,primary,view.roles.filter(x=>x.role==='primaryMuscleIds'));
    addGroup(body,phase?'Role pomocnicze w fazach ruchu':'Mięśnie pomocnicze',view.roles.filter(x=>x.role==='secondaryMuscleIds'));
    addGroup(body,'Stabilizacja',view.roles.filter(x=>x.role==='stabilizerMuscleIds'));
    addGroup(body,'Funkcje nakładające się – nie sumować',view.functionalNotes);
    body.append(element('p',Object.hasOwn(caveats,dto.canonicalId)?caveats[dto.canonicalId]:generic,'knowledge-caveat'));
    if(p.activityKind!=='resistance')body.append(element('p','Opis ruchu lub utrzymania pozycji; nie oznacza serii hipertroficznych.'));
    body.append(element('p','Role opisowe, nie pomiar aktywacji, zmęczenia ani przyrostu mięśni.'));
    const sources=element('details',null,'knowledge-sources');
    sources.append(element('summary','Źródła i ograniczenia (Internet opcjonalny)'));
    const list=element('ul');
    for(const source of view.sources){const li=element('li'),a=element('a',source.label);a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);list.append(li);}
    sources.append(list);body.append(sources);
   }else body.append(element('p','Możesz nadal korzystać z instrukcji i zapisywać trening.'));
   detail.append(body);container.prepend(detail);
  }catch{const message=element('p','Szczegóły anatomiczne niedostępne. Instrukcja i trening działają bez zmian.','knowledge-detail');container.prepend(message);}
 }
 root.MojaExerciseKnowledgeUI=Object.freeze({mount});
})(window);
