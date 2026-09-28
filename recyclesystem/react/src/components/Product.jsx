import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../helpers/sanityClient'

/*
OVERSIKT:
- useParams
- useState, product: null - hentes fra Sanity, null = laster 
- useEffect
- GROQ
*/

/*oversetter statuskoder fra Sanity til lesbare norske ord som vises for brukeren*/
const statusLabels = {
  active: 'Aktiv',
  reserved: 'Reservert',
  sold: 'Solgt',
  archived: 'Arkivert'
}

/*PRODUKTSIDE - henter ett produkt med eier og og kategori via ID fra URL og viser alle detaljer  */ 
export default function Product() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)

  useEffect(() => {
    const fetchProduct = async () => {
      /*ingen slug i koden, men id fungrerer på samme måte
      [0] på slutten gir et objekt, ikke en array!
      - id er unik så det er alltid maks et treff*/
      const query = `*[_type == "product" && _id == $id][0]{
        _id,
        title,
        description,
        "imageUrl": image.asset->url,
        status,
        listingType,
        price,
        tradeWish,
        "subcategory": subcategory->{
          title,
          "category": category->title
        },
        "owner": owner->{
          _id, firstName, lastName, email, city
        }
      }`
      const result = await client.fetch(query, { id })
      setProduct(result)
    }
    fetchProduct()
  }, [id])

  /*guard-clause - hvis data ikke er hentet enda - stopp her - uten denne ville product.title 
  krasjet fordi product er satt til null i usestate.. slipper å pakke inn hele koden i if-else blokker!*/
  if (!product) return <p>Laster produkt...</p>

  return (
    <div className="product">
      <h1>{product.title}</h1>

      <img
        /*fallback bilde hvis produktet ikke har bilde i Sanity
        men er ikke et bilde, bare en ramme*/
        src={product.imageUrl || `https://placehold.co/400x400?text=${encodeURIComponent(product.title)}`}
        alt={product.title}
        /*IKKE BRA MED INLINE CSS*/
        style={{ maxWidth: 400 }}
      />

      <p>{product.description}</p>

      <ul>
        <li>Status: {statusLabels[product.status] ?? product.status}</li>
        <li>
          Kategori: {product.subcategory?.category} / {product.subcategory?.title}
        </li>
        <li>
          Type: {product.listingType === 'sale' ? 'Til salgs' : 'Til bytte'}
        </li>
        {product.listingType === 'sale' && <li>Pris: {product.price} kr</li>}
        {product.listingType === 'trade' && <li>Ønskes byttet mot: {product.tradeWish}</li>}
      </ul>

      <section className="owner-card">
        <h2>Eier</h2>
        <p>
          <Link to={`/profile/${product.owner._id}`}>
            {product.owner.firstName} {product.owner.lastName}
          </Link>
        </p>
        <p>{product.owner.email}</p>
        <p>{product.owner.city}</p>
      </section>
    </div>
  )
}
