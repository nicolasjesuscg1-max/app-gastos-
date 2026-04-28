import { useState, useEffect } from "react";

const API_URL = "https://script.google.com/macros/s/AKfycbxkYDjdMNNzT1Q8KSL8sAfWih7F4tTjUDdzhYcOBgvZStI8A5IE-AXisuhb6TjYpSVx/exec";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [pinInput, setPinInput] = useState("");
  const [logueado, setLogueado] = useState(false);

  const [gastos, setGastos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("gastos")) || [];
    } catch {
      return [];
    }
  });

  const [descripcion, setDescripcion] = useState("");
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState("hogar");

  useEffect(() => {
    localStorage.setItem("gastos", JSON.stringify(gastos));
  }, [gastos]);

  const login = () => {
    const key = "pin_" + usuario;
    const guardado = localStorage.getItem(key);

    if (!guardado) {
      localStorage.setItem(key, pinInput);
      setLogueado(true);
      return;
    }

    if (guardado === pinInput) {
      setLogueado(true);
    } else {
      alert("PIN incorrecto");
    }
  };

  const agregarGasto = async () => {
    if (!descripcion || !monto) return;

    const fecha = new Date();

    const nuevo = {
      id: Date.now(),
      descripcion,
      monto: parseFloat(monto),
      tipo,
      usuario: tipo === "personal" ? usuario : "hogar",
      fechaISO: fecha.toISOString().split("T")[0],
    };

    setGastos((prev) => [...prev, nuevo]);
    setDescripcion("");
    setMonto("");

    try {
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams(nuevo),
      });
    } catch {}
  };

  const gastosHogar = gastos.filter((g) => g.tipo === "hogar");
  const gastosPersonales = gastos.filter(
    (g) => g.tipo === "personal" && g.usuario === usuario
  );

  const total = (l) => l.reduce((a, b) => a + b.monto, 0);

  if (!usuario) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Selecciona usuario</h2>
        <button onClick={() => setUsuario("nico")}>Nico</button>
        <button onClick={() => setUsuario("javi")}>Javi</button>
      </div>
    );
  }

  if (!logueado) {
    return (
      <div style={{ padding: 20 }}>
        <h2>PIN de {usuario}</h2>
        <input
          type="number"
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value)}
        />
        <button onClick={login}>Entrar</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>App de Gastos</h1>

      <input
        placeholder="Descripción"
        value={descripcion}
        onChange={(e) => setDescripcion(e.target.value)}
      />

      <input
        type="number"
        placeholder="Monto"
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
      />

      <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
        <option value="hogar">Hogar</option>
        <option value="personal">Personal</option>
      </select>

      <button onClick={agregarGasto}>Agregar</button>

      <h3>Hogar: ${total(gastosHogar)}</h3>
      <h3>{usuario}: ${total(gastosPersonales)}</h3>
    </div>
  );
}