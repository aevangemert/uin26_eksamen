
/*
OVERSIKT:
- ingen state -> stateless!!!
- ingen data
- ingen props
- ingen hooks
- ikke alle react-komponenter trenger state -> ren presentasjonskonponent
*/

/*404-side -> vises når ingen rute matcher*/
export default function Show404() {
    return (
        <div>
            <img src="./404.png" alt="404 Not Found" style={{ maxWidth: '100%', margin: '20px 0' }} />
            <p>Sorry, the page you are looking for does not exist or are currently being built. The builders are a shopping bag and a dog, so this might take some time...</p>
        </div>
    )
}
