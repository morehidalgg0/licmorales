/* =========================================================
   MEDICIÓN DE GOOGLE ADS — único lugar para configurarla.

   Está DESACTIVADA mientras alguno de los dos valores esté vacío:
   no se carga nada de Google ni se envía ningún dato de medición.

   Para activarla, pegar entre las comillas:
     ID_GOOGLE_ADS        el ID de la cuenta, con el formato AW-123456789
     ETIQUETA_CONVERSION  la etiqueta de la conversión (lo que va después
                          de la barra en "send_to": AW-123456789/ETIQUETA)
   ========================================================= */
(function () {
    'use strict';

    var ID_GOOGLE_ADS = '';
    var ETIQUETA_CONVERSION = '';

    if (!/^AW-\d+$/.test(ID_GOOGLE_ADS) || !ETIQUETA_CONVERSION) return;

    // De la dirección solo se conservan los identificadores de clic de Google.
    // Se descarta el resto (por ejemplo, utm_term con la búsqueda de la persona).
    function direccionLimpia() {
        var permitidos = ['gclid', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid'];
        var actuales = new URLSearchParams(location.search);
        var limpios = new URLSearchParams();
        permitidos.forEach(function (clave) {
            if (actuales.has(clave)) limpios.set(clave, actuales.get(clave));
        });
        var consulta = limpios.toString();
        return location.origin + location.pathname + (consulta ? '?' + consulta : '');
    }

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }

    gtag('js', new Date());
    gtag('set', 'allow_ad_personalization_signals', false); // sin personalización de anuncios
    gtag('config', ID_GOOGLE_ADS, {
        allow_ad_personalization_signals: false,
        send_page_view: false, // sin aviso de visita: no alimenta listas de remarketing
        page_location: direccionLimpia()
    });

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID_GOOGLE_ADS;
    document.head.appendChild(script);

    // Conversión: clic en cualquier botón de WhatsApp. No se frena el clic ni se
    // espera a Google: el chat se abre igual aunque la medición falle o esté bloqueada.
    document.addEventListener('click', function (evento) {
        var enlace = evento.target.closest('a[href^="https://wa.me/"]');
        if (!enlace) return;
        gtag('event', 'conversion', {
            send_to: ID_GOOGLE_ADS + '/' + ETIQUETA_CONVERSION,
            transport_type: 'beacon'
        });
    });
})();
