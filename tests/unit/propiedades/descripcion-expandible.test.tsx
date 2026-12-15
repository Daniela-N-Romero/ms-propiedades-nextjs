import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DescripcionExpandible } from "../../../features/propiedades/components/detalle/descripcion-expandible";

describe("DescripcionExpandible", () => {
  it("no muestra el botón 'Leer descripción completa' si el texto es corto", () => {
    render(<DescripcionExpandible descripcion="Nave industrial a estrenar en Hudson." />);
    expect(screen.queryByText(/Leer descripción completa/i)).toBeNull();
  });

  it("colapsa textos largos y alterna al hacer clic en expandir/contraer", () => {
    const textoLargo = "Nave industrial de alta calidad. ".repeat(30);
    render(<DescripcionExpandible descripcion={textoLargo} caracteresUmbral={100} />);

    const btnExpandir = screen.getByRole("button", { name: /Leer descripción completa/i });
    expect(btnExpandir).toBeDefined();

    fireEvent.click(btnExpandir);
    expect(screen.getByRole("button", { name: /Mostrar menos/i })).toBeDefined();
  });
});