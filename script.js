const { jsPDF } = window.jspdf;

document.addEventListener("DOMContentLoaded", function () {
  const islemListesi = document.getElementById("islem-listesi");
  const islemEkleBtn = document.getElementById("islem-ekle-btn");
  const kaydetBtn = document.getElementById("kaydet-btn");
  const pdfIndirBtn = document.getElementById("pdf-indir-btn");
  const pngIndirBtn = document.getElementById("png-indir-btn");
  const whatsappGonderBtn = document.getElementById("whatsapp-gonder-btn");
  const gmailGonderBtn = document.getElementById("gmail-gonder-btn");
  const kayitlarBtn = document.getElementById("kayitlar-btn");
  const fotoYukle = document.getElementById("foto-yukle");
  const fotoOnizlemeAlani = document.getElementById("foto-onizleme-alani");
  const formNoElement = document.getElementById("form-no");
  const formNotElement = document.getElementById("form-not");

  const modal = document.getElementById("format-modal");
  const closeBtn = document.querySelector(".close");
  const pdfGonderBtn = document.getElementById("pdf-gonder-btn");
  const pngGonderBtn = document.getElementById("png-gonder-btn");
  const metinGonderBtn = document.getElementById("metin-gonder-btn");

  let toplamFiyat = 0;
  let yuklenenFotograflar = [];
  let currentFormId = null;
  let currentGonderimTipi = null;

  function guncelleFormNo() {
    const randomNo = Math.floor(100000 + Math.random() * 900000);
    formNoElement.textContent = randomNo;
  }

  function islemEkle(veriler = {}) {
    const yeniSatir = document.createElement("div");
    yeniSatir.className = "islem-satiri";
    yeniSatir.innerHTML = `
      <div class="islem-ust-bolum">
        <select class="islem-tipi">
          <option value="">İşlem Tipi Seçin</option>
          <option value="Kaporta" ${veriler.tip === 'Kaporta' ? 'selected' : ''}>Kaporta</option>
          <option value="Kaporta/Boya" ${veriler.tip === 'Kaporta/Boya' ? 'selected' : ''}>Kaporta/Boya</option>
          <option value="Boya" ${veriler.tip === 'Boya' ? 'selected' : ''}>Boya</option>
          <option value="Boyasız Onarım" ${veriler.tip === 'Boyasız Onarım' ? 'selected' : ''}>Boyasız Onarım</option>
          <option value="Kaplama" ${veriler.tip === 'Kaplama' ? 'selected' : ''}>Kaplama</option>
          <option value="Cam" ${veriler.tip === 'Mekanik' ? 'selected' : ''}>Mekanik</option>
          <option value="Kaporta" ${veriler.tip === 'Oto Kuaför' ? 'selected' : ''}>Oto Kuaför</option>
          <option value="Motor" ${veriler.tip === 'İşçilik' ? 'selected' : ''}>İşçilik</option>
          <option value="Diğer" ${veriler.tip === 'Diğer' ? 'selected' : ''}>Diğer</option>
        </select>
        <input type="text" class="islem-aciklama" placeholder="İşlem Açıklaması" value="${veriler.aciklama || ''}">
        <input type="number" class="islem-fiyat" placeholder="Fiyat" step="0.01" value="${veriler.fiyat || ''}">
        <div class="islem-actions">
          <button type="button" class="not-ac-kapa-btn" title="Not Ekle">📝</button>
          <button type="button" class="iptal-btn">❌</button>
        </div>
      </div>
      <div class="islem-alt-bolum ${veriler.not ? 'active' : ''}">
        <textarea class="islem-not-input" placeholder="Bu işlem için not ekleyin...">${veriler.not || ''}</textarea>
      </div>
    `;

    islemListesi.appendChild(yeniSatir);

    const iptalBtn = yeniSatir.querySelector(".iptal-btn");
    const notBtn = yeniSatir.querySelector(".not-ac-kapa-btn");
    const altBolum = yeniSatir.querySelector(".islem-alt-bolum");
    const fiyatInput = yeniSatir.querySelector(".islem-fiyat");

    iptalBtn.addEventListener("click", function () {
      const fiyat = parseFloat(fiyatInput.value) || 0;
      toplamFiyat -= fiyat;
      guncelleToplam();
      yeniSatir.remove();
    });

    notBtn.addEventListener("click", function () {
      altBolum.classList.toggle("active");
      notBtn.textContent = altBolum.classList.contains("active") ? "📋" : "📝";
    });

    fiyatInput.addEventListener("input", function () {
      toplamFiyat = 0;
      document.querySelectorAll(".islem-fiyat").forEach((input) => {
        toplamFiyat += parseFloat(input.value) || 0;
      });
      guncelleToplam();
    });
  }

  function guncelleToplam() {
    const toplamElement = document.getElementById("toplam-fiyat");
    const kdvDahilElement = document.getElementById("kdv-dahil-toplam");

    const kdvDahil = toplamFiyat * 1.18;

    toplamElement.textContent = toplamFiyat.toFixed(2);
    kdvDahilElement.textContent = kdvDahil.toFixed(2);
  }

  function formVerileriniAl() {
    const islemler = [];
    document.querySelectorAll(".islem-satiri").forEach((satir) => {
      const tip = satir.querySelector(".islem-tipi").value;
      const aciklama = satir.querySelector(".islem-aciklama").value;
      const fiyat = parseFloat(satir.querySelector(".islem-fiyat").value) || 0;
      const not = satir.querySelector(".islem-not-input").value;

      if (tip || aciklama || fiyat > 0) {
        islemler.push({
          tip,
          aciklama,
          fiyat,
          not,
        });
      }
    });

    return {
      id: currentFormId || 'form_' + Date.now(),
      formNo: formNoElement.textContent,
      girisTarihi: document.getElementById("girisTarihi").value,
      aracMarka: document.getElementById("aracMarka").value,
      aracModel: document.getElementById("aracModel").value,
      aracKm: document.getElementById("aracKm").value,
      aracPlaka: document.getElementById("aracPlaka").value.toUpperCase(),
      musteriAd: document.getElementById("musteriAd").value,
      musteriIletisim: document.getElementById("musteriIletisim").value,
      islemler,
      fotograflar: yuklenenFotograflar,
      not: formNotElement.value,
      toplam: toplamFiyat,
      kdvDahil: toplamFiyat * 1.18,
      kayitTarihi: new Date().toISOString(),
    };
  }

  function formuKaydet() {
    const aracPlaka = document.getElementById("aracPlaka").value.trim();
    if (!aracPlaka) {
      alert("Lütfen araç plakasını giriniz!");
      return;
    }

    const veriler = formVerileriniAl();
    let kayitlar = JSON.parse(localStorage.getItem("dentProKayitlari") || "[]");
    
    const mevcutIndex = kayitlar.findIndex(k => k.id === veriler.id);
    if (mevcutIndex !== -1) {
      kayitlar[mevcutIndex] = veriler;
    } else {
      kayitlar.push(veriler);
    }
    
    localStorage.setItem("dentProKayitlari", JSON.stringify(kayitlar));
    
    alert(`Form başarıyla ${mevcutIndex !== -1 ? 'güncellendi' : 'kaydedildi'}!`);
    
    if (mevcutIndex === -1) {
      formuTemizle();
    }
  }

  function pdfIndir() {
    const veriler = formVerileriniAl();
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    
    const tempDiv = document.createElement('div');
    tempDiv.className = 'pdf-template';
    tempDiv.style.padding = '20px';
    tempDiv.style.fontFamily = 'Arial, sans-serif';
    tempDiv.style.background = 'white';
    tempDiv.style.color = '#000';
    
    let islemlerHTML = "";
    veriler.islemler.forEach((islem, index) => {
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

    tempDiv.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px; border-bottom: 3px solid #d4af37; padding-bottom: 15px;">
            <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 10px;">
                <img src="DentPro.png" alt="DENT PRO LOGO" style="width: 120px; height: auto;" />
            </div>
            <h2 style="color: #7f8c8d; margin: 10px 0 5px 0; font-size: 18px;">İŞ TAKİP FORMU</h2>
            <p style="margin: 5px 0; font-size: 14px;">Form No: ${veriler.formNo}</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px;">
            <div>
                <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 10px;">ARAÇ BİLGİLERİ</h3>
                <p><strong>Plaka:</strong> ${veriler.aracPlaka || 'Belirtilmemiş'}</p>
                <p><strong>Marka:</strong> ${veriler.aracMarka || 'Belirtilmemiş'}</p>
                <p><strong>Model:</strong> ${veriler.aracModel || 'Belirtilmemiş'}</p>
                <p><strong>KM:</strong> ${veriler.aracKm || 'Belirtilmemiş'}</p>
                <p><strong>Giriş Tarihi:</strong> ${veriler.girisTarihi || 'Belirtilmemiş'}</p>
            </div>
            
            <div>
                <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 10px;">MÜŞTERİ BİLGİLERİ</h3>
                <p><strong>Ad Soyad:</strong> ${veriler.musteriAd || 'Belirtilmemiş'}</p>
                <p><strong>İletişim:</strong> ${veriler.musteriIletisim || 'Belirtilmemiş'}</p>
            </div>
        </div>
        
        <div style="margin-bottom: 25px;">
            <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 15px;">YAPILAN İŞLEMLER</h3>
            ${veriler.islemler.length > 0 ? islemlerHTML : '<p style="text-align: center; color: #7f8c8d; padding: 20px;">İşlem bulunmamaktadır</p>'}
        </div>

        ${veriler.not ? `
        <div style="margin-bottom: 25px;">
            <h3 style="color: #2c3e50; border-bottom: 2px solid #d4af37; padding-bottom: 5px; margin-bottom: 15px;">GENEL NOTLAR</h3>
            <div style="padding: 15px; background: #f8f9fa; border-radius: 4px; border-left: 4px solid #d4af37;">
                <p style="margin: 0;">${veriler.not}</p>
            </div>
        </div>
        ` : ''}
        
        <div style="background: #2c3e50; color: white; padding: 20px; border-radius: 8px; margin-bottom: 25px; border: 2px solid #d4af37;">
            <div style="display: flex; justify-content: space-between; font-size: 18px; margin-bottom: 15px;">
                <span><strong>TOPLAM:</strong></span>
                <span><strong>${veriler.toplam.toFixed(2)} TL</strong></span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 16px;">
                <span>TOPLAM (KDV DAHİL):</span>
                <span>${veriler.kdvDahil.toFixed(2)} TL</span>
            </div>
        </div>
        
        <div style="text-align: center; color: #7f8c8d; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px;">
            <p><strong>DENT PRO OTO SERVİS</strong></p>
            <p>📞 0555 812 32 24 | 📞 536 612 1124 | ✉️ dentpromaslak@gmail.com | 📷 @dentproo</p>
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
        pdf.save(`DENT_PRO_${veriler.aracPlaka || 'FORM'}_${veriler.formNo}.pdf`);
        
        document.body.removeChild(tempDiv);
    });
  }

  function pngIndir() {
    const printArea = document.getElementById("print-area");
    
    html2canvas(printArea, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff"
    }).then(canvas => {
      const link = document.createElement("a");
      const veriler = formVerileriniAl();
      link.download = `DENT_PRO_${veriler.aracPlaka || 'FORM'}_${veriler.formNo}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    });
  }

  function formatSecimModaliniAc(gonderimTipi) {
    currentGonderimTipi = gonderimTipi;
    modal.style.display = "block";
  }

  function modalKapat() {
    modal.style.display = "none";
    currentGonderimTipi = null;
  }

  function whatsappGonder(format) {
    const veriler = formVerileriniAl();
    
    if (format === 'pdf') {
      pdfIndir();
      setTimeout(() => {
        alert("PDF oluşturuldu. Lütfen dosyayı WhatsApp'tan manuel olarak gönderin.");
      }, 1000);
    } else if (format === 'png') {
      pngIndir();
      setTimeout(() => {
        alert("PNG oluşturuldu. Lütfen dosyayı WhatsApp'tan manuel olarak gönderin.");
      }, 1000);
    } else {
      let mesaj = `*DENT PRO OTO SERVİS - İŞ TAKİP FORMU*%0A%0A`;
      mesaj += `*Form No:* ${veriler.formNo}%0A`;
      mesaj += `*Araç Plaka:* ${veriler.aracPlaka}%0A`;
      mesaj += `*Marka:* ${veriler.aracMarka}%0A`;
      mesaj += `*Model:* ${veriler.aracModel}%0A`;
      mesaj += `*Müşteri:* ${veriler.musteriAd}%0A`;
      mesaj += `*İletişim:* ${veriler.musteriIletisim}%0A`;
      mesaj += `*Giriş Tarihi:* ${veriler.girisTarihi}%0A%0A`;

      mesaj += `*Yapılan İşlemler:*%0A`;
      veriler.islemler.forEach((islem, index) => {
        mesaj += `• ${islem.tip || 'Genel'}: ${islem.aciklama} - ${islem.fiyat.toFixed(2)} TL%0A`;
        if (islem.not) {
          mesaj += `  📝 ${islem.not}%0A`;
        }
      });

      mesaj += `%0A*TOPLAM:* ${veriler.toplam.toFixed(2)} TL%0A`;
      mesaj += `*TOPLAM (KDV DAHİL):* ${veriler.kdvDahil.toFixed(2)} TL%0A%0A`;

      if (veriler.not) {
        mesaj += `*Genel Notlar:*%0A${veriler.not}%0A%0A`;
      }

      mesaj += `_Teşekkür ederiz!_%0A*DENT PRO OTO SERVİS*%0A📞 0555 812 32 24%0A📞 536 612 1124`;

      const whatsappUrl = `https://wa.me/?text=${mesaj}`;
      window.open(whatsappUrl, "_blank");
    }
    
    modalKapat();
  }

  function gmailGonder(format) {
    const veriler = formVerileriniAl();
    
    if (format === 'pdf') {
      pdfIndir();
      setTimeout(() => {
        const konu = `DENT PRO İş Takip Formu - ${veriler.aracPlaka} - ${veriler.formNo}`;
        const body = `Form ektedir.`;
        window.open(`mailto:?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(body)}`, '_blank');
      }, 1000);
    } else if (format === 'png') {
      pngIndir();
      setTimeout(() => {
        const konu = `DENT PRO İş Takip Formu - ${veriler.aracPlaka} - ${veriler.formNo}`;
        const body = `Form ektedir.`;
        window.open(`mailto:?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(body)}`, '_blank');
      }, 1000);
    } else {
      let body = `DENT PRO OTO SERVİS - İŞ TAKİP FORMU\n\n`;
      body += `Form No: ${veriler.formNo}\n`;
      body += `Araç Plaka: ${veriler.aracPlaka}\n`;
      body += `Marka: ${veriler.aracMarka}\n`;
      body += `Model: ${veriler.aracModel}\n`;
      body += `Müşteri: ${veriler.musteriAd}\n`;
      body += `İletişim: ${veriler.musteriIletisim}\n`;
      body += `Giriş Tarihi: ${veriler.girisTarihi}\n\n`;

      body += `Yapılan İşlemler:\n`;
      veriler.islemler.forEach((islem, index) => {
        body += `• ${islem.tip || 'Genel'}: ${islem.aciklama} - ${islem.fiyat.toFixed(2)} TL\n`;
        if (islem.not) {
          body += `  📝 ${islem.not}\n`;
        }
      });

      body += `\nTOPLAM: ${veriler.toplam.toFixed(2)} TL\n`;
      body += `TOPLAM (KDV DAHİL): ${veriler.kdvDahil.toFixed(2)} TL\n\n`;

      if (veriler.not) {
        body += `Genel Notlar:\n${veriler.not}\n\n`;
      }

      body += `Teşekkür ederiz!\nDENT PRO OTO SERVİS\n📞 0555 812 32 24\n📞 536 612 1124\n📍 Maslak Mahallesi AOS 2.Kısım 12.sk No:435/436 Sarıyer/İstanbul`;

      const konu = `DENT PRO İş Takip Formu - ${veriler.aracPlaka} - ${veriler.formNo}`;
      window.open(`mailto:?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(body)}`, '_blank');
    }
    
    modalKapat();
  }

  function formuDoldur(kayit) {
    currentFormId = kayit.id;
    
    document.getElementById("girisTarihi").value = kayit.girisTarihi || '';
    document.getElementById("aracMarka").value = kayit.aracMarka || '';
    document.getElementById("aracModel").value = kayit.aracModel || '';
    document.getElementById("aracKm").value = kayit.aracKm || '';
    document.getElementById("aracPlaka").value = kayit.aracPlaka || '';
    document.getElementById("musteriAd").value = kayit.musteriAd || '';
    document.getElementById("musteriIletisim").value = kayit.musteriIletisim || '';
    formNotElement.value = kayit.not || '';
    
    islemListesi.innerHTML = '';
    kayit.islemler.forEach(islem => {
      islemEkle({
        tip: islem.tip,
        aciklama: islem.aciklama,
        fiyat: islem.fiyat,
        not: islem.not
      });
    });

    if (kayit.islemler.length === 0) {
      islemEkle();
    }

    fotoOnizlemeAlani.innerHTML = '';
    yuklenenFotograflar = kayit.fotograflar || [];
    yuklenenFotograflar.forEach(foto => {
      const img = document.createElement('img');
      img.src = foto;
      img.className = 'foto-onizleme';
      img.onclick = function() {
        this.remove();
        yuklenenFotograflar = yuklenenFotograflar.filter(f => f !== foto);
      };
      fotoOnizlemeAlani.appendChild(img);
    });

    toplamFiyat = kayit.toplam || 0;
    guncelleToplam();
    
    formNoElement.textContent = kayit.formNo;
    kaydetBtn.textContent = '💾 Formu Güncelle';
    
    window.scrollTo(0, 0);
  }

  function formuTemizle() {
    document.getElementById("is-takip-formu").reset();
    islemListesi.innerHTML = '';
    islemEkle();
    fotoOnizlemeAlani.innerHTML = '';
    yuklenenFotograflar = [];
    toplamFiyat = 0;
    currentFormId = null;
    guncelleFormNo();
    guncelleToplam();
    kaydetBtn.textContent = '💾 Formu Kaydet';
  }

  function urlParametreleriniKontrolEt() {
    const urlParams = new URLSearchParams(window.location.search);
    const duzenleId = urlParams.get('duzenle');
    
    if (duzenleId) {
      const kayitlar = JSON.parse(localStorage.getItem("dentProKayitlari") || "[]");
      const kayit = kayitlar.find(k => k.id === duzenleId);
      
      if (kayit) {
        formuDoldur(kayit);
      }
    }
  }

  islemEkleBtn.addEventListener("click", () => islemEkle());
  kaydetBtn.addEventListener("click", formuKaydet);
  pdfIndirBtn.addEventListener("click", pdfIndir);
  pngIndirBtn.addEventListener("click", pngIndir);

  whatsappGonderBtn.addEventListener("click", () => formatSecimModaliniAc('whatsapp'));
  gmailGonderBtn.addEventListener("click", () => formatSecimModaliniAc('gmail'));

  closeBtn.addEventListener("click", modalKapat);
  window.addEventListener("click", (e) => {
    if (e.target === modal) modalKapat();
  });

  pdfGonderBtn.addEventListener("click", () => {
    if (currentGonderimTipi === 'whatsapp') {
      whatsappGonder('pdf');
    } else if (currentGonderimTipi === 'gmail') {
      gmailGonder('pdf');
    }
  });

  pngGonderBtn.addEventListener("click", () => {
    if (currentGonderimTipi === 'whatsapp') {
      whatsappGonder('png');
    } else if (currentGonderimTipi === 'gmail') {
      gmailGonder('png');
    }
  });

  metinGonderBtn.addEventListener("click", () => {
    if (currentGonderimTipi === 'whatsapp') {
      whatsappGonder('metin');
    } else if (currentGonderimTipi === 'gmail') {
      gmailGonder('metin');
    }
  });

  fotoYukle.addEventListener("change", function (e) {
    const dosyalar = e.target.files;
    for (let dosya of dosyalar) {
      if (dosya.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = function (e) {
          yuklenenFotograflar.push(e.target.result);
          const img = document.createElement("img");
          img.src = e.target.result;
          img.className = "foto-onizleme";
          img.onclick = function() {
            this.remove();
            yuklenenFotograflar = yuklenenFotograflar.filter(f => f !== e.target.result);
          };
          fotoOnizlemeAlani.appendChild(img);
        };
        reader.readAsDataURL(dosya);
      }
    }
    e.target.value = "";
  });

  kayitlarBtn.addEventListener("click", function () {
    window.location.href = "kayitlar.html";
  });

  guncelleFormNo();
  islemEkle();
  guncelleToplam();
  urlParametreleriniKontrolEt();
});
