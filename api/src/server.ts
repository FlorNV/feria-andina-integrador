import { crearApp } from './app';
import { crearRepositorio } from './repositorios/indice';

const PUERTO = Number(process.env.PORT ?? 3000);

const repositorio = crearRepositorio({ tipo: 'json' });
const app = crearApp(repositorio);

app.listen(PUERTO, () => {
  console.log(
    `API Feria Andina escuchando en http://localhost:${PUERTO}`,
  );
});
