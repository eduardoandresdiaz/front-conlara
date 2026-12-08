import { Formik, Form, Field, ErrorMessage } from 'formik';
import axios from 'axios';
import './CreateAppointment.css'; // Mantiene el CSS existente
import { useEffect, useState } from 'react';
import { useUser } from '../../context/UserContext'; // Importar el contexto del usuario
import { useNavigate } from 'react-router-dom';



const CreateAppointment = () => {
  // ✅ NUEVO
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const { user } = useUser(); // Obtener el usuario desde el contexto
  const merchantEmail = user?.merchantOwnerEmail || user?.email;
  const [proveedores, setProveedores] = useState([]);
  const [mostrarFormularioProveedor, setMostrarFormularioProveedor] =
    useState(false);

  const [nuevoProveedor, setNuevoProveedor] = useState({
    empresa: '',
    viajante: '',
    telefono: '',
  });


  // ✅ Categorías fijas en el frontend
  const categories = [
    { id: 1, name: "Alimentos" },
    { id: 2, name: "Juguetes" },
    { id: 3, name: "Inmuebles" },
    { id: 4, name: "Celulares y Accesorios" },
    { id: 5, name: "Audio y Video" },
    { id: 6, name: "Vehículos" },
    { id: 7, name: "Indumentaria" },
    { id: 8, name: "Servicios" },
    { id: 9, name: "Tecnología" },
    { id: 10, name: "Hogar y Muebles" },
    { id: 11, name: "Belleza y Cuidado Personal" },
    { id: 12, name: "Deportes y Fitness" },
    { id: 13, name: "Libros, Música y Películas" },
    { id: 14, name: "Mascotas" },
    { id: 15, name: "Herramientas y Construcción" },
    { id: 16, name: "Jardín y Exteriores" },
    { id: 17, name: "Ferretería" },
    { id: 18, name: "Repuestos y accesorios para el Automotor" },
    { id: 19, name: "Repuestos y accesorios para Motos" },
    { id: 20, name: "Repuestos y accesorios para Bicicletas" },
    { id: 21, name: "Agropartes" },
    { id: 22, name: "Oferta Navidad y Reyes Magos" },
    { id: 23, name: "Oferta del Día" },
    { id: 24, name: "Oferta de esta Semana" },
  ];


  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const fetchUserData = async (email) => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error(
          'Token no disponible. Por favor, inicia sesión nuevamente.'
        );
      }

      const response = await axios.get(
        `https://ecommerce-9558.onrender.com/users/email/${email}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('Datos del usuario obtenidos:', response.data);

      return response.data;
    } catch (error) {
      console.error(
        'Error obteniendo datos del usuario:',
        error.response?.data || error.message
      );

      alert(
        'No se pudo obtener la información del usuario. Por favor, verifica tus credenciales.'
      );

      return null;
    }
  };
  const guardarProveedor = async () => {
    try {
      if (user?.merchantOwnerId) return;

      const userData = await fetchUserData(merchantEmail);

      if (!userData) return;

      if (
        !nuevoProveedor.empresa ||
        !nuevoProveedor.viajante ||
        !nuevoProveedor.telefono
      ) {
        alert("Completa todos los datos del proveedor");
        return;
      }

      const proveedoresActualizados = [
        ...(userData.proveedores || []),
        nuevoProveedor,
      ];

      const token = localStorage.getItem('token');

      const response = await axios.put(
        `https://ecommerce-9558.onrender.com/users/${userData.id}`,
        {
          proveedores: proveedoresActualizados,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProveedores(response.data.proveedores);

      setNuevoProveedor({
        empresa: "",
        viajante: "",
        telefono: "",
      });

      setMostrarFormularioProveedor(false);

      alert("✅ Proveedor guardado correctamente");
    } catch (error) {
      console.error(error);
      alert("Error al guardar proveedor");
    }
  };

  useEffect(() => {
    const cargarProveedores = async () => {
      if (!merchantEmail) {
        return;
      }

      const userData = await fetchUserData(merchantEmail);

      if (userData) {
        console.log("Proveedores usuario:", userData.proveedores);
        setProveedores(
          Array.isArray(userData.proveedores)
            ? userData.proveedores
            : []
        );
      }
    };

    cargarProveedores();
  }, [merchantEmail]);

  // const posData = async (formData, userData) => {
  const posData = async (formData, userData, navigate) => {
    try {
      console.log("Datos enviados:", formData);

      const token = localStorage.getItem("token");
      const response = await axios.post(
        "https://ecommerce-9558.onrender.com/products",
        {
          ...formData,
          creatorEmail: userData.email,
          telefono: userData.phone || "Teléfono no disponible",
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      console.log("Respuesta del backend (producto):", response.data);

      if (response.status === 201 || response.data.startsWith("Producto creado exitosamente")) {
        const productId = response.data.split(": ")[1];
        console.log("ID del producto:", productId);

        const publicarEnFacebook = async () => {
          try {
            await axios.post(
              `https://ecommerce-9558.onrender.com/products/${productId}/publish-facebook`,
              {},
              { headers: { Authorization: `Bearer ${token}` } },
            );
          } catch (error) {
            console.error(
              "No se pudo publicar el producto en Facebook:",
              error.response?.data || error.message,
            );
          }
        };

        if (selectedFile) {
          const formDataImage = new FormData();
          formDataImage.append("file", selectedFile);

          const imageResponse = await axios.post(
            `https://ecommerce-9558.onrender.com/file-upload/uploadImage/${productId}`,
            formDataImage,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          // console.log("Respuesta del backend (imagen):", imageResponse.data);
          // alert("Producto creado e imagen subida exitosamente");
          // return true;
          //////////////////////////////////////////////////////////////
          console.log("Respuesta del backend (imagen):", imageResponse.data);
          await publicarEnFacebook();

          // ✅ NUEVO
          const crearOtro = window.confirm(
            "✅ Producto creado e imagen subida exitosamente.\n\n¿Desea cargar un nuevo producto?"
          );

          if (!crearOtro) {
            navigate("/MenuAppointment");
          }

          return true;

          //////////////////////////////////////////////////////////////
        } else {
          // alert("Producto creado exitosamente (sin imagen)");
          // return true;
          //////////////////////////////////////////////////////////////
          // ✅ NUEVO
          const crearOtro = window.confirm(
            "✅ Producto creado exitosamente.\n\n¿Desea cargar un nuevo producto?"
          );

          if (!crearOtro) {
            navigate("/MenuAppointment");
          }

          return true;
          //////////////////////////////////////////////////////////////
        }
      } else {
        alert("Error inesperado en el servidor");
        return false;
      }
    } catch (error) {
      console.error("Error:", error);
      alert(error.response?.data?.message || "No se pudo completar la acción");
      return false;
    }
  };

  return (
    <div className="create-appointment">
      <h1 className="create-appointment__title">Crear Producto</h1>
      <Formik
        initialValues={{
          name: '',
          description: '',
          price: '',
          stock: '',
          stockminimo: 0,
          ubicacion: '',
          category: '',
          expiresAt: '', // ✅ nuevo campo
          tieneVencimiento: false,
          fechaCaducidad: '',
          mostrarprecio: true,       // ✅ nuevo campo
          resaltaroferta: false,     // ✅ nuevo campo
          nopublicable: false,       // ✅ nuevo campo
          proveedor: '',
        }}
        validate={(values) => {
          const errors = {};
          if (!values.name) {
            errors.name = 'El nombre del producto es obligatorio.';
          } else if (values.name.length > 100) {
            errors.name = 'El nombre no puede superar los 100 caracteres.';
          }
          if (!values.description) {
            errors.description = 'La descripción es obligatoria.';
          }
          if (!values.price) {
            errors.price = 'El precio es obligatorio.';
          } else if (isNaN(values.price) || values.price <= 0) {
            errors.price = 'El precio debe ser un número positivo.';
          }
          if (!values.stock) {
            errors.stock = 'La cantidad es obligatoria.';
          } else if (!Number.isInteger(Number(values.stock)) || values.stock < 0) {
            errors.stock = 'La cantidad debe ser un número entero positivo.';
          }
          if (!values.category) {
            errors.category = 'La categoría es obligatoria.';
          }
          if (values.expiresAt) {
            const today = new Date();
            const selectedDate = new Date(values.expiresAt);
            if (selectedDate < today) {
              errors.expiresAt = 'La fecha de expiración no puede ser anterior a hoy.';
            }
          }
          if (!values.ubicacion) {
            errors.ubicacion = 'La ubicación es obligatoria.';
          }

          if (values.tieneVencimiento && !values.fechaCaducidad) {
            errors.fechaCaducidad = 'Debes indicar la fecha de vencimiento.';
          }
          
          if (values.tieneVencimiento && values.fechaCaducidad) {
            const hoy = new Date();
            hoy.setHours(0, 0, 0, 0);
          
            const fechaSeleccionada = new Date(
              `${values.fechaCaducidad}T00:00:00`
            );
          
            if (fechaSeleccionada < hoy) {
              errors.fechaCaducidad =
                'La fecha de vencimiento no puede ser anterior a hoy.';
            }
          }

          return errors;
        }}
        onSubmit={async (values, { setSubmitting, resetForm }) => {
          const userData = await fetchUserData(merchantEmail);
          if (!userData) {
            setSubmitting(false);
            return;
          }

          // const formData = {
          //   ...values,
          //   expiresAt: values.expiresAt ? new Date(values.expiresAt) : undefined, // ✅ enviar fecha
          //   creatorEmail: userData.email,
          //   telefono: userData.phone || "Teléfono no disponible",
          //   category: { name: values.category },
          // };
          const formData = {
            ...values,
            tieneVencimiento: undefined,
          
            expiresAt: values.expiresAt
              ? new Date(values.expiresAt)
              : undefined,
          
            fechaCaducidad: values.tieneVencimiento
              ? values.fechaCaducidad
              : null,
          
            creatorEmail: userData.email,
            telefono: userData.phone || "Teléfono no disponible",
            category: { name: values.category },
            mostrarprecio: values.mostrarprecio,
            resaltaroferta: values.resaltaroferta,
            nopublicable: values.nopublicable,
            proveedor: values.proveedor,
            stockminimo: values.stockminimo,
            ubicacion: values.ubicacion,
          };


          // const success = await posData(formData, userData);
          // ✅ MODIFICADO
          const success = await posData(formData, userData, navigate);

          if (success) {
            resetForm();
            setSelectedFile(null);
          }
          setSubmitting(false);
        }}
      >
        {({ isSubmitting, validateForm, handleSubmit, values }) => (
          <Form className="create-appointment__form">
            {/* Campos del formulario */}
            <div className="create-appointment__field">
              <label htmlFor="name" className="create-appointment__label" maxLength={100} >Nombre del producto</label>
              <Field type="text" name="name" id="name" className="create-appointment__input" />
              <ErrorMessage name="name" component="div" className="create-appointment__error" />
            </div>

            <div className="create-appointment__field">
              <label htmlFor="description" className="create-appointment__label">Descripción</label>
              <Field as="textarea" name="description" id="description" className="create-appointment__input" />
              <ErrorMessage name="description" component="div" className="create-appointment__error" />
            </div>

            <div className="create-appointment__field">
              <label htmlFor="price" className="create-appointment__label">Precio</label>
              <Field type="number" name="price" id="price" className="create-appointment__input" step="0.01" />
              <ErrorMessage name="price" component="div" className="create-appointment__error" />
            </div>

            <div className="create-appointment__field">
              <label htmlFor="stock" className="create-appointment__label">Cantidad</label>
              <Field type="number" name="stock" id="stock" className="create-appointment__input" />
              <ErrorMessage name="stock" component="div" className="create-appointment__error" />
            </div>

            {/* 🔹 Nuevo campo Stock mínimo */}
            <div className="create-appointment__field">
              <label htmlFor="stockminimo" className="create-appointment__label">Stock mínimo</label>
              <Field type="number" name="stockminimo" id="stockminimo" className="create-appointment__input" />
              <ErrorMessage name="stockminimo" component="div" className="create-appointment__error" />
            </div>

            {/* 🔹 Nuevo campo Ubicación */}
            <div className="create-appointment__field">
              <label htmlFor="ubicacion" className="create-appointment__label">Ubicación</label>
              <Field type="text" name="ubicacion" id="ubicacion" className="create-appointment__input" />
              <ErrorMessage name="ubicacion" component="div" className="create-appointment__error" />
            </div>

            {/* ✅ Menú desplegable con categorías fijas */}
            <div className="create-appointment__field">
              <label htmlFor="category" className="create-appointment__label">Categoría</label>
              <Field as="select" name="category" id="category" className="create-appointment__input">
                <option value="">Selecciona una categoría</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </Field>
              <ErrorMessage name="category" component="div" className="create-appointment__error" />
            </div>

            {/* ✅ Checkbox mostrarprecio */}
            <div className="create-appointment__field">
              <label>
                <Field type="checkbox" name="mostrarprecio" />
                Mostrar precio
              </label>
            </div>

            {/* ✅ Checkbox resaltaroferta */}
            <div className="create-appointment__field">
              <label>
                <Field type="checkbox" name="resaltaroferta" />
                Resaltar como oferta
              </label>
            </div>

            {/* ✅ Checkbox nopublicable */}
            {/* <div className="create-appointment__field">
              <label>
                <Field type="checkbox" name="nopublicable" disabled />
                Producto no publicable
              </label>
            </div> */}

            {/* ✅ Input proveedor */}
            {/* ✅ Selector de proveedor */}
            <div className="create-appointment__field">
              <label
                htmlFor="proveedor"
                className="create-appointment__label"
              >
                Proveedor
              </label>

              <div className="create-appointment__proveedor-row">
                <Field
                  as="select"
                  name="proveedor"
                  id="proveedor"
                  className="create-appointment__input"
                >
                  <option value="">Selecciona un proveedor</option>

                  {proveedores.map((proveedor, index) => (
                    <option
                      key={`${proveedor.empresa}-${index}`}
                      value={proveedor.empresa}
                    >
                      {proveedor.empresa}
                    </option>
                  ))}
                </Field>

                {!user?.merchantOwnerId && (
                  <button
                    type="button"
                    className="create-appointment__proveedor-button"
                    onClick={() =>
                      setMostrarFormularioProveedor((estadoActual) => !estadoActual)
                    }
                  >
                    {mostrarFormularioProveedor ? 'Cancelar' : '+ Nuevo proveedor'}
                  </button>
                )}
              </div>

              <ErrorMessage
                name="proveedor"
                component="div"
                className="create-appointment__error"
              />
            </div>
            {mostrarFormularioProveedor && !user?.merchantOwnerId && (
              <div className="create-appointment__nuevo-proveedor">
                <h3>Nuevo proveedor</h3>

                <input
                  type="text"
                  placeholder="Empresa"
                  value={nuevoProveedor.empresa}
                  onChange={(e) =>
                    setNuevoProveedor({
                      ...nuevoProveedor,
                      empresa: e.target.value,
                    })
                  }
                  className="create-appointment__input"
                />

                <input
                  type="text"
                  placeholder="Viajante"
                  value={nuevoProveedor.viajante}
                  onChange={(e) =>
                    setNuevoProveedor({
                      ...nuevoProveedor,
                      viajante: e.target.value,
                    })
                  }
                  className="create-appointment__input"
                />

                <input
                  type="text"
                  placeholder="Teléfono"
                  value={nuevoProveedor.telefono}
                  onChange={(e) =>
                    setNuevoProveedor({
                      ...nuevoProveedor,
                      telefono: e.target.value,
                    })
                  }
                  className="create-appointment__input"
                />

                <button
                  type="button"
                  className="create-appointment__proveedor-button"
                  onClick={guardarProveedor}
                >
                  Guardar proveedor
                </button>
              </div>
            )}

            {/* ✅ Producto con fecha de vencimiento */}
            <div className="create-appointment__field">
              <label className="create-appointment__label">
                ¿Este producto tiene vencimiento?
              </label>

              <label>
                <Field
                  type="checkbox"
                  name="tieneVencimiento"
                />
                Sí
              </label>
            </div>

            {/* ✅ Solo aparece si el producto tiene vencimiento */}
            {values.tieneVencimiento && (
              <div className="create-appointment__field">
                <label
                  htmlFor="fechaCaducidad"
                  className="create-appointment__label"
                >
                  Fecha de vencimiento del producto
                </label>

                <Field
                  type="date"
                  name="fechaCaducidad"
                  id="fechaCaducidad"
                  className="create-appointment__input"
                />

                <ErrorMessage
                  name="fechaCaducidad"
                  component="div"
                  className="create-appointment__error"
                />
              </div>
            )}





            {/* ✅ Nuevo campo para fecha de expiración */}
            <div className="create-appointment__field">
              <label htmlFor="expiresAt" className="create-appointment__label">Fecha de expiración de Oferta o Precio</label>
              <Field type="date" name="expiresAt" id="expiresAt" className="create-appointment__input" />
              <ErrorMessage name="expiresAt" component="div" className="create-appointment__error" />
            </div>

            <div className="create-appointment__field">
              <label htmlFor="file" className="create-appointment__label">Subir Imagen</label>
              <input type="file" id="file" className="create-appointment__input" onChange={handleFileChange} />
            </div>

            <button
              type="button"
              className="create-appointment__button"
              onClick={async () => {
                const formErrors = await validateForm();
                if (Object.keys(formErrors).length > 0) {
                  const camposFaltantes = Object.keys(formErrors).join(", ");
                  alert(`⚠️ Faltan completar los siguientes campos: ${camposFaltantes}`);
                } else {
                  handleSubmit();
                }
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Procesando..." : "Crear Producto"}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateAppointment;