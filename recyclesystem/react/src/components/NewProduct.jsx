import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../helpers/sanityClient'
import './NewProduct.css'

/*
OVERSIKT:
- prop: loggedInUser: som eies av app og sendes inn fra foreldrekomponenten
    - brukes til å vise/skjule skjema og til å sette eier på produkt ved opprettelse
- useState x9
    1. subcategories: [] -> fra Sanity, fylles inn select-dropdown
    2. title: '' -> skjemafelt
    3. description: '' -> skjemafelt
    4. subcategoryId: '' -> valgt underkategori
    5. listingType: 'sale' -> sale eller trade
    6. price: '' -> vises kun hvis sale
    7. tradeWish: '' -> vises kun hvis trade
    8. submitting: false -> deaktiverer skjema under sending
    9. error: null -> viser feilmelding
- useEffect: [] -> henter underkategorier én gang
- useNavigate: hook fra react-router-dom -> gjør at man navigerer til produktsiden etter opprettelse
    - react-router-dom: bibliotek som gir react appen navigasjon, muligheten til å ha flere "sider"
      uten at nettleseren faktisk laster en ny side
- client.create(): -> skriver til sanity, ingen fetch!!
*/

/*SKJEMA FOR Å OPPRETTE NYTT PRODUKT - henter underkategorier fra Sanity ved Mount,
validerer input og skriver nytt produkt-dokument til Sanity ved submit*/
export default function NewProduct({ loggedInUser }) {

  const navigate = useNavigate()

  const [subcategories, setSubcategories] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subcategoryId, setSubcategoryId] = useState('')
  const [listingType, setListingType] = useState('sale')
  const [price, setPrice] = useState('')
  const [tradeWish, setTradeWish] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchSubcategories = async () => {
      const query = `*[_type == "subcategory"] | order(title asc){
        _id, title, "category": category->title
      }`
      const data = await client.fetch(query)
      setSubcategories(data)
    }
    fetchSubcategories()
  }, [])

  /*guard-clause - tidlig retur hvis ikke logget inn, skjemaet rendres aldri
  hvis brukeren ikke er logget inn - stopp her ("dørvakt") -> resten av komponenten kjøres ikke*/
  if (!loggedInUser) {
    return <p>Du må være logget inn for å legge ut et produkt.</p>
  }

  /*event.preventDefault() hindrer nettleseren fra å sende skjemaet som vanlig HTML (ville lastet siden på nytt)*/
  const handleSubmit = async (event) => {
    event.preventDefault()
    /*validering - sjekker at påkrevde felt er fylt ut før vi sender til Sanity*/
    setError(null)

    if (!title.trim()) {
      setError('Tittel er påkrevd.')
      return
    }
    if (!subcategoryId) {
      setError('Velg en underkategori.')
      return
    }
    if (listingType === 'sale' && !price.trim()) {
      setError('Pris er påkrevd for salg.')
      return
    }
    if (listingType === 'trade' && !tradeWish.trim()) {
      setError('Beskriv hva du ønsker å bytte mot.')
      return
    }

    setSubmitting(true)
    try {
      /*id blir automatisk opprettet av Sanity slik at man kan mappe gjennom senere
      newProduct er hele det ferdige dokumentet som sanity returnerer (med id!)*/
      const newProduct = await client.create({
        _type: 'product',
        title: title.trim(),
        description: description.trim(),
        status: 'active',
        listingType,

        //SLUG
        // slug: {
        //   _type: 'slug',
        //   current: title.trim().toLowerCase().replace(/\s+/g, '-')
        // },

        /*owner og subcategory lagres som referanser i Sanity - ikke hele objektet, bare id´en*/
        owner: { _type: 'reference', _ref: loggedInUser._id },
        subcategory: { _type: 'reference', _ref: subcategoryId },
        /*spred-operator - bare det relevante feltet sendes, spread av {} tilføyer ingenting */
        ...(listingType === 'sale' ? { price: price.trim() } : {}),
        ...(listingType === 'trade' ? { tradeWish: tradeWish.trim() } : {})
      })
      navigate(`/product/${newProduct._id}`)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    //skjemafelt!!
    <div>
      <h1>Legg ut nytt produkt</h1>
      <form onSubmit={handleSubmit} className="product-form">
        <p>
          <label>
            Tittel:{' '}
            {/*alle inputfelt følger samme mønster: value={state} + onChange={setter} = controlled component
            react styrer verdien, ikke DOM-en*/}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting} /*deaktivert mens skjemaet sendes*/
            />
          </label>
        </p>

        <p>
          <label>
            Beskrivelse:<br />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
              rows={4}
            />
          </label>
        </p>

        <p>
          <label>
            Underkategori:{' '}
            <select
              value={subcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              disabled={submitting}
            >
              <option value="">— velg underkategori —</option>
              {subcategories.map(sc => (
                <option key={sc._id} value={sc._id}>
                  {sc.category} / {sc.title}
                </option>
              ))}
            </select>
          </label>
        </p>

        <fieldset disabled={submitting}>
          <legend>Type</legend>
          <label>
            <input
              type="radio"
              name="listingType"
              value="sale"
              checked={listingType === 'sale'}
              onChange={(e) => setListingType(e.target.value)}
            />
            {' '}Til salgs
          </label>
          {' '}
          <label>
            <input
              type="radio"
              name="listingType"
              value="trade"
              checked={listingType === 'trade'}
              onChange={(e) => setListingType(e.target.value)}
            />
            {' '}Til bytte
          </label>
        </fieldset>

        {/*betinget rendering - viser kun prisfeltet hvis listingType er sale*/}
        {listingType === 'sale' && (
          <p>
            <label>
              Pris (kr):{' '}
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={submitting}
              />
            </label>
          </p>
        )}

        {/*betinget rendering - viser kun byttefeltet hvis listingType er trade*/}
        {listingType === 'trade' && (
          <p>
            <label>
              Ønskes byttet mot:<br />
              <textarea
                value={tradeWish}
                onChange={(e) => setTradeWish(e.target.value)}
                disabled={submitting}
                rows={3}
              />
            </label>
          </p>
        )}

        {error && <p className="form-error">{error}</p>}

        <p>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Legger ut…' : 'Legg ut produkt'}
          </button>
        </p>
      </form>
    </div>
  )
}
