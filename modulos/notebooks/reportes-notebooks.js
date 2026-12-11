const notebooks = JSON.parse(localStorage.getItem("notebooks")) || [];
const lista = document.getElementById("listaNotebooks");
const contadores = {"Disponible": 0, "En uso": 0, "Fuera de servicio": 0};

notebooks.forEach((notebook) => {
  const valor = String(notebook.estado || "").toLowerCase();
  const estado = valor === "disponible" ? "Disponible"
    : ["en uso", "prestada"].includes(valor) ? "En uso" : "Fuera de servicio";
  contadores[estado]++;
  const fila = document.createElement("tr");
  const nombre = notebook.nombre || [notebook.marca, notebook.modelo].filter(Boolean).join(" ") || "Notebook";
  [notebook.numero, nombre, estado].forEach((valorCelda) => {
    const celda = document.createElement("td");
    celda.textContent = valorCelda;
    fila.appendChild(celda);
  });
  lista.appendChild(fila);
});

document.getElementById("total").textContent = notebooks.length;
document.getElementById("disponibles").textContent = contadores.Disponible;
document.getElementById("enUso").textContent = contadores["En uso"];
document.getElementById("fuera").textContent = contadores["Fuera de servicio"];
