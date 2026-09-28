import { Link, Outlet } from 'react-router-dom'
import Search from './Search'
import './Layout.css'

/*
OVERSIKT:
- ingen state, ren presentasjonskomponent
- ingen GROQ, layout henter ikke ut data -> viser bare struktur og sender loggedInUser videre
- prop: loggedInUser, kommer fra:
- outlet
- betinget nav
*/

/*LAYOUT - rammekomponent, felles header, nav og footer for alle sider -> bruker Outlet til å rendre aktiv side*/
export default function Layout({ loggedInUser }) {
  return (
    <div className="layout">
      <header className="header">
        <h1>Gjenbruken</h1>
        <Search />
        <p>Velkommen {loggedInUser ? loggedInUser.firstName : 'Ingen bruker lastet'}</p>
      </header>

      <nav className="nav">
        <ul>
          <li><Link to="/">Hjem</Link></li>
          <li><Link to="/users">Brukere</Link></li>
          {/*betinget rendering - viser bare disse lenkene hvis brukeren er logget inn
          fragments (<>) brukes fordi JSX bare kan returnere én rotenhet*/}
          {loggedInUser && (
            <>
              <li><Link to={`/profile/${loggedInUser._id}`}>Min Profil</Link></li>
              <li><Link to="/products/new">Nytt produkt</Link></li>
            </>
          )}
        </ul>
      </nav>

      <main className="main-content">
        {/*placeholder fra react-router-dom der aktiv sidekomponent rendres
        layout er alltid synlig, innholdet byttes etter URL
        NB: loggedInUser sendes ikke via Outlet - det skjer i App.jsx direkte til hver Route
        kan egt bare fjernes*/}
        <Outlet loggedInUser={loggedInUser} />
      </main>

      <footer className="footer">
        <p>&copy; 2026 Gjenbruken. Alle rettigheter reservert.</p>
        <p><Link to="/privacy">Privacy</Link></p>
      </footer>
    </div>
  )
}
