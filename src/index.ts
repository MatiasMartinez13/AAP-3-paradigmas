import * as readline from 'readline';

interface Tarea {
  id: number;
  titulo: string;
  descripcion: string;
  estado: 'pendiente' | 'en curso' | 'terminada' | 'cancelada';
  fechaCreacion: Date;
  vencimiento: Date | null;
  dificultad: number;
  mostrar(): void;
}

function Tarea(this: Tarea, id: number, titulo: string, descripcion: string, vencimiento: string, dificultad: string) {
  this.id = id;
  this.titulo = titulo;
  this.descripcion = descripcion || '';
  this.estado = 'pendiente';
  this.fechaCreacion = new Date();
  this.vencimiento = vencimiento ? new Date(vencimiento) : null;
  this.dificultad = dificultad ? parseInt(dificultad) : 1;
}

Tarea.prototype.mostrar = function (this: Tarea): void {
  const estrellas = '⭐'.repeat(this.dificultad);
  console.log(`ID: ${this.id} | ${this.titulo} [${this.estado}] | Dificultad: ${estrellas}`);
  if (this.descripcion) console.log(`   Descripción: ${this.descripcion}`);
  console.log(`   Creación: ${this.fechaCreacion.toLocaleString()}`);
  if (this.vencimiento) console.log(`   Vencimiento: ${this.vencimiento.toLocaleString()}`);
};

interface ListaTareas {
  tareas: Tarea[];
  buscarPorId(id: number): Tarea | undefined;
  crearTarea(): Promise<void>;
  listarTareas(): void;
  cambiarEstado(): Promise<void>;
  eliminarTarea(): Promise<void>;
}

function ListaTareas(this: ListaTareas) {
  this.tareas = [];
}

ListaTareas.prototype.buscarPorId = function (this: ListaTareas, id: number): Tarea | undefined {
  return this.tareas.find(t => t.id === id);
};

ListaTareas.prototype.crearTarea = async function (this: ListaTareas): Promise<void> {
  const titulo = await leerEntrada('Título de la tarea: ');
  const descripcion = await leerEntrada('Descripción (opcional): ');
  const vencimiento = await leerEntrada('Vencimiento (YYYY-MM-DD HH:MM, opcional): ');
  const dificultad = await leerEntrada('Dificultad (1=Fácil, 2=Medio, 3=Difícil, default=1): ');

  const nueva = new (Tarea as any)(
    this.tareas.length + 1,
    titulo,
    descripcion,
    vencimiento,
    dificultad
  ) as Tarea;

  this.tareas.push(nueva);
  console.log('✅ Tarea creada correctamente!');
};

ListaTareas.prototype.listarTareas = function (this: ListaTareas): void {
  console.log('\n--- LISTA DE TAREAS ---');
  if (this.tareas.length === 0) {
    console.log('No hay tareas cargadas.');
    return;
  }
  this.tareas.forEach(t => t.mostrar());
};

ListaTareas.prototype.cambiarEstado = async function (this: ListaTareas): Promise<void> {
  const idStr = await leerEntrada('Ingresa el ID de la tarea: ');
  const id = parseInt(idStr);
  const tarea = this.buscarPorId(id);

  if (!tarea) {
    console.log('❌ ID no encontrado');
    return;
  }

  console.log('Estados posibles: pendiente, en curso, terminada, cancelada');
  const nuevoEstado = await leerEntrada('Nuevo estado: ');
  const estadosValidos: Tarea['estado'][] = ['pendiente', 'en curso', 'terminada', 'cancelada'];

  if (estadosValidos.includes(nuevoEstado as Tarea['estado'])) {
    tarea.estado = nuevoEstado as Tarea['estado'];
    console.log('✅ Estado actualizado!');
  } else {
    console.log('❌ Estado no válido');
  }
};

ListaTareas.prototype.eliminarTarea = async function (this: ListaTareas): Promise<void> {
  const idStr = await leerEntrada('Ingresa el ID de la tarea a eliminar: ');
  const id = parseInt(idStr);
  const indice = this.tareas.findIndex(t => t.id === id);

  if (indice !== -1) {
    this.tareas.splice(indice, 1);
    console.log('🗑️ Tarea eliminada!');
  } else {
    console.log('❌ ID no encontrado');
  }
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function leerEntrada(pregunta: string): Promise<string> {
  return new Promise(resolve => rl.question(pregunta, respuesta => resolve(respuesta.trim())));
}

async function mostrarMenu(lista: ListaTareas): Promise<void> {
  console.log('\n- TODO LISTA -');
  console.log('1. Crear tarea');
  console.log('2. Listar tareas');
  console.log('3. Cambiar estado de tarea');
  console.log('4. Eliminar tarea');
  console.log('5. Salir');

  const opcion = await leerEntrada('Elige una opción: ');

  switch (opcion) {
    case '1': await lista.crearTarea(); break;
    case '2': lista.listarTareas(); break;
    case '3': await lista.cambiarEstado(); break;
    case '4': await lista.eliminarTarea(); break;
    case '5':
      console.log('Adiós!');
      rl.close();
      process.exit(0);
    default:
      console.log('Opción no válida');
  }

  await mostrarMenu(lista);
}

const lista = new (ListaTareas as any)() as ListaTareas;
mostrarMenu(lista);

