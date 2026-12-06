export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          after: Json | null
          at: string
          before: Json | null
          id: number
          row_pk: string
          table_name: string
          user_id: string | null
          via_client: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          after?: Json | null
          at?: string
          before?: Json | null
          id?: number
          row_pk: string
          table_name: string
          user_id?: string | null
          via_client?: string | null
        }
        Update: {
          action?: string
          after?: Json | null
          at?: string
          before?: Json | null
          id?: number
          row_pk?: string
          table_name?: string
          user_id?: string | null
          via_client?: string | null
        }
        Relationships: []
      }
      batiments: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          miniature_id: string | null
          nom: string
          site_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom: string
          site_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom?: string
          site_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "batiments_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batiments_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batiments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batiments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "batiments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      categories: {
        Row: {
          copie_depuis_id: string | null
          created_at: string
          description: string | null
          est_actif: boolean
          id: string
          image_path: string | null
          miniature_id: string | null
          modele_equipement_id: string | null
          nom: string
          ordre: number
          parent_id: string | null
          scope: Database["public"]["Enums"]["categorie_scope"]
          site_id: string | null
          specifications: Json | null
          updated_at: string
          valeur_principale: string | null
          valeur_secondaire: string | null
          valeur_tertiaire: string | null
        }
        ComputedFields: never
        Insert: {
          copie_depuis_id?: string | null
          created_at?: string
          description?: string | null
          est_actif?: boolean
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          modele_equipement_id?: string | null
          nom: string
          ordre?: number
          parent_id?: string | null
          scope?: Database["public"]["Enums"]["categorie_scope"]
          site_id?: string | null
          specifications?: Json | null
          updated_at?: string
          valeur_principale?: string | null
          valeur_secondaire?: string | null
          valeur_tertiaire?: string | null
        }
        Update: {
          copie_depuis_id?: string | null
          created_at?: string
          description?: string | null
          est_actif?: boolean
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          modele_equipement_id?: string | null
          nom?: string
          ordre?: number
          parent_id?: string | null
          scope?: Database["public"]["Enums"]["categorie_scope"]
          site_id?: string | null
          specifications?: Json | null
          updated_at?: string
          valeur_principale?: string | null
          valeur_secondaire?: string | null
          valeur_tertiaire?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_copie_depuis_id_fkey"
            columns: ["copie_depuis_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_modele_equipement_id_fkey"
            columns: ["modele_equipement_id"]
            isOneToOne: false
            referencedRelation: "modeles_equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "categories_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      chambres_etat: {
        Row: {
          accessible: boolean | null
          apres_midi: string
          arrivee_heure: string | null
          brut: NonNullable<Json>
          depart_heure: string | null
          early: boolean
          etat_acces: string
          hors_service_jusqu_au: string | null
          late: boolean
          local_id: string
          matin: string
          menage: string | null
          numero_pms: string
          pickup: boolean
          pms_le: string
          site_id: string
        }
        ComputedFields: never
        Insert: {
          accessible?: boolean | null
          apres_midi: string
          arrivee_heure?: string | null
          brut?: NonNullable<Json>
          depart_heure?: string | null
          early?: boolean
          etat_acces: string
          hors_service_jusqu_au?: string | null
          late?: boolean
          local_id: string
          matin: string
          menage?: string | null
          numero_pms: string
          pickup?: boolean
          pms_le: string
          site_id: string
        }
        Update: {
          accessible?: boolean | null
          apres_midi?: string
          arrivee_heure?: string | null
          brut?: NonNullable<Json>
          depart_heure?: string | null
          early?: boolean
          etat_acces?: string
          hors_service_jusqu_au?: string | null
          late?: boolean
          local_id?: string
          matin?: string
          menage?: string | null
          numero_pms?: string
          pickup?: boolean
          pms_le?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chambres_etat_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: true
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chambres_etat_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: true
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
          {
            foreignKeyName: "chambres_etat_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chambres_etat_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "chambres_etat_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      contrats: {
        Row: {
          commentaires: string | null
          contrat_parent_id: string | null
          created_at: string
          date_debut: string
          date_fin: string | null
          date_notification: string | null
          date_resiliation: string | null
          date_signature: string | null
          delai_preavis_jours: number
          duree_cycle_mois: number | null
          est_archive: boolean
          fenetre_resiliation_jours: number | null
          id: string
          objet_avenant: string | null
          prestataire_id: string
          reference: string
          site_id: string
          type_contrat_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commentaires?: string | null
          contrat_parent_id?: string | null
          created_at?: string
          date_debut: string
          date_fin?: string | null
          date_notification?: string | null
          date_resiliation?: string | null
          date_signature?: string | null
          delai_preavis_jours?: number
          duree_cycle_mois?: number | null
          est_archive?: boolean
          fenetre_resiliation_jours?: number | null
          id?: string
          objet_avenant?: string | null
          prestataire_id: string
          reference: string
          site_id: string
          type_contrat_id: number
          updated_at?: string
        }
        Update: {
          commentaires?: string | null
          contrat_parent_id?: string | null
          created_at?: string
          date_debut?: string
          date_fin?: string | null
          date_notification?: string | null
          date_resiliation?: string | null
          date_signature?: string | null
          delai_preavis_jours?: number
          duree_cycle_mois?: number | null
          est_archive?: boolean
          fenetre_resiliation_jours?: number | null
          id?: string
          objet_avenant?: string | null
          prestataire_id?: string
          reference?: string
          site_id?: string
          type_contrat_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contrats_contrat_parent_id_fkey"
            columns: ["contrat_parent_id"]
            isOneToOne: false
            referencedRelation: "contrats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contrats_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contrats_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contrats_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "contrats_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "contrats_type_contrat_id_fkey"
            columns: ["type_contrat_id"]
            isOneToOne: false
            referencedRelation: "types_contrats"
            referencedColumns: ["id"]
          },
        ]
      }
      contrats_gammes: {
        Row: {
          commentaire: string | null
          contrat_id: string
          created_at: string
          gamme_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          contrat_id: string
          created_at?: string
          gamme_id: string
        }
        Update: {
          commentaire?: string | null
          contrat_id?: string
          created_at?: string
          gamme_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contrats_gammes_contrat_id_fkey"
            columns: ["contrat_id"]
            isOneToOne: false
            referencedRelation: "contrats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contrats_gammes_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
        ]
      }
      demandes_intervention: {
        Row: {
          constat: string
          created_at: string
          created_by: string
          date_constat: string
          date_resolution: string | null
          description_resolution: string | null
          id: string
          resolved_by: string | null
          site_id: string
          statut_di_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          constat: string
          created_at?: string
          created_by: string
          date_constat?: string
          date_resolution?: string | null
          description_resolution?: string | null
          id?: string
          resolved_by?: string | null
          site_id: string
          statut_di_id?: number
          updated_at?: string
        }
        Update: {
          constat?: string
          created_at?: string
          created_by?: string
          date_constat?: string
          date_resolution?: string | null
          description_resolution?: string | null
          id?: string
          resolved_by?: string | null
          site_id?: string
          statut_di_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "demandes_intervention_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_intervention_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_intervention_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_intervention_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "demandes_intervention_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "demandes_intervention_statut_di_id_fkey"
            columns: ["statut_di_id"]
            isOneToOne: false
            referencedRelation: "statuts_di"
            referencedColumns: ["id"]
          },
        ]
      }
      di_equipements: {
        Row: {
          created_at: string
          di_id: string
          equipement_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          di_id: string
          equipement_id: string
        }
        Update: {
          created_at?: string
          di_id?: string
          equipement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "di_equipements_di_id_fkey"
            columns: ["di_id"]
            isOneToOne: false
            referencedRelation: "demandes_intervention"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "di_equipements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "di_equipements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
        ]
      }
      di_localisations: {
        Row: {
          created_at: string
          di_id: string
          local_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          di_id: string
          local_id: string
        }
        Update: {
          created_at?: string
          di_id?: string
          local_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "di_localisations_di_id_fkey"
            columns: ["di_id"]
            isOneToOne: false
            referencedRelation: "demandes_intervention"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "di_localisations_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "di_localisations_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
        ]
      }
      dmbook_connexions: {
        Row: {
          base: string
          boite_code: string | null
          carnet: string
          code_demande_le: string | null
          dernier_passage: string | null
          dernier_passage_complet: string | null
          dernier_reveil: string | null
          derniere_connexion: string | null
          etat: string
          maj_le: string
          message: string | null
          regle_le: string | null
          regle_par: string | null
          site_id: string
          verrou_jusqu_a: string | null
        }
        ComputedFields: never
        Insert: {
          base: string
          boite_code?: string | null
          carnet: string
          code_demande_le?: string | null
          dernier_passage?: string | null
          dernier_passage_complet?: string | null
          dernier_reveil?: string | null
          derniere_connexion?: string | null
          etat?: string
          maj_le?: string
          message?: string | null
          regle_le?: string | null
          regle_par?: string | null
          site_id: string
          verrou_jusqu_a?: string | null
        }
        Update: {
          base?: string
          boite_code?: string | null
          carnet?: string
          code_demande_le?: string | null
          dernier_passage?: string | null
          dernier_passage_complet?: string | null
          dernier_reveil?: string | null
          derniere_connexion?: string | null
          etat?: string
          maj_le?: string
          message?: string | null
          regle_le?: string | null
          regle_par?: string | null
          site_id?: string
          verrou_jusqu_a?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dmbook_connexions_regle_par_fkey"
            columns: ["regle_par"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dmbook_connexions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dmbook_connexions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "dmbook_connexions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      dmbook_file: {
        Row: {
          action: string
          cree_le: string
          di_id: string | null
          dmbook_id: string | null
          erreur: string | null
          fait_le: string | null
          id: number
          issue: string | null
          site_id: string | null
          tentatives: number
        }
        ComputedFields: never
        Insert: {
          action: string
          cree_le?: string
          di_id?: string | null
          dmbook_id?: string | null
          erreur?: string | null
          fait_le?: string | null
          id?: never
          issue?: string | null
          site_id?: string | null
          tentatives?: number
        }
        Update: {
          action?: string
          cree_le?: string
          di_id?: string | null
          dmbook_id?: string | null
          erreur?: string | null
          fait_le?: string | null
          id?: never
          issue?: string | null
          site_id?: string | null
          tentatives?: number
        }
        Relationships: [
          {
            foreignKeyName: "dmbook_file_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dmbook_file_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "dmbook_file_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      dmbook_liens: {
        Row: {
          auteur: string | null
          dedale_empreinte: string | null
          di_id: string | null
          dmbook_empreinte: string | null
          dmbook_id: string
          dmbook_ts: number | null
          lieu_manuel: boolean
          numero: number | null
          synchro_le: string | null
        }
        ComputedFields: never
        Insert: {
          auteur?: string | null
          dedale_empreinte?: string | null
          di_id?: string | null
          dmbook_empreinte?: string | null
          dmbook_id: string
          dmbook_ts?: number | null
          lieu_manuel?: boolean
          numero?: number | null
          synchro_le?: string | null
        }
        Update: {
          auteur?: string | null
          dedale_empreinte?: string | null
          di_id?: string | null
          dmbook_empreinte?: string | null
          dmbook_id?: string
          dmbook_ts?: number | null
          lieu_manuel?: boolean
          numero?: number | null
          synchro_le?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dmbook_liens_di_id_fkey"
            columns: ["di_id"]
            isOneToOne: true
            referencedRelation: "demandes_intervention"
            referencedColumns: ["id"]
          },
        ]
      }
      document_chapitres: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          nom: string
          ordre: number
          parent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          nom: string
          ordre?: number
          parent_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          nom?: string
          ordre?: number
          parent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_chapitres_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_chapitres_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "document_chapitres"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          chapitre_id: string | null
          hash_sha256: string
          id: string
          mime_type: string
          nom_original: string
          site_id: string | null
          storage_path: string
          taille_octets: number
          type_document_id: number
          uploaded_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          chapitre_id?: string | null
          hash_sha256: string
          id?: string
          mime_type: string
          nom_original: string
          site_id?: string | null
          storage_path: string
          taille_octets: number
          type_document_id: number
          uploaded_at?: string
          uploaded_by: string
        }
        Update: {
          chapitre_id?: string | null
          hash_sha256?: string
          id?: string
          mime_type?: string
          nom_original?: string
          site_id?: string | null
          storage_path?: string
          taille_octets?: number
          type_document_id?: number
          uploaded_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_chapitre_id_fkey"
            columns: ["chapitre_id"]
            isOneToOne: false
            referencedRelation: "document_chapitres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "documents_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "documents_type_document_id_fkey"
            columns: ["type_document_id"]
            isOneToOne: false
            referencedRelation: "types_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_contrats: {
        Row: {
          commentaire: string | null
          contrat_id: string
          created_at: string
          document_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          contrat_id: string
          created_at?: string
          document_id: string
        }
        Update: {
          commentaire?: string | null
          contrat_id?: string
          created_at?: string
          document_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_contrats_contrat_id_fkey"
            columns: ["contrat_id"]
            isOneToOne: false
            referencedRelation: "contrats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_contrats_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_di: {
        Row: {
          commentaire: string | null
          created_at: string
          di_id: string
          document_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          di_id: string
          document_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          di_id?: string
          document_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_di_di_id_fkey"
            columns: ["di_id"]
            isOneToOne: false
            referencedRelation: "demandes_intervention"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_di_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_equipements: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          equipement_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          equipement_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          equipement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_equipements_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_equipements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_equipements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_evenements: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          evenement_id: string
          tache_id: string | null
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          evenement_id: string
          tache_id?: string | null
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          evenement_id?: string
          tache_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_evenements_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_evenements_evenement_id_fkey"
            columns: ["evenement_id"]
            isOneToOne: false
            referencedRelation: "evenements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_evenements_tache_id_fkey"
            columns: ["tache_id"]
            isOneToOne: false
            referencedRelation: "evenements_lieux"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_gammes: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          gamme_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          gamme_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          gamme_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_gammes_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_gammes_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_interventions_travaux: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          tache_id: string | null
          travaux_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          tache_id?: string | null
          travaux_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          tache_id?: string | null
          travaux_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_interventions_travaux_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_interventions_travaux_tache_id_fkey"
            columns: ["tache_id"]
            isOneToOne: false
            referencedRelation: "travaux_taches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_interventions_travaux_travaux_id_fkey"
            columns: ["travaux_id"]
            isOneToOne: false
            referencedRelation: "interventions_travaux"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_investissements: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          investissement_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          investissement_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          investissement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_investissements_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_investissements_investissement_id_fkey"
            columns: ["investissement_id"]
            isOneToOne: false
            referencedRelation: "investissements"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_locaux: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          local_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          local_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          local_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_locaux_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_locaux_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_locaux_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
        ]
      }
      documents_ordres_travail: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          ordre_travail_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          ordre_travail_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          ordre_travail_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_ordres_travail_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_ordres_travail_ordre_travail_id_fkey"
            columns: ["ordre_travail_id"]
            isOneToOne: false
            referencedRelation: "ordres_travail"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_ordres_travail_ordre_travail_id_fkey"
            columns: ["ordre_travail_id"]
            isOneToOne: false
            referencedRelation: "v_ot_documents_manquants"
            referencedColumns: ["id"]
          },
        ]
      }
      documents_prestataires: {
        Row: {
          commentaire: string | null
          created_at: string
          document_id: string
          prestataire_id: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          document_id: string
          prestataire_id: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          document_id?: string
          prestataire_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_prestataires_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_prestataires_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
        ]
      }
      equipements: {
        Row: {
          categorie_id: string
          code_inventaire: string | null
          copie_depuis_modele_id: string | null
          created_at: string
          date_fin_garantie: string | null
          date_mise_en_service: string | null
          id: string
          image_path: string | null
          local_id: string
          lot_deploiement: string | null
          miniature_id: string | null
          specifications: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categorie_id: string
          code_inventaire?: string | null
          copie_depuis_modele_id?: string | null
          created_at?: string
          date_fin_garantie?: string | null
          date_mise_en_service?: string | null
          id?: string
          image_path?: string | null
          local_id: string
          lot_deploiement?: string | null
          miniature_id?: string | null
          specifications?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          categorie_id?: string
          code_inventaire?: string | null
          copie_depuis_modele_id?: string | null
          created_at?: string
          date_fin_garantie?: string | null
          date_mise_en_service?: string | null
          id?: string
          image_path?: string | null
          local_id?: string
          lot_deploiement?: string | null
          miniature_id?: string | null
          specifications?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipements_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_copie_depuis_modele_id_fkey"
            columns: ["copie_depuis_modele_id"]
            isOneToOne: false
            referencedRelation: "modeles_equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
          {
            foreignKeyName: "equipements_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
        ]
      }
      evenements: {
        Row: {
          cloture_by: string | null
          compte_rendu: string | null
          created_at: string
          created_by: string
          date_cloture: string | null
          date_evenement: string
          description: string | null
          equipement_id: string | null
          id: string
          local_id: string | null
          site_id: string
          statut_evenement_id: number
          titre: string
          updated_at: string
          verrouille: boolean
        }
        ComputedFields: never
        Insert: {
          cloture_by?: string | null
          compte_rendu?: string | null
          created_at?: string
          created_by: string
          date_cloture?: string | null
          date_evenement?: string
          description?: string | null
          equipement_id?: string | null
          id?: string
          local_id?: string | null
          site_id: string
          statut_evenement_id?: number
          titre: string
          updated_at?: string
          verrouille?: boolean
        }
        Update: {
          cloture_by?: string | null
          compte_rendu?: string | null
          created_at?: string
          created_by?: string
          date_cloture?: string | null
          date_evenement?: string
          description?: string | null
          equipement_id?: string | null
          id?: string
          local_id?: string | null
          site_id?: string
          statut_evenement_id?: number
          titre?: string
          updated_at?: string
          verrouille?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "evenements_cloture_by_fkey"
            columns: ["cloture_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
          {
            foreignKeyName: "evenements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "evenements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "evenements_statut_evenement_id_fkey"
            columns: ["statut_evenement_id"]
            isOneToOne: false
            referencedRelation: "statuts_evenements"
            referencedColumns: ["id"]
          },
        ]
      }
      evenements_lieux: {
        Row: {
          commentaire: string | null
          created_at: string
          created_by: string | null
          date_tache: string | null
          equipement_id: string | null
          evenement_id: string
          id: string
          libelle: string
          local_id: string | null
          ordre: number
          statut: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          created_by?: string | null
          date_tache?: string | null
          equipement_id?: string | null
          evenement_id: string
          id?: string
          libelle: string
          local_id?: string | null
          ordre?: number
          statut?: string
          updated_at?: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          created_by?: string | null
          date_tache?: string | null
          equipement_id?: string | null
          evenement_id?: string
          id?: string
          libelle?: string
          local_id?: string | null
          ordre?: number
          statut?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evenements_lieux_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_lieux_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_lieux_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_lieux_evenement_id_fkey"
            columns: ["evenement_id"]
            isOneToOne: false
            referencedRelation: "evenements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_lieux_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evenements_lieux_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
        ]
      }
      gamme_modeles: {
        Row: {
          created_at: string
          gamme_id: string
          modele_operation_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gamme_id: string
          modele_operation_id: string
        }
        Update: {
          created_at?: string
          gamme_id?: string
          modele_operation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gamme_modeles_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gamme_modeles_modele_operation_id_fkey"
            columns: ["modele_operation_id"]
            isOneToOne: false
            referencedRelation: "modeles_operations"
            referencedColumns: ["id"]
          },
        ]
      }
      gammes: {
        Row: {
          categorie_id: string
          copie_depuis_id: string | null
          created_at: string
          created_by: string
          description: string | null
          document_requis: boolean
          est_active: boolean
          id: string
          image_path: string | null
          miniature_id: string | null
          nature: Database["public"]["Enums"]["gamme_nature"]
          nom: string
          periodicite_id: number
          prestataire_id: string | null
          repeter_par_equipement: boolean
          site_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categorie_id: string
          copie_depuis_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          document_requis?: boolean
          est_active?: boolean
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nature: Database["public"]["Enums"]["gamme_nature"]
          nom: string
          periodicite_id: number
          prestataire_id?: string | null
          repeter_par_equipement?: boolean
          site_id?: string | null
          updated_at?: string
        }
        Update: {
          categorie_id?: string
          copie_depuis_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          document_requis?: boolean
          est_active?: boolean
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nature?: Database["public"]["Enums"]["gamme_nature"]
          nom?: string
          periodicite_id?: number
          prestataire_id?: string | null
          repeter_par_equipement?: boolean
          site_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gammes_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_copie_depuis_id_fkey"
            columns: ["copie_depuis_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_periodicite_id_fkey"
            columns: ["periodicite_id"]
            isOneToOne: false
            referencedRelation: "periodicites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "gammes_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      gammes_equipements: {
        Row: {
          created_at: string
          equipement_id: string
          gamme_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          equipement_id: string
          gamme_id: string
        }
        Update: {
          created_at?: string
          equipement_id?: string
          gamme_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gammes_equipements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_equipements_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gammes_equipements_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
        ]
      }
      interventions_travaux: {
        Row: {
          cloture_by: string | null
          compte_rendu: string | null
          created_at: string
          created_by: string
          date_demande: string
          date_fin: string | null
          description: string | null
          equipement_id: string | null
          id: string
          local_id: string | null
          site_id: string
          statut_travaux_id: number
          titre: string
          updated_at: string
          verrouille: boolean
        }
        ComputedFields: never
        Insert: {
          cloture_by?: string | null
          compte_rendu?: string | null
          created_at?: string
          created_by: string
          date_demande?: string
          date_fin?: string | null
          description?: string | null
          equipement_id?: string | null
          id?: string
          local_id?: string | null
          site_id: string
          statut_travaux_id?: number
          titre: string
          updated_at?: string
          verrouille?: boolean
        }
        Update: {
          cloture_by?: string | null
          compte_rendu?: string | null
          created_at?: string
          created_by?: string
          date_demande?: string
          date_fin?: string | null
          description?: string | null
          equipement_id?: string | null
          id?: string
          local_id?: string | null
          site_id?: string
          statut_travaux_id?: number
          titre?: string
          updated_at?: string
          verrouille?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "interventions_travaux_cloture_by_fkey"
            columns: ["cloture_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interventions_travaux_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interventions_travaux_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interventions_travaux_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interventions_travaux_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interventions_travaux_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
          {
            foreignKeyName: "interventions_travaux_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "interventions_travaux_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "interventions_travaux_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "interventions_travaux_statut_travaux_id_fkey"
            columns: ["statut_travaux_id"]
            isOneToOne: false
            referencedRelation: "statuts_travaux"
            referencedColumns: ["id"]
          },
        ]
      }
      investissements: {
        Row: {
          annee_budget: number
          arrete_by: string | null
          autorisation_poursuite_le: string | null
          autorisation_poursuite_par: string | null
          bilan: string | null
          cloture_by: string | null
          created_at: string
          created_by: string
          date_arret: string | null
          date_cloture: string | null
          date_demande: string
          date_prevalidation: string | null
          date_validation: string | null
          description: string | null
          id: string
          libelle: string
          motif_arret: string | null
          refus_niveau: number | null
          site_id: string
          statut_capex_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          annee_budget?: number
          arrete_by?: string | null
          autorisation_poursuite_le?: string | null
          autorisation_poursuite_par?: string | null
          bilan?: string | null
          cloture_by?: string | null
          created_at?: string
          created_by: string
          date_arret?: string | null
          date_cloture?: string | null
          date_demande?: string
          date_prevalidation?: string | null
          date_validation?: string | null
          description?: string | null
          id?: string
          libelle: string
          motif_arret?: string | null
          refus_niveau?: number | null
          site_id: string
          statut_capex_id?: number
          updated_at?: string
        }
        Update: {
          annee_budget?: number
          arrete_by?: string | null
          autorisation_poursuite_le?: string | null
          autorisation_poursuite_par?: string | null
          bilan?: string | null
          cloture_by?: string | null
          created_at?: string
          created_by?: string
          date_arret?: string | null
          date_cloture?: string | null
          date_demande?: string
          date_prevalidation?: string | null
          date_validation?: string | null
          description?: string | null
          id?: string
          libelle?: string
          motif_arret?: string | null
          refus_niveau?: number | null
          site_id?: string
          statut_capex_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "investissements_arrete_by_fkey"
            columns: ["arrete_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_autorisation_poursuite_par_fkey"
            columns: ["autorisation_poursuite_par"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_cloture_by_fkey"
            columns: ["cloture_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "investissements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "investissements_statut_capex_id_fkey"
            columns: ["statut_capex_id"]
            isOneToOne: false
            referencedRelation: "statuts_capex"
            referencedColumns: ["id"]
          },
        ]
      }
      investissements_decisions: {
        Row: {
          annee_budget: number | null
          created_at: string
          created_by: string | null
          id: string
          investissement_id: string
          motif: string | null
          statut_capex_id: number
        }
        ComputedFields: never
        Insert: {
          annee_budget?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          investissement_id: string
          motif?: string | null
          statut_capex_id: number
        }
        Update: {
          annee_budget?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          investissement_id?: string
          motif?: string | null
          statut_capex_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "investissements_decisions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_decisions_investissement_id_fkey"
            columns: ["investissement_id"]
            isOneToOne: false
            referencedRelation: "investissements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_decisions_statut_capex_id_fkey"
            columns: ["statut_capex_id"]
            isOneToOne: false
            referencedRelation: "statuts_capex"
            referencedColumns: ["id"]
          },
        ]
      }
      investissements_devis: {
        Row: {
          created_at: string
          document_id: string | null
          fournisseur: string
          id: string
          investissement_id: string
          montant_ht: number
          objet: string | null
          retenu: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id?: string | null
          fournisseur: string
          id?: string
          investissement_id: string
          montant_ht: number
          objet?: string | null
          retenu?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          document_id?: string | null
          fournisseur?: string
          id?: string
          investissement_id?: string
          montant_ht?: number
          objet?: string | null
          retenu?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "investissements_devis_document_id_fkey1"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investissements_devis_investissement_id_fkey"
            columns: ["investissement_id"]
            isOneToOne: false
            referencedRelation: "investissements"
            referencedColumns: ["id"]
          },
        ]
      }
      locaux: {
        Row: {
          accessible_pmr: boolean
          capacite_personnes: number | null
          chauffe_climatise: boolean
          created_at: string
          description: string | null
          hauteur_m: number | null
          id: string
          image_path: string | null
          miniature_id: string | null
          niveau_id: string
          nom: string
          specifications: NonNullable<Json>
          surface_m2: number | null
          type_local_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accessible_pmr?: boolean
          capacite_personnes?: number | null
          chauffe_climatise?: boolean
          created_at?: string
          description?: string | null
          hauteur_m?: number | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          niveau_id: string
          nom: string
          specifications?: NonNullable<Json>
          surface_m2?: number | null
          type_local_id?: number | null
          updated_at?: string
        }
        Update: {
          accessible_pmr?: boolean
          capacite_personnes?: number | null
          chauffe_climatise?: boolean
          created_at?: string
          description?: string | null
          hauteur_m?: number | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          niveau_id?: string
          nom?: string
          specifications?: NonNullable<Json>
          surface_m2?: number | null
          type_local_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "locaux_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locaux_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locaux_niveau_id_fkey"
            columns: ["niveau_id"]
            isOneToOne: false
            referencedRelation: "niveaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locaux_niveau_id_fkey"
            columns: ["niveau_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["niveau_id"]
          },
          {
            foreignKeyName: "locaux_niveau_id_fkey"
            columns: ["niveau_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["niveau_id"]
          },
          {
            foreignKeyName: "locaux_niveau_id_fkey"
            columns: ["niveau_id"]
            isOneToOne: false
            referencedRelation: "v_niveaux_surface"
            referencedColumns: ["niveau_id"]
          },
          {
            foreignKeyName: "locaux_type_local_id_fkey"
            columns: ["type_local_id"]
            isOneToOne: false
            referencedRelation: "types_locaux"
            referencedColumns: ["id"]
          },
        ]
      }
      miniatures: {
        Row: {
          created_at: string
          created_by: string | null
          hash_sha256: string
          id: string
          site_id: string | null
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          hash_sha256: string
          id?: string
          site_id?: string | null
          storage_path: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          hash_sha256?: string
          id?: string
          site_id?: string | null
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "miniatures_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "miniatures_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "miniatures_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "miniatures_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      modeles_di: {
        Row: {
          constat_modele: string
          created_at: string
          created_by: string
          est_actif: boolean
          id: string
          libelle: string
          miniature_id: string | null
          site_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          constat_modele: string
          created_at?: string
          created_by: string
          est_actif?: boolean
          id?: string
          libelle: string
          miniature_id?: string | null
          site_id?: string | null
          updated_at?: string
        }
        Update: {
          constat_modele?: string
          created_at?: string
          created_by?: string
          est_actif?: boolean
          id?: string
          libelle?: string
          miniature_id?: string | null
          site_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "modeles_di_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_di_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_di_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_di_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_di_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "modeles_di_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      modeles_equipements: {
        Row: {
          categorie_id: string
          created_at: string
          created_by: string | null
          description: string | null
          est_actif: boolean
          id: string
          image_path: string | null
          miniature_id: string | null
          nom: string
          site_id: string | null
          specifications: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categorie_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          est_actif?: boolean
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom: string
          site_id?: string | null
          specifications?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          categorie_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          est_actif?: boolean
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom?: string
          site_id?: string | null
          specifications?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "modeles_equipements_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_equipements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_equipements_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_equipements_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_equipements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_equipements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "modeles_equipements_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      modeles_operations: {
        Row: {
          categorie_id: string
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          miniature_id: string | null
          nom: string
          site_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categorie_id: string
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom: string
          site_id?: string | null
          updated_at?: string
        }
        Update: {
          categorie_id?: string
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom?: string
          site_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "modeles_operations_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_operations_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_operations_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_operations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_operations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "modeles_operations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      modeles_operations_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          modele_operation_id: string
          nom: string
          ordre: number
          seuil_maximum: number | null
          seuil_minimum: number | null
          type_operation_id: number
          unite_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          modele_operation_id: string
          nom: string
          ordre?: number
          seuil_maximum?: number | null
          seuil_minimum?: number | null
          type_operation_id: number
          unite_id?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          modele_operation_id?: string
          nom?: string
          ordre?: number
          seuil_maximum?: number | null
          seuil_minimum?: number | null
          type_operation_id?: number
          unite_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "modeles_operations_items_modele_operation_id_fkey"
            columns: ["modele_operation_id"]
            isOneToOne: false
            referencedRelation: "modeles_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_operations_items_type_operation_id_fkey"
            columns: ["type_operation_id"]
            isOneToOne: false
            referencedRelation: "types_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modeles_operations_items_unite_id_fkey"
            columns: ["unite_id"]
            isOneToOne: false
            referencedRelation: "unites"
            referencedColumns: ["id"]
          },
        ]
      }
      niveaux: {
        Row: {
          batiment_id: string
          created_at: string
          description: string | null
          id: string
          image_path: string | null
          miniature_id: string | null
          nom: string
          ordre: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batiment_id: string
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom: string
          ordre?: number
          updated_at?: string
        }
        Update: {
          batiment_id?: string
          created_at?: string
          description?: string | null
          id?: string
          image_path?: string | null
          miniature_id?: string | null
          nom?: string
          ordre?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "batiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "v_batiments_surface"
            referencedColumns: ["batiment_id"]
          },
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["batiment_id"]
          },
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["batiment_id"]
          },
          {
            foreignKeyName: "niveaux_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "niveaux_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
        ]
      }
      observations: {
        Row: {
          commentaire_levee: string | null
          created_at: string
          created_by: string
          date_levee: string | null
          description: string
          document_levee_id: string | null
          echeance: string | null
          equipement_id: string | null
          gravite: Database["public"]["Enums"]["observation_gravite"]
          id: string
          levee_by: string | null
          ot_id: string | null
          site_id: string
          source: Database["public"]["Enums"]["observation_source"]
          statut: Database["public"]["Enums"]["observation_statut"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commentaire_levee?: string | null
          created_at?: string
          created_by: string
          date_levee?: string | null
          description: string
          document_levee_id?: string | null
          echeance?: string | null
          equipement_id?: string | null
          gravite: Database["public"]["Enums"]["observation_gravite"]
          id?: string
          levee_by?: string | null
          ot_id?: string | null
          site_id: string
          source: Database["public"]["Enums"]["observation_source"]
          statut?: Database["public"]["Enums"]["observation_statut"]
          updated_at?: string
        }
        Update: {
          commentaire_levee?: string | null
          created_at?: string
          created_by?: string
          date_levee?: string | null
          description?: string
          document_levee_id?: string | null
          echeance?: string | null
          equipement_id?: string | null
          gravite?: Database["public"]["Enums"]["observation_gravite"]
          id?: string
          levee_by?: string | null
          ot_id?: string | null
          site_id?: string
          source?: Database["public"]["Enums"]["observation_source"]
          statut?: Database["public"]["Enums"]["observation_statut"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "observations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_document_levee_id_fkey"
            columns: ["document_levee_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_levee_by_fkey"
            columns: ["levee_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_ot_id_fkey"
            columns: ["ot_id"]
            isOneToOne: false
            referencedRelation: "ordres_travail"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_ot_id_fkey"
            columns: ["ot_id"]
            isOneToOne: false
            referencedRelation: "v_ot_documents_manquants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "observations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      operations: {
        Row: {
          created_at: string
          description: string | null
          gamme_id: string
          id: string
          nom: string
          ordre: number
          seuil_maximum: number | null
          seuil_minimum: number | null
          type_operation_id: number
          unite_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          gamme_id: string
          id?: string
          nom: string
          ordre?: number
          seuil_maximum?: number | null
          seuil_minimum?: number | null
          type_operation_id: number
          unite_id?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          gamme_id?: string
          id?: string
          nom?: string
          ordre?: number
          seuil_maximum?: number | null
          seuil_minimum?: number | null
          type_operation_id?: number
          unite_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operations_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operations_type_operation_id_fkey"
            columns: ["type_operation_id"]
            isOneToOne: false
            referencedRelation: "types_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operations_unite_id_fkey"
            columns: ["unite_id"]
            isOneToOne: false
            referencedRelation: "unites"
            referencedColumns: ["id"]
          },
        ]
      }
      operations_execution: {
        Row: {
          commentaires: string | null
          created_at: string
          date_execution: string | null
          date_remplacement: string | null
          description: string | null
          equipement_id: string | null
          est_conforme: boolean | null
          executed_by: string | null
          id: string
          index_depose: number | null
          index_pose: number | null
          nom: string
          nom_equipement: string | null
          nom_localisation: string | null
          ordre: number
          ordre_travail_id: string
          seuil_maximum: number | null
          seuil_minimum: number | null
          source_id: string
          source_type: number
          statut: string
          type_operation: string
          unite_est_cumulatif: boolean | null
          unite_nom: string | null
          unite_symbole: string | null
          updated_at: string
          valeur_mesuree: number | null
        }
        ComputedFields: never
        Insert: {
          commentaires?: string | null
          created_at?: string
          date_execution?: string | null
          date_remplacement?: string | null
          description?: string | null
          equipement_id?: string | null
          est_conforme?: boolean | null
          executed_by?: string | null
          id?: string
          index_depose?: number | null
          index_pose?: number | null
          nom: string
          nom_equipement?: string | null
          nom_localisation?: string | null
          ordre?: number
          ordre_travail_id: string
          seuil_maximum?: number | null
          seuil_minimum?: number | null
          source_id: string
          source_type: number
          statut?: string
          type_operation: string
          unite_est_cumulatif?: boolean | null
          unite_nom?: string | null
          unite_symbole?: string | null
          updated_at?: string
          valeur_mesuree?: number | null
        }
        Update: {
          commentaires?: string | null
          created_at?: string
          date_execution?: string | null
          date_remplacement?: string | null
          description?: string | null
          equipement_id?: string | null
          est_conforme?: boolean | null
          executed_by?: string | null
          id?: string
          index_depose?: number | null
          index_pose?: number | null
          nom?: string
          nom_equipement?: string | null
          nom_localisation?: string | null
          ordre?: number
          ordre_travail_id?: string
          seuil_maximum?: number | null
          seuil_minimum?: number | null
          source_id?: string
          source_type?: number
          statut?: string
          type_operation?: string
          unite_est_cumulatif?: boolean | null
          unite_nom?: string | null
          unite_symbole?: string | null
          updated_at?: string
          valeur_mesuree?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "operations_execution_executed_by_fkey"
            columns: ["executed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operations_execution_ordre_travail_id_fkey"
            columns: ["ordre_travail_id"]
            isOneToOne: false
            referencedRelation: "ordres_travail"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operations_execution_ordre_travail_id_fkey"
            columns: ["ordre_travail_id"]
            isOneToOne: false
            referencedRelation: "v_ot_documents_manquants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "operations_execution_statut_fkey"
            columns: ["statut"]
            isOneToOne: false
            referencedRelation: "statuts_operations"
            referencedColumns: ["code"]
          },
        ]
      }
      ordres_travail: {
        Row: {
          closed_by: string | null
          commentaires: string | null
          created_at: string
          created_by: string
          date_cloture: string | null
          date_debut: string | null
          date_prevue: string
          description_gamme: string | null
          gamme_id: string | null
          id: string
          image_path: string | null
          jours_periodicite: number
          libelle_periodicite: string
          miniature_id: string | null
          motif_annulation: string | null
          motif_reouverture: string | null
          nature_gamme: Database["public"]["Enums"]["gamme_nature"]
          nom_categorie: string | null
          nom_equipement: string | null
          nom_gamme: string
          nom_localisation: string | null
          nom_prestataire: string
          origine: Database["public"]["Enums"]["ot_origine"]
          prestataire_id: string
          site_id: string
          statut: string
          tolerance_jours: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_by?: string | null
          commentaires?: string | null
          created_at?: string
          created_by: string
          date_cloture?: string | null
          date_debut?: string | null
          date_prevue: string
          description_gamme?: string | null
          gamme_id?: string | null
          id?: string
          image_path?: string | null
          jours_periodicite?: number
          libelle_periodicite: string
          miniature_id?: string | null
          motif_annulation?: string | null
          motif_reouverture?: string | null
          nature_gamme: Database["public"]["Enums"]["gamme_nature"]
          nom_categorie?: string | null
          nom_equipement?: string | null
          nom_gamme: string
          nom_localisation?: string | null
          nom_prestataire: string
          origine: Database["public"]["Enums"]["ot_origine"]
          prestataire_id: string
          site_id: string
          statut?: string
          tolerance_jours?: number
          updated_at?: string
        }
        Update: {
          closed_by?: string | null
          commentaires?: string | null
          created_at?: string
          created_by?: string
          date_cloture?: string | null
          date_debut?: string | null
          date_prevue?: string
          description_gamme?: string | null
          gamme_id?: string | null
          id?: string
          image_path?: string | null
          jours_periodicite?: number
          libelle_periodicite?: string
          miniature_id?: string | null
          motif_annulation?: string | null
          motif_reouverture?: string | null
          nature_gamme?: Database["public"]["Enums"]["gamme_nature"]
          nom_categorie?: string | null
          nom_equipement?: string | null
          nom_gamme?: string
          nom_localisation?: string | null
          nom_prestataire?: string
          origine?: Database["public"]["Enums"]["ot_origine"]
          prestataire_id?: string
          site_id?: string
          statut?: string
          tolerance_jours?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordres_travail_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "ordres_travail_statut_fkey"
            columns: ["statut"]
            isOneToOne: false
            referencedRelation: "statuts_ot"
            referencedColumns: ["code"]
          },
        ]
      }
      periodicites: {
        Row: {
          description: string | null
          id: number
          jours_periodicite: number
          jours_valide: number
          libelle: string
          tolerance_jours: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id: number
          jours_periodicite: number
          jours_valide: number
          libelle: string
          tolerance_jours: number
        }
        Update: {
          description?: string | null
          id?: number
          jours_periodicite?: number
          jours_valide?: number
          libelle?: string
          tolerance_jours?: number
        }
        Relationships: []
      }
      prestataires: {
        Row: {
          adresse: string | null
          code_postal: string | null
          commentaires: string | null
          created_at: string
          email: string | null
          est_interne: boolean
          id: string
          image_path: string | null
          libelle: string
          metier: string | null
          miniature_id: string | null
          siret: string | null
          site_id: string | null
          telephone: string | null
          updated_at: string
          ville: string | null
        }
        ComputedFields: never
        Insert: {
          adresse?: string | null
          code_postal?: string | null
          commentaires?: string | null
          created_at?: string
          email?: string | null
          est_interne?: boolean
          id?: string
          image_path?: string | null
          libelle: string
          metier?: string | null
          miniature_id?: string | null
          siret?: string | null
          site_id?: string | null
          telephone?: string | null
          updated_at?: string
          ville?: string | null
        }
        Update: {
          adresse?: string | null
          code_postal?: string | null
          commentaires?: string | null
          created_at?: string
          email?: string | null
          est_interne?: boolean
          id?: string
          image_path?: string | null
          libelle?: string
          metier?: string | null
          miniature_id?: string | null
          siret?: string | null
          site_id?: string | null
          telephone?: string | null
          updated_at?: string
          ville?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "prestataires_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      prestataires_sites: {
        Row: {
          created_at: string
          prestataire_id: string
          site_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          prestataire_id: string
          site_id: string
        }
        Update: {
          created_at?: string
          prestataire_id?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestataires_sites_prestataire_id_fkey"
            columns: ["prestataire_id"]
            isOneToOne: false
            referencedRelation: "prestataires"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_sites_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestataires_sites_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "prestataires_sites_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          description: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          id: number
        }
        Update: {
          code?: string
          description?: string | null
          id?: number
        }
        Relationships: []
      }
      security_alerts: {
        Row: {
          details: Json | null
          detected_at: string
          id: number
          indicator: string
          observed_value: number | null
          severity: string
          threshold: number | null
        }
        ComputedFields: never
        Insert: {
          details?: Json | null
          detected_at?: string
          id?: number
          indicator: string
          observed_value?: number | null
          severity: string
          threshold?: number | null
        }
        Update: {
          details?: Json | null
          detected_at?: string
          id?: number
          indicator?: string
          observed_value?: number | null
          severity?: string
          threshold?: number | null
        }
        Relationships: []
      }
      sites: {
        Row: {
          adresse: string | null
          code_postal: string | null
          created_at: string
          id: string
          nom: string
          updated_at: string
          ville: string | null
        }
        ComputedFields: never
        Insert: {
          adresse?: string | null
          code_postal?: string | null
          created_at?: string
          id?: string
          nom: string
          updated_at?: string
          ville?: string | null
        }
        Update: {
          adresse?: string | null
          code_postal?: string | null
          created_at?: string
          id?: string
          nom?: string
          updated_at?: string
          ville?: string | null
        }
        Relationships: []
      }
      statuts_capex: {
        Row: {
          description: string | null
          id: number
          nom: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id: number
          nom: string
        }
        Update: {
          description?: string | null
          id?: number
          nom?: string
        }
        Relationships: []
      }
      statuts_di: {
        Row: {
          description: string | null
          id: number
          nom: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id: number
          nom: string
        }
        Update: {
          description?: string | null
          id?: number
          nom?: string
        }
        Relationships: []
      }
      statuts_evenements: {
        Row: {
          description: string | null
          id: number
          nom: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id: number
          nom: string
        }
        Update: {
          description?: string | null
          id?: number
          nom?: string
        }
        Relationships: []
      }
      statuts_operations: {
        Row: {
          code: string
          description: string | null
          id: number
          libelle: string
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          id: number
          libelle: string
        }
        Update: {
          code?: string
          description?: string | null
          id?: number
          libelle?: string
        }
        Relationships: []
      }
      statuts_ot: {
        Row: {
          code: string
          description: string | null
          id: number
          libelle: string
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          id: number
          libelle: string
        }
        Update: {
          code?: string
          description?: string | null
          id?: number
          libelle?: string
        }
        Relationships: []
      }
      statuts_travaux: {
        Row: {
          description: string | null
          id: number
          nom: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id: number
          nom: string
        }
        Update: {
          description?: string | null
          id?: number
          nom?: string
        }
        Relationships: []
      }
      stayntouch_connexions: {
        Row: {
          base: string
          compte_masque: string | null
          dernier_passage: string | null
          derniere_connexion: string | null
          etat: string
          hotel_uuid: string
          maj_le: string
          message: string | null
          regle_le: string | null
          regle_par: string | null
          site_id: string
          verrou_jusqu_a: string | null
        }
        ComputedFields: never
        Insert: {
          base: string
          compte_masque?: string | null
          dernier_passage?: string | null
          derniere_connexion?: string | null
          etat?: string
          hotel_uuid: string
          maj_le?: string
          message?: string | null
          regle_le?: string | null
          regle_par?: string | null
          site_id: string
          verrou_jusqu_a?: string | null
        }
        Update: {
          base?: string
          compte_masque?: string | null
          dernier_passage?: string | null
          derniere_connexion?: string | null
          etat?: string
          hotel_uuid?: string
          maj_le?: string
          message?: string | null
          regle_le?: string | null
          regle_par?: string | null
          site_id?: string
          verrou_jusqu_a?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stayntouch_connexions_regle_par_fkey"
            columns: ["regle_par"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stayntouch_connexions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stayntouch_connexions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "stayntouch_connexions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: true
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      travaux_taches: {
        Row: {
          commentaire: string | null
          created_at: string
          created_by: string | null
          date_tache: string | null
          equipement_id: string | null
          id: string
          libelle: string
          local_id: string | null
          ordre: number
          statut: string
          travaux_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commentaire?: string | null
          created_at?: string
          created_by?: string | null
          date_tache?: string | null
          equipement_id?: string | null
          id?: string
          libelle: string
          local_id?: string | null
          ordre?: number
          statut?: string
          travaux_id: string
          updated_at?: string
        }
        Update: {
          commentaire?: string | null
          created_at?: string
          created_by?: string | null
          date_tache?: string | null
          equipement_id?: string | null
          id?: string
          libelle?: string
          local_id?: string | null
          ordre?: number
          statut?: string
          travaux_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "travaux_taches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "travaux_taches_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "travaux_taches_equipement_id_fkey"
            columns: ["equipement_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "travaux_taches_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "travaux_taches_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
          {
            foreignKeyName: "travaux_taches_travaux_id_fkey"
            columns: ["travaux_id"]
            isOneToOne: false
            referencedRelation: "interventions_travaux"
            referencedColumns: ["id"]
          },
        ]
      }
      types_contrats: {
        Row: {
          description: string | null
          id: number
          libelle: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id: number
          libelle: string
        }
        Update: {
          description?: string | null
          id?: number
          libelle?: string
        }
        Relationships: []
      }
      types_documents: {
        Row: {
          description: string
          est_systeme: boolean
          id: number
          nom: string
        }
        ComputedFields: never
        Insert: {
          description: string
          est_systeme?: boolean
          id: number
          nom: string
        }
        Update: {
          description?: string
          est_systeme?: boolean
          id?: number
          nom?: string
        }
        Relationships: []
      }
      types_locaux: {
        Row: {
          actif: boolean
          description: string | null
          id: number
          libelle: string
          specifications: Json | null
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          description?: string | null
          id: number
          libelle: string
          specifications?: Json | null
        }
        Update: {
          actif?: boolean
          description?: string | null
          id?: number
          libelle?: string
          specifications?: Json | null
        }
        Relationships: []
      }
      types_operations: {
        Row: {
          description: string | null
          id: number
          libelle: string
          necessite_seuils: boolean
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id: number
          libelle: string
          necessite_seuils?: boolean
        }
        Update: {
          description?: string | null
          id?: number
          libelle?: string
          necessite_seuils?: boolean
        }
        Relationships: []
      }
      unites: {
        Row: {
          description: string | null
          est_cumulatif: boolean
          id: number
          necessite_seuils: boolean
          nom: string
          symbole: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          est_cumulatif?: boolean
          id: number
          necessite_seuils?: boolean
          nom: string
          symbole: string
        }
        Update: {
          description?: string | null
          est_cumulatif?: boolean
          id?: number
          necessite_seuils?: boolean
          nom?: string
          symbole?: string
        }
        Relationships: []
      }
      user_sites: {
        Row: {
          created_at: string
          site_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          site_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          site_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sites_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_sites_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "user_sites_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "user_sites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          acces_ia: boolean
          acces_ia_ecriture: boolean
          anonymized_at: string | null
          created_at: string
          created_by: string | null
          est_actif: boolean
          id: string
          nom_complet: string
          photo_path: string | null
          role_id: number
          telephone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acces_ia?: boolean
          acces_ia_ecriture?: boolean
          anonymized_at?: string | null
          created_at?: string
          created_by?: string | null
          est_actif?: boolean
          id: string
          nom_complet: string
          photo_path?: string | null
          role_id: number
          telephone?: string | null
          updated_at?: string
        }
        Update: {
          acces_ia?: boolean
          acces_ia_ecriture?: boolean
          anonymized_at?: string | null
          created_at?: string
          created_by?: string | null
          est_actif?: boolean
          id?: string
          nom_complet?: string
          photo_path?: string | null
          role_id?: number
          telephone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_batiments_surface: {
        Row: {
          batiment_id: string | null
          capacite_personnes: number | null
          site_id: string | null
          surface_chauffee_m2: number | null
          surface_m2: number | null
          volume_m3: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "batiments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batiments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "batiments_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      v_equipements_complet: {
        Row: {
          batiment_id: string | null
          batiment_nom: string | null
          categorie_id: string | null
          categorie_nom: string | null
          categorie_scope: Database["public"]["Enums"]["categorie_scope"] | null
          categorie_valeur_principale: string | null
          categorie_valeur_secondaire: string | null
          categorie_valeur_tertiaire: string | null
          code_inventaire: string | null
          copie_depuis_modele_id: string | null
          created_at: string | null
          date_fin_garantie: string | null
          date_mise_en_service: string | null
          id: string | null
          image_path: string | null
          local_id: string | null
          local_nom: string | null
          localisation_complete: string | null
          localisation_courte: string | null
          miniature_id: string | null
          niveau_id: string | null
          niveau_nom: string | null
          site_id: string | null
          site_nom: string | null
          specifications: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "equipements_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_copie_depuis_modele_id_fkey"
            columns: ["copie_depuis_modele_id"]
            isOneToOne: false
            referencedRelation: "modeles_equipements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "locaux"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["local_id"]
          },
          {
            foreignKeyName: "equipements_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "miniatures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipements_miniature_id_fkey"
            columns: ["miniature_id"]
            isOneToOne: false
            referencedRelation: "v_miniatures_pool"
            referencedColumns: ["id"]
          },
        ]
      }
      v_gammes_dernier_passage: {
        Row: {
          date_cloture: string | null
          gamme_id: string | null
          site_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "ordres_travail_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      v_locaux_chemin: {
        Row: {
          batiment_id: string | null
          batiment_nom: string | null
          chemin_complet: string | null
          chemin_court: string | null
          local_id: string | null
          local_nom: string | null
          niveau_id: string | null
          niveau_nom: string | null
          site_id: string | null
          site_nom: string | null
          type_local: string | null
          type_local_id: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "locaux_type_local_id_fkey"
            columns: ["type_local_id"]
            isOneToOne: false
            referencedRelation: "types_locaux"
            referencedColumns: ["id"]
          },
        ]
      }
      v_miniatures_pool: {
        Row: {
          created_at: string | null
          created_by: string | null
          hash_sha256: string | null
          id: string | null
          libelles: string | null
          origines: string[] | null
          site_id: string | null
          storage_path: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "miniatures_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "miniatures_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "miniatures_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "miniatures_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      v_niveaux_surface: {
        Row: {
          batiment_id: string | null
          capacite_personnes: number | null
          niveau_id: string | null
          surface_chauffee_m2: number | null
          surface_m2: number | null
          volume_m3: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "batiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "v_batiments_surface"
            referencedColumns: ["batiment_id"]
          },
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["batiment_id"]
          },
          {
            foreignKeyName: "niveaux_batiment_id_fkey"
            columns: ["batiment_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["batiment_id"]
          },
        ]
      }
      v_observations_dashboard: {
        Row: {
          nb_bloquantes: number | null
          nb_echeance_30j: number | null
          nb_en_cours: number | null
          nb_en_retard: number | null
          nb_levees_30j: number | null
          nb_majeures: number | null
          nb_mineures: number | null
          site_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "observations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "observations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      v_ot_documents_manquants: {
        Row: {
          date_cloture: string | null
          gamme_id: string | null
          id: string | null
          nature_gamme: Database["public"]["Enums"]["gamme_nature"] | null
          nom_equipement: string | null
          nom_gamme: string | null
          site_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "ordres_travail_gamme_id_fkey"
            columns: ["gamme_id"]
            isOneToOne: false
            referencedRelation: "gammes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_equipements_complet"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "ordres_travail_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "v_locaux_chemin"
            referencedColumns: ["site_id"]
          },
        ]
      }
      v_registre_securite: {
        Row: {
          date_ligne: string | null
          echeance: string | null
          gravite: Database["public"]["Enums"]["observation_gravite"] | null
          intervenant: string | null
          objet: string | null
          ref_id: string | null
          site_id: string | null
          statut: Database["public"]["Enums"]["observation_statut"] | null
          type_ligne: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      annuler_deploiement: {
        Args: { p_appliquer?: boolean; p_lot: string }
        Returns: Json
      }
      anonymize_user: {
        Args: { p_user_id: string }
        Returns: {
          acces_ia: boolean
          acces_ia_ecriture: boolean
          anonymized_at: string | null
          created_at: string
          created_by: string | null
          est_actif: boolean
          id: string
          nom_complet: string
          photo_path: string | null
          role_id: number
          telephone: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "users"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      appliquer_valeurs_champs: {
        Args: { p_champs: Json; p_quoi: string; p_valeurs: Json }
        Returns: Json
      }
      can_access_contrat: { Args: { p_contrat_id: string }; Returns: boolean }
      can_access_equipement: {
        Args: { p_equipement_id: string }
        Returns: boolean
      }
      can_access_gamme: { Args: { p_gamme_id: string }; Returns: boolean }
      can_access_gamme_site: { Args: { p_gamme_id: string }; Returns: boolean }
      can_access_local: { Args: { p_local_id: string }; Returns: boolean }
      can_access_prestataire: {
        Args: { p_prestataire_id: string }
        Returns: boolean
      }
      champs_depuis_gabarit: { Args: { p_gabarit: Json }; Returns: Json }
      choisir_par_nom: {
        Args: { p_candidats: Json; p_demande: string; p_quoi: string }
        Returns: string
      }
      claude_ajouter_taches: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_id: string
          p_taches: Json
          p_type: string
        }
        Returns: Json
      }
      claude_annuler_deploiement: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_flotte_id: string
          p_lot_rang?: number
        }
        Returns: Json
      }
      claude_annuler_ot: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_motif: string
          p_ot_id: string
        }
        Returns: Json
      }
      claude_avancer_taches: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_id: string
          p_saisies: Json
          p_type: string
        }
        Returns: Json
      }
      claude_cloturer_demande: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_date?: string
          p_di_id: string
          p_note?: string
        }
        Returns: Json
      }
      claude_cloturer_fiche: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_compte_rendu?: string
          p_date?: string
          p_id: string
          p_type: string
        }
        Returns: Json
      }
      claude_cloturer_ot: {
        Args: { p_appliquer?: boolean; p_code?: string; p_ot_id: string }
        Returns: Json
      }
      claude_creer_demande: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_constat: string
          p_date_constat?: string
          p_equipement_ids?: string[]
          p_local_id: string
        }
        Returns: Json
      }
      claude_creer_fiche: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_date?: string
          p_description?: string
          p_equipement_id?: string
          p_local_id?: string
          p_site_id?: string
          p_taches?: Json
          p_titre: string
          p_type: string
        }
        Returns: Json
      }
      claude_creer_flotte: {
        Args: {
          p_appliquer?: boolean
          p_categorie_parc_id: string
          p_code?: string
          p_modele_id: string
          p_nom?: string
          p_valeur_principale?: string
        }
        Returns: Json
      }
      claude_creer_lieux: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_lieux: Json
          p_site_id: string
        }
        Returns: Json
      }
      claude_creer_modele_equipement: {
        Args: {
          p_appliquer?: boolean
          p_categorie_id: string
          p_champs?: Json
          p_code?: string
          p_creer_flotte?: boolean
          p_description?: string
          p_flotte_parent_id?: string
          p_nom: string
          p_site_id: string
          p_valeur_principale?: string
        }
        Returns: Json
      }
      claude_deplacer_equipements: {
        Args: {
          p_appliquer?: boolean
          p_autoriser_doublon?: boolean
          p_code?: string
          p_correspondances?: Json
          p_flotte_id: string
          p_selection?: Json
          p_vers_local_id?: string
        }
        Returns: Json
      }
      claude_deployer_equipements: {
        Args: {
          p_appliquer?: boolean
          p_categorie_id: string
          p_code?: string
          p_gamme_ids?: string[]
          p_ignorer_doublons?: boolean
          p_quantite?: number
          p_selection: Json
          p_valeurs?: Json
        }
        Returns: Json
      }
      claude_fiche_lieu: {
        Args: { p_limite?: number; p_local_id: string }
        Returns: Json
      }
      claude_installer_modele_equipement: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_creer_flotte?: boolean
          p_flotte_parent_id?: string
          p_modele_id: string
          p_nom_flotte?: string
          p_site_id: string
          p_valeur_principale?: string
        }
        Returns: Json
      }
      claude_modifier_demande: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_constat?: string
          p_di_id: string
          p_equipement_ids?: string[]
          p_local_id?: string
        }
        Returns: Json
      }
      claude_modifier_equipements: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_flotte_id: string
          p_modifs: Json
          p_selection: Json
        }
        Returns: Json
      }
      claude_modifier_fiche: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_description?: string
          p_equipement_id?: string
          p_id: string
          p_local_id?: string
          p_sans_equipement?: boolean
          p_titre?: string
          p_type: string
        }
        Returns: Json
      }
      claude_modifier_flotte: {
        Args: {
          p_appliquer?: boolean
          p_champs?: Json
          p_code?: string
          p_description?: string
          p_flotte_id: string
          p_nom?: string
          p_valeur_principale?: string
        }
        Returns: Json
      }
      claude_modifier_lieux: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_modifs: Json
          p_selection: Json
          p_site_id: string
        }
        Returns: Json
      }
      claude_modifier_modele_equipement: {
        Args: {
          p_actif?: boolean
          p_appliquer?: boolean
          p_champs?: Json
          p_code?: string
          p_description?: string
          p_modele_id: string
          p_nom?: string
        }
        Returns: Json
      }
      claude_prendre_en_charge_demande: {
        Args: { p_appliquer?: boolean; p_code?: string; p_di_id: string }
        Returns: Json
      }
      claude_prendre_en_charge_fiche: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_id: string
          p_type: string
        }
        Returns: Json
      }
      claude_rattacher_equipements_gamme: {
        Args: {
          p_action?: string
          p_appliquer?: boolean
          p_code?: string
          p_flotte_id: string
          p_gamme_id: string
          p_selection?: Json
        }
        Returns: Json
      }
      claude_reactiver_ot: {
        Args: { p_appliquer?: boolean; p_code?: string; p_ot_id: string }
        Returns: Json
      }
      claude_replanifier_ot: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_date: string
          p_ot_id: string
        }
        Returns: Json
      }
      claude_rouvrir_demande: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_di_id: string
          p_motif: string
        }
        Returns: Json
      }
      claude_rouvrir_fiche: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_id: string
          p_motif: string
          p_taches_a_reprendre?: string[]
          p_type: string
        }
        Returns: Json
      }
      claude_rouvrir_ot: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_motif: string
          p_ot_id: string
        }
        Returns: Json
      }
      claude_saisir_operations: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_ot_id: string
          p_saisies: Json
        }
        Returns: Json
      }
      claude_supprimer_equipements: {
        Args: {
          p_appliquer?: boolean
          p_code?: string
          p_flotte_id: string
          p_selection?: Json
        }
        Returns: Json
      }
      cleanup_storage_orphans: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      client_ia_de_confiance: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      connecteur_ok: { Args: { p_acces_ia: boolean }; Returns: boolean }
      convertir_evenement_en_travaux: {
        Args: { p_evenement_id: string }
        Returns: string
      }
      convertir_travaux_en_evenement: {
        Args: { p_travaux_id: string }
        Returns: string
      }
      copier_categorie: {
        Args: {
          p_gamme_ids?: string[]
          p_site_cible: string
          p_source_categorie_id: string
          p_souscat_ids?: string[]
        }
        Returns: string
      }
      copier_categorie_noeud: {
        Args: {
          p_parent_cible_id: string
          p_site_cible: string
          p_source_cat_id: string
        }
        Returns: string
      }
      copier_gamme: {
        Args: { p_site_cible: string; p_source_gamme_id: string }
        Returns: string
      }
      copier_modele_equipement: {
        Args: { p_site_cible: string; p_source_modele_id: string }
        Returns: string
      }
      copier_modele_operation: {
        Args: { p_site_cible: string; p_source_modele_id: string }
        Returns: string
      }
      count_document_refs: { Args: { p_document_id: string }; Returns: number }
      count_miniature_refs: {
        Args: { p_miniature_id: string }
        Returns: number
      }
      couper_connexions_claude: { Args: { p_user_id: string }; Returns: number }
      creer_demande: {
        Args: {
          p_constat: string
          p_date_constat: string
          p_equipement_id?: string
          p_local_id?: string
          p_site_id: string
        }
        Returns: {
          constat: string
          created_at: string
          created_by: string
          date_constat: string
          date_resolution: string | null
          description_resolution: string | null
          id: string
          resolved_by: string | null
          site_id: string
          statut_di_id: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "demandes_intervention"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_role: { Args: Record<PropertyKey, never>; Returns: string }
      deactivate_inactive_users: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      demandes_du_site: {
        Args: {
          p_decalage?: number
          p_limite?: number
          p_recherche?: string
          p_site_id: string
          p_statut?: string
        }
        Returns: {
          constat: string
          created_at: string
          created_by: string
          date_constat: string
          date_resolution: string | null
          description_resolution: string | null
          id: string
          resolved_by: string | null
          site_id: string
          statut_di_id: number
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "demandes_intervention"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      deployer_equipements: {
        Args: {
          p_appliquer?: boolean
          p_categorie_id: string
          p_gamme_ids?: string[]
          p_ignorer_doublons?: boolean
          p_local_ids: string[]
          p_quantite?: number
          p_valeurs?: Json
        }
        Returns: Json
      }
      detacher_et_supprimer_modele_operation: {
        Args: { p_id: string }
        Returns: undefined
      }
      detect_security_anomalies: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      di_code_confirmation: {
        Args: {
          p_demande: Json
          p_di_id: string
          p_geste: string
          p_local_id: string
        }
        Returns: string
      }
      di_doublons: {
        Args: { p_equipement_ids: string[]; p_local_id: string; p_sauf: string }
        Returns: Json
      }
      di_du_lieu: {
        Args: {
          p_decalage?: number
          p_limite?: number
          p_local_id: string
          p_ouverts_seulement?: boolean
        }
        Returns: {
          constat: string
          created_at: string
          created_by: string
          date_constat: string
          date_resolution: string | null
          description_resolution: string | null
          id: string
          resolved_by: string | null
          site_id: string
          statut_di_id: number
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "demandes_intervention"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      di_equipement_texte: {
        Args: { p_equipement_id: string }
        Returns: string
      }
      di_etat_resume: { Args: { p_di_id: string }; Returns: Json }
      di_geste_claude: {
        Args: {
          p_appliquer: boolean
          p_code: string
          p_demande: Json
          p_di_id: string
          p_geste: string
        }
        Returns: Json
      }
      di_lieu_texte: { Args: { p_local_id: string }; Returns: string }
      di_liste_uuid: { Args: { p_json: Json }; Returns: string[] }
      di_verifier_code: {
        Args: { p_appliquer: boolean; p_attendu: string; p_code: string }
        Returns: undefined
      }
      di_verifier_constat: { Args: { p_constat: string }; Returns: string }
      di_verifier_lieu: {
        Args: { p_equipement_ids: string[]; p_local_id: string }
        Returns: string
      }
      dmbook_appeler: {
        Args: { p_corps: Json; p_site: string }
        Returns: number
      }
      dmbook_connexions_public: {
        Args: Record<PropertyKey, never>
        Returns: {
          adresse: string
          boite_code: string
          code_demande_le: string
          dernier_passage: string
          derniere_connexion: string
          etat: string
          identifiants_enregistres: boolean
          message: string
          regle_le: string
          regle_par_nom: string
          site_id: string
          site_nom: string
        }[]
      }
      dmbook_creer_di: {
        Args: {
          p_auteur: string
          p_constat: string
          p_cree_le: string
          p_dmbook_id: string
          p_empreinte_dedale: string
          p_empreinte_dmbook: string
          p_locaux: string[]
          p_numero: number
          p_site_id: string
          p_statut: number
          p_ts: number
        }
        Returns: string
      }
      dmbook_deposer: {
        Args: { p_action: string; p_di_id: string }
        Returns: undefined
      }
      dmbook_maj_di: {
        Args: {
          p_constat: string
          p_di_id: string
          p_empreinte_dedale: string
          p_empreinte_dmbook: string
          p_locaux: string[]
          p_statut: number
          p_ts: number
        }
        Returns: undefined
      }
      dmbook_nom_secret_valide: { Args: { p_nom: string }; Returns: boolean }
      dmbook_peut_regler: { Args: { p_site: string }; Returns: boolean }
      dmbook_poser_lieux: {
        Args: { p_di_id: string; p_locaux: string[] }
        Returns: undefined
      }
      dmbook_poser_statut: {
        Args: { p_compte: string; p_di_id: string; p_statut: number }
        Returns: undefined
      }
      dmbook_secret_ecrire: {
        Args: { p_nom: string; p_valeur: string }
        Returns: undefined
      }
      dmbook_secret_lire: { Args: { p_nom: string }; Returns: string }
      dmbook_site_lie: { Args: { p_site: string }; Returns: boolean }
      dmbook_supprimer_di: { Args: { p_dmbook_id: string }; Returns: undefined }
      dmbook_tic: { Args: Record<PropertyKey, never>; Returns: number }
      dmbook_verrou_prendre: {
        Args: { p_secondes: number; p_site: string }
        Returns: boolean
      }
      dmbook_verrou_rendre: { Args: { p_site: string }; Returns: undefined }
      enregistrer_evenement: {
        Args: {
          p_fiche: Json
          p_id?: string
          p_site_id?: string
          p_taches?: Json
        }
        Returns: {
          cloture_by: string | null
          compte_rendu: string | null
          created_at: string
          created_by: string
          date_cloture: string | null
          date_evenement: string
          description: string | null
          equipement_id: string | null
          id: string
          local_id: string | null
          site_id: string
          statut_evenement_id: number
          titre: string
          updated_at: string
          verrouille: boolean
        }
        SetofOptions: {
          from: "*"
          to: "evenements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      enregistrer_travaux: {
        Args: {
          p_fiche: Json
          p_id?: string
          p_site_id?: string
          p_taches?: Json
        }
        Returns: {
          cloture_by: string | null
          compte_rendu: string | null
          created_at: string
          created_by: string
          date_demande: string
          date_fin: string | null
          description: string | null
          equipement_id: string | null
          id: string
          local_id: string | null
          site_id: string
          statut_travaux_id: number
          titre: string
          updated_at: string
          verrouille: boolean
        }
        SetofOptions: {
          from: "*"
          to: "interventions_travaux"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      equipement_en_clair: { Args: { p_equipement_id: string }; Returns: Json }
      equipements_attendus: {
        Args: { p_gamme_id: string }
        Returns: {
          equipement_id: string
        }[]
      }
      equipements_selection: {
        Args: { p_flotte_id: string; p_selection: Json }
        Returns: Json
      }
      evenements_du_lieu: {
        Args: {
          p_decalage?: number
          p_limite?: number
          p_local_id: string
          p_ouverts_seulement?: boolean
        }
        Returns: {
          cloture_by: string | null
          compte_rendu: string | null
          created_at: string
          created_by: string
          date_cloture: string | null
          date_evenement: string
          description: string | null
          equipement_id: string | null
          id: string
          local_id: string | null
          site_id: string
          statut_evenement_id: number
          titre: string
          updated_at: string
          verrouille: boolean
        }[]
        SetofOptions: {
          from: "*"
          to: "evenements"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      exiger_ecriture_claude: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      fiche_cfg: { Args: { p_type: string }; Returns: Json }
      fiche_code_confirmation: {
        Args: { p_demande: Json; p_geste: string; p_id: string; p_type: string }
        Returns: string
      }
      fiche_date: {
        Args: { p_libelle: string; p_valeur: string }
        Returns: string
      }
      fiche_doublons: {
        Args: {
          p_equipement: string
          p_locaux: string[]
          p_sauf: string
          p_site: string
          p_type: string
        }
        Returns: Json
      }
      fiche_etat_resume: {
        Args: { p_id: string; p_type: string }
        Returns: Json
      }
      fiche_geste_claude: {
        Args: {
          p_appliquer: boolean
          p_code: string
          p_demande: Json
          p_geste: string
          p_id: string
          p_type: string
        }
        Returns: Json
      }
      fiche_lieu_texte: {
        Args: { p_equipement_id: string; p_local_id: string }
        Returns: string
      }
      fiche_local: { Args: { p_local_id: string }; Returns: Json }
      fiche_refuser_demandeur: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      fiche_statut_tache_texte: { Args: { p_statut: string }; Returns: string }
      fiche_taches_nouvelles: {
        Args: { p_json: Json; p_site: string }
        Returns: Json
      }
      fiche_texte: {
        Args: {
          p_libelle: string
          p_max: number
          p_min: number
          p_valeur: string
        }
        Returns: string
      }
      fiche_uuid: { Args: { p_cle: string; p_json: Json }; Returns: string }
      fiche_verifier_lieu: {
        Args: { p_equipement_id: string; p_local_id: string; p_site: string }
        Returns: string
      }
      gammes_du_lieu: {
        Args: {
          p_decalage?: number
          p_limite?: number
          p_local_id: string
          p_ouverts_seulement?: boolean
        }
        Returns: {
          categorie_id: string
          copie_depuis_id: string | null
          created_at: string
          created_by: string
          description: string | null
          document_requis: boolean
          est_active: boolean
          id: string
          image_path: string | null
          miniature_id: string | null
          nature: Database["public"]["Enums"]["gamme_nature"]
          nom: string
          periodicite_id: number
          prestataire_id: string | null
          repeter_par_equipement: boolean
          site_id: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "gammes"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      garde_connecteur: { Args: Record<PropertyKey, never>; Returns: undefined }
      generate_identifiant_equipement: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_next_ot_for_gamme: {
        Args: {
          p_created_by: string
          p_date_cloture_precedent: string
          p_gamme_id: string
          p_site_id: string
        }
        Returns: string
      }
      generate_operations_execution: {
        Args: { p_ot_id: string }
        Returns: undefined
      }
      get_audit_log: {
        Args: { p_before?: string; p_limit?: number; p_table_name?: string }
        Returns: {
          action: string
          after: Json | null
          at: string
          before: Json | null
          id: number
          row_pk: string
          table_name: string
          user_id: string | null
          via_client: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "audit_log"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_audit_trail: {
        Args: { p_row_pk: string; p_table_name: string }
        Returns: {
          action: string
          after: Json
          at: string
          before: Json
          id: number
          user_id: string
        }[]
      }
      get_my_sites: {
        Args: Record<PropertyKey, never>
        Returns: {
          adresse: string | null
          code_postal: string | null
          created_at: string
          id: string
          nom: string
          updated_at: string
          ville: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "sites"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_security_alerts: {
        Args: { p_before?: string; p_limit?: number }
        Returns: {
          details: Json | null
          detected_at: string
          id: number
          indicator: string
          observed_value: number | null
          severity: string
          threshold: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "security_alerts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_user_telephone: { Args: { p_user_id: string }; Returns: string }
      has_site_access: { Args: { target_site_id: string }; Returns: boolean }
      historique_equipement: {
        Args: { p_equipement_id: string }
        Returns: Json
      }
      installer_modele_equipement: {
        Args: {
          p_creer_flotte?: boolean
          p_flotte_parent_id?: string
          p_modele_commun_id: string
          p_nom_flotte?: string
          p_site_id: string
          p_valeur_principale?: string
        }
        Returns: Json
      }
      libelle_equipement: { Args: { p_equipement_id: string }; Returns: string }
      lieux_di_du_site: { Args: { p_site_id: string }; Returns: Json }
      lieux_selection_deploiement: {
        Args: { p_selection: Json; p_site_id: string }
        Returns: Json
      }
      localisation_equipement: {
        Args: { p_equipement_id: string }
        Returns: string
      }
      mes_site_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      miniature_scope_ok: {
        Args: { p_miniature_id: string; p_target_site_id: string }
        Returns: boolean
      }
      modifier_demande: {
        Args: {
          p_constat: string
          p_equipement_id?: string
          p_id: string
          p_liaisons: boolean
          p_local_id?: string
        }
        Returns: undefined
      }
      nb_operations_ot_ouverts: {
        Args: { p_gamme_id: string }
        Returns: number
      }
      normaliser_gabarit: { Args: { p_champs: Json }; Returns: Json }
      ot_code_confirmation: {
        Args: { p_demande: Json; p_geste: string; p_ot_id: string }
        Returns: string
      }
      ot_du_lieu: {
        Args: {
          p_decalage?: number
          p_limite?: number
          p_local_id: string
          p_ouverts_seulement?: boolean
        }
        Returns: {
          closed_by: string | null
          commentaires: string | null
          created_at: string
          created_by: string
          date_cloture: string | null
          date_debut: string | null
          date_prevue: string
          description_gamme: string | null
          gamme_id: string | null
          id: string
          image_path: string | null
          jours_periodicite: number
          libelle_periodicite: string
          miniature_id: string | null
          motif_annulation: string | null
          motif_reouverture: string | null
          nature_gamme: Database["public"]["Enums"]["gamme_nature"]
          nom_categorie: string | null
          nom_equipement: string | null
          nom_gamme: string
          nom_localisation: string | null
          nom_prestataire: string
          origine: Database["public"]["Enums"]["ot_origine"]
          prestataire_id: string
          site_id: string
          statut: string
          tolerance_jours: number
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "ordres_travail"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ot_etat_resume: { Args: { p_ot_id: string }; Returns: Json }
      ot_geste_claude: {
        Args: {
          p_appliquer: boolean
          p_code: string
          p_demande: Json
          p_geste: string
          p_ot_id: string
        }
        Returns: Json
      }
      ot_pour_claude: {
        Args: { p_ot_id: string }
        Returns: {
          closed_by: string | null
          commentaires: string | null
          created_at: string
          created_by: string
          date_cloture: string | null
          date_debut: string | null
          date_prevue: string
          description_gamme: string | null
          gamme_id: string | null
          id: string
          image_path: string | null
          jours_periodicite: number
          libelle_periodicite: string
          miniature_id: string | null
          motif_annulation: string | null
          motif_reouverture: string | null
          nature_gamme: Database["public"]["Enums"]["gamme_nature"]
          nom_categorie: string | null
          nom_equipement: string | null
          nom_gamme: string
          nom_localisation: string | null
          nom_prestataire: string
          origine: Database["public"]["Enums"]["ot_origine"]
          prestataire_id: string
          site_id: string
          statut: string
          tolerance_jours: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ordres_travail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ot_suivant_genere: { Args: { p_ot_id: string }; Returns: Json }
      ot_verifier_code: {
        Args: { p_appliquer: boolean; p_attendu: string; p_code: string }
        Returns: undefined
      }
      poser_devis_retenus: {
        Args: { p_projet_id: string; p_retenus: string[] }
        Returns: undefined
      }
      prochaine_date_ot: {
        Args: { p_base: string; p_jours: number }
        Returns: string
      }
      propager_gabarit_sous_categorie: {
        Args: {
          p_categorie_id: string
          p_equipements?: Json
          p_specifications: Json
        }
        Returns: undefined
      }
      rafraichir_snapshots_ot_ouverts: {
        Args: { p_gamme_id: string }
        Returns: undefined
      }
      refuser_connecteur_historique: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reouvrir_ot: {
        Args: { p_motif: string; p_ot_id: string }
        Returns: {
          closed_by: string | null
          commentaires: string | null
          created_at: string
          created_by: string
          date_cloture: string | null
          date_debut: string | null
          date_prevue: string
          description_gamme: string | null
          gamme_id: string | null
          id: string
          image_path: string | null
          jours_periodicite: number
          libelle_periodicite: string
          miniature_id: string | null
          motif_annulation: string | null
          motif_reouverture: string | null
          nature_gamme: Database["public"]["Enums"]["gamme_nature"]
          nom_categorie: string | null
          nom_equipement: string | null
          nom_gamme: string
          nom_localisation: string | null
          nom_prestataire: string
          origine: Database["public"]["Enums"]["ot_origine"]
          prestataire_id: string
          site_id: string
          statut: string
          tolerance_jours: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "ordres_travail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      resolve_prestataire_effectif: {
        Args: {
          p_date_prevue: string
          p_gamme_id: string
          p_prestataire_demande: string
        }
        Returns: string
      }
      resolve_prestataire_for_ot: {
        Args: { p_ot_id: string }
        Returns: undefined
      }
      shares_site_with: { Args: { target_user_id: string }; Returns: boolean }
      snapshot_ot_from_gamme: { Args: { p_ot_id: string }; Returns: undefined }
      stayntouch_connexions_public: {
        Args: Record<PropertyKey, never>
        Returns: {
          compte_masque: string
          dernier_passage: string
          derniere_connexion: string
          etat: string
          identifiants_enregistres: boolean
          message: string
          regle_le: string
          regle_par_nom: string
          site_id: string
          site_nom: string
        }[]
      }
      stayntouch_nom_secret_valide: {
        Args: { p_nom: string }
        Returns: boolean
      }
      stayntouch_peut_regler: { Args: { p_site: string }; Returns: boolean }
      stayntouch_poser_etats: {
        Args: { p_etats: Json; p_pms_le: string; p_site: string }
        Returns: string[]
      }
      stayntouch_secret_ecrire: {
        Args: { p_nom: string; p_valeur: string }
        Returns: undefined
      }
      stayntouch_secret_lire: { Args: { p_nom: string }; Returns: string }
      stayntouch_verrou_prendre: {
        Args: { p_secondes: number; p_site: string }
        Returns: boolean
      }
      stayntouch_verrou_rendre: { Args: { p_site: string }; Returns: undefined }
      storage_objet_modifiable: { Args: { p_name: string }; Returns: boolean }
      storage_objet_rattache: { Args: { p_name: string }; Returns: boolean }
      supprimer_blob_orphelin: { Args: { p_path: string }; Returns: boolean }
      supprimer_site_cascade: {
        Args: { p_site_id: string }
        Returns: undefined
      }
      synchroniser_ops_gamme: {
        Args: { p_gamme_id: string }
        Returns: undefined
      }
      synchroniser_ops_ot: { Args: { p_ot_id: string }; Returns: undefined }
      travaux_du_lieu: {
        Args: {
          p_decalage?: number
          p_limite?: number
          p_local_id: string
          p_ouverts_seulement?: boolean
        }
        Returns: {
          cloture_by: string | null
          compte_rendu: string | null
          created_at: string
          created_by: string
          date_demande: string
          date_fin: string | null
          description: string | null
          equipement_id: string | null
          id: string
          local_id: string | null
          site_id: string
          statut_travaux_id: number
          titre: string
          updated_at: string
          verrouille: boolean
        }[]
        SetofOptions: {
          from: "*"
          to: "interventions_travaux"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      valeur_numerique_bornee: {
        Args: {
          p_entier?: boolean
          p_max: number
          p_min: number
          p_min_exclu: boolean
          p_quoi: string
          p_valeur: Json
        }
        Returns: number
      }
      via_connecteur: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      categorie_scope: "equipement" | "gamme" | "mixte" | "operation" | "parc"
      gamme_nature:
        | "controle_reglementaire"
        | "maintenance_preventive"
        | "hygiene_sanitaire"
        | "maintenance_sous_contrat"
        | "formation_habilitation"
        | "maintenance_interne"
        | "controle_interne"
        | "releve_compteurs"
        | "gestion_administrative"
      observation_gravite: "mineure" | "majeure" | "bloquante"
      observation_source:
        | "controle_reglementaire"
        | "commission_securite"
        | "inspection_interne"
      observation_statut: "en_cours" | "levee"
      ot_origine: "programme" | "planifie"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      categorie_scope: ["equipement", "gamme", "mixte", "operation", "parc"],
      gamme_nature: [
        "controle_reglementaire",
        "maintenance_preventive",
        "hygiene_sanitaire",
        "maintenance_sous_contrat",
        "formation_habilitation",
        "maintenance_interne",
        "controle_interne",
        "releve_compteurs",
        "gestion_administrative",
      ],
      observation_gravite: ["mineure", "majeure", "bloquante"],
      observation_source: [
        "controle_reglementaire",
        "commission_securite",
        "inspection_interne",
      ],
      observation_statut: ["en_cours", "levee"],
      ot_origine: ["programme", "planifie"],
    },
  },
} as const
