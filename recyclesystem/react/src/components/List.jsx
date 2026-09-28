import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../helpers/sanityClient'

/*
OVERSIKT:
- useParams
    - henter det unike nummeret fra URL´en
- useState, list: null - listeobjekt med eier og produkter
- useEffect
- GROQ
*/

/*LIST - viser én lagret brukerliste med produkter */
export default function List() {
  const { id } = useParams()
  const [list, setList] = useState(null)

  useEffect(() => {
    const fetchList = async () => {
      /*owner-> følg referansen til ett objekt
      products[]-> følg referansen for hvert element i arrayet*/
      const query = `*[_type == "userList" && _id == $id][0]{
        _id,
        title,
        isPublic,
        "owner": owner->{ _id, firstName, lastName },
        "products": products[]->{
          _id, title, status, listingType, price, tradeWish, "slug": slug.current
        }
      }`
      /*$id er GROQ-parameter - tryggere enn å sette inn id direkte i strengen*/
      const result = await client.fetch(query, { id })
      setList(result)
    }
    fetchList()
  }, [id])

  /*guard-clause - sjekker om list er null -> list er satt til null fra start
  uten guard-clause vil list.title krasje appen, fordi man ikke kan kjøre .title på null
  gjør at all koden ikke begynner å kjøre med null data*/
  if (!list) return <p>Laster liste...</p>

  return (
    <div className="list">
      <h1>{list.title}</h1>
      <p>
        Eier:{' '}
        <Link to={`/profile/${list.owner._id}`}>
          {list.owner.firstName} {list.owner.lastName}
        </Link>
      </p>
      <p>{list.isPublic ? 'Offentlig liste' : 'Privat liste'}</p>

      {/*?. optional chaining (krasjer ikke hvis product er undefined)
      ?? 0 = viser 0 istedenfor ingenting i overskriften hvis listen er tom*/}
      <h2>Produkter ({list.products?.length ?? 0})</h2>
      {!list.products || list.products.length === 0 ? (
        <p>Ingen produkter i listen.</p>
      ) : (
        <ul>
          {list.products.map(product => (
            <li key={product._id}>
              <Link to={`/product/${product.slug}`}>{product.title}</Link>
              {' — '}
              {product.listingType === 'sale'
                ? `${product.price} kr`
                : `Bytte: ${product.tradeWish}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
