import "./App.css";
import Home from "./views/Home/Home";
import Login from "./views/Login/Login";
import MisProductos from "./views/MisProductos/MisProductos";
import Register from "./views/Register/Register";
import { Routes, Route, useLocation } from "react-router-dom"; // ⬅️ importá useLocation
import NavBar from "./components/NavBar/NavBar";
import CreateAppointment from "./views/CreateAppointment/CreateAppointment";
import MenuAppointment from "./views/MenuAppointment/MenuAppointment";
import ViewAppointment from "./views/ViewAppointment/ViewAppointment";
import CancelAppointment from "./views/CancelAppointment/CancelAppointment";
import ListadoProductos from "./views/Productos/ListadoProductos";
import ModifyProduct from "./views/ModifyProduct/ModifyProduct";
import DetallesProducto from "./views/Detalles/Detalles";
import Perfil from "./views/Perfil/Perfil";
import { HelmetProvider } from "react-helmet-async";
import { useEffect } from "react";
import PerfilPublico from "./views/PerfilPublico/PerfilPublico";
import HistoriaLaToma from "./views/HistoriaLaToma/HistoriaLaToma";
import HistoriaNaschel from "./views/HistoriaNaschel/HistoriaNaschel";
import InfoLaToma from "./views/InfoLaToma/InfoLaToma";
import InfoNaschel from "./views/InfoNaschel/InfoNaschel";
import InfoTilisarao from "./views/InfoTilisarao/InfoTilisarao";
import Carrusell from "./views/Carrusell/Carrusell";
import ListadoUsuarios from "./views/Ranger0750/ListadoUsuarios";
import Servicios from "./views/Servicios/Servicios";
import SobreNosotros from "./views/SobreNosotros/SobreNosotros";
import Pedidos from "./views/Pedidos/Pedidos";
import AgregarPedido from "./views/AgregarPedido/AgregarPedido";
import VerFaltantes from "./views/VerFaltantes/VerFaltantes";
import Empleados from "./views/Empleados/Empleados";
import HistorialActividad from "./views/HistorialActividad/HistorialActividad";

function App() {
  const location = useLocation();

  // useEffect(() => {
  //   localStorage.removeItem("user");
  // }, []);

  useEffect(() => {
    console.log("Ruta actual:", location.pathname); // ⬅️ Log de ruta
  }, [location]);

  return (
    <HelmetProvider>
      <div style={{ marginTop: "115px" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/MisProductos" element={<MisProductos />} />
          <Route path="/NuevoProducto" element={<CreateAppointment />} />
          <Route path="/createAppointments" element={<CreateAppointment />} />
          <Route path="/MenuPublicar" element={<MenuAppointment />} />
          <Route path="/MenuAppointment" element={<MenuAppointment />} />
          <Route path="/ViewAppointment" element={<ViewAppointment />} />
          <Route path="/CancelAppointment" element={<CancelAppointment />} />
          <Route path="/productos" element={<ListadoProductos />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/ModifyProduct/:id" element={<ModifyProduct />} />
          <Route path="/productos/share/:slug/:id" element={<DetallesProducto />} />
          <Route path="/productos/:id" element={<DetallesProducto />} />
          <Route path="/productos/share/:id" element={<DetallesProducto />} />
          <Route path="/productos/:slug/:id" element={<DetallesProducto />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/agregar-pedido"element={<AgregarPedido />}/>
          <Route
  path="/ver-faltantes"
  element={<VerFaltantes />}
/>
          <Route path="/empleados" element={<Empleados />} />
          <Route path="/historial-actividad" element={<HistorialActividad />} />
          <Route path="/:nickname" element={<PerfilPublico />} />
          <Route path="/historiaLaToma" element={<HistoriaLaToma />} />
          <Route path="/historiaNaschel" element={<HistoriaNaschel />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/infoLaToma" element={<InfoLaToma />} />
          <Route path="/infoNaschel" element={<InfoNaschel />} />
          <Route path="/infoTilisarao" element={<InfoTilisarao />} />
          <Route path="/carrusel" element={<Carrusell />} />
          <Route path="/x28x" element={<ListadoUsuarios />} />
          <Route path="/sobre-nosotros" element={<SobreNosotros />} />
          
          {/* <Route path="/perfil/:nickname" element={<PerfilPublico />} /> */}

        </Routes>
      <NavBar />
      </div>
    </HelmetProvider>
  );
}

export default App;


// import "./App.css";
// import Home from "./views/Home/Home";
// import Login from "./views/Login/Login";
// import MisProductos from "./views/MisProductos/MisProductos";
// import Register from "./views/Register/Register";
// import { Routes, Route } from "react-router-dom";
// import NavBar from "./components/NavBar/NavBar";
// import CreateAppointment from "./views/CreateAppointment/CreateAppointment";
// import MenuAppointment from "./views/MenuAppointment/MenuAppointment";
// import ViewAppointment from "./views/ViewAppointment/ViewAppointment";
// import CancelAppointment from "./views/CancelAppointment/CancelAppointment";
// import ListadoProductos from "./views/Productos/ListadoProductos";
// import ModifyProduct from "./views/ModifyProduct/ModifyProduct";
// import DetallesProducto from "./views/Detalles/Detalles"; // Importando el componente de detalles
// import Perfil from "./views/Perfil/Perfil"; // Importa el nuevo componente
// import { HelmetProvider } from "react-helmet-async"; // HelmetProvider para metadatos dinámicos
// import { useEffect } from "react";

// function App() {
//   useEffect(() => {
//     // Limpiar el localStorage cuando la aplicación se monte
//     localStorage.removeItem("user");
//   }, []);

//   return (
//     <HelmetProvider>
//       <NavBar />
//       <div style={{ marginTop: "60px" }}>
//         <Routes>
//           <Route path="/" element={<Home />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />
//           <Route path="/MisProductos" element={<MisProductos />} />
//           <Route path="/createAppointments" element={<CreateAppointment />} />
//           <Route path="/MenuAppointment" element={<MenuAppointment />} />
//           <Route path="/ViewAppointment" element={<ViewAppointment />} />
//           <Route path="/CancelAppointment" element={<CancelAppointment />} />
//           <Route path="/productos" element={<ListadoProductos />} />
//           <Route path="/ModifyProduct/:id" element={<ModifyProduct />} />
//           <Route path="/productos/:id" element={<DetallesProducto />} /> {/* Detalles producto */}
//           <Route path="/productos/share/:id" element={<DetallesProducto />} /> {/* Ruta para productos compartidos */}

//           <Route path="/perfil" element={<Perfil />} /> {/* Nueva ruta */}
//         </Routes>
//       </div>
//     </HelmetProvider>
//   );
// }

// export default App;

// import "./App.css";
// import Home from './views/Home/Home';
// import Login from "./views/Login/Login";
// import MisProductos from './views/MisProductos/MisProductos';
// import Register from "./views/Register/Register";
// import { Routes, Route } from "react-router-dom";
// import NavBar from "./components/NavBar/NavBar";
// import CreateAppointment from "./views/CreateAppointment/CreateAppointment";
// import MenuAppointment from "./views/MenuAppointment/MenuAppointment";
// import ViewAppointment from "./views/ViewAppointment/ViewAppointment";
// import CancelAppointment from "./views/CancelAppointment/CancelAppointment";
// import ListadoProductos from './views/Productos/ListadoProductos';
// import ModifyProduct from './views/ModifyProduct/ModifyProduct';
// import DetallesProducto from "./views/Detalles/Detalles"; // Importando el componente de detalles
// import Perfil from './views/Perfil/Perfil'; // Importa el nuevo componente
// import { useEffect } from "react";

// function App() {
//   useEffect(() => {
//     // Limpiar el localStorage cuando la aplicación se monte
//     localStorage.removeItem("user");
//   }, []); 
  
//   return (
//     <>
//       <NavBar />
      
//       <div style={{ marginTop: '60px' }}>
//         <Routes>
//           <Route path="/" element={<Home />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />
//           <Route path="/MisProductos" element={<MisProductos />} />
//           <Route path="/createAppointments" element={<CreateAppointment />} />
//           <Route path="/MenuAppointment" element={<MenuAppointment />} />
//           <Route path="/ViewAppointment" element={<ViewAppointment />} />
//           <Route path="/CancelAppointment" element={<CancelAppointment />} />
//           <Route path="/productos" element={<ListadoProductos />} />
//           <Route path="/ModifyProduct/:id" element={<ModifyProduct />} />
//           <Route path="/productos/:id" element={<DetallesProducto />} /> {/* Detalles producto */}
//           <Route path="/perfil" element={<Perfil />} /> {/* Nueva ruta */}
          
//         </Routes>
//       </div>
      
//     </>
//   );
// }

// export default App;

// import "./App.css";
// import Home from './views/Home/Home';
// import Login from "./views/Login/Login";
// import MisProductos from './views/MisProductos/MisProductos';
// import Register from "./views/Register/Register";
// import { Routes, Route } from "react-router-dom";
// import NavBar from "./components/NavBar/NavBar";
// import CreateAppointment from "./views/CreateAppointment/CreateAppointment";
// import MenuAppointment from "./views/MenuAppointment/MenuAppointment";
// import ViewAppointment from "./views/ViewAppointment/ViewAppointment";
// import CancelAppointment from "./views/CancelAppointment/CancelAppointment";
// import ListadoProductos from './views/Productos/ListadoProductos';
// import ModifyProduct from './views/ModifyProduct/ModifyProduct';
// import { useEffect } from "react";

// function App() {
//   useEffect(() => {
//     // Limpiar el localStorage cuando la aplicación se monte
//     localStorage.removeItem("user");
//   }, []); 
  
//   return (
//     <>
      
//       <NavBar />
      
//       <div style={{ marginTop: '60px' }}>
//         <Routes>
//           <Route path="/" element={<Home />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />
//           <Route path="/MisProductos" element={<MisProductos />} />
//           <Route path="/createAppointments" element={<CreateAppointment />} />
//           <Route path="/MenuAppointment" element={<MenuAppointment />} />
//           <Route path="/ViewAppointment" element={<ViewAppointment />} />
//           <Route path="/CancelAppointment" element={<CancelAppointment />} />
//           <Route path="/productos" element={<ListadoProductos />} />
//           <Route path="/ModifyProduct/:id" element={<ModifyProduct />} />

        
//         </Routes>
//       </div>
//       <ListadoProductos />
//     </>
//   );
// }

// export default App;
