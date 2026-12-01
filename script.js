// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu toggle
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
menuBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('hidden');
});

// Close mobile menu when a link is clicked
mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
});

// Gallery filter (All / Photos / Videos)
const filterButtons = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => {
      b.classList.remove('bg-indigo-600', 'text-white');
      b.classList.add('bg-white', 'border', 'border-slate-200', 'text-slate-700');
    });
    btn.classList.add('bg-indigo-600', 'text-white');
    btn.classList.remove('bg-white', 'border', 'border-slate-200', 'text-slate-700');

    galleryItems.forEach((item) => {
      if (filter === 'all' || item.dataset.type === filter) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  });
});

// Lightbox for Photos & Videos
const lightbox = document.getElementById('lightbox');
const lightboxContent = document.getElementById('lightbox-content');
const closeLightbox = document.getElementById('close-lightbox');

galleryItems.forEach((item) => {
  item.addEventListener('click', () => {
    const type = item.dataset.type;
    const src = item.dataset.src;
    lightboxContent.innerHTML = '';

    if (type === 'video') {
      const video = document.createElement('video');
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.className = 'max-h-[80vh] w-full rounded-xl bg-black';
      lightboxContent.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.className = 'max-h-[80vh] rounded-xl object-contain';
      lightboxContent.appendChild(img);
    }

    lightbox.classList.remove('hidden');
  });
});

function hideLightbox() {
  lightbox.classList.add('hidden');
  lightboxContent.innerHTML = '';
}

closeLightbox.addEventListener('click', hideLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) hideLightbox();
});

// Pre-select printing type when clicking "Get Quote" on a service card
const printingTypeSelect = document.getElementById('printing-type');
document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    if (printingTypeSelect && link.dataset.service) {
      printingTypeSelect.value = link.dataset.service;
    }
  });
});

// Send quote inquiry to both Email (Web3Forms) and Text Message (SMS)
const quoteForm = document.getElementById('quote-form');
const formStatus = document.getElementById('form-status');
const WEB3FORMS_ACCESS_KEY = 'a8ec92fc-58da-46d8-8644-a21d583ed056';

quoteForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const brand = document.title.includes('Printex') ? 'Printex' : 'AP Enterprise';
  const name = quoteForm.querySelector('input[type="text"]')?.value.trim() || '';
  const phone = quoteForm.querySelector('input[type="tel"]')?.value.trim() || '';
  const service = printingTypeSelect?.value || 'Printing Inquiry';
  const details = quoteForm.querySelector('textarea')?.value.trim() || '';

  const submitBtn = quoteForm.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
  }

  // Open Text Message (SMS) with pre-filled inquiry details
  const smsMessage = `Hi ${brand}, I want a printing quote:\nName: ${name}\nPhone: ${phone}\nPrinting Type: ${service}\nDetails: ${details}`;
  const smsUrl = `sms:+917698743967?body=${encodeURIComponent(smsMessage)}`;
  window.location.href = smsUrl;

  // Also send inquiry to printexahmedabad@gmail.com via Web3Forms
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `New Printing Inquiry — ${brand}`,
        from_name: name || `${brand} Website Visitor`,
        name,
        phone,
        printing_type: service,
        message: details,
      }),
    });
    const data = await res.json();
    if (data.success) {
      formStatus.textContent = 'Inquiry sent to our email and opened in Text Message!';
      formStatus.className = 'text-sm text-emerald-600 font-medium text-center';
    } else {
      formStatus.textContent = 'Opened in Text Message! (Email delivery failed — please send the SMS.)';
      formStatus.className = 'text-sm text-amber-600 font-medium text-center';
    }
  } catch {
    formStatus.textContent = 'Opened in Text Message! (Could not reach email service.)';
    formStatus.className = 'text-sm text-amber-600 font-medium text-center';
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Inquiry';
    }
    quoteForm.reset();
  }
});

