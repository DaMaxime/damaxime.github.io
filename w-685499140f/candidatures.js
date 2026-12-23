/* Wekepia, site V3 : le suivi des candidatures, en code pur (aucun accès à la page, aucun modèle).
   Chargé par la page (window.Candidatures) et par les tests Node (module.exports).
   Les statuts suivent l'ordre du brief ; leur correspondance avec la table `applications` du serveur
   (backend.py, application_lib/tracking.py) est dans VERS_SERVEUR et dans CONTRAT-DONNEES.md. */
(function (root) {
  'use strict';

  const STATUTS = [
    ['reperee', 'repérée'], ['preparation', 'en préparation'], ['prete', 'prête'], ['envoyee', 'envoyée'],
    ['reponse', 'réponse reçue'], ['entretien', 'entretien'], ['refusee', 'refusée'], ['acceptee', 'acceptée']
  ];
  const LIBELLE = Object.fromEntries(STATUTS);
  const RANG = Object.fromEntries(STATUTS.map(([k], i) => [k, i]));
  // page -> applications.status (et application_drafts.status quand un dossier existe)
  const VERS_SERVEUR = {
    reperee: { applications: 'shortlisted' }, preparation: { applications: 'applying', drafts: 'preparing' },
    prete: { applications: 'applying', drafts: 'ready' }, envoyee: { applications: 'applied', drafts: 'submitted' },
    reponse: { applications: 'applied', signal: true }, entretien: { applications: 'interviewing' },
    refusee: { applications: 'rejected' }, acceptee: { applications: 'offer' }
  };
  // applications.status -> page (lecture d'un état écrit par le serveur)
  const DEPUIS_SERVEUR = { suggested: 'reperee', shortlisted: 'reperee', applying: 'preparation', applied: 'envoyee', interviewing: 'entretien', rejected: 'refusee', offer: 'acceptee' };
  const DELAI_RELANCE = 10;

  const pad = n => String(n).padStart(2, '0');
  function jourLocal(d) { d = d || new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function versDate(iso) { const [a, m, j] = String(iso || '').split('-').map(Number); return a ? new Date(a, (m || 1) - 1, j || 1) : null; }
  function ecart(isoA, isoB) { const a = versDate(isoA), b = versDate(isoB); return a && b ? Math.round((b - a) / 86400000) : null; }
  function decaler(iso, jours) { const d = versDate(iso); d.setDate(d.getDate() + jours); return jourLocal(d); }

  function nouvelle(champs, aujourdhui) {
    const jour = aujourdhui || jourLocal();
    const c = Object.assign({ id: 'c-' + Math.random().toString(36).slice(2, 9), entreprise: '', poste: '', lieu: '', lien: '', dateOffre: '', offre: '',
      statut: 'reperee', historique: [], cv: null, lettre: null, note: '', prochaine: { action: '', date: '' } }, champs || {});
    if (!RANG.hasOwnProperty(c.statut)) c.statut = 'reperee';
    if (!c.historique.length) c.historique = [{ statut: c.statut, date: jour }];
    return c;
  }

  // Le candidat change le statut ; chaque changement garde sa date. Rien d'autre ne l'appelle.
  function changerStatut(c, statut, aujourdhui) {
    if (!RANG.hasOwnProperty(statut)) throw new Error('statut inconnu : ' + statut);
    if (c.statut === statut) return c;
    c.statut = statut;
    c.historique = (c.historique || []).concat([{ statut, date: aujourdhui || jourLocal() }]);
    return c;
  }
  const depuis = c => { const h = c.historique || []; return h.length ? h[h.length - 1].date : ''; };

  // Le rappel en tête de l'espace : envoyées depuis plus de 10 jours sans réponse, et prochaines actions dues.
  function rappels(liste, aujourdhui) {
    const jour = aujourdhui || jourLocal();
    const out = [];
    for (const c of liste || []) {
      if (c.statut === 'envoyee') {
        const j = ecart(depuis(c), jour);
        if (j != null && j > DELAI_RELANCE) out.push({ type: 'relance', id: c.id, jours: j, texte: `${c.entreprise} : envoyée il y a ${j} jours, sans réponse.` });
      }
      const p = c.prochaine || {};
      if (p.action && p.date && !['refusee', 'acceptee'].includes(c.statut) && ecart(p.date, jour) >= 0) {
        const j = ecart(p.date, jour);
        out.push({ type: 'action', id: c.id, jours: j, texte: `${c.entreprise} : ${p.action}${j === 0 ? ", aujourd'hui" : `, prévue il y a ${j} jour${j > 1 ? 's' : ''}`}.` });
      }
    }
    return out.sort((a, b) => b.jours - a.jours);
  }

  function trier(liste, cle, sens) {
    const s = sens === 'asc' ? 1 : -1;
    const v = {
      maj: c => depuis(c), offre: c => c.dateOffre || '', statut: c => RANG[c.statut], entreprise: c => (c.entreprise || '').toLowerCase()
    }[cle] || (c => depuis(c));
    return liste.slice().sort((a, b) => {
      const x = v(a), y = v(b);
      if (x === y) return depuis(b).localeCompare(depuis(a));
      return (x > y ? 1 : -1) * (cle === 'entreprise' || cle === 'statut' ? -s : s);
    });
  }
  function parStatut(liste) { return STATUTS.map(([k, l]) => ({ statut: k, libelle: l, items: liste.filter(c => c.statut === k) })); }

  // « Écrire la lettre » : les champs de l'atelier lettres, depuis une candidature
  function lettreDepuis(c, lettreActuelle) {
    const L = Object.assign({}, lettreActuelle || {});
    L.entreprise = c.entreprise || ''; L.poste = c.poste || ''; L.offre = c.offre || '';
    L.objet = ''; L.salutation = '';
    if (L.entreprise !== (lettreActuelle || {}).entreprise) { L.destinataire = ''; L.fonction = ''; L.corps = ''; }
    L.candidature = c.id;
    return L;
  }
  // « Ajouter à mes candidatures » depuis l'atelier lettres
  function depuisLettre(L, liste, aujourdhui) {
    const jour = aujourdhui || jourLocal();
    const deja = (liste || []).find(c => (L.candidature && c.id === L.candidature) || (c.entreprise.trim().toLowerCase() === String(L.entreprise || '').trim().toLowerCase() && c.poste.trim().toLowerCase() === String(L.poste || '').trim().toLowerCase()));
    const lettre = { date: jour, entreprise: L.entreprise || '', objet: L.objet || '', corps: L.corps || '' };
    if (deja) { deja.lettre = lettre; if (!deja.offre && L.offre) deja.offre = L.offre; return { candidature: deja, nouvelle: false }; }
    const c = nouvelle({ entreprise: L.entreprise || '', poste: L.poste || '', offre: L.offre || '', statut: 'preparation', lettre }, jour);
    return { candidature: c, nouvelle: true };
  }

  // Les 4 candidatures fictives de l'exemple, datées par rapport au jour de la première visite
  function exemple(aujourdhui) {
    const j = aujourdhui || jourLocal(), d = n => decaler(j, -n);
    const h = (...pas) => pas.map(([statut, n]) => ({ statut, date: d(n) }));
    return [
      nouvelle({ id: 'c-valmont', entreprise: 'Fromagerie Valmont', poste: 'Chargée de marketing digital en alternance', lieu: 'Lyon', lien: 'https://exemple.fr/offres/valmont-marketing', dateOffre: d(6),
        offre: 'Alternance Chargé(e) de marketing digital, 12 mois, Lyon.\nVous animerez nos réseaux sociaux, suivrez les ventes de nos boutiques et préparerez nos opérations saisonnières. Vous maîtrisez Excel et Canva. Un premier stage en marketing est un plus.',
        statut: 'preparation', historique: h(['reperee', 5], ['preparation', 2]), note: 'Offre vue sur le site de l’entreprise.', prochaine: { action: 'Relire la lettre', date: j } }, j),
      nouvelle({ id: 'c-brume', entreprise: 'Atelier Brume', poste: 'Assistante communication en alternance', lieu: 'Lyon', lien: 'https://exemple.fr/offres/brume-communication', dateOffre: d(25),
        statut: 'envoyee', historique: h(['reperee', 22], ['prete', 16], ['envoyee', 14]), note: 'Envoyée par le formulaire du site.', prochaine: { action: '', date: '' } }, j),
      nouvelle({ id: 'c-sorbier', entreprise: 'Coopérative Sorbier', poste: 'Chargée de projet événementiel en alternance', lieu: 'Villeurbanne', lien: '', dateOffre: d(30),
        statut: 'entretien', historique: h(['reperee', 28], ['envoyee', 24], ['reponse', 9], ['entretien', 9]), note: 'Entretien avec la responsable des événements.', prochaine: { action: 'Préparer l’entretien', date: d(-3) } }, j),
      nouvelle({ id: 'c-tissier', entreprise: 'Maison Tissier', poste: 'Alternance marketing produit', lieu: 'Paris', lien: 'https://exemple.fr/offres/tissier-produit', dateOffre: d(40),
        statut: 'refusee', historique: h(['reperee', 38], ['envoyee', 35], ['refusee', 20]), note: 'Réponse : le poste est pourvu.', prochaine: { action: '', date: '' } }, j)
    ];
  }

  const api = { STATUTS, LIBELLE, RANG, VERS_SERVEUR, DEPUIS_SERVEUR, DELAI_RELANCE, jourLocal, ecart, decaler, nouvelle, changerStatut, depuis, rappels, trier, parStatut, lettreDepuis, depuisLettre, exemple };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Candidatures = api;
})(typeof self !== 'undefined' ? self : this);
