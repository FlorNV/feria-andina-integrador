import estilos from './BadgeStock.module.css';

interface PropiedadesBadgeStock {
  stock: number;
}

export function BadgeStock({ stock }: PropiedadesBadgeStock) {
  if (stock === 0) {
    return (
      <span className={`${estilos.badge} ${estilos.sinStock}`}>
        <span className={estilos.punto} aria-hidden="true" />
        Sin stock
      </span>
    );
  }

  if (stock <= 5) {
    return (
      <span className={`${estilos.badge} ${estilos.pocoStock} numeros-tabulares`}>
        <span className={estilos.punto} aria-hidden="true" />
        Poco stock ({stock})
      </span>
    );
  }

  return (
    <span className={`${estilos.badge} ${estilos.disponible} numeros-tabulares`}>
      <span className={estilos.punto} aria-hidden="true" />
      Disponible ({stock})
    </span>
  );
}
