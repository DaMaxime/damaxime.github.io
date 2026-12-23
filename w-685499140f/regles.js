/* Wekepia, site V3 : les règles de relecture, en code pur (aucun accès à la page).
   Chargé par la page (window.Regles) et par les tests Node (module.exports).
   Les règles reprennent, reformulées, la méthode du guide « Resumes and Cover Letters » du
   Mignone Center for Career Success de Harvard (ex-OCS) : verbe d'action en tête, faits précis,
   résultat chiffré, pas de pronom, pas de récit, ordre antéchronologique, format constant, une page. */
(function (root) {
  'use strict';

  // ---------- Outils ----------
  const sansAccents = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const bas = s => sansAccents(s).toLowerCase();
  const premierMot = s => (String(s || '').trim().match(/^[\p{L}’'-]+/u) || [''])[0];

  // ---------- Verbes d'action, par famille ----------
  // Français : infinitifs, les formes (participe passé, présent, infinitif) sont générées.
  const VERBES_FR = {
    'Résultats': 'accélérer accomplir atteindre augmenter améliorer dépasser doubler tripler générer gagner obtenir réduire réussir simplifier optimiser rationaliser restructurer réorganiser remporter produire fidéliser convertir économiser',
    'Organisation': 'organiser planifier programmer classer structurer suivre centraliser préparer prioriser déployer implanter installer coordonner administrer traiter tenir mettre établir',
    'Communication': 'animer argumenter communiquer convaincre présenter rédiger négocier publier promouvoir représenter traduire interviewer informer défendre sensibiliser vendre écrire exposer modérer',
    'Création': 'concevoir créer imaginer inventer lancer fonder illustrer élaborer dessiner réaliser refondre composer scénariser filmer monter photographier',
    'Finance': 'allouer budgéter calculer chiffrer estimer financer prévoir rapprocher contrôler consolider valoriser facturer comptabiliser auditer',
    'Accompagnement': 'accompagner conseiller encadrer former guider enseigner coacher tutorer expliquer faciliter aider orienter soutenir accueillir assister',
    'Direction': 'diriger manager piloter superviser déléguer recruter motiver présider arbitrer décider gérer mener conduire initier fédérer négocier représenter',
    'Analyse': 'analyser étudier évaluer examiner identifier mesurer modéliser observer rechercher tester vérifier comparer diagnostiquer enquêter cartographier quantifier collecter synthétiser cartographier interpréter',
    'Technique': 'automatiser coder développer construire intégrer configurer maintenir migrer paramétrer réparer résoudre sécuriser documenter programmer déboguer prototyper'
  };
  // Participes et présents irréguliers (infinitif : participe passé, présent 3e personne)
  const IRREGULIERS_FR = {
    'accomplir': ['accompli', 'accomplit'], 'atteindre': ['atteint', 'atteint'], 'produire': ['produit', 'produit'],
    'conduire': ['conduit', 'conduit'], 'construire': ['construit', 'construit'], 'écrire': ['écrit', 'écrit'],
    'mettre': ['mis', 'met'], 'tenir': ['tenu', 'tient'], 'obtenir': ['obtenu', 'obtient'], 'maintenir': ['maintenu', 'maintient'],
    'soutenir': ['soutenu', 'soutient'], 'concevoir': ['conçu', 'conçoit'], 'promouvoir': ['promu', 'promeut'],
    'vendre': ['vendu', 'vend'], 'résoudre': ['résolu', 'résout'], 'convaincre': ['convaincu', 'convainc'],
    'suivre': ['suivi', 'suit'], 'traduire': ['traduit', 'traduit'], 'prévoir': ['prévu', 'prévoit'],
    'défendre': ['défendu', 'défend'], 'accueillir': ['accueilli', 'accueille'], 'élire': ['élu', 'élit'],
    'reprendre': ['repris', 'reprend'], 'entreprendre': ['entrepris', 'entreprend'], 'acquérir': ['acquis', 'acquiert'],
    'ouvrir': ['ouvert', 'ouvre'], 'offrir': ['offert', 'offre'], 'rendre': ['rendu', 'rend'], 'interpréter': ['interprété', 'interprète']
  };

  function formesFr(inf) {
    const f = { passe: new Set(), present: new Set(), infinitif: new Set([inf]) };
    const irr = IRREGULIERS_FR[inf];
    if (irr) {
      const [pp, pr] = irr;
      [pp, pp + 'e', pp + 's', pp + 'es'].forEach(x => f.passe.add(x));
      f.present.add(pr);
      return f;
    }
    if (inf.endsWith('er')) {
      const r = inf.slice(0, -2);
      ['é', 'ée', 'és', 'ées'].forEach(x => f.passe.add(r + x));
      f.present.add(r + 'e'); f.present.add(r + 'ent');
      // accents changeants au présent : accélère, gère, présente, complète, prévoit
      f.present.add((r + 'e').replace(/é([^aeiouyé]+e)$/, 'è$1'));
    } else if (inf.endsWith('ir')) {
      const r = inf.slice(0, -2);
      ['i', 'ie', 'is', 'ies'].forEach(x => f.passe.add(r + x));
      f.present.add(r + 'it'); f.present.add(r + 'issent');
    } else if (inf.endsWith('re')) {
      const r = inf.slice(0, -2);
      ['u', 'ue', 'us', 'ues'].forEach(x => f.passe.add(r + x));
      f.present.add(r);
    }
    return f;
  }

  // Anglais : formes au passé (la forme d'un CV), le présent est dérivé.
  const VERBES_EN = {
    'Results': 'accelerated achieved attained boosted cut delivered doubled earned exceeded expanded generated grew improved increased raised reduced saved simplified streamlined won',
    'Organisation': 'arranged catalogued centralized coordinated organized planned prioritized processed scheduled structured tracked set',
    'Communication': 'authored briefed convinced drafted edited interviewed negotiated persuaded presented promoted published represented translated wrote pitched',
    'Creation': 'conceived created designed devised founded illustrated initiated introduced invented launched originated produced redesigned',
    'Finance': 'allocated audited balanced budgeted calculated estimated forecast forecasted reconciled valued priced',
    'Support': 'advised assisted coached counseled educated facilitated guided mentored taught trained tutored welcomed',
    'Leadership': 'chaired delegated directed headed hired led managed motivated oversaw recruited supervised ran',
    'Analysis': 'analyzed analysed assessed compared diagnosed evaluated examined identified investigated measured modeled observed researched surveyed tested verified',
    'Technical': 'automated built coded configured debugged deployed developed engineered implemented integrated maintained migrated programmed prototyped repaired solved'
  };
  const IRREGULIERS_EN = { built: 'build', led: 'lead', ran: 'run', taught: 'teach', wrote: 'write', won: 'win', grew: 'grow', oversaw: 'oversee', cut: 'cut', set: 'set', forecast: 'forecast', sold: 'sell', made: 'make', drove: 'drive', held: 'hold', spoke: 'speak', began: 'begin', brought: 'bring' };

  function formesEn(passe) {
    const f = { passe: new Set([passe]), present: new Set(), infinitif: new Set() };
    let bases = [];
    if (IRREGULIERS_EN[passe]) bases = [IRREGULIERS_EN[passe]];
    else if (passe.endsWith('ied')) bases = [passe.slice(0, -3) + 'y'];
    else if (passe.endsWith('ed')) {
      bases = [passe.slice(0, -1), passe.slice(0, -2)];
      if (/([b-df-hj-np-tv-z])\1ed$/.test(passe)) bases.push(passe.slice(0, -3));
    }
    bases.forEach(b => {
      if (b === passe) return;
      f.present.add(b); f.present.add(b + 's'); f.present.add(b + 'es');
      if (b.endsWith('y')) f.present.add(b.slice(0, -1) + 'ies');
      f.infinitif.add(b);
    });
    return f;
  }

  // Index : mot (minuscule, sans accent) -> { forme, verbe, famille }
  function construireIndex() {
    const idx = { fr: new Map(), frSans: new Map(), en: new Map() };
    for (const [fam, liste] of Object.entries(VERBES_FR)) {
      for (const inf of liste.split(/\s+/)) {
        const f = formesFr(inf);
        for (const forme of ['infinitif', 'present', 'passe']) for (const m of f[forme]) {
          const k = m.toLowerCase();
          if (!idx.fr.has(k) || forme === 'passe') idx.fr.set(k, { forme, verbe: inf, famille: fam });
          const ka = bas(m);
          if (!idx.frSans.has(ka)) idx.frSans.set(ka, { forme, verbe: inf, famille: fam });
        }
      }
    }
    for (const [fam, liste] of Object.entries(VERBES_EN)) {
      for (const p of liste.split(/\s+/)) {
        const f = formesEn(p);
        for (const forme of ['present', 'passe']) for (const m of f[forme]) {
          const k = m.toLowerCase();
          if (!idx.en.has(k) || forme === 'passe') idx.en.set(k, { forme, verbe: p, famille: fam });
        }
      }
    }
    return idx;
  }
  const INDEX = construireIndex();

  function verbeDe(puce, langue) {
    const mot = premierMot(puce);
    if (!mot) return null;
    if (langue === 'en') return INDEX.en.get(mot.toLowerCase()) || null;
    const k = mot.normalize('NFC').toLowerCase();
    return INDEX.fr.get(k) || INDEX.frSans.get(bas(mot)) || null;
  }

  // ---------- Dates ----------
  const MOIS = {
    janvier: 1, janv: 1, jan: 1, fevrier: 2, fevr: 2, fev: 2, feb: 2, february: 2, mars: 3, mar: 3, march: 3, avril: 4, avr: 4, apr: 4, april: 4,
    mai: 5, may: 5, juin: 6, jun: 6, june: 6, juillet: 7, juil: 7, jul: 7, july: 7, aout: 8, aug: 8, august: 8, septembre: 9, sept: 9, sep: 9, september: 9,
    octobre: 10, oct: 10, october: 10, novembre: 11, nov: 11, november: 11, decembre: 12, dec: 12, december: 12, january: 1
  };
  const PRESENT = /^(aujourd'?hui|aujourd’hui|present|présent|en cours|actuel|now|current|ce jour)$/i;

  function lireDate(txt) {
    const t = String(txt || '').trim();
    if (!t) return null;
    if (PRESENT.test(t)) return { valeur: 999999, format: 'present' };
    let m = t.match(/^(\d{1,2})[\/.-](\d{4})$/);
    if (m) return { valeur: +m[2] * 12 + (+m[1]), format: 'MM/AAAA' };
    m = t.match(/^(\d{4})[\/.-](\d{1,2})$/);
    if (m) return { valeur: +m[1] * 12 + (+m[2]), format: 'AAAA/MM' };
    m = bas(t).replace(/\./g, '').match(/^([a-z]+)\s+(\d{4})$/);
    if (m && MOIS[m[1]]) return { valeur: +m[2] * 12 + MOIS[m[1]], format: 'mois AAAA' };
    m = t.match(/^(\d{4})$/);
    if (m) return { valeur: +m[1] * 12 + 6, format: 'AAAA' };
    return { valeur: null, format: 'autre' };
  }

  // ---------- Le contrôle Harvard ----------
  const PRONOMS = {
    fr: /(^|[^\p{L}])(?:(?:je|moi|nous|mon|ma|mes|notre|nos)(?=[^\p{L}]|$)|j['’])/iu,
    en: /(^|[^\p{L}])(I|me|my|mine|we|our|ours|us)(?=[^\p{L}]|$)/u
  };
  const NOMBRES_MOTS = /\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|cinquante|cent|cents|mille|dizaine|douzaine|centaine|moitié|tiers|quart|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|fifty|hundred|thousand|dozen|half)\b/i;
  const NOMS_D_ACTION = /^(gestion|création|conception|participation|mise|réalisation|suivi|organisation|élaboration|analyse|aide|accompagnement|développement|rédaction|animation|responsable|chargée?|en charge|management|support|management)\b/i;

  // nom d'action -> participe du verbe (proposé seulement si le verbe est dans la liste)
  const VERBE_DU_NOM = { gestion: 'Géré', creation: 'Créé', conception: 'Conçu', organisation: 'Organisé', elaboration: 'Élaboré', analyse: 'Analysé',
    developpement: 'Développé', redaction: 'Rédigé', animation: 'Animé', accompagnement: 'Accompagné', suivi: 'Suivi', realisation: 'Réalisé',
    mise: 'Mis en place', aide: 'Aidé', management: 'Managé' };
  // Les messages : une phrase, la règle, en clair.
  const MSG = {
    verbe: 'Commence la ligne par un verbe d’action : il dit ce que tu as fait.',
    chiffre: 'Aucun chiffre : si le résultat se compte (personnes, euros, %, délais), écris-le.',
    pronom: 'Pas de « je », « mon », « nous » : la ligne parle déjà de toi.',
    recit: 'Une ligne, une phrase courte : pas de récit en plusieurs phrases.',
    long: 'Trop longue : vise deux lignes au plus, un fait par ligne.',
    court: 'Trop vague : ajoute ce que tu as fait et le résultat.',
    tempsMix: 'Même temps sur toutes les lignes d’une expérience.',
    tempsFini: 'Expérience terminée : verbe au passé.',
    datesFormat: 'Toutes les dates au même format (par exemple « 09/2024 » partout).',
    ordre: 'Le plus récent en premier, dans chaque rubrique.',
    page: 'Un CV d’étudiant tient en une page.',
    dateManquante: 'Une expérience sans date intrigue : ajoute le début et la fin.'
  };

  function controlerPuce(puce, langue, fini) {
    const r = [];
    const txt = String(puce || '').trim();
    if (!txt) return r;
    const lg = langue === 'en' ? 'en' : 'fr';
    const mots = txt.split(/\s+/).filter(Boolean);
    const v = verbeDe(txt, lg);
    if (!v) {
      const nom = lg === 'fr' ? txt.match(NOMS_D_ACTION) : null;
      if (nom) {
        // cite le début réel de la ligne ; propose un verbe seulement s'il est dans la liste
        const debut = txt.split(/\s+/).slice(0, /^(mise|en)$/i.test(nom[1]) ? 3 : 2).join(' ');
        const verbe = VERBE_DU_NOM[bas(nom[1])];
        const connu = verbe && verbeDe(verbe, 'fr');
        r.push({ regle: 'verbe', message: `« ${debut} » commence par un nom : commence la ligne par un verbe d’action${connu ? `, par exemple « ${verbe} »` : ''}.` });
      } else r.push({ regle: 'verbe', message: MSG.verbe });
    }
    if (PRONOMS[lg].test(txt)) r.push({ regle: 'pronom', message: MSG.pronom });
    if (!/\d/.test(txt) && !NOMBRES_MOTS.test(txt)) r.push({ regle: 'chiffre', message: MSG.chiffre, niveau: 'conseil' });
    if ((txt.match(/[.!?](\s+|$)/g) || []).length >= 2 || /[.!?]\s+\p{Lu}/u.test(txt)) r.push({ regle: 'recit', message: MSG.recit });
    if (mots.length > 30 || txt.length > 200) r.push({ regle: 'long', message: MSG.long });
    else if (mots.length < 4) r.push({ regle: 'court', message: MSG.court });
    if (lg === 'en' && v && fini && v.forme === 'present') r.push({ regle: 'temps', message: MSG.tempsFini });
    if (lg === 'fr' && v && fini && v.forme === 'present') r.push({ regle: 'temps', message: MSG.tempsFini });
    return r;
  }

  const DATEES = new Set(['experience', 'formation', 'libre']);

  // cv : { langue, sections:[{id,type,titre,entrees:[{titre,organisation,lieu,debut,fin,puces:[]}]}] }
  function controlerCV(cv, opts) {
    const langue = (cv && cv.langue) === 'en' ? 'en' : 'fr';
    const remarques = [];
    const formats = new Map();
    for (const s of (cv.sections || [])) {
      if (!DATEES.has(s.type)) continue;
      const cles = [];
      (s.entrees || []).forEach((e, ei) => {
        const d = lireDate(e.debut), f = lireDate(e.fin);
        for (const x of [d, f]) if (x && x.format !== 'present') {
          if (!formats.has(x.format)) formats.set(x.format, { section: s.id, entree: ei });
        }
        if (s.type === 'experience' && !e.debut && !e.fin) remarques.push({ regle: 'date', message: MSG.dateManquante, section: s.id, entree: ei, champ: 'debut' });
        const fini = !(f && f.format === 'present');
        const formes = [];
        (e.puces || []).forEach((p, pi) => {
          // en formation, une ligne décrit un contenu (cours, mémoire) : seules les règles de forme s'appliquent
          for (const x of controlerPuce(p, langue, fini && (d || f))) {
            if (s.type === 'formation' && !['pronom', 'recit', 'long'].includes(x.regle)) continue;
            remarques.push(Object.assign(x, { section: s.id, entree: ei, puce: pi }));
          }
          if (s.type === 'formation') return;
          const v = verbeDe(p, langue);
          if (v) formes.push({ forme: v.forme, pi });
        });
        // temps cohérent : la forme minoritaire est signalée
        const compte = {};
        formes.forEach(x => { compte[x.forme] = (compte[x.forme] || 0) + 1; });
        const kinds = Object.keys(compte);
        if (kinds.length > 1) {
          const maj = kinds.sort((a, b) => compte[b] - compte[a])[0];
          formes.filter(x => x.forme !== maj).forEach(x => {
            if (!remarques.some(r => r.regle === 'temps' && r.section === s.id && r.entree === ei && r.puce === x.pi))
              remarques.push({ regle: 'temps', message: MSG.tempsMix, section: s.id, entree: ei, puce: x.pi });
          });
        }
        const fin = f && f.valeur != null ? f.valeur : (d && d.valeur != null ? d.valeur : null);
        const deb = d && d.valeur != null ? d.valeur : fin;
        if (fin != null) cles.push({ ei, fin, deb });
      });
      for (let i = 1; i < cles.length; i++) {
        const a = cles[i - 1], b = cles[i];
        if (b.fin > a.fin || (b.fin === a.fin && b.deb > a.deb)) {
          remarques.push({ regle: 'ordre', message: MSG.ordre, section: s.id, entree: b.ei, champ: 'debut' });
        }
      }
    }
    if (formats.size > 1) {
      const [, ou] = [...formats.entries()][1];
      remarques.push({ regle: 'dates', message: MSG.datesFormat + ' Formats vus : ' + [...formats.keys()].join(', ') + '.', section: ou.section, entree: ou.entree, champ: 'debut' });
    }
    if (opts && opts.pages > 1) remarques.push({ regle: 'page', message: MSG.page + ' Il en fait ' + opts.pages + '.' });
    return remarques;
  }

  // ---------- La porte de vérité ----------
  const OUTILS = ['python', 'excel', 'sql', 'tableau', 'power bi', 'powerbi', 'figma', 'canva', 'sap', 'salesforce', 'hubspot', 'google analytics', 'photoshop', 'illustrator', 'indesign', 'wordpress', 'notion', 'jira', 'javascript', 'java', 'react', 'matlab', 'sas', 'stata', 'looker', 'shopify', 'meta ads', 'google ads', 'premiere', 'after effects', 'autocad', 'solidworks', 'vba', 'git', 'docker', 'airtable', 'zapier', 'mailchimp', 'semrush', 'pipedrive', 'sage', 'cegid', 'quickbooks'];
  const MOTS_COURANTS = new Set(('madame monsieur mesdames messieurs je j mon ma mes nous vous votre vos le la les un une des de du et ou en au aux dans pour par sur avec sans ce cette ces il elle ils elles on ' +
    'janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre lundi mardi mercredi jeudi vendredi samedi dimanche ' +
    'dear sir madam i my we our the a an and or in for with of to at on this that these mr mrs ms dr objet subject cordialement sincerely regards ' +
    'cv lettre motivation stage alternance cdi cdd vie').split(/\s+/));
  const SUPERLATIFS = /\b(exceptionnel\w*|extraordinaire\w*|unique\w*|parfait\w*|extr[eê]mement|incroyable\w*|remarquable\w*|id[ée]al\w*|exceptional\w*|extraordinary|perfect\w*|extremely|incredibl\w*|remarkabl\w*|ideal\w*|outstanding|passionn[ée]e?)\b/i;

  function normNombre(s) { return String(s).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'); }
  function nombresDe(texte) {
    return (String(texte || '').match(/\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?/g) || []).map(x => normNombre(x).replace(/\.$/, '')).filter(Boolean);
  }
  function decouperPhrases(texte) {
    const out = [];
    String(texte || '').split(/\n+/).forEach(par => {
      const p = par.trim();
      if (!p) return;
      // coupe après . ! ? suivis d'une majuscule ; garde les abréviations courtes et les décimales
      const parts = p.split(/(?<=[.!?…])\s+(?=[\p{Lu}«"“])/u);
      parts.forEach(x => { if (x.trim()) out.push(x.trim()); });
    });
    return out;
  }
  function nomsPropresDe(phrase) {
    const noms = [];
    const re = /[\p{L}\d][\p{L}\d&’'.-]*/gu;
    let m, i = 0;
    while ((m = re.exec(phrase))) {
      const w = m[0].replace(/[.’'-]+$/, '');
      const debut = i === 0 || /[:;«"(]\s*$/.test(phrase.slice(0, m.index));
      i++;
      if (debut) continue;
      if (/^\p{Lu}/u.test(w) && !MOTS_COURANTS.has(bas(w))) noms.push(w);
    }
    return noms;
  }

  // lettre : texte du corps ; cvTexte : tout le texte du CV ; contexte : { entreprise, destinataire, offre, poste }
  function porteVerite(lettre, cvTexte, contexte) {
    const ctx = contexte || {};
    const cvB = bas(cvTexte);
    const cvNombres = new Set(nombresDe(cvTexte));
    const autorises = bas([ctx.entreprise, ctx.destinataire, ctx.offre, ctx.poste, ctx.ville].join(' '));
    const resultat = [];
    decouperPhrases(lettre).forEach((phrase, index) => {
      const manquants = [];
      for (const n of nombresDe(phrase)) if (!cvNombres.has(n)) manquants.push(n);
      const pb = bas(phrase);
      for (const o of OUTILS) {
        const re = new RegExp('(^|[^a-z])' + o.replace(/ /g, '\\s+') + '([^a-z]|$)');
        if (re.test(pb) && !re.test(cvB)) manquants.push(o);
      }
      for (const nom of nomsPropresDe(phrase)) {
        const k = bas(nom);
        if (k.length < 2 || /^\d/.test(k)) continue;
        if (cvB.includes(k) || autorises.includes(k)) continue;
        if (!manquants.some(x => bas(x) === k)) manquants.push(nom);
      }
      const ton = SUPERLATIFS.test(phrase) ? (phrase.match(SUPERLATIFS) || [])[0] : null;
      resultat.push({ index, phrase, manquants, appuyee: manquants.length === 0, ton });
    });
    return resultat;
  }

  // Le texte complet d'un CV, pour la porte de vérité et pour Claude
  function texteDuCV(cv) {
    const id = cv.identite || {};
    const l = [[id.prenom, id.nom].filter(Boolean).join(' '), id.titre, id.ville, id.email, id.telephone, id.lien];
    for (const s of (cv.sections || [])) {
      l.push(s.titre);
      for (const e of (s.entrees || [])) {
        l.push([e.titre, e.organisation, e.lieu, e.debut, e.fin, e.libelle, e.valeur].filter(Boolean).join(' | '));
        for (const p of (e.puces || [])) l.push(p);
      }
    }
    return l.filter(Boolean).join('\n');
  }

  // La réécriture d'une puce ne doit ajouter aucun chiffre absent du CV
  function chiffresAjoutes(reecriture, cvTexte) {
    const cv = new Set(nombresDe(cvTexte));
    return nombresDe(reecriture).filter(n => !cv.has(n));
  }

  function participeFr(inf) {
    const irr = IRREGULIERS_FR[inf];
    if (irr) return irr[0];
    if (inf.endsWith('er')) return inf.slice(0, -2) + 'é';
    if (inf.endsWith('ir')) return inf.slice(0, -2) + 'i';
    if (inf.endsWith('re')) return inf.slice(0, -2) + 'u';
    return inf;
  }

  const api = { participeFr, VERBES_FR, VERBES_EN, INDEX, verbeDe, lireDate, controlerPuce, controlerCV, porteVerite, texteDuCV, chiffresAjoutes, decouperPhrases, MSG, bas };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Regles = api;
})(typeof self !== 'undefined' ? self : this);
