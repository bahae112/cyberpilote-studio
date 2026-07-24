import type {StructureResolver} from 'sanity/structure'

/**
 * Organise le menu du Studio :
 * - "Modules" liste les 4 modules (GNSS, ACARS_CPDLC, Ingénierie sociale, EFB)
 * - "Parties" liste toutes les parties, réutilisables/éditables indépendamment
 * L'encadrant clique sur un module -> voit son contenu -> clique sur une
 * partie -> édite le contenu et les exercices directement.
 */
export const deskStructure: StructureResolver = (S) =>
  S.list()
    .title('CyberPilote')
    .items([
      S.listItem()
        .title('📚 Modules de formation')
        .child(
          S.documentTypeList('module')
            .title('Modules')
            .defaultOrdering([{field: 'ordreModule', direction: 'asc'}])
        ),
      S.listItem()
        .title('📖 Parties (toutes)')
        .child(S.documentTypeList('partie').title('Toutes les parties')),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (item) => !['module', 'partie'].includes(item.getId() || '')
      ),
    ])
