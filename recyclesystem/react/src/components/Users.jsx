import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../helpers/sanityClient'

/*
OVERSIKT:
- useState, users: [] -> alle brukere fra sanity
- useEffect
- GROQ
- ingen props
*/

/*OVERSIKT OVER ALLE BRUKERE - enkel liste hentet fra sanity, sortert alfabetisk på fornavn*/
export default function Users() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    const fetchUsers = async () => {
      /*enkel GROQ-spørring, henter alle brukere og blir sortert alfabetisk på fornavn*/
      const query = `*[_type == "user"] | order(firstName asc){
        _id, firstName, lastName, city
      }`
      const result = await client.fetch(query)
      setUsers(result)
    }
    fetchUsers()
  }, [])

  return (
    <div>
      <h1>Brukere</h1>
      {users.length === 0 ? (
        <p>Ingen brukere.</p>
      ) : (
        <ul>
          {users.map(user => (
            <li key={user._id}>
              <Link to={`/profile/${user._id}`}>
                {user.firstName} {user.lastName}
              </Link>
              {user.city && ` — ${user.city}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
