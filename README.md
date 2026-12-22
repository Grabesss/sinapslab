# SinapsLab — Ücretsiz Bilişsel Antrenman Laboratuvarı

YZM301 — Yazılım Mühendisliği Gerçekleme ve Test **Ödev 2 (Lumosity)** kapsamında, [`seyyah/challenge1/lumosity-feedbacks.md`](https://github.com/seyyah/challenge1/blob/main/lumosity-feedbacks.md) dosyasındaki gerçek kullanıcı şikâyetlerinden yola çıkılarak geliştirilen özgün bilişsel egzersiz uygulaması.

- **Canlı Uygulama (GitHub Pages):** `https://grabesss.github.io/sinapslab/`
- **GitHub Repo:** `https://github.com/Grabesss/sinapslab`
- **Demo Video:** *(yerel kayıt: `demo-video/sinapslab-demo.webm`)*

## Kullanıcı Geri Bildirimlerinden Doğan Çözümler
| Gerçek Lumosity Şikâyeti | SinapsLab Çözümü |
| :--- | :--- |
| *"Lot of games will be unlocked once you pay"* | **6/6 oyun %100 ücretsiz**, hesap ve reklam yok |
| *"Some games exercise capabilities I don't value and I can't switch them"* | **"Günün 3’lü Antrenmanı"** içinde her slotta **"Değiştir"** takas butonu |
| *"Harder the game will make stronger brain"* | Doğruluk oranına göre otomatik **Seviye 1→5 uyarlanabilir zorluk** |

## 6 Bilişsel Oyun (6 Alan)
1. **Matris İz** (Hafıza)
2. **Renk Çelişkisi / Stroop** (Dikkat)
3. **İşlem Akışı** (Hız & Sayılar)
4. **Esnek Zihin** (Bilişsel Esneklik)
5. **Mantık Zinciri** (Mantık)
6. **Yön Pusulası / Flanker** (Uzamsal Odak)

## Ekran Görüntüleri
| Ana Panel | Oyun Ekranı (Stroop) | Tur Sonu Özeti |
| :---: | :---: | :---: |
| ![Panel](docs/screenshots/01-dashboard.png) | ![Oyun](docs/screenshots/02-gameplay.png) | ![Sonuç](docs/screenshots/03-results.png) |

## Kurulum & Testler (3 Komut)
```bash
npm install
npm run dev
npm test
```

## AI Ajan Beyanı
- Uygulama, 6 oyun motoru ve tüm testler **Antigravity** ile oluşturuldu. Playwright E2E testi 6 oyunun tamamını oynayıp `localStorage` kalıcılığını doğrular.
