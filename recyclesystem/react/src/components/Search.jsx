import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

/*
OVERSIKT:
- useState
    1. query: string - innholdet i søkefeltet initialiseres fra URL-parameter ?q=
- useNavigate
- useSearchParams
- ingen GROQ, search henter ingen data, searchResult gjør selve hentingen 
*/

/*SØKEFELT I HEADER - håndterer input og navigerer til /search?q=... når du trykker søk*/
export default function Search() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  /*initialiseres fra URL så søkefeltet viser forrige søk hvis siden lastes på nytt*/
  const [query, setQuery] = useState(searchParams.get('q') || '')

  const handleSubmit = (event) => {
    event.preventDefault()
    /*encodeURIComponent gjør søkestrengen URL-trygg -> f.eks sånn at mellomrom og æøå kodes riktig
    OBS!!! her er det bestemt at parameteren heter q, kan hete hva som helst, men må da også endres i SearchResults..
    altså begge komponentene må være enige om samme navn for at det skal fungere*/
    /*trim() -> fjerner mellomrom hvis det er lagt til med et uhell*/
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Søk etter produkter..."
      />
      <button type="submit">Søk</button>
    </form>
  )
}
