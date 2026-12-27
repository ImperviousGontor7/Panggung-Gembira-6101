IMPERVIOUS — PORTRAIT LAYOUT MATCH PATCH

Tujuan:
- Menyamakan komposisi header portrait dengan header landscape: tombol Search berbentuk lingkaran + satu kapsul akun berisi avatar, nama, dan role.
- Mengganti deretan ikon Profile/Settings/Admin/Logout pada header portrait menjadi satu menu akun, seperti kontrol akun pada landscape.
- Ukuran tombol dan teks tetap ringkas; tidak memperbesar elemen.
- Mempertahankan navigasi bawah Home / About / Gallery untuk portrait.
- Menghapus override tipografi portrait yang sebelumnya membesarkan teks dan mempertahankan proporsi slider lebar 16:9.
- Tidak mengubah endpoint, autentikasi, role policy, atau data akun.

FILE YANG DIGANTI:
1. client/src/components/Navbar.jsx
2. client/src/features/news/pages/HomePage.jsx
3. client/src/app/main.jsx

FILE BARU:
4. client/src/styles/home-responsive.css

CARA MEMASANG:
1. Ekstrak ZIP di root project (folder yang berisi folder client).
2. Timpa hanya file yang disebutkan di atas.
3. Pastikan file home-responsive.css ikut tersalin.
4. Jalankan:
   npm run lint
   npm run build
5. Uji portrait HP, portrait tablet, landscape HP, dan landscape tablet.

Catatan:
- Patch ini dibuat dari client.zip yang dikirim pada percakapan ini.
- Perubahan visual khusus portrait; style desktop/landscape yang ada tetap dipertahankan.
- Build penuh belum dijalankan di lingkungan penyusunan patch karena arsip client.zip tidak menyertakan package.json/node_modules.
