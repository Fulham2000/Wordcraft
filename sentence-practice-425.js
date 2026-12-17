/* Rudi: locally bundled English sentence practice. No network or shared learner state. */
(() => {
  'use strict';
  const bank = Object.freeze([
    // [topic, sentence with a blank, correct answer, distractor, German hint]
    ['travel','The flight will still depart today. The airline announced a two-hour ___.','delay','cancellation','Eine Verspätung ist kein Ausfall.'],
    ['travel','The flight will not operate at all. The airline has confirmed its ___.','cancellation','delay','Bei einer Annullierung fällt der Flug aus.'],
    ['travel','The announcement says our plane will now board at ___ B14.','gate','platform','Am Flughafen steigt man am Gate ein.'],
    ['travel','The train leaves from ___ 6, next to the station café.','platform','runway','Ein Zug fährt am Bahnsteig ab.'],
    ['travel','After landing, pick up your checked bags at ___.','baggage claim','bag drop','An der Gepäckausgabe holst du dein Gepäck nach der Landung ab.'],
    ['travel','Before going through security, leave your suitcase at the ___.','bag drop','baggage claim','Am Gepäckabgabeschalter gibst du den Koffer vor dem Abflug ab.'],
    ['travel','I wanted to look out during take-off, so I booked a ___ seat.','window','aisle','Ein window seat ist ein Fensterplatz.'],
    ['travel','I want to get up without asking anyone to move, so I booked the ___ seat in my row.','aisle','middle','Ein aisle seat ist ein Gangplatz.'],
    ['travel','We have three hours between flights and are staying in the terminal for our ___.','layover','check-in','Ein layover ist die Wartezeit zwischen Flügen.'],
    ['travel','I nearly ___ my connection when the first train arrived late.','missed','booked','To miss a connection bedeutet „einen Anschluss verpassen“.'],
    ['travel','There are buses instead of trains during the track works. Follow the signs for the ___.','rail replacement bus','quiet carriage','Rail replacement bus bedeutet „Schienenersatzbus“.'],
    ['travel','Could you wake me before the train reaches the terminus? I need to ___ there.','get off','check in','Get off heißt hier „aussteigen“.'],
    ['travel','Please keep phone calls to a minimum. This is the ___.','quiet carriage','dining car','Im Ruhewagen soll es leise sein.'],
    ['travel','We booked two beds on the night train. Our cabin is in the ___.','sleeper carriage','ticket hall','Sleeper carriage bedeutet „Schlafwagen“.'],
    ['travel','The bus leaves here and goes straight to the hotel, so we booked a ___.','direct transfer','detour','Ein direct transfer führt direkt ans Ziel; ein detour ist eine Umleitung.'],
    ['travel','The driver will collect us at the designated ___ outside the arrivals hall.','pick-up point','baggage carousel','Der pick-up point ist der vereinbarte Abholpunkt.'],
    ['travel','Because the main road is closed, follow the signs for a ___.','detour','road toll','Ein detour führt als Umleitung an der Sperre vorbei.'],
    ['travel','We took the ___ across the bay instead of driving around it.','ferry','shuttle bus','Eine ferry ist eine Fähre.'],
    ['travel','We are leaving the hotel tomorrow and need to settle the bill before we ___.','check out','check in','Beim Verlassen des Hotels checkt man aus.'],
    ['travel','I’ll be arriving early. Does the hotel offer luggage ___ until my room is ready?','storage','allowance','Luggage storage bedeutet „Gepäckaufbewahrung“.'],
    ['travel','I paid a ___ when I picked up the rental car; I get it back if all is well.','deposit','surcharge','Eine deposit ist hier eine rückerstattbare Kaution.'],
    ['travel','Use the same bank card to ___ at both ends of your metro journey.','tap in and out','book ahead','Die Karte beim Ein- und Ausstieg an das Lesegerät halten.'],
    ['travel','We have only 23 minutes to transfer, but the airport’s ___ is 45 minutes.','minimum connection time','baggage allowance','Minimum connection time ist die Mindestumsteigezeit.'],
    ['travel','Security asked me to put my ___ bag on the belt; I was taking it into the cabin.','carry-on','checked','Carry-on bedeutet „Handgepäck“, checked baggage wird aufgegeben.'],
    ['news','The new policy applies ___ from Monday, not immediately.','only','already','Only from Monday bedeutet „erst ab Montag“.'],
    ['news','The bank raised rates in an effort to ___ inflation.','curb','fuel','To curb heißt „eindämmen“, to fuel „anheizen“.'],
    ['news','The mayor announced that she would ___ from office at the end of the month.','resign','appoint','To resign from office bedeutet „vom Amt zurücktreten“.'],
    ['news','The council will ___ a new director to lead the agency.','appoint','resign','To appoint heißt „ernennen“.'],
    ['news','No evidence was presented in court, so the accusation remains an ___.','allegation','admission','Eine allegation ist eine nicht bewiesene Behauptung; eine admission ein Eingeständnis.'],
    ['news','The company admitted that it had made the error. The regulator welcomed the ___.','admission','denial','Eine admission ist ein Eingeständnis; eine denial ein Dementi.'],
    ['news','The figures are not final; the agency called them ___.','provisional','conclusive','Provisional heißt „vorläufig“, conclusive „endgültig oder schlüssig“.'],
    ['news','The initial figures were too uncertain to draw a ___ conclusion, though the team did offer a preliminary interpretation.','firm','preliminary','Firm conclusion heißt „belastbare Schlussfolgerung“.'],
    ['news','The parties failed to reach an ___, so negotiations will continue tomorrow.','agreement','appointment','Ein agreement ist eine Einigung.'],
    ['news','The talks ended abruptly when one delegation walked out. Officials called it a ___ in negotiations.','breakdown','breakthrough','Ein breakdown ist ein Scheitern oder Abbruch, ein breakthrough ein Durchbruch.'],
    ['news','After months of deadlock, both sides accepted a deal. It was a major ___.','breakthrough','setback','Ein breakthrough ist ein Durchbruch, ein setback ein Rückschlag.'],
    ['news','The minister did not endorse the proposal; instead, she ___ it.','rejected','backed','To reject bedeutet „ablehnen“; to back „unterstützen“.'],
    ['news','The government will publish the full report on Friday. The exact ___ date is now confirmed.','release','withdrawal','Release date heißt „Veröffentlichungsdatum“.'],
    ['news','The magazine corrected the figure online because the first version ___ the true amount.','overstated','confirmed','To overstate heißt hier „eine zu hohe Zahl angeben“.'],
    ['news','The museum is closing for repairs, but the closure is only ___. It will reopen in June.','temporary','permanent','Temporary heißt „vorübergehend“, permanent „dauerhaft“.'],
    ['news','The insurer estimates the value of the damage, but it has not yet ___ that estimate.','confirmed','closed','To confirm an estimate bedeutet „eine Schätzung bestätigen“.'],
    ['news','The watchdog will ___ whether the company broke the rules.','investigate','announce','To investigate heißt „untersuchen“, passend vor whether.'],
    ['news','The two figures tell different stories. The reporter asked the agency to explain the ___.','discrepancy','consensus','Eine discrepancy ist eine Abweichung oder ein Widerspruch.'],
    ['news','Heavy rain forced the organisers to move the event to a later date. They had to ___ it.','postpone','cancel','To postpone heißt „verschieben“, nicht absagen.'],
    ['news','The court temporarily barred the agency from enforcing the rule. The judge issued an ___.','injunction','appeal','Eine injunction ist eine gerichtliche Anordnung; ein appeal ein Rechtsmittel.'],
    ['news','The editor asked for sources that would independently confirm, or ___, the witness’s account.','corroborate','contradict','To corroborate heißt „durch weitere Belege stützen“.'],
    ['news','Both teams independently obtained the same result. Their findings were ___.','consistent','incompatible','Consistent bedeutet hier „übereinstimmend“.'],
    ['news','Sales fell for a third month. Analysts said the trend was a ___ for the company.','setback','windfall','Ein setback ist ein Rückschlag; ein windfall ein unerwarteter Gewinn.'],
    ['news','The study covered only a few people. Its findings may not ___ to the population as a whole.','apply','amount','To apply to heißt „auf etwas zutreffen“.']
  ]);

  const labels = { mixed: 'Reisen und Nachrichten', travel: 'Reisen', news: 'Nachrichten' };
  const make = (tag, attrs = {}, text = '') => {
    const node = document.createElement(tag);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    if (text) node.textContent = text;
    return node;
  };
  const shuffle = (items) => {
    const shuffled = items.slice();
    for (let i=shuffled.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [shuffled[i],shuffled[j]] = [shuffled[j],shuffled[i]];
    }
    return shuffled;
  };

  let dialog, body, notice, lastTrigger, state, topic = 'mixed';
  function build() {
    if (dialog) return;
    if (!document.getElementById('rudi-sentence-style')) {
      const style = make('style', { id: 'rudi-sentence-style' });
      style.textContent = `
        #rudi-sentence-dialog{width:min(36rem,calc(100% - 24px));max-height:88dvh;overflow:auto;box-sizing:border-box;border:1px solid var(--rudi-line,#dfd6c8);border-radius:16px;background:var(--rudi-surface,#fffdf9);color:var(--ink,#111b2a);padding:clamp(14px,4vw,24px)}
        #rudi-sentence-dialog::backdrop{background:#24212c77}
        #rudi-sentence-dialog header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border:0;margin:0 0 12px;padding:0}
        #rudi-sentence-dialog h2{margin:0;line-height:1.15}
        #rudi-sentence-dialog label{display:block;margin:10px 0 4px}
        #rudi-sentence-dialog .rs-choices{display:grid;gap:8px;margin:12px 0}
        #rudi-sentence-dialog .rs-choices button{text-align:start;min-height:44px}
        #rudi-sentence-dialog .rs-right{border-color:#6f9276;background:#edf7ef;color:#194729}
        #rudi-sentence-dialog .rs-wrong{border-color:#b56c65;background:#f9eded;color:#752d27}
        #rudi-sentence-dialog .rs-question{font:700 clamp(20px,5vw,27px)/1.32 var(--display,Georgia,serif);margin:10px 0}
        #rudi-sentence-dialog .rs-progress{font-variant-numeric:tabular-nums;margin:0}
        #rudi-sentence-dialog .rs-note{margin:10px 0;overflow-wrap:anywhere}
        #rudi-sentence-dialog .rs-summary{font-variant-numeric:tabular-nums;margin:8px 0;font-size:1.3rem;font-weight:700}
        #rudi-sentence-dialog .rs-close{flex:none;padding-inline:10px}
      `;
      document.head.append(style);
    }
    dialog = make('dialog', { id:'rudi-sentence-dialog','aria-labelledby':'rudi-sentence-title' });
    const head = make('header');
    head.append(make('h2',{id:'rudi-sentence-title'},'Wörter im Satz'));
    const close = make('button',{type:'button',class:'rs-close','aria-label':'Übung schließen'},'Schließen');
    close.addEventListener('click',() => dialog.close());
    head.append(close);
    body = make('div',{id:'rudi-sentence-body'});
    notice = make('p',{class:'rs-note',role:'status','aria-live':'polite'});
    dialog.append(head,body,notice);
    dialog.addEventListener('close',() => {
      state = null;
      if (lastTrigger?.isConnected) lastTrigger.focus();
    });
    document.body.append(dialog);
  }
  function setup() {
    state = null;
    body.replaceChildren();
    notice.textContent = '';
    body.append(make('p',{class:'notice'},'Welches englische Wort passt in die Lücke? Wähle eine von zwei Antworten.'));
    const label = make('label',{for:'rudi-sentence-topic'},'Thema');
    const select = make('select',{id:'rudi-sentence-topic'});
    for (const [key,label] of Object.entries(labels)) select.append(make('option',{value:key},label));
    select.value = topic;
    const start = make('button',{type:'button',class:'primary full'},'10 Sätze üben');
    start.addEventListener('click',() => {
      topic = Object.hasOwn(labels,select.value) ? select.value : 'mixed';
      state = { rows:shuffle(bank.filter(r=>topic==='mixed'||r[0]===topic)).slice(0,10),index:0,correct:0 };
      question();
    });
    body.append(label,select,start);
    if (dialog.open) select.focus();
  }

  function question() {
    if (!state || state.index >= state.rows.length) return summary();
    const [,sentence,right,wrong,hint] = state.rows[state.index];
    const current = state.index;
    const progress = make('p',{class:'eyebrow rs-progress'},'Satz '+(current+1)+' / '+state.rows.length+' · '+labels[topic]);
    const q = make('p',{class:'rs-question',lang:'en',tabindex:'-1'},sentence);
    const options = make('div',{class:'rs-choices',role:'group','aria-label':'Antwort auswählen'});
    const next = make('button',{type:'button',class:'primary full'}, current+1===state.rows.length?'Ergebnis ansehen':'Nächster Satz');
    next.hidden = true;
    next.addEventListener('click',() => {
      if (!state||state.index!==current||next.hidden) return;
      state.index++;
      question();
    });
    for (const word of shuffle([right,wrong])) {
      const label = options.children.length?'B':'A';
      const button = make('button',{type:'button',lang:'en','data-answer-label':label,'aria-label':label+': '+word},word);
      button.addEventListener('click',() => {
        if (!state||state.index!==current||!next.hidden) return;
        const correct = word===right;
        if(correct) state.correct++;
        window.rudiRecordTrainingHour?.(correct,current+1===state.rows.length);
        for (const item of options.children) {
          item.disabled = true;
          if(item.textContent===right) item.classList.add('rs-right');
          else if(item===button) item.classList.add('rs-wrong');
        }
        q.textContent = sentence.replace('___',right);
        notice.dataset.answerResult=correct?'right':'wrong';
        notice.textContent = (correct?'✓ Richtig! ':'✗ Nicht ganz. Richtig ist „'+right+'“. ')+hint;
        next.hidden = false;
        next.focus();
      });
      options.append(button);
    }
    notice.textContent = '';
    body.replaceChildren(progress,q,options,notice,next);
    q.focus();
  }

  function summary() {
    if (!state) return;
    const count = state.rows.length;
    const title = make('h3',{tabindex:'-1'},'Übung abgeschlossen');
    const result = make('p',{class:'rs-summary'},state.correct+' von '+count+' richtig');
    const note = make('p',{class:'notice'},'Diese Übung zählt separat. In der Gesamtstatistik fließt nur die Trainingszeit ein.');
    const again = make('button',{type:'button',class:'primary full'},'Neue Runde');
    again.addEventListener('click',setup);
    body.replaceChildren(title,result,note,again);
    notice.textContent = '';
    title.focus();
  }
  window.rudiOpenSentencePractice = function(trigger) {
    build();
    if (dialog.open) return;
    lastTrigger = trigger?.focus ? trigger : document.activeElement;
    setup();
    dialog.showModal();
    body.querySelector('select')?.focus();
  };
})();
