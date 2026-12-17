import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import voiceSave from './voice-plugin.js';

export default defineConfig({ base: './', plugins: [react(), voiceSave()] });
