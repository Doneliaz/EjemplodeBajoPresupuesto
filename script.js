window.addEventListener('scroll', reveal);
function reveal() {
    var reveals = document.querySelectorAll('.reveal');
    for (var i = 0; i < reveals.length; i++) {
        var windowheight = window.innerHeight;
        var revealtop = reveals[i].getBoundingClientRect().top;
        if (revealtop < windowheight - 100) {
            reveals[i].classList.add('active');
        }
    }
}
reveal();

/* --- LÓGICA DE MENÚ MÓVIL --- */
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        menuToggle.classList.toggle('active');
        mainNav.classList.toggle('active');
    });
}

function closeMenu() {
    if (menuToggle && mainNav) {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.classList.remove('active');
        mainNav.classList.remove('active');
    }
}

// Soporte de accesibilidad por teclado para abrir modales al pulsar Enter o Espacio en las tarjetas (.team-card)
document.querySelectorAll('.team-card').forEach(card => {
    card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.click();
        }
    });
});

/* --- LÓGICA DE MODALES --- */
let previouslyFocusedElement = null;

function openModal(id) {
    const targetId = typeof id === 'string' ? id : 'modalConsultoria';
    const modal = document.getElementById(targetId);
    if (modal) {
        previouslyFocusedElement = document.activeElement;
        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        // Enfocar el botón de cerrar para accesibilidad
        const closeBtn = modal.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.focus();
        }
    }
}

function closeModal(id) {
    const targetId = typeof id === 'string' ? id : 'modalConsultoria';
    const modal = document.getElementById(targetId);
    if (modal) {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto';

        // Restaurar el foco previo
        if (previouslyFocusedElement) {
            previouslyFocusedElement.focus();
            previouslyFocusedElement = null;
        }
    }
}

// Cierre con la tecla Escape
window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        const openModals = document.querySelectorAll('.modal');
        openModals.forEach(modal => {
            if (modal.style.display === 'flex') {
                closeModal(modal.id);
            }
        });
    }
});

// Cierre al hacer click fuera del modal (backdrop)
window.onclick = function (e) {
    if (e.target.classList.contains('modal')) {
        closeModal(e.target.id);
    }
}

/* --- ENVÍO DE FORMULARIO DE CONSULTORÍA / CONTACTO --- */
// Configuración del servicio de envío de correo (Formspree / EmailJS API)
// Para conectar con tu cuenta de Formspree, actualiza la variable FORMSPREE_ENDPOINT con tu Form ID (ej. https://formspree.io/f/tu_form_id)
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xljrrvvg';

async function handleContactSubmit(event) {
    event.preventDefault();

    const form = document.getElementById('contactForm');
    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const areaSelect = document.getElementById('contactArea');
    const messageInput = document.getElementById('contactMessage');
    const statusDiv = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');

    // Resetear estados visuales previos
    [nameInput, emailInput, messageInput].forEach(input => input.classList.remove('invalid'));
    statusDiv.className = 'form-status';
    statusDiv.style.display = 'none';

    // Obtener y limpiar datos
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const area = areaSelect.value;
    const message = messageInput.value.trim();

    // 1. Validación de campos obligatorios y formato de email
    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name) {
        nameInput.classList.add('invalid');
        isValid = false;
    }

    if (!email || !emailRegex.test(email)) {
        emailInput.classList.add('invalid');
        isValid = false;
    }

    if (!message) {
        messageInput.classList.add('invalid');
        isValid = false;
    }

    if (!isValid) {
        statusDiv.className = 'form-status error';
        statusDiv.textContent = 'Por favor completa todos los campos requeridos (*) con información válida.';
        statusDiv.style.display = 'block';
        return;
    }

    // 2. Estado de Carga (Loading)
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline-block';
    statusDiv.className = 'form-status info';
    statusDiv.textContent = 'Enviando solicitud de consultoría...';
    statusDiv.style.display = 'block';

    try {
        // 3. Envío al servicio de correo
        const response = await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                nombre: name,
                email: email,
                area_interes: area,
                mensaje: message,
                _subject: `Nueva Consultoría Legal: ${name} - Vivas Abogados`
            })
        });

        if (response.ok || response.status === 200 || response.status === 201) {
            statusDiv.className = 'form-status success';
            statusDiv.textContent = '¡Gracias! Tu solicitud de consultoría ha sido enviada con éxito. Nos comunicaremos a la brevedad.';
            form.reset();

            // Cerrar el modal automáticamente después de 3 segundos
            setTimeout(() => {
                closeModal('modalConsultoria');
                statusDiv.style.display = 'none';
                statusDiv.className = 'form-status';
            }, 3000);
        } else {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.error || 'No se pudo procesar la solicitud.');
        }
    } catch (error) {
        console.error('Error al enviar el formulario:', error);
        statusDiv.className = 'form-status error';
        statusDiv.textContent = 'Hubo un inconveniente al enviar tu mensaje. Puedes intentar nuevamente o escribirnos directamente a contacto@vivasabogados.com.';
    } finally {
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnSpinner.style.display = 'none';
    }
}
