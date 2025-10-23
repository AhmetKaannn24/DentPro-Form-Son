document.addEventListener("DOMContentLoaded", function () {
  const kayitlarListesi = document.getElementById("kayitlar-listesi");
  const plakaArama = document.getElementById("plaka-arama");
  const aramaBtn = document.getElementById("arama-btn");
  const temizleBtn = document.getElementById("temizle-btn");
  const anaSayfaBtn = document.getElementById("ana-sayfa-btn");
  const toplamKayitElement = document.getElementById("toplam-kayit");
  const filtreliKayitElement = document.getElementById("filtreli-kayit");

  const modal = document.getElementById("format-modal");
  const closeBtn = document.querySelector(".close");
  const pdfGonderBtn = document.getElementById("pdf-gonder-btn");
  const pngGonderBtn = document.getElementById("png-gonder-btn");
  const metinGonderBtn = document.getElementById("metin-gonder-btn");
  
  const imageModal = document.getElementById("image-modal");
  const imageModalClose = document.querySelector(".image-modal-close");
  const zoomedImage = document.getElementById("zoomed-image");

  let tumKayitlar = [];
  let currentGonderimTipi = null;
  let currentKayitId = null;

  function kayitlariYukle() {
    tumKayitlar = JSON.parse(localStorage.getItem("dentProKayitlari") || "[]");
    toplamKayitElement.textContent = `${tumKayitlar.length} kayıt`;
    filtreliKayitElement.textContent = '';
    kayitlariListele(tumKayitlar);
  }

  function kayitlariListele(kayitlar) {
    if (kayitlar.length === 0) {
      kayitlarListesi.innerHTML = `
        <div class="bos-liste">
          <p>📝 Henüz kaydedilmiş form bulunmamaktadır</p>
          <p style="margin-top: 10px; font-size: 0.9rem; color: #7f8c8d;">
            Ana sayfaya dönerek yeni form oluşturabilirsiniz.
          </p>
        </div>
      `;
      return;
    }

    kayitlarListesi.innerHTML = '';
    
    kayitlar.sort((a, b) => new Date(b.kayitTarihi) - new Date(a.kayitTarihi));
    
    kayitlar.forEach((kayit) => {
      const kayitKarti = document.createElement("div");
      kayitKarti.className = "kayit-karti";
      
      let islemlerHTML = "";
      kayit.islemler.forEach((islem, index) => {
        if (islem.aciklama || islem.fiyat > 0 || islem.not) {
          islemlerHTML += `
            <div class="islem-item">
              <div>
                <span>${islem.tip || 'Genel'}: ${islem.aciklama}</span>
                ${islem.not ? `<div class="islem-not"><small>📝 ${islem.not}</small></div>` : ''}
              </div>
              <span>${islem.fiyat.toFixed(2)} TL</span>
            </div>
          `;
        }
      });

      if (!islemlerHTML) {
        islemlerHTML = '<div class="islem-item"><span>İşlem bulunmamaktadır</span></div>';
      }

      let fotograflarHTML = "";
      if (kayit.fotograflar && kayit.fotograflar.length > 0) {
        fotograflarHTML = `
          <div class="kayit-fotograflar">
            <div class="foto-bilgi">
              <small>📷 ${kayit.fotograflar.length} fotoğraf</small>
            </div>
            <div class="fotograflar-grid">
              ${kayit.fotograflar.map(foto => `
                <img src="${foto}" alt="Form fotoğrafı" class="foto-onizleme" onclick="fotografiBuyut('${foto}')" />
              `).join('')}
            </div>
          </div>
        `;
      }

      let genelNotHTML = "";
      if (kayit.not) {
        genelNotHTML = `
          <div class="kayit-not">
            <h4>GENEL NOTLAR:</h4>
            <p>${kayit.not}</p>
          </div>
        `;
      }

      kayitKarti.innerHTML = `
        <div class="kayit-baslik">
          <div class="kayit-plaka">${kayit.aracPlaka}</div>
          <div class="kayit-tarih">${new Date(kayit.kayitTarihi).toLocaleDateString('tr-TR')}</div>
        </div>
        
        <div class="kayit-musteri">${kayit.musteriAd || 'Müşteri bilgisi yok'}</div>
        <div class="kayit-arac">
          <div><strong>Marka:</strong> ${kayit.aracMarka || 'Belirtilmemiş'}</div>
          <div><strong>Model:</strong> ${kayit.aracModel || 'Belirtilmemiş'}</div>
          <div><strong>KM:</strong> ${kayit.aracKm || 'Belirtilmemiş'}</div>
        </div>
        
        <div class="kayit-islemler">
          ${islemlerHTML}
        </div>
        
        ${genelNotHTML}
        ${fotograflarHTML}
        
        <div class="kayit-toplam">
          <div class="kayit-toplam-buyuk">TOPLAM: ${kayit.toplam?.toFixed(2) || '0.00'} TL</div>
          <div class="kayit-toplam-kucuk">TOPLAM (KDV DAHİL): ${kayit.kdvDahil?.toFixed(2) || (kayit.toplam * 1.18).toFixed(2) || '0.00'} TL</div>
        </div>
        
        <div class="kayit-actions">
          <button class="btn btn-primary duzenle-btn" data-id="${kayit.id}">
            ✏️ Düzenle
          </button>
          <button class="btn btn-secondary pdf-indir-btn" data-id="${kayit.id}">
            📄 PDF
          </button>
          <button class="btn btn-secondary png-indir-btn" data-id="${kayit.id}">
            🖼️ PNG
          </button>
          <button class="btn btn-success whatsapp-gonder-btn" data-id="${kayit.id}">
            💬 WhatsApp
          </button>
          <button class="btn btn-danger gmail-gonder-btn" data-id="${kayit.id}">
            📧 Gmail
          </button>
          <button class="btn btn-danger sil-btn" data-id="${kayit.id}">
            🗑️ Sil
          </button>
        </div>
        
        <div class="kayit-footer">
          <small>Form No: ${kayit.formNo || 'Yok'} | Giriş: ${kayit.girisTarihi || 'Belirtilmemiş'}</small>
        </div>
      `;
      
      kayitlarListesi.appendChild(kayitKarti);
    });

    document.querySelectorAll(".duzenle-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        window.location.href = `index.html?duzenle=${id}`;
      });
    });

    document.querySelectorAll(".pdf-indir-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        pdfIndir(id);
      });
    });

    document.querySelectorAll(".png-indir-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        pngIndir(id);
      });
    });

    document.querySelectorAll(".whatsapp-gonder-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        currentKayitId = id;
        currentGonderimTipi = 'whatsapp';
        modal.style.display = 'block';
      });
    });

    document.querySelectorAll(".gmail-gonder-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        currentKayitId = id;
        currentGonderimTipi = 'gmail';
        modal.style.display = 'block';
      });
    });

    document.querySelectorAll(".sil-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        const id = this.getAttribute("data-id");
        kayitSil(id);
      });
    });
  }

  function fotografiBuyut(fotoUrl) {
    zoomedImage.src = fotoUrl;
    imageModal.style.display = 'block';
  }

  function formatSecimModaliniAc(gonderimTipi, kayitId) {
    currentGonderimTipi = gonderimTipi;
    currentKayitId = kayitId;
    modal.style.display = "block";
  }

  function modalKapat() {
    modal.style.display = "none";
    currentGonderimTipi = null;
    currentKayitId = null;
  }

  function whatsappGonder(id, format) {
    const kayit = tumKayitlar.find(k => k.id == id);
    if (!kayit) return;

    if (format === 'pdf') {
      pdfIndir(id);
      setTimeout(() => {
        alert("PDF oluşturuldu. Lütfen dosyayı WhatsApp'tan manuel olarak gönderin.");
      }, 1000);
    } else if (format === 'png') {
      pngIndir(id);
      setTimeout(() => {
        alert("PNG oluşturuldu. Lütfen dosyayı WhatsApp'tan manuel olarak gönderin.");
      }, 1000);
    } else {
      let islemlerMesaji = "";
      kayit.islemler.forEach((islem, index) => {
        islemlerMesaji += `• ${islem.tip || 'Genel'}: ${islem.aciklama} - ${islem.fiyat.toFixed(2)} TL`;
        if (islem.not) {
          islemlerMesaji += `\n  📝 ${islem.not}`;
        }
        islemlerMesaji += '\n';
      });

      const message = `
DENT PRO OTO SERVİS - İŞ TAKİP FORMU

Form No: ${kayit.formNo}
Araç Plaka: ${kayit.aracPlaka}
Marka: ${kayit.aracMarka}
Model: ${kayit.aracModel}
Müşteri: ${kayit.musteriAd}
İletişim: ${kayit.musteriIletisim}
Giriş Tarihi: ${kayit.girisTarihi}

Yapılan İşlemler:
${islemlerMesaji}

${kayit.not ? `Genel Not: ${kayit.not}\n` : ''}
TOPLAM: ${kayit.toplam?.toFixed(2) || '0.00'} TL
TOPLAM (KDV DAHİL): ${kayit.kdvDahil?.toFixed(2) || (kayit.toplam * 1.18).toFixed(2)} TL

Teşekkür ederiz!
DENT PRO OTO SERVİS
📞 0555 812 32 24
📞 536 612 1124
      `.trim();

      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
    }
    
    modalKapat();
  }

  function gmailGonder(id, format) {
    const kayit = tumKayitlar.find(k => k.id == id);
    if (!kayit) return;

    if (format === 'pdf') {
      pdfIndir(id);
      setTimeout(() => {
        const subject = `DENT PRO İş Takip Formu - ${kayit.aracPlaka} - ${kayit.formNo}`;
        const body = `Form ektedir.`;
        window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
      }, 1000);
    } else if (format === 'png') {
      pngIndir(id);
      setTimeout(() => {
        const subject = `DENT PRO İş Takip Formu - ${kayit.aracPlaka} - ${kayit.formNo}`;
        const body = `Form ektedir.`;
        window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
      }, 1000);
    } else {
      let islemlerMesaji = "";
      kayit.islemler.forEach((islem, index) => {
        islemlerMesaji += `• ${islem.tip || 'Genel'}: ${islem.aciklama} - ${islem.fiyat.toFixed(2)} TL`;
        if (islem.not) {
          islemlerMesaji += `\n  📝 ${islem.not}`;
        }
        islemlerMesaji += '\n';
      });

      const subject = `DENT PRO İş Takip Formu - ${kayit.aracPlaka} - ${kayit.formNo}`;
      const body = `
DENT PRO OTO SERVİS - İŞ TAKİP FORMU

Form No: ${kayit.formNo}
Araç Plaka: ${kayit.aracPlaka}
Marka: ${kayit.aracMarka}
Model: ${kayit.aracModel}
Müşteri: ${kayit.musteriAd}
İletişim: ${kayit.musteriIletisim}
Giriş Tarihi: ${kayit.girisTarihi}

Yapılan İşlemler:
${islemlerMesaji}

${kayit.not ? `Genel Not: ${kayit.not}\n` : ''}
TOPLAM: ${kayit.toplam?.toFixed(2) || '0.00'} TL
TOPLAM (KDV DAHİL): ${kayit.kdvDahil?.toFixed(2) || (kayit.toplam * 1.18).toFixed(2)} TL

Teşekkür ederiz!
DENT PRO OTO SERVİS
📞 0555 812 32 24
📞 536 612 1124
📍 Maslak Mahallesi AOS 2.Kısım 12.sk No:435/436 Sarıyer/İstanbul
      `.trim();

      const encodedSubject = encodeURIComponent(subject);
      const encodedBody = encodeURIComponent(body);
      window.open(`mailto:?subject=${encodedSubject}&body=${encodedBody}`, '_blank');
    }
    
    modalKapat();
  }

  function pdfIndir(id) {
    const kayit = tumKayitlar.find(k => k.id == id);
    if (!kayit) return;

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    
    const kdvDahilToplam = kayit.kdvDahil || (kayit.toplam * 1.18);
    
    let islemlerHTML = "";
    kayit.islemler.forEach((islem, index) => {
      islemlerHTML += `
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px; padding: 8px; background: #f8f9fa; border-radius: 4px; border-left: 4px solid #d4af37;">
          <div style="flex: 2;">
            <strong>${islem.tip || 'Genel'}:</strong> ${islem.aciklama}
            ${islem.not ? `<br><small style="color: #666;">📝 ${islem.not}</small>` : ''}
          </div>
          <div style="flex: 1; text-align: right; font-weight: bold;">
            ${islem.fiyat.toFixed(2)} TL
          </div>
        </div>
      `;
    });

    const tempDiv = document.createElement('div');
    tempDiv.className = 'pdf-template';
    tempDiv.style.padding = '20px';
    tempDiv.style.fontFamily = 'Arial, sans-serif';
    tempDiv.style.background = 'white';
    tempDiv.style.color = '#000';
    
    tempDiv.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px; border-bottom: 3px solid #d4af37; padding-bottom: 15px;">
            <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 10px;">
                <img src="DentPro.png" alt="DENT PRO LOGO" style="width: 120px; height: auto;" />
            </div>
            <h2 style="color: #7f8c8d; margin: 10px 0 5px 0; font-size: 18px;">İŞ TAKİP FORMU</h2>
            <p style="margin: 5px 0; font-size: 14px;">Form No: ${kayit.formNo || 'Yok'}</p>
            <p style="margin: 5px 0; font-size: 12px; color: #7f8c8d;">Kayıt Tarihi: ${new Date(kayit.kayitTarihi).toLocaleDateString('tr-TR')}</p>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px;">
            <div>
                <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 10px;">ARAÇ BİLGİLERİ</h3>
                <p><strong>Plaka:</strong> ${kayit.aracPlaka}</p>
                <p><strong>Marka:</strong> ${kayit.aracMarka || 'Belirtilmemiş'}</p>
                <p><strong>Model:</strong> ${kayit.aracModel || 'Belirtilmemiş'}</p>
                <p><strong>KM:</strong> ${kayit.aracKm || 'Belirtilmemiş'}</p>
                <p><strong>Giriş Tarihi:</strong> ${kayit.girisTarihi || 'Belirtilmemiş'}</p>
            </div>
            
            <div>
                <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 10px;">MÜŞTERİ BİLGİLERİ</h3>
                <p><strong>Ad Soyad:</strong> ${kayit.musteriAd || 'Belirtilmemiş'}</p>
                <p><strong>İletişim:</strong> ${kayit.musteriIletisim || 'Belirtilmemiş'}</p>
            </div>
        </div>
        
        <div style="margin-bottom: 25px;">
            <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 15px;">YAPILAN İŞLEMLER</h3>
            ${kayit.islemler.length > 0 ? islemlerHTML : '<p style="text-align: center; color: #7f8c8d; padding: 20px;">İşlem bulunmamaktadır</p>'}
        </div>

        ${kayit.not ? `
        <div style="margin-bottom: 25px;">
            <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 15px;">GENEL NOTLAR</h3>
            <div style="padding: 15px; background: #f8f9fa; border-radius: 4px; border-left: 4px solid #d4af37;">
                <p style="margin: 0;">${kayit.not}</p>
            </div>
        </div>
        ` : ''}
        
        <div style="background: #2c3e50; color: white; padding: 20px; border-radius: 8px; margin-bottom: 25px; border: 2px solid #d4af37;">
            <div style="display: flex; justify-content: space-between; font-size: 18px; margin-bottom: 15px;">
                <span><strong>TOPLAM:</strong></span>
                <span><strong>${kayit.toplam?.toFixed(2) || '0.00'} TL</strong></span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 16px;">
                <span>TOPLAM (KDV DAHİL):</span>
                <span>${kdvDahilToplam.toFixed(2)} TL</span>
            </div>
        </div>
        
        <div style="text-align: center; color: #7f8c8d; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
            <p><strong>DENT PRO OTO SERVİS</strong></p>
            <p>İletişim: 0555 812 32 24 | İletişim: 536 612 1124 | Mail: dentpromaslak@gmail.com | İnstagram: @dentproo</p>
            <p>📍 Maslak Mahallesi AOS 2.Kısım 12.sk No:435/436 Sarıyer/İstanbul</p>
        </div>
    `;

    document.body.appendChild(tempDiv);
    
    html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png', 1.0);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`DENT_PRO_${kayit.aracPlaka}_${kayit.formNo || 'FORM'}.pdf`);
        
        document.body.removeChild(tempDiv);
    });
  }

  function pngIndir(id) {
    const kayit = tumKayitlar.find(k => k.id == id);
    if (!kayit) return;

    const kdvDahilToplam = kayit.kdvDahil || (kayit.toplam * 1.18);

    let islemlerHTML = "";
    kayit.islemler.forEach((islem, index) => {
      islemlerHTML += `
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; padding: 10px; background: #f8f9fa; border-radius: 6px; border-left: 4px solid #d4af37;">
          <div style="flex: 2; font-size: 14px;">
            <strong>${islem.tip || 'Genel'}:</strong> ${islem.aciklama}
            ${islem.not ? `<br><small style="color: #666;">📝 ${islem.not}</small>` : ''}
          </div>
          <div style="flex: 1; text-align: right; font-weight: bold; font-size: 14px;">
            ${islem.fiyat.toFixed(2)} TL
          </div>
        </div>
      `;
    });

    const tempDiv = document.createElement('div');
    tempDiv.className = 'pdf-template';
    tempDiv.style.padding = '25px';
    tempDiv.style.fontFamily = 'Arial, sans-serif';
    tempDiv.style.background = 'white';
    tempDiv.style.color = '#000';
    tempDiv.style.width = '800px';
    tempDiv.style.margin = '0 auto';
    
    tempDiv.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px; border-bottom: 3px solid #d4af37; padding-bottom: 15px;">
            <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 10px;">
                <img src="DentPro.png" alt="DENT PRO LOGO" style="width: 120px; height: auto;" />
            </div>
            <h2 style="color: #7f8c8d; margin: 10px 0 5px 0; font-size: 20px;">İŞ TAKİP FORMU</h2>
            <p style="margin: 5px 0; font-size: 16px; font-weight: bold;">Form No: ${kayit.formNo || 'Yok'}</p>
            <p style="margin: 5px 0; font-size: 14px; color: #7f8c8d;">Kayıt Tarihi: ${new Date(kayit.kayitTarihi).toLocaleDateString('tr-TR')}</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-bottom: 30px;">
            <div>
                <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 8px; margin-bottom: 15px; font-size: 18px;">ARAÇ BİLGİLERİ</h3>
                <p style="margin: 8px 0;"><strong>Plaka:</strong> ${kayit.aracPlaka}</p>
                <p style="margin: 8px 0;"><strong>Marka:</strong> ${kayit.aracMarka || 'Belirtilmemiş'}</p>
                <p style="margin: 8px 0;"><strong>Model:</strong> ${kayit.aracModel || 'Belirtilmemiş'}</p>
                <p style="margin: 8px 0;"><strong>KM:</strong> ${kayit.aracKm || 'Belirtilmemiş'}</p>
                <p style="margin: 8px 0;"><strong>Giriş Tarihi:</strong> ${kayit.girisTarihi || 'Belirtilmemiş'}</p>
            </div>
            
            <div>
                <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 8px; margin-bottom: 15px; font-size: 18px;">MÜŞTERİ BİLGİLERİ</h3>
                <p style="margin: 8px 0;"><strong>Ad Soyad:</strong> ${kayit.musteriAd || 'Belirtilmemiş'}</p>
                <p style="margin: 8px 0;"><strong>İletişim:</strong> ${kayit.musteriIletisim || 'Belirtilmemiş'}</p>
            </div>
        </div>
        
        <div style="margin-bottom: 30px;">
            <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 8px; margin-bottom: 15px; font-size: 18px;">YAPILAN İŞLEMLER</h3>
            ${kayit.islemler.length > 0 ? islemlerHTML : '<p style="text-align: center; color: #7f8c8d; padding: 30px; font-size: 16px;">İşlem bulunmamaktadır</p>'}
        </div>

        ${kayit.not ? `
        <div style="margin-bottom: 30px;">
            <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 8px; margin-bottom: 15px; font-size: 18px;">GENEL NOTLAR</h3>
            <div style="padding: 20px; background: #f8f9fa; border-radius: 6px; border-left: 4px solid #d4af37;">
                <p style="margin: 0; font-size: 14px;">${kayit.not}</p>
            </div>
        </div>
        ` : ''}
        
        <div style="background: #2c3e50; color: white; padding: 25px; border-radius: 10px; margin-bottom: 30px; border: 3px solid #d4af37;">
            <div style="display: flex; justify-content: space-between; font-size: 22px; margin-bottom: 15px;">
                <span><strong>TOPLAM:</strong></span>
                <span><strong>${kayit.toplam?.toFixed(2) || '0.00'} TL</strong></span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 18px;">
                <span>TOPLAM (KDV DAHİL):</span>
                <span>${kdvDahilToplam.toFixed(2)} TL</span>
            </div>
        </div>
        
        <div style="text-align: center; color: #7f8c8d; font-size: 14px; margin-top: 40px; border-top: 2px solid #ddd; padding-top: 20px;">
            <p style="font-size: 16px; margin-bottom: 10px;"><strong>DENT PRO OTO SERVİS</strong></p>
            <p style="margin: 5px 0;">📞 0555 812 32 24 | 📞 536 612 1124 | ✉️ dentpromaslak@gmail.com | 📷 @dentproo</p>
            <p style="margin: 5px 0;">📍 Maslak Mahallesi AOS 2.Kısım 12.sk No:435/436 Sarıyer/İstanbul</p>
        </div>
    `;

    document.body.appendChild(tempDiv);
    
    html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: 800,
        windowWidth: 800
    }).then(canvas => {
        const link = document.createElement("a");
        link.download = `DENT_PRO_${kayit.aracPlaka}_${kayit.formNo || 'FORM'}.png`;
        link.href = canvas.toDataURL("image/png", 1.0);
        link.click();
        
        document.body.removeChild(tempDiv);
    });
  }

  function kayitSil(id) {
    if (confirm("Bu kaydı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!")) {
      tumKayitlar = tumKayitlar.filter(kayit => kayit.id != id);
      localStorage.setItem("dentProKayitlari", JSON.stringify(tumKayitlar));
      kayitlariYukle();
      alert("Kayıt başarıyla silindi!");
    }
  }

  aramaBtn.addEventListener("click", function () {
    const aramaMetni = plakaArama.value.trim().toUpperCase();
    if (!aramaMetni) {
      kayitlariYukle();
      return;
    }

    const filtrelenmisKayitlar = tumKayitlar.filter((kayit) =>
      kayit.aracPlaka.includes(aramaMetni)
    );

    kayitlariListele(filtrelenmisKayitlar);
    filtreliKayitElement.textContent = `${filtrelenmisKayitlar.length} kayıt bulundu`;
  });

  temizleBtn.addEventListener("click", function () {
    plakaArama.value = '';
    kayitlariYukle();
  });

  anaSayfaBtn.addEventListener("click", function () {
    window.location.href = "index.html";
  });

  plakaArama.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      aramaBtn.click();
    }
  });

  closeBtn.addEventListener("click", modalKapat);
  window.addEventListener("click", (e) => {
    if (e.target === modal) modalKapat();
  });

  pdfGonderBtn.addEventListener("click", () => {
    if (currentGonderimTipi === 'whatsapp') {
      whatsappGonder(currentKayitId, 'pdf');
    } else if (currentGonderimTipi === 'gmail') {
      gmailGonder(currentKayitId, 'pdf');
    }
  });

  pngGonderBtn.addEventListener("click", () => {
    if (currentGonderimTipi === 'whatsapp') {
      whatsappGonder(currentKayitId, 'png');
    } else if (currentGonderimTipi === 'gmail') {
      gmailGonder(currentKayitId, 'png');
    }
  });

  metinGonderBtn.addEventListener("click", () => {
    if (currentGonderimTipi === 'whatsapp') {
      whatsappGonder(currentKayitId, 'metin');
    } else if (currentGonderimTipi === 'gmail') {
      gmailGonder(currentKayitId, 'metin');
    }
  });

  imageModalClose.addEventListener("click", () => {
    imageModal.style.display = 'none';
  });

  window.addEventListener("click", (e) => {
    if (e.target === imageModal) {
      imageModal.style.display = 'none';
    }
  });

  kayitlariYukle();
});

function fotografiBuyut(fotoUrl) {
  const imageModal = document.getElementById("image-modal");
  const zoomedImage = document.getElementById("zoomed-image");
  
  zoomedImage.src = fotoUrl;
  imageModal.style.display = 'block';
}