import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	build: {
		rollupOptions: {
			output: {
				// Share geometry and maths across the lazy viewer, renderer and GLB loader.
				manualChunks(id) {
					if (id.endsWith('/three/build/three.core.js')) return 'three-core';
				}
			}
		}
	},
	server: {
		fs: {
			allow: ['..']
		}
	}
});
