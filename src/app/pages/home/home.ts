import { AfterViewInit, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface ToolCardItem {
  id: string;
  title: string;
  route: string;
  tag: string;
  summary: string;
  technicalDetails: string;
  aosDelay: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements AfterViewInit {
  readonly hoveredId = signal<string | null>(null);

  readonly tools = signal<ToolCardItem[]>([
    {
      id: 'reminders',
      title: 'Reminders Parser',
      route: '/reminders',
      tag: 'Clipboard + Regex',
      summary: 'Ingesta de portapapeles HTML/texto y generación de tarjetas mutables.',
      technicalDetails:
        'Intercepta ClipboardEvent (text/html y text/plain), parsea nodos DOM <li> preservando saltos de línea, normaliza espacios mediante expresiones regulares, infiere estados tipados de split y gestiona colecciones con Angular signals.',
      aosDelay: '0',
    },
    {
      id: 'sb',
      title: 'SB Cycle Extractor',
      route: '/sb',
      tag: 'Stream Scanner',
      summary: 'Escaneo lineal de cadenas por ciclos de líneas vacías y compensación de estado.',
      technicalDetails:
        'Itera sobre el buffer de líneas evaluando delimitadores vacíos (line.trim() === ""), aplica ajustes condicionales al contador ante tokens específicos ("Review bundle"), extrae la siguiente línea no vacía en el segundo salto del ciclo, reinicia el acumulador al alcanzar el umbral y proyecta un string consolidado mediante computed().',
      aosDelay: '100',
    },
    {
      id: 'oacr',
      title: 'OACR State Flow',
      route: '/oacr',
      tag: 'Finite Workflow',
      summary: 'Máquina de estados secuencial con bifurcación condicional y retroceso.',
      technicalDetails:
        'Controla transiciones de vista mediante signals tipados ("root" | "direct" | "contract"), renderiza alertas condicionales por rama, mantiene el estado de completitud por ítem en estructuras inmutables y permite retroceder o reiniciar el grafo sin perder el estado acumulado.',
      aosDelay: '200',
    },
  ]);

  ngAfterViewInit(): void {
    const aosLib = (window as unknown as { AOS?: { refreshHard?: () => void; init?: (cfg?: object) => void } }).AOS;
    if (aosLib?.refreshHard) {
      aosLib.refreshHard();
    } else if (aosLib?.init) {
      aosLib.init({ once: true, duration: 500 });
    }
  }

  setHovered(id: string | null): void {
    this.hoveredId.set(id);
  }
}
