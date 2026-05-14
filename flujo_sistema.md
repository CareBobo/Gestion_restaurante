# 📖 Flujo General del Sistema — SGPR

Este documento describe la interacción entre los diferentes perfiles del **Sistema de Gestión de Pedidos y Reservas** y el motor automatizado que soporta la operación del restaurante.

---

## 🚀 Diagrama de Flujo

```mermaid
graph TD
    %% Inicio y Autenticación
    Start((Inicio)) --> Login[Inicio de Sesión]
    Login --> Auth{Validación de<br>Credenciales}
    Auth -- Éxito --> Role[Selección de Rol]

    %% Perfil Cliente
    Role --> Client(<b>Cliente</b>)
    Client --> C1[Visualizar Menú Interactivo]
    C1 --> C2[Armar Pedido o Reserva]
    C2 --> C3[Confirmar y Realizar Pago]
    C3 --> C4[Recibo Digital]

    %% Perfil Mesero
    Role --> Waiter(<b>Mesero</b>)
    Waiter --> W1[Ver Estado de Mesas]
    W1 --> W2[Tomar Comanda Digital]
    W2 --> W3[Enviar a Cocina]
    W3 --> W4[Gestionar Servicio]
    W4 --> W5[Procesar Cuenta]

    %% Perfil Administrador
    Role --> Admin(<b>Administrador</b>)
    Admin --> A1[Supervisar Ventas]
    A1 --> A2[Consultar Reportes Financieros]
    A2 --> A3[Gestionar Inventario y Personal]

    %% Motor del Sistema
    C3 -.-> S1[Validar Inventario en Tiempo Real]
    W3 -.-> S2[Imprimir Comanda ESC/POS]
    W5 -.-> S3[Generar Factura Electrónica DIAN]
    S3 -.-> S4[Notificar al Cliente SMTP/Push]
    S4 --> End((Fin))

    %% Estilos de Nodos
    style Client fill:#f96,stroke:#333,stroke-width:2px
    style Waiter fill:#69f,stroke:#333,stroke-width:2px
    style Admin fill:#6c6,stroke:#333,stroke-width:2px
    style Sistema fill:#eee,stroke:#999,stroke-dasharray: 5 5
```

---

## 📝 Explicación del Proceso

El flujo comienza con la **autenticación de seguridad**, que determina el rol y las funciones disponibles para el usuario. 

1.  **Clientes:** Tienen la capacidad de navegar el menú con fotos y descripciones, armar su pedido validando disponibilidad y realizar el pago mediante pasarelas integradas.
2.  **Meseros:** Actúan como facilitadores en el salón, gestionando la ocupación de mesas físicas y transformando las elecciones de los comensales en comandas digitales que viajan instantáneamente a la cocina.
3.  **Administradores:** Tienen una visión macro de la operación, accediendo a estadísticas de platos más vendidos, alertas de stock y reportes de facturación legal.
4.  **Backend (Sistema):** Actúa como el intermediario inteligente. Realiza la validación de inventario para evitar errores, calcula totales con impuestos (IVA 19%) y propinas, genera la facturación electrónica bajo estándares legales y mantiene al cliente informado mediante notificaciones automáticas.

El ciclo se cierra con la **liberación de la mesa** y el almacenamiento de los datos para el análisis histórico y contable.

---

## 🛠️ Tecnologías de Soporte
- **Frontend:** React + CSS Premium (Glassmorphism).
- **Backend:** Node.js + Express API.
- **Base de Datos:** MySQL (Relacional).
- **Servicios:** JWT (Auth), ESC/POS (Impresión), SMTP (Correo), FCM (Push).
