//COMPONENTES REUTILIZABLES
async function loadComponent(id, file) {
  const res = await fetch(file);
  const html = await res.text();
  document.getElementById(id).innerHTML = html;
}

loadComponent("header","../components/header.html");
loadComponent("aside","../components/aside.html");

require.config({
  paths: {
    vs: "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs",
  },
});

require(["vs/editor/editor.main"], function () {
  document.querySelectorAll(".editor").forEach((container) => {
    const htmlStart = container.dataset.html || "";
    const cssStart = container.dataset.css || "";
    const jsStart = container.dataset.js || "";

    const htmlEl = container.querySelector("#htmlEditor");
    const cssEl = container.querySelector("#cssEditor");
    const jsEl = container.querySelector("#jsEditor");

    const iframe = container.querySelector("#preview");
    const consoleDiv = container.querySelector("#console");

    /* MODELOS */

    const htmlModel = monaco.editor.createModel(htmlStart, "html");
    const cssModel = monaco.editor.createModel(cssStart, "css");
    const jsModel = monaco.editor.createModel(jsStart, "javascript");

    const options = {
      theme: "vs-dark",
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 14,
      suggest: {
        maxVisibleSuggestions: 10,
        snippetsPreventQuickSuggestions: false,
        showFields: true,
        showSnippets: true,
        showWords: true,
        showFunctions: true,
        showMethods: true,
        showConstructors: true,
      },
      suggestOnTriggerCharacters: true,
      quickSuggestions: {
        other: true,
        comments: false,
        strings: true
      },
      acceptSuggestionOnCommitCharacter: true,
      acceptSuggestionOnEnter: "on",
      wordBasedSuggestions: true,
      scrollBeyondLastLine: false,
      glyphMargin: false,
      folding: true,
    };

    const htmlEditor = monaco.editor.create(htmlEl, {
      model: htmlModel,
      ...options,
    });

    const cssEditor = monaco.editor.create(cssEl, {
      model: cssModel,
      ...options,
    });

    const jsEditor = monaco.editor.create(jsEl, {
      model: jsModel,
      ...options,
    });

    /* EMMET */

    emmetMonaco.emmetHTML(monaco);
    emmetMonaco.emmetCSS(monaco);

    /* JS CONFIG */

    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.Latest,
      allowNonTsExtensions: true,
    });

    /* COPY FUNCTIONALITY */

    const editorMap = {
      html: htmlEditor,
      css: cssEditor,
      js: jsEditor
    };

    container.querySelectorAll(".copy-btn").forEach(btn => {
      btn.addEventListener("click", function() {
        const type = this.dataset.type;
        const code = editorMap[type].getValue();

        navigator.clipboard.writeText(code).then(() => {
          const originalSVG = this.innerHTML;
          this.classList.add("copied");
          this.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          `;

          showNotification(`${type.toUpperCase()} copiado al portapapeles`);

          setTimeout(() => {
            this.classList.remove("copied");
            this.innerHTML = originalSVG;
          }, 2000);
        }).catch(() => {
          showNotification("Error al copiar", true);
        });
      });
    });

    function showNotification(message, isError = false) {
      const toast = document.getElementById("toast-container");
      const notification = document.createElement("div");
      notification.className = "toast-notification show";
      notification.style.background = isError ? "#ef4444" : "#10b981";
      notification.textContent = message;
      toast.appendChild(notification);

      setTimeout(() => {
        notification.classList.remove("show");
        setTimeout(() => notification.remove(), 300);
      }, 2500);
    }

    /* PREVIEW */

    function updatePreview() {
      consoleDiv.innerHTML = "";

      iframe.srcdoc = `
<!DOCTYPE html>
<html>
<head>

<style>
${cssEditor.getValue()}
</style>

</head>

<body>

${htmlEditor.getValue()}

<script>

const send=(t,m)=>parent.postMessage({t,m},'*');

console.log=(...a)=>send('log',a.join(' '));
console.error=(...a)=>send('error',a.join(' '));

try{

${jsEditor.getValue()}

}catch(e){

send('error',e.message)

}

<\/script>

</body>
</html>
`;
    }

    window.addEventListener("message", (e) => {
      if (!e.data || !e.data.m) return;

      consoleDiv.innerHTML += e.data.m + "<br>";
      consoleDiv.scrollTop = consoleDiv.scrollHeight;
    });

    htmlEditor.onDidChangeModelContent(updatePreview);
    cssEditor.onDidChangeModelContent(updatePreview);
    jsEditor.onDidChangeModelContent(updatePreview);

    updatePreview();
  });

  /* 👇 INICIALIZAR RESIZERS AQUÍ */
  initResizers();
});



/* RESIZERS */

function initResizers() {

  document.querySelectorAll(".resizer-vertical").forEach(resizer => {

    const prev = resizer.previousElementSibling;

    let x = 0;
    let prevWidth = 0;

    const mouseDownHandler = function(e){

      x = e.clientX;
      prevWidth = prev.getBoundingClientRect().width;

      document.addEventListener("mousemove", mouseMoveHandler);
      document.addEventListener("mouseup", mouseUpHandler);

    };

    const mouseMoveHandler = function(e){

      const dx = e.clientX - x;

      const newPrevWidth =
        ((prevWidth + dx) * 100) /
        resizer.parentNode.getBoundingClientRect().width;

      prev.style.flex = `0 0 ${newPrevWidth}%`;

    };

    const mouseUpHandler = function(){

      document.removeEventListener("mousemove", mouseMoveHandler);
      document.removeEventListener("mouseup", mouseUpHandler);

    };

    resizer.addEventListener("mousedown", mouseDownHandler);

  });



  document.querySelectorAll(".resizer-horizontal").forEach(resizer => {

    const prev = resizer.previousElementSibling;

    let y = 0;
    let prevHeight = 0;

    const mouseDownHandler = function(e){

      y = e.clientY;
      prevHeight = prev.getBoundingClientRect().height;

      document.addEventListener("mousemove", mouseMoveHandler);
      document.addEventListener("mouseup", mouseUpHandler);

    };

    const mouseMoveHandler = function(e){

      const dy = e.clientY - y;

      prev.style.height = prevHeight + dy + "px";

    };

    const mouseUpHandler = function(){

      document.removeEventListener("mousemove", mouseMoveHandler);
      document.removeEventListener("mouseup", mouseUpHandler);

    };

    resizer.addEventListener("mousedown", mouseDownHandler);

  });

}






//TODO  RESPONSIVO



function corregirOverflow() {
    // Contenedor principal, puede ser 'main', '.contenido', '.workspace', o el body
    const contenedoresPosibles = ['main', '.contenido', '.workspace', 'body'];
    
    contenedoresPosibles.forEach(selector => {
        const el = document.querySelector(selector);
        if (el) {
            const estilo = window.getComputedStyle(el);
            if (estilo.overflow === 'hidden' || estilo.overflowY === 'hidden') {
                // Cambiamos overflow a scroll automático para permitir scroll completo
                el.style.overflow = 'auto';
                el.style.overflowY = 'auto';
            }
        }
    });

    // También asegúrate que el iframe no tenga estilos que bloqueen scroll
    const iframe = document.getElementById('preview');
    if (iframe) {
        iframe.style.overflow = 'auto';
        iframe.style.overflowY = 'auto';
    }
}

// Ejecutar al cargar y cuando se redimensione
window.addEventListener('load', () => {
    corregirOverflow();
    ajustarPaddingFooter(); // tu función anterior para padding
});
window.addEventListener('resize', () => {
    corregirOverflow();
    ajustarPaddingFooter();
});


function ajustarPaddingFooter() {
    // Seleccionamos el footer flotante o botón WhatsApp
    const footerFlotante = document.querySelector('.whatsapp-float');
    // Seleccionamos el contenedor principal para agregar padding
    const contenedor = document.querySelector('main') || document.body;

    if (!footerFlotante) return;

    // Obtener altura del footer flotante + un poco de espacio extra (ejemplo 20px)
    const alturaFooter = footerFlotante.offsetHeight + 20;

    // Agregar padding bottom para evitar que el footer tape contenido
    contenedor.style.paddingBottom = alturaFooter + 'px';
}

// Ejecutar al cargar la página y si cambian tamaños (por si hay resize o cambios)
window.addEventListener('load', ajustarPaddingFooter);
window.addEventListener('resize', ajustarPaddingFooter);


function aplicarResponsive() {
    const ancho = window.innerWidth;

    const asideCol = document.querySelector('.col-3');
    const mainCol = document.querySelector('.col-lg-9');
    const editors = document.querySelector('.editors');
    const output = document.querySelector('.output');
    const workspace = document.querySelector('.workspace');
    const header = document.querySelector('header') || { offsetHeight: 0 }; // si hay header
    const titulo = document.querySelector('.titulo') || { offsetHeight: 0 };

    if (!asideCol || !mainCol || !editors || !output || !workspace) return;

    // Calcular altura disponible para editores y preview
    const alturaVentana = window.innerHeight;
    // Restar alturas de header, titulo, margenes fijos (ajusta según tu diseño)
    const alturaDisponible = alturaVentana - header.offsetHeight - titulo.offsetHeight - 100; 

    // Aplicar altura dinámica al workspace
    workspace.style.height = alturaDisponible + 'px';

    // También a editores y output para que tengan scroll si es necesario
    editors.style.height = '100%';
    output.style.height = '100%';

    // Ajustes por ancho de pantalla
    if (ancho <= 768) {
        // Móvil: editores y output en columna, full width
        asideCol.style.width = "100%";
        asideCol.style.flex = "0 0 100%";

        mainCol.style.width = "100%";
        mainCol.style.flex = "0 0 100%";

        editors.style.flexDirection = "column";
        output.style.flexDirection = "column";

        // Que los editores y preview ocupen 50% cada uno en móvil
        editors.style.flex = "0 0 50%";
        output.style.flex = "0 0 50%";

    } else if (ancho <= 1024) {
        // Tablet: aside 30%, main 70%
        asideCol.style.width = "30%";
        asideCol.style.flex = "0 0 30%";

        mainCol.style.width = "70%";
        mainCol.style.flex = "0 0 70%";

        editors.style.flexDirection = "column";
        output.style.flexDirection = "row";

        editors.style.flex = "0 0 40%";
        output.style.flex = "0 0 60%";

    } else {
        // Desktop: aside 25%, main 75%
        asideCol.style.width = "25%";
        asideCol.style.flex = "0 0 25%";

        mainCol.style.width = "75%";
        mainCol.style.flex = "0 0 75%";

        editors.style.flexDirection = "row";
        output.style.flexDirection = "row";

        editors.style.flex = "0 0 60%";
        output.style.flex = "0 0 40%";
    }
}

// Ejecutar en load y resize
window.addEventListener("load", aplicarResponsive);
window.addEventListener("resize", aplicarResponsive);
