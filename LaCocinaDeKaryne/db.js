// db.js — Contrato de datos remoto para La Cocina de Karyne.
// Los datos permanentes del negocio viven en PostgreSQL (Neon).
// Solo el carrito temporal del visitante permanece en localStorage.
const CART_KEY = 'karyne_cart_v8';
const DB = {};
