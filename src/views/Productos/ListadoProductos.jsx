import { useEffect, useState } from 'react';
import './ListadoProductos.css';
// import { useNavigate } from 'react-router-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getProductPath } from '../../helpers/productUrls';
import 'swiper/css';
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules"; // 👈 agregar Autoplay

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
const PRODUCTOS_POR_PAGINA = 20;

const BANNERS_CARRUSEL = [
  {
    image: "https://res.cloudinary.com/dvp0fdhyc/image/upload/v1798219474/Eleven_3D_1536x600_gjak56.png",
    alt: "Producto 3",
    href: "/Eleven_3D",
  },
  {
    image: "https://res.cloudinary.com/dvp0fdhyc/image/upload/v1794632638/cyc_x51std.png",
    alt: "Producto 3",
    href: "Cyc_",
  },
  {
    image: "https://res.cloudinary.com/dvp0fdhyc/image/upload/v1798294468/Casa_D%C3%ADaz_1536x600_twgrs2.png",
    alt: "Producto 1",
    href: "/Casa_Diaz_Naschel",
  },
  {
    image: "https://res.cloudinary.com/dvp0fdhyc/image/upload/v1785880915/img1_npzt1t.png",
    alt: "Producto 1",
    href: "",
  },
  {
    image: "https://res.cloudinary.com/dvp0fdhyc/image/upload/v1785888560/Sin_nombre_jnq2v0.png",
    alt: "Producto 2",
    href: "",
  },
  {
    image: "https://res.cloudinary.com/dvp0fdhyc/image/upload/v1792253750/ARTICA_tlfidl.jpg",
    alt: "Producto 3",
    href: "",
  },
];

const getOfferCategoryRank = (producto) => {
  const categoryName = producto.category?.name?.trim().toLowerCase();

  if (categoryName === 'oferta del día') return 0;
  if (categoryName === 'oferta de esta semana') return 1;
  if (categoryName === 'oferta navidad y reyes magos') return 2;
  return 3;
};

const sortProductsByOfferCategory = (productos) =>
  [...productos].sort(
    (firstProduct, secondProduct) =>
      getOfferCategoryRank(firstProduct) - getOfferCategoryRank(secondProduct)
  );

const fetchProductsByCreator = async (creatorEmail) => {
  const response = await fetch(
    `https://ecommerce-9558.onrender.com/products/by-creator?creatorEmail=${encodeURIComponent(creatorEmail)}`
  );

  if (!response.ok) {
    throw new Error("Error al obtener los productos del vendedor");
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("La respuesta de productos del vendedor no es válida");
  }

  return data;
};

const ListadoProductos = () => {
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [categoriaOferta, setCategoriaOferta] = useState('');
  const [page, setPage] = useState(1); // página actual
  const [hasMore, setHasMore] = useState(true); // controlar si hay más productos
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const creatorEmail = new URLSearchParams(location.search).get('creatorEmail');

  const esPaginaProductos = location.pathname === "/productos";

  const fetchProductos = async (
    pageNumber = 1,
    append = false,
    category = categoriaOferta
  ) => {
    try {
      setLoading(true);

      if (creatorEmail) {
        const data = await fetchProductsByCreator(creatorEmail);
        const sellerProducts = category
          ? data.filter((producto) => producto.category?.name === category)
          : data;

        setProductos(sortProductsByOfferCategory(sellerProducts));
        setError("");
        setHasMore(false);
        return;
      }

      const params = new URLSearchParams({
        page: String(pageNumber),
        limit: String(PRODUCTOS_POR_PAGINA),
        prioritizeOffers: 'true',
      });
      if (category) {
        params.set('category', category);
      }

      const response = await fetch(
        `https://ecommerce-9558.onrender.com/products?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Error al obtener los productos");
      }

      const data = await response.json();

      setProductos((prev) =>
        sortProductsByOfferCategory(
          append ? [...prev, ...data] : data
        )
      );

      setError("");
      setHasMore(data.length === PRODUCTOS_POR_PAGINA);
    } catch (error) {
      setError(error.message);

      if (!append) {
        setProductos([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchBusqueda = async (pageNumber = 1, append = false) => {
    if (busqueda.trim() === "") {
      return fetchProductos(pageNumber, append, categoriaOferta);
    }

    try {
      setLoading(true);

      if (creatorEmail) {
        const data = await fetchProductsByCreator(creatorEmail);
        const searchTerm = busqueda.trim().toLocaleLowerCase();
        const sellerProducts = data.filter((producto) =>
          producto.name?.toLocaleLowerCase().includes(searchTerm)
        );

        setProductos(sortProductsByOfferCategory(sellerProducts));
        setError("");
        setHasMore(false);
        return;
      }

      const response = await fetch(
        `https://ecommerce-9558.onrender.com/products/search?q=${encodeURIComponent(
          busqueda.trim()
        )}&page=${pageNumber}&limit=${PRODUCTOS_POR_PAGINA}`
      );

      if (!response.ok) {
        throw new Error("Error al buscar productos");
      }

      const data = await response.json();

      setProductos((prev) =>
        sortProductsByOfferCategory(
          append ? [...prev, ...data] : data
        )
      );

      setError("");
      setHasMore(data.length === PRODUCTOS_POR_PAGINA);
    } catch (error) {
      setError(error.message);

      if (!append) {
        setProductos([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos(page);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 200
      ) {
        if (hasMore && !loading) {
          const nextPage = page + 1;
          setPage(nextPage);
          busqueda.trim() === ''
            ? fetchProductos(nextPage, true, categoriaOferta)
            : fetchBusqueda(nextPage, true);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loading, busqueda, page, categoriaOferta]);

  const handleClick = (producto) => {
    navigate(getProductPath(producto));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    if (busqueda.trim()) {
      setCategoriaOferta('');
    }
    fetchBusqueda(1, false);
  };

  const handleOfferFilter = (category) => {
    const nextCategory = categoriaOferta === category ? '' : category;
    setCategoriaOferta(nextCategory);
    setBusqueda('');
    setPage(1);
    fetchProductos(1, false, nextCategory);
  };

  const formatPrice = (price, expiresAt, mostrarprecio) => {
    const validPrice = isNaN(price) ? 0 : parseFloat(price);

    // Si mostrarprecio es false → mostrar "Consultar"
    if (!mostrarprecio) {
      return 'Consultar';
    }

    // Si la oferta ya venció → mostrar "Consultar"
    if (new Date(expiresAt) < new Date()) {
      return 'Consultar';
    }

    // Si el precio es 1 → mostrar "Consultar"
    return validPrice === 1 ? 'Consultar' : `$${validPrice.toFixed(2)}`;
  };



 return (
  <>
    {esPaginaProductos && (
      <Helmet>
        <title>Productos | Conlara.com.ar</title>

        <meta
          name="description"
          content="Encontrá productos publicados por comercios, emprendedores y vendedores en Conlara.com.ar."
        />

        <meta
          name="robots"
          content="index, follow, max-image-preview:large"
        />

        <link
          rel="canonical"
          href="https://conlara.com.ar/productos"
        />

        <meta
          property="og:title"
          content="Productos | Conlara.com.ar"
        />

        <meta
          property="og:description"
          content="Encontrá productos publicados por comercios, emprendedores y vendedores en Conlara.com.ar."
        />

        <meta
          property="og:url"
          content="https://conlara.com.ar/productos"
        />

        <meta
          property="og:type"
          content="website"
        />

        <meta
          property="og:image"
          content="https://conlara.com.ar/imagen2.jpg"
        />
      </Helmet>
    )}

    <div className="listadoProductos listadoProductos--catalogo">
      <div className='botones_superiores'>
        <button
          type="button"
          className="telefonos_utiles"
          onClick={() => navigate("/InfoLaToma")}
        >
          Información La Toma
        </button>
        <button
          type="button"
          className="telefonos_utiles"
          onClick={() => navigate("/InfoNaschel")}
        >
          Información Naschel
        </button>
        <button
          type="button"
          className="telefonos_utiles"
          onClick={() => navigate("/InfoTilisarao")}
        >
          Información Tilisarao
        </button>
        <button className='telefonos_utiles' onClick={() => navigate('/servicios')}>Guia de Servicios</button>
      </div>
      {/* Buscador */}
      <form className="listadoProductos__buscador" onSubmit={handleSubmit}>
        {/* Carrusel de imágenes */}
        <Swiper
          spaceBetween={10}
          slidesPerView={3}
          navigation
          pagination={{ clickable: true }}
          autoplay={{
            delay: 2000, // ⏱ tiempo en ms entre cada slide
            disableOnInteraction: false, // sigue moviéndose aunque el usuario interactúe
            pauseOnMouseEnter: true, // 👈 se detiene si pasás el mouse encima
          }}
          breakpoints={{
            320: { slidesPerView: 1 },
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 }
          }}
          modules={[Navigation, Pagination, Autoplay]} // 👈 incluir Autoplay
        >
          {BANNERS_CARRUSEL.map(({ image, alt, href }) => (
            <SwiperSlide key={image}>
              {href ? (
                <a className="listadoProductos__bannerLink" href={href}>
                  <img src={image} alt={alt} />
                </a>
              ) : (
                <img src={image} alt={alt} />
              )}
            </SwiperSlide>
          ))}
        </Swiper>


        <input
          type="text"
          placeholder="Buscar productos..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button type="submit">🔍</button>
      </form>

      <div className="listadoProductos__filtrosOfertas">
        <button
          type="button"
          className="telefonos_utiles listadoProductos__filtroOferta"
          aria-pressed={categoriaOferta === 'Oferta del Día'}
          onClick={() => handleOfferFilter('Oferta del Día')}
        >
          Mostrar ofertas del día
        </button>
        <button
          type="button"
          className="telefonos_utiles listadoProductos__filtroOferta"
          aria-pressed={categoriaOferta === 'Oferta de esta Semana'}
          onClick={() => handleOfferFilter('Oferta de esta Semana')}
        >
          Mostrar ofertas de la semana
        </button>
        <button
          type="button"
          className="telefonos_utiles listadoProductos__filtroOferta listadoProductos__filtroOferta--festivo"
          aria-pressed={categoriaOferta === 'Oferta Navidad y Reyes Magos'}
          onClick={() => handleOfferFilter('Oferta Navidad y Reyes Magos')}
        >
          🎄 Ofertas de Navidad y Reyes Magos 🎁
        </button>
      </div>

      {error && <p className="listadoProductos__error">{error}</p>}

      <div className="listadoProductos__list">
        {productos.length === 0 && loading ? (
          <p>Cargando productos...</p>
        ) : productos.length === 0 && !error ? (
          <p>🤖</p>
        ) : (
          productos.map((producto) => (
            <div key={producto.id} className="listadoProductos__details">
              <div className="imagenContainer">
                <img
                  src={producto.imgUrl}
                  alt={`Imagen de ${producto.name}`}
                  className="listadoProductos__img"
                  loading="lazy"
                  decoding="async"
                />
                {producto.stock === 0 && (
                  <div className="agotadoOverlay">AGOTADO</div>
                )}
                {/* Overlay de OFERTA */}
                {producto.resaltaroferta && (
                  <div className="ofertaOverlay">OFERTA</div>
                )}

              </div>

              <h2>{producto.name}</h2>
              {formatPrice(
                producto.price,
                producto.expiresAt,
                producto.mostrarprecio
              ) !== 'Consultar' && (
                  <div className="price">
                    <span className="precioTexto">
                      Precio: {formatPrice(
                        producto.price,
                        producto.expiresAt,
                        producto.mostrarprecio
                      )}
                    </span>
                  </div>
                )}
              <button
                className="meInteresaBoton"
                onClick={() => handleClick(producto)}
              >
                Ver Detalles
              </button>
            </div>

          ))
        )}
      </div>


      {loading && productos.length > 0 && (
        <p className="listadoProductos__cargandoMas">
          Cargando más productos... 😉
        </p>
      )}

      {creatorEmail && (
        <div className="listadoProductos__volverVendedor">
          <button
            type="button"
            className="meInteresaBoton"
            onClick={() => navigate(location.state?.returnTo || "/productos")}
          >
            Volver
          </button>
        </div>
      )}
    </div>
  </>
 );
};

export default ListadoProductos;
// onClick={() => navigate('/servicios')}