// Configuración de Vite. "base: './'" hace que la página funcione desde cualquier carpeta o servidor.
import { defineConfig } from 'vite';
export default defineConfig({ base: './', server: { host: true } });
