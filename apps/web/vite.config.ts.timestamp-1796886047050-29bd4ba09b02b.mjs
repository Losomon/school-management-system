// vite.config.ts
import tailwindcss from "file:///C:/Users/Solo/Downloads/project/C%20proj/school%20Manag/node_modules/.pnpm/@tailwindcss+vite@4.3.5_vite@5.4.21_@types+node@22.20.7_lightningcss@1.33.0_/node_modules/@tailwindcss/vite/dist/index.mjs";
import react from "file:///C:/Users/Solo/Downloads/project/C%20proj/school%20Manag/node_modules/.pnpm/@vitejs+plugin-react@4.7.0_vite@5.4.21_@types+node@22.20.7_lightningcss@1.33.0_/node_modules/@vitejs/plugin-react/dist/index.js";
import { defineConfig } from "file:///C:/Users/Solo/Downloads/project/C%20proj/school%20Manag/node_modules/.pnpm/vitest@2.1.9_@types+node@22.20.7_lightningcss@1.33.0/node_modules/vitest/dist/config.js";
var vite_config_default = defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: { "/api": { target: "http://localhost:4000", changeOrigin: true } }
  },
  test: { environment: "node" }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxTb2xvXFxcXERvd25sb2Fkc1xcXFxwcm9qZWN0XFxcXEMgcHJvalxcXFxzY2hvb2wgTWFuYWdcXFxcYXBwc1xcXFx3ZWJcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXFNvbG9cXFxcRG93bmxvYWRzXFxcXHByb2plY3RcXFxcQyBwcm9qXFxcXHNjaG9vbCBNYW5hZ1xcXFxhcHBzXFxcXHdlYlxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvU29sby9Eb3dubG9hZHMvcHJvamVjdC9DJTIwcHJvai9zY2hvb2wlMjBNYW5hZy9hcHBzL3dlYi92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB0YWlsd2luZGNzcyBmcm9tICdAdGFpbHdpbmRjc3Mvdml0ZSc7XG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnO1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZXN0L2NvbmZpZyc7XG5cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XG4gIHBsdWdpbnM6IFtyZWFjdCgpLCB0YWlsd2luZGNzcygpXSxcbiAgc2VydmVyOiB7XG4gICAgcG9ydDogNTE3MyxcbiAgICBwcm94eTogeyAnL2FwaSc6IHsgdGFyZ2V0OiAnaHR0cDovL2xvY2FsaG9zdDo0MDAwJywgY2hhbmdlT3JpZ2luOiB0cnVlIH0gfSxcbiAgfSxcbiAgdGVzdDogeyBlbnZpcm9ubWVudDogJ25vZGUnIH0sXG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNFgsT0FBTyxpQkFBaUI7QUFDcFosT0FBTyxXQUFXO0FBQ2xCLFNBQVMsb0JBQW9CO0FBRTdCLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFNBQVMsQ0FBQyxNQUFNLEdBQUcsWUFBWSxDQUFDO0FBQUEsRUFDaEMsUUFBUTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sT0FBTyxFQUFFLFFBQVEsRUFBRSxRQUFRLHlCQUF5QixjQUFjLEtBQUssRUFBRTtBQUFBLEVBQzNFO0FBQUEsRUFDQSxNQUFNLEVBQUUsYUFBYSxPQUFPO0FBQzlCLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
