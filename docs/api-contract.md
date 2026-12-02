# Belge API Sözleşmesi

Görüntüleyici arayüzü backend'den sadece aşağıdaki iki ucu bekler.
Şu an bu uçlar `src/mocks/handlers.ts` içinde MSW ile taklit ediliyor.
İleride yazılacak backend aynı davranışı sağladığında arayüzde kod değişikliği gerekmez.

Taban adres `VITE_API_BASE_URL` ortam değişkeninden gelir (varsayılan `/api`).

---

## 1. Belge bilgisi

```
GET {API_BASE_URL}/documents/{documentId}
```

**200 OK** — `application/json`

```json
{
  "id": "1001",
  "fileName": "sozlesme.pdf",
  "mimeType": "application/pdf",
  "size": 482113
}
```

| Alan | Tür | Açıklama |
|---|---|---|
| `id` | string | İstenen belge kimliği |
| `fileName` | string | Uzantısıyla birlikte dosya adı. İndirme adı olarak ve MIME türü belirsizse görüntüleyici seçiminde kullanılır |
| `mimeType` | string | Dosyanın gerçek türü. Bilinmiyorsa `""` veya `application/octet-stream` gönderilebilir; o zaman uzantıya bakılır |
| `size` | number | Bayt cinsinden boyut |

## 2. Belge içeriği

```
GET {API_BASE_URL}/documents/{documentId}/content
```

**200 OK** — gövde dosyanın kendisidir (ham bayt).

| Başlık | Örnek |
|---|---|
| `Content-Type` | `application/pdf` |
| `Content-Disposition` | `inline; filename="sozlesme.pdf"` |
| `Content-Length` | `482113` (önerilir) |

## Hatalar

Her iki uç da hata durumunda JSON döndürür:

```json
{ "message": "Belge bulunamadı." }
```

| Durum | Arayüzdeki karşılığı |
|---|---|
| `404` | "Belge bulunamadı" + `message` |
| `401` / `403` | "Bu belgeyi görüntüleme yetkiniz yok." |
| Diğer | "Belge yüklenemedi (durum kodu)" + `message` |

## Desteklenen türler

Arayüz şu türleri tarayıcıda gösterir. Liste `src/viewers/registry.ts` içinde tutulur.

| Tür | MIME | Uzantı |
|---|---|---|
| PDF | `application/pdf` | pdf |
| Word | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` | docx |
| TIFF | `image/tiff` | tif, tiff |
| Görsel | `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `image/bmp`, `image/svg+xml` | jpg, jpeg, png, gif, webp, bmp, svg |
| Outlook e-postası | `application/vnd.ms-outlook` | msg |
| Metin | `text/plain`, `text/csv`, `application/json`, `application/xml` | txt, csv, log, json, xml, md |

Listede olmayan türler için "önizleme yok, indir" ekranı gösterilir.
Eski `.doc` biçimi tarayıcıda açılamaz; desteklenmesi istenirse backend'in bunu PDF'e çevirip vermesi gerekir.

## Backend için notlar

- **CORS:** Arayüz ile backend farklı adreslerde yayınlanacaksa backend, arayüzün adresine CORS izni vermelidir. Aynı alan adı altında (ör. ters vekil sunucu ile `/api`) yayınlanırsa gerek yoktur.
- **Kimlik doğrulama:** Gerekirse `src/api/documents.ts` içindeki `request` fonksiyonuna eklenir; arayüzün geri kalanı etkilenmez.
- **Büyük dosyalar:** İçerik ucu dosyayı akış (stream) olarak göndermelidir.
