import {createClient} from '@sanity/client'

const client = createClient({
  /*unik ID for sanity prosjektet*/
  projectId: 'jomzwawd',
  /*hvilken database som brukes (production = live data*/
  dataset: 'production',
  /*hvilken versjon av sanity-API´et som brukes*/
  apiVersion: '2024-06-01',
  /*henter alltid fersk data direkte fra sanity 
  true = henter cachet data (raskere, men kan være utdatert)
  må være false for å kunne skrive data */
  useCdn: false,
  /*gir tilgang for å kunne skrive til sanity (hemmelig nøkkel)
  burde være i en egen env. fil og gitignore*/
  token: "sk35p6GqNWTZchWNHLXRQnkctBnPS0oXP6cuv3swETDiouayvnFGSh899pPqWToJMVjxFqrUSgRyWmWIPNlCcTVQrQH6hYiig1yUiwl0NUlaL2I5QfP7a610yTW5m1NTQcCYJICaTWGg9W6Vot6g6EWPKyhRynyLg44tUA06ZTM2EPI4RPBb"
})

export default client