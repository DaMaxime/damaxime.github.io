/* Le CV d'exemple : une personne fictive. Aucun nom, aucune école, aucune entreprise réelle n'est visée.
   Deux lignes ont des défauts exprès, pour que la relecture ait quelque chose à montrer. */
(function (root) {
  'use strict';
  const EXEMPLE = {
    langue: 'fr',
    identite: {
      prenom: 'Inès', nom: 'Morel', titre: 'Étudiante en master marketing, cherche une alternance de 12 mois',
      email: 'ines.morel@exemple.fr', telephone: '06 00 00 00 00', ville: 'Lyon', lien: 'exemple.fr/ines-morel'
    },
    sections: [
      { id: 's-form', type: 'formation', titre: 'Formation', entrees: [
        { titre: 'Master Marketing et communication digitale', organisation: 'École de commerce des Brotteaux', lieu: 'Lyon', debut: '09/2025', fin: '06/2027',
          puces: ['Cours suivis : études de marché, marketing de la donnée, droit de la communication'] },
        { titre: 'Licence Économie et gestion, mention bien', organisation: 'Université du Rhône', lieu: 'Lyon', debut: '09/2022', fin: '06/2025',
          puces: ['Mémoire de licence noté 16/20 sur la fidélité client des enseignes de quartier'] }
      ] },
      { id: 's-exp', type: 'experience', titre: 'Expériences', entrees: [
        { titre: 'Assistante marketing (stage)', organisation: 'Maison Verlaine, cosmétiques', lieu: 'Lyon', debut: '04/2025', fin: '08/2025',
          puces: [
            'Piloté le calendrier éditorial de 3 réseaux sociaux, 60 publications en 5 mois',
            'Analysé les ventes de 14 boutiques et proposé 2 offres saisonnières reprises par la direction',
            'Participation à l’organisation du salon des fournisseurs'
          ] },
        { titre: 'Vendeuse (emploi étudiant)', organisation: 'Librairie Les Pentes', lieu: 'Lyon', debut: '09/2023', fin: '03/2025',
          puces: [
            'Conseillé 40 clients par samedi et tenu la caisse en autonomie',
            'Créé une vitrine mensuelle sur les auteurs locaux'
          ] }
      ] },
      { id: 's-asso', type: 'libre', titre: 'Engagement', entrees: [
        { titre: 'Trésorière', organisation: 'Bureau des arts de l’université', lieu: 'Lyon', debut: '09/2023', fin: '06/2024',
          puces: ['Géré un budget de 8 000 € et négocié 3 partenariats avec des lieux culturels'] }
      ] },
      { id: 's-comp', type: 'competences', titre: 'Compétences', entrees: [
        { libelle: 'Outils', valeur: 'Excel (tableaux croisés), Canva, Google Analytics, Notion' },
        { libelle: 'Méthodes', valeur: 'Études de marché, calendrier éditorial, tableaux de bord' }
      ] },
      { id: 's-lang', type: 'langues', titre: 'Langues', entrees: [
        { libelle: 'Anglais', valeur: 'courant (C1)' }, { libelle: 'Espagnol', valeur: 'intermédiaire (B1)' }
      ] },
      { id: 's-int', type: 'interets', titre: 'Centres d’intérêt', entrees: [
        { libelle: '', valeur: 'Course à pied (semi-marathon de Lyon 2025), photographie argentique, bénévolat en épicerie solidaire' }
      ] }
    ]
  };
  const OFFRE_EXEMPLE = 'Alternance Chargé(e) de marketing digital, 12 mois, Lyon.\nVous animerez nos réseaux sociaux, suivrez les ventes de nos boutiques et préparerez nos opérations saisonnières. Vous maîtrisez Excel et Canva. Un premier stage en marketing est un plus.';
  const api = { EXEMPLE, OFFRE_EXEMPLE };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Exemple = api;
})(typeof self !== 'undefined' ? self : this);
