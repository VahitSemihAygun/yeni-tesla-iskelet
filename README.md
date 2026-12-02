# Belge Görüntüleyici

Adresteki `documentId`'ye göre belgeyi backend'den alıp tarayıcıda gösteren tek sayfalık uygulama.
PDF, DOCX, JPG/PNG, TIFF, MSG ve TXT belgeleri aynı sayfada görüntülenir.

```
/documents/1001  →  GET /api/documents/1001          (bilgi)
                    GET /api/documents/1001/content  (dosya)
                 →  türüne uygun görüntüleyici
```

Backend henüz yazılmadığı için istekler **MSW (Mock Service Worker)** ile tarayıcıda taklit ediliyor.
Backend'in sağlaması gerekenler: [docs/api-contract.md](docs/api-contract.md)

## Çalıştırma

```powershell
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini açın. Ana sayfada örnek belge bağlantıları listelenir.

## Örnek URL'ler

Sahte backend, `src/mocks/documents.ts` içindeki tabloya göre `public/mock-files/` klasöründen dosya okur:

| URL | Dosya |
|---|---|
| http://localhost:5173/documents/1001 | `ornek.pdf` |
| http://localhost:5173/documents/1002 | `ornek.docx` |
| http://localhost:5173/documents/1003 | `ornek.jpg` |
| http://localhost:5173/documents/1004 | `ornek.png` |
| http://localhost:5173/documents/1005 | `ornek.tiff` |
| http://localhost:5173/documents/1006 | `ornek.msg` |
| http://localhost:5173/documents/1007 | `ornek.txt` |

Dosyaları bu adlarla `public/mock-files/` içine koymanız yeterli. Dosya eksikse uygulama hangi dosyanın eksik olduğunu söyler.
Başka örnek eklemek için dosyayı klasöre koyup tabloya bir satır ekleyin.

## Kullanılan teknolojiler

| Amaç | Kütüphane |
|---|---|
| Arayüz | React 19 + TypeScript + Vite |
| Yönlendirme | React Router |
| Sahte backend | MSW |
| PDF | react-pdf (pdf.js) |
| DOCX | docx-preview |
| TIFF | UTIF.js (`utif`) |
| JPG / PNG / WebP | Tarayıcının kendisi + react-zoom-pan-pinch |
| MSG (Outlook) | @kenjiuno/msgreader + DOMPurify (`buffer` paketi, msgreader'ın tarayıcıda çalışması için gerekli) |

## Klasör yapısı

```
src/
├── main.tsx        giriş noktası: yönlendirme ve MSW'nin başlatılması
├── api/            backend'e giden tek kapı (documents.ts) ve tipler
├── hooks/          useDocument: documentId → bilgi + içerik
├── routes/         DocumentPage (/documents/:documentId), HomePage (/)
├── viewers/
│   ├── registry.ts dosya türü → görüntüleyici eşlemesi
│   ├── ViewerHost  türe göre görüntüleyiciyi seçer, hataları yakalar
│   └── PdfViewer, DocxViewer, TiffViewer, ImageViewer, MsgViewer, TextViewer, UnsupportedViewer
├── components/     ortak parçalar (indirme, yakınlaştırma, hata gösterimi)
├── utils/          biçimlendirme yardımcıları
└── mocks/          sahte backend (MSW)
public/
├── mock-files/     örnek dosyalar
└── mockServiceWorker.js   MSW tarafından üretilir, düzenlemeyin
docs/api-contract.md       backend sözleşmesi
```

## Yeni bir format eklemek

1. `src/viewers/` içine `ViewerProps` alan bir bileşen yazın (`export default`).
2. `src/viewers/registry.ts` listesine MIME türleri ve uzantılarıyla bir kayıt ekleyin.

Görüntüleyiciler ayrı paketlere bölünür; örneğin pdf.js sadece bir PDF açıldığında indirilir.

## Gerçek backend'e geçiş

1. `.env.example` dosyasını `.env.production` (veya `.env.development.local`) olarak kopyalayın.
2. `VITE_USE_MOCKS=false` ve `VITE_API_BASE_URL=<backend adresi>` yapın.
3. Kimlik doğrulama gerekiyorsa sadece `src/api/documents.ts` içindeki `request` fonksiyonunu güncelleyin.

## Bilinen sınırlar

- Eski `.doc`, `.xls`, `.ppt` biçimleri tarayıcıda açılamaz; sunucuda dönüştürme gerekir.
- Çok sayfalı büyük PDF'lerde tüm sayfalar birden çizilir; gerekirse sanal kaydırma eklenebilir.
- MSG gövdesinin karakter kodlaması şimdilik UTF-8 varsayılıyor (`MsgViewer.tsx` içindeki TODO).
