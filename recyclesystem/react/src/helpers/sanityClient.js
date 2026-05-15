import {createClient} from '@sanity/client'

const client = createClient({
  projectId: 'jomzwawd',
  dataset: 'production',
  apiVersion: '2024-06-01',
  //true til false -> gjør at man kan pushe opp ting til react
  useCdn: false,
  token: "sk35p6GqNWTZchWNHLXRQnkctBnPS0oXP6cuv3swETDiouayvnFGSh899pPqWToJMVjxFqrUSgRyWmWIPNlCcTVQrQH6hYiig1yUiwl0NUlaL2I5QfP7a610yTW5m1NTQcCYJICaTWGg9W6Vot6g6EWPKyhRynyLg44tUA06ZTM2EPI4RPBb"
})

export default client