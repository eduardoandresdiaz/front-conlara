import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet';
import { getProductPath } from '../../helpers/productUrls';
import { cargarPreciosGranos } from '../../helpers/grainQuotes.js';

import './PerfilPublico.css';

const API_BASE = 'https://ecommerce-9558.onrender.com';
const FALLBACK_USER_IMG = '/imagen2.jpg';
const FALLBACK_PRODUCT_IMG = '/imagen2.jpg';
const RADAR_COORDINATES = {
  naschel: [-32.956, -65.441],
  'la toma': [-33.053, -65.624],
  tilisarao: [-32.73, -65.29],
  concaran: [-32.56081, -65.24452],
  renca: [-32.77165, -65.3642],
  'santa rosa del conlara': [-32.3428, -65.20506],
  merlo: [-32.34288, -65.01396],
  carpinteria: [-32.41011, -65.01002],
  'los molles': [-32.43854, -65.00976],
  cortaderas: [-32.5052, -64.99222],
  'villa elena': [-32.65, -64.91],
  'villa larca': [-32.61748, -64.98145],
  papagayos: [-32.67536, -64.98792],
  'villa del carmen': [-32.93998, -65.03896],
  'la punilla': [-33.14339, -65.08526],
  'paso grande': [-32.87737, -65.63505],
};

const normalizeCity = (city = '') =>
  city
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

const formatMarketNumber = (value) =>
  typeof value === 'number' && Number.isFinite(value)
    ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(value)
    : 'No disponible';

// Componente de tarjeta reutilizable (autocontenido para pegar directo)
function ProductCard({ producto, onClick, showOverlays = true }) {
  const imgSrc = producto.imgUrl || FALLBACK_PRODUCT_IMG;
  const expired = producto.expiresAt && new Date(producto.expiresAt) < new Date();

  const formatPrice = (price, expiresAt, mostrarprecio = true) => {
    if (mostrarprecio === false) return 'Consultar';
    if (expiresAt && new Date(expiresAt) < new Date()) return 'Consultar';
    const validPrice = isNaN(price) ? 0 : parseFloat(price);
    return validPrice === 1 ? 'Consultar' : `$${validPrice.toFixed(2)}`;
  };

  return (
    <div className="listadoProductos__details">
      <div className="imagenContainer">
        <img
          src={imgSrc}
          alt={producto.name || 'Producto'}
          onError={(e) => { e.currentTarget.src = FALLBACK_PRODUCT_IMG; }}
        />
        {showOverlays && producto.stock === 0 && (
          <div className="agotadoOverlay">AGOTADO</div>
        )}
        {showOverlays && producto.resaltaroferta && !expired && (
          <div className="ofertaOverlay">OFERTA</div>
        )}
      </div>

      <h2>{producto.name}</h2>

      <div className="price">
        <span aria-label={`Precio del producto ${producto.name}`}>
          Precio: {formatPrice(producto.price, producto.expiresAt, producto.mostrarprecio)}
        </span>
      </div>

      <button
        className="meInteresaBoton"
        onClick={() => onClick(producto)}
        aria-label={`Ver detalles de ${producto.name}`}
        type="button"
      >
        Me Interesa
      </button>
    </div>
  );
}

const PerfilPublico = () => {
  const { nickname } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [mostrarRadar, setMostrarRadar] = useState(false);
  const [mostrarPrecios, setMostrarPrecios] = useState(false);
  const [preciosGranos, setPreciosGranos] = useState(null);
  const [cotizacionDolar, setCotizacionDolar] = useState(null);
  const [cargandoPrecios, setCargandoPrecios] = useState(false);
  const [errorPrecios, setErrorPrecios] = useState('');
  const [error, setError] = useState('');
  const [loadingUsuario, setLoadingUsuario] = useState(false);
  const [loadingProductos, setLoadingProductos] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!nickname) return;
    setError('');
    setUsuario(null);
    setProductos([]);
    setLoadingUsuario(true);

    const source = axios.CancelToken.source();

    const fetchUsuario = async () => {
      try {
        const res = await axios.get(
          `${API_BASE}/users/nickname/${encodeURIComponent(nickname)}`,
          { cancelToken: source.token }
        );
        setUsuario(res.data);
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error('Error al obtener usuario:', err);
          setError('Usuario no encontrado');
        }
      } finally {
        setLoadingUsuario(false);
      }
    };

    fetchUsuario();

    return () => {
      source.cancel('PerfilPublico desmontado - cancelar fetchUsuario');
    };
  }, [nickname]);

  useEffect(() => {
    if (!usuario || !usuario.email) return;
    setError('');
    setLoadingProductos(true);

    const source = axios.CancelToken.source();

    const fetchProductos = async () => {
      try {
        const res = await axios.get(
          `${API_BASE}/products/by-creator?creatorEmail=${encodeURIComponent(usuario.email)}`,
          { cancelToken: source.token }
        );
        setProductos(res.data || []);
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error('Error al obtener productos:', err);
          setError('Error al obtener productos');
        }
      } finally {
        setLoadingProductos(false);
      }
    };

    fetchProductos();

    return () => {
      source.cancel('PerfilPublico desmontado - cancelar fetchProductos');
    };
  }, [usuario]);

  const handleClick = (producto) => navigate(getProductPath(producto));

  const normalizarTexto = (texto = '') =>
    texto
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const terminoBusqueda = normalizarTexto(busqueda);
  const productosFiltrados = terminoBusqueda
    ? productos.filter((producto) =>
        normalizarTexto(producto.name).includes(terminoBusqueda)
      )
    : productos;

  const currentUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://conlara.com.ar/usuarios/${encodeURIComponent(nickname)}`;
  const radarCoordinates = RADAR_COORDINATES[normalizeCity(usuario?.city)];
  const radarUrl = radarCoordinates
    ? `https://embed.windy.com/embed2.html?lat=${radarCoordinates[0]}&lon=${radarCoordinates[1]}&zoom=10&level=surface&overlay=radar&product=radar`
    : null;

  const handleTogglePrecios = async () => {
    if (mostrarPrecios) {
      setMostrarPrecios(false);
      return;
    }

    setMostrarPrecios(true);
    if (cargandoPrecios || (preciosGranos && cotizacionDolar)) {
      return;
    }

    setCargandoPrecios(true);
    setErrorPrecios('');

    const [granosResult, dolarResult] = await Promise.allSettled([
      cargarPreciosGranos(),
      fetch('https://dolarapi.com/v1/dolares/oficial').then((response) => {
        if (!response.ok) {
          throw new Error(`Error HTTP ${response.status}`);
        }
        return response.json();
      }),
    ]);

    const errores = [];
    if (granosResult.status === 'fulfilled') {
      setPreciosGranos(granosResult.value);
    } else {
      console.error('Error obteniendo precios de granos:', granosResult.reason);
      errores.push('las cotizaciones de granos');
    }

    if (dolarResult.status === 'fulfilled') {
      setCotizacionDolar(dolarResult.value);
    } else {
      console.error('Error obteniendo cotización del dólar:', dolarResult.reason);
      errores.push('el dólar oficial');
    }

    if (errores.length > 0) {
      setErrorPrecios(`No se pudieron cargar ${errores.join(' ni ')}.`);
    }

    setCargandoPrecios(false);
  };

  if (error) {
    return (
      <div className="listadoProductos">
        <p className="listadoProductos__error" role="alert">{error}</p>
      </div>
    );
  }

  if (loadingUsuario) {
    return (
      <div className="listadoProductos" aria-live="polite">
        <p>Cargando usuario...</p>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="listadoProductos" aria-live="polite">
        <p>Usuario no encontrado.</p>
      </div>
    );
  }
  // función para formatear nickname (colocala arriba del return)
const formatNickname = (nick = '') => {
  if (!nick) return '';
  return nick
    .replace(/[-_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
};
const formatPhone = (phone = '') => {
  if (!phone) return '';
  return phone.replace(/^\+54/, '').trim();
};


  return (
    <>
      {/* <Helmet>
        <title>Perfil de {usuario?.nickname}</title>
        <meta name="description" content={`Mira los productos publicados por ${usuario?.nickname}`} />
        <meta property="og:title" content={`Perfil de usuario: ${usuario?.nickname}`} />
        <meta property="og:description" content={`Mira los productos publicados por ${usuario?.nickname}`} />
        <meta property="og:image" content={usuario?.imgUrlUser || FALLBACK_USER_IMG} />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:type" content="website" />
      </Helmet> */}
      <Helmet>
  <title>Perfil de {formatNickname(usuario?.nickname)}</title>
  <meta name="description" content={`Mira los productos publicados por ${formatNickname(usuario?.nickname)}`} />

  {/* Open Graph */}
  <meta property="og:title" content={`Perfil de usuario: ${formatNickname(usuario?.nickname)}`} />
  <meta property="og:description" content={`Mira los productos publicados por ${formatNickname(usuario?.nickname)}`} />
  <meta property="og:image" content={usuario?.imgUrlUser || FALLBACK_USER_IMG} />
  <meta property="og:image:secure_url" content={usuario?.imgUrlUser || FALLBACK_USER_IMG} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={`Foto de ${formatNickname(usuario?.nickname)}`} />
  <meta property="og:locale" content="es_AR" />
  <meta property="og:site_name" content="Conlara.com.ar" />
  <meta property="og:url" content={currentUrl} />
  <meta property="og:type" content="website" />
  <link rel="canonical" href={currentUrl} />

  {/* Twitter card */}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={`Perfil de ${formatNickname(usuario?.nickname)}`} />
  <meta name="twitter:description" content={`Mira los productos publicados por ${formatNickname(usuario?.nickname)}`} />
  <meta name="twitter:image" content={usuario?.imgUrlUser || FALLBACK_USER_IMG} />

  {/* Opcional: app id si tenés una app de Facebook */}
  {/* <meta property="fb:app_id" content="TU_FB_APP_ID" /> */}
</Helmet>


      <div className="listadoProductos">
        <h1 style={{ textAlign: 'center' }}>{formatNickname(usuario?.nickname)}</h1>

        <div className="perfilPublico__imagen">
  <img
    src={usuario.imgUrlUser || FALLBACK_USER_IMG}
    alt={`Foto de ${formatNickname(usuario?.nickname) || 'usuario'}`}
    onError={(e) => { e.currentTarget.src = FALLBACK_USER_IMG; }}
  />
  
  

  {/* 🔥 Datos de contacto */}
<div className="perfilPublico__contacto">
  {usuario.phone && (
    <p>
      📞 Teléfono: <a href={`tel:${usuario.phone}`}>{formatPhone(usuario.phone)}</a>
    </p>
  )}
  {usuario.address && (
    <p>
      📍 Dirección: {usuario.address} {usuario.city}
    </p>
  )}


  
</div>

  

  
 
</div>

        <section className="perfilPublico__radarClima">
          {radarUrl ? (
            <>
              <button
                type="button"
                className="perfilPublico__radarToggle"
                aria-expanded={mostrarRadar}
                aria-controls="radarClimaVendedor"
                onClick={() => setMostrarRadar((mostrar) => !mostrar)}
              >
                {mostrarRadar ? 'Ocultar Radar de tormentas' : 'Ver Radar De tormentas'}
              </button>
              {mostrarRadar && (
                <div id="radarClimaVendedor">
                  <h2>🌦️ Radar meteorológico{usuario.city ? ` - ${usuario.city}` : ''}</h2>
                  <iframe
                    title={`Radar meteorológico de ${usuario.city}`}
                    src={radarUrl}
                    loading="lazy"
                    allowFullScreen
                  />
                </div>
              )}
            </>
          ) : (
            <p>No hay una ubicación de radar configurada para esta localidad.</p>
          )}
        </section>

        <section className="perfilPublico__precios">
          <button
            type="button"
            className="perfilPublico__radarToggle"
            aria-expanded={mostrarPrecios}
            aria-controls="preciosGranosDolarVendedor"
            onClick={handleTogglePrecios}
          >
            {mostrarPrecios
              ? 'Ocultar Precios de Granos y el Dolar'
              : 'Ver Precios de Granos y el Dolar'}
          </button>

          {mostrarPrecios && (
            <div id="preciosGranosDolarVendedor" className="perfilPublico__preciosPanel">
              <h2>🌾 Cotizaciones de granos y dólar</h2>
              {cargandoPrecios && <p>Cargando cotizaciones...</p>}
              {errorPrecios && <p role="alert">{errorPrecios}</p>}

              {preciosGranos && (
                <>
                  <div className="perfilPublico__preciosGrid">
                    {[
                      { clave: 'maiz', nombre: 'Maíz', icono: '🌽' },
                      { clave: 'soja', nombre: 'Soja', icono: '🫘' },
                      { clave: 'girasol', nombre: 'Girasol', icono: '🌻' },
                      { clave: 'trigo', nombre: 'Trigo', icono: '🌾' },
                      { clave: 'sorgo', nombre: 'Sorgo', icono: '🟤' },
                    ].map(({ clave, nombre, icono }) => {
                      const grano = preciosGranos.granos?.[clave];
                      return (
                        <article className="perfilPublico__precioCard" key={clave}>
                          <h3>{icono} {nombre}</h3>
                          <p>ARS/t: {formatMarketNumber(grano?.ars_tn)}</p>
                          <p>USD/t: {formatMarketNumber(grano?.usd_tn)}</p>
                        </article>
                      );
                    })}
                  </div>
                  {preciosGranos.fecha && (
                    <p className="perfilPublico__fuentePrecios">
                      Rueda del {new Date(`${preciosGranos.fecha}T12:00:00`).toLocaleDateString('es-AR')}.{' '}
                      Fuente: <a href="https://granos.ar" target="_blank" rel="noopener noreferrer">granos.ar</a>
                    </p>
                  )}
                </>
              )}

              {cotizacionDolar && (
                <article className="perfilPublico__precioCard perfilPublico__dolarCard">
                  <h3>💱 Dólar oficial</h3>
                  <p>Compra: ${formatMarketNumber(cotizacionDolar.compra)}</p>
                  <p>Venta: ${formatMarketNumber(cotizacionDolar.venta)}</p>
                  {cotizacionDolar.fechaActualizacion && (
                    <p className="perfilPublico__fuentePrecios">
                      Actualizado: {new Date(cotizacionDolar.fechaActualizacion).toLocaleString('es-AR')}
                    </p>
                  )}
                  <p className="perfilPublico__fuentePrecios">
                    Fuente: <a href="https://dolarapi.com" target="_blank" rel="noopener noreferrer">DolarApi</a>
                  </p>
                </article>
              )}
            </div>
          )}
        </section>

        <div className="compartirFacebook">
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="botonFacebook"
            aria-label="Compartir perfil en Facebook"
          >
            Compartir en Facebook
          </a>
        </div>

        <form
          className="perfilPublico__buscador"
          onSubmit={(event) => event.preventDefault()}
          role="search"
        >
          <label htmlFor="busquedaPerfil">Buscar productos de {formatNickname(usuario?.nickname)}</label>
          <input
            id="busquedaPerfil"
            type="search"
            placeholder="Buscar por nombre..."
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            autoComplete="off"
          />
          {busqueda && (
            <button type="button" onClick={() => setBusqueda('')}>
              Limpiar
            </button>
          )}
        </form>

        <div className="listadoProductos__list" aria-live="polite">
          {loadingProductos ? (
            <p>Cargando productos...</p>
          ) : productos.length === 0 ? (
            <p>Cargando....</p>
          ) : productosFiltrados.length === 0 ? (
            <p>No se encontraron productos que coincidan con "{busqueda}".</p>
          ) : (
            productosFiltrados.map((producto) => (
              <ProductCard
                key={producto.id}
                producto={producto}
                onClick={handleClick}
                showOverlays={true}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default PerfilPublico;
