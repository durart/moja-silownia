/* Explain observed progression decisions without inventing evidence. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.MojaAdaptiveExplanation=api;
})(globalThis,function(){
  'use strict';
  const reasons=Object.freeze({
    increase_weight:'increase_weight',
    increase_reps:'increase_reps',
    maintain:'maintain',
    review:'safety_review',
    recovery:'recovery',
    readiness:'readiness',
    insufficient_data:'insufficient_data'
  });
  function explain({reason,observations=0,comparable=false}={}){
    const known=Object.hasOwn(reasons,reason);
    const count=Number.isSafeInteger(observations)&&observations>=0&&observations<=6?observations:0;
    const evidenceCount=comparable===true?count:0;
    return Object.freeze({reason:known?reasons[reason]:'insufficient_data',
      observations:evidenceCount,
      confidence:known&&['increase_weight','increase_reps','maintain'].includes(reason)&&evidenceCount>=3?(evidenceCount>=4?'high':'moderate'):'low'});
  }
  function normalize(value){
    if(!value||!Object.values(reasons).includes(value.reason))return null;
    const reason=value.reason==='safety_review'?'review':value.reason;
    return explain({reason,observations:value.observations,comparable:true});
  }
  function label(value){
    const e=normalize(value);
    if(!e)return '';
    const labels={increase_weight:'Zwiększenie ciężaru',increase_reps:'Zwiększenie powtórzeń',maintain:'Utrzymanie parametrów',safety_review:'Sprawdź bezpieczeństwo',recovery:'Regeneracja',readiness:'Ostrożność ze względu na gotowość',insufficient_data:'Brak porównywalnych danych'};
    const confidence={low:'niska',moderate:'umiarkowana',high:'wysoka'};
    return labels[e.reason]+' · Porównywalne treningi: '+e.observations+' · Wiarygodność: '+confidence[e.confidence];
  }
  // Presentation only: never produces weights, changes rows, or authorizes escalation.
  const blockMessages=Object.freeze({
    flag:'Ból, technika lub zmiana sprzętu wymagają ponownej oceny. Nie zwiększaj obciążenia.',
    assisted:'Ćwiczenie z asystą wymaga odrębnej oceny. Nie zwiększaj automatycznie obciążenia.',
    recovery:'Trening regeneracyjny. Nie zwiększaj ciężaru ani nie wymuszaj dodatkowych powtórzeń.',
    readiness:'Dzisiejsza gotowość ogranicza progresję. Nie forsuj wyniku.',
    broad_decline:'Wyniki kilku ćwiczeń słabną. Oceń regenerację przed zwiększeniem ciężaru.',
    invalid_mode:'Sprawdź tryb treningu przed doborem obciążenia.',
    invalid_target:'Ustal zakres powtórzeń i docelowy RIR każdej serii. Nie zwiększam ciężaru na podstawie przypadkowego celu.',
    equipment_review:'To inny albo niepotwierdzony sprzęt. Wybierz lekki ciężar na pierwszą serię i zapisz rzeczywisty wynik.',
    reference_only:'Poprzedni ciężar jest tylko punktem odniesienia. Zapisz serię w tym samym kontekście i jej rzeczywisty RIR.',
    different_context:'Historia pochodzi z innego planu, ćwiczenia lub układu serii. Zapisz nowe wykonanie w tym kontekście.',
    slot_changed:'Ćwiczenie w tej pozycji planu zostało pominięte lub zmienione. Zapisz jego aktualne wykonanie.',
    incomplete_slot:'Brakuje kompletu serii roboczych. Zapisz wszystkie zaplanowane serie i RIR.',
    no_working_sets:'Brak wiarygodnych serii roboczych. Zapisz je oddzielnie od rozgrzewki.',
    invalid_observation:'Sprawdź zapis ciężaru, powtórzeń, RIR i oznaczenie wiarygodności. Nie wykorzystuję starszego wyniku zamiast brakującego.',
    invalid_indices:'Nie można jednoznacznie dopasować serii. Zapisz pełny układ w bieżącym planie.',
    stale_history:'Ostatnie wykonanie jest starsze niż 42 dni. Zapisz aktualne serie bez wymuszania progresji.',
    duplicate_date:'Historia zawiera niejednoznaczne daty. Nie zwiększam ciężaru na tej podstawie.',
    invalid_date:'Nieprawidłowa data w historii. Sprawdź zapis treningu.',
    invalid_structure:'Układ ciężarów nie odpowiada zadanej strategii. Sprawdź strukturę serii.',
    engine_unavailable:'Silnik progresji jest niedostępny. Sprawdź parametry ręcznie.',
    safety_block:'Warunki bezpieczeństwa nie pozwalają na automatyczną progresję.'
  });
  const reasonMessages=Object.freeze({
    high_reserve:'Górny zakres osiągnięty z dodatkowym zapasem siły.',
    confirmed_target:'Cel potwierdzony w dwóch porównywalnych wykonaniach.',
    uniform_double_progression:'Wszystkie serie robocze osiągnęły górny zakres z odpowiednim RIR.',
    reserve_for_repetition:'Zapas siły pozwala zaproponować jedno dodatkowe powtórzenie bez zwiększania ciężaru.',
    within_target:'Wynik mieści się w zakresie. Zachowuję ciężar i aktualny cel.',
    confirm_target:'Górny zakres osiągnięty. Potwierdź wynik przy odpowiednim zapasie.',
    reserve_too_low:'Zapas siły jest za mały do zwiększenia parametrów.',
    below_target:'Wynik poniżej dolnego zakresu. Oceń odpoczynek, technikę i dobór ciężaru.',
    above_target:'Wynik powyżej zapisanego zakresu. Sprawdź, czy cel nadal odpowiada planowi.',
    step_too_large:'Dostępny skok ciężaru przekracza limit automatycznej zmiany. Sprawdź mniejszy skok, jeśli jest dostępny.',
    equipment_review:'Sprawdź rodzaj sprzętu i dostępny skok obciążenia.',
    structure_guard:'Zmiana zaburzyłaby układ piramidy lub relację top set i back-off.',
    one_load_change:'W tym treningu progresję ciężaru wybrano dla innej serii.',
    one_progression_change:'Priorytet ma zmiana ciężaru innej serii.',
    downstream_fatigue:'Inna seria zmienia warunki zmęczenia. Zachowuję dotychczasowe parametry.',
    exercise_review:'Inna seria wymaga oceny przed zwiększaniem parametrów.',
    uniform_wait:'Najpierw wszystkie serie robocze muszą osiągnąć górny zakres z odpowiednim zapasem.',
    declining_trend:'Ostatnie wyniki lub zapas siły słabną. Oceń regenerację.',
    preferences_disabled:'Automatyczna progresja wymaga włączonego uzupełniania ciężaru i powtórzeń.',
    draft_context_changed:'Zmieniono układ lub wykonanie bieżących serii. Nie dodaję kolejnej progresji.'
  });
  const owns=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
  const numberIn=(x,min,max,integer=false)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max&&(!integer||Number.isInteger(x));
  const kg=x=>String(x).replace('.',',')+' kg';
  const range=g=>g.min===g.max?String(g.max):g.min+'–'+g.max;
  function validDecision(d){
    const p=d?.previous,g=d?.goal;
    return numberIn(d?.index,0,29,true)&&['hold','review','increase_weight','increase_reps'].includes(d.action)&&owns(reasonMessages,d.reason)&&
      numberIn(d.weight,0.001,10000)&&numberIn(d.reps,1,10000,true)&&numberIn(p?.weight,0.001,10000)&&numberIn(p?.reps,1,10000,true)&&numberIn(p?.rir,0,5,true)&&
      numberIn(g?.min,1,10000,true)&&numberIn(g?.max,g.min,10000,true)&&numberIn(g?.rir,0,5,true)&&numberIn(d.observations,1,6,true);
  }
  function reviewHint(source){
    const labels={equipment:'Zmiana sprzętu',technique:'Uwaga o technice',pain:'Zgłoszony ból'};
    if(!owns(labels,source?.flag))return null;
    const date=typeof source.date==='string'&&Number.isFinite(Date.parse(source.date))
      ?new Intl.DateTimeFormat('pl-PL',{day:'numeric',month:'long',year:'numeric'}).format(new Date(source.date)):null;
    const when=date?'Wpis z '+date+'. ':'Oznaczenie w bieżącym treningu. ';
    const next={
      equipment:'Sprawdź, czy sprzęt się zgadza. Jeśli wpis jest błędny, sprawdź zapis treningu. Nie zwiększaj ciężaru na podstawie tych danych.',
      technique:'Sprawdź technikę przed kolejną serią. Nie zwiększaj ciężaru.',
      pain:'Jeśli ruch nadal boli, przerwij ćwiczenie. Nie zwiększaj ciężaru.'
    };
    return {heading:labels[source.flag],notice:when+next[source.flag]};
  }
  function ipeView(advice,{block=null,applied=false,rows}={}){
    if(advice?.ipeVersion!=='ipe-1')return null;
    const restriction=block??advice.ipeBlock;
    if(restriction){
      if(restriction==='different_set_count'){
        const source=(Array.isArray(advice.equipmentReference)?advice.equipmentReference:[]).filter(r=>
          numberIn(r?.weight,0.001,10000)&&numberIn(r.reps,1,10000,true)&&numberIn(r.rir,0,5,true));
        const baseline=Array.isArray(advice.equipmentBaseline)?advice.equipmentBaseline:[];
        const goals=Array.isArray(advice.equipmentTargets)?advice.equipmentTargets:[];
        const items=applied&&Array.isArray(rows)?rows.flatMap((row,index)=>{
          if(row?.setType!=='W'||row.edited||!numberIn(row.reps,1,10000,true)||!numberIn(row.targetRir,0,5,true))return [];
          const verified=baseline.some(b=>b?.index===index&&b.weight===row.weight&&b.reps===row.reps&&b.rir===row.targetRir&&
            source.some(r=>r.weight===b.weight&&r.reps>=b.reps&&r.rir>=b.rir));
          const heading='Seria '+(index+1);
          const goal=goals.find(g=>g?.index===index&&numberIn(g.min,1,10000,true)&&numberIn(g.max,g.min,10000,true));
          const target=(goal?range(goal)+' powt. · ':'')+'RIR '+row.targetRir;
          return [{index,heading,action:'hold',verified,short:verified?kg(row.weight)+' × '+row.reps+' · RIR '+row.targetRir:
            'Dobierz ciężar · '+target}];
        }):[];
        const verified=items.some(item=>item.verified);
        return {heading:verified?'Zacznij od sprawdzonego ciężaru':'Dobierz ciężar bez zwiększania',
          notice:(source.length?'Ostatnie serie robocze: '+source.map(r=>kg(r.weight)+' × '+r.reps+' (RIR '+r.rir+')').join(' · ')+'. ':'')+
            'Liczba serii jest inna niż dziś. '+(verified?(advice.equipmentBaselineStrained===true?'Wykonana seria miała mniejszy zapas niż cel. W razie potrzeby zmniejsz ciężar; nie zwiększaj go. Zapisz rzeczywisty wynik.':'Nie zwiększaj ciężaru. Zapisz rzeczywiste powtórzenia i RIR.'):
              'Jeśli nie masz sprawdzonego ciężaru dla dzisiejszego celu, zacznij lekko.'),
          tone:verified?'progress':'neutral',items};
      }
      if(restriction==='different_context'){
        const source=(Array.isArray(advice.crossPlanReference)?advice.crossPlanReference:[]).find(r=>
          numberIn(r?.index,0,29,true)&&numberIn(r.weight,0.001,10000)&&numberIn(r.reps,1,10000,true)&&numberIn(r.rir,0,5,true));
        if(source)return {heading:'Punkt wyjścia z innego planu',
          notice:'Ostatnio, seria '+(source.index+1)+': '+source.weight+' kg × '+source.reps+' (RIR '+source.rir+'). Odnieś ciężar do celu z tego planu; nie dokładam go automatycznie.',
          tone:'neutral',items:[]};
      }
      const specific=restriction==='flag'?reviewHint(advice.reviewSource):null;
      return {...(specific??{heading:'Nie zwiększaj obciążenia',notice:owns(blockMessages,restriction)?blockMessages[restriction]:'Sprawdź warunki treningu przed zwiększeniem obciążenia.'}),tone:'caution',items:[]};
    }
    // An absent draft is an advisory view, not an assertion that rows were filled.
    if(!applied||!Array.isArray(rows))return {heading:'Wskazówka progresji',tone:'neutral',notice:'Otwórz aktualny szkic treningu, aby zobaczyć cele odpowiadające przygotowanym seriom.',items:[]};
    const items=[];
    const seen=new Set();
    for(const d of Array.isArray(advice.decisions)?advice.decisions:[]){
      if(!validDecision(d)||seen.has(d.index))continue;
      seen.add(d.index);
      const row=rows[d.index];
      if(!row||row.edited||row.setType!=='W'||row.weight!==d.weight||row.reps!==d.reps||row.targetRir!==d.goal.rir)continue;
      const g=d.goal,p=d.previous;
      const review=d.action==='review'||['exercise_review','declining_trend','draft_context_changed','preferences_disabled'].includes(d.reason);
      const nextAllowed=!review&&!['step_too_large','equipment_review','structure_guard','one_load_change','one_progression_change','downstream_fatigue'].includes(d.reason);
      let next='';
      if(nextAllowed){
        const required=Math.max(2,g.rir);
        if(advice.uniform===true)next='Do oceny kolejnej progresji: wszystkie serie po '+g.max+' powt. przy RIR co najmniej '+required+'.';
        else if(d.action==='increase_weight'||d.action==='increase_reps')next='Do oceny kolejnej progresji: osiągnij '+g.max+' powt. przy RIR co najmniej '+required+' na tym ciężarze; zapisz wynik.';
        else next='Cel do potwierdzenia: '+g.max+' powt. przy RIR co najmniej '+required+'. Silnik ponownie oceni historię, sprzęt i zmęczenie.';
      }
      items.push({index:d.index,action:d.action,heading:'Seria '+(d.index+1),previous:'Poprzednio: '+kg(p.weight)+' × '+p.reps+' · RIR '+p.rir,
        today:review?'':('Dziś: '+kg(d.weight)+' × '+d.reps+' · cel RIR '+g.rir+' (zakres '+range(g)+')'),
        short:review?reasonMessages[d.reason]:kg(d.weight)+' × '+d.reps+(d.action==='increase_reps'?' (+1 powt.)':d.action==='increase_weight'?' (większy ciężar)':''),
        why:reasonMessages[d.reason],next,evidence:'Porównywalne treningi: '+d.observations+(d.tentative===true?' · ostrożna propozycja':'')});
    }
    const increased=items.filter(x=>x.action==='increase_weight'||x.action==='increase_reps');
    const review=items.some(x=>x.action==='review');
    return {heading:increased.some(x=>x.action==='increase_weight')?'Możliwa progresja ciężaru':increased.length?'Możliwa progresja powtórzeń':review?'Sprawdź wykonanie serii':'Utrzymaj parametry serii',
      tone:increased.length?'progress':review?'caution':'steady',
      notice:items.length?'Zapisz rzeczywiste powtórzenia i RIR. Nie forsuj celu kosztem techniki; kolejna progresja nie jest gwarantowana.':'Brak aktualnych automatycznych celów: serie mogą być zmienione, wykonane lub wyłączone w ustawieniach.',
      items};
  }
  return Object.freeze({explain,normalize,label,ipeView,reviewHint});
});
