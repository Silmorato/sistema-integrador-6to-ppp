const formulario = document.getElementById("registroNotebook");

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const notebooks = JSON.parse(localStorage.getItem("notebooks")) || [];
  const numero = Number(formulario.elements.numero.value);
  const campoNumero = formulario.elements.numero;
  campoNumero.setCustomValidity("");
  if (notebooks.some((notebook) => Number(notebook.numero) === numero)) {
    campoNumero.setCustomValidity("Ya existe una notebook con ese ID.");
    campoNumero.reportValidity();
    return;
  }
  const estadoSeleccionado = formulario.elements.estado.value;
  const estado = ["reparacion", "nofunciona"].includes(estadoSeleccionado)
    ? "Fuera de servicio" : estadoSeleccionado === "En uso" ? "En uso" : "Disponible";
  const marca = formulario.elements.marca.value.trim();
  const modelo = formulario.elements.modelo.value.trim();
  if (!marca || !modelo) return;
  notebooks.push({numero, marca, modelo, estado,
    observaciones: formulario.elements.obs.value.trim()});
  localStorage.setItem("notebooks", JSON.stringify(notebooks));
  const historial = JSON.parse(localStorage.getItem("historial")) || [];
  historial.unshift({texto: `Registro de ${marca} ${modelo} (ID ${numero})`,
    fecha: new Date().toLocaleString("es-AR")});
  localStorage.setItem("historial", JSON.stringify(historial.slice(0, 8)));
  window.location.href = "notebooks-list.html";
});

formulario.elements.numero.addEventListener("input", () => {
  formulario.elements.numero.setCustomValidity("");
});
formulario.addEventListener("reset", () => {
  formulario.elements.numero.setCustomValidity("");
});
