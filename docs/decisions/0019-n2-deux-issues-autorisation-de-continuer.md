# 0019 — Le N+2 a deux issues : Confirmé avec autorisation de continuer, ou Préconfirmé à reconfirmer

- **Date** : 2026-11-30
- **Statut** : accepté (décisions du PO du 30/11/2026). Mise en œuvre :
  - 192 : statut 6 « Préconfirmé », colonnes `autorisation_poursuite_le` et
    `autorisation_poursuite_par`, contrainte
    `investissements_confirme_avec_autorisation` (un projet Confirmé porte son
    autorisation) ; backfill des projets confirmés et réalisés ;
  - front : `etat.ts` (schéma, stades, barre), `schema-capex.tsx` (quatre
    issues au N+2), `investissement-detail.tsx` (gestes), `mutations.ts`.

## Contexte

Le cycle de validation d'un investissement a deux niveaux : le N+1 (prévalidation,
ADR implicite de la 150) puis le N+2 (confirmation). Jusqu'ici, le N+2 ne disait
qu'une chose : « c'est accordé ». Or le N+2 peut accorder BEAUCOUP plus : toute
autorité pour signer et valider les devis d'un même projet, y compris quand un
imprévu (casse, panne) l'oblige à dépenser sans attendre un nouvel accord. Il peut
aussi n'accorder qu'un principe, la dépense devant être revalidée avant d'être
engagée.

Le cas qui a fait naître la règle : un achat de matériel dont on sait qu'il
pourra servir en cas de casse ou de panne. Si le N+2 a donné son autorisation de
continuer, la dépense se fait sans nouveau passage ; sinon elle repasse devant lui.

## Décision

1. **Deux issues au N+2**, à partir du Prévalidé :
   - **Confirmé avec autorisation de continuer** (statut 2) : accord définitif
     du projet. La date et l'auteur de l'autorisation sont enregistrés. Les
     devis peuvent être signés et validés sans revenir vers le N+2.
   - **Préconfirmé avec demande de reconfirmation** (statut 6, nouveau) : le N+2
     dit oui sur le principe ; la dépense doit être reconfirmée avant d'être
     engagée. Ce n'est pas une confirmation : le projet ne compte pas dans le
     « validé » des totaux.
2. **Passage de l'un à l'autre** :
   - Préconfirmé → Confirmé : reconfirmation, qui donne l'autorisation ;
   - Confirmé → Préconfirmé : **retrait** de l'autorisation (le N+2 revient
     sur son accord). L'autorisation est remise à vide ; le journal des
     décisions garde la trace du changement de statut.
3. **Règle en base** : un projet au statut Confirmé doit porter son autorisation.
   Le front écrit le statut et l'autorisation dans la même mise à jour ; la
   contrainte refuse un Confirmé sans autorisation.
4. **Réalisé** reste réservé aux projets confirmés (avec autorisation). Rouvrir
   un Réalisé le ramène à Confirmé, avec son autorisation d'origine.
5. **Report depuis le N+2** : l'an prochain, le projet reste prévalidé (choix
   inchangé depuis la 150). Un préconfirmé reporté repart donc en Prévalidé.

## Conséquences

- Le schéma de la fiche compte quatre issues au N+2 (Refusé, Préconfirmé,
  Confirmé, Reporter) au lieu de trois ; la barre d'un budget et la couleur d'un
  projet ont une teinte propre au Préconfirmé (orange).
- La date d'autorisation n'est pas encore affichée sur la fiche : elle est en
  base et disponible pour un affichage ultérieur.
- Les projets confirmés ou réalisés avant la 192 reçoivent une autorisation
  datée de leur confirmation (ou, à défaut, de prévalidation / demande) : ce
  sont des accords définitifs.

## Hors périmètre

- Pas de machine à états complète : comme depuis la 138, le statut reste libre
  côté base ; seule l'autorisation est une règle de base.
- Pas de validité dans le temps de l'autorisation (une autorisation reste
  valable jusqu'à son retrait ou l'annulation du projet).
