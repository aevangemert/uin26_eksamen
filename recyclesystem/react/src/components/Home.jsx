import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../helpers/sanityClient'

/*
OVERSIKT:
- 2x useState
- useEffect
- GROQ slice
    - [0...5] = slice, henter maks 5 resultater (indeks 0 til 4). tilsvarer LIMIT 5 i SQL
    - | order(_createdAt desc) = nyeste først
- ingen props
*/

/*FORSIDE - viser de 5 nyeste produktene til salgs og til bytte i én samlet GROQ-spørring*/
export default function Home() {
  //forSale = salgsannonser
  const [forSale, setForSale] = useState([])
  //forTrade = bytteannonser
  const [forTrade, setForTrade] = useState([])

  useEffect(() => {
    const fetchProducts = async () => {
      /*GROQ-spørring
      returnerer et objekt med to nøkler. effektivt for det er bare en nettverksforespørsel*/
      const query = `{
        "forSale": *[_type == "product" && status == "active" && listingType == "sale"]
          | order(_createdAt desc)[0...5]{
            _id, title, price
          },
        "forTrade": *[_type == "product" && status == "active" && listingType == "trade"]
          | order(_createdAt desc)[0...5]{
            _id, title, tradeWish
          }
      }`
      /*fetch returnerer to lister, maks 5 resultater?*/
      const result = await client.fetch(query)
      setForSale(result.forSale)
      setForTrade(result.forTrade)
    }
    fetchProducts()
  }, [])

  return (
    <div>
      <section>
        <h2>Nyeste produkter til salgs</h2>
        {/*hvis ingen podukter er til salgs(tom) så vises det en fallback melding*/}
        {forSale.length === 0 ? (
          <p>Ingen produkter til salgs.</p>
        ) : (
          <ul>
            {/*key={product._id} - react trenger en unik nøkkel for å holde styr på elementer i en liste*/}
            {forSale.map(product => (
              <li key={product._id}>
                <Link to={`/product/${product._id}`}>{product.title}</Link>
                {' — '}{product.price} kr
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Nyeste produkter til bytte</h2>
        {forTrade.length === 0 ? (
          <p>Ingen produkter til bytte.</p>
        ) : (
          <ul>
            {forTrade.map(product => (
              <li key={product._id}>
                <Link to={`/product/${product._id}`}>{product.title}</Link>
                {' — '}Bytte: {product.tradeWish}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
